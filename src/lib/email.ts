import { renderBookingEmail, type BookingMailPayload, type MailKind } from '@/lib/email-template';
import { getWhatsappNumber } from '@/lib/site-settings';

function sender() {
  const raw = process.env.EMAIL_FROM?.trim() || '';
  const named = raw.match(/^(.*)<([^>]+)>$/);
  if (named) {
    return { name: named[1].trim() || 'The Pine Loft', email: named[2].trim() };
  }
  if (raw.includes('@')) return { name: 'The Pine Loft', email: raw };
  return { name: 'The Pine Loft', email: process.env.ADMIN_EMAIL || 'thepineloftblr@gmail.com' };
}

function adminEmail() {
  return process.env.ADMIN_EMAIL || 'thepineloftblr@gmail.com';
}

async function sendEmail(input: {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}) {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[email] BREVO_API_KEY missing — skipping email');
    return;
  }
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: sender(),
      to: [{ email: input.to, name: input.toName || undefined }],
      replyTo: input.replyTo ? { email: input.replyTo } : undefined,
      subject: input.subject,
      htmlContent: input.html,
      textContent: input.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Brevo ${response.status}: ${body}`);
  }
}

async function deliver(kind: MailKind, booking: BookingMailPayload, to: string, toName?: string, replyTo?: string) {
  // The WhatsApp number is configured by the admin and shared in every email.
  const whatsappNumber = booking.whatsappNumber || (await getWhatsappNumber().catch(() => undefined));
  const message = renderBookingEmail(kind, { ...booking, whatsappNumber });
  await sendEmail({
    to,
    toName,
    replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });
}

// Manual (admin) bookings may have no guest email; skip the guest copy then.
function validEmail(value?: string) {
  return !!value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// Guest replies go to the owner's inbox, since the sending address is a no-reply style alert address.
async function deliverToGuest(kind: MailKind, booking: BookingMailPayload) {
  if (!validEmail(booking.guestEmail)) return;
  await deliver(kind, booking, booking.guestEmail, booking.guestName, adminEmail());
}

async function deliverToAdmin(kind: MailKind, booking: BookingMailPayload) {
  await deliver(kind, booking, adminEmail(), 'The Pine Loft', validEmail(booking.guestEmail) ? booking.guestEmail : undefined);
}

// Guest and admin copies are independent: send in parallel and log each failure separately.
async function sendPair(label: string, jobs: Array<Promise<void>>) {
  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === 'rejected') console.error(`[email] ${label} failed:`, result.reason);
  }
}

export async function sendBookingRequestEmails(booking: BookingMailPayload) {
  await sendPair('booking request email', [
    deliverToAdmin('hold-admin', booking),
    deliverToGuest('hold-guest', booking),
  ]);
}

export async function sendBookingConfirmedEmail(booking: BookingMailPayload) {
  await sendPair('confirmation email', [
    deliverToGuest('confirmed-guest', booking),
    deliverToAdmin('confirmed-admin', booking),
  ]);
}

export async function sendBookingCancelledEmail(booking: BookingMailPayload) {
  await sendPair('cancellation email', [
    deliverToGuest('cancelled-guest', booking),
    deliverToAdmin('cancelled-admin', booking),
  ]);
}
