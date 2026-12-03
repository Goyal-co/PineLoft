import { NextRequest, NextResponse } from 'next/server';
import { savePushSubscription } from '@/lib/push';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const subscription = body.subscription || body;
    if (!subscription?.endpoint) {
      return NextResponse.json({ error: 'Missing subscription' }, { status: 400 });
    }
    const id = await savePushSubscription(subscription);
    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    console.error('Push subscribe failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
