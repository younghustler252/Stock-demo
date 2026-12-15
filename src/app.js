import { money, plans, seed, customers } from "./data.js";
import "./styles.css";

const root = document.querySelector("#app");
const KEY = "vestora-state-v2";
const saved = localStorage.getItem(KEY);
const state = saved ? JSON.parse(saved) : {
    user: { ...seed.user }, wallet: seed.wallet, investments: structuredClone(seed.investments),
    transactions: structuredClone(seed.transactions), users: customers.map((user, index) => ({
        ...user, id: "VS" + String(index + 1).padStart(4, "0"), wallet: index === 0 ? seed.wallet : 0,
        profit: 0, investments: index === 0 ? structuredClone(seed.investments) : [], transactions: index === 0 ? structuredClone(seed.transactions) : []
    })), profits: []
};
let page = location.hash.slice(1) || "home";
let role = "investor";
let toastTimer;

const save = () => {
    const current = state.users.find(user => user.email.toLowerCase() === state.user.email.toLowerCase());
    if (current) {
        current.name = state.user.name;
        current.wallet = state.wallet;
        current.invested = state.investments.reduce((sum, item) => sum + item.principal, 0);
        current.investments = structuredClone(state.investments);
        current.transactions = structuredClone(state.transactions);
    }
    localStorage.setItem(KEY, JSON.stringify(state));
};
const icon = (name) => ({home:"⌂", investments:"◈", wallet:"▣", profile:"◎", users:"♧", chart:"↗", arrow:"↗", plus:"+", logout:"↗", bell:"◌"})[name] || "•";
const toast = (message) => {
    let node = document.querySelector(".toast");
    if (!node) { node = document.createElement("div"); node.className = "toast"; document.body.append(node); }
    node.textContent = message; node.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
};
const go = (next) => { page = next; location.hash = next; render(); window.scrollTo(0, 0); };
const button = (label, target, cls = "button button-primary") => '<button class="' + cls + '" data-go="' + target + '">' + label + '</button>';
const navItems = () => role === "admin"
    ? [["admin","Overview","home"],["admin-users","Users","users"],["admin-plans","Plans","investments"],["admin-profits","Profits","chart"]]
    : [["dashboard","Home","home"],["investments","Investments","investments"],["wallet","Wallet","wallet"],["profile","Profile","profile"]];
const bottomNav = () => '<nav class="bottom-nav">' + navItems().map(([target,label,glyph]) => '<button data-go="' + target + '" class="' + (page === target ? "selected" : "") + '"><span>' + icon(glyph) + '</span><small>' + label + '</small></button>').join("") + '</nav>';
const header = (label) => '<header class="app-header"><a class="wordmark" href="#dashboard"><i>V</i> vestora</a><span>' + label + '</span><button class="avatar" data-go="profile">' + (state.user.name || "V").slice(0,1).toUpperCase() + '</button></header>';
const shell = (content, label = "Your account") => '<div class="app-view">' + header(label) + '<main class="app-content">' + content + '</main>' + bottomNav() + '</div>';
const field = (label,name,type="text",placeholder="") => '<label class="field">' + label + '<input name="' + name + '" type="' + type + '" placeholder="' + placeholder + '" required></label>';
const planCard = (plan, index) => '<article class="plan-tile tone-' + (index % 3) + '"><div class="plan-top"><span>' + plan.category + '</span><b>' + plan.days + ' DAYS</b></div><h3>' + plan.name + '</h3><p>' + plan.description + '</p><div class="plan-foot"><div><small>Start from</small><strong>' + money(plan.amount) + '</strong></div><div><small>Illustrative return</small><strong>' + plan.rate + '%</strong></div></div><button data-invest="' + plan.id + '" class="plan-action">View plan <span>↗</span></button></article>';
function landing() {
    return '<div class="landing"><header class="landing-nav"><a class="wordmark" href="#"><i>V</i> vestora</a><nav><a href="#features">Why Vestora</a><a href="#plans">Plans</a></nav><div class="nav-actions">' + button("Log in","login","button button-quiet") + button("Get started","signup") + '</div></header><main><section class="hero wrap"><div class="hero-copy"><span class="kicker"><i></i> A clearer way to grow</span><h1>Make your money<br><em>move with purpose.</em></h1><p>Explore curated investment opportunities, follow your progress and keep your financial journey in one place.</p><div class="hero-buttons">' + button("Start investing ↗","signup") + button("Explore plans ↓","plans","button button-outline") + '</div><div class="hero-trust"><span>✳ Thoughtful choices</span><span>✳ Simple tracking</span><span>✳ Clear insights</span></div></div><div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="hero-card"><div class="hero-card-head"><span>PORTFOLIO SNAPSHOT</span><b>↗</b></div><small>Illustrative portfolio value</small><strong>₹2,48,650</strong><div class="hero-growth">↗ 8.42% <span>sample movement</span></div><svg viewBox="0 0 420 140" preserveAspectRatio="none"><path d="M0 115 C35 108 42 70 78 82 S130 108 155 73 S205 95 240 55 S290 70 315 37 S370 48 420 8" fill="none" stroke="#b7f36a" stroke-width="4" stroke-linecap="round"/><path d="M0 115 C35 108 42 70 78 82 S130 108 155 73 S205 95 240 55 S290 70 315 37 S370 48 420 8 L420 140 L0 140Z" fill="url(#area)" opacity=".18"/><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b7f36a"/><stop offset="1" stop-color="#b7f36a" stop-opacity="0"/></linearGradient></defs></svg><div class="hero-card-foot"><span>INVESTED <b>₹1,80,000</b></span><span>RETURNS <b>+₹18,650</b></span></div></div><div class="float-chip">✦ Built around your goals</div></div></section><section class="ticker"><span>INVEST WITH CLARITY</span><b>✳</b><span>STAY IN CONTROL</span><b>✳</b><span>GROW WITH INTENTION</span></section><section class="feature-section wrap" id="features"><span class="kicker">THE VESTORA EXPERIENCE</span><h2>Everything in its<br><em>right place.</em></h2><div class="feature-row"><article><i>01</i><h3>Find your direction</h3><p>Explore straightforward plans with clear terms and simple comparisons.</p></article><article><i>02</i><h3>See the whole picture</h3><p>Keep your investments, wallet and activity together in one view.</p></article><article><i>03</i><h3>Stay in control</h3><p>Follow progress and manage your account without unnecessary complexity.</p></article></div></section><section class="landing-plans" id="plans"><div class="wrap"><div class="section-title"><div><span class="kicker">EXPLORE OPPORTUNITIES</span><h2>Find a plan that<br><em>fits your pace.</em></h2></div>' + button("See all plans ↗","signup","button button-outline") + '</div><div class="plan-grid">' + plans.map(planCard).join("") + '</div></div></section></main><footer class="landing-footer"><a class="wordmark" href="#"><i>V</i> vestora</a><span>Invest with intention.</span><span>© 2026 Vestora</span></footer></div>';
}
function auth(kind) {
    return '<div class="auth-screen"><a class="wordmark" href="#"><i>V</i> vestora</a><section class="auth-card"><span class="kicker">' + (kind === "login" ? "WELCOME BACK" : "YOUR NEXT CHAPTER") + '</span><h1>' + (kind === "login" ? "Good to see you." : "Let’s get started.") + '</h1><p>' + (kind === "login" ? "Sign in to pick up where you left off." : "Create your Vestora account in a few simple steps.") + '</p><form id="auth-form">' + (kind === "signup" ? field("Your name","name","text","Full name") : "") + field("Email address","email","email","you@example.com") + field("Password","password","password","Enter password") + '<label class="field">Continue as<select name="role"><option value="investor">Investor</option><option value="admin">Administrator</option></select></label><button class="button button-primary button-wide">' + (kind === "login" ? "Sign in" : "Create account") + ' ↗</button></form><div class="auth-switch">' + (kind === "login" ? 'New to Vestora? <a href="#signup">Create an account</a>' : 'Already have an account? <a href="#login">Sign in</a>') + '</div><small class="auth-note">This experience uses sample account data. No real funds or investments are processed.</small></section></div>';
}
function investorHome() {
    const invested = state.investments.reduce((sum, item) => sum + item.principal, 0);
    const active = state.investments.filter(item => item.status === "Active").length;
    return '<div class="greeting"><div><span class="kicker">YOUR OVERVIEW</span><h1>Hello, ' + state.user.name.split(" ")[0] + ' <span>✳</span></h1><p>Here’s how your portfolio is looking.</p></div><span class="date-pill">15 DEC 2026</span></div><section class="balance-card"><div class="balance-head"><span>TOTAL PORTFOLIO VALUE</span><span class="balance-live">● OVERVIEW</span></div><strong>' + money(invested + 6850) + '</strong><div class="balance-change">↗ ₹6,850 <span>illustrative growth</span></div><div class="balance-bottom"><div><small>Amount invested</small><b>' + money(invested) + '</b></div><div><small>Active plans</small><b>' + active + '</b></div><div><small>Wallet balance</small><b>' + money(state.wallet) + '</b></div></div><div class="balance-decoration"></div></section><div class="quick-actions"><button data-go="plans"><i>＋</i><span>Explore plans</span></button><button data-go="wallet"><i>↗</i><span>Add funds</span></button><button data-go="investments"><i>◈</i><span>My plans</span></button></div><section class="content-section"><div class="section-line"><h2>Your investments</h2><button data-go="investments">View all ↗</button></div>' + (state.investments.length ? state.investments.slice(0,3).map(item => '<article class="investment-row"><div class="investment-icon">◈</div><div class="investment-info"><b>' + item.plan + '</b><small>' + item.id + ' · ' + item.days + ' days</small></div><div class="investment-amount"><b>' + money(item.principal) + '</b><small>' + item.status + '</small></div></article>').join("") : '<p class="muted">Your investments will appear here.</p>') + '</section><section class="content-section"><div class="section-line"><h2>Discover plans</h2><button data-go="plans">Explore ↗</button></div><div class="mini-plan-row">' + plans.slice(0,2).map((plan,index)=>planCard(plan,index)).join("") + '</div></section>';
}
function investmentsPage() {
    return '<div class="page-intro"><span class="kicker">YOUR PORTFOLIO</span><h1>Investments</h1><p>All your active and completed plans, in one place.</p></div><div class="investment-summary"><span>Total invested</span><strong>' + money(state.investments.reduce((sum,item)=>sum+item.principal,0)) + '</strong></div>' + state.investments.map(item => '<article class="holding-card"><div class="holding-top"><span class="holding-symbol">◈</span><span class="status-tag">' + item.status + '</span></div><h3>' + item.plan + '</h3><div class="holding-amount">' + money(item.principal) + '</div><div class="holding-details"><span>Projected value <b>' + money(item.projected) + '</b></span><span>Duration <b>' + item.days + ' days</b></span></div><div class="progress-track"><i style="width:' + item.progress + '%"></i></div><small class="muted">' + item.progress + '% complete</small></article>').join("") + '<div class="page-cta">' + button("Explore more plans ↗","plans") + '</div>';
}
function plansPage() {
    return '<div class="page-intro"><span class="kicker">EXPLORE</span><h1>Choose your next move.</h1><p>Compare the options and explore what fits your goals.</p></div><div class="plan-grid">' + plans.map(planCard).join("") + '</div>';
}
function walletPage() {
    return '<div class="page-intro"><span class="kicker">YOUR MONEY</span><h1>Wallet</h1><p>Manage your available balance and recent activity.</p></div><section class="wallet-card"><small>AVAILABLE BALANCE</small><strong>' + money(state.wallet) + '</strong><span>Vestora account</span><div class="wallet-orb"></div></section><div class="wallet-forms"><form id="deposit-form" class="form-panel"><h3>Add funds</h3><p>Enter an amount to simulate a wallet deposit.</p>' + field("Amount (₹)","amount","number","Minimum ₹100") + '<button class="button button-primary button-wide">Add funds ↗</button></form><form id="withdraw-form" class="form-panel"><h3>Withdraw</h3><p>Request a simulated withdrawal from your wallet.</p>' + field("Amount (₹)","amount","number","Enter amount") + '<button class="button button-outline button-wide">Request withdrawal</button></form></div><section class="content-section"><div class="section-line"><h2>Recent activity</h2></div>' + state.transactions.slice(0,6).map(transactionRow).join("") + '</section>';
}
const transactionRow = item => '<div class="transaction-row"><span class="transaction-icon">' + (item.amount > 0 ? "↙" : "↗") + '</span><div><b>' + item.detail + '</b><small>' + item.type + ' · ' + item.date + '</small></div><strong class="' + (item.amount > 0 ? "positive" : "") + '">' + (item.amount > 0 ? "+" : "−") + money(Math.abs(item.amount)) + '</strong></div>';
function profilePage() {
    return '<div class="page-intro"><span class="kicker">ACCOUNT</span><h1>Your profile</h1><p>Keep your details up to date.</p></div><form id="profile-form" class="form-panel profile-form"><div class="profile-avatar">' + state.user.name.slice(0,1) + '</div>' + field("Full name","name","text",state.user.name) + field("Email address","email","email",state.user.email) + field("Phone number","phone","tel",state.user.phone || "") + field("City","city","text",state.user.city || "") + '<button class="button button-primary button-wide">Save changes</button></form><button class="button button-outline button-wide logout-button" data-action="logout">Sign out</button>';
}
function adminOverview() {
    const totalInvested = state.users.reduce((sum,user)=>sum+(user.invested||0),0);
    const activePlans = state.users.reduce((sum,user)=>sum+(user.investments||[]).filter(item=>item.status==="Active").length,0);
    return '<div class="page-intro"><span class="kicker">CONTROL ROOM</span><h1>Overview</h1><p>A quick look at your platform activity.</p></div><div class="admin-stats"><article><small>TOTAL USERS</small><strong>' + state.users.length + '</strong><span>Registered accounts</span></article><article><small>ACTIVE PLANS</small><strong>' + activePlans + '</strong><span>Across all users</span></article><article><small>TOTAL INVESTED</small><strong>' + money(totalInvested) + '</strong><span>Sample principal</span></article><article><small>PROFITS ASSIGNED</small><strong>' + money(state.profits.reduce((sum,item)=>sum+item.amount,0)) + '</strong><span>Admin allocations</span></article></div><section class="content-section"><div class="section-line"><h2>Recent users</h2><button data-go="admin-users">All users ↗</button></div>' + state.users.slice(0,5).map(user=>'<div class="user-row"><span class="user-avatar">' + user.name.slice(0,1) + '</span><div><b>' + user.name + '</b><small>' + user.email + '</small></div><strong>' + money(user.invested||0) + '</strong></div>').join("") + '</section>';
}
function adminUsers() {
    return '<div class="page-intro"><span class="kicker">PEOPLE</span><h1>Users</h1><p>Investor accounts registered on Vestora.</p></div><form id="user-form" class="form-panel"><h3>Add investor</h3>' + field("Full name","name","text","Investor name") + field("Email","email","email","investor@example.com") + '<button class="button button-primary button-wide">Add user</button></form><section class="content-section">' + state.users.map(user=>'<div class="user-row"><span class="user-avatar">' + user.name.slice(0,1) + '</span><div><b>' + user.name + '</b><small>' + user.email + '</small></div><strong>' + money(user.invested||0) + '</strong></div>').join("") + '</section>';
}
function adminProfits() {
    return '<div class="page-intro"><span class="kicker">ACCOUNT OPERATIONS</span><h1>Assign profit</h1><p>Credit a sample profit to an investor account.</p></div><form id="profit-form" class="form-panel"><h3>New profit assignment</h3><label class="field">Investor<select name="email">' + state.users.map(user=>'<option value="' + user.email + '">' + user.name + ' · ' + user.email + '</option>').join("") + '</select></label>' + field("Amount (₹)","amount","number","Enter profit amount") + field("Note","note","text","Monthly profit allocation") + '<button class="button button-primary button-wide">Assign profit ↗</button></form><section class="content-section"><div class="section-line"><h2>Recent assignments</h2></div>' + state.profits.slice().reverse().map(item=>'<div class="transaction-row"><div><b>' + item.name + '</b><small>' + item.date + ' · ' + item.note + '</small></div><strong class="positive">+' + money(item.amount) + '</strong></div>').join("") + '</section>';
}
function adminPlans() {
    return '<div class="page-intro"><span class="kicker">PRODUCTS</span><h1>Plans</h1><p>Investment plans currently available on the platform.</p></div><div class="plan-grid">' + plans.map(planCard).join("") + '</div>';
}
function render() {
    if (page === "home" || page === "terms" || page === "privacy") { root.innerHTML = landing(); return; }
    if (page === "login" || page === "signup") { root.innerHTML = auth(page); return; }
    if (page === "plans") { root.innerHTML = shell(plansPage(), "Explore"); return; }
    if (page.startsWith("admin")) role = "admin"; else role = "investor";
    const views = { dashboard:investorHome, investments:investmentsPage, wallet:walletPage, profile:profilePage, "admin":adminOverview, "admin-users":adminUsers, "admin-profits":adminProfits, "admin-plans":adminPlans };
    root.innerHTML = shell((views[page] || investorHome)(), role === "admin" ? "Admin" : "My account");
}
document.addEventListener("click", event => {
    const goTarget = event.target.closest("[data-go]");
    const investTarget = event.target.closest("[data-invest]");
    const actionTarget = event.target.closest("[data-action]");
    if (goTarget) { go(goTarget.dataset.go); return; }
    if (investTarget) { go("plan-" + investTarget.dataset.invest); return; }
    if (!actionTarget) return;
    if (actionTarget.dataset.action === "logout") { go("home"); toast("You have signed out."); }
});
document.addEventListener("click", event => {
    const target = event.target.closest("[data-plan-confirm]");
    if (!target) return;
    const plan = plans.find(item=>item.id===target.dataset.planConfirm);
    if (!plan) return;
    if (state.wallet < plan.amount) { toast("Your wallet balance is too low."); go("wallet"); return; }
    state.wallet -= plan.amount;
    const investment = { id:"VS"+Date.now().toString().slice(-6), plan:plan.name, principal:plan.amount, projected:plan.amount*(1+plan.rate/100), days:plan.days, progress:0, status:"Active", date:"15 Dec 2026" };
    state.investments.unshift(investment);
    state.transactions.unshift({ id:"TX"+Date.now(), type:"Investment", detail:plan.name, amount:-plan.amount, date:"15 Dec 2026", status:"Completed" });
    save(); go("investments"); toast("Investment added to your portfolio.");
});
document.addEventListener("submit", event => {
    event.preventDefault();
    const form=event.target, data=new FormData(form);
    if (form.id==="auth-form") {
        const email=String(data.get("email")||"").trim();
        const selectedRole=data.get("role");
        if (selectedRole==="admin") { role="admin"; state.user={name:"Vestora Admin",email}; go("admin"); return; }
        const account=state.users.find(user=>user.email.toLowerCase()===email.toLowerCase());
        if (account) { state.user={...state.user,...account}; state.wallet=account.wallet||0; state.investments=structuredClone(account.investments||[]); state.transactions=structuredClone(account.transactions||[]); }
        else { state.user={name:String(data.get("name")||email.split("@")[0]),email}; state.wallet=0; state.investments=[]; state.transactions=[]; state.users.push({id:"VS"+Date.now(),name:state.user.name,email,invested:0,wallet:0,profit:0,investments:[],transactions:[],status:"Active"}); }
        save(); role="investor"; go("dashboard"); return;
    }
    if (form.id==="deposit-form" || form.id==="withdraw-form") {
        const amount=Number(data.get("amount"));
        if (!Number.isFinite(amount)||amount<100) { toast("Enter an amount of at least ₹100."); return; }
        if (form.id==="withdraw-form" && amount>state.wallet) { toast("Insufficient wallet balance."); return; }
        state.wallet += form.id==="deposit-form" ? amount : -amount;
        state.transactions.unshift({id:"TX"+Date.now(),type:form.id==="deposit-form"?"Deposit":"Withdrawal",detail:form.id==="deposit-form"?"Wallet funding":"Withdrawal request",amount:form.id==="deposit-form"?amount:-amount,date:"15 Dec 2026",status:form.id==="deposit-form"?"Completed":"Pending"});
        save(); render(); toast("Your request has been recorded."); return;
    }
    if (form.id==="profile-form") { state.user.name=data.get("name");state.user.email=data.get("email");state.user.phone=data.get("phone");state.user.city=data.get("city");save();render();toast("Profile updated.");return; }
    if (form.id==="user-form") {
        const name=String(data.get("name")).trim(), email=String(data.get("email")).trim();
        if(state.users.some(user=>user.email.toLowerCase()===email.toLowerCase())){toast("This email already exists.");return;}
        state.users.push({id:"VS"+Date.now(),name,email,invested:0,wallet:0,profit:0,investments:[],transactions:[],status:"Active"});
        save();render();toast("Investor account created.");return;
    }
    if (form.id==="profit-form") {
        const email=data.get("email"), amount=Number(data.get("amount")), user=state.users.find(item=>item.email===email);
        if(!user||!Number.isFinite(amount)||amount<=0){toast("Enter a valid profit amount.");return;}
        user.wallet=(user.wallet||0)+amount; user.profit=(user.profit||0)+amount; user.transactions||=[];
        const assignment={id:"PF"+Date.now(),email,name:user.name,amount,note:String(data.get("note")||"Profit allocation"),date:"15 Dec 2026"};
        state.profits.push(assignment); user.transactions.unshift({id:assignment.id,type:"Profit",detail:assignment.note,amount,date:assignment.date,status:"Completed"});
        if(state.user.email===email){state.wallet+=amount;state.transactions.unshift(user.transactions[0]);}
        save();render();toast("Profit assigned successfully.");return;
    }
});
function detailPage(id) {
    const plan=plans.find(item=>item.id===id);
    if(!plan)return plansPage();
    return '<div class="page-intro"><button class="back-link" data-go="plans">← All plans</button><span class="kicker">' + plan.category + '</span><h1>' + plan.name + '</h1><p>' + plan.description + '</p></div><section class="detail-card tone-' + plans.indexOf(plan)%3 + '"><small>MINIMUM INVESTMENT</small><strong>' + money(plan.amount) + '</strong><div class="plan-foot"><span>' + plan.days + ' days</span><span>' + plan.rate + '% illustrative return</span></div></section><div class="form-panel"><h3>Plan overview</h3><p>Duration: ' + plan.days + ' days</p><p>Risk profile: ' + plan.risk + '</p><p>Projected value: ' + money(plan.amount*(1+plan.rate/100)) + '</p><button class="button button-primary button-wide" data-plan-confirm="' + plan.id + '">Continue ↗</button></div>';
}
const originalRender = render;
render = function() {
    if (page.startsWith("plan-")) { role="investor"; root.innerHTML=shell(detailPage(page.slice(5)),"Plan details"); return; }
    originalRender();
};
window.addEventListener("hashchange",()=>{page=location.hash.slice(1)||"home";render();});
render();
