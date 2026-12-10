import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getDefaultFamivelleState, getSampleFamivelleState } from './storage';
import { hasSampleHousehold, localIntro, sanitizePublicState } from './publicRelease';
import type { VitalRecord } from '../types/famivelle';

test('legacy fake sync readings are stripped without deleting manual vitals or profiles', () => {
  const original = getSampleFamivelleState();
  const manual: VitalRecord = {
    id: 'manual-1', memberId: original.members[0].id, type: 'heart_rate', value: 70,
    unit: 'bpm', date: '2026-12-10', timeLabel: '10:00', source: 'manual',
  };
  original.vitalRecords = [manual, { ...manual, id: 'vr-sync-2', source: 'apple_health' }, { ...manual, id: 'false-unmarked', source: 'health_connect' }];
  original.settings.healthSync = { ...original.settings.healthSync, connected: true, provider: 'apple_health' };
  const clean = sanitizePublicState(original);
  assert.deepEqual(clean.vitalRecords, [manual]);
  assert.equal(clean.settings.healthSync.connected, false);
  assert.equal(clean.settings.healthSync.provider, null);
  assert.equal(clean.familyCircle.invites.length, 0);
  assert.equal(clean.members.length, original.members.length);
  assert.ok(clean.members.every(member => member.connectionStatus === 'local'));
  assert.ok(hasSampleHousehold(clean));
  assert.equal(hasSampleHousehold(getDefaultFamivelleState()), false);
});

test('the eight onboarding locales retain three actual feature points', () => {
  for (const locale of ['tr','en','es','de','fr','it','pt','ar'] as const) {
    assert.equal(localIntro(locale).slide1Points.length, 3);
    assert.equal(localIntro(locale).slide2Points.length, 3);
  }
});
