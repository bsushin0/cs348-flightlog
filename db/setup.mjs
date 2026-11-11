// Creates the AeroLog tables and loads the sample data.
// Usage: npm run db:setup           (schema + sample data)
//        npm run db:setup -- --schema-only
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Put it in .env.local first.");
  process.exit(1);
}

const files = process.argv.includes("--schema-only")
  ? ["schema.sql"]
  : ["schema.sql", "seed.sql"];

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  for (const file of files) {
    const sql = await readFile(new URL(file, import.meta.url), "utf8");
    await client.query(sql);
    console.log(`ran ${file}`);
  }
} finally {
  await client.end();
}
