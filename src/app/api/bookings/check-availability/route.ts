import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { findOverlappingActiveBookings } from '@/lib/booking-service';
import { syncWithin } from '@/lib/ical-sync';
import { resolveVillaId, VILLA_IDS } from '@/lib/ical-config';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawVilla = searchParams.get('villa_id');
  const check_in = searchParams.get('check_in');
  const check_out = searchParams.get('check_out');

  if (!rawVilla || !check_in || !check_out) {
    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
  }

  try {
    // Pull the latest Airbnb / MakeMyTrip blocks before answering (only if the last sync is over a minute old).
    const pending = await syncWithin(7000, 10_000);
    after(() => pending);
    const villaIds = searchParams.get('both') === '1' ? [VILLA_IDS[1], VILLA_IDS[2]] : [resolveVillaId(rawVilla)];
    const overlaps = await Promise.all(villaIds.map((id) => findOverlappingActiveBookings(id, check_in, check_out)));
    return NextResponse.json(
      { available: overlaps.every((o) => o.length === 0) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('Availability check failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
