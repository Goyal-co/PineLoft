import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { listActiveBookedRanges } from '@/lib/booking-service';
import { maybeAutoSync, syncWithin } from '@/lib/ical-sync';
import { resolveVillaId } from '@/lib/ical-config';

export async function GET(req: NextRequest) {
  const rawVilla = req.nextUrl.searchParams.get('villa_id');
  if (!rawVilla) {
    return NextResponse.json({ error: 'Missing villa_id' }, { status: 400 });
  }
  const villaId = resolveVillaId(rawVilla);
  // fresh=1 (guest opened the calendar): re-sync Airbnb / MakeMyTrip first if the last sync is over a minute old.
  const fresh = req.nextUrl.searchParams.get('fresh') === '1';

  try {
    // Every calendar open re-syncs Airbnb + MakeMyTrip (only skipped if one just finished <5s ago).
    const pending = fresh ? await syncWithin(7000, 5_000) : undefined;
    const ranges = await listActiveBookedRanges(villaId);
    // Without fresh=1 the page loads instantly and the sync runs in the background for the next visitor.
    after(() => pending ?? maybeAutoSync().catch((error) => console.error('Auto sync failed', error)));
    return NextResponse.json({ ranges }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Booked dates fetch failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
