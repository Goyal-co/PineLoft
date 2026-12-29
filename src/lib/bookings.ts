import { randomUUID } from 'crypto';
import { ensureAdminUser } from '@/lib/admin-auth';
import { query } from '@/lib/db';

export const HOLD_HOURS = 2;

export type BookingRow = {
  id: string;
  villa_id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  total_price: number | string;
  payment_status: string;
  hold_expires_at: string | Date | null;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string | Date;
  /** Guest/reservation details published by Airbnb / MakeMyTrip in their calendar (imports only). */
  external_details?: string | null;
  guests?: number | null;
};

export function toDateString(value: string | Date): string {
  if (typeof value === 'string') return value.slice(0, 10);
  return value.toISOString().slice(0, 10);
}

export function isActivelyBlocking(
  booking: {
    payment_status: string;
    hold_expires_at?: string | Date | null;
  },
  now = new Date()
): boolean {
  const status = booking.payment_status;
  if (status === 'confirmed' || status === 'paid' || status === 'external') return true;
  if (status === 'pending' || status === 'reserved') {
    if (!booking.hold_expires_at) return true;
    return new Date(booking.hold_expires_at).getTime() > now.getTime();
  }
  return false;
}

// Schema setup is ~12 round trips; run it once per server instance, not on every query.
let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = runSchema().catch((error) => {
      schemaReady = null; // retry on next call
      throw error;
    });
  }
  return schemaReady;
}

async function runSchema() {
  await query(`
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
      created_at text NOT NULL DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    )
  `);

  // Safe no-op if column already exists
  try {
    await query(`ALTER TABLE bookings ADD COLUMN hold_expires_at text`);
  } catch {
    /* column exists */
  }

  await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS external_details text`);
  await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS guests integer`);

  await query(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id text PRIMARY KEY,
      name text NOT NULL,
      email text NOT NULL,
      phone text,
      message text NOT NULL,
      created_at text NOT NULL DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS villas (
      id text PRIMARY KEY,
      name text NOT NULL
    )
  `);

  await query(
    `INSERT INTO villas (id, name) VALUES
      ('a28724b5-42cd-437c-b3ef-92e63ef4b4ae', 'Villa 1'),
      ('2e959d55-8da9-46f1-8efa-e26d4a41b39f', 'Villa 2')
     ON CONFLICT (id) DO NOTHING`
  );

  try {
    await query(
      `CREATE INDEX IF NOT EXISTS bookings_villa_dates_idx ON bookings (villa_id, check_in, check_out)`
    );
    await query(
      `CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings (payment_status)`
    );
  } catch {
    /* index already exists */
  }

  await ensureAdminUser();
}

export async function expireStaleHolds(villaId?: string) {
  await ensureSchema();
  const nowIso = new Date().toISOString();
  if (villaId) {
    await query(
      `UPDATE bookings
       SET payment_status = 'cancelled'
       WHERE villa_id = $1
         AND payment_status IN ('pending', 'reserved')
         AND hold_expires_at IS NOT NULL
         AND hold_expires_at <= $2`,
      [villaId, nowIso]
    );
  } else {
    await query(
      `UPDATE bookings
       SET payment_status = 'cancelled'
       WHERE payment_status IN ('pending', 'reserved')
         AND hold_expires_at IS NOT NULL
         AND hold_expires_at <= $1`,
      [nowIso]
    );
  }
}

/** Active block predicate — pass now ISO as the last bind param named in callers. */
export function activeBlockSql(nowParam: string) {
  return `
  (
    b.payment_status IN ('confirmed', 'paid', 'external')
    OR (
      b.payment_status IN ('pending', 'reserved')
      AND (b.hold_expires_at IS NULL OR b.hold_expires_at > ${nowParam})
    )
  )
`;
}

export async function findOverlappingActiveBookings(
  villaId: string,
  checkIn: string,
  checkOut: string
) {
  await expireStaleHolds(villaId);
  const nowIso = new Date().toISOString();
  const { rows } = await query<{ id: string }>(
    `SELECT b.id
     FROM bookings b
     WHERE b.villa_id = $1
       AND ${activeBlockSql('$4')}
       AND b.check_in < $3
       AND b.check_out > $2`,
    [villaId, checkIn, checkOut, nowIso]
  );
  return rows;
}

export async function listActiveBookedRanges(villaId: string) {
  await expireStaleHolds(villaId);
  const nowIso = new Date().toISOString();
  const { rows } = await query<{ check_in: string; check_out: string }>(
    `SELECT b.check_in, b.check_out
     FROM bookings b
     WHERE b.villa_id = $1
       AND ${activeBlockSql('$2')}
     ORDER BY b.check_in ASC`,
    [villaId, nowIso]
  );
  return rows.map((r) => ({
    check_in: toDateString(r.check_in),
    check_out: toDateString(r.check_out),
  }));
}

export async function listActiveBookingsForIcal(villaId: string) {
  await expireStaleHolds(villaId);
  const nowIso = new Date().toISOString();
  const { rows } = await query<{
    id: string;
    check_in: string;
    check_out: string;
    guest_name: string;
    payment_status: string;
  }>(
    `SELECT b.id, b.check_in, b.check_out, b.guest_name, b.payment_status
     FROM bookings b
     WHERE b.villa_id = $1
       AND ${activeBlockSql('$2')}
     ORDER BY b.check_in ASC`,
    [villaId, nowIso]
  );
  return rows.map((r) => ({
    id: r.id,
    check_in: toDateString(r.check_in),
    check_out: toDateString(r.check_out),
    guest_name: r.guest_name,
    payment_status: r.payment_status,
  }));
}

export function holdExpiresAt(from = new Date()) {
  return new Date(from.getTime() + HOLD_HOURS * 60 * 60 * 1000);
}

export function newId() {
  return randomUUID();
}
