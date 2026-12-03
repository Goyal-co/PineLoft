import { NextRequest, NextResponse } from 'next/server';
import { findOverlappingActiveBookings } from '@/lib/booking-service';
import { maybeAutoSync } from '@/lib/ical-sync';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const villa_id = searchParams.get('villa_id');
  const check_in = searchParams.get('check_in');
  const check_out = searchParams.get('check_out');

  if (!villa_id || !check_in || !check_out) {
    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
  }

  try {
    // Keep external calendars fresh without manual sync
    await maybeAutoSync();
    const overlaps = await findOverlappingActiveBookings(villa_id, check_in, check_out);
    return NextResponse.json({ available: overlaps.length === 0 });
  } catch (error: any) {
    console.error('Availability check failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
