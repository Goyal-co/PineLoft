import { NextRequest, NextResponse } from 'next/server';
import { listActiveBookedRanges } from '@/lib/booking-service';
import { maybeAutoSync } from '@/lib/ical-sync';

export async function GET(req: NextRequest) {
  const villaId = req.nextUrl.searchParams.get('villa_id');
  if (!villaId) {
    return NextResponse.json({ error: 'Missing villa_id' }, { status: 400 });
  }

  try {
    await maybeAutoSync();
    const ranges = await listActiveBookedRanges(villaId);
    return NextResponse.json({ ranges });
  } catch (error: any) {
    console.error('Booked dates fetch failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
