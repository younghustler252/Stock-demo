export const money = (value) => new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
}).format(value);

export const plans = [
    { id: "starter", name: "Steady Start", category: "Balanced", amount: 50000, days: 14, rate: 0, risk: "Moderate", description: "A measured first step with a shorter illustrative investment horizon.", color: "mint", featured: false },
    { id: "growth", name: "Growth Select", category: "Growth", amount: 100000, days: 30, rate: 0, risk: "High", description: "A growth-oriented sample allocation with a longer illustrative horizon.", color: "blue", featured: true },
    { id: "wealth", name: "Wealth Builder", category: "Diversified", amount: 250000, days: 60, rate: 0, risk: "High", description: "A diversified sample portfolio for exploring a larger investment journey.", color: "gold", featured: false }
];

export const seed = {
    user: { name: "Abdullahi Bello", email: "customer@vestora.test", phone: "+234 803 000 0000", city: "Lagos", joined: "12 Aug 2025" },
    wallet: 285000,
    investments: [
        { id: "VST-20481", plan: "Growth Select", principal: 100000, projected: 100000, days: 30, progress: 62, status: "Active", date: "04 Dec 2026" },
        { id: "VST-19822", plan: "Steady Start", principal: 50000, projected: 50000, days: 14, progress: 100, status: "Completed", date: "12 Nov 2026" },
        { id: "VST-18714", plan: "Wealth Builder", principal: 250000, projected: 250000, days: 60, progress: 28, status: "Active", date: "26 Nov 2026" }
    ],
    transactions: [
        { id: "TXN-90241", type: "Investment", detail: "Growth Select", amount: -100000, date: "04 Dec 2026", status: "Completed" },
        { id: "TXN-90208", type: "Deposit", detail: "Wallet funding", amount: 300000, date: "02 Dec 2026", status: "Completed" },
        { id: "TXN-89917", type: "Wallet credit", detail: "Account adjustment", amount: 15000, date: "26 Nov 2026", status: "Completed" }
    ]
};

export const customers = [
    { name: "Abdullahi Bello", email: "customer@vestora.test", invested: 400000, profit: 0, status: "Active", joined: "12 Aug 2025" },
    { name: "Chiamaka Okafor", email: "chiamaka@example.test", invested: 625000, profit: 0, status: "Active", joined: "18 Sep 2025" },
    { name: "Tunde Adeyemi", email: "tunde@example.test", invested: 210000, profit: 0, status: "Active", joined: "02 Oct 2025" },
    { name: "Amina Yusuf", email: "amina@example.test", invested: 335000, profit: 0, status: "Review", joined: "21 Oct 2025" },
    { name: "Emeka Nwosu", email: "emeka@example.test", invested: 90000, profit: 0, status: "Active", joined: "03 Nov 2025" }
];