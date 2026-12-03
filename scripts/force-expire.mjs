import { createClient } from '@libsql/client';
import path from 'path';

const id = process.argv[2];
if (!id) {
  console.error('Usage: node scripts/force-expire.mjs <booking-id>');
  process.exit(1);
}

const db = createClient({
  url: `file:${path.join(process.cwd(), 'data', 'pineloft.db').replace(/\\/g, '/')}`,
});

await db.execute({
  sql: `UPDATE bookings SET hold_expires_at = ? WHERE id = ?`,
  args: ['2020-01-01T00:00:00.000Z', id],
});
console.log('expired', id);
