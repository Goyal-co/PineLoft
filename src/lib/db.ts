import { Pool, type QueryResultRow } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __pineLoftPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL is required. Set a Postgres connection string.');
  }

  const host = new URL(connectionString.replace(/^postgres(ql)?:/, 'http:')).hostname;
  const sslDisabled = /sslmode=disable/i.test(connectionString) || process.env.DATABASE_SSL === 'false';
  const privateHost = host === 'localhost' || host === '127.0.0.1' || host === 'db' || !host.includes('.');
  return new Pool({
    connectionString,
    max: 10,
    ssl: sslDisabled || privateHost ? undefined : { rejectUnauthorized: false },
  });
}

export function getPool() {
  if (!globalThis.__pineLoftPool) {
    globalThis.__pineLoftPool = createPool();
  }
  return globalThis.__pineLoftPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
) {
  const result = await getPool().query<T>(text, params);
  return { rows: result.rows, rowCount: result.rowCount ?? result.rows.length };
}
