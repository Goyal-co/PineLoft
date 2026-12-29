import { HOLD_HOURS } from '@/lib/bookings';
import { DEFAULT_WHATSAPP, formatWhatsapp, whatsappUrl } from '@/lib/phone';
import { ADDRESS } from '@/lib/site-content';

export type BookingMailPayload = {
  id?: string;
  villaName: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guests?: number | null;
  totalPrice: number;
  holdExpiresAt?: string | Date | null;
  siteUrl?: string;
  /** Digits with country code, set by the admin (Settings). */
  whatsappNumber?: string;
};

export type MailKind = 'hold-admin' | 'hold-guest' | 'confirmed-admin' | 'confirmed-guest' | 'cancelled-admin' | 'cancelled-guest';

const VILLA_IMAGES: Record<string, string> = {
  'Villa 1': '/images/gallery/villa-1/dsc01435.jpg',
  'Villa 2': '/images/gallery/villa-2/exterior-2.jpg',
  'Villa No. 1': '/images/gallery/villa-1/dsc01435.jpg',
  'Villa No. 2': '/images/gallery/villa-2/exterior-2.jpg',
};

function toGoogleDate(value: string) {
  return value.slice(0, 10).replace(/-/g, '');
}

/** Google Calendar + .ics links for a confirmed stay (guest confirmation email only). */
function calendarLinksHtml(base: string, booking: BookingMailPayload) {
  if (!booking.id) return '';
  const title = encodeURIComponent(`Stay at The Pine Loft, ${booking.villaName}`);
  const details = encodeURIComponent(
    `Confirmed stay at ${booking.villaName}. Guest: ${booking.guestName}. The Pine Loft, Devanahalli, Bengaluru.`
  );
  const location = encodeURIComponent(`The Pine Loft, ${ADDRESS}`);
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${toGoogleDate(booking.checkIn)}/${toGoogleDate(booking.checkOut)}&details=${details}&location=${location}`;
  const icsUrl = `${base}/api/bookings/${encodeURIComponent(booking.id)}/ics`;

  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0;">
    <tr>
      <td style="padding:0 10px 10px 0;">
        <a href="${googleUrl}" style="display:inline-block;background:#f6f1e7;color:#2d503e;border:1px solid #2d503e;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;padding:12px 16px;">Add to Google Calendar</a>
      </td>
      <td style="padding:0 0 10px 0;">
        <a href="${esc(icsUrl)}" style="display:inline-block;background:#2d503e;color:#f6f1e7;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;padding:12px 16px;">Download .ics</a>
      </td>
    </tr>
    <tr>
      <td colspan="2" style="padding:0;font-family:Georgia,'Times New Roman',serif;font-size:12px;line-height:1.5;color:#8a7b68;">
        Add this confirmed stay to your calendar (Apple / Outlook: use the .ics file).
      </td>
    </tr>
  </table>`;
}

export function siteBase(origin?: string) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = configured || origin || 'http://localhost:3000';
  return base.replace(/\/$/, '');
}

function asset(base: string, path: string) {
  return `${base}${path}`;
}

function esc(value: string | number | null | undefined) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prettyDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function money(amount: number) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function holdText(booking: BookingMailPayload) {
  if (!booking.holdExpiresAt) return `${HOLD_HOURS} hours from the request`;
  return new Date(booking.holdExpiresAt).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
}

const COPY: Record<MailKind, { eyebrow: string; title: string; intro: (b: BookingMailPayload) => string; note: (b: BookingMailPayload) => string; subject: (b: BookingMailPayload) => string }> = {
  'hold-admin': {
    eyebrow: 'Dates held',
    title: 'A new stay is waiting',
    intro: (b) => `${b.guestName} requested ${b.villaName}. Those nights are blocked for ${HOLD_HOURS} hours while you collect payment.`,
    note: (b) => `The hold ends ${holdText(b)}. Confirm the booking after payment, or cancel it to release the dates immediately.`,
    subject: (b) => `Dates held: ${b.villaName} · ${b.guestName}`,
  },
  'hold-guest': {
    eyebrow: 'Request received',
    title: 'Your dates are held',
    intro: (b) => `Thank you, ${b.guestName}. We have received your request for ${b.villaName} and held the dates for ${HOLD_HOURS} hours.`,
    note: (b) => `Our team will contact you before ${holdText(b)} to arrange payment. The dates stay reserved only until then.`,
    subject: (b) => `Request received: ${b.villaName}`,
  },
  'confirmed-admin': {
    eyebrow: 'Confirmed',
    title: 'The stay is confirmed',
    intro: (b) => `${b.guestName}'s stay at ${b.villaName} is now confirmed. The dates remain blocked.`,
    note: () => 'The calendar block is permanent until you cancel the booking.',
    subject: (b) => `Booking confirmed: ${b.villaName} · ${b.guestName}`,
  },
  'confirmed-guest': {
    eyebrow: 'Confirmed',
    title: 'Your stay is confirmed',
    intro: (b) => `${b.guestName}, your stay at ${b.villaName} is confirmed. We look forward to welcoming you.`,
    note: () => 'These dates are reserved for you. Add the stay to your calendar below. If your plans change, message us on WhatsApp.',
    subject: (b) => `Booking confirmed: ${b.villaName}`,
  },
  'cancelled-admin': {
    eyebrow: 'Released',
    title: 'The hold has been released',
    intro: (b) => `${b.guestName}'s request for ${b.villaName} is cancelled. Those dates are open again.`,
    note: () => 'The calendar no longer blocks these nights.',
    subject: (b) => `Request cancelled: ${b.villaName} · ${b.guestName}`,
  },
  'cancelled-guest': {
    eyebrow: 'Released',
    title: 'Your request has been released',
    intro: (b) => `${b.guestName}, your request for ${b.villaName} is no longer holding those dates.`,
    note: () => 'If you would still like to stay, send a new request or message us on WhatsApp.',
    subject: (b) => `Request released: ${b.villaName}`,
  },
};

function row(label: string, value: string) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #e7dfd2;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#8a7b68;width:38%;">${label}</td>
    <td style="padding:10px 0;border-bottom:1px solid #e7dfd2;font-family:Georgia,'Times New Roman',serif;font-size:16px;color:#2c241c;text-align:right;">${value}</td>
  </tr>`;
}

export function renderBookingEmail(kind: MailKind, booking: BookingMailPayload) {
  const base = siteBase(booking.siteUrl);
  const copy = COPY[kind];
  const logo = asset(base, '/logo.png');
  const photo = asset(base, VILLA_IMAGES[booking.villaName] || VILLA_IMAGES['Villa 1']);
  const isAdmin = kind.endsWith('admin');
  const whatsapp = booking.whatsappNumber || DEFAULT_WHATSAPP;
  const whatsappLabel = formatWhatsapp(whatsapp);
  const nights = Math.max(
    0,
    Math.round((new Date(`${booking.checkOut.slice(0, 10)}T00:00:00Z`).getTime() - new Date(`${booking.checkIn.slice(0, 10)}T00:00:00Z`).getTime()) / 86400000)
  );
  const average = nights > 0 && booking.totalPrice > 0 ? Math.round(booking.totalPrice / nights) : 0;
  const guestMessage = [
    'Hello! I am writing about my booking at The Pine Loft.',
    `Villa: ${booking.villaName}`,
    `Check-in: ${prettyDate(booking.checkIn)}`,
    `Check-out: ${prettyDate(booking.checkOut)}`,
    booking.guests ? `Guests: ${booking.guests}` : '',
  ].filter(Boolean).join('\n');
  const ctaHref = isAdmin ? `${base}/admin` : whatsappUrl(whatsapp, guestMessage);
  const ctaLabel = isAdmin ? 'Open admin' : 'WhatsApp us';
  const eyebrowColor = kind.startsWith('cancelled') ? '#8a7b68' : '#2d503e';

  const details = [
    row('Villa', esc(booking.villaName)),
    row('Arrival', esc(prettyDate(booking.checkIn))),
    row('Departure', esc(prettyDate(booking.checkOut))),
    nights > 0 ? row('Nights', String(nights)) : '',
    row('Guest', esc(booking.guestName)),
    booking.guests ? row('Guests', String(booking.guests)) : '',
    isAdmin ? row('Email', esc(booking.guestEmail || 'Not provided')) : '',
    isAdmin ? row('Phone', esc(booking.guestPhone)) : '',
    average ? row('Average rate', esc(`${money(average)} / night`)) : '',
    row('Total', esc(money(booking.totalPrice))),
    kind.startsWith('hold') ? row('Held until', esc(holdText(booking))) : '',
    booking.id && isAdmin ? row('Reference', esc(booking.id)) : '',
  ].join('');

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f6f1e7;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f1e7;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fbf8f2;border:1px solid #e7dfd2;">
        <tr><td align="center" style="background:#2d503e;padding:28px 24px 24px;">
          <img src="${logo}" width="112" height="112" alt="The Pine Loft" style="display:block;border:0;" />
          <p style="margin:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.28em;text-transform:uppercase;color:#f6f1e7;">The Pine Loft</p>
          <p style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:14px;font-style:italic;color:#d7e3d4;">Serenity Redefined</p>
        </td></tr>
        <tr><td style="padding:0;">
          <img src="${photo}" width="600" alt="${esc(booking.villaName)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
        </td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <p style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:0.22em;text-transform:uppercase;color:${eyebrowColor};">${esc(copy.eyebrow)}</p>
          <h1 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:32px;line-height:1.2;color:#2c241c;">${esc(copy.title)}</h1>
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.6;color:#4a4036;">${esc(copy.intro(booking))}</p>
        </td></tr>
        <tr><td style="padding:8px 32px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${details}</table>
        </td></tr>
        <tr><td style="padding:8px 32px 28px;">
          <p style="margin:16px 0 22px;font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.6;color:#4a4036;">${esc(copy.note(booking))}</p>
          ${kind === 'confirmed-guest' ? calendarLinksHtml(base, booking) : ''}
          <a href="${ctaHref}" style="display:inline-block;margin-top:18px;background:#2d503e;color:#f6f1e7;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;padding:14px 22px;">${ctaLabel}</a>
        </td></tr>
        <tr><td style="background:#efe8dc;padding:22px 32px;">
          <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:13px;line-height:1.6;color:#6d6256;">${esc(ADDRESS)}<br/>WhatsApp ${esc(whatsappLabel)}<br/>thepineloftblr@gmail.com</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    'The Pine Loft, Serenity Redefined',
    copy.eyebrow,
    copy.title,
    '',
    copy.intro(booking),
    '',
    `Villa: ${booking.villaName}`,
    `Arrival: ${prettyDate(booking.checkIn)}`,
    `Departure: ${prettyDate(booking.checkOut)}`,
    nights > 0 ? `Nights: ${nights}` : '',
    `Guest: ${booking.guestName}`,
    booking.guests ? `Guests: ${booking.guests}` : '',
    isAdmin ? `Email: ${booking.guestEmail || 'Not provided'}` : '',
    isAdmin ? `Phone: ${booking.guestPhone}` : '',
    average ? `Average rate: ${money(average)} / night` : '',
    `Total: ${money(booking.totalPrice)}`,
    kind.startsWith('hold') ? `Held until: ${holdText(booking)}` : '',
    booking.id && isAdmin ? `Reference: ${booking.id}` : '',
    '',
    copy.note(booking),
    kind === 'confirmed-guest' && booking.id
      ? `Add to Google Calendar: https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Stay at The Pine Loft, ${booking.villaName}`)}&dates=${toGoogleDate(booking.checkIn)}/${toGoogleDate(booking.checkOut)}`
      : '',
    kind === 'confirmed-guest' && booking.id
      ? `Download calendar (.ics): ${base}/api/bookings/${booking.id}/ics`
      : '',
    '',
    isAdmin ? `Admin: ${base}/admin` : `WhatsApp: ${whatsappLabel}`,
  ].filter(Boolean).join('\n');

  return { subject: copy.subject(booking), html, text };
}
