import { useEffect, useState } from 'react';

/** An ISO calendar date in the device's local timezone, never the UTC date of an instant. */
export function getLocalDateIso(now: Date = new Date(Date.now())): string {
  if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid local date');
  return [
    String(now.getFullYear()).padStart(4, '0'),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

/** Interpret a date-only value at local noon so ordinary DST transitions do not alter its date. */
export function parseLocalDateIso(dateIso: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return new Date(NaN);
  const [year, month, day] = dateIso.split('-').map(Number);
  const value = new Date(0);
  value.setHours(12, 0, 0, 0);
  value.setFullYear(year, month - 1, day);
  if (value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day) {
    return new Date(NaN);
  }
  return value;
}

export function addLocalDaysIso(dateIso: string, offset: number): string {
  const date = parseLocalDateIso(dateIso);
  if (!Number.isFinite(date.getTime()) || !Number.isInteger(offset)) {
    throw new RangeError('Invalid local date or day offset');
  }
  date.setDate(date.getDate() + offset);
  return getLocalDateIso(date);
}

/** The civil-date grid uses Gregorian arithmetic; use the same calendar for every localized label. */
export function formatGregorianCalendarDate(date: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  return date.toLocaleDateString(locale, { ...options, calendar: 'gregory' });
}

export function formatLocalWeekdayShort(locale: string, weekday: number): string {
  // UTC anchor is for weekday names only; weekday 0 is Sunday in medication schedules.
  const anchor = new Date(Date.UTC(2024, 0, 7 + weekday));
  return anchor.toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' });
}

export const MAX_LOCAL_DAY_CHECK_DELAY_MS = 30_000;

/**
 * Refresh exactly at the next local midnight, but also detect a manually changed clock or
 * timezone while the app stays visible. Calendar-day arithmetic handles 23/25-hour days.
 */
export function getLocalDayCheckDelay(now: Date = new Date(Date.now())): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(1, Math.min(MAX_LOCAL_DAY_CHECK_DELAY_MS, next.getTime() - now.getTime()));
}

/** Read local day reactively, including pages restored after being suspended or put in bfcache. */
export function useLocalDateIso(): string {
  const [dateIso, setDateIso] = useState(() => getLocalDateIso());
  useEffect(() => {
    let currentTimer: number | undefined;
    const refresh = () => {
      const now = new Date(Date.now());
      setDateIso(getLocalDateIso(now));
      if (currentTimer !== undefined) window.clearTimeout(currentTimer);
      currentTimer = window.setTimeout(refresh, getLocalDayCheckDelay(now));
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      if (currentTimer !== undefined) window.clearTimeout(currentTimer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return dateIso;
}
