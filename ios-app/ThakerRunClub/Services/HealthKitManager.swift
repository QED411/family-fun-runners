import Foundation
import HealthKit
import UserNotifications

@MainActor
final class HealthKitManager: ObservableObject {
    private let healthStore = HKHealthStore()

    @Published var isAuthorized = false
    @Published var todayMiles: Double = 0
    @Published var todaySteps: Int = 0
    @Published var todayExerciseMinutes: Int = 0
    @Published var latestWeightKg: Double?
    @Published var latestBodyFatPct: Double?

    func requestAuthorization() async {
        guard HKHealthStore.isHealthDataAvailable() else { return }

        let readTypes: Set<HKObjectType> = [
            HKObjectType.quantityType(forIdentifier: .distanceWalkingRunning)!,
            HKObjectType.quantityType(forIdentifier: .stepCount)!,
            HKObjectType.quantityType(forIdentifier: .appleExerciseTime)!,
            HKObjectType.quantityType(forIdentifier: .bodyMass)!,
            HKObjectType.quantityType(forIdentifier: .bodyFatPercentage)!,
            HKObjectType.workoutType()
        ]

        do {
            try await healthStore.requestAuthorization(toShare: [], read: readTypes)
            isAuthorized = true
            await refreshTodayHealthFloor()
        } catch {
            print("HealthKit auth failed: \(error.localizedDescription)")
        }
    }

    func refreshTodayHealthFloor() async {
        let startOfDay = Calendar.current.startOfDay(for: Date())
        let predicate = HKQuery.predicateForSamples(withStart: startOfDay, end: Date(), options: .strictStartDate)

        if let distType = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning) {
            todayMiles = await fetchSum(type: distType, unit: .mile(), predicate: predicate)
        }
        if let stepType = HKQuantityType.quantityType(forIdentifier: .stepCount) {
            todaySteps = Int(await fetchSum(type: stepType, unit: .count(), predicate: predicate))
        }
        if let exType = HKQuantityType.quantityType(forIdentifier: .appleExerciseTime) {
            todayExerciseMinutes = Int(await fetchSum(type: exType, unit: .minute(), predicate: predicate))
        }
        if let massType = HKQuantityType.quantityType(forIdentifier: .bodyMass) {
            latestWeightKg = await fetchMostRecent(type: massType, unit: .gramUnit(with: .kilo))
        }
        if let fatType = HKQuantityType.quantityType(forIdentifier: .bodyFatPercentage) {
            if let pct = await fetchMostRecent(type: fatType, unit: .percent()) {
                latestBodyFatPct = pct * 100.0
            }
        }
    }

    private func fetchMostRecent(type: HKQuantityType, unit: HKUnit) async -> Double? {
        await withCheckedContinuation { continuation in
            let sort = NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)
            let query = HKSampleQuery(sampleType: type, predicate: nil, limit: 1, sortDescriptors: [sort]) { _, samples, _ in
                let sample = samples?.first as? HKQuantitySample
                continuation.resume(returning: sample?.quantity.doubleValue(for: unit))
            }
            healthStore.execute(query)
        }
    }

    private func fetchSum(type: HKQuantityType, unit: HKUnit, predicate: NSPredicate) async -> Double {
        await withCheckedContinuation { continuation in
            let query = HKStatisticsQuery(quantityType: type, quantitySamplePredicate: predicate, options: .cumulativeSum) { _, stats, _ in
                let value = stats?.sumQuantity()?.doubleValue(for: unit) ?? 0
                continuation.resume(returning: value)
            }
            healthStore.execute(query)
        }
    }

    /// Schedules proactive struggle-window guardrails (e.g. 4:00 PM coffee prep before 6:30 PM home walk-in, and 8:30 PM before 9:00 PM fridge raid).
    func scheduleStruggleWindowPings(
        fourPmEnabled: Bool = true,
        walkInHour: Int = 18,
        walkInMinute: Int = 15,
        fridgeTrapHour: Int = 20,
        fridgeTrapMinute: Int = 30
    ) async {
        let center = UNUserNotificationCenter.current()
        guard (try? await center.requestAuthorization(options: [.alert, .sound, .badge])) == true else { return }

        center.removePendingNotificationRequests(withIdentifiers: ["coach-4pm", "coach-walkin", "coach-fridge"])

        if fourPmEnabled {
            await addDailyPing(
                id: "coach-4pm",
                hour: 16,
                minute: 0,
                title: "4:00 PM Coach Prep ☕",
                body: "Drink a coffee or sparkling water now & pick your default veg dinner so walking in at 6:30 stays effortless."
            )
        }

        await addDailyPing(
            id: "coach-walkin",
            hour: walkInHour,
            minute: walkInMinute,
            title: "Walking In Guardrail 🚪",
            body: "500ml water first! Eat your pre-decided default meal slowly — zero grazing."
        )

        await addDailyPing(
            id: "coach-fridge",
            hour: fridgeTrapHour,
            minute: fridgeTrapMinute,
            title: "Kitchen Closing Soon 🌙",
            body: "30 mins before the 9pm fridge-raid trap. Brush teeth, pour herbal tea, and protect your fasting streak!"
        )
    }

    private func addDailyPing(id: String, hour: Int, minute: Int, title: String, body: String) async {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default

        var comps = DateComponents()
        comps.hour = hour
        comps.minute = minute
        let trigger = UNCalendarNotificationTrigger(dateMatching: comps, repeats: true)
        let req = UNNotificationRequest(identifier: id, content: content, trigger: trigger)
        try? await UNUserNotificationCenter.current().add(req)
    }
}
