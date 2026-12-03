import { NextResponse } from 'next/server';

export async function GET() {
  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const startDate = new Date(now);
  startDate.setUTCHours(10, 0, 0, 0);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // +1 hour

  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const ical = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Pine Loft//Consultation Event//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Pine Loft Villa 2 Consultation',
    'BEGIN:VEVENT',
    `UID:consult-villa-2-${dtStamp}@thepineloft.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${fmt(startDate)}`,
    `DTEND:${fmt(endDate)}`,
    'SUMMARY:Pine Loft Villa 2 - Viewing / Booking Consultation',
    'DESCRIPTION:Pine Loft villa viewing or booking consultation. Contact us at thepineloftblr@gmail.com or +91 96866 02879.',
    'LOCATION:Devanahalli\\, Bengaluru\\, Karnataka\\, India',
    'STATUS:TENTATIVE',
    'TRANSP:OPAQUE',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return new NextResponse(ical, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="pine-loft-villa-2-consultation.ics"',
      'Cache-Control': 'no-cache',
    },
  });
}
