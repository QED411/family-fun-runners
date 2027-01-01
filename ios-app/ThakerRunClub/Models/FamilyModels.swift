import Foundation
import SwiftData

enum TrainingMode: String, Codable, CaseIterable, Identifiable {
    case bodyweight = "Simple Bodyweight"
    case gym = "Gym Equipment"
    case nuffield = "Nuffield Health Barbican"
    case hybrid = "Hybrid (Home + Gym)"

    var id: String { rawValue }
}

enum TargetDistance: String, Codable, CaseIterable, Identifiable {
    case marathon = "Full Marathon (26.2 mi)"
    case halfMarathon = "Half Marathon (13.1 mi)"
    case tenK = "10K (6.2 mi)"
    case fiveK = "5K / Habit Walk-Run"

    var id: String { rawValue }
}

enum FitnessLevel: String, Codable, CaseIterable, Identifiable {
    case beginner = "Beginner (Starting Fresh)"
    case casual = "Casual Mover"
    case experienced = "Experienced Runner"

    var id: String { rawValue }
}

enum NutritionStyle: String, Codable, CaseIterable, Identifiable {
    case simpleBasic = "Simple & Basic Kitchen"
    case athleteSpecific = "Specific Athlete Fuel"

    var id: String { rawValue }
}

@Model
final class FamilyMemberProfile {
    var id: UUID
    var displayName: String
    var city: String
    var targetRace: String
    var targetDistanceRaw: String
    var fitnessLevelRaw: String
    var trainingModeRaw: String
    var nuffieldBarbicanMember: Bool
    var daysPerWeek: Int
    var includeEggs: Bool
    var nutritionStyleRaw: String
    var totalMiles: Double
    var currentStreak: Int
    var totalXP: Int
    var createdAt: Date

    init(
        displayName: String,
        city: String,
        targetRace: String,
        targetDistance: TargetDistance = .halfMarathon,
        fitnessLevel: FitnessLevel = .beginner,
        trainingMode: TrainingMode = .bodyweight,
        nuffieldBarbicanMember: Bool = false,
        daysPerWeek: Int = 4,
        includeEggs: Bool = true,
        nutritionStyle: NutritionStyle = .simpleBasic
    ) {
        self.id = UUID()
        self.displayName = displayName
        self.city = city
        self.targetRace = targetRace
        self.targetDistanceRaw = targetDistance.rawValue
        self.fitnessLevelRaw = fitnessLevel.rawValue
        self.trainingModeRaw = trainingMode.rawValue
        self.nuffieldBarbicanMember = nuffieldBarbicanMember
        self.daysPerWeek = daysPerWeek
        self.includeEggs = includeEggs
        self.nutritionStyleRaw = nutritionStyle.rawValue
        self.totalMiles = 0
        self.currentStreak = 1
        self.totalXP = 50
        self.createdAt = Date()
    }

    var targetDistance: TargetDistance {
        get { TargetDistance(rawValue: targetDistanceRaw) ?? .halfMarathon }
        set { targetDistanceRaw = newValue.rawValue }
    }

    var fitnessLevel: FitnessLevel {
        get { FitnessLevel(rawValue: fitnessLevelRaw) ?? .beginner }
        set { fitnessLevelRaw = newValue.rawValue }
    }

    var trainingMode: TrainingMode {
        get { TrainingMode(rawValue: trainingModeRaw) ?? .bodyweight }
        set { trainingModeRaw = newValue.rawValue }
    }

    var nutritionStyle: NutritionStyle {
        get { NutritionStyle(rawValue: nutritionStyleRaw) ?? .simpleBasic }
        set { nutritionStyleRaw = newValue.rawValue }
    }
}

@Model
final class WorkoutLog {
    var id: UUID
    var title: String
    var category: String // run, strength, swim, fuel
    var miles: Double
    var durationMinutes: Int
    var proteinGrams: Int
    var xpEarned: Int
    var loggedAt: Date

    init(title: String, category: String, miles: Double = 0, durationMinutes: Int = 20, proteinGrams: Int = 0, xpEarned: Int = 25) {
        self.id = UUID()
        self.title = title
        self.category = category
        self.miles = miles
        self.durationMinutes = durationMinutes
        self.proteinGrams = proteinGrams
        self.xpEarned = xpEarned
        self.loggedAt = Date()
    }
}

struct FoundingMemberPreset: Identifiable {
    let id = UUID()
    let name: String
    let city: String
    let defaultRace: String
    let defaultDistance: TargetDistance
    let defaultMode: TrainingMode
    let isNuffield: Bool
}

struct RaceEvent: Identifiable {
    let id = UUID()
    let city: String
    let name: String
    let dateLabel: String
    let status: String
    let notes: String
    let urlString: String
}

struct VegRecipe: Identifiable {
    let id = UUID()
    let name: String
    let cuisine: String // Indian, Western, Blended
    let containsEgg: Bool
    let isBasicStaple: Bool
    let prepMinutes: Int
    let proteinGrams: Int
    let carbsGrams: Int
    let calories: Int
    let timing: String
    let ingredients: [String]
    let steps: [String]
}

enum ThakerClubData {
    // Update this with your live Cloud Run URL after deployment
    static let inviteBaseURL = "https://thaker-run-club-629229691722.us-east1.run.app/?invite=THAKER2027"

    static let raceDate: Date = {
        var comps = DateComponents()
        comps.year = 2027
        comps.month = 11
        comps.day = 13
        return Calendar.current.date(from: comps) ?? Date()
    }()

    static let foundingRoster: [FoundingMemberPreset] = [
        .init(name: "Ashutosh Thaker", city: "Briarcliff Manor, NY", defaultRace: "Pocantico Hills Marathon", defaultDistance: .marathon, defaultMode: .hybrid, isNuffield: false),
        .init(name: "Punita Thaker", city: "Briarcliff Manor, NY", defaultRace: "Pocantico Hills Half Marathon", defaultDistance: .halfMarathon, defaultMode: .bodyweight, isNuffield: false),
        .init(name: "Aryan Thaker", city: "Briarcliff Manor, NY", defaultRace: "Pocantico Hills Half Marathon", defaultDistance: .halfMarathon, defaultMode: .hybrid, isNuffield: false),
        .init(name: "Aniket Thaker", city: "Briarcliff Manor, NY", defaultRace: "Pocantico Hills Half Marathon", defaultDistance: .halfMarathon, defaultMode: .hybrid, isNuffield: false),
        .init(name: "Aditya Thaker", city: "Briarcliff Manor, NY", defaultRace: "Pocantico Hills Half Marathon", defaultDistance: .halfMarathon, defaultMode: .bodyweight, isNuffield: false),
        .init(name: "Manoj Thaker", city: "London – Barbican", defaultRace: "Richmond Park Half Marathon", defaultDistance: .halfMarathon, defaultMode: .nuffield, isNuffield: true),
        .init(name: "Pallavi Thaker", city: "London – Barbican", defaultRace: "Victoria Park Half Marathon", defaultDistance: .halfMarathon, defaultMode: .nuffield, isNuffield: true),
        .init(name: "Shruti Thaker", city: "London – Barbican", defaultRace: "Richmond Park Half Marathon", defaultDistance: .halfMarathon, defaultMode: .nuffield, isNuffield: true),
        .init(name: "Ana Bagga", city: "Kings Langley, London", defaultRace: "Victoria Park Half Marathon", defaultDistance: .halfMarathon, defaultMode: .bodyweight, isNuffield: false),
        .init(name: "Gautam Bagga", city: "Kings Langley, London", defaultRace: "Richmond Park Half Marathon", defaultDistance: .halfMarathon, defaultMode: .gym, isNuffield: false)
    ]

    static let races2027: [RaceEvent] = [
        .init(city: "Briarcliff Manor / NYC", name: "Pocantico Hills Marathon & Half", dateLabel: "Sat, Nov 13, 2027", status: "Confirmed", notes: "Rockefeller State Park Preserve carriage roads — walk-friendly, single loop, zero traffic.", urlString: "https://www.pocanticohillsmarathon.com/"),
        .init(city: "London", name: "RunThrough Richmond Park Half", dateLabel: "Sun, Nov 14, 2027", status: "Confirmed", notes: "Same weekend as Pocantico! Undulating parkland trail course.", urlString: "https://www.runthrough.co.uk/event/richmond-park-half-marathon-november-2027"),
        .init(city: "London", name: "OneRace Victoria Park Half", dateLabel: "Sun, Nov 14, 2027", status: "Confirmed", notes: "Flat, smooth tarmac East London park course with 10K & 10 Mile options.", urlString: "https://onerace.events/events/london-victoria-half-marathon-10-mile-10k-november"),
        .init(city: "London", name: "RunThrough Battersea Park Half", dateLabel: "Sat, Nov 20, 2027", status: "Confirmed", notes: "Totally flat, beginner & PB-friendly 5K / 10K / Half.", urlString: "https://www.runthrough.co.uk/event/battersea-park-5k-10k-half-marathon-november-2027"),
        .init(city: "Nottingham", name: "Nottingham MoRun Half Marathon", dateLabel: "~Sat, Nov 6, 2027", status: "Est. Date", notes: "Festive community race with 1.5K kids, 5K, 10K & Half.", urlString: "https://www.mo-running.com/nottingham"),
        .init(city: "Nottingham", name: "Gainsborough Half Marathon", dateLabel: "Sun, Nov 7, 2027", status: "Confirmed", notes: "Fast, flat airfield course ~45 min from Nottingham.", urlString: "https://www.runthrough.co.uk/cities/nottingham-running-events"),
        .init(city: "Canberra", name: "The Canberra Times Run Canberra", dateLabel: "Early Nov 2027", status: "TBA (Sole Motive)", notes: "AIMS-certified Half Marathon, 10K, 5K & Kids Dash at Parkes.", urlString: "https://solemotive.com/pages/our-events"),
        .init(city: "Canberra", name: "Stromlo Running Festival", dateLabel: "~Nov 13–14, 2027", status: "Est. Date", notes: "Same weekend trail festival (5K / 10K / 15K / 30K / 42.2K).", urlString: "https://stromlorunningfestival.com.au/")
    ]

    static let recipes: [VegRecipe] = [
        .init(name: "Moong Dal & Paneer Chilla", cuisine: "Indian", containsEgg: false, isBasicStaple: true, prepMinutes: 15, proteinGrams: 28, carbsGrams: 36, calories: 410, timing: "Post-Run Breakfast", ingredients: ["100g soaked yellow moong dal", "80g crumbled paneer", "1/2 tsp ginger-chilli", "Coriander & pinch turmeric", "1 tsp ghee"], steps: ["Blend soaked moong dal with ginger & water into smooth batter.", "Cook crisp pancakes on a medium tawa with a drop of ghee.", "Stuff with spiced grated paneer and serve with dahi."]),
        .init(name: "Masala Egg & Spinach Bhurji Wrap", cuisine: "Blended", containsEgg: true, isBasicStaple: true, prepMinutes: 10, proteinGrams: 26, carbsGrams: 34, calories: 390, timing: "Post-Strength Meal", ingredients: ["3 whole eggs (or 2 eggs + 2 whites)", "1 whole-wheat roti or wrap", "Handful baby spinach", "1/2 diced onion & tomato", "Cumin & turmeric"], steps: ["Sauté onion, tomato, cumin & turmeric in 1 tsp olive oil.", "Fold in spinach until wilted, then scramble eggs gently.", "Wrap in a warm roti for a 10-minute muscle-building meal."]),
        .init(name: "High-Protein Greek Yogurt & Chia Parfait", cuisine: "Western", containsEgg: false, isBasicStaple: true, prepMinutes: 5, proteinGrams: 25, carbsGrams: 42, calories: 360, timing: "Pre-Run / Quick Breakfast", ingredients: ["200g 0% Greek yogurt or skyr", "1 tbsp chia seeds", "1 sliced banana", "30g toasted oats", "Drizzle honey & cinnamon"], steps: ["Swirl cinnamon into Greek yogurt.", "Layer with oats, chia seeds, and sliced banana.", "Eat 60–90 min before training or right after."]),
        .init(name: "Tadka Dal + Soya Chunk Power Bowl", cuisine: "Indian", containsEgg: false, isBasicStaple: false, prepMinutes: 20, proteinGrams: 34, carbsGrams: 52, calories: 490, timing: "Dinner Recovery", ingredients: ["1 cup cooked toor/masoor dal", "45g boiled soya chunks", "1 cup brown or basmati rice", "Jeera, garlic & 1 tsp ghee", "Side cucumber kachumber"], steps: ["Boil and squeeze soya chunks, then toss in garlic-jeera tadka.", "Stir into hot dal for an effortless +20g plant protein boost.", "Serve over rice with fresh kachumber."]),
        .init(name: "Cottage Cheese & Berry Recovery Shake", cuisine: "Western", containsEgg: false, isBasicStaple: false, prepMinutes: 3, proteinGrams: 32, carbsGrams: 38, calories: 340, timing: "30-Min Post-Workout Window", ingredients: ["1 scoop unflavored/vanilla whey or pea isolate", "100g low-fat cottage cheese", "250ml milk", "1/2 cup frozen berries", "Pinch sea salt"], steps: ["Blend everything on high for 30 seconds until silky.", "Sip within 30 minutes of a Nuffield gym or long run session."]),
        .init(name: "Shakshuka Baked Eggs with Chickpeas", cuisine: "Western", containsEgg: true, isBasicStaple: false, prepMinutes: 18, proteinGrams: 29, carbsGrams: 44, calories: 460, timing: "Weekend Long-Run Brunch", ingredients: ["3 eggs", "1/2 tin chickpeas", "1 cup crushed tomatoes", "Smoked paprika, cumin & garlic", "2 slices sourdough toast"], steps: ["Simmer tomatoes, spices, and chickpeas in a skillet for 8 minutes.", "Make 3 wells, crack in eggs, cover and cook 5 minutes.", "Scoop up with sourdough to replenish glycogen and protein."])
    ]
}
