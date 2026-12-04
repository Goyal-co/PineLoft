import { NextResponse } from 'next/server';
import { getPublicSettings } from '@/lib/site-settings';

// Public: WhatsApp number + villa pricing used by the website.
export async function GET() {
  try {
    return NextResponse.json(await getPublicSettings(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error: any) {
    console.error('Site settings failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
