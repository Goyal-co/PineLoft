import { NextRequest, NextResponse } from 'next/server';
import { ensureSchema } from '@/lib/bookings';
import { query } from '@/lib/db';
import { setAdminCookie, verifyPassword } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    await ensureSchema();
    const { rows } = await query<{ email: string; password_hash: string }>(
      `SELECT email, password_hash FROM admins WHERE email = $1 LIMIT 1`,
      [String(email).trim().toLowerCase()]
    );
    const admin = rows[0];
    if (!admin || !(await verifyPassword(String(password), admin.password_hash))) {
      return NextResponse.json({ error: 'Incorrect email or password' }, { status: 401 });
    }

    const res = NextResponse.json({ success: true, email: admin.email });
    setAdminCookie(res, admin.email, req.nextUrl.protocol === 'https:');
    return res;
  } catch (error: any) {
    console.error('Admin login failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
