import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createServerClockAnchor, serverNowFromAnchor } from '../src/index.ts';

const START = '2026-01-01T20:00:00.000Z';
const wall0 = Date.parse(START);

test('compensates half the round trip', () => {
  const anchor = createServerClockAnchor(START, 1_000, 1_100, wall0);
  assert.equal(anchor?.roundTripMs, 100);
  assert.equal(serverNowFromAnchor(anchor!, 1_350, wall0 + 250), wall0 + 300);
});

test('catches up after the phone has been asleep', () => {
  const anchor = createServerClockAnchor(START, 1_000, 1_040, wall0);
  assert.equal(serverNowFromAnchor(anchor!, 1_090, wall0 + 25_000), wall0 + 25_020);
});

test('ignores small wall clock corrections', () => {
  const anchor = createServerClockAnchor(START, 1_000, 1_000, wall0);
  assert.equal(serverNowFromAnchor(anchor!, 2_000, wall0 + 2_500), wall0 + 1_000);
});

test('never runs backwards past the anchor', () => {
  const anchor = createServerClockAnchor(START, 1_000, 1_000, wall0);
  assert.equal(serverNowFromAnchor(anchor!, 500, wall0 - 5_000), wall0);
});

test('rejects samples it cannot use', () => {
  assert.equal(createServerClockAnchor('not-a-date', 1, 2), null);
  assert.equal(createServerClockAnchor(START, Number.NaN, 2), null);
});
