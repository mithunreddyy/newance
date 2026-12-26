import assert from 'node:assert/strict';
import test from 'node:test';
import { checks } from './checks.ts';

for (const [slug, list] of Object.entries(checks)) for (const [name, passes] of list) test(`${slug}: ${name}`, () => assert.ok(passes()));
