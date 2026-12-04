import { NextRequest, NextResponse } from 'next/server';
import { resolveVillaId } from '@/lib/ical-config';
import { buildVillaIcal, ICAL_HEADERS, type IcalAudience } from '@/lib/ical-export';

/**
 * Clean, query-free calendar URLs for Airbnb / MakeMyTrip "Import calendar":
 *   /calendar/mmt-villa-1.ics      (everything except MakeMyTrip's own blocks)
 *   /calendar/airbnb-villa-1.ics   (everything except Airbnb's own blocks)
 *   /calendar/villa-1.ics          (everything)
 */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const match = /^(?:(airbnb|mmt)-)?villa-([12])\.ics$/i.exec(filename);
  if (!match) {
    return new NextResponse(
      'Invalid calendar file. Use /calendar/mmt-villa-1.ics, /calendar/airbnb-villa-1.ics or /calendar/villa-1.ics (villa 1 or 2)',
      { status: 404 }
    );
  }

  const audience = match[1]?.toLowerCase() as IcalAudience;
  const villaNumber = match[2];

  try {
    const ical = await buildVillaIcal(resolveVillaId(villaNumber), `Villa ${villaNumber}`, audience);
    return new NextResponse(ical, {
      headers: {
        ...ICAL_HEADERS,
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error('Error generating calendar:', err);
    return new NextResponse('Error generating calendar', { status: 500 });
  }
}
