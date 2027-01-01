import SwiftUI
import SwiftData

struct TodayDashboardView: View {
    @Environment(\.modelContext) private var modelContext
    @Query(sort: \WorkoutLog.loggedAt, order: .reverse) private var logs: [WorkoutLog]

    let profile: FamilyMemberProfile?
    let onOpenInterview: () -> Void

    private var daysToRace: Int {
        max(0, Calendar.current.dateComponents([.day], from: Date(), to: ThakerClubData.raceDate).day ?? 316)
    }

    private var todayLogs: [WorkoutLog] {
        logs.filter { Calendar.current.isDateInToday($0.loggedAt) }
    }

    private var moveProgress: Double {
        let miles = todayLogs.reduce(0) { $0 + $1.miles }
        return min(1.0, miles / 3.0)
    }

    private var strengthProgress: Double {
        todayLogs.contains(where: { $0.category == "strength" || $0.category == "swim" }) ? 1.0 : 0.0
    }

    private var fuelProgress: Double {
        let protein = todayLogs.reduce(0) { $0 + $1.proteinGrams }
        return min(1.0, Double(protein) / 90.0)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    // Countdown Card
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("ROAD TO NOV 2027")
                                .font(.caption.bold())
                                .foregroundStyle(.pink)
                            Text("\(daysToRace) Days to Race Weekend")
                                .font(.title2.bold())
                            Text(profile?.targetRace ?? "Pocantico Hills • Richmond • Victoria Park")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        VStack {
                            Text("🔥 \(profile?.currentStreak ?? 1)")
                                .font(.title3.bold())
                            Text("Streak")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }
                        .padding(12)
                        .background(Color.orange.opacity(0.14))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 22))

                    // Apple-Style Activity Rings
                    HStack(spacing: 24) {
                        ZStack {
                            ActivityRing(progress: moveProgress, color: Color(red: 0.98, green: 0.07, blue: 0.31), size: 130, lineWidth: 14)
                            ActivityRing(progress: strengthProgress, color: Color(red: 0.57, green: 0.91, blue: 0.16), size: 96, lineWidth: 14)
                            ActivityRing(progress: fuelProgress, color: Color(red: 0.0, green: 0.83, blue: 1.0), size: 62, lineWidth: 14)
                        }

                        VStack(alignment: .leading, spacing: 10) {
                            RingLegendRow(title: "Move", value: String(format: "%.1f / 3.0 mi", todayLogs.reduce(0) { $0 + $1.miles }), color: .pink)
                            RingLegendRow(title: "Strength", value: strengthProgress >= 1 ? "Done ✓" : "0 / 1 session", color: .green)
                            RingLegendRow(title: "Veg Protein", value: "\(todayLogs.reduce(0) { $0 + $1.proteinGrams }) / 90g", color: .cyan)
                        }
                    }
                    .padding()
                    .frame(maxWidth: .infinity)
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 22))

                    // Quick 1-Tap Habit Loggers
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Quick Log Today")
                            .font(.headline)

                        HStack(spacing: 12) {
                            QuickLogButton(title: "+2 mi Run/Walk", icon: "figure.run", color: .pink) {
                                logAction(title: "Easy Aerobic Run/Walk", category: "run", miles: 2.0, duration: 24, protein: 0, xp: 30)
                            }
                            QuickLogButton(title: "Compound Strength", icon: "dumbbell.fill", color: .green) {
                                let label = profile?.nuffieldBarbicanMember == true ? "Nuffield Strength Circuit" : "Bodyweight Compound Circuit"
                                logAction(title: label, category: "strength", miles: 0, duration: 25, protein: 0, xp: 35)
                            }
                        }

                        HStack(spacing: 12) {
                            QuickLogButton(title: "+30g Veg Meal", icon: "leaf.fill", color: .cyan) {
                                logAction(title: "High-Protein Veg Meal", category: "fuel", miles: 0, duration: 0, protein: 30, xp: 15)
                            }
                            QuickLogButton(title: "Pool / Mobility", icon: "figure.pool.swim", color: .blue) {
                                logAction(title: "Nuffield Swim / Mobility", category: "swim", miles: 0.5, duration: 30, protein: 0, xp: 30)
                            }
                        }
                    }
                }
                .padding()
            }
            .navigationTitle(profile != nil ? "Hi, \(profile!.displayName.components(separatedBy: " ").first ?? "")" : "Family Fun Runners")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Interview", action: onOpenInterview)
                }
            }
        }
    }

    private func logAction(title: String, category: String, miles: Double, duration: Int, protein: Int, xp: Int) {
        let log = WorkoutLog(title: title, category: category, miles: miles, durationMinutes: duration, proteinGrams: protein, xpEarned: xp)
        modelContext.insert(log)
        if let profile {
            profile.totalMiles += miles
            profile.totalXP += xp
        }
    }
}

struct ActivityRing: View {
    let progress: Double
    let color: Color
    let size: CGFloat
    let lineWidth: CGFloat

    var body: some View {
        ZStack {
            Circle()
                .stroke(color.opacity(0.2), lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: max(0.04, progress))
                .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.spring(duration: 0.6), value: progress)
        }
        .frame(width: size, height: size)
    }
}

struct RingLegendRow: View {
    let title: String
    let value: String
    let color: Color

    var body: some View {
        HStack(spacing: 8) {
            Circle().fill(color).frame(width: 10, height: 10)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.caption).foregroundStyle(.secondary)
                Text(value).font(.subheadline.bold())
            }
        }
    }
}

struct QuickLogButton: View {
    let title: String
    let icon: String
    let color: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack {
                Image(systemName: icon)
                Text(title).font(.subheadline.bold())
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .background(color.opacity(0.14))
            .foregroundStyle(color)
            .clipShape(RoundedRectangle(cornerRadius: 16))
        }
    }
}
