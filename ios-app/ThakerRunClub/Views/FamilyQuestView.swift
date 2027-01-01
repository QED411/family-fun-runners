import SwiftUI

struct FamilyQuestView: View {
    let activeProfile: FamilyMemberProfile?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    // Cooperative Mileage Quest
                    VStack(alignment: .leading, spacing: 10) {
                        Text("GLOBAL FAMILY QUEST • 2,027 MILES")
                            .font(.caption.bold())
                            .foregroundStyle(.pink)
                        Text("Briarcliff NY → Barbican → Kings Langley → Nottingham → Canberra")
                            .font(.headline)
                        ProgressView(value: min(2027, (activeProfile?.totalMiles ?? 0) + 42), total: 2027)
                            .tint(.pink)
                        Text("Every family walk, run, and swim closes the distance between our 4 hubs!")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 20))

                    // Shareable Sign-Up Link via native iOS ShareLink
                    if let url = URL(string: ThakerClubData.inviteBaseURL) {
                        ShareLink(
                            item: url,
                            subject: Text("Join Family Fun Runners — Nov 2027"),
                            message: Text("Join our family Half Marathon & Health Journey to Nov 2027! Tap the link for your quick personal setup:")
                        ) {
                            Label("Share Family Invite Link (iMessage / WhatsApp)", systemImage: "square.and.arrow.up")
                                .font(.headline)
                                .frame(maxWidth: .infinity)
                                .padding()
                                .background(Color.pink)
                                .foregroundStyle(.white)
                                .clipShape(RoundedRectangle(cornerRadius: 16))
                        }
                    }

                    // Founding Roster
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Founding Family Roster")
                            .font(.headline)

                        ForEach(ThakerClubData.foundingRoster) { member in
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(member.name).font(.subheadline.bold())
                                    Text("\(member.city) • \(member.defaultRace)")
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                                Spacer()
                                if member.isNuffield {
                                    Text("Nuffield Jan 4")
                                        .font(.caption2.bold())
                                        .padding(.horizontal, 8)
                                        .padding(.vertical, 4)
                                        .background(Color.green.opacity(0.15))
                                        .foregroundStyle(.green)
                                        .clipShape(Capsule())
                                }
                            }
                            .padding(12)
                            .background(Color(.secondarySystemBackground))
                            .clipShape(RoundedRectangle(cornerRadius: 14))
                        }
                    }
                }
                .padding()
            }
            .navigationTitle("Family Quest")
        }
    }
}
