import assert from 'node:assert/strict';
import test from 'node:test';
import { isNativeAppleHealth, validateAppleHealthReadings, setAppleHealthEnabled, isAppleHealthEnabled, APPLE_HEALTH_OPT_IN } from './appleHealth';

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

const preferences = () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
  return { storage, data };
};

test('legacy device opt-in cannot expose readings for any profile', () => {
  const { storage } = preferences();
  storage.setItem(APPLE_HEALTH_OPT_IN, '1');
  assert.equal(isAppleHealthEnabled('claire', storage), false);
  assert.equal(isAppleHealthEnabled('maya', storage), false);
});

test('only the explicitly bound profile can see readings or change the linkage', () => {
  const { storage, data } = preferences();
  assert.equal(setAppleHealthEnabled(true, 'all', storage), false);
  assert.equal(setAppleHealthEnabled(true, 'claire', storage), true);
  assert.equal(isAppleHealthEnabled('claire', storage), true);
  assert.equal(isAppleHealthEnabled('maya', storage), false);
  assert.equal(setAppleHealthEnabled(true, 'maya', storage), false);
  assert.equal(setAppleHealthEnabled(false, 'maya', storage), false);
  assert.deepEqual([...data.values()], ['claire']); // No readings are persisted.
  assert.equal(setAppleHealthEnabled(false, 'claire', storage), true);
  assert.equal(isAppleHealthEnabled('claire', storage), false);
  assert.equal(data.size, 0);
});
