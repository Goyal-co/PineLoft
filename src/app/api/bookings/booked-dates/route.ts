import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { listActiveBookedRanges } from '@/lib/booking-service';
import { maybeAutoSync } from '@/lib/ical-sync';
import { resolveVillaId } from '@/lib/ical-config';

export async function GET(req: NextRequest) {
  const rawVilla = req.nextUrl.searchParams.get('villa_id');
  if (!rawVilla) {
    return NextResponse.json({ error: 'Missing villa_id' }, { status: 400 });
  }
  const villaId = resolveVillaId(rawVilla);

  try {
    const ranges = await listActiveBookedRanges(villaId);
    // Refresh Airbnb / MakeMyTrip in the background so the guest never waits for it.
    after(() => maybeAutoSync().catch((error) => console.error('Auto sync failed', error)));
    return NextResponse.json({ ranges }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Booked dates fetch failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
