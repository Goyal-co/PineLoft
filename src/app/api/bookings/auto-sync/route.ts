import { NextRequest, NextResponse } from 'next/server';
import { listCalendarFeeds, maybeAutoSync, syncAllFeeds } from '@/lib/ical-sync';
import { getExportUrl } from '@/lib/ical-config';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const baseUrl = req.nextUrl.origin;
  const feeds = await listCalendarFeeds();
  return NextResponse.json({
    feeds,
    export_urls: {
      villa1: getExportUrl(1, baseUrl),
      villa2: getExportUrl(2, baseUrl),
    },
    auto_sync_minutes: 1,
    note: 'POST this endpoint to sync all saved Airbnb + MakeMyTrip iCal feeds into blocked dates. Opening the calendar, checking availability and requesting a booking also re-sync when the last sync is over a minute old.',
  });
}

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json().catch(() => ({}));
    const force = Boolean(body?.force);
    const result = force ? await syncAllFeeds() : await maybeAutoSync(true);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Auto sync failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
