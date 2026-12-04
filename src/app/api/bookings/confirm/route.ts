import { NextRequest, NextResponse, after } from 'next/server';
import {
  findOverlappingActiveBookings,
  holdExpiresAt,
  queryBookingInsert,
} from '@/lib/booking-service';
import { sendBookingRequestEmails } from '@/lib/email';
import { notifyAdmins } from '@/lib/push';
import { VILLA_IDS } from '@/lib/ical-config';
import { getVillaPricing } from '@/lib/site-settings';
import { syncWithin } from '@/lib/ical-sync';
import { computeStay } from '@/lib/pricing-calc';

function villaName(villaId: string) {
  if (villaId === VILLA_IDS[1]) return 'Villa 1';
  if (villaId === VILLA_IDS[2]) return 'Villa 2';
  return 'Villa';
}

export async function POST(req: NextRequest) {
  try {
    const { bookingData } = await req.json();

    if (
      !bookingData?.villa_id ||
      !bookingData?.check_in ||
      !bookingData?.check_out ||
      !bookingData?.guest_name ||
      !bookingData?.guest_email ||
      !bookingData?.guest_phone
    ) {
      return NextResponse.json({ error: 'Missing booking data' }, { status: 400 });
    }

    // Make sure a booking just made on Airbnb / MakeMyTrip is known before we accept these dates.
    const pendingSync = await syncWithin(7000, 10_000);
    after(() => pendingSync);

    const overlaps = await findOverlappingActiveBookings(
      bookingData.villa_id,
      bookingData.check_in,
      bookingData.check_out
    );

    if (overlaps.length > 0) {
      return NextResponse.json(
        { error: 'Sorry, these dates are no longer available.' },
        { status: 409 }
      );
    }

    // The price is always worked out on the server from the admin's pricing, never trusted from the browser.
    const pricing = await getVillaPricing(bookingData.villa_id);
    const quote = pricing ? computeStay(pricing, bookingData.check_in, bookingData.check_out) : null;
    if (quote && quote.nights < 1) {
      return NextResponse.json({ error: 'Check-out must be after check-in' }, { status: 400 });
    }
    const totalPrice = quote ? quote.total : Number(bookingData.total_price) || 0;

    const expires = holdExpiresAt();
    const booking = await queryBookingInsert({
      villa_id: bookingData.villa_id,
      check_in: bookingData.check_in,
      check_out: bookingData.check_out,
      guest_name: bookingData.guest_name,
      guest_email: bookingData.guest_email,
      guest_phone: bookingData.guest_phone,
      total_price: totalPrice,
      hold_expires_at: expires,
    });

    // Emails and push alerts go out after the response, so the guest isn't kept waiting.
    const mail = {
      id: booking.id,
      villaName: villaName(booking.villa_id),
      checkIn: bookingData.check_in,
      checkOut: bookingData.check_out,
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone,
      totalPrice: Number(booking.total_price) || 0,
      holdExpiresAt: booking.hold_expires_at,
      siteUrl: req.nextUrl.origin,
    };
    after(async () => {
      await Promise.allSettled([
        sendBookingRequestEmails(mail),
        notifyAdmins({
          title: 'New booking request',
          body: `${booking.guest_name} · ${mail.villaName} · ${bookingData.check_in} → ${bookingData.check_out}`,
          url: '/admin',
        }),
      ]);
    });

    return NextResponse.json({
      success: true,
      booking,
      hold_expires_at: booking.hold_expires_at,
      message: 'Request received. Dates are held for 2 hours while we confirm.',
    });
  } catch (error: any) {
    console.error('Booking confirmation failed:', error);
    return NextResponse.json({ error: error.message || 'Booking failed' }, { status: 500 });
  }
}
