# 💰 Personal Finance Dashboard

A full-stack personal finance dashboard with **Plaid sandbox integration**, real transaction categorization, and a beautiful spending breakdown UI.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **Financial Data**: Plaid API (sandbox)

## Features

- 🏦 **Plaid Link Integration** — Connect real bank accounts (sandbox mode)
- 📊 **Spending Breakdown** — Donut chart by category with percentages
- 📈 **Monthly Trend Chart** — 6-month income vs spending comparison
- 💳 **Account Overview** — All connected accounts with live balances
- 💸 **Transaction List** — Searchable, filterable, paginated
- 🎯 **Budget Tracker** — Set monthly budgets per category, track progress
- 🔄 **Auto-Sync** — Refresh transactions and balances on demand

---

## Setup

### 1. Clone & Install

```bash
git clone <repo>
cd finance-dashboard
npm install
```

### 2. Set up PostgreSQL

```bash
# Using Docker (recommended)
docker run --name finance-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=finance_dashboard -p 5432:5432 -d postgres

# Or use any PostgreSQL instance
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/finance_dashboard"
PLAID_CLIENT_ID="your_client_id"       # From dashboard.plaid.com
PLAID_SECRET="your_sandbox_secret"     # Sandbox secret
PLAID_ENV="sandbox"
```

**Get Plaid credentials:**
1. Sign up at [dashboard.plaid.com](https://dashboard.plaid.com)
2. Create an app → get Client ID + Sandbox Secret (free)

### 4. Set up Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed with 90 days of demo data
npm run db:seed
```

After seeding, add the user ID to `.env`:
```bash
# Get the user ID
npx prisma studio  # Opens at localhost:5555 → Users table → copy id

# Add to .env
DEMO_USER_ID="clxxxxxxxxxxxxxxxxxxxxxxxx"
```

### 5. Run

```bash
npm run dev
# Open http://localhost:3000
```

---

## Connecting a Bank (Sandbox)

1. Click **"Connect Bank"** in the header
2. Search for any bank (e.g., "Chase", "Bank of America")
3. Use Plaid sandbox credentials:
   - **Username**: `user_good`
   - **Password**: `pass_good`
4. Transactions will import automatically

**Sandbox test accounts available**: Chase, Wells Fargo, Citi, and 10,000+ more.

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── plaid/
│   │   │   ├── create-link-token/  # Generate Plaid Link token
│   │   │   ├── exchange-token/     # Exchange public token → access token
│   │   │   └── sync/               # Refresh transactions
│   │   ├── transactions/           # Paginated transaction API
│   │   ├── categories/             # Category aggregation API
│   │   └── dashboard/              # Dashboard data aggregation
│   └── dashboard/
│       └── page.tsx                # Server component → data fetching
├── components/
│   ├── charts/
│   │   ├── SpendingChart.tsx       # Recharts donut chart
│   │   └── MonthlyTrendChart.tsx   # Recharts bar chart
│   └── dashboard/
│       ├── DashboardClient.tsx     # Main client layout + tabs
│       ├── AccountsPanel.tsx       # Account list with balances
│       ├── CategoryBreakdown.tsx   # Category bars
│       ├── TransactionList.tsx     # Transaction rows
│       ├── BudgetTracker.tsx       # Budget cards with progress
│       ├── PlaidConnect.tsx        # Plaid Link button
│       └── NetWorthCard.tsx        # Net worth summary
├── lib/
│   ├── plaid.ts                    # Plaid client + category colors
│   ├── prisma.ts                   # Prisma singleton
│   └── utils.ts                    # formatCurrency, dates, etc.
├── types/
│   └── index.ts                    # TypeScript interfaces
└── prisma/
    ├── schema.prisma               # DB schema
    └── seed.ts                     # 90-day demo data seeder
```

---

## Extending

### Add Webhooks (Real-time updates)
```ts
// POST /api/plaid/webhook
// Handle TRANSACTIONS_SYNC, ITEM_ERROR events
```

### Add Authentication
Integrate NextAuth.js for multi-user support:
```bash
npm install next-auth
```

### Add Investment Accounts
Enable `Products.Investments` in `src/lib/plaid.ts` and fetch via `plaidClient.investmentsHoldingsGet()`.

### Production Checklist
- [ ] Encrypt Plaid `access_token` in DB (use `libsodium` or AWS KMS)
- [ ] Add NextAuth for authentication
- [ ] Set `PLAID_ENV=production` and use production Plaid secret
- [ ] Enable Plaid webhooks for real-time transaction updates
- [ ] Add rate limiting to API routes
- [ ] Set up cron job for daily transaction sync

---

## Demo Data

The seed script generates:
- 3 accounts (checking, savings, credit card)
- ~400 transactions across 90 days
- Realistic merchant names and categories
- Bi-monthly payroll deposits
- 7 budget categories pre-configured

No Plaid credentials needed for the demo — just run `npm run db:seed`.
