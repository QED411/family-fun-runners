import SwiftUI
import SwiftData

struct OnboardingInterviewView: View {
    @Environment(\.modelContext) private var modelContext
    @Environment(\.dismiss) private var dismiss

    var existingProfile: FamilyMemberProfile?

    @State private var step = 0
    @State private var displayName = ""
    @State private var city = "Briarcliff Manor, NY"
    @State private var targetRace = "Pocantico Hills Half Marathon"
    @State private var targetDistance: TargetDistance = .halfMarathon
    @State private var fitnessLevel: FitnessLevel = .beginner
    @State private var trainingMode: TrainingMode = .bodyweight
    @State private var isNuffield = false
    @State private var daysPerWeek = 4
    @State private var includeEggs = true
    @State private var nutritionStyle: NutritionStyle = .simpleBasic

    private let cities = [
        "Briarcliff Manor, NY",
        "London – Barbican",
        "Kings Langley, London",
        "Nottingham, UK",
        "Canberra, AU"
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                ProgressView(value: Double(step + 1), total: 5.0)
                    .tint(Color(red: 0.98, green: 0.07, blue: 0.31))
                    .padding(.horizontal)

                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        switch step {
                        case 0:
                            stepIdentity
                        case 1:
                            stepCityAndRace
                        case 2:
                            stepFitnessAndEquipment
                        case 3:
                            stepNutrition
                        default:
                            stepSummary
                        }
                    }
                    .padding()
                }

                HStack {
                    if step > 0 {
                        Button("Back") { withAnimation { step -= 1 } }
                            .buttonStyle(.bordered)
                    }
                    Spacer()
                    Button(step == 4 ? "Start My Plan" : "Continue") {
                        if step < 4 {
                            withAnimation { step += 1 }
                        } else {
                            saveProfile()
                        }
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(step == 0 && displayName.trimmingCharacters(in: .whitespaces).isEmpty)
                }
                .padding()
            }
            .navigationTitle("Personal Setup (\(step + 1)/5)")
            .navigationBarTitleDisplayMode(.inline)
            .onAppear {
                if let p = existingProfile {
                    displayName = p.displayName
                    city = p.city
                    targetRace = p.targetRace
                    targetDistance = p.targetDistance
                    fitnessLevel = p.fitnessLevel
                    trainingMode = p.trainingMode
                    isNuffield = p.nuffieldBarbicanMember
                    daysPerWeek = p.daysPerWeek
                    includeEggs = p.includeEggs
                    nutritionStyle = p.nutritionStyle
                }
            }
        }
    }

    private var stepIdentity: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Welcome to Family Fun Runners")
                .font(.title2.bold())
            Text("Tap your name from the founding family roster or type your name if you're joining from Canberra, Nottingham, or beyond.")
                .font(.subheadline)
                .foregroundStyle(.secondary)

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 150))], spacing: 10) {
                ForEach(ThakerClubData.foundingRoster) { preset in
                    Button {
                        displayName = preset.name
                        city = preset.city
                        targetRace = preset.defaultRace
                        targetDistance = preset.defaultDistance
                        trainingMode = preset.defaultMode
                        isNuffield = preset.isNuffield
                    } label: {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(preset.name).font(.subheadline.bold()).foregroundStyle(.primary)
                            Text(preset.city).font(.caption).foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                        .background(displayName == preset.name ? Color.pink.opacity(0.15) : Color(.secondarySystemBackground))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                }
            }

            TextField("Or enter your name...", text: $displayName)
                .textFieldStyle(.roundedBorder)
        }
    }

    private var stepCityAndRace: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("City & Nov 2027 Target").font(.title2.bold())

            Picker("City", selection: $city) {
                ForEach(cities, id: \.self) { Text($0).tag($0) }
            }
            .pickerStyle(.menu)

            Text("Target Distance").font(.headline)
            ForEach(TargetDistance.allCases) { dist in
                Button {
                    targetDistance = dist
                } label: {
                    HStack {
                        Text(dist.rawValue).foregroundStyle(.primary)
                        Spacer()
                        if targetDistance == dist {
                            Image(systemName: "checkmark.circle.fill").foregroundStyle(.pink)
                        }
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 14))
                }
            }
        }
    }

    private var stepFitnessAndEquipment: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Fitness & Training Style").font(.title2.bold())

            Picker("Current Fitness", selection: $fitnessLevel) {
                ForEach(FitnessLevel.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)

            Text("Workout Equipment").font(.headline)
            ForEach(TrainingMode.allCases) { mode in
                Button {
                    trainingMode = mode
                    isNuffield = (mode == .nuffield)
                } label: {
                    HStack {
                        VStack(alignment: .leading) {
                            Text(mode.rawValue).font(.subheadline.bold()).foregroundStyle(.primary)
                            if mode == .nuffield {
                                Text("Includes Barbican gym, pool recovery, sauna & classes (starts Jan 4, 2027)")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                        Spacer()
                        if trainingMode == mode {
                            Image(systemName: "checkmark.circle.fill").foregroundStyle(.green)
                        }
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 14))
                }
            }

            Stepper("Training Days / Week: \(daysPerWeek)", value: $daysPerWeek, in: 3...6)
                .padding()
                .background(Color(.secondarySystemBackground))
                .clipShape(RoundedRectangle(cornerRadius: 14))
        }
    }

    private var stepNutrition: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Lacto-Ovo Veg Fuel").font(.title2.bold())

            Toggle("Include Eggs in Recipes", isOn: $includeEggs)
                .padding()
                .background(Color(.secondarySystemBackground))
                .clipShape(RoundedRectangle(cornerRadius: 14))

            Text("Meal Complexity").font(.headline)
            Picker("Nutrition Style", selection: $nutritionStyle) {
                ForEach(NutritionStyle.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
        }
    }

    private var stepSummary: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("You're All Set, \(displayName)!").font(.title2.bold())
            Text("Your personalized Road to Nov 2027 plan is ready:")
                .foregroundStyle(.secondary)

            VStack(alignment: .leading, spacing: 8) {
                Label(city, systemImage: "mappin.and.ellipse")
                Label(targetDistance.rawValue, systemImage: "flag.checkered")
                Label("\(trainingMode.rawValue) • \(daysPerWeek) days/wk", systemImage: "dumbbell.fill")
                Label(includeEggs ? "Lacto-Ovo Vegetarian (Eggs On)" : "Pure Lacto-Vegetarian (No Eggs)", systemImage: "leaf.fill")
            }
            .padding()
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color(.secondarySystemBackground))
            .clipShape(RoundedRectangle(cornerRadius: 16))
        }
    }

    private func saveProfile() {
        if let p = existingProfile {
            p.displayName = displayName
            p.city = city
            p.targetRace = targetRace
            p.targetDistance = targetDistance
            p.fitnessLevel = fitnessLevel
            p.trainingMode = trainingMode
            p.nuffieldBarbicanMember = isNuffield
            p.daysPerWeek = daysPerWeek
            p.includeEggs = includeEggs
            p.nutritionStyle = nutritionStyle
        } else {
            let newProfile = FamilyMemberProfile(
                displayName: displayName,
                city: city,
                targetRace: targetRace,
                targetDistance: targetDistance,
                fitnessLevel: fitnessLevel,
                trainingMode: trainingMode,
                nuffieldBarbicanMember: isNuffield,
                daysPerWeek: daysPerWeek,
                includeEggs: includeEggs,
                nutritionStyle: nutritionStyle
            )
            modelContext.insert(newProfile)
        }
        dismiss()
    }
}
