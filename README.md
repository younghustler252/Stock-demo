# Vestora — Investment Platform Demo

A responsive frontend prototype for a fictional Indian investment platform. Built with Vite and vanilla JavaScript, with a premium fintech visual system and local mock state.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Demo access

- Customer: `investor@vestora.demo`
- Password: `vestora123`
- Admin: `admin@vestora.demo` with any password of at least four characters, or use **Admin preview** from the customer workspace.

The login is intentionally simulated. Any valid email and password of at least four characters will enter the customer demo. Known sample customer emails load their own browser-local demo account; new emails create a new sample account.

## Included experiences

- Marketing landing page, FAQs and sample plan previews
- Simulated login and registration
- Customer dashboard, performance visualisation, holdings and investment records
- Plan details and local-state sample investment flow
- Wallet deposit and withdrawal simulations
- Transaction history, notifications, profile and support
- Admin overview, demo customer directory, investment records, transaction monitoring, withdrawal review and profit assignment workflow
- Responsive layouts and browser-local demo persistence

## Important

Vestora is a fictional product demonstration. It is not a licensed or operational investment service, does not provide financial advice, and does not accept or move real money. The admin workspace is a client-side simulation, not a real backend: there is no server, database, secure authentication, or shared account access across devices/browsers. Plans, customers, transactions, balances, projected returns and performance figures are illustrative. Do not enter real passwords, bank details or sensitive personal information.

All state is stored in the current browser using localStorage. The admin can add sample users and assign illustrative profit to an account. When that user signs in in the same browser, the assigned amount appears in their demo wallet and transaction history. Use **Profile & settings → Reset demo data** to restore the sample account.

## Stack

- Vite
- Vanilla JavaScript (ES modules)
- CSS
- Browser localStorage
