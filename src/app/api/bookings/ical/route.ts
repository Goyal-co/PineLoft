import { NextRequest, NextResponse } from 'next/server';
import { resolveVillaId } from '@/lib/ical-config';
import { upsertExternalBooking } from '@/lib/booking-service';
import { fetchICalFeed } from '@/lib/ical-sync';
import { buildVillaIcal, ICAL_HEADERS } from '@/lib/ical-export';

export async function GET(req: NextRequest) {
  const rawVillaId = req.nextUrl.searchParams.get('villa_id');

  if (!rawVillaId) {
    return new NextResponse('Missing villa_id parameter', { status: 400 });
  }

  const villaId = resolveVillaId(rawVillaId);
  const forParam = req.nextUrl.searchParams.get('for');
  const audience = forParam === 'airbnb' || forParam === 'mmt' ? forParam : undefined;

  try {
    const icalContent = await buildVillaIcal(villaId, `Villa ${rawVillaId}`, audience);

    return new NextResponse(icalContent, {
      headers: {
        ...ICAL_HEADERS,
        'Content-Disposition': `inline; filename="villa-${rawVillaId}-calendar.ics"`,
      },
    });
  } catch (error) {
    console.error('Error generating iCal:', error);
    return new NextResponse('Error generating calendar', { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { icalUrl, villaId: rawVillaId, source } = await req.json();

    if (!icalUrl || !rawVillaId) {
      return NextResponse.json({ error: 'Missing icalUrl or villaId' }, { status: 400 });
    }

    const villaId = resolveVillaId(rawVillaId);
    const externalEvents = await fetchICalFeed(icalUrl);

    if (externalEvents.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No events found or empty calendar',
        imported: 0,
        parsed: 0,
      });
    }

    let imported = 0;
    for (const event of externalEvents) {
      const result = await upsertExternalBooking({
        villa_id: villaId,
        check_in: event.start,
        check_out: event.end,
        guest_name: `External Booking (${source || 'iCal'})`,
        source: source || 'iCal',
      });
      if (result.inserted) imported++;
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${imported} new bookings from ${source || 'external calendar'}`,
      imported,
      total: externalEvents.length,
      parsed: externalEvents.length,
    });
  } catch (error: any) {
    console.error('Error importing iCal:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
