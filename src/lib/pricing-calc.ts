// Pure pricing logic shared by the website (browser) and the server. No database imports here.

export type PriceOverride = {
  id: string;
  start_date: string; // YYYY-MM-DD, inclusive
  end_date: string; // YYYY-MM-DD, inclusive
  price: number;
  label?: string | null;
};

export type VillaPricing = {
  base_price: number;
  /** Price per night by weekday, index 0 = Sunday ... 6 = Saturday. null = use base price. */
  weekday_prices: Array<number | null>;
  /** Date / week / month overrides. These win over weekday and base prices. */
  overrides: PriceOverride[];
};

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcMs(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).getTime();
}

function toDateString(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Price of the night that starts on `date`.
 * Order: special date range → weekday price → default (base) price.
 * Every available night always has a rate once the default price is set in admin.
 */
export function nightlyRate(pricing: VillaPricing, date: string): number {
  const day = date.slice(0, 10);
  const fallback = pricing.base_price > 0 ? pricing.base_price : 0;

  // Most specific override wins: the shortest range; on a tie the one added last (later in the list).
  let best: PriceOverride | null = null;
  let bestLength = Infinity;
  for (const o of pricing.overrides || []) {
    if (day < o.start_date || day > o.end_date) continue;
    const length = toUtcMs(o.end_date) - toUtcMs(o.start_date);
    if (length <= bestLength) {
      best = o;
      bestLength = length;
    }
  }
  if (best && best.price > 0) return best.price;

  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  const byWeekday = pricing.weekday_prices?.[weekday];
  if (typeof byWeekday === 'number' && byWeekday > 0) return byWeekday;

  return fallback;
}

export type StayQuote = {
  nights: number;
  total: number;
  average: number;
  rates: Array<{ date: string; price: number }>;
};

/** Total for nights from check-in up to (not including) check-out. */
export function computeStay(pricing: VillaPricing, checkIn: string, checkOut: string): StayQuote {
  const start = toUtcMs(checkIn);
  const end = toUtcMs(checkOut);
  const rates: Array<{ date: string; price: number }> = [];
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return { nights: 0, total: 0, average: 0, rates };
  }
  for (let ms = start; ms < end; ms += DAY_MS) {
    const date = toDateString(ms);
    rates.push({ date, price: nightlyRate(pricing, date) });
  }
  const total = rates.reduce((sum, r) => sum + r.price, 0);
  return { nights: rates.length, total, average: Math.round(total / rates.length), rates };
}

/** "From" price shown on cards: cheapest base / weekday / upcoming override rate. */
export function lowestRate(pricing: VillaPricing, lookAheadDays = 90): number {
  const candidates = [
    pricing.base_price,
    ...(pricing.weekday_prices || []).filter((p): p is number => typeof p === 'number' && p > 0),
  ];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = 0; i < lookAheadDays; i++) {
    const day = new Date(today.getTime() + i * DAY_MS).toISOString().slice(0, 10);
    candidates.push(nightlyRate(pricing, day));
  }
  return Math.min(...candidates.filter((n) => typeof n === 'number' && n > 0));
}

/** Compact INR for calendar cells, e.g. 12500 → 12.5k (rupee shown in legend). */
export function formatCompactInr(amount: number): string {
  if (!(amount > 0)) return '';
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const thousands = amount / 1000;
    return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
  }
  return String(Math.round(amount));
}

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const DEFAULT_PRICING: Record<string, VillaPricing> = {
  'a28724b5-42cd-437c-b3ef-92e63ef4b4ae': { base_price: 12500, weekday_prices: [null, null, null, null, null, null, null], overrides: [] },
  '2e959d55-8da9-46f1-8efa-e26d4a41b39f': { base_price: 14000, weekday_prices: [null, null, null, null, null, null, null], overrides: [] },
};
