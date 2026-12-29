import { query } from '@/lib/db';
import { ensureSchema, newId } from '@/lib/bookings';
import { VILLA_IDS } from '@/lib/ical-config';
import { DEFAULT_PRICING, type PriceOverride, type VillaPricing } from '@/lib/pricing-calc';
import { DEFAULT_WHATSAPP, DEFAULT_WHATSAPP_MESSAGE, normalizeWhatsapp } from '@/lib/phone';

let ready: Promise<void> | null = null;

export function ensureSettingsSchema(): Promise<void> {
  if (!ready) {
    ready = setup().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function setup() {
  await ensureSchema();
  await query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key text PRIMARY KEY,
      value text NOT NULL
    )
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS villa_pricing (
      villa_id text PRIMARY KEY,
      base_price double precision NOT NULL,
      weekday_prices text NOT NULL DEFAULT '[null,null,null,null,null,null,null]'
    )
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS price_overrides (
      id text PRIMARY KEY,
      villa_id text NOT NULL,
      start_date text NOT NULL,
      end_date text NOT NULL,
      price double precision NOT NULL,
      label text,
      created_at text NOT NULL DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    )
  `);

  await query(`INSERT INTO site_settings (key, value) VALUES ('whatsapp_number', $1) ON CONFLICT (key) DO NOTHING`, [DEFAULT_WHATSAPP]);
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('whatsapp_message', $1) ON CONFLICT (key) DO NOTHING`,
    [DEFAULT_WHATSAPP_MESSAGE]
  );
  for (const [villaId, pricing] of Object.entries(DEFAULT_PRICING)) {
    await query(
      `INSERT INTO villa_pricing (villa_id, base_price) VALUES ($1, $2) ON CONFLICT (villa_id) DO NOTHING`,
      [villaId, pricing.base_price]
    );
  }

  // One-time change of the starting rate from ₹22,500 to ₹18,500. Later admin edits are left alone.
  const migrated = await query(
    `INSERT INTO site_settings (key, value) VALUES ('price_update_18500', 'done') ON CONFLICT (key) DO NOTHING RETURNING key`
  );
  if (migrated.rows.length > 0) {
    await query(`UPDATE villa_pricing SET base_price = 18500 WHERE base_price = 22500`);
  }
}

export async function getWhatsappNumber(): Promise<string> {
  await ensureSettingsSchema();
  const { rows } = await query<{ value: string }>(`SELECT value FROM site_settings WHERE key = 'whatsapp_number'`);
  return normalizeWhatsapp(rows[0]?.value || '') || DEFAULT_WHATSAPP;
}

export async function setWhatsappNumber(input: string): Promise<string> {
  const digits = normalizeWhatsapp(input);
  if (!digits) throw new Error('Enter a valid WhatsApp number with country code, e.g. +91 96866 02879');
  await ensureSettingsSchema();
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('whatsapp_number', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [digits]
  );
  return digits;
}

export async function getWhatsappMessage(): Promise<string> {
  await ensureSettingsSchema();
  const { rows } = await query<{ value: string }>(`SELECT value FROM site_settings WHERE key = 'whatsapp_message'`);
  const value = (rows[0]?.value || '').trim();
  return value || DEFAULT_WHATSAPP_MESSAGE;
}

export async function setWhatsappMessage(input: string): Promise<string> {
  const value = String(input || '').trim().slice(0, 500);
  if (!value) throw new Error('Enter an initial WhatsApp message');
  await ensureSettingsSchema();
  await query(
    `INSERT INTO site_settings (key, value) VALUES ('whatsapp_message', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [value]
  );
  return value;
}

function parseWeekdays(raw: string): Array<number | null> {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 7) {
      return parsed.map((v) => (typeof v === 'number' && v > 0 ? v : null));
    }
  } catch {
    /* fall through */
  }
  return [null, null, null, null, null, null, null];
}

export async function getAllPricing(): Promise<Record<string, VillaPricing>> {
  await ensureSettingsSchema();
  const [pricing, overrides] = await Promise.all([
    query<{ villa_id: string; base_price: number; weekday_prices: string }>(
      `SELECT villa_id, base_price, weekday_prices FROM villa_pricing`
    ),
    query<{ id: string; villa_id: string; start_date: string; end_date: string; price: number; label: string | null }>(
      `SELECT id, villa_id, start_date, end_date, price, label FROM price_overrides ORDER BY created_at ASC`
    ),
  ]);

  const result: Record<string, VillaPricing> = {};
  for (const row of pricing.rows) {
    result[row.villa_id] = {
      base_price: Number(row.base_price),
      weekday_prices: parseWeekdays(row.weekday_prices),
      overrides: [],
    };
  }
  for (const o of overrides.rows) {
    const target = result[o.villa_id];
    if (!target) continue;
    const item: PriceOverride = {
      id: o.id,
      start_date: o.start_date,
      end_date: o.end_date,
      price: Number(o.price),
      label: o.label,
    };
    target.overrides.push(item);
  }
  return result;
}

export async function getVillaPricing(villaId: string): Promise<VillaPricing | null> {
  return (await getAllPricing())[villaId] || null;
}

function assertVilla(villaId: string) {
  if (villaId !== VILLA_IDS[1] && villaId !== VILLA_IDS[2]) throw new Error('Unknown villa');
}

export async function saveVillaPricing(villaId: string, basePrice: number, weekdayPrices: Array<number | null>) {
  assertVilla(villaId);
  if (!(basePrice > 0)) throw new Error('Default nightly price must be greater than 0');
  const weekdays = weekdayPrices.length === 7
    ? weekdayPrices.map((v) => (typeof v === 'number' && v > 0 ? v : null))
    : [null, null, null, null, null, null, null];
  await ensureSettingsSchema();
  await query(
    `INSERT INTO villa_pricing (villa_id, base_price, weekday_prices) VALUES ($1,$2,$3)
     ON CONFLICT (villa_id) DO UPDATE SET base_price = EXCLUDED.base_price, weekday_prices = EXCLUDED.weekday_prices`,
    [villaId, basePrice, JSON.stringify(weekdays)]
  );
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function addPriceOverride(input: {
  villa_id: string;
  start_date: string;
  end_date: string;
  price: number;
  label?: string;
}) {
  assertVilla(input.villa_id);
  if (!DATE.test(input.start_date) || !DATE.test(input.end_date) || input.end_date < input.start_date) {
    throw new Error('End date must be on or after the start date');
  }
  if (!(input.price > 0)) throw new Error('Price must be greater than 0');
  await ensureSettingsSchema();
  const id = newId();
  await query(
    `INSERT INTO price_overrides (id, villa_id, start_date, end_date, price, label, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [id, input.villa_id, input.start_date, input.end_date, input.price, input.label?.trim() || null]
  );
  return id;
}

export async function deletePriceOverride(id: string) {
  await ensureSettingsSchema();
  await query(`DELETE FROM price_overrides WHERE id = $1`, [id]);
}

/** Everything the public site needs in one call. */
export async function getPublicSettings() {
  const [whatsapp, whatsappMessage, pricing] = await Promise.all([
    getWhatsappNumber(),
    getWhatsappMessage(),
    getAllPricing(),
  ]);
  return { whatsapp, whatsappMessage, pricing };
}
