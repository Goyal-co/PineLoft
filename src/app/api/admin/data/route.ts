import { NextRequest, NextResponse } from 'next/server';
import { listAllBookings, listContacts, listVillas } from '@/lib/booking-service';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const [bookings, contacts, villas] = await Promise.all([
      listAllBookings(),
      listContacts(),
      listVillas(),
    ]);
    return NextResponse.json({ bookings, contacts, villas });
  } catch (error: any) {
    console.error('Admin data fetch failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
