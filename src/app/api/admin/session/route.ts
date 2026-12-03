import { NextRequest, NextResponse } from 'next/server';
import { clearAdminCookie, readAdminSession } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const email = readAdminSession(req);
  if (!email) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, email });
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  clearAdminCookie(res);
  return res;
}
