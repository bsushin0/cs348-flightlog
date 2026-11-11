// Creates the AeroLog tables and loads the sample data.
// Usage: npm run db:reset   (reads DATABASE_URL from .env.local)
// Warning: this drops and recreates the AeroLog tables.
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Put it in .env.local first.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  for (const file of ["db/schema.sql", "db/seed.sql"]) {
    const sql = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    await client.query(sql);
    console.log(`ran ${file}`);
  }
  const { rows } = await client.query("SELECT COUNT(*)::int AS n FROM flights");
  console.log(`done: ${rows[0].n} flights loaded`);
} finally {
  await client.end();
}
