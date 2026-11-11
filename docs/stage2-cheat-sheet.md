# Stage 2 Cheat Sheet (same order and timing as the demo script)

Setup: dev server running, browser on http://localhost:3000, VS Code open, Neon SQL editor open. No Claude windows or panels visible. 30 flights in the log, 11 airlines in the dropdown.

## 0:00 Intro
Say: AeroLog, Next.js + TypeScript + Postgres on Neon. Req 1 is managing flights, req 2 is a filtered report.

## 0:30 Database design
Open `db/schema.sql`. Tables: airlines, airports, aircraft_types, flight_roles, flights.
Say: flights points to the other four, airports twice (origin and destination). Airline can be empty, duration can be empty, origin and destination can match.

## 2:00 Requirement 1
Click **Flights**. Say: 30 flights, one query joined across five tables.

1. **Insert.** Add flight. Date 2026-11-12, Passenger, EWR to BOS, A320, JetBlue, 70 minutes. Add. List shows 31, green "Flight added".
2. **Bad input.** Add flight again, duration 0, submit. The browser blocks it ("must be greater than or equal to 1"). Cancel. (The server checks the same thing in `validation.ts`.)
3. **Update.** Edit on the new row, duration 75, Save changes. List shows 1h 15m.
4. **Delete.** Delete on that row, click OK in the popup. Back to 30 flights.
5. **Code.** Open `src/app/flights/actions.ts`, then `src/lib/validation.ts`, then `src/lib/flights.ts` (insertFlight, updateFlightRow, deleteFlightRow). Point out $1, $2 placeholders.

## 5:30 Requirement 2
Click **Report**. Say: every number is a SQL query.

1. **Filter.** From 2026-01-01, To 2026-12-31, check Passenger only, category Widebody jet, Apply filters.
   Before: **5 flights, 58h 00m, 24,583 nm**
2. **Change the data.** Go to Flights, Add flight: 2026-11-12, Passenger, EWR to DOH, B777-300ER, Qatar Airways, 760 minutes. Go back to Report and apply the same filters again.
   After: **6 flights, 70h 40m, 30,409 nm**. Total time goes up by 12h 40m.
3. **Clean up.** Delete that flight on the Flights page (back to 30).
4. **Reset.** Click Reset. All fields clear and it shows all 30 flights, 136h 13m, 53,214 nm.
5. **Code.** `src/lib/report.ts`: `buildWhere`, then `FILTERED_CTE`, then the summary query. Then `src/app/reports/page.tsx` where the URL values are checked.

## 8:30 Interface built from the database
Open `src/lib/lookups.ts`. Say: each function is one query, nothing is hard-coded.

1. In the Neon SQL editor run:
   `INSERT INTO airlines (name, iata_code, icao_code, country) VALUES ('Alaska Airlines', 'AS', 'ASA', 'United States');`
2. Reload Add flight and open the Airline dropdown. Alaska Airlines (AS) is there. Open Report, it is in that airline dropdown too.
3. Clean up: `DELETE FROM airlines WHERE iata_code = 'AS';`

## 9:45 Wrap up
Say: that is requirements 1 and 2. Stage 3 is SQL injection, indexes and transactions.

## Things to know before you record
- The Alaska insert and delete both worked when I tried them. You can't delete an airline that a flight still uses, which is the foreign key doing its job.
- The delete popup is the browser's own confirm box, so a screen recording will show it. That's fine.
- If the first page load is slow, Neon's database was asleep. Load the Flights page once before you hit record.
