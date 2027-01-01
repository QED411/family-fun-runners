import SwiftUI

struct TrainingPlanView: View {
    let profile: FamilyMemberProfile?
    @State private var selectedMode: TrainingMode = .bodyweight

    private let bodyweightMoves = [
        ("Chair / Air Squats", "3 × 12 reps", "Builds quad & glute power for hills"),
        ("Incline / Floor Push-Ups", "3 × 10 reps", "Posture & upper-body endurance"),
        ("Glute Bridges", "3 × 15 reps", "Protects knees & lower back while running"),
        ("Reverse Lunges", "3 × 8 / leg", "Single-leg running stability"),
        ("Standing Calf Raises", "3 × 15 reps", "Achilles & ankle resilience"),
        ("Forearm Plank", "3 × 30–45 sec", "Core stability for late-race form")
    ]

    private let gymNuffieldMoves = [
        ("Goblet Squat / Leg Press", "3 × 10 reps", "Progressive leg strength with controlled form"),
        ("Dumbbell Romanian Deadlift", "3 × 10 reps", "Hamstring & posterior chain power"),
        ("Seated Cable Row / Lat Pulldown", "3 × 12 reps", "Opens shoulders & breathing posture"),
        ("Step-Ups with Dumbbells", "3 × 8 / leg", "Mimics Rockefeller & Richmond Park hills"),
        ("Nuffield Pool Swim / Aqua Walk", "20–30 min", "Zero-impact cardio & joint recovery"),
        ("Sauna + 10-Min Mobility Flow", "Post-session", "Nuffield Barbican recovery habit")
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Picker("Mode", selection: $selectedMode) {
                        Text("Bodyweight").tag(TrainingMode.bodyweight)
                        Text("Gym / Nuffield").tag(TrainingMode.nuffield)
                    }
                    .pickerStyle(.segmented)

                    if selectedMode == .nuffield {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Nuffield Health Barbican Track • Starts Jan 4, 2027")
                                .font(.subheadline.bold())
                                .foregroundStyle(.green)
                            Text("Combines 2 gentle gym strength days, 2–3 walk/run cardio days (treadmill or Regent's Canal), and 1 pool + mobility recovery day.")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        .padding()
                        .background(Color.green.opacity(0.1))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }

                    Text(selectedMode == .bodyweight ? "Simple Bodyweight Compound Circuit" : "Gym Equipment & Nuffield Circuit")
                        .font(.headline)

                    ForEach(selectedMode == .bodyweight ? bodyweightMoves : gymNuffieldMoves, id: \.0) { move in
                        HStack {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(move.0).font(.subheadline.bold())
                                Text(move.2).font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Text(move.1)
                                .font(.caption.bold())
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .background(Color.pink.opacity(0.12))
                                .foregroundStyle(.pink)
                                .clipShape(Capsule())
                        }
                        .padding()
                        .background(Color(.secondarySystemBackground))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                    }
                }
                .padding()
            }
            .navigationTitle("Train")
            .onAppear {
                if let p = profile {
                    selectedMode = p.trainingMode == .bodyweight ? .bodyweight : .nuffield
                }
            }
        }
    }
}

struct NutritionHubView: View {
    let profile: FamilyMemberProfile?
    @State private var includeEggs = true
    @State private var simpleOnly = false

    private var filteredRecipes: [VegRecipe] {
        ThakerClubData.recipes.filter { r in
            (includeEggs || !r.containsEgg) && (!simpleOnly || r.isBasicStaple)
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    VStack(spacing: 10) {
                        Toggle("Include Eggs (Lacto-Ovo)", isOn: $includeEggs)
                        Toggle("Simple Everyday Staples Only", isOn: $simpleOnly)
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                    Text("Daily Fuel Schedule")
                        .font(.headline)
                    VStack(alignment: .leading, spacing: 8) {
                        Label("60 min Pre-Run: Banana + 5 almonds + water", systemImage: "sunrise.fill")
                        Label("30 min Post-Workout: 25–30g protein (paneer/dahi/eggs/shake)", systemImage: "bolt.heart.fill")
                        Label("Dinner: Dal + whole grain + veggies + protein topper", systemImage: "moon.stars.fill")
                    }
                    .font(.subheadline)
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color.cyan.opacity(0.1))
                    .clipShape(RoundedRectangle(cornerRadius: 16))

                    Text("Curated Veg Recipes (\(filteredRecipes.count))")
                        .font(.headline)

                    ForEach(filteredRecipes) { recipe in
                        VStack(alignment: .leading, spacing: 8) {
                            HStack {
                                Text(recipe.name).font(.headline)
                                Spacer()
                                Text("\(recipe.proteinGrams)g P")
                                    .font(.caption.bold())
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(Color.cyan.opacity(0.16))
                                    .clipShape(Capsule())
                            }
                            Text("\(recipe.cuisine) • \(recipe.prepMinutes) min • \(recipe.timing) • \(recipe.calories) kcal")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Text("Ingredients: " + recipe.ingredients.joined(separator: ", "))
                                .font(.caption)
                        }
                        .padding()
                        .background(Color(.secondarySystemBackground))
                        .clipShape(RoundedRectangle(cornerRadius: 16))
                    }
                }
                .padding()
            }
            .navigationTitle("Veg Fuel")
            .onAppear {
                if let p = profile {
                    includeEggs = p.includeEggs
                    simpleOnly = (p.nutritionStyle == .simpleBasic)
                }
            }
        }
    }
}

struct RacesAndProfileView: View {
    let profile: FamilyMemberProfile?
    let onRetakeInterview: () -> Void

    var body: some View {
        NavigationStack {
            List {
                Section("Your Setup") {
                    if let p = profile {
                        LabeledContent("Runner", value: p.displayName)
                        LabeledContent("City", value: p.city)
                        LabeledContent("Goal", value: p.targetDistance.rawValue)
                        LabeledContent("Mode", value: p.trainingMode.rawValue)
                    }
                    Button("Re-run Personal Interview", action: onRetakeInterview)
                }

                Section("November 2027 Global Races") {
                    ForEach(ThakerClubData.races2027) { race in
                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(race.city).font(.caption.bold()).foregroundStyle(.pink)
                                Spacer()
                                Text(race.dateLabel).font(.caption.bold())
                            }
                            Text(race.name).font(.headline)
                            Text(race.notes).font(.caption).foregroundStyle(.secondary)
                        }
                        .padding(.vertical, 4)
                    }
                }
            }
            .navigationTitle("Nov 2027 Races")
        }
    }
}
