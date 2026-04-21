# Dough — Claude Context

Personal finances tracker app. See PLANNING.md for full requirements and data model.

## Stack
- **Next.js 15** (App Router, TypeScript)
- **PostgreSQL** on Supabase
- **Drizzle ORM**
- **Tailwind CSS + shadcn/ui**
- **Recharts** for charts
- **PapaParse** for CSV parsing
- Deploy: Vercel + Supabase

## Core Concepts
- `raw_transactions` — immutable import records; one row per CSV line; stores full CSV row as `raw_data` jsonb
- `transactions` — mutable working copy; created from raw; multiple can share one `raw_transaction_id` (splits)
- Both `category_id` and `subcategory_id` are required on transactions
- `status` is `pending` until both are set, then `categorized`

## What Not To Do
- Never mutate raw_transactions after insert
- Don't add auth — this is a single-user app (MVP)
- Don't add batch/upload tracking table — it was intentionally removed
