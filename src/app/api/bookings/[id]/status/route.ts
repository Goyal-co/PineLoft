import { NextRequest, NextResponse, after } from 'next/server';
import { cancelBooking, confirmBooking, toDateString } from '@/lib/booking-service';
import { sendBookingCancelledEmail, sendBookingConfirmedEmail } from '@/lib/email';
import { VILLA_IDS } from '@/lib/ical-config';
import { requireAdmin } from '@/lib/admin-auth';

function villaName(villaId: string) {
  if (villaId === VILLA_IDS[1]) return 'Villa 1';
  if (villaId === VILLA_IDS[2]) return 'Villa 2';
  return 'Villa';
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const { id } = await context.params;
    const { action } = await req.json();

    if (!id || (action !== 'confirm' && action !== 'cancel')) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const booking =
      action === 'confirm' ? await confirmBooking(id) : await cancelBooking(id);

    const payload = {
      id: booking.id,
      villaName: villaName(booking.villa_id),
      checkIn: toDateString(booking.check_in),
      checkOut: toDateString(booking.check_out),
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone,
      guests: booking.guests ?? null,
      totalPrice: Number(booking.total_price) || 0,
      siteUrl: req.nextUrl.origin,
    };

    after(() =>
      action === 'confirm' ? sendBookingConfirmedEmail(payload) : sendBookingCancelledEmail(payload)
    );

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    console.error('Booking status update failed:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
