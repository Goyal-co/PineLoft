import { NextResponse } from 'next/server';
import { VILLA_IDS } from '@/lib/ical-config';
import { buildVillaIcal, ICAL_HEADERS } from '@/lib/ical-export';

export async function GET() {
  try {
    const ical = await buildVillaIcal(VILLA_IDS[2], 'Villa 2');
    return new NextResponse(ical, {
      headers: {
        ...ICAL_HEADERS,
        'Content-Disposition': 'inline; filename="villa-2-calendar.ics"',
      },
    });
  } catch (err) {
    console.error('Error generating Villa 2 iCal:', err);
    return new NextResponse('Error generating calendar', { status: 500 });
  }
}
