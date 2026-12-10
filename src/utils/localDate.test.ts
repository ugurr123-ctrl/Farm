import assert from 'node:assert/strict';
import test from 'node:test';
import type { Medication, MedicationRecord } from '../types/famivelle';
import {
  addLocalDaysIso, formatLocalWeekdayShort, getLocalDateIso, getLocalDayCheckDelay, parseLocalDateIso,
  MAX_LOCAL_DAY_CHECK_DELAY_MS,
} from './localDate';
import { buildDailyDoseSlots, formatHistoryDateLabel, getDayOfWeekFromIso } from './medicationHelpers';

const med: Medication = {
  id: 'demo-med', memberId: 'demo-member', name: 'Test Medication', dosage: 'Test dose',
  form: 'Tablet', scheduleType: 'daily', daysOfWeek: [], times: ['08:00'], dosePerIntake: 1,
  instructions: '', remainingUnits: 10, totalUnits: 10, lowStockThreshold: 2,
  unitLabel: 'units', refillDate: '', prescribedBy: '',
};

test('date keys follow the device calendar and can differ from the UTC day', () => {
  const instant = new Date('2027-01-01T00:15:00.000Z');
  const [month, day, year] = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(instant).split('/');
  assert.equal(getLocalDateIso(instant), [year, month, day].join('-'));
  if (process.env.TZ === 'America/New_York' || process.env.TZ === 'Pacific/Honolulu')
    assert.equal(getLocalDateIso(instant), '2026-12-31');
  if (process.env.TZ === 'Europe/Istanbul')
    assert.equal(getLocalDateIso(new Date('2026-12-31T22:00:00.000Z')), '2027-01-01');
});

test('civil calendar day addition survives spring/fall transitions, leap day and year boundary', () => {
  assert.equal(addLocalDaysIso('2026-03-08', -1), '2026-03-07');
  assert.equal(addLocalDaysIso('2026-11-01', 1), '2026-11-02');
  assert.equal(addLocalDaysIso('2028-03-01', -1), '2028-02-29');
  assert.equal(addLocalDaysIso('2027-01-01', -1), '2026-12-31');
  assert.equal(getLocalDateIso(parseLocalDateIso('0099-01-05')), '0099-01-05');
  assert.ok(Number.isNaN(parseLocalDateIso('2027-02-29').getTime()));
  assert.ok(Number.isNaN(parseLocalDateIso('2027-01-01T00:00:00Z').getTime()));
});

test('refresh delay lands at device midnight and polls after clock changes', () => {
  const before = new Date(2026, 11, 31, 23, 59, 59, 950);
  assert.equal(getLocalDayCheckDelay(before), 50);
  assert.equal(getLocalDayCheckDelay(new Date(2027, 0, 1)), MAX_LOCAL_DAY_CHECK_DELAY_MS);
  assert.equal(getLocalDayCheckDelay(new Date(2026, 2, 8, 23, 59, 58)), 2000);
  assert.equal(getLocalDayCheckDelay(new Date(2026, 10, 1, 23, 59, 58)), 2000);
});

test('next-day dose slots do not reuse yesterday’s taken record or key', () => {
  const record: MedicationRecord = {
    id: 'demo-record', medId: med.id, medicationName: med.name, dosage: med.dosage,
    memberId: med.memberId, date: '2026-12-31', scheduledTime: '08:00',
    status: 'taken', recordedAtLabel: '8:00 AM', recordedAtIso: '2026-12-31T08:00:00Z',
    stockDeducted: 1,
  };
  const [old] = buildDailyDoseSlots([med], [record], '2026-12-31');
  const [next] = buildDailyDoseSlots([med], [record], '2027-01-01');
  assert.equal(old.status, 'taken');
  assert.equal(next.status, 'pending');
  assert.equal(next.slotKey, 'demo-med__2027-01-01__08:00');
  assert.equal(next.date, '2027-01-01');
  assert.equal(next.record, undefined);
  assert.notEqual(old.slotKey, next.slotKey);
});

test('default schedule day is evaluated at use time and custom weekdays use the local date', () => {
  const now = Date.now;
  try {
    const sunday = new Date(2027, 0, 3, 23, 59, 59);
    const monday = new Date(2027, 0, 4, 0, 0, 0);
    const onlySunday: Medication = { ...med, scheduleType: 'custom_days', daysOfWeek: [0] };
    Date.now = () => sunday.getTime();
    assert.equal(getDayOfWeekFromIso('2027-01-03'), 0);
    assert.equal(buildDailyDoseSlots([onlySunday], [])[0]?.date, '2027-01-03');
    Date.now = () => monday.getTime();
    assert.equal(buildDailyDoseSlots([onlySunday], []).length, 0);
    assert.equal(buildDailyDoseSlots([med], [])[0]?.date, '2027-01-04');
    assert.equal(formatLocalWeekdayShort('en-US', 0), 'Sun');
  } finally {
    Date.now = now;
  }
});

test('relative history labels use the supplied local day, not a fixed date', () => {
  assert.equal(formatHistoryDateLabel('2026-12-31', 'en', '2026-12-31'), 'Today');
  assert.equal(formatHistoryDateLabel('2026-12-31', 'en', '2027-01-01'), 'Yesterday');
  assert.match(formatHistoryDateLabel('2026-12-31', 'en', '2027-01-02'), /Dec 31/);
  assert.equal(formatHistoryDateLabel('invalid', 'en', '2027-01-02'), 'invalid');
});
