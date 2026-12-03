import { NextRequest, NextResponse } from 'next/server';
import { listCalendarFeeds, syncAllFeeds } from '@/lib/ical-sync';
import { getExportUrl } from '@/lib/ical-config';
import { requireAdmin } from '@/lib/admin-auth';

/** Syncs all saved calendar feeds (Airbnb + MakeMyTrip). Kept for backward compatibility. */
export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const result = await syncAllFeeds();
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error syncing calendars:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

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
    instructions: {
      save_feeds: 'PUT /api/bookings/calendar-feeds with Airbnb + MakeMyTrip export URLs',
      auto_sync: 'POST /api/bookings/auto-sync (also runs automatically about every 10 minutes)',
      import_to_platforms: 'Paste export_urls into Airbnb/MakeMyTrip Import Calendar',
    },
  });
}
