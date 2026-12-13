# AeroLog

A flight log for pilots, frequent flyers and plane spotters. You can log flights you flew, flew on, or spotted, then see stats across aircraft, airlines and airports. This is my CS348 database project.

Stack: Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL on Neon, `pg` for database access.

## Run it locally

1. Install Node 22 or 24 (LTS). Node 25 breaks the Tailwind native build.
2. `npm install`
3. Copy `.env.example` to `.env.local` and paste your Neon connection string as `DATABASE_URL`.
4. `npm run db:setup` creates the tables and loads the sample data. It drops and recreates the tables, so only run it on a database you don't mind resetting.
5. `npm run dev`, then open http://localhost:3000

## What's in the repo

- `db/schema.sql`, `db/seed.sql`, `db/setup.mjs`: tables, sample data, and the setup script
- `src/lib/`: database code (`db.ts`, `flights.ts`, `lookups.ts`, `report.ts`, `validation.ts`)
- `src/app/flights/`: Requirement 1, add / edit / delete flights
- `src/app/reports/`: Requirement 2, the filtered report
- `docs/database-design.md`: Stage 2 database design
- `docs/stage1-report.md`, `docs/stage2-report.md`, `docs/stage3-report.md`: what was added in each stage and how it works
- `db/stage3-demo.mjs`, `db/stage3-explain.mjs`: scripts that show SQL injection protection, transactions, isolation levels and index speedups against the database

## AI Usage

I used Claude (Anthropic) while building this project. It helped with the setting up the database, creating the sample data, debugging the Next.js pages and server actions, the report SQL, and a first draft of the docs in `docs/`.
