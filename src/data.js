export const money = (value) => new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
}).format(value);

export const plans = [
    { id: "starter", name: "Steady Start", category: "Balanced", amount: 10000, days: 14, rate: 12, risk: "Moderate", description: "A short-horizon illustrative plan designed to introduce the Vestora experience.", color: "mint", featured: false },
    { id: "growth", name: "Growth Select", category: "Growth", amount: 25000, days: 30, rate: 18, risk: "High", description: "A growth-oriented sample allocation with a longer illustrative horizon.", color: "blue", featured: true },
    { id: "wealth", name: "Wealth Builder", category: "Diversified", amount: 50000, days: 60, rate: 24, risk: "High", description: "A diversified sample portfolio for exploring a larger investment journey.", color: "gold", featured: false }
];

export const seed = {
    user: { name: "Aarav Mehta", email: "investor@vestora.demo", phone: "+91 98765 43210", city: "Mumbai", joined: "12 Aug 2025" },
    wallet: 28500,
    investments: [
        { id: "VST-20481", plan: "Growth Select", principal: 25000, projected: 29500, days: 30, progress: 62, status: "Active", date: "04 Dec 2026" },
        { id: "VST-19822", plan: "Steady Start", principal: 10000, projected: 11200, days: 14, progress: 100, status: "Completed", date: "12 Nov 2026" },
        { id: "VST-18714", plan: "Wealth Builder", principal: 50000, projected: 62000, days: 60, progress: 28, status: "Active", date: "26 Nov 2026" }
    ],
    transactions: [
        { id: "TXN-90241", type: "Investment", detail: "Growth Select", amount: -25000, date: "04 Dec 2026", status: "Completed" },
        { id: "TXN-90208", type: "Deposit", detail: "Wallet funding", amount: 30000, date: "02 Dec 2026", status: "Completed" },
        { id: "TXN-89917", type: "Profit", detail: "Steady Start maturity", amount: 1200, date: "26 Nov 2026", status: "Completed" },
        { id: "TXN-89602", type: "Withdrawal", detail: "Bank transfer request", amount: -5000, date: "20 Nov 2026", status: "Pending" }
    ]
};

export const customers = [
    { name: "Aarav Mehta", email: "investor@vestora.demo", invested: 85000, status: "Active", joined: "12 Aug 2025" },
    { name: "Diya Sharma", email: "diya@example.demo", invested: 125000, status: "Active", joined: "18 Sep 2025" },
    { name: "Kabir Rao", email: "kabir@example.demo", invested: 42000, status: "Active", joined: "02 Oct 2025" },
    { name: "Ananya Iyer", email: "ananya@example.demo", invested: 67000, status: "Review", joined: "21 Oct 2025" },
    { name: "Rohan Kapoor", email: "rohan@example.demo", invested: 18000, status: "Active", joined: "03 Nov 2025" }
];