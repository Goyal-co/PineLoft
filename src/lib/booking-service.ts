import { query } from '@/lib/db';
import {
  BookingRow,
  ensureSchema,
  expireStaleHolds,
  findOverlappingActiveBookings,
  holdExpiresAt,
  listActiveBookedRanges,
  listActiveBookingsForIcal,
  newId,
  toDateString,
} from '@/lib/bookings';

export {
  findOverlappingActiveBookings,
  holdExpiresAt,
  listActiveBookedRanges,
  listActiveBookingsForIcal,
  expireStaleHolds,
  ensureSchema,
  toDateString,
};

export async function queryBookingInsert(input: {
  villa_id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  total_price: number;
  hold_expires_at: Date;
}) {
  await ensureSchema();
  const id = newId();
  await query(
    `INSERT INTO bookings (
      id, villa_id, check_in, check_out, guest_name, guest_email, guest_phone,
      total_price, payment_status, hold_expires_at,
      razorpay_order_id, razorpay_payment_id, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending',$9,'DIRECT_BOOKING','BYPASS_PAYMENT',to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [
      id,
      input.villa_id,
      input.check_in,
      input.check_out,
      input.guest_name,
      input.guest_email,
      input.guest_phone,
      input.total_price,
      input.hold_expires_at.toISOString(),
    ]
  );
  const booking = await getBookingById(id);
  if (!booking) throw new Error('Failed to create booking');
  return booking;
}

/** Booking entered by the admin (phone / walk-in / offline payment): confirmed immediately. */
export async function createManualBooking(input: {
  villa_id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  total_price: number;
}) {
  await ensureSchema();
  const id = newId();
  await query(
    `INSERT INTO bookings (
      id, villa_id, check_in, check_out, guest_name, guest_email, guest_phone,
      total_price, payment_status, hold_expires_at,
      razorpay_order_id, razorpay_payment_id, created_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'confirmed',NULL,'ADMIN_MANUAL','ADMIN_MANUAL',to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [
      id,
      input.villa_id,
      input.check_in,
      input.check_out,
      input.guest_name,
      input.guest_email,
      input.guest_phone,
      input.total_price,
    ]
  );
  const booking = await getBookingById(id);
  if (!booking) throw new Error('Failed to create booking');
  return booking;
}

export async function listAllBookings() {
  await expireStaleHolds();
  const { rows } = await query<BookingRow>(
    `SELECT * FROM bookings ORDER BY created_at DESC`
  );
  return rows.map((b) => ({
    ...b,
    check_in: toDateString(b.check_in),
    check_out: toDateString(b.check_out),
    total_price: Number(b.total_price),
  }));
}

export async function listVillas() {
  await ensureSchema();
  const { rows } = await query<{ id: string; name: string }>(
    `SELECT id, name FROM villas ORDER BY name ASC`
  );
  return rows;
}

export async function listContacts() {
  await ensureSchema();
  const { rows } = await query(
    `SELECT * FROM contact_submissions ORDER BY created_at DESC`
  );
  return rows;
}

export async function insertContact(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}) {
  await ensureSchema();
  const id = newId();
  await query(
    `INSERT INTO contact_submissions (id, name, email, phone, message, created_at)
     VALUES ($1,$2,$3,$4,$5,to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [id, input.name, input.email, input.phone || null, input.message]
  );
  const { rows } = await query(`SELECT * FROM contact_submissions WHERE id = $1`, [id]);
  return rows[0];
}

export async function getBookingById(id: string) {
  await ensureSchema();
  const { rows } = await query<BookingRow>(
    `SELECT * FROM bookings WHERE id = $1`,
    [id]
  );
  return rows[0] || null;
}

export async function confirmBooking(id: string) {
  await expireStaleHolds();
  const booking = await getBookingById(id);
  if (!booking) throw new Error('Booking not found');
  if (booking.payment_status === 'cancelled') {
    throw new Error('Cancelled bookings cannot be confirmed');
  }
  if (booking.payment_status === 'confirmed' || booking.payment_status === 'paid') {
    return booking;
  }
  if (
    (booking.payment_status === 'pending' || booking.payment_status === 'reserved') &&
    booking.hold_expires_at &&
    new Date(booking.hold_expires_at).getTime() <= Date.now()
  ) {
    await query(`UPDATE bookings SET payment_status = 'cancelled' WHERE id = $1`, [id]);
    throw new Error('Hold expired — ask the guest to request again');
  }

  await query(
    `UPDATE bookings
     SET payment_status = 'confirmed', hold_expires_at = NULL
     WHERE id = $1`,
    [id]
  );
  return (await getBookingById(id))!;
}

export async function cancelBooking(id: string) {
  const booking = await getBookingById(id);
  if (!booking) throw new Error('Booking not found');
  if (booking.payment_status === 'cancelled') return booking;

  await query(
    `UPDATE bookings
     SET payment_status = 'cancelled', hold_expires_at = NULL
     WHERE id = $1`,
    [id]
  );
  return (await getBookingById(id))!;
}

export async function upsertExternalBooking(input: {
  villa_id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  source?: string;
}) {
  await ensureSchema();
  const existing = await query<{ id: string; payment_status: string; razorpay_payment_id: string | null }>(
    `SELECT id, payment_status, razorpay_payment_id FROM bookings
     WHERE villa_id = $1 AND check_in = $2 AND check_out = $3`,
    [input.villa_id, input.check_in, input.check_out]
  );

  // Dates are already blocked by an active booking or hold.
  if (existing.rows.some((row) => row.payment_status !== 'cancelled')) {
    return { inserted: false };
  }

  // The platform blocked these dates again after an earlier cancellation: re-activate.
  const revivable = existing.rows.find((row) => row.razorpay_payment_id === 'EXTERNAL_SYNC');
  if (revivable) {
    await query(`UPDATE bookings SET payment_status = 'external' WHERE id = $1`, [revivable.id]);
    return { inserted: true };
  }

  await query(
    `INSERT INTO bookings (
      id, villa_id, check_in, check_out, guest_name, guest_email, guest_phone,
      total_price, payment_status, hold_expires_at,
      razorpay_order_id, razorpay_payment_id, created_at
    ) VALUES ($1,$2,$3,$4,$5,'external@sync.local','N/A',0,'external',NULL,$6,'EXTERNAL_SYNC',to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [
      newId(),
      input.villa_id,
      input.check_in,
      input.check_out,
      input.guest_name,
      `EXTERNAL_${(input.source || 'ICAL').toUpperCase()}_${Date.now()}`,
    ]
  );
  return { inserted: true };
}

/**
 * Free dates that Airbnb / MakeMyTrip no longer publish.
 * Only touches bookings this sync imported from that same platform.
 */
export async function releaseMissingExternalBookings(input: {
  villa_id: string;
  source: string;
  keep: Array<{ check_in: string; check_out: string }>;
}) {
  await ensureSchema();
  const keepKeys = input.keep.map((e) => `${e.check_in}|${e.check_out}`);
  const result = await query(
    `UPDATE bookings
     SET payment_status = 'cancelled'
     WHERE villa_id = $1
       AND payment_status = 'external'
       AND razorpay_payment_id = 'EXTERNAL_SYNC'
       AND razorpay_order_id LIKE $2
       AND NOT ((check_in || '|' || check_out) = ANY($3::text[]))`,
    [input.villa_id, `EXTERNAL_${input.source.toUpperCase()}_%`, keepKeys]
  );
  return result.rowCount ?? 0;
}

