// Stage 3: measures what each index buys. Everything runs inside one transaction
// that is rolled back at the end, so the real data is not changed.
// Usage: node --env-file=.env.local db/stage3-explain.mjs
import pg from "pg";

const ROWS = 200000;
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

async function explain(label, sql, params = []) {
  const r = await client.query(`EXPLAIN (ANALYZE, BUFFERS OFF, TIMING OFF) ${sql}`, params);
  const lines = r.rows.map((x) => x["QUERY PLAN"]);
  const node = lines.find((l) => /Scan|Index/.test(l)) ?? lines[0];
  const exec = lines.find((l) => l.startsWith("Execution Time")) ?? "";
  console.log(`\n${label}\n  ${node.trim()}\n  ${exec}`);
}

const queries = [
  ["Date range (report From/To)",
   "SELECT * FROM flights WHERE flight_date BETWEEN '2027-03-01' AND '2027-03-31'"],
  ["Role + date range (report Passenger only, From/To)",
   "SELECT * FROM flights WHERE role_code = 'passenger' AND flight_date BETWEEN '2027-03-01' AND '2027-03-31'"],
  ["One airline (report airline filter)",
   "SELECT * FROM flights WHERE airline_id = 3"],
  ["One aircraft type (type breakdown / join)",
   "SELECT * FROM flights WHERE aircraft_type_id = 5"],
  ["One origin airport (airport visits)",
   "SELECT * FROM flights WHERE origin_airport_id = 7"],
  ["One destination airport (no report filter uses it yet)",
   "SELECT * FROM flights WHERE dest_airport_id = 9"],
  ["Report category filter (join through aircraft_types)",
   "SELECT f.* FROM flights f JOIN aircraft_types at ON at.aircraft_type_id = f.aircraft_type_id WHERE at.category = (SELECT category FROM aircraft_types ORDER BY 1 LIMIT 1)"],
  ["Foreign key check when deleting an airport that has no flights",
   "SELECT 1 FROM flights WHERE origin_airport_id = 999 OR dest_airport_id = 999 LIMIT 1"],
  ["Newest 20 flights",
   "SELECT * FROM flights ORDER BY flight_date DESC LIMIT 20"],
];

try {
  await client.query("BEGIN");
  const before = (await client.query("SELECT count(*)::int AS n FROM flights")).rows[0].n;
  // Synthetic flights spread over 2020-2029 with the same lookup ids the app uses.
  await client.query(`
    INSERT INTO flights (flight_date, role_code, airline_id, aircraft_type_id,
                         origin_airport_id, dest_airport_id, duration_minutes)
    SELECT DATE '2020-01-01' + (random() * 3650)::int,
           (SELECT role_code FROM flight_roles ORDER BY role_code OFFSET (g % 3) LIMIT 1),
           (SELECT airline_id FROM airlines ORDER BY airline_id OFFSET (g % 11) LIMIT 1),
           (SELECT aircraft_type_id FROM aircraft_types ORDER BY aircraft_type_id OFFSET (g % 16) LIMIT 1),
           (SELECT airport_id FROM airports ORDER BY airport_id OFFSET (g % 22) LIMIT 1),
           (SELECT airport_id FROM airports ORDER BY airport_id OFFSET ((g * 7) % 22) LIMIT 1),
           60 + (g % 600)
      FROM generate_series(1, ${ROWS}) g`);
  await client.query("ANALYZE flights");
  console.log(`Real rows: ${before}. Added ${ROWS} synthetic rows (rolled back at the end).`);

  console.log("\n===== WITH the Stage 2 indexes =====");
  for (const [l, q] of queries) await explain(l, q);

  console.log("\n===== WITHOUT the indexes (dropped inside the transaction) =====");
  const idx = (await client.query(
    "SELECT indexname FROM pg_indexes WHERE tablename = 'flights' AND indexname LIKE 'idx_%'")).rows;
  for (const { indexname } of idx) await client.query(`DROP INDEX ${indexname}`);
  for (const [l, q] of queries) await explain(l, q);
} finally {
  await client.query("ROLLBACK");
  const after = (await client.query("SELECT count(*)::int AS n FROM flights")).rows[0].n;
  const idxLeft = (await client.query(
    "SELECT count(*)::int AS n FROM pg_indexes WHERE tablename = 'flights' AND indexname LIKE 'idx_%'")).rows[0].n;
  console.log(`\nAfter rollback: ${after} flights, ${idxLeft} idx_ indexes (unchanged).`);
  await client.end();
}
