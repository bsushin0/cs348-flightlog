import { Pool, type QueryResultRow } from "pg";

// One pool per server process. In dev, hot reload re-runs this module,
// so the pool is kept on globalThis to avoid opening a new one each time.
const globalForPg = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
  if (!globalForPg.pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
    }
    globalForPg.pgPool = new Pool({ connectionString, max: 5 });
  }
  return globalForPg.pgPool;
}

// Every query in the app goes through here. The SQL text only ever contains
// $1, $2, ... placeholders; user input is passed separately in `params`.
export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
