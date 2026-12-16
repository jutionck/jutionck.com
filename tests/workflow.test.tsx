import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { nextSlot } from '../scripts/content/quota';
import { topics } from '../scripts/content/topics';

test('workflow choices track the editorial catalogue', () => {
  const file = readFileSync('.github/workflows/content-brief.yml', 'utf8');
  assert.deepEqual([...file.matchAll(/^          - ([a-z-]+)$/gm)].map(m => m[1]), topics.map(t => t.id));
});

test('Actions accounts for existing reservations and resets at month boundaries', () => {
  assert.throws(() => nextSlot('2026-12-16', []), /Daily/);
  const slots = Array.from({ length: 22 }, (_, i) => 'claude-slot-2026-12-17-' + i);
  assert.throws(() => nextSlot('2026-12-18', slots), /Monthly/);
  assert.equal(nextSlot('2027-01-01', slots), 'claude-slot-2027-01-01-1');
  assert.throws(() => nextSlot('2027-04-01', []), /closed/);
});

test('three attempts block a fourth even when reports are also present', () => {
  const names = ['content-brief-123-1'];
  for (let i = 1; i <= 3; i++) {
    const slot = nextSlot('2027-01-05', names);
    assert.equal(slot, 'claude-slot-2027-01-05-' + i);
    names.push(slot);
  }
  assert.throws(() => nextSlot('2027-01-05', names), /Daily/);
});
