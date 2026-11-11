# AeroLog

AeroLog is a flight log for anyone who flies. You can log flights you piloted, flew on as a passenger, or spotted from the ground, then filter your log and see totals.

CS 348 project, Stage 2. Built with Next.js (App Router), TypeScript, Tailwind CSS, and PostgreSQL.

## What Stage 2 covers

**Requirement 1: flight log (insert, update, delete)**

- `/flights` lists every flight with Edit and Delete on each row.
- `/flights/new` adds a flight. `/flights/[id]/edit` changes or deletes one.
- The Airline, From, To, and Aircraft type dropdowns are filled from the `airlines`, `airports`, and `aircraft_types` tables when the page loads. Nothing is hardcoded, so adding a row to one of those tables makes it show up in the form.
- The form checks the input before it saves. Duration is required unless the role is "spotted", since you usually don't know how long a flight you spotted took.

**Requirement 2: filterable report**

- `/report` filters by date range, role, airline, aircraft type, aircraft category, and airport (counts a flight if it left from or landed at that airport).
- For the filtered flights it shows the flight count, total hours, average and longest duration, number of airports visited, and the most visited airport.
- It also breaks the results down by aircraft type and by role, lists the top airports, and shows the matching flights.
- The filters go in the URL, so a report can be bookmarked or shared.

## Database

Main table: `flights`. Supporting tables: `airlines`, `airports`, `aircraft_types`. Each flight points to one aircraft type, an origin airport, a destination airport, and optionally an airline (private flights have none).

- `db/schema.sql` creates the tables, constraints, and indexes.
- `db/seed.sql` loads sample data (10 airlines, 15 airports, 13 aircraft types, 30 flights).

All queries use parameter placeholders (`$1`, `$2`, ...) through the `pg` driver, so user input never gets pasted into the SQL text. The report builds its WHERE clause from whichever filters are set, but only the placeholders go into the query string.

## Running it

Use Node 22 or 24 (LTS). Node 25 breaks Tailwind's native build.

1. Install packages:

   ```
   npm install
   ```

2. Create `.env.local` in the project root with your Postgres connection string (Neon or local):

   ```
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```

3. Create the tables and load the sample data. This drops and recreates the AeroLog tables:

   ```
   npm run db:reset
   ```

4. Start the app and open http://localhost:3000:

   ```
   npm run dev
   ```

## Files

- `src/lib/db.ts`: connection pool and the shared `query` helper
- `src/lib/flights.ts`: flight queries (list, get, insert, update, delete) and dropdown lookups
- `src/lib/report.ts`: report filters and the aggregate queries
- `src/app/flights/`: flight list, add and edit pages, form, and server actions
- `src/app/report/page.tsx`: report page
- `scripts/db-reset.mjs`: runs the schema and seed files against `DATABASE_URL`
