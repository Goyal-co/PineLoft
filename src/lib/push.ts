import * as webpush from 'web-push';
import { query } from '@/lib/db';
import { ensureSchema, newId } from '@/lib/bookings';

export type PushSubscriptionJSON = {
  endpoint: string;
  keys?: { p256dh?: string; auth?: string };
};

function configureWebPush() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || 'mailto:thepineloftblr@gmail.com';
  if (!publicKey || !privateKey) return false;
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function ensurePushSchema() {
  await ensureSchema();
  await query(`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id text PRIMARY KEY,
      endpoint text NOT NULL UNIQUE,
      p256dh text,
      auth text,
      created_at text NOT NULL DEFAULT (to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
    )
  `);
}

export async function savePushSubscription(sub: PushSubscriptionJSON) {
  await ensurePushSchema();
  if (!sub.endpoint) throw new Error('Missing endpoint');
  const existing = await query<{ id: string }>(
    `SELECT id FROM push_subscriptions WHERE endpoint = $1 LIMIT 1`,
    [sub.endpoint]
  );
  if (existing.rows[0]) {
    await query(
      `UPDATE push_subscriptions SET p256dh = $1, auth = $2 WHERE endpoint = $3`,
      [sub.keys?.p256dh || null, sub.keys?.auth || null, sub.endpoint]
    );
    return existing.rows[0].id;
  }
  const id = newId();
  await query(
    `INSERT INTO push_subscriptions (id, endpoint, p256dh, auth, created_at)
     VALUES ($1,$2,$3,$4,to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))`,
    [id, sub.endpoint, sub.keys?.p256dh || null, sub.keys?.auth || null]
  );
  return id;
}

export async function notifyAdmins(payload: {
  title: string;
  body: string;
  url?: string;
}) {
  if (!configureWebPush()) {
    console.warn('[push] VAPID keys missing — skip push notify');
    return { sent: 0 };
  }

  await ensurePushSchema();
  const { rows } = await query<{
    id: string;
    endpoint: string;
    p256dh: string | null;
    auth: string | null;
  }>(`SELECT id, endpoint, p256dh, auth FROM push_subscriptions`);

  let sent = 0;
  for (const row of rows) {
    if (!row.p256dh || !row.auth) continue;
    try {
      await webpush.sendNotification(
        {
          endpoint: row.endpoint,
          keys: { p256dh: row.p256dh, auth: row.auth },
        },
        JSON.stringify({
          title: payload.title,
          body: payload.body,
          url: payload.url || '/admin',
        })
      );
      sent += 1;
    } catch (error: any) {
      const status = error?.statusCode;
      if (status === 404 || status === 410) {
        await query(`DELETE FROM push_subscriptions WHERE id = $1`, [row.id]);
      } else {
        console.error('[push] send failed', error?.message || error);
      }
    }
  }
  return { sent };
}
