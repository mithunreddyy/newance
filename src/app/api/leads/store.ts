import { DatabaseSync } from 'node:sqlite';
import { isAbsolute, relative, sep } from 'node:path';
import { createHmac, timingSafeEqual } from 'node:crypto';

export function enabled() {
  const path = process.env.STUDIO_DB;
  return !!path && isAbsolute(path) && relative(process.cwd(), path).startsWith(".." + sep) && (process.env.STUDIO_DESK_KEY?.length ?? 0) >= 32;
}

export function authorized(header: string | null) {
  if (!enabled() || !header) return false;
  const actual = Buffer.from(header), expected = Buffer.from('Bearer ' + process.env.STUDIO_DESK_KEY);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function withDesk<T>(work: (db: DatabaseSync) => T) {
  if (!enabled()) throw Error('Desk unavailable');
  const db = new DatabaseSync(process.env.STUDIO_DB!);
  try {
    db.exec(`PRAGMA busy_timeout = 2000;
      CREATE TABLE IF NOT EXISTS leads(ref TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP,
        delivery TEXT, stage TEXT DEFAULT 'New', followup TEXT DEFAULT '');
      CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, window INTEGER, count INTEGER);`);
    return work(db);
  } finally { db.close(); }
}

export function throttle(db: DatabaseSync, value: string) {
  const id = createHmac('sha256', process.env.STUDIO_DESK_KEY!).update(value).digest('hex');
  const window = Math.floor(Date.now() / 600000);
  db.prepare('DELETE FROM attempts WHERE window < ?').run(window);
  const row = db.prepare('INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').get(id,window);
  return Number(row?.count) > 4;
}

export function record(ref: string, delivery: string) {
  withDesk(db => db.prepare(`INSERT INTO leads(ref,delivery) VALUES(?,?)
    ON CONFLICT(ref) DO UPDATE SET delivery=excluded.delivery WHERE excluded.delivery != 'Unconfirmed'`).run(ref,delivery));
}
