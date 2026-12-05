import { NextRequest, NextResponse, after } from 'next/server';
import {
  createManualBooking,
  findOverlappingActiveBookings,
  listVillas,
} from '@/lib/booking-service';
import { sendBookingConfirmedEmail } from '@/lib/email';
import { requireAdmin } from '@/lib/admin-auth';
import { getVillaPricing } from '@/lib/site-settings';
import { computeStay } from '@/lib/pricing-calc';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const villaId = String(body.villa_id || '');
    const checkIn = String(body.check_in || '');
    const checkOut = String(body.check_out || '');
    const guestName = String(body.guest_name || '').trim();
    const guestPhone = String(body.guest_phone || '').trim();
    const guestEmail = String(body.guest_email || '').trim();
    let totalPrice = Math.max(0, Number(body.total_price) || 0);

    if (!villaId || !guestName || !guestPhone) {
      return NextResponse.json({ error: 'Villa, guest name and phone are required' }, { status: 400 });
    }
    if (!DATE.test(checkIn) || !DATE.test(checkOut) || checkOut <= checkIn) {
      return NextResponse.json({ error: 'Check-out must be after check-in' }, { status: 400 });
    }
    if (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      return NextResponse.json({ error: 'Guest email is not valid' }, { status: 400 });
    }

    const villa = (await listVillas()).find((v) => v.id === villaId);
    if (!villa) {
      return NextResponse.json({ error: 'Unknown villa' }, { status: 400 });
    }

    const overlaps = await findOverlappingActiveBookings(villaId, checkIn, checkOut);
    if (overlaps.length > 0) {
      return NextResponse.json(
        { error: 'These dates overlap an existing booking, hold or platform block.' },
        { status: 409 }
      );
    }

    // No amount typed: use the villa's price from Settings for these dates.
    if (!totalPrice) {
      const pricing = await getVillaPricing(villaId);
      if (pricing) totalPrice = computeStay(pricing, checkIn, checkOut).total;
    }

    const booking = await createManualBooking({
      villa_id: villaId,
      check_in: checkIn,
      check_out: checkOut,
      guest_name: guestName,
      guest_email: guestEmail,
      guest_phone: guestPhone,
      total_price: totalPrice,
    });

    if (guestEmail && body.send_email !== false) {
      after(() =>
        sendBookingConfirmedEmail({
          id: booking.id,
          villaName: villa.name,
          checkIn,
          checkOut,
          guestName,
          guestEmail,
          guestPhone,
          totalPrice,
          siteUrl: req.nextUrl.origin,
        })
      );
    }

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    console.error('Manual booking failed:', error);
    return NextResponse.json({ error: error.message || 'Failed to create booking' }, { status: 500 });
  }
}
