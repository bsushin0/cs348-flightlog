import { Pool, type PoolClient, type QueryResultRow } from "pg";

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

export type Isolation = "READ COMMITTED" | "REPEATABLE READ" | "SERIALIZABLE";

// A query function bound to one connection, so every call inside a
// transaction runs on the same session.
export type TxQuery = <T extends QueryResultRow>(text: string, params?: unknown[]) => Promise<T[]>;

// Runs `fn` inside BEGIN ... COMMIT on a single pooled connection. If `fn`
// throws, the whole thing is rolled back and the error is rethrown, so the
// caller never sees half of the work saved. Postgres defaults to READ COMMITTED.
export async function withTransaction<R>(
  fn: (q: TxQuery) => Promise<R>,
  opts: { isolation?: Isolation; readOnly?: boolean } = {},
): Promise<R> {
  const client: PoolClient = await getPool().connect();
  const q: TxQuery = async <T extends QueryResultRow>(text: string, params: unknown[] = []) =>
    (await client.query<T>(text, params)).rows;
  try {
    const mode = [
      opts.isolation ? `ISOLATION LEVEL ${opts.isolation}` : "",
      opts.readOnly ? "READ ONLY" : "",
    ].filter(Boolean).join(" ");
    await client.query(`BEGIN ${mode}`.trim());
    const result = await fn(q);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // the connection is already broken; the original error matters more
    }
    throw err;
  } finally {
    client.release();
  }
}
