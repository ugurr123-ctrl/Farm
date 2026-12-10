import assert from 'node:assert/strict';
import test from 'node:test';
import { isNativeAppleHealth, validateAppleHealthReadings, setAppleHealthEnabled, isAppleHealthEnabled } from './appleHealth';

const date = '2026-12-10T09:41:00Z';

test('Apple Health is not offered in the web preview', () => {
  assert.equal(isNativeAppleHealth(), false);
});

test('missing readings are not manufactured; a real zero is preserved', () => {
  assert.deepEqual(validateAppleHealthReadings({}), {});
  const steps = { value: 0, date };
  assert.deepEqual(validateAppleHealthReadings({ steps }), { steps });
});

test('invalid numbers, dates and partial blood pressure are not displayed', () => {
  assert.deepEqual(validateAppleHealthReadings({
    steps: { value: Infinity, date },
    heart_rate: { value: 72, date: 'invalid' },
    blood_pressure: { value: 122, date },
  }), {});
});

test('valid paired blood pressure and dated heart rate are preserved', () => {
  const readings = { blood_pressure: { value: 122, secondary: 78, date }, heart_rate: { value: 72, date } };
  assert.deepEqual(validateAppleHealthReadings(readings), readings);
});

test('opt-in starts off, is reversible and persists only a preference', () => {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  } });
  try {
    assert.equal(isAppleHealthEnabled(), false);
    setAppleHealthEnabled(true);
    assert.equal(isAppleHealthEnabled(), true);
    assert.deepEqual([...data.values()], ['1']);
    setAppleHealthEnabled(false);
    assert.equal(isAppleHealthEnabled(), false);
    assert.equal(data.size, 0);
  } finally {
    Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
