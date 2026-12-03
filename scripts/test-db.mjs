import { createClient } from '@libsql/client';
import fs from 'fs';
import path from 'path';

const dir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
const url = `file:${path.join(dir, 'pineloft.db').replace(/\\/g, '/')}`;
const db = createClient({ url });

await db.execute(`CREATE TABLE IF NOT EXISTS t (id text primary key, name text)`);
await db.execute({ sql: 'INSERT OR REPLACE INTO t VALUES (?,?)', args: ['1', 'ok'] });
const r = await db.execute('SELECT * FROM t');
console.log('rows', r.rows);
console.log('columns', r.columns);
console.log('name prop', r.rows[0]?.name);
console.log('index0', r.rows[0]?.[0]);
