import { format } from 'date-fns';
import { listActiveBookingsForIcal } from '@/lib/booking-service';

export type IcalBooking = {
  id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  payment_status: string;
};

/** Build live export feed: pending holds + confirmed + external. Cancelled are excluded. */
export async function buildVillaIcal(villaId: string, villaLabel?: string) {
  const bookings = await listActiveBookingsForIcal(villaId);
  return generateICalContent(bookings, villaLabel || villaId);
}

export function generateICalContent(bookings: IcalBooking[], villaLabel: string): string {
  const timestamp = format(new Date(), "yyyyMMdd'T'HHmmss'Z'");
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Pine Loft//Booking Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Pine Loft ${villaLabel}`,
    'X-WR-TIMEZONE:Asia/Kolkata',
  ];

  for (const booking of bookings) {
    const isHold =
      booking.payment_status === 'pending' || booking.payment_status === 'reserved';
    const uid = `pineloft-${booking.id}@thepineloft.com`;
    const dtstart = booking.check_in.replace(/-/g, '');
    const dtend = booking.check_out.replace(/-/g, '');
    const summary = isHold
      ? `Hold (2h) - ${booking.guest_name}`
      : `Reserved - ${booking.guest_name}`;
    // Both block inventory on Airbnb/MMT; SEQUENCE bumps on confirm so importers refresh
    const sequence = isHold ? 0 : booking.payment_status === 'external' ? 1 : 2;
    const status = isHold ? 'TENTATIVE' : 'CONFIRMED';

    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${timestamp}`,
      `LAST-MODIFIED:${timestamp}`,
      `SEQUENCE:${sequence}`,
      `DTSTART;VALUE=DATE:${dtstart}`,
      `DTEND;VALUE=DATE:${dtend}`,
      `SUMMARY:${escapeText(summary)}`,
      `STATUS:${status}`,
      'TRANSP:OPAQUE',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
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
