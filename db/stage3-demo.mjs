// Stage 3: SQL injection, atomicity and isolation, shown against the real database.
// Usage: node --env-file=.env.local db/stage3-demo.mjs
// The injection and atomicity parts run inside transactions that are rolled back.
// The isolation part commits one marker row and deletes it again at the end.
import pg from "pg";

const url = process.env.DATABASE_URL;
const connect = async () => { const c = new pg.Client({ connectionString: url }); await c.connect(); return c; };
const count = async (c) => (await c.query("SELECT count(*)::int AS n FROM flights")).rows[0].n;
const hr = (t) => console.log(`\n=== ${t} ===`);

const a = await connect();

// ---------------------------------------------------------------- 1. injection
hr("1. SQL injection");
const evil = "X' OR '1'='1";
// The unsafe version pastes the input into the SQL text (what the app does NOT do).
const unsafe = await a.query(`SELECT flight_id FROM flights WHERE flight_number = '${evil}'`);
// The safe version sends the same input as a parameter (what db.ts does).
const safe = await a.query("SELECT flight_id FROM flights WHERE flight_number = $1", [evil]);
console.log(`input: ${evil}`);
console.log(`string concatenation returned ${unsafe.rows.length} rows (every flight)`);
console.log(`parameterized query returned ${safe.rows.length} rows`);

const dropper = "x'; DROP TABLE flights; --";
const exists = async () => (await a.query("SELECT to_regclass('public.flights') AS t")).rows[0].t !== null;

// Unsafe: the input is pasted into the SQL, so the DROP TABLE runs (inside a transaction we roll back).
await a.query("BEGIN");
await a.query(`UPDATE flights SET notes = '${dropper}' WHERE flight_id = 1`);
console.log(`string concatenation: flights table exists afterwards = ${await exists()}`);
await a.query("ROLLBACK");

// Safe: the same input as a parameter is just stored as text.
await a.query("BEGIN");
await a.query("UPDATE flights SET notes = $1 WHERE flight_id = 1", [dropper]);
console.log(`parameterized query:  flights table exists afterwards = ${await exists()}`);
await a.query("ROLLBACK");

// -------------------------------------------------------------- 2. atomicity
hr("2. Atomicity (the round trip insert)");
const before = await count(a);
const base = ["2027-01-01", "passenger", null, "TEST1", 1, null, 1, 2, 120, "stage3 atomicity test"];
const ins = `INSERT INTO flights (flight_date, role_code, airline_id, flight_number, aircraft_type_id,
  registration, origin_airport_id, dest_airport_id, duration_minutes, notes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`;
try {
  await a.query("BEGIN");
  await a.query(ins, base);                           // first leg is fine
  await a.query(ins, [...base.slice(0, 7), 999999, ...base.slice(8)]); // return leg: airport 999999 does not exist
  await a.query("COMMIT");
} catch (e) {
  await a.query("ROLLBACK");
  console.log(`second insert failed (${e.code}: foreign key), so ROLLBACK`);
}
console.log(`flights before: ${before}, after: ${await count(a)} (the first leg was undone too)`);

// --------------------------------------------------------------- 3. isolation
hr("3. Isolation levels");
const marker = "stage3-isolation-marker";
const countMarker = (c) => c.query("SELECT count(*)::int AS n FROM flights WHERE notes = $1", [marker]).then((r) => r.rows[0].n);
const writer = await connect();
async function run(level) {
  const reader = await connect();
  await reader.query(`BEGIN ISOLATION LEVEL ${level}`);
  const first = await countMarker(reader);
  await writer.query(ins, [...base.slice(0, 9), marker]);   // another session commits a new flight
  const second = await countMarker(reader);
  await reader.query("COMMIT");
  await reader.end();
  await writer.query("DELETE FROM flights WHERE notes = $1", [marker]);
  console.log(`${level.padEnd(16)} first read: ${first}, second read after another session committed: ${second}`);
}
try {
  await run("READ COMMITTED");
  await run("REPEATABLE READ");
} finally {
  await writer.query("DELETE FROM flights WHERE notes = $1", [marker]);
  await writer.end();
}
console.log(`flights at the end: ${await count(a)} (marker rows cleaned up)`);
await a.end();
