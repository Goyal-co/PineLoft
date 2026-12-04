import { query } from '@/lib/db';
import { ensureSchema, newId } from '@/lib/bookings';
import { ensureSettingsSchema } from '@/lib/site-settings';
import { releaseMissingExternalBookings, upsertExternalBooking } from '@/lib/booking-service';
import { AIRBNB_ICAL_URLS, VILLA_IDS } from '@/lib/ical-config';

export type CalendarSource = 'airbnb' | 'makemytrip';

export type CalendarFeed = {
  id: string;
  villa_id: string;
  source: CalendarSource;
  ical_url: string;
  last_synced_at: string | null;
  last_sync_status: string | null;
  last_imported: number | null;
};

// Visitors trigger a re-sync whenever the last one is older than this, so Airbnb / MakeMyTrip
// changes show up within about a minute while still not hammering the platforms.
export const SYNC_COOLDOWN_MS = 60 * 1000;
let lastAutoSyncAt = 0;
let syncInFlight: Promise<unknown> | null = null;

let feedSchemaReady: Promise<void> | null = null;

export function ensureCalendarFeedSchema(): Promise<void> {
  if (!feedSchemaReady) {
    feedSchemaReady = runCalendarFeedSchema().catch((error) => {
      feedSchemaReady = null;
      throw error;
    });
  }
  return feedSchemaReady;
}

async function runCalendarFeedSchema() {
  await ensureSchema();
  await query(`
    CREATE TABLE IF NOT EXISTS calendar_feeds (
      id text PRIMARY KEY,
      villa_id text NOT NULL,
      source text NOT NULL,
      ical_url text NOT NULL DEFAULT '',
      last_synced_at text,
      last_sync_status text,
      last_imported integer DEFAULT 0,
      UNIQUE(villa_id, source)
    )
  `);

  // Seed known Airbnb feeds if missing. MakeMyTrip stays empty until saved in admin.
  const seeds: Array<{ villa_id: string; source: CalendarSource; ical_url: string }> = [
    { villa_id: VILLA_IDS[1], source: 'airbnb', ical_url: AIRBNB_ICAL_URLS.villa1 },
    { villa_id: VILLA_IDS[2], source: 'airbnb', ical_url: AIRBNB_ICAL_URLS.villa2 },
    { villa_id: VILLA_IDS[1], source: 'makemytrip', ical_url: '' },
    { villa_id: VILLA_IDS[2], source: 'makemytrip', ical_url: '' },
  ];

  for (const seed of seeds) {
    const existing = await query<{ id: string; ical_url: string }>(
      `SELECT id, ical_url FROM calendar_feeds WHERE villa_id = $1 AND source = $2 LIMIT 1`,
      [seed.villa_id, seed.source]
    );
    if (!existing.rows[0]) {
      await query(
        `INSERT INTO calendar_feeds (id, villa_id, source, ical_url)
         VALUES ($1,$2,$3,$4)`,
        [newId(), seed.villa_id, seed.source, seed.ical_url]
      );
    } else if (!existing.rows[0].ical_url && seed.ical_url) {
      await query(`UPDATE calendar_feeds SET ical_url = $1 WHERE id = $2`, [
        seed.ical_url,
        existing.rows[0].id,
      ]);
    }
  }
}

export async function listCalendarFeeds(): Promise<CalendarFeed[]> {
  await ensureCalendarFeedSchema();
  const { rows } = await query<CalendarFeed>(
    `SELECT id, villa_id, source, ical_url, last_synced_at, last_sync_status, last_imported
     FROM calendar_feeds
     WHERE source IN ('airbnb', 'makemytrip')
     ORDER BY source ASC, villa_id ASC`
  );
  return rows;
}

export async function saveCalendarFeeds(
  feeds: Array<{ villa_id: string; source: CalendarSource; ical_url: string }>
) {
  await ensureCalendarFeedSchema();
  for (const feed of feeds) {
    const existing = await query<{ id: string }>(
      `SELECT id FROM calendar_feeds WHERE villa_id = $1 AND source = $2 LIMIT 1`,
      [feed.villa_id, feed.source]
    );
    if (existing.rows[0]) {
      await query(`UPDATE calendar_feeds SET ical_url = $1 WHERE id = $2`, [
        feed.ical_url.trim(),
        existing.rows[0].id,
      ]);
    } else {
      await query(
        `INSERT INTO calendar_feeds (id, villa_id, source, ical_url) VALUES ($1,$2,$3,$4)`,
        [newId(), feed.villa_id, feed.source, feed.ical_url.trim()]
      );
    }
  }
  return listCalendarFeeds();
}

function unescapeIcalText(value: string) {
  return value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

export async function fetchICalFeed(
  icalUrl: string
): Promise<Array<{ start: string; end: string; summary: string; description: string }>> {
  const response = await fetch(icalUrl, {
    headers: { 'User-Agent': 'ThePineLoft/1.0' },
    cache: 'no-store',
    // A slow platform must not hold up the calendar for everyone else.
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    // Platforms explain the problem in the body (e.g. MakeMyTrip: "No such room calendar exists").
    let detail = '';
    try {
      const body = await response.text();
      try {
        const json = JSON.parse(body);
        detail = json?.error?.displayMessage || json?.error?.errorMessage || json?.message || '';
      } catch {
        detail = body.slice(0, 120);
      }
    } catch {
      /* ignore */
    }
    throw new Error(`Failed to fetch iCal (${response.status})${detail ? `: ${detail}` : ''}`);
  }

  const icalText = await response.text();
  if (!icalText.includes('BEGIN:VCALENDAR')) throw new Error('Invalid iCal format');

  const unfolded = icalText.replace(/\r?\n[ \t]/g, '');
  const events: Array<{ start: string; end: string; summary: string; description: string }> = [];
  const eventBlocks = unfolded.split('BEGIN:VEVENT');

  for (let i = 1; i < eventBlocks.length; i++) {
    const block = eventBlocks[i];
    const dtstart = block.match(/DTSTART[^:]*:(\d{8})/)?.[1];
    const dtend = block.match(/DTEND[^:]*:(\d{8})/)?.[1];
    const summary = unescapeIcalText(block.match(/^SUMMARY[^:\r\n]*:(.+)$/m)?.[1] || '') || 'Reserved';
    // Guest details (reservation link, phone digits, guest name...) when the platform publishes them.
    const description = unescapeIcalText(block.match(/^DESCRIPTION[^:\r\n]*:(.*)$/m)?.[1] || '');
    if (dtstart && dtend) {
      events.push({
        start: `${dtstart.slice(0, 4)}-${dtstart.slice(4, 6)}-${dtstart.slice(6, 8)}`,
        end: `${dtend.slice(0, 4)}-${dtend.slice(4, 6)}-${dtend.slice(6, 8)}`,
        summary,
        description,
      });
    }
  }
  return events;
}

export async function syncFeed(feed: CalendarFeed) {
  if (!feed.ical_url?.trim()) {
    return { feedId: feed.id, source: feed.source, villa_id: feed.villa_id, skipped: true, imported: 0 };
  }

  try {
    const events = await fetchICalFeed(feed.ical_url.trim());
    let imported = 0;
    const label = feed.source === 'airbnb' ? 'Airbnb' : 'MakeMyTrip';
    for (const event of events) {
      const result = await upsertExternalBooking({
        villa_id: feed.villa_id,
        check_in: event.start,
        check_out: event.end,
        guest_name: `${label}: ${event.summary}`,
        source: label,
        details: event.description,
      });
      if (result.inserted) imported += 1;
    }

    // Dates the platform no longer lists (cancelled there) become available again here.
    const released = await releaseMissingExternalBookings({
      villa_id: feed.villa_id,
      source: label,
      keep: events.map((e) => ({ check_in: e.start, check_out: e.end })),
    });

    await query(
      `UPDATE calendar_feeds
       SET last_synced_at = $1, last_sync_status = $2, last_imported = $3
       WHERE id = $4`,
      [new Date().toISOString(), `ok:${events.length} events`, imported, feed.id]
    );

    return {
      feedId: feed.id,
      source: feed.source,
      villa_id: feed.villa_id,
      parsed: events.length,
      imported,
      released,
      success: true,
    };
  } catch (error: any) {
    await query(
      `UPDATE calendar_feeds
       SET last_synced_at = $1, last_sync_status = $2
       WHERE id = $3`,
      [new Date().toISOString(), `error:${error.message}`, feed.id]
    );
    return {
      feedId: feed.id,
      source: feed.source,
      villa_id: feed.villa_id,
      success: false,
      error: error.message,
      imported: 0,
    };
  }
}

export async function syncAllFeeds() {
  const feeds = await listCalendarFeeds();
  const results = await Promise.all(feeds.map((feed) => syncFeed(feed)));
  lastAutoSyncAt = Date.now();
  await markSyncClaim().catch(() => undefined);
  return {
    success: true,
    message: 'Calendar feeds synced',
    syncedAt: new Date().toISOString(),
    results,
  };
}

const CLAIM_KEY = 'calendar_sync_claim';

async function markSyncClaim() {
  await ensureSettingsSchema();
  await query(
    `INSERT INTO site_settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [CLAIM_KEY, new Date().toISOString()]
  );
}

/**
 * Atomically claim the right to sync. Serverless instances share the claim through the database,
 * so a burst of visitors triggers one sync per cooldown instead of one per instance.
 */
async function claimSync(maxAgeMs: number): Promise<boolean> {
  await ensureSettingsSchema();
  await query(
    `INSERT INTO site_settings (key, value) VALUES ($1, '1970-01-01T00:00:00.000Z') ON CONFLICT (key) DO NOTHING`,
    [CLAIM_KEY]
  );
  const now = Date.now();
  const result = await query(
    `UPDATE site_settings SET value = $1 WHERE key = $2 AND value <= $3`,
    [new Date(now).toISOString(), CLAIM_KEY, new Date(now - maxAgeMs).toISOString()]
  );
  return (result.rowCount ?? 0) > 0;
}

/** Throttled sync used by availability/calendar endpoints. */
export async function maybeAutoSync(force = false, maxAgeMs = SYNC_COOLDOWN_MS) {
  if (syncInFlight) return syncInFlight;
  if (!force) {
    if (Date.now() - lastAutoSyncAt < maxAgeMs) {
      return { skipped: true, reason: 'cooldown' as const };
    }
    if (!(await claimSync(maxAgeMs))) {
      lastAutoSyncAt = Date.now();
      return { skipped: true, reason: 'cooldown' as const };
    }
  }
  if (syncInFlight) return syncInFlight;
  syncInFlight = syncAllFeeds()
    .catch((error) => {
      console.error('Auto sync failed', error);
      return { success: false, error: error.message };
    })
    .finally(() => {
      syncInFlight = null;
    });
  return syncInFlight;
}

/**
 * Refresh from Airbnb / MakeMyTrip if the last sync is older than a minute, and wait for it
 * (up to `timeoutMs`) so the caller reads fresh data. Returns the still-running work so the
 * route can keep it alive with `after()` when the wait times out.
 */
export async function syncWithin(timeoutMs: number, maxAgeMs = SYNC_COOLDOWN_MS): Promise<unknown> {
  const work = maybeAutoSync(false, maxAgeMs).catch((error) => {
    console.error('Auto sync failed', error);
  });
  await Promise.race([work, new Promise((resolve) => setTimeout(resolve, timeoutMs))]);
  return work;
}
