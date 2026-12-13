# AeroLog: Stage 3 Report

Live site: https://aerolog.sushinbandha.com/

Stage 3 is about protecting the database and making it behave under real use: SQL injection, indexes, and transactions with isolation levels. The app was already on Vercel and Neon from Stage 2, so the cloud deployment is the same one.

## What I added in Stage 3

- `src/lib/db.ts`: a `withTransaction()` helper. It takes one connection from the pool, runs BEGIN, runs the work, then COMMIT. If anything throws it runs ROLLBACK and rethrows. It can also set the isolation level and READ ONLY.
- `src/lib/flights.ts`: `insertRoundTrip()`, which saves a flight and its return flight in one transaction.
- `src/app/flights/FlightForm.tsx` and `actions.ts`: an "Also log the return flight" checkbox on the Add flight form, with an optional return flight number.
- `src/lib/report.ts`: the report now runs all five of its queries in one REPEATABLE READ, read-only transaction.
- `db/stage3-demo.mjs`: runs the injection, atomicity and isolation examples below against the real database.
- `db/stage3-explain.mjs`: runs EXPLAIN ANALYZE with and without the indexes on 200,000 test rows.

Both scripts leave the data as they found it. Run them with `node --env-file=.env.local db/stage3-demo.mjs` (or `stage3-explain.mjs`).

## SQL injection

SQL injection happens when user input gets pasted into the SQL text, so the database can't tell the input apart from the query. Every query in AeroLog goes through `query(sql, params)` in `db.ts`. The SQL only has `$1`, `$2` placeholders and the values travel separately, so Postgres only ever treats them as data.

I tested it with `db/stage3-demo.mjs`. With the input `X' OR '1'='1` as a flight number, a query built by string concatenation returned all 30 flights. The parameterized query returned 0. With `x'; DROP TABLE flights; --` as the notes, the concatenated version dropped the table (inside a transaction I rolled back), and the parameterized version just stored it as text.

The one place the SQL text is built dynamically is the report filters in `report.ts`. `buildWhere()` only adds fixed fragments like `f.flight_date >= $1::date` and pushes each value onto a `params` array, so no input ever lands in the string. The sort order and column names are fixed in the code, never taken from the URL.

There are two more layers. `validation.ts` checks every field before the query (real date, whole numbers, letters and digits only for flight number and registration, a length limit on notes). The database constraints are the last line: foreign keys, `CHECK (duration_minutes > 0)`, and the `NOT NULL` columns. React also escapes text when the page is rendered, which covers the cross-site scripting side of the same inputs.

## Indexes

The indexes are in `schema.sql`. With only 30 real flights Postgres just reads the whole table, so to see what each index does I loaded 200,000 fake flights inside a transaction, ran EXPLAIN ANALYZE, dropped the indexes (also inside the transaction), ran it again, and rolled everything back (`db/stage3-explain.mjs`). Times are execution time on Neon.

| Index | Feature that uses it | With index | Without |
|---|---|---|---|
| `idx_flights_date` (date DESC) | Report, From and To filters | 1.1 ms, bitmap scan | 14.4 ms, seq scan |
| `idx_flights_date` | Flight list page, newest first | 0.05 ms for the top 20 | 17.7 ms |
| `idx_flights_role_date` (role, date) | Report, role checkboxes plus From and To | 0.6 ms | 15.1 ms |
| `idx_flights_airline` | Report, airline filter | 2.6 ms | 9.7 ms |
| `idx_flights_aircraft_type` | Report, aircraft type breakdown and deleting an aircraft type | 2.1 ms | 10.1 ms |
| `idx_flights_origin`, `idx_flights_dest` | Deleting an airport (foreign key check), airport filters | 0.04 ms | 17.9 ms |

How each one is used:

- `idx_flights_date` is a B-tree on the date, so a date range reads one slice of the index instead of the whole table. It is built descending, so the flight list (newest first) can start from the top of the index. The report page applies From and To to every one of its five queries, so this is the most important index in the app.
- `idx_flights_role_date` is on (role, date). The role goes first because the report tests it with equality, and the date range goes second so it works as a range inside each role. It beats the date-only index for the "Passenger only" filter because it skips the other roles.
- `idx_flights_airline` supports the report's airline filter (`f.airline_id = $n`).
- `idx_flights_aircraft_type`, `idx_flights_origin` and `idx_flights_dest` are mostly there for the foreign keys. When a row in `airports` or `aircraft_types` is deleted, Postgres has to check that no flight still points to it, and without an index that check reads the whole `flights` table (17.9 ms against 0.04 ms in the test).

Queries that fill the dropdowns (roles, airlines, airports, aircraft types, categories) read the small lookup tables. They are tiny and are read by primary key or sorted by a short name, so they don't need extra indexes. The primary keys and the unique IATA and ICAO codes already have indexes from the constraints, and the `flights` to lookup joins use those.

Some honest limits. The airline, aircraft type and airport indexes help much less than the date indexes: there are only 11 airlines, 16 aircraft types and 22 airports, so one value matches thousands of rows and Postgres still reads a big part of the table (about 4x to 5x faster, against 14x to 25x for the date indexes). The report has no airport filter yet, so `idx_flights_origin` and `idx_flights_dest` only pay off for the foreign key check today. The report's category filter goes through a join to `aircraft_types`, and in my test the index did not make it faster (18.8 ms with, 16.6 ms without), since a category covers a big share of the rows. On the 30 real rows none of this matters. The cost of the indexes is disk space and slightly slower inserts, which is fine for a personal log.

## Transactions

A transaction groups statements so they all happen or none do. AeroLog uses them in two places.

### Round trip insert (atomicity)

When "Also log the return flight" is checked, `insertRoundTrip()` inserts the outbound flight and then the return flight inside one transaction. If the second insert fails, the first is rolled back too. I tested this by making the second insert point to an airport that doesn't exist: it fails with a foreign key error (23503), the transaction rolls back, and the flights table goes from 30 rows to 30 rows instead of 31. Without a transaction the user would end up with an outbound flight and no return, and the form would tell them it failed.

### The report (isolation)

The report runs five queries: the summary, top airports, aircraft breakdown, role breakdown and the flight list. They used to run in parallel on separate connections in the default level, READ COMMITTED, where each statement sees whatever has been committed when it starts. If someone added a flight in the middle, the summary could count it and the breakdown wouldn't, and the numbers on one page would disagree.

Now they run one after another on a single connection inside `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY`. In Postgres a REPEATABLE READ transaction works from one snapshot taken at its first query, so all five sections come from the same moment. READ ONLY says that it never writes, and the report doesn't.

I showed the difference in `db/stage3-demo.mjs`. One session starts a transaction and counts rows with a marker note (0). A second session commits a new row with that marker. The first session counts again:

- READ COMMITTED: 0, then 1. The row appeared in the middle of the transaction (a non-repeatable read, and the same thing with a range query would be a phantom).
- REPEATABLE READ: 0, then 0. It still sees its original snapshot.

I picked REPEATABLE READ instead of SERIALIZABLE because the report only reads. SERIALIZABLE would add checks for write conflicts that a read-only transaction can't cause, and it can abort with serialization errors that the app would have to retry. For the add, edit and delete actions, READ COMMITTED is enough, since each one is a single statement (or the round trip) that doesn't depend on reading something first and writing based on it.

The trade-off is that the five queries now run one after the other, not in parallel, so the report page is a little slower. With this amount of data it isn't noticeable.

## Cloud deployment (extra credit)

AeroLog is live at https://aerolog.sushinbandha.com/. It runs on Vercel, which deploys from the `main` branch on GitHub every time I push, and the database is Neon Postgres in the cloud. `DATABASE_URL` is stored in Vercel as a sensitive environment variable, so it is not in the repo. The site is public on the custom domain and every page (home, flights, add/edit, report) is served from the cloud, not from my laptop. The Stage 3 changes are deployed the same way as Stage 2: merge to `main` and Vercel builds it.

## Not covered

The app has no login, so anyone with the link can add and delete flights. That is outside what the assignment asks for, but it is the first thing I'd add for real use.
