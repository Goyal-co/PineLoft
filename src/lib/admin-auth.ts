import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

const scryptAsync = promisify(scrypt);
const COOKIE = 'pine_admin';
const SESSION_MS = 1000 * 60 * 60 * 24 * 14;

const CREATED_AT_DEFAULT = `to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

function sessionSecret() {
  return process.env.ADMIN_PASSWORD || process.env.ADMIN_EMAIL || '';
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hex] = stored.split(':');
  if (scheme !== 'scrypt' || !salt || !hex) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

/** Create admin tables and insert ADMIN_EMAIL / ADMIN_PASSWORD when that account is missing. */
export async function ensureAdminUser() {
  await query(`
    CREATE TABLE IF NOT EXISTS admins (
      id text PRIMARY KEY,
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      created_at text NOT NULL DEFAULT (${CREATED_AT_DEFAULT})
    )
  `);

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const existing = await query<{ id: string }>(
    `SELECT id FROM admins WHERE email = $1 LIMIT 1`,
    [email]
  );
  if (existing.rows[0]) return;

  await query(
    `INSERT INTO admins (id, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING`,
    [randomBytes(16).toString('hex'), email, await hashPassword(password)]
  );
}

function signSession(email: string) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_MS })
  ).toString('base64url');
  const sig = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function readAdminSession(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token || !sessionSecret()) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      email?: string;
      exp?: number;
    };
    if (!data.email || !data.exp || data.exp < Date.now()) return null;
    return data.email;
  } catch {
    return null;
  }
}

export function requireAdmin(req: NextRequest) {
  if (!readAdminSession(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export function setAdminCookie(res: NextResponse, email: string, secure = false) {
  res.cookies.set(COOKIE, signSession(email), {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_MS / 1000,
  });
}

export function clearAdminCookie(res: NextResponse) {
  res.cookies.set(COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}
