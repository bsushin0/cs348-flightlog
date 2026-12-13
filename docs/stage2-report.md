# AeroLog: Stage 2 Report

Stage 2 added the real part of the project: a PostgreSQL database, a way to insert, update and delete flights (Requirement 1), and a filtered report (Requirement 2). It also put the app on the web.

## What I added in Stage 2

### Database (`db/`)
- `schema.sql` creates five tables: `airlines`, `airports`, `aircraft_types`, `flight_roles` and `flights`. It also creates the indexes. The file starts with `DROP TABLE IF EXISTS`, so running it again wipes the data.
- `seed.sql` loads sample data: 3 roles, 11 airlines, 22 airports, 16 aircraft types and 30 flights.
- `setup.mjs` runs both files against the database in `DATABASE_URL`. It is for a fresh database only.
- The full table design is in `database-design.md`.

### Database code (`src/lib/`)
- `db.ts`: one shared connection pool and a `query()` function that every query goes through.
- `lookups.ts`: reads roles, airlines, airports, aircraft types and categories for the dropdowns.
- `flights.ts`: list, get, insert, update and delete for flights.
- `validation.ts`: checks the form values before they reach the database.
- `report.ts`: builds the filtered report queries.
- `format.ts`: turns minutes into text like `1h 15m`.

### Pages (`src/app/`)
- `flights/page.tsx`: the flight list.
- `flights/new/page.tsx` and `flights/[id]/edit/page.tsx`: the add and edit forms.
- `flights/FlightForm.tsx` and `flights/DeleteButton.tsx`: the form and the delete button.
- `flights/actions.ts`: the server actions for create, update and delete.
- `reports/page.tsx`: the filtered report.
- `components/Nav.tsx`: the nav bar with Home, Flights and Report. `layout.tsx` and `page.tsx` were updated to use it.

### Setup and hosting
- `pg` (node-postgres) added to `package.json`, plus a `db:setup` script.
- `.env.example` shows the shape of `DATABASE_URL`. The real value lives in `.env.local` and in Vercel, never in git.
- The database is hosted on Neon. The app is deployed on Vercel from the GitHub repo.
- The README now has setup steps, a map of the repo and an AI Usage section.

## How it works

### Connecting to the database
`db.ts` reads `DATABASE_URL` and creates a pool of up to 5 connections. The pool is stored on `globalThis` so hot reload in development does not open a new pool every time a file changes. Every query in the app calls `query(sql, params)`. The SQL text only has placeholders like `$1` and `$2`, and the values are passed separately. Postgres treats those values as data, never as SQL, so a value like `'; DROP TABLE flights;--` is just a string. This is also the base for the SQL injection protection in Stage 3.

### The flight list
`flights/page.tsx` is a server component. When someone opens `/flights`, the server calls `listFlights()`, which runs one query joining `flights` to `flight_roles`, `aircraft_types`, `airlines` and `airports` twice (origin and destination). The result is rendered as a table. The page is marked `force-dynamic` so it always reads fresh data instead of a cached copy.

### Insert and update
The add and edit pages call `getFormLookups()` to load the dropdown options from the database, then show `FlightForm`. `FlightForm` is a client component using React's `useActionState`, so it can show an error under the form without reloading the page. On submit, the form calls a server action in `actions.ts`:

1. `parseFlightForm` checks the values: the date, the ids, a duration from 1 to 3000 minutes, a flight number of up to 8 letters or digits, a registration, and notes up to 500 characters.
2. If something is wrong, the action returns an error message and the form shows it.
3. If it passes, `insertFlight` or `updateFlightRow` runs a parameterized INSERT or UPDATE.
4. If the database rejects it (for example a foreign key that no longer exists), `friendlyDbError` turns the Postgres error code into a readable message.
5. On success the action calls `revalidatePath` for `/flights` and `/reports` so both pages refresh, then redirects to `/flights?msg=created` (or `updated`). The list reads `msg` and shows the green confirmation.

`redirect()` works by throwing, so it has to sit outside the `try` block. Otherwise the `catch` would swallow it.

### Delete
Each row has a `DeleteButton`. It asks for confirmation with the browser's confirm box, then submits a form to the `deleteFlight` action. The action checks that the id is a positive integer, runs `DELETE ... WHERE flight_id = $1`, refreshes the pages and redirects with `msg=deleted`. All foreign keys are `ON DELETE RESTRICT`, so deleting the flight row is always allowed, but deleting an airline or airport that a flight uses is not.

### The report
The report page is a plain GET form, so the filters end up in the URL (for example `/reports?from=2026-01-01&role=passenger`). That makes a filtered report easy to reload or share. The filters are:

- from and to dates
- role (checkboxes, none checked means all)
- aircraft category
- airline
- minimum duration

`reports/page.tsx` reads the URL values and checks them before using them, then passes them to `runReport` in `report.ts`.

`buildWhere` creates the WHERE clause. For each filter that is set, it adds one condition and pushes the value onto a params list, so the text only ever has `$1`, `$2` and so on. A filter that is not set adds nothing.

`FILTERED_CTE` is a `WITH filtered AS (...)` query. It joins the tables, applies the WHERE clause, and works out each flight's distance in nautical miles from the airport coordinates using the haversine formula. Every section of the report starts from this one filtered set, so the sections always agree with each other.

`runReport` runs five queries at the same time with `Promise.all`:

1. Summary: flight count, total time, average, longest flight and total distance. Distance only counts roles where I was on the aircraft (`onboard`), so a spotted flight does not add miles.
2. Top 5 airports, counting both origin and destination.
3. Breakdown by aircraft type.
4. Breakdown by role.
5. The list of matching flights.

The Reset link goes back to `/reports` with no values. The form has a `key` built from the current URL values, so React remounts it and every field clears.

### Dropdowns built from the database
Nothing in the dropdowns is typed into the code. `lookups.ts` has one query for each list. Adding a row to `airlines` in the database makes it show up on the Add flight form and in the report's airline filter, with no code change. That is what I show at the end of the demo.

### Indexes
`schema.sql` has indexes on the flight date, on role and date together, and on each foreign key column (aircraft type, airline, origin and destination). They match how the report and list filter and join. I will go through them in Stage 3.

## Before and after check
With From 2026-01-01, To 2026-12-31, Passenger only and Widebody jet, the report shows 5 flights, 58h 00m and 24,583 nm. After adding EWR to DOH on a B777-300ER for 760 minutes, the same filters show 6 flights, 70h 40m and 30,409 nm. The total time goes up by exactly 12h 40m.

## Deployment
The app is on Vercel and connected to the GitHub repo, so a push to `main` deploys it. `DATABASE_URL` is stored in Vercel as a sensitive environment variable. The app has no login yet, so anyone with the link can change the data.

## Not done yet (Stage 3)
SQL injection write-up, index justification, transactions and isolation levels, and the AI usage discussion in the recorded demo.
