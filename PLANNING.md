# Dough — Planning

Personal finances tracker. Parses bank CSV exports, lets you categorize transactions, and visualizes spending.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Database | PostgreSQL via Supabase |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |
| CSV parsing | PapaParse |
| Deploy | Vercel (app) + Supabase (DB) |

---

## Plan of Attack

1. **Foundation** — scaffold, Supabase, Drizzle, full schema, seed categories
2. **Transaction UI** — list, filters, add/edit form, delete, split, status flow — all against seeded data
3. **CSV import** — file upload, per-bank parsers, raw_transactions, auto-create pending transactions
4. **Visualizations** — time-period views, charts, category/merchant breakdowns

---

## Data Model

### `raw_transactions`
Immutable. One row per CSV line. Never edited after import.
```
id            uuid PK
bank_source   enum('barclays' | 'amex' | 'revolut')
uploaded_at   timestamp
raw_data      jsonb  -- full original CSV row preserved
```

### `categories`
```
id    uuid PK
name  text
```

### `subcategories`
```
id           uuid PK
category_id  uuid FK → categories
name         text
```

### `transactions`
Mutable. Created from raw transactions. This is what you work with day-to-day.
```
id                 uuid PK
raw_transaction_id uuid FK → raw_transactions  -- nullable (manual entries); multiple transactions can share one raw (splits)
date               date
description        text
amount             decimal  -- negative = expense, positive = income
merchant           text     -- normalized merchant name
notes              text
bank_source        enum('barclays' | 'amex' | 'revolut')
category_id        uuid FK → categories     -- required
subcategory_id     uuid FK → subcategories  -- required
status             enum('pending' | 'categorized')
uploaded_at        timestamp
created_at         timestamp
```

---

## Initial Categories (seed data — expand later in app)

| Category | Subcategories |
|---|---|
| Food | Groceries, Eating Out |
| Transport | Commute, Travel |
| Home | Bills & Rent, Maintenance |
| Entertainment | Subscriptions, Activities |
| Income | Salary, Other |

---

## MVP Scope

1. **Upload** — parse Barclays, Amex, Revolut CSVs and store as raw transactions
2. **Review** — auto-create pending transactions from raw; view and edit them
3. **Categorize** — assign category + subcategory (both required to mark as 'categorized')
4. **Edit** — update date, description, merchant, notes; split a transaction; delete
5. **Visualize** — list view with filters (category, subcategory, merchant, bank, date range); weekly / monthly / quarterly / annual spending totals

---

## Future Features

- AI auto-categorization (suggest category based on merchant/description history)
- Per-category budgets + budget vs. actual views
- Overall monthly budget tracking
- Web Push notifications (service workers — possible in browser without native app)
- Mobile push notifications
- Fetch transactions via bank APIs (Open Banking / Plaid)
- Email summaries and alerts
- Multi-user support with auth (Clerk or NextAuth)

---

## CSV Parsing Strategy

Each bank gets its own parser module. Columns differ per bank — exact mapping to be confirmed once real exports are available. Known formats:

- **Barclays** — `Date`, `Amount`, `Subcategory`, `Memo`
- **Amex** — `Date`, `Amount`, `Description`
- **Revolut** — `Started Date`, `Amount`, `Description`, `Currency`, `State`

All parsers normalize output to the `raw_transactions` shape.

---

## Key Rules

- Raw transactions are **immutable** — never updated after import
- Transactions are the **working copy** — all edits happen here
- Splitting a transaction creates two new transactions both pointing to the same `raw_transaction_id`
- Category + subcategory are **required** to reach `categorized` status
- No auth in MVP — single user
