import { NextRequest, NextResponse } from 'next/server';
import { listCalendarFeeds, saveCalendarFeeds, type CalendarSource } from '@/lib/ical-sync';
import { getExportUrl } from '@/lib/ical-config';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const feeds = await listCalendarFeeds();
  const baseUrl = req.nextUrl.origin;
  return NextResponse.json({
    feeds,
    export_urls: {
      villa1: getExportUrl(1, baseUrl),
      villa2: getExportUrl(2, baseUrl),
    },
  });
}

export async function PUT(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const feeds = (body.feeds || []) as Array<{
      villa_id: string;
      source: CalendarSource;
      ical_url: string;
    }>;

    if (!Array.isArray(feeds) || feeds.length === 0) {
      return NextResponse.json({ error: 'feeds array required' }, { status: 400 });
    }

    const saved = await saveCalendarFeeds(feeds);
    return NextResponse.json({ success: true, feeds: saved });
  } catch (error: any) {
    console.error('Save calendar feeds failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
