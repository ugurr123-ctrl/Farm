import assert from 'node:assert/strict';
import test from 'node:test';
import type { Medication, MedicationRecord } from '../types/famivelle';
import { MAX_REMINDERS, planDoseReminders } from './doseReminderPlan';
import { getLocalDateIso } from './localDate';

const now = new Date(2026, 11, 10, 7, 0); // local Thursday
const day = getLocalDateIso(now);
const at = (h: number, m = 0) => new Date(2026, 11, 10, h, m).getTime();
const med: Medication = { id: 'med', memberId: 'person', name: 'Sample', dosage: '', form: 'Tablet', scheduleType: 'daily', times: ['08:00'], daysOfWeek: [], dosePerIntake: 1, instructions: '', remainingUnits: 10, totalUnits: 10, lowStockThreshold: 2, unitLabel: 'tablet', refillDate: '', prescribedBy: '' };
const rec = { medId: 'med', date: day, scheduledTime: '08:00', recordedAtIso: now.toISOString() } as MedicationRecord;

test('same-time daily and custom doses use one notification and as-needed never schedules', () => {
  const other = { ...med, id: 'other', scheduleType: 'custom_days' as const, daysOfWeek: [4], times: ['08:00', '10:00'] };
  const prn = { ...med, id: 'prn', scheduleType: 'as_needed' as const, times: ['09:00'] };
  assert.deepEqual(planDoseReminders([med, other, prn], [], now).filter(x => x < at(23,59)), [at(8), at(10)]);
});
test('dose marked taken or skipped suppresses that occurrence, not the following day', () => {
  for (const status of ['taken', 'skipped'] as const) {
    const reminders = planDoseReminders([med], [{ ...rec, status }], now);
    assert.equal(reminders[0], new Date(2026,11,11,8).getTime());
  }
});
test('snooze displaces the original dose time, disappears after a newer record or removal', () => {
  const snooze = { ...rec, status: 'snoozed' as const, snoozedUntilIso: new Date(at(8, 15)).toISOString() };
  const done = { ...rec, status: 'taken' as const, recordedAtIso: new Date(now.getTime() + 30_000).toISOString() };
  assert.equal(planDoseReminders([med], [snooze], now)[0], at(8, 15));
  assert.equal(planDoseReminders([med], [snooze, done], now)[0], new Date(2026,11,11,8).getTime());
  assert.deepEqual(planDoseReminders([], [snooze], now), []);
});
test('bounded queue excludes past and malformed slots', () => {
  const times = [...Array(24).keys()].map(h => String(h).padStart(2, '0') + ':00').concat(['25:00', '13:90']);
  const reminders = planDoseReminders([{ ...med, times }], [], now);
  assert.equal(reminders.length, MAX_REMINDERS);
  assert.equal(reminders[0], at(8));
  assert.ok(reminders.every(x => x > now.getTime()));
});
