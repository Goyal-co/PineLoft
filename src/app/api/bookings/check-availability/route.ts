import { NextRequest, NextResponse } from 'next/server';
import { after } from 'next/server';
import { findOverlappingActiveBookings } from '@/lib/booking-service';
import { syncWithin } from '@/lib/ical-sync';
import { resolveVillaId } from '@/lib/ical-config';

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
    const overlaps = await findOverlappingActiveBookings(resolveVillaId(rawVilla), check_in, check_out);
    return NextResponse.json(
      { available: overlaps.length === 0 },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('Availability check failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
