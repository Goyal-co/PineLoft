import { listActiveBookingsForIcal } from '@/lib/booking-service';

export type IcalBooking = {
  id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  payment_status: string;
};

/** Which platform is importing the feed: its own imported blocks are left out so they never echo back. */
export type IcalAudience = 'airbnb' | 'mmt' | undefined;

const AUDIENCE_PREFIX: Record<'airbnb' | 'mmt', string> = {
  airbnb: 'Airbnb:',
  mmt: 'MakeMyTrip:',
};

/** Build live export feed: pending holds + confirmed + other platforms' blocks. Cancelled are excluded. */
export async function buildVillaIcal(villaId: string, villaLabel?: string, audience?: IcalAudience) {
  let bookings = await listActiveBookingsForIcal(villaId);
  if (audience) {
    const prefix = AUDIENCE_PREFIX[audience];
    bookings = bookings.filter((b) => !b.guest_name.startsWith(prefix));
  }
  return generateICalContent(bookings, villaLabel || villaId);
}

function icalTimestamp(date = new Date()) {
  // 20261204T131430Z (always UTC)
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function generateICalContent(bookings: IcalBooking[], villaLabel: string): string {
  const timestamp = icalTimestamp();
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Pine Loft//Booking Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Pine Loft ${escapeText(villaLabel)}`,
    'X-WR-TIMEZONE:Asia/Kolkata',
  ];

  for (const booking of bookings) {
    const isHold =
      booking.payment_status === 'pending' || booking.payment_status === 'reserved';
    const uid = `pineloft-${booking.id}@thepineloft.com`;
    const dtstart = booking.check_in.replace(/-/g, '');
    const dtend = booking.check_out.replace(/-/g, '');
    // Sequence bumps on confirm so importers refresh. Guest names are never published.
    const sequence = isHold ? 0 : booking.payment_status === 'external' ? 1 : 2;

    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${timestamp}`,
      `CREATED:${timestamp}`,
      `LAST-MODIFIED:${timestamp}`,
      `SEQUENCE:${sequence}`,
      `DTSTART;VALUE=DATE:${dtstart}`,
      `DTEND;VALUE=DATE:${dtend}`,
      'SUMMARY:Reserved',
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  // RFC 5545: CRLF line endings, including after the last line.
  return lines.join('\r\n') + '\r\n';
}

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export const ICAL_HEADERS = {
  'Content-Type': 'text/calendar; charset=utf-8',
  'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
} as const;
