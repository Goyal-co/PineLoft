import { NextRequest, NextResponse } from 'next/server';
import { getBookingById, toDateString } from '@/lib/booking-service';
import { VILLA_IDS } from '@/lib/ical-config';

function villaLabel(villaId: string) {
  if (villaId === VILLA_IDS[1]) return 'Villa No. 1';
  if (villaId === VILLA_IDS[2]) return 'Villa No. 2';
  return 'The Pine Loft';
}

function icalDate(value: string) {
  return value.slice(0, 10).replace(/-/g, '');
}

function icalText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/** Downloadable stay event for a confirmed booking (used from confirmation email). */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const booking = await getBookingById(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    if (booking.payment_status !== 'confirmed' && booking.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Booking is not confirmed yet' }, { status: 403 });
    }

    const checkIn = toDateString(booking.check_in);
    const checkOut = toDateString(booking.check_out);
    const villa = villaLabel(booking.villa_id);
    const summary = `Stay at The Pine Loft, ${villa}`;
    const description = [
      `Guest: ${booking.guest_name}`,
      `Villa: ${villa}`,
      `Check-in: ${checkIn}`,
      `Check-out: ${checkOut}`,
      'The Pine Loft, Devanahalli, Bengaluru',
    ].join('\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const ical = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The Pine Loft//Booking//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:booking-${booking.id}@thepineloft.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icalDate(checkIn)}`,
      `DTEND;VALUE=DATE:${icalDate(checkOut)}`,
      `SUMMARY:${icalText(summary)}`,
      `DESCRIPTION:${description}`,
      'LOCATION:The Pine Loft\\, Plot No. 22 & Plot No. 23\\, Orchid Nirvana\\, IVC Road\\, Devanahalli\\, Bengaluru\\, Karnataka 562110',
      'STATUS:CONFIRMED',
      'TRANSP:OPAQUE',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');

    return new NextResponse(ical, {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="pine-loft-${checkIn}.ics"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    console.error('Booking ICS failed:', error);
    return NextResponse.json({ error: error.message || 'Failed' }, { status: 500 });
  }
}
