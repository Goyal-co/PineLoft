import fs from 'fs';
import path from 'path';
import { createClient } from '@libsql/client';
import pg from 'pg';

const sqlitePath = path.join(process.cwd(), 'data', 'pineloft.db').replace(/\\/g, '/');
const connectionString = process.env.DATABASE_URL || 'postgresql://pineloft:pineloft@127.0.0.1:5433/pineloft';

const sqlite = createClient({ url: `file:${sqlitePath}` });
const pool = new pg.Pool({ connectionString });

const nowDefault = `to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

async function main() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id text PRIMARY KEY,
      villa_id text NOT NULL,
      check_in text NOT NULL,
      check_out text NOT NULL,
      guest_name text NOT NULL,
      guest_email text NOT NULL,
      guest_phone text NOT NULL,
      total_price double precision NOT NULL DEFAULT 0,
      payment_status text NOT NULL DEFAULT 'pending',
      hold_expires_at text,
      razorpay_order_id text,
      razorpay_payment_id text,
      created_at text NOT NULL DEFAULT (${nowDefault})
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id text PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL,
      phone text,
      message text NOT NULL,
      created_at text NOT NULL DEFAULT (${nowDefault})
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS villas (
      id text PRIMARY KEY,
      name text NOT NULL
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS calendar_feeds (
      id text PRIMARY KEY,
      villa_id text NOT NULL,
      source text NOT NULL,
      ical_url text NOT NULL DEFAULT '',
      last_synced_at text,
      last_sync_status text,
      last_imported integer DEFAULT 0,
      UNIQUE(villa_id, source)
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id text PRIMARY KEY,
      endpoint text NOT NULL UNIQUE,
      p256dh text,
      auth text,
      created_at text NOT NULL DEFAULT (${nowDefault})
    )
  `);

  async function copy(table, columns) {
    let rows;
    try {
      const result = await sqlite.execute(`SELECT ${columns.join(', ')} FROM ${table}`);
      rows = result.rows;
    } catch (error) {
      console.log('skip', table, error.message);
      return;
    }
    let n = 0;
    for (const row of rows) {
      const values = columns.map((c) => row[c] ?? null);
      const placeholders = columns.map((_, i) => `$${i + 1}`).join(',');
      await pool.query(
        `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
        values
      );
      n += 1;
    }
    console.log(table, n);
  }

  await copy('villas', ['id', 'name']);
  await copy('bookings', [
    'id', 'villa_id', 'check_in', 'check_out', 'guest_name', 'guest_email', 'guest_phone',
    'total_price', 'payment_status', 'hold_expires_at', 'razorpay_order_id', 'razorpay_payment_id', 'created_at',
  ]);
  await copy('contact_submissions', ['id', 'name', 'email', 'phone', 'message', 'created_at']);
  await copy('calendar_feeds', [
    'id', 'villa_id', 'source', 'ical_url', 'last_synced_at', 'last_sync_status', 'last_imported',
  ]);
  await copy('push_subscriptions', ['id', 'endpoint', 'p256dh', 'auth', 'created_at']);

  const counts = await pool.query(`
    SELECT
      (SELECT count(*) FROM bookings) AS bookings,
      (SELECT count(*) FROM villas) AS villas,
      (SELECT count(*) FROM calendar_feeds) AS feeds
  `);
  console.log('postgres', counts.rows[0]);
  await pool.end();
  sqlite.close();
}

if (!fs.existsSync(sqlitePath)) {
  console.error('missing sqlite', sqlitePath);
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
