export const DEFAULT_WHATSAPP = '919686602879';

/** Prefill shown when a guest opens the floating WhatsApp chat. */
export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi! I'm interested in staying at The Pine Loft. Could you help me with availability?";

/** Keep digits only; a bare 10-digit Indian number gets the 91 prefix. Returns '' when invalid. */
export function normalizeWhatsapp(input: string): string {
  let digits = String(input || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : '';
}

/** 919686602879 -> +91 96866 02879 */
export function formatWhatsapp(digits: string): string {
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

/** Phone input: digits only, at most 15 (the international maximum). */
export function phoneDigits(input: string): string {
  return String(input || '').replace(/\D/g, '').slice(0, 15);
}

export function isValidPhone(input: string): boolean {
  return /^\d{10,15}$/.test(String(input || ''));
}

export function whatsappUrl(digits: string, text?: string) {
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
