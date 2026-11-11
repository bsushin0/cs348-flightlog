import { Pool, type QueryResultRow } from "pg";

// One connection pool for the whole server. In dev, Next.js reloads modules
// often, so the pool is kept on globalThis to avoid opening a new one each time.
const globalForPg = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local (see README).",
    );
  }
  return new Pool({ connectionString, max: 5 });
}

export function getPool() {
  if (!globalForPg.pgPool) globalForPg.pgPool = createPool();
  return globalForPg.pgPool;
}

// Every query in the app goes through here with $1, $2, ... placeholders,
// so user input is always sent as a parameter and never pasted into SQL.
export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
