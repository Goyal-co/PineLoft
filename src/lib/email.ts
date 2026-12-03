import { renderBookingEmail, type BookingMailPayload, type MailKind } from '@/lib/email-template';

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
  const message = renderBookingEmail(kind, booking);
  await sendEmail({
    to,
    toName,
    replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });
}

export async function sendBookingRequestEmails(booking: BookingMailPayload) {
  try {
    await deliver('hold-admin', booking, adminEmail(), 'The Pine Loft', booking.guestEmail);
    await deliver('hold-guest', booking, booking.guestEmail, booking.guestName);
  } catch (error) {
    console.error('[email] Failed to send booking request emails:', error);
  }
}

export async function sendBookingConfirmedEmail(booking: BookingMailPayload) {
  try {
    await deliver('confirmed-guest', booking, booking.guestEmail, booking.guestName);
    await deliver('confirmed-admin', booking, adminEmail(), 'The Pine Loft', booking.guestEmail);
  } catch (error) {
    console.error('[email] Failed to send confirm email:', error);
  }
}

export async function sendBookingCancelledEmail(booking: BookingMailPayload) {
  try {
    await deliver('cancelled-guest', booking, booking.guestEmail, booking.guestName);
    await deliver('cancelled-admin', booking, adminEmail(), 'The Pine Loft', booking.guestEmail);
  } catch (error) {
    console.error('[email] Failed to send cancel email:', error);
  }
}
