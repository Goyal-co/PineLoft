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

  // Strip sslmode from the URL: pg lets it override the ssl option below.
  const sslDisabled = /sslmode=disable/i.test(connectionString) || process.env.DATABASE_SSL === 'false';
  const url = new URL(connectionString.replace(/^postgres(ql)?:/, 'http:'));
  url.searchParams.delete('sslmode');
  url.searchParams.delete('uselibpqcompat');
  const cleaned = url.toString().replace(/^http:/, 'postgresql:');

  const host = url.hostname;
  const privateHost = host === 'localhost' || host === '127.0.0.1' || host === 'db' || !host.includes('.');
  return new Pool({
    connectionString: cleaned,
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
