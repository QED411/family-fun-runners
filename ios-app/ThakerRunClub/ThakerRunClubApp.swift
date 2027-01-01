import SwiftUI
import SwiftData

@main
struct ThakerRunClubApp: App {
    var sharedModelContainer: ModelContainer = {
        let schema = Schema([
            FamilyMemberProfile.self,
            WorkoutLog.self
        ])
        let config = ModelConfiguration(schema: schema, isStoredInMemoryOnly: false)
        do {
            return try ModelContainer(for: schema, configurations: [config])
        } catch {
            fatalError("Could not create ModelContainer: \(error)")
        }
    }()

    var body: some Scene {
        WindowGroup {
            RootTabView()
        }
        .modelContainer(sharedModelContainer)
    }
}

struct RootTabView: View {
    @Query private var profiles: [FamilyMemberProfile]
    @State private var showOnboarding = false
    @State private var selectedTab = 0

    private var activeProfile: FamilyMemberProfile? {
        profiles.first
    }

    var body: some View {
        TabView(selection: $selectedTab) {
            TodayDashboardView(profile: activeProfile, onOpenInterview: { showOnboarding = true })
                .tabItem {
                    Label("Today", systemImage: "figure.run.circle.fill")
                }
                .tag(0)

            FamilyQuestView(activeProfile: activeProfile)
                .tabItem {
                    Label("Family", systemImage: "person.3.fill")
                }
                .tag(1)

            TrainingPlanView(profile: activeProfile)
                .tabItem {
                    Label("Train", systemImage: "dumbbell.fill")
                }
                .tag(2)

            NutritionHubView(profile: activeProfile)
                .tabItem {
                    Label("Fuel", systemImage: "fork.knife.circle.fill")
                }
                .tag(3)

            RacesAndProfileView(profile: activeProfile, onRetakeInterview: { showOnboarding = true })
                .tabItem {
                    Label("Races", systemImage: "flag.checkered.circle.fill")
                }
                .tag(4)
        }
        .tint(Color(red: 0.98, green: 0.07, blue: 0.31))
        .onAppear {
            if profiles.isEmpty {
                showOnboarding = true
            }
        }
        .sheet(isPresented: $showOnboarding) {
            OnboardingInterviewView(existingProfile: activeProfile)
        }
    }
}
