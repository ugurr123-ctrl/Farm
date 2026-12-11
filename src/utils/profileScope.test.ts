import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FAMILY_MEMBERS, INITIAL_VITAL_RECORDS } from '../data/sampleData';
import { forProfile, profileTarget, visibleMeasurements } from './profileScope';

const family = INITIAL_FAMILY_MEMBERS.map(m => ({ ...m, sharesVitals: m.id === 'eleanor' }));
test('adding from family overview requires a named recipient, never the first person', () => {
  const add = { type: 'add-medication', defaultMemberId: 'all' } as const;
  assert.equal(profileTarget(add, 'all', family), null);
  assert.equal(profileTarget(add, 'david', family), 'david');
  assert.deepEqual(forProfile(add, 'david'), { type: 'add-medication', defaultMemberId: 'david' });
});
test('an appointment retains its date and resolves only existing profiles', () => {
  const add = { type: 'add-appointment', defaultDate: '2026-12-12', defaultMemberId: 'missing' } as const;
  const one = family.filter(m => m.id === 'maya');
  assert.equal(profileTarget(add, 'missing', one), 'maya');
  assert.deepEqual(forProfile(add, 'maya'), { ...add, defaultMemberId: 'maya' });
});
test('the family summary omits unshared values; owner scope and revocation are separate', () => {
  const privateOwner = family.find(m => m.id === 'maya')!;
  assert.ok(INITIAL_VITAL_RECORDS.some(v => v.memberId === privateOwner.id));
  assert.ok(visibleMeasurements(INITIAL_VITAL_RECORDS, family).every(v => v.memberId === 'eleanor'));
  assert.ok(visibleMeasurements(INITIAL_VITAL_RECORDS, family, privateOwner.id).some(v => v.memberId === privateOwner.id));
  const revoked = family.map(m => ({ ...m, sharesVitals: false }));
  assert.equal(visibleMeasurements(INITIAL_VITAL_RECORDS, revoked).length, 0);
});
