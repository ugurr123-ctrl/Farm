import {
  AppLanguage,
  Medication,
  MedicationRecord,
  ScheduledDoseSlot,
  TimeOfDay,
} from '../types/famivelle';
import { getStrings } from './i18n';
import { getExtendedStrings } from './i18nExtended';

import { addLocalDaysIso, formatLocalWeekdayShort, getLocalDateIso, parseLocalDateIso } from './localDate';
export { addLocalDaysIso, formatLocalWeekdayShort, getLocalDateIso, parseLocalDateIso, useLocalDateIso } from './localDate';

export const DAY_SHORT_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatTime24To12(time24: string): string {
  if (time24 === 'PRN') return 'As needed';
  const [rawH, rawM] = time24.split(':').map(Number);
  if (Number.isNaN(rawH) || Number.isNaN(rawM)) return time24;
  const period = rawH >= 12 ? 'PM' : 'AM';
  const hour12 = rawH % 12 === 0 ? 12 : rawH % 12;
  return `${String(hour12).padStart(2, '0')}:${String(rawM).padStart(2, '0')} ${period}`;
}

export function getTimeOfDay(time24: string): TimeOfDay {
  const [rawH] = time24.split(':').map(Number);
  if (Number.isNaN(rawH) || rawH < 12) return 'morning';
  if (rawH < 17) return 'afternoon';
  return 'evening';
}

export function getDayOfWeekFromIso(dateIso: string): number {
  return parseLocalDateIso(dateIso).getDay();
}

export function isMedicationScheduledOnDate(
  med: Medication,
  dateIso: string
): boolean {
  if (med.scheduleType === 'as_needed') return false;
  if (med.scheduleType === 'daily') return true;
  const dow = getDayOfWeekFromIso(dateIso);
  return med.daysOfWeek.includes(dow);
}

export function formatScheduleSummary(
  med: Medication,
  language: AppLanguage = 'en'
): string {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  if (med.scheduleType === 'as_needed') {
    return ext.asNeeded;
  }
  const timesText = med.times.map(formatTime24To12).join(', ');
  if (med.scheduleType === 'daily') {
    return `${ext.daily} · ${timesText}`;
  }
  const daysText = [...med.daysOfWeek]
    .sort((a, b) => a - b)
    .map((d) => formatLocalWeekdayShort(strings.locale, d))
    .join(', ');
  return `${daysText || ext.customDays} · ${timesText}`;
}

export function estimateDaysRemaining(med: Medication): number | null {
  if (med.scheduleType === 'as_needed' || med.times.length === 0) {
    return null;
  }
  const daysPerWeek =
    med.scheduleType === 'daily' ? 7 : Math.max(1, med.daysOfWeek.length);
  const avgDailyUnits = (med.times.length * med.dosePerIntake * daysPerWeek) / 7;
  if (avgDailyUnits <= 0) return null;
  return Math.floor(med.remainingUnits / avgDailyUnits);
}

export function isLowStock(med: Medication): boolean {
  return med.remainingUnits <= med.lowStockThreshold;
}

export function buildDailyDoseSlots(
  medications: Medication[],
  history: MedicationRecord[],
  dateIso: string = getLocalDateIso()
): ScheduledDoseSlot[] {
  const slots: ScheduledDoseSlot[] = [];

  for (const med of medications) {
    if (!isMedicationScheduledOnDate(med, dateIso)) continue;
    const sortedTimes = [...med.times].sort();
    for (const time24 of sortedTimes) {
      const slotKey = `${med.id}__${dateIso}__${time24}`;
      // Find the most recent active record for this med + date + scheduledTime
      const matchingRecord = history.find(
        (rec) =>
          rec.medId === med.id &&
          rec.date === dateIso &&
          rec.scheduledTime === time24
      );
      slots.push({
        slotKey,
        medication: med,
        date: dateIso,
        scheduledTime24: time24,
        scheduledTimeLabel: formatTime24To12(time24),
        timeOfDay: getTimeOfDay(time24),
        status: matchingRecord ? matchingRecord.status : 'pending',
        record: matchingRecord,
      });
    }
  }

  return slots.sort((a, b) => a.scheduledTime24.localeCompare(b.scheduledTime24));
}

export function formatNowTimeLabel(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function computeSnoozeUntilLabel(
  baseTime24: string | undefined,
  minutesToAdd: number
): string {
  const base = new Date();
  if (baseTime24 && baseTime24 !== 'PRN') {
    const [h, m] = baseTime24.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      const scheduled = new Date();
      scheduled.setHours(h, m, 0, 0);
      // Use whichever is later so snoozing feels natural
      const anchor = scheduled.getTime() > base.getTime() ? scheduled : base;
      const target = new Date(anchor.getTime() + minutesToAdd * 60_000);
      return target.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  }
  const target = new Date(base.getTime() + minutesToAdd * 60_000);
  return target.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatHistoryDateLabel(
  dateIso: string,
  language: AppLanguage = 'en',
  todayIso: string = getLocalDateIso()
): string {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const recordDate = parseLocalDateIso(dateIso);
  if (!Number.isFinite(recordDate.getTime())) return dateIso;
  if (Number.isFinite(parseLocalDateIso(todayIso).getTime())) {
    if (dateIso === todayIso) return ext.today;
    if (dateIso === addLocalDaysIso(todayIso, -1)) return ext.yesterday;
  }
  return recordDate.toLocaleDateString(strings.locale, {
    month: 'short',
    day: 'numeric',
  });
}
