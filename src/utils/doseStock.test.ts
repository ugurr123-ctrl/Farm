import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateDoseStock } from './doseStock';

test('one tablet in stock, three-tablet dose, then undo restores only one', () => {
  const taken = updateDoseStock(1, 30, 0, 3);
  assert.deepEqual(taken, { remaining: 0, deducted: 1 });
  assert.deepEqual(updateDoseStock(taken.remaining, 30, taken.deducted, 0), { remaining: 1, deducted: 0 });
});

test('logging from zero stock does not mint stock on undo', () => {
  assert.deepEqual(updateDoseStock(0, 30, 0, 3), { remaining: 0, deducted: 0 });
});

test('replacing a dose uses actual prior deduction and never overfills a refilled stock', () => {
  assert.deepEqual(updateDoseStock(0, 30, 1, 3), { remaining: 0, deducted: 1 });
  assert.deepEqual(updateDoseStock(30, 30, 1, 0), { remaining: 30, deducted: 0 });
  assert.deepEqual(updateDoseStock(4, 30, 2, 0), { remaining: 6, deducted: 0 });
});
