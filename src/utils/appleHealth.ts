import { Capacitor, registerPlugin } from '@capacitor/core';

export const APPLE_HEALTH_KEYS = ['steps', 'heart_rate', 'weight', 'blood_pressure', 'blood_glucose', 'temperature'] as const;
export type AppleHealthKey = typeof APPLE_HEALTH_KEYS[number];
export type Reading = { value: number; secondary?: number; date: string };
export type Readings = Partial<Record<AppleHealthKey, Reading>>;
export const APPLE_HEALTH_OPT_IN = 'famivelle:apple-health:enabled';

interface AppleHealthBridge {
  availability(): Promise<{ available: boolean }>;
  askToRead(): Promise<void>;
  snapshot(): Promise<{ readings: Readings }>;
}

export const appleHealth = registerPlugin<AppleHealthBridge>('FamivelleHealth');
export const isNativeAppleHealth = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
export const isAppleHealthEnabled = () => localStorage.getItem(APPLE_HEALTH_OPT_IN) === '1';
export const setAppleHealthEnabled = (enabled: boolean) => {
  if (enabled) localStorage.setItem(APPLE_HEALTH_OPT_IN, '1');
  else localStorage.removeItem(APPLE_HEALTH_OPT_IN);
};

// Render only valid values from the native bridge; missing readings never become zero.
export function validateAppleHealthReadings(readings: Readings): Readings {
  return Object.fromEntries(APPLE_HEALTH_KEYS.flatMap(key => {
    const item = readings?.[key];
    if (!item || !Number.isFinite(item.value) || !Number.isFinite(Date.parse(item.date)) ||
      (key === 'blood_pressure' && !Number.isFinite(item.secondary))) return [];
    return [[key, item]];
  }));
}
