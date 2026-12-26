import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectRun } from './logic.ts';

test('retry a timeout but stop immediately when a login expires', () => {
  assert.equal(inspectRun(['timeout', 'ready']).ready, true);
  assert.deepEqual(inspectRun(['expired', 'ready']), { attempts: ['expired'], ready: false });
  assert.deepEqual(inspectRun([]), { attempts: [], ready: false });
});
