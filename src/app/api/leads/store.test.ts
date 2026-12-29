import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { authorized, record, withDesk, throttle } from './store.ts';

test('private desk requires a key, preserves decisions and limits across connections', t => {
  const dir = mkdtempSync(join(tmpdir(), 'studio-')), old = process.env;
  t.after(() => { process.env = old; rmSync(dir,{ recursive:true }); });
  process.env = { ...old, STUDIO_DB: join(dir,'desk.db'), STUDIO_DESK_KEY:'k'.repeat(32) };
  const path = process.env.STUDIO_DB;
  process.env.STUDIO_DB = join(process.cwd(), 'public', 'desk.db');
  assert(!authorized('Bearer ' + 'k'.repeat(32)));
  process.env.STUDIO_DB = path;
  assert(!authorized(null)); assert(!authorized('Bearer ' + 'z'.repeat(32)));
  assert(authorized('Bearer ' + 'k'.repeat(32)));
  for (let i=0;i<5;i++) assert.equal(withDesk(db => throttle(db,'test@example.org')),i===4);
  record('1234567890','Queued');
  withDesk(db => db.exec("UPDATE leads SET stage='Replied'"));
  record('1234567890','Unconfirmed');
  const row = withDesk(db => db.prepare('SELECT * FROM leads').get());
  assert.ok(row);
  assert.equal(row.stage,'Replied'); assert.equal(row.delivery,'Queued');
});
