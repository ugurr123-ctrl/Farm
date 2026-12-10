import type { Medication, MedicationRecord } from '../types/famivelle';
import { addLocalDaysIso, getLocalDateIso, parseLocalDateIso } from './localDate';

export const MAX_REMINDERS = 60;
export const REMINDER_DAYS = 14;
const clock = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;

export function planDoseReminders(meds: Medication[], history: MedicationRecord[], now: Date): number[] {
  const start = getLocalDateIso(now);
  const horizon = parseLocalDateIso(addLocalDaysIso(start, REMINDER_DAYS)).getTime();
  const schedule = new Map(meds.filter(med => med.scheduleType !== 'as_needed').map(med => [med.id, med]));
  const records = new Map<string, MedicationRecord>();
  for (const record of history) {
    const key = JSON.stringify([record.medId, record.date, record.scheduledTime]);
    const existing = records.get(key);
    if (!existing || Date.parse(record.recordedAtIso) > Date.parse(existing.recordedAtIso)) records.set(key, record);
  }
  const reminders = new Set<number>();
  const include = (at: number) => {
    if (Number.isFinite(at) && at > now.getTime() && at < horizon) reminders.add(at);
  };

  for (let day = 0; day < REMINDER_DAYS; day++) {
    const date = addLocalDaysIso(start, day);
    const weekday = parseLocalDateIso(date).getDay();
    for (const med of schedule.values()) {
      if (med.scheduleType === 'custom_days' && !med.daysOfWeek.includes(weekday)) continue;
      for (const time of med.times) {
        if (!clock.test(time) || records.has(JSON.stringify([med.id, date, time]))) continue;
        const [h, m] = time.split(':').map(Number);
        const delivery = parseLocalDateIso(date);
        delivery.setHours(h, m, 0, 0);
        // Do not silently move a configured time during a daylight-saving gap.
        if (delivery.getHours() === h && delivery.getMinutes() === m) include(delivery.getTime());
      }
    }
  }
  for (const rec of records.values()) {
    if (rec.status !== 'snoozed' || !rec.snoozedUntilIso) continue;
    const med = schedule.get(rec.medId);
    if (!med?.times.includes(rec.scheduledTime)) continue;
    if (med.scheduleType === 'custom_days' && !med.daysOfWeek.includes(parseLocalDateIso(rec.date).getDay())) continue;
    include(Date.parse(rec.snoozedUntilIso));
  }
  return [...reminders].sort((a, b) => a - b).slice(0, MAX_REMINDERS);
}
