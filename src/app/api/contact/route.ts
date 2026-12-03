import { NextRequest, NextResponse } from 'next/server';
import { insertContact } from '@/lib/booking-service';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const data = await insertContact({ name, email, phone, message });
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('Contact submission failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
