# Stage 2 Demo Script (target: about 10 minutes)

Before recording: run `npm run db:setup` for a fresh database, start the app with `npm run dev`, and have these open: the app in the browser, VS Code with the files listed below, and the Neon SQL editor (or psql) connected to the same database.

## 0:00 Intro (30 sec)
"This is AeroLog, a flight log for pilots, frequent flyers and spotters. It's Next.js with TypeScript and a PostgreSQL database on Neon. Requirement 1 is managing flights, and requirement 2 is a filtered report."

## 0:30 Database design (1.5 min)
Open `db/schema.sql`.
"There are five tables. `flights` is the main one. It points to `airlines`, `aircraft_types`, `flight_roles`, and to `airports` twice, once for origin and once for destination. Every one of those is a foreign key, and the other tables each have their own primary key."
Point out: airline is nullable for private flights, duration is nullable for spotted flights, and origin and destination can match because of local flights.

## 2:00 Requirement 1: insert, update, delete (3.5 min)
Go to **Flights**. "This list is a query that joins flights to the other four tables. There are 30 sample flights."

**Insert.** Click Add flight. Fill in a date, role Passenger, EWR to BOS, any aircraft, any airline, 70 minutes. Submit. "The new flight shows up at the top of the list."
Show the validation by submitting a bad value, for example a duration of 0, and read the error.

**Update.** Click Edit on that flight, change the duration to 75, save. "The list shows the new duration."

**Delete.** Click Delete on that flight and confirm. "It's gone, and the count went back to 30."

**Code.** Open these in order:
- `src/app/flights/actions.ts`: "These three server actions are what the form calls. Each one validates first, then calls a function in `flights.ts`."
- `src/lib/validation.ts`: "This checks the date, the ids, the duration and the text lengths before anything touches the database."
- `src/lib/flights.ts`: show `insertFlight`, `updateFlightRow`, `deleteFlightRow`. "All the values go in as $1, $2 and so on, never pasted into the SQL string."

## 5:30 Requirement 2: filtered report (3 min)
Go to **Report**. "This is the stats page. Everything on it is calculated by SQL queries."
Set From = 2026-01-01, check Passenger, set Aircraft category = Widebody jet, Apply. "Now it only counts my passenger flights on widebody jets this year: total time, average, longest, distance flown, busiest airports, and a breakdown by aircraft type."

**Before and after.** Leave the filtered report open and note the numbers. Open the flight list in a second tab, add a passenger flight on a widebody (for example EWR to DOH, B77W, 760 minutes, dated this year), then reload the report. "The flight count went up by one and the total time went up by 12h 40m."

**Code.** Open `src/lib/report.ts`.
- `buildWhere`: "Each filter that's set adds one condition and one parameter. Nothing from the URL goes into the SQL text."
- `FILTERED_CTE`: "This is the shared filtered set of flights. It also works out the distance from the airport coordinates."
- Show the summary query and the by-aircraft-type query that both read from it.
- `src/app/reports/page.tsx`: show how the URL values are checked before they're used.

## 8:30 Interface built from the database (1.5 min)
Open `src/lib/lookups.ts`. "Each of these functions is a query. Roles, airlines, airports, aircraft types and aircraft categories all come from the database."
Then show it live. In the Neon SQL editor run:

```sql
INSERT INTO airlines (name, iata_code, icao_code, country)
VALUES ('Alaska Airlines', 'AS', 'ASA', 'United States');
```

Reload the Add flight page and open the Airline dropdown. "Alaska Airlines is there, and I didn't change any code." Then open the Report page and show it in that airline dropdown too.
Clean up afterwards: `DELETE FROM airlines WHERE iata_code = 'AS';`

## 9:45 Wrap up (15 sec)
"That's requirements 1 and 2. Next is SQL injection, indexes and transactions for stage 3."

## Rubric check
- Database design (10%): section at 0:30
- Requirement 1 with source code (25%): section at 2:00
- Requirement 2 with source code (25%): section at 5:30
- Interface built with data from the DB (5%): section at 8:30
