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
const APPLE_HEALTH_PROFILE = 'famivelle:apple-health:profile:v2';
type PreferenceStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

// A legacy device-only opt-in cannot select an owner profile.
export function getAppleHealthProfile(storage: PreferenceStore = localStorage): string | null {
  try { return storage.getItem(APPLE_HEALTH_PROFILE) || null; } catch { return null; }
}
export const isAppleHealthEnabled = (profileId: string, storage: PreferenceStore = localStorage) =>
  !!profileId && profileId !== 'all' && getAppleHealthProfile(storage) === profileId;
export function setAppleHealthEnabled(enabled: boolean, profileId?: string, storage: PreferenceStore = localStorage): boolean {
  try {
    if (enabled) {
      if (!profileId || profileId === 'all') return false;
      const owner = getAppleHealthProfile(storage);
      if (owner && owner !== profileId) return false;
      storage.setItem(APPLE_HEALTH_PROFILE, profileId);
      return true;
    }
    const owner = getAppleHealthProfile(storage);
    if (profileId && owner !== profileId) return false;
    storage.removeItem(APPLE_HEALTH_PROFILE);
    storage.removeItem(APPLE_HEALTH_OPT_IN);
    return true;
  } catch { return false; }
}

// Render only valid values from the native bridge; missing readings never become zero.
export function validateAppleHealthReadings(readings: Readings): Readings {
  return Object.fromEntries(APPLE_HEALTH_KEYS.flatMap(key => {
    const item = readings?.[key];
    if (!item || !Number.isFinite(item.value) || !Number.isFinite(Date.parse(item.date)) ||
      (key === 'blood_pressure' && !Number.isFinite(item.secondary))) return [];
    return [[key, item]];
  }));
}
