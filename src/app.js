import { money, plans, seed, customers } from "./data.js";
import "./styles.css";
import "./mobile-first.css";

const app = document.querySelector("#app");
const stored = localStorage.getItem("vestora-demo-state");
const state = stored ? JSON.parse(stored) : structuredClone(seed);
state.customers ||= structuredClone(customers).map((customer, index) => ({ ...customer, id: "USR-" + String(index + 1).padStart(4, "0"), profit: 0, wallet: 0 }));
state.profitAssignments ||= [];
const defaultCustomer = state.customers.find(customer => customer.email.toLowerCase() === seed.user.email.toLowerCase());
if (defaultCustomer) { defaultCustomer.wallet ??= seed.wallet; defaultCustomer.transactions ||= structuredClone(seed.transactions); defaultCustomer.investments ||= structuredClone(seed.investments); defaultCustomer.name = seed.user.name; }
let page = location.hash.replace("#", "") || "home";
let role = localStorage.getItem("vestora-role") || "customer";
let toastTimer;

const icon = (name, size = 18) => {
    const paths = {
        grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/>',
        wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/><path d="M7 5V3h12"/>',
        layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
        receipt: '<path d="M4 3h16v18l-4-2-4 2-4-2-4 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
        bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        help: '<circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.6 2.6 0 1 1 4.5 1.8c-1.2 1.2-2 1.5-2 3M12 17h.01"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
        logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
        arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
        close: '<path d="m18 6-12 12M6 6l12 12"/>',
        shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
        spark: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z"/><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z"/>'
    };
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name] || paths.grid)+'</svg>';
};

const save = () => {
    if (state.user?.email) {
        let account = state.customers.find(customer => customer.email.toLowerCase() === state.user.email.toLowerCase());
        if (!account) {
            account = { id: "USR-" + String(Date.now()).slice(-6), name: state.user.name, email: state.user.email, invested: 0, profit: 0, wallet: 0, status: "Active", joined: new Date().toLocaleDateString("en-IN") };
            state.customers.push(account);
        }
        account.name = state.user.name;
        account.invested = state.investments.reduce((total, investment) => total + investment.principal, 0);
        account.wallet = state.wallet;
        account.transactions = structuredClone(state.transactions);
        account.investments = structuredClone(state.investments);
    }
    localStorage.setItem("vestora-demo-state", JSON.stringify(state));
};
const toast = (message) => {
    let el = document.querySelector(".toast");
    if (!el) {
        el = document.createElement("div");
        el.className = "toast";
        document.body.append(el);
    }
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
};
const navigate = (next) => {
    page = next;
    location.hash = next;
    window.scrollTo(0, 0);
    render();
};
const button = (label, action, cls = "btn btn-primary", extra = "") => '<button class="'+cls+'" '+(action === "plans" ? 'data-page="plans"' : 'data-action="'+action+'"')+' '+extra+'>'+label+'</button>';
const status = (value) => '<span class="status '+value.toLowerCase()+'">'+value+'</span>';
const navItem = (key, label, glyph) => '<button class="nav-link '+(page === key ? "active" : "")+'" data-page="'+key+'">'+icon(glyph)+'<span>'+label+'</span></button>';
const brand = '<a class="brand" href="#home"><span class="brand-mark">v.</span><span>vestora<span class="brand-dot">.</span></span></a>';

function landing() {
    return '<div class="site-nav wrap">'+brand+'<nav><a href="#how">How it works</a><a href="#opportunities">Opportunities</a><a href="#about">Why Vestora</a><a href="#faq">FAQs</a></nav><div class="nav-actions"><button class="btn btn-ghost" data-page="login">Log in</button><button class="btn btn-primary" data-page="signup">Get started '+icon("arrow",15)+'</button></div><button class="mobile-menu" data-action="mobile-nav">'+icon("menu")+'</button></div>'+
    '<main><section class="hero wrap"><div class="hero-copy"><div class="eyebrow"><span class="pulse"></span> A clearer way to explore investing</div><h1>Make your money<br/>move with <em>meaning.</em></h1><p class="hero-lede">A more considered investing experience. Explore illustrative opportunities, follow your portfolio and build confidence in every step.</p><div class="hero-actions">'+button('Explore the platform '+icon("arrow",16),"signup")+'<button class="btn btn-secondary" data-page="login">View live demo</button></div><div class="hero-proof"><div class="avatar-stack"><span>AM</span><span>DS</span><span>KR</span><span>+</span></div><div><strong>Designed around your goals</strong><small>Simple tools. Clear information. You in control.</small></div></div></div>'+
    '<div class="hero-visual"><div class="visual-glow"></div><div class="portfolio-card"><div class="portfolio-top"><span>PORTFOLIO OVERVIEW</span><span class="live-tag"><i></i> DEMO DATA</span></div><div class="portfolio-label">Illustrative portfolio value</div><div class="portfolio-value">₹1,42,850 <span>+8.42%</span></div><div class="chart-wrap">'+chart([18,24,21,32,29,42,38,51,47,61,57,73,68,84,78,92])+'</div><div class="chart-foot"><span>01 NOV</span><span>15 NOV</span><span>01 DEC</span><span>14 DEC</span></div><div class="asset-row"><div><span class="asset-icon mint-bg">↗</span><span><b>Growth Select</b><small>Illustrative · 30 days</small></span></div><strong>₹29,500</strong></div><div class="asset-row"><div><span class="asset-icon gold-bg">◈</span><span><b>Wealth Builder</b><small>Illustrative · 60 days</small></span></div><strong>₹62,000</strong></div></div><div class="floating-note"><span class="note-icon">✦</span><div><b>Clarity at every step</b><small>Understand before you invest</small></div></div><div class="visual-caption">Illustrative interface · Not actual investment performance</div></div></section>'+
    '<section class="trust-strip"><div class="wrap trust-inner"><span>BUILT FOR CLARITY</span><b>'+icon("shield",17)+' Transparent by design</b><b>'+icon("chart",17)+' Insightful portfolio tools</b><b>'+icon("layers",17)+' Flexible plan discovery</b><b>'+icon("user",17)+' Your goals, your pace</b></div></section>'+
    '<section class="section wrap" id="about"><div class="section-heading"><div><div class="eyebrow">A BETTER WAY TO BEGIN</div><h2>Investing should feel<br/>less complicated.</h2></div><p>Vestora brings your investment journey into one calm, considered space — from exploring opportunities to understanding your progress.</p></div><div class="feature-grid"><article class="feature-card feature-large"><span class="feature-icon">'+icon("chart",22)+'</span><h3>Your money, in perspective.</h3><p>See your portfolio value, allocations and illustrative performance in one easy-to-understand view.</p><div class="mini-bars"><i style="height:35%"></i><i style="height:53%"></i><i style="height:45%"></i><i style="height:70%"></i><i style="height:61%"></i><i style="height:88%"></i><i style="height:76%"></i><i style="height:100%"></i></div></article><article class="feature-card"><span class="feature-icon blue-icon">'+icon("layers",22)+'</span><h3>Explore with context.</h3><p>Compare sample opportunities with clear timelines, amounts and risk notes.</p><div class="feature-stat">03 <small>sample plans</small></div></article><article class="feature-card"><span class="feature-icon gold-icon">'+icon("shield",22)+'</span><h3>Clarity comes first.</h3><p>Understand the assumptions behind every illustrative figure. No hidden promises.</p><div class="feature-stat">100% <small>demo transparency</small></div></article></div></section>'+
    '<section class="section soft-section" id="how"><div class="wrap"><div class="center-heading"><div class="eyebrow">A SIMPLE JOURNEY</div><h2>From curious to confident.</h2><p>Three simple steps to explore the Vestora experience.</p></div><div class="steps-grid"><article><span>01</span><div class="step-icon">'+icon("user",22)+'</div><h3>Create your space</h3><p>Set up a demo profile and get a personal view of your investment journey.</p></article><article><span>02</span><div class="step-icon">'+icon("layers",22)+'</div><h3>Explore opportunities</h3><p>Review sample plans, compare terms and understand the risk information.</p></article><article><span>03</span><div class="step-icon">'+icon("chart",22)+'</div><h3>Track your progress</h3><p>See your holdings, transaction history and illustrative portfolio performance.</p></article></div></div></section>'+
    '<section class="section wrap" id="opportunities"><div class="section-heading"><div><div class="eyebrow">EXPLORE THE POSSIBILITIES</div><h2>Sample plans. Clear details.</h2></div><p>Explore fictional investment examples created to demonstrate how opportunities could be presented inside the platform.</p></div><div class="plan-grid">'+plans.map(planCard).join("")+'</div><div class="center-cta">'+button('Explore all sample plans '+icon("arrow",16),"plans","btn btn-secondary")+'</div><p class="disclaimer">All plans, amounts and projected returns shown are fictional illustrative examples, not offers or expected results.</p></section>'+
    '<section class="stats-section"><div class="wrap stats-inner"><div><div class="eyebrow">THE EXPERIENCE AT A GLANCE</div><h2>Designed for a more<br/>informed investor.</h2><p>These are product-demo metrics, not live platform or financial performance data.</p></div><div class="stat-items"><div><strong>3</strong><span>Illustrative plans</span></div><div><strong>24/7</strong><span>Demo access</span></div><div><strong>₹0</strong><span>Real money involved</span></div><div><strong>100%</strong><span>Simulated activity</span></div></div></div></section>'+
    '<section class="section wrap testimonials"><div class="center-heading"><div class="eyebrow">A THOUGHTFUL EXPERIENCE</div><h2>Made to feel more human.</h2><p>Fictional feedback written for this product demonstration.</p></div><div class="quote-grid"><article><div class="stars">★★★★★</div><p>“I can finally understand what I am looking at without feeling overwhelmed by numbers.”</p><div class="person"><span>PS</span><div><b>Priya S.</b><small>Demo persona · Bengaluru</small></div></div></article><article><div class="stars">★★★★★</div><p>“The way the plans are explained makes it much easier to compare the details.”</p><div class="person"><span>RK</span><div><b>Rahul K.</b><small>Demo persona · Pune</small></div></div></article><article><div class="stars">★★★★★</div><p>“A clean experience that puts the important information where I expect it.”</p><div class="person"><span>AM</span><div><b>Ananya M.</b><small>Demo persona · Mumbai</small></div></div></article></div></section>'+
    '<section class="faq-section" id="faq"><div class="wrap faq-layout"><div><div class="eyebrow">GOOD QUESTIONS</div><h2>A little more<br/>peace of mind.</h2><p>Some helpful answers about this prototype.</p></div><div class="faq-list">'+[['Is Vestora a real investment service?','No. Vestora is a frontend demonstration only. It is not a licensed or operational investment service.'],['Are the returns guaranteed?','No. All plans and projected returns are fictional examples used to demonstrate the interface. They are not forecasts, guarantees or investment advice.'],['Can I deposit or withdraw money?','You can explore simulated deposit and withdrawal flows. No payment gateway, bank transfer or real transaction is connected.'],['What happens to my demo account?','Demo data is stored locally in your browser. Do not enter real passwords, banking details or sensitive personal information.']].map(([q,a])=>'<details><summary>'+q+'<span>+</span></summary><p>'+a+'</p></details>').join("")+'</div></div></section></main>'+
    '<section class="legal-note wrap" id="terms"><div><div class="eyebrow">TERMS OF USE</div><h3>A demonstration, not a financial service.</h3><p>Vestora is a fictional frontend prototype. Nothing on this website is an offer, solicitation, recommendation or promise of returns. No real investment, payment, deposit or withdrawal can be made through this demo.</p></div></section><section class="legal-note wrap" id="privacy"><div><div class="eyebrow">PRIVACY</div><h3>Your demo data stays in this browser.</h3><p>Sample profile and activity data are stored locally using browser storage. Do not submit real passwords, bank details or sensitive personal information. Clearing browser storage or resetting the demo removes the sample state.</p></div></section><footer class="footer"><div class="wrap"><div class="footer-top"><div>'+brand+'<p>A more considered way to explore your financial future.</p></div><div><b>Explore</b><a href="#how">How it works</a><a href="#opportunities">Sample plans</a><a href="#faq">FAQs</a></div><div><b>Company</b><a href="#about">About Vestora</a><a href="#terms">Terms of use</a><a href="#privacy">Privacy</a></div><div><b>Get in touch</b><a href="mailto:hello@vestora.demo">hello@vestora.demo</a><span>Demo experience only</span></div></div><div class="footer-bottom"><span>© 2026 Vestora. Product demonstration.</span><span>Not a financial institution · No real investments</span></div></div></footer>';
}

function chart(values) {
    const points = values.map((v,i) => (i*100/(values.length-1))+","+(100-v)).join(" ");
    return '<svg class="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#75c9a8" stop-opacity=".26"/><stop offset="100%" stop-color="#75c9a8" stop-opacity="0"/></linearGradient></defs><path d="M '+points+' L 100 100 L 0 100 Z" fill="url(#fill)"/><polyline points="'+points+'" fill="none" stroke="#75c9a8" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function planCard(plan) {
    return '<article class="plan-card '+(plan.featured ? "featured" : "")+'"><div class="plan-card-top"><span class="plan-tag">'+plan.category+'</span>'+(plan.featured ? '<span class="popular">POPULAR</span>' : '')+'</div><h3>'+plan.name+'</h3><p>'+plan.description+'</p><div class="plan-amount">'+money(plan.amount)+'<small>Minimum amount</small></div><div class="plan-metrics"><div><span>Duration</span><b>'+plan.days+' days</b></div><div><span>Illustrative return</span><b class="green">'+plan.rate+'%</b></div><div><span>Risk profile</span><b>'+plan.risk+'</b></div></div><button class="btn '+(plan.featured ? "btn-primary" : "btn-secondary")+' full" data-action="plan-'+plan.id+'">View plan details '+icon("arrow",15)+'</button></article>';
}

function auth(mode) {
    return '<div class="auth-page"><div class="auth-side"><div class="auth-brand">'+brand+'</div><div class="auth-message"><div class="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h1>Make room for<br/><em>what’s next.</em></h1><p>Explore your goals with a clearer, calmer investing experience.</p><div class="auth-mini-card"><span>✦</span><div><b>Thoughtful by design</b><small>A demo platform built around clarity.</small></div></div></div><div class="auth-side-foot">VESTORA · PRODUCT DEMONSTRATION</div></div><div class="auth-main"><button class="back-link" data-page="home">← Back to website</button><div class="auth-form-wrap"><div class="eyebrow">'+(mode === "login" ? "WELCOME BACK" : "START EXPLORING")+'</div><h2>'+(mode === "login" ? "Welcome back." : "Create your account.")+'</h2><p>'+(mode === "login" ? "Sign in to continue to your demo dashboard." : "A few details to set up your demo space.")+'</p><form id="auth-form">'+(mode === "signup" ? '<label>Full name<input name="name" placeholder="e.g. Aarav Mehta" required /></label>' : '')+'<label>Email address<input name="email" type="email" placeholder="you@example.com" value="'+(mode === "login" ? "investor@vestora.demo" : "")+'" required /></label><label>Password<input name="password" type="password" placeholder="Enter any demo password" value="'+(mode === "login" ? "vestora123" : "")+'" required minlength="4" /></label>'+(mode === "signup" ? '<label class="check-label"><input type="checkbox" required /> I understand this is a simulated demo platform.</label>' : '<div class="form-between"><span>Demo access</span><b>investor@vestora.demo</b></div>')+'<button class="btn btn-primary full" type="submit">'+(mode === "login" ? "Sign in to dashboard" : "Create demo account")+' '+icon("arrow",16)+'</button></form><div class="auth-switch">'+(mode === "login" ? 'New to Vestora? <button data-page="signup">Create an account</button>' : 'Already have a demo account? <button data-page="login">Sign in</button>')+'</div><div class="auth-disclaimer">'+icon("shield",15)+' Demo only. Never enter real financial or banking credentials.</div></div></div></div>';
}

const menuGroups = [
    { label: "OVERVIEW", items: [["dashboard","Dashboard","grid"],["portfolio","Portfolio","chart"],["investments","My investments","layers"]] },
    { label: "MONEY", items: [["plans","Explore plans","chart"],["transactions","Transactions","receipt"],["wallet","Wallet","wallet"]] },
    { label: "YOUR SPACE", items: [["notifications","Notifications","bell"],["profile","Profile & settings","user"],["support","Help & support","help"]] }
];
const adminItems = [["admin","Overview","grid"],["admin-customers","Customers","user"],["admin-investments","Investments","chart"],["admin-profits","Assign profit","spark"],["admin-transactions","Transactions","receipt"],["admin-withdrawals","Withdrawals","wallet"]];
const mobileCustomerItems = [["dashboard","Home","grid"],["portfolio","Portfolio","chart"],["plans","Explore","layers"],["wallet","Wallet","wallet"]];
const mobileAdminItems = [["admin","Overview","grid"],["admin-customers","Users","user"],["admin-investments","Investments","chart"],["admin-profits","Profits","spark"]];

function shell(content) {
    const nav = role === "admin" ? '<div class="nav-group"><small>ADMINISTRATION</small>'+adminItems.map(([k,l,g])=>navItem(k,l,g)).join("")+'</div>' : menuGroups.map(group=>'<div class="nav-group"><small>'+group.label+'</small>'+group.items.map(([k,l,g])=>navItem(k,l,g)).join("")+'</div>').join("");
    return '<div class="app-shell"><aside class="sidebar" id="sidebar"><div class="sidebar-brand">'+brand+'<button class="sidebar-close" data-action="close-menu">'+icon("close")+'</button></div><div class="workspace-label">'+(role === "admin" ? "ADMIN WORKSPACE" : "INVESTOR WORKSPACE")+'</div>'+nav+'<div class="sidebar-bottom"><div class="demo-callout"><span>✦</span><b>Demo environment</b><p>All balances and activity are simulated.</p></div><button class="nav-link" data-action="logout">'+icon("logout")+'<span>Sign out</span></button></div></aside><div class="main-area"><header class="topbar"><button class="mobile-menu top-menu" data-action="open-menu">'+icon("menu")+'</button><div class="breadcrumb">Workspace <span>/</span> <b>'+pageLabel()+'</b></div><div class="top-actions"><button class="text-link role-switch" data-page="'+(role === "admin" ? "dashboard" : "admin")+'">'+(role === "admin" ? "Investor view" : "Admin preview")+'</button><span class="demo-pill"><i></i> DEMO MODE</span><button class="icon-btn" data-page="notifications">'+icon("bell")+'<i></i></button><button class="user-menu" data-page="profile"><span class="user-avatar">'+(role === "admin" ? "AD" : initials(state.user.name))+'</span><span><b>'+(role === "admin" ? "Admin User" : state.user.name)+'</b><small>'+(role === "admin" ? "Administrator" : "Investor account")+'</small></span></button></div></header><main class="workspace">'+content+'</main><footer class="app-footer"><span>© 2026 Vestora · Demo environment</span><span>Illustrative data only. Not financial advice or a live investment service.</span></footer></div><nav class="mobile-bottom-nav" aria-label="Primary navigation">' + (role === "admin" ? mobileAdminItems : mobileCustomerItems).map(([key,label,glyph]) => '<button class="mobile-nav-item '+(page === key ? "active" : "")+'" data-page="'+key+'">'+icon(glyph,20)+'<span>'+label+'</span></button>').join("") + '</nav></div><div class="mobile-overlay" data-action="close-menu"></div>';
}
function initials(name) { return name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase(); }
function pageLabel() { return ({dashboard:"Dashboard",portfolio:"Portfolio",investments:"My investments",plans:"Explore plans",transactions:"Transactions",wallet:"Wallet",notifications:"Notifications",profile:"Profile & settings",support:"Help & support",admin:"Overview","admin-customers":"Customers","admin-plans":"Plan management","admin-investments":"Investments","admin-transactions":"Transactions","admin-withdrawals":"Withdrawals","admin-profits":"Assign profit"})[page] || "Dashboard"; }
function pageHead(kicker,title,desc,action="") { return '<div class="page-heading"><div><div class="eyebrow">'+kicker+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>'+action+'</div>'; }
function metric(label,value,change,glyph,kind="") { return '<article class="metric-card"><div class="metric-top"><span>'+label+'</span><span class="metric-icon '+kind+'">'+icon(glyph,18)+'</span></div><strong>'+value+'</strong><small class="metric-change">'+change+'</small></article>'; }
function table(headers, rows) { return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div>'; }
function transactionRows(items) { return items.map(t=>'<tr><td><b>'+t.detail+'</b><small>'+t.id+'</small></td><td>'+t.type+'</td><td>'+t.date+'</td><td class="'+(t.amount > 0 ? "green" : "")+'">'+(t.amount > 0 ? "+" : "−")+money(Math.abs(t.amount))+'</td><td>'+status(t.status)+'</td></tr>').join(""); }
function dashboard() {
    const invested = state.investments.reduce((sum, investment) => sum + investment.principal, 0);
    const assignedProfit = state.profitAssignments.filter(item => item.email.toLowerCase() === state.user.email.toLowerCase()).reduce((sum, item) => sum + item.amount, 0);
    const active = state.investments.filter(investment => investment.status === "Active");
    const portfolioValue = invested + 6850 + assignedProfit;
    const latest = state.transactions.slice(0, 4);

    return pageHead("YOUR INVESTMENT SPACE", "Good to see you, " + state.user.name.split(" ")[0] + ".", "A simple view of your demo portfolio and recent activity.", button("Explore plans " + icon("arrow", 15), "plans")) +
        '<div class="demo-banner">' + icon("shield", 18) + '<div><b>This is your demo account</b><span>All balances, activity and returns are simulated. No real money is involved.</span></div></div>' +
        '<section class="portfolio-hero"><div class="portfolio-hero-top"><span>YOUR DEMO PORTFOLIO</span><span class="portfolio-hero-tag">ILLUSTRATIVE VALUE</span></div><strong>' + money(portfolioValue) + '</strong><p>Sample portfolio value · Not actual investment performance</p><div class="portfolio-hero-chart">' + chart([24, 30, 27, 38, 34, 45, 42, 54, 49, 63, 59, 69, 66, 78, 74, 91]) + '</div><div class="portfolio-hero-stats"><div><span>Total invested</span><b>' + money(invested) + '</b></div><div><span>Active plans</span><b>' + active.length + '</b></div><div><span>Demo wallet</span><b>' + money(state.wallet) + '</b></div></div></section>' +
        '<div class="dashboard-shortcuts"><button data-page="plans"><span class="shortcut-symbol">＋</span><b>Explore plans</b><small>See sample options</small></button><button data-page="portfolio"><span class="shortcut-symbol">↗</span><b>My portfolio</b><small>Review your holdings</small></button><button data-page="wallet"><span class="shortcut-symbol">₹</span><b>Wallet</b><small>View demo balance</small></button></div>' +
        '<section class="panel dashboard-section"><div class="panel-heading"><div><h3>Your investments</h3><p>' + state.investments.length + ' sample positions in your account</p></div><button class="text-link" data-page="investments">See all ' + icon("arrow", 14) + '</button></div>' +
        (state.investments.length ? '<div class="holding-list">' + state.investments.slice(0, 3).map(investment => '<div class="holding-row"><span class="holding-symbol">↗</span><div class="holding-name"><b>' + investment.plan + '</b><small>' + investment.id + ' · ' + investment.days + ' days</small></div><div class="holding-value"><b>' + money(investment.principal) + '</b><small>' + status(investment.status) + '</small></div></div>').join("") + '</div>' : '<div class="empty-state"><b>Your investment list is ready.</b><p>Explore a sample plan to see how an investment could appear here.</p><button class="btn btn-primary" data-page="plans">Explore sample plans</button></div>') +
        '</section><section class="panel dashboard-section"><div class="panel-heading"><div><h3>Recent activity</h3><p>Deposits, profits and other demo account updates</p></div><button class="text-link" data-page="transactions">View history ' + icon("arrow", 14) + '</button></div>' +
        (latest.length ? '<div class="activity-list">' + latest.map(transaction => '<div class="activity-row"><span class="activity-symbol">' + (transaction.type === "Profit" ? "↗" : transaction.type === "Withdrawal" ? "↘" : "＋") + '</span><div><b>' + transaction.detail + '</b><small>' + transaction.type + ' · ' + transaction.date + '</small></div><strong class="' + (transaction.amount > 0 ? "green" : "") + '">' + (transaction.amount > 0 ? "+" : "−") + money(Math.abs(transaction.amount)) + '</strong></div>').join("") + '</div>' : '<p class="empty-copy">Your demo activity will appear here.</p>') +
        '</section>';
}
function plansPage() { return pageHead("INVESTMENT OPPORTUNITIES","Explore sample plans","Compare illustrative investment examples. Review the terms and risk information before exploring.")+'<div class="demo-banner">'+icon("info",18)+'<div><b>Illustrative examples only</b><span>Projected returns are fictional, not guaranteed and not a representation of actual market performance.</span></div></div><div class="plan-grid app-plan-grid">'+plans.map(planCard).join("")+'</div>'; }
function investmentsPage() { return pageHead("YOUR JOURNEY","My investments","Track active and completed sample investments.")+'<div class="metrics-grid compact-metrics">'+metric("Total investments",state.investments.length,"All sample plans","layers")+metric("Active",state.investments.filter(i=>i.status==="Active").length,"Currently running","chart")+metric("Completed",state.investments.filter(i=>i.status==="Completed").length,"Matured examples","shield")+'</div><section class="panel table-panel"><div class="panel-heading"><div><h3>Investment records</h3><p>All figures are illustrative</p></div></div>'+table(["INVESTMENT","PRINCIPAL","PROJECTED VALUE","DURATION","PROGRESS","STATUS"],state.investments.map(i=>'<tr><td><b>'+i.plan+'</b><small>'+i.id+'</small></td><td>'+money(i.principal)+'</td><td class="green">'+money(i.projected)+'</td><td>'+i.days+' days</td><td><div class="progress"><i style="width:'+i.progress+'%"></i></div><small>'+i.progress+'%</small></td><td>'+status(i.status)+'</td></tr>').join(""))+'</section>'; }
function portfolioPage() { const total=state.investments.reduce((s,i)=>s+i.principal,0); return pageHead("PORTFOLIO","Your holdings","A consolidated view of your simulated investment positions.")+'<div class="metrics-grid">'+metric("Total principal",money(total),"Across sample holdings","layers")+metric("Illustrative current value",money(total+6850),"Includes sample growth","chart")+metric("Sample gain","+₹6,850","Not actual profit","spark")+'</div><section class="panel table-panel"><div class="panel-heading"><div><h3>Holdings breakdown</h3><p>Sample investment allocation</p></div></div>'+table(["PLAN","INVESTED","CURRENT VALUE","ALLOCATION","STATUS"],state.investments.map(i=>'<tr><td><b>'+i.plan+'</b><small>'+i.id+'</small></td><td>'+money(i.principal)+'</td><td>'+money(i.principal+(i.projected-i.principal)*i.progress/100)+'</td><td><div class="progress"><i style="width:'+(i.principal/total*100)+'%"></i></div></td><td>'+status(i.status)+'</td></tr>').join(""))+'</section>'; }
function transactionsPage() { return pageHead("ACTIVITY","Transaction history","Review every simulated wallet and investment activity.")+'<section class="panel table-panel"><div class="panel-heading"><div><h3>All transactions</h3><p>'+state.transactions.length+' records in this demo account</p></div><select class="period-select" id="transaction-filter"><option>All activity</option><option>Deposit</option><option>Investment</option><option>Withdrawal</option><option>Profit</option></select></div>'+table(["DESCRIPTION","TYPE","DATE","AMOUNT","STATUS"],transactionRows(state.transactions))+'</section>'; }
function walletPage() { return pageHead("YOUR MONEY","Wallet","Manage your simulated wallet balance and explore demo transaction flows.")+'<div class="wallet-layout"><section class="wallet-card"><span>AVAILABLE DEMO BALANCE</span><strong>'+money(state.wallet)+'</strong><small>Simulated balance · Not withdrawable cash</small><div class="wallet-card-bottom"><span>VESTORA WALLET</span><span>•••• 2048</span></div></section><div class="wallet-actions"><article class="panel"><span class="action-icon mint-bg">'+icon("plus")+'</span><h3>Add funds</h3><p>Simulate a wallet deposit. No payment gateway is connected.</p><form id="deposit-form"><label>Amount (₹)<input type="number" name="amount" min="100" max="1000000" placeholder="e.g. 5000" required /></label><button class="btn btn-primary full">Simulate deposit</button></form></article><article class="panel"><span class="action-icon gold-bg">'+icon("arrow",18)+'</span><h3>Request withdrawal</h3><p>Explore the withdrawal request interface using demo funds.</p><form id="withdraw-form"><label>Amount (₹)<input type="number" name="amount" min="100" max="1000000" placeholder="e.g. 2000" required /></label><button class="btn btn-secondary full">Simulate withdrawal</button></form></article></div></div><div class="demo-banner">'+icon("shield",18)+'<div><b>No real money moves through Vestora.</b><span>Deposit and withdrawal forms update only this browser’s local demo state.</span></div></div>'; }
function notificationsPage() { return pageHead("STAY IN THE LOOP","Notifications","Updates and reminders from your demo account.")+'<section class="panel notification-list">'+[['Investment update','Your Growth Select sample investment is progressing.','Today · 10:42 AM'],['Wallet activity','Your simulated wallet balance was updated.','Yesterday · 04:15 PM'],['Welcome to Vestora','Your demo investor space is ready to explore.','12 Dec 2026']].map(([a,b,c])=>'<article><span class="notification-icon">'+icon("bell")+'</span><div><b>'+a+'</b><p>'+b+'</p><small>'+c+'</small></div><i></i></article>').join("")+'</section>'; }
function profilePage() { return pageHead("YOUR ACCOUNT","Profile & settings","Manage your demo profile information and preferences.")+'<div class="profile-layout"><section class="panel profile-card"><div class="profile-cover"></div><div class="profile-avatar">'+initials(state.user.name)+'</div><h3>'+state.user.name+'</h3><p>'+state.user.email+'</p><span class="status active">Demo investor</span><div class="profile-meta"><span>Member since</span><b>'+state.user.joined+'</b></div></section><section class="panel"><div class="panel-heading"><div><h3>Personal information</h3><p>These details are stored locally in your browser.</p></div></div><form id="profile-form" class="profile-form"><label>Full name<input name="name" value="'+state.user.name+'" required /></label><label>Email address<input name="email" type="email" value="'+state.user.email+'" required /></label><label>Phone number<input name="phone" value="'+state.user.phone+'" /></label><label>City<input name="city" value="'+state.user.city+'" /></label><button class="btn btn-primary">Save changes</button></form></section></div><section class="panel settings-row"><div><h3>Demo preferences</h3><p>Reset the sample account to its original state.</p></div><button class="btn btn-danger" data-action="reset">Reset demo data</button></section>'; }
function supportPage() { return pageHead("WE'RE HERE TO HELP","How can we help?","Find answers or send a message to our demo support team.")+'<div class="support-layout"><section class="panel"><h3>Send us a message</h3><p>Our demo support form shows how a help request could work.</p><form id="support-form"><label>Topic<select name="topic"><option>Account & profile</option><option>Investment plans</option><option>Wallet & transactions</option><option>Technical issue</option></select></label><label>Your message<textarea name="message" rows="5" placeholder="Tell us how we can help..." required></textarea></label><button class="btn btn-primary">Submit demo request '+icon("arrow",15)+'</button></form></section><section class="panel support-contact"><span class="feature-icon">'+icon("help",22)+'</span><h3>Frequently asked</h3><details><summary>Is my information secure?</summary><p>This demo stores sample profile data in your browser only. Avoid entering sensitive information.</p></details><details><summary>Can I make a real investment?</summary><p>No. Vestora is a non-operational prototype.</p></details><details><summary>How do I reset the demo?</summary><p>Open Profile & settings and choose Reset demo data.</p></details><div class="support-email">✉ hello@vestora.demo</div></section></div>'; }
function adminPage() {
    const total=state.customers.reduce((sum,customer)=>sum+customer.invested,0);
    const pendingWithdrawals=state.customers.flatMap(customer=>customer.transactions||[]).filter(transaction=>transaction.type==="Withdrawal" && transaction.status==="Pending").length;
    return pageHead("PLATFORM CONTROL","Good evening, Admin.","A high-level view of your simulated Vestora platform.",'<button class="btn btn-secondary" data-action="export">Export report ↓</button>')+'<div class="demo-banner">'+icon("shield",18)+'<div><b>Administrator demo workspace</b><span>All customer records, investments and analytics are fictional sample data.</span></div></div><div class="metrics-grid">'+metric("Demo customers",String(state.customers.length),"Accounts in this browser","user")+metric("Total invested",money(total),"Sample principal value","layers","blue-icon")+metric("Assigned demo profit",money(state.profitAssignments.reduce((sum,item)=>sum+item.amount,0)),"Simulated account credits","chart","gold-icon")+metric("Pending withdrawals",String(pendingWithdrawals),"Requires demo review","wallet")+'</div><div class="dashboard-grid"><section class="panel performance-panel"><div class="panel-heading"><div><h3>Platform activity</h3><p>Illustrative monthly volume</p></div><span class="status active">Sample data</span></div><div class="chart-summary"><strong>'+money(total)+'</strong><span>Current sample principal</span></div><div class="dashboard-chart">'+chart([22,28,25,38,34,49,45,57,53,66,62,78,73,86,81,95])+'</div><div class="chart-axis"><span>JUL</span><span>AUG</span><span>SEP</span><span>OCT</span><span>NOV</span><span>DEC</span></div></section><section class="panel"><div class="panel-heading"><div><h3>Platform snapshot</h3><p>Demo operational metrics</p></div></div><div class="admin-snapshot"><div><span>Active plans</span><b>3</b></div><div><span>Active investors</span><b>'+state.customers.filter(customer=>customer.status==="Active").length+'</b></div><div><span>Pending reviews</span><b>'+pendingWithdrawals+'</b></div><div><span>Profit assignments</span><b>'+state.profitAssignments.length+'</b></div></div></section></div><section class="panel table-panel"><div class="panel-heading"><div><h3>Recent customers</h3><p>Sample customer records</p></div><button class="text-link" data-page="admin-customers">View customers '+icon("arrow",14)+'</button></div>'+table(["CUSTOMER","EMAIL","INVESTED","JOINED","STATUS"],state.customers.slice(0,4).map(c=>'<tr><td><b>'+c.name+'</b></td><td>'+c.email+'</td><td>'+money(c.invested)+'</td><td>'+c.joined+'</td><td>'+status(c.status)+'</td></tr>').join(""))+'</section>';
}
function adminCustomers() { const list = state.customers; return pageHead("USER MANAGEMENT","Customers","Manage the demo accounts that appear across the investor experience.")+'<section class="panel add-customer-panel"><div class="panel-heading"><div><h3>Add a demo investor</h3><p>Create a sample account that can sign in to this browser demo.</p></div></div><form id="customer-form" class="admin-form customer-create-form"><label>Full name<input name="name" placeholder="e.g. Meera Shah" required /></label><label>Email address<input name="email" type="email" placeholder="meera@example.demo" required /></label><button class="btn btn-primary">Create demo account</button></form></section><div class="admin-intro"><strong>'+list.length+' demo users</strong><span>These are fictional profiles stored in this browser.</span></div><section class="panel table-panel"><div class="panel-heading"><div><h3>Investor directory</h3><p>Search, inspect and manage sample accounts</p></div><input class="table-search" id="customer-search" placeholder="Search by name or email" /></div>'+table(["CUSTOMER","EMAIL","INVESTED","DEMO PROFIT","STATUS","ACTION"],list.map(c=>'<tr><td><b>'+c.name+'</b><small>'+c.id+'</small></td><td>'+c.email+'</td><td>'+money(c.invested)+'</td><td class="green">'+money(c.profit || 0)+'</td><td>'+status(c.status)+'</td><td><button class="text-link" data-action="customer-view" data-email="'+c.email+'">View account</button></td></tr>').join(""))+'</section>'; }
function adminProfits() { return pageHead("ACCOUNT OPERATIONS","Assign demo profit","Credit a simulated profit to an investor account and review the assignment history.")+'<div class="demo-banner">'+icon("shield",18)+'<div><b>Simulation only</b><span>Profit assignments update local demo records. They do not represent real earnings or money transfers.</span></div></div><div class="admin-action-grid"><section class="panel"><div class="panel-heading"><div><h3>New profit assignment</h3><p>Choose an investor and enter a sample amount.</p></div></div><form id="profit-form" class="admin-form"><label>Investor account<select name="email" required>'+state.customers.map(c=>'<option value="'+c.email+'">'+c.name+' · '+c.email+'</option>').join("")+'<option value="'+state.user.email+'">'+state.user.name+' · Current demo login</option></select></label><label>Profit amount (₹)<input name="amount" type="number" min="1" max="1000000" placeholder="e.g. 2500" required /></label><label>Reference note<input name="note" maxlength="80" placeholder="Monthly demo profit" /></label><button class="btn btn-primary">Assign demo profit</button></form></section><section class="panel"><h3>How this works</h3><p class="admin-help">1. Select a demo investor account.</p><p class="admin-help">2. Enter an illustrative profit amount.</p><p class="admin-help">3. The assignment is recorded in the admin history.</p><p class="admin-help">4. When assigned to the currently signed-in demo investor, the wallet and transaction history update immediately.</p></section></div><section class="panel table-panel"><div class="panel-heading"><div><h3>Profit assignment history</h3><p>'+state.profitAssignments.length+' recorded demo assignments</p></div></div>'+table(["DATE","INVESTOR","AMOUNT","NOTE","STATUS"],state.profitAssignments.slice().reverse().map(p=>'<tr><td>'+p.date+'</td><td><b>'+p.name+'</b><small>'+p.email+'</small></td><td class="green">'+money(p.amount)+'</td><td>'+p.note+'</td><td>'+status("Completed") +'</td></tr>').join(""))+'</section>'; }
function adminPlans() { return pageHead("PRODUCT CONFIGURATION","Plan management","Review the illustrative investment plans displayed to demo customers.",button("Add sample plan +","add-plan","btn btn-secondary"))+'<div class="plan-grid app-plan-grid">'+plans.map(planCard).join("")+'</div><p class="disclaimer">Plan editing is intentionally limited in this prototype. No live financial product is configured.</p>'; }
function adminInvestments() { const records=state.customers.flatMap(customer=>(customer.investments||[]).map(investment=>({...investment,customerName:customer.name}))); return pageHead("INVESTMENT MONITORING","Investment records","Review sample investment positions across demo investor accounts.")+'<section class="panel table-panel">'+table(["REFERENCE","CUSTOMER","PLAN","PRINCIPAL","PROJECTED","STATUS"],records.map(i=>'<tr><td><b>'+i.id+'</b></td><td>'+i.customerName+'</td><td>'+i.plan+'</td><td>'+money(i.principal)+'</td><td>'+money(i.projected)+'</td><td>'+status(i.status)+'</td></tr>').join(""))+'</section>'; }
function adminTransactions() { const records=state.customers.flatMap(customer=>(customer.transactions||[]).map(transaction=>({...transaction,customerName:customer.name}))); return pageHead("FINANCIAL OPERATIONS","Transaction monitoring","Review simulated activity across all demo investor accounts.")+'<section class="panel table-panel">'+table(["REFERENCE","CUSTOMER","TYPE","AMOUNT","DATE","STATUS"],records.map(t=>'<tr><td><b>'+t.id+'</b></td><td>'+t.customerName+'</td><td>'+t.type+'</td><td>'+money(Math.abs(t.amount))+'</td><td>'+t.date+'</td><td>'+status(t.status)+'</td></tr>').join(""))+'</section>'; }
function adminWithdrawals() { const requests=state.customers.flatMap(customer=>(customer.transactions||[]).filter(transaction=>transaction.type==="Withdrawal").map(transaction=>({...transaction,customerName:customer.name}))); return pageHead("REQUEST REVIEW","Withdrawal requests","Review simulated withdrawal requests. No bank transfers are possible.")+'<section class="panel table-panel">'+table(["REQUEST","CUSTOMER","AMOUNT","DATE","STATUS","ACTION"],requests.map(t=>'<tr><td><b>'+t.id+'</b></td><td>'+t.customerName+'</td><td>'+money(Math.abs(t.amount))+'</td><td>'+t.date+'</td><td>'+status(t.status)+'</td><td>'+(t.status==="Pending" ? '<button class="text-link" data-action="approve" data-id="'+t.id+'">Approve</button> · <button class="text-link danger-text" data-action="reject" data-id="'+t.id+'">Reject</button>' : "—")+'</td></tr>').join(""))+'</section>'; }

function detailPage(id) {
    const plan=plans.find(p=>p.id===id);
    if (!plan) return plansPage();
    return '<button class="back-link" data-page="plans">← Back to sample plans</button><div class="detail-layout"><section><div class="eyebrow">SAMPLE INVESTMENT · '+plan.category.toUpperCase()+'</div><h1>'+plan.name+'</h1><p class="detail-lede">'+plan.description+'</p><div class="detail-metrics"><div><span>Minimum amount</span><b>'+money(plan.amount)+'</b></div><div><span>Duration</span><b>'+plan.days+' days</b></div><div><span>Illustrative return</span><b class="green">'+plan.rate+'%</b></div></div><div class="panel detail-info"><h3>About this sample plan</h3><p>This fictional plan demonstrates how an investment opportunity could be presented. All projected values are hypothetical and are not based on market research or an actual investment product.</p><h4>Important information</h4><ul><li>Risk profile: '+plan.risk+'</li><li>Illustrative projection only — no return is guaranteed.</li><li>Actual investments may lose value, including the original capital.</li><li>This prototype does not execute trades or hold funds.</li></ul></div></section><aside class="panel invest-box"><div class="eyebrow">YOUR DEMO ALLOCATION</div><h3>Explore this plan</h3><div class="invest-amount">'+money(plan.amount)+'</div><span>Sample minimum investment</span><div class="estimate"><span>Illustrative projected value</span><b>'+money(plan.amount*(1+plan.rate/100))+'</b></div><div class="estimate"><span>Illustrative gain</span><b class="green">+ '+money(plan.amount*plan.rate/100)+'</b></div><button class="btn btn-primary full" data-action="invest-'+plan.id+'">Simulate investment '+icon("arrow",15)+'</button><p class="tiny-note">This action updates local demo data only. No money is collected.</p></aside></div>';
}

function render() {
    if (page === "home" || page === "terms" || page === "privacy") { app.innerHTML = landing(); return; }
    if (page === "login" || page === "signup") { app.innerHTML = auth(page); return; }
    const pages = { dashboard, plans:plansPage, investments:investmentsPage, portfolio:portfolioPage, transactions:transactionsPage, wallet:walletPage, notifications:notificationsPage, profile:profilePage, support:supportPage, admin:adminPage, "admin-customers":adminCustomers, "admin-plans":adminPlans, "admin-investments":adminInvestments, "admin-transactions":adminTransactions, "admin-withdrawals":adminWithdrawals, "admin-profits":adminProfits };
    if (page.startsWith("detail-")) { app.innerHTML = shell(detailPage(page.replace("detail-",""))); return; }
    if (page === "admin" || page.startsWith("admin-")) role = "admin";
    else role = "customer";
    app.innerHTML = shell((pages[page] || dashboard)());
}

document.addEventListener("click", (event) => {
    const pageTarget = event.target.closest("[data-page]");
    const actionTarget = event.target.closest("[data-action]");
    if (pageTarget) { navigate(pageTarget.dataset.page); return; }
    if (!actionTarget) return;
    const { action, id, name } = actionTarget.dataset;
    if (action === "signup") { navigate("signup"); return; }
    if (action === "mobile-nav" || action === "open-menu") { document.querySelector(".sidebar")?.classList.add("open"); document.querySelector(".mobile-overlay")?.classList.add("show"); }
    if (action === "close-menu") { document.querySelector(".sidebar")?.classList.remove("open"); document.querySelector(".mobile-overlay")?.classList.remove("show"); }
    if (action === "logout") { localStorage.removeItem("vestora-role"); role="customer"; navigate("home"); toast("You have signed out of the demo."); }
    if (action === "reset") { localStorage.removeItem("vestora-demo-state"); location.reload(); }
    if (action.startsWith("plan-")) navigate("detail-"+action.replace("plan-",""));
    if (action === "add-plan") toast("Plan creation is a preview-only admin action.");
    if (action === "customer-view") { const customer = state.customers.find(c => c.email === actionTarget.dataset.email); if (customer) toast(customer.name+" · "+money(customer.invested)+" invested · "+money(customer.profit || 0)+" demo profit."); }
    if (action === "export") {
        const csv = ["Customer,Email,Invested,Status",...customers.map(c=>[c.name,c.email,c.invested,c.status].join(","))].join("\n");
        const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="vestora-demo-customers.csv"; a.click(); URL.revokeObjectURL(a.href); toast("Demo report exported.");
    }
    if (action === "approve" || action === "reject") {
        const tx=state.transactions.find(t=>t.id===id) || state.customers.flatMap(customer=>customer.transactions||[]).find(transaction=>transaction.id===id);
        if (tx) { tx.status=action==="approve" ? "Completed" : "Rejected"; save(); render(); toast("Demo request "+tx.status.toLowerCase()+"."); }
    }
    if (action.startsWith("invest-")) {
        const plan=plans.find(p=>p.id===action.replace("invest-",""));
        if (plan) {
            if (state.wallet < plan.amount) { toast("Insufficient demo wallet balance. Add funds first."); navigate("wallet"); return; }
            state.wallet-=plan.amount;
            state.investments.unshift({id:"VST-"+Math.floor(10000+Math.random()*89999),plan:plan.name,principal:plan.amount,projected:plan.amount*(1+plan.rate/100),days:plan.days,progress:0,status:"Active",date:"14 Dec 2026"});
            state.transactions.unshift({id:"TXN-"+Math.floor(10000+Math.random()*89999),type:"Investment",detail:plan.name,amount:-plan.amount,date:"14 Dec 2026",status:"Completed"});
            save(); navigate("investments"); toast("Sample investment added to your demo portfolio.");
        }
    }
});

document.addEventListener("submit", (event) => {
    event.preventDefault();
    const form=event.target, data=new FormData(form);
    if (form.id==="auth-form") {
        const email=data.get("email").trim();
        if (!email) return;
        if (email.toLowerCase() === "admin@vestora.demo") {
            localStorage.setItem("vestora-role","admin"); role="admin"; navigate("admin"); toast("Welcome to the Vestora admin demo."); return;
        }
        const existingAccount = state.customers.find(customer => customer.email.toLowerCase() === email.toLowerCase());
        if (page==="signup") state.user.name=data.get("name").trim();
        else if (existingAccount) state.user.name=existingAccount.name;
        else state.user.name=email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, character => character.toUpperCase());
        state.user.email=email;
        if (existingAccount) {
            state.wallet = existingAccount.wallet ?? 0;
            state.transactions = structuredClone(existingAccount.transactions || []);
            state.investments = structuredClone(existingAccount.investments || []);
        } else {
            state.wallet = 0;
            state.transactions = [];
            state.investments = [];
        }
        save();
        if (email.toLowerCase() === "admin@vestora.demo") {
            localStorage.setItem("vestora-role","admin"); role="admin"; navigate("admin"); toast("Welcome to the Vestora admin demo.");
        } else {
            localStorage.setItem("vestora-role","customer"); role="customer"; navigate("dashboard"); toast("Welcome to your Vestora demo workspace.");
        }
    }
    if (form.id==="customer-form") {
        const name=String(data.get("name")||"").trim();
        const email=String(data.get("email")||"").trim();
        if (!name || !email.includes("@")) { toast("Enter a valid name and email address."); return; }
        if (state.customers.some(customer=>customer.email.toLowerCase()===email.toLowerCase())) { toast("A demo account already uses that email."); return; }
        state.customers.push({ id:"USR-"+String(Date.now()).slice(-6), name, email, invested:0, profit:0, wallet:0, transactions:[], investments:[], status:"Active", joined:new Date().toLocaleDateString("en-IN") });
        save(); render(); toast("Demo investor account created. They can now sign in with this email and any demo password.");
    }
    if (form.id==="profit-form") {
        const email = data.get("email");
        const amount = Number(data.get("amount"));
        const note = String(data.get("note") || "Demo profit assignment").trim() || "Demo profit assignment";
        if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) { toast("Enter a valid demo profit amount."); return; }
        const customer = state.customers.find(c => c.email === email);
        if (customer) {
            customer.profit = (customer.profit || 0) + amount;
            customer.wallet = (customer.wallet || 0) + amount;
            customer.transactions ||= [];
            customer.transactions.unshift({ id:"PRF-"+Date.now().toString().slice(-7), type:"Profit", detail:note, amount, date:new Date().toLocaleDateString("en-IN"), status:"Completed" });
        }
        if (email.toLowerCase() === state.user.email.toLowerCase()) {
            state.wallet += amount;
            state.transactions.unshift({ id:"PRF-"+Date.now().toString().slice(-7), type:"Profit", detail:note, amount, date:new Date().toLocaleDateString("en-IN"), status:"Completed" });
        }
        state.profitAssignments.push({ id:"PA-"+Date.now(), email, name:customer?.name || state.user.name, amount, note, date:new Date().toLocaleDateString("en-IN") });
        save(); render(); toast("Demo profit assigned successfully.");
    }
    if (form.id==="deposit-form") {
        const amount=Number(data.get("amount"));
        if (amount<100 || amount>1000000) { toast("Enter an amount between ₹100 and ₹10,00,000."); return; }
        state.wallet+=amount;
        state.transactions.unshift({id:"TXN-"+Date.now().toString().slice(-6),type:"Deposit",detail:"Simulated wallet deposit",amount,date:"14 Dec 2026",status:"Completed"});
        save(); render(); toast(money(amount)+" added to your demo wallet.");
    }
    if (form.id==="withdraw-form") {
        const amount=Number(data.get("amount"));
        if (amount<100 || amount>state.wallet) { toast("Enter a valid amount within your demo wallet balance."); return; }
        state.wallet-=amount;
        state.transactions.unshift({id:"TXN-"+Date.now().toString().slice(-6),type:"Withdrawal",detail:"Demo withdrawal request",amount:-amount,date:"14 Dec 2026",status:"Pending"});
        save(); render(); toast("Demo withdrawal request submitted.");
    }
    if (form.id==="profile-form") {
        state.user.name=data.get("name"); state.user.email=data.get("email"); state.user.phone=data.get("phone"); state.user.city=data.get("city");
        save(); render(); toast("Your demo profile has been updated.");
    }
    if (form.id==="support-form") { form.reset(); toast("Demo support request submitted successfully."); }
});

document.addEventListener("change", (event) => {
    if (event.target.id==="transaction-filter") {
        const filter=event.target.value;
        const items=filter==="All activity" ? state.transactions : state.transactions.filter(t=>t.type===filter);
        const body=document.querySelector("tbody");
        if (body) body.innerHTML=transactionRows(items);
    }
});
document.addEventListener("input", (event) => {
    if (event.target.id==="customer-search") {
        const query=event.target.value.toLowerCase();
        document.querySelectorAll("tbody tr").forEach(row=>row.style.display=row.textContent.toLowerCase().includes(query)?"":"none");
    }
});
window.addEventListener("hashchange",()=>{ page=location.hash.replace("#","")||"home"; render(); });
if (page==="home" && localStorage.getItem("vestora-role")==="customer" && location.hash==="#dashboard") page="dashboard";
render();