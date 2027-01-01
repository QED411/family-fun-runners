import SwiftUI

struct SupermarketInfo: Identifiable {
    let id = UUID()
    let hub: String
    let name: String
    let loyaltyTip: String
    let dealsURL: URL
    let staplesToWatch: [String]
}

struct SupermarketDealsView: View {
    let includeEggs: Bool

    private let stores: [SupermarketInfo] = [
        .init(
            hub: "London – Barbican",
            name: "Waitrose & Partners (Barbican)",
            loyaltyTip: "Check myWaitrose app for 2 personalized weekly staple vouchers + free hot drink after Nuffield.",
            dealsURL: URL(string: "https://www.waitrose.com/ecom/shop/browse/offers")!,
            staplesToWatch: ["Fage 0% Greek Yogurt / Skyr", "Waitrose Paneer & Tofoo", "Spinach, Broccoli & Berries", "Cottage Cheese / Eggs"]
        ),
        .init(
            hub: "Briarcliff Manor, NY",
            name: "Stop & Shop / ACME / Whole Foods",
            loyaltyTip: "Clip Friday Stop & Shop / ACME digital coupons + Whole Foods Prime 10% yellow-tag deals.",
            dealsURL: URL(string: "https://stopandshop.com/savings/weekly-ad")!,
            staplesToWatch: ["Chobani / Fage 0% Yogurt", "Nasoya / 365 Extra-Firm Tofu & Paneer", "Black Beans, Chickpeas & Lentils", "Frozen Edamame & Berries"]
        ),
        .init(
            hub: "Kings Langley, London",
            name: "Tesco, Aldi & Sainsbury's",
            loyaltyTip: "Pair Aldi Super 6 produce with Tesco Clubcard & Sainsbury's Nectar Prices on protein staples.",
            dealsURL: URL(string: "https://www.tesco.com/groceries/en-GB/promotions")!,
            staplesToWatch: ["Arla Skyr / Fage 0%", "Halloumi, Tofoo & Paneer", "Super 6 Fresh Veg", "Lentils, Oats & Roasted Nuts"]
        )
    ]

    var body: some View {
        NavigationStack {
            List {
                Section("Local Supermarkets & Live Deals") {
                    ForEach(stores) { store in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(store.hub).font(.caption.bold()).foregroundStyle(.green)
                            Text(store.name).font(.headline)
                            Text(store.loyaltyTip).font(.caption).foregroundStyle(.secondary)
                            Link("Open Live Weekly Offers ↗", destination: store.dealsURL)
                                .font(.subheadline.bold())
                        }
                        .padding(.vertical, 4)
                    }
                }

                Section("Normal Cadence & Healthy Adjacent Swaps") {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Weekly Fresh Basics").font(.subheadline.bold())
                        Text(includeEggs
                             ? "0% Greek Yogurt/Skyr, Paneer/Tofu, Free-Range Eggs, Greens & Berries."
                             : "0% Greek Yogurt/Skyr, Paneer/Tofu, Cottage Cheese, Greens & Berries (Egg-Free).")
                            .font(.caption).foregroundStyle(.secondary)
                        Text("Swap if not on offer: Skyr ↔ Cottage Cheese, Paneer ↔ Halloumi/Edamame, Fresh ↔ Frozen Berries.")
                            .font(.caption).foregroundStyle(.green)
                    }
                }
            }
            .navigationTitle("Local Grocery Deals")
        }
    }
}
