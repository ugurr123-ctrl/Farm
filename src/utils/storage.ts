import {
  AppLanguage,
  AppSettings,
  FamilyMember,
  PersistedFamivelleState,
  SharedCareTask,
  TabKey,
} from '../types/famivelle';
import {
  createDefaultFamilyCircle,
  DEFAULT_APP_SETTINGS,
  DEFAULT_PERMISSIONS_BY_ROLE,
  INITIAL_ALLERGIES,
  INITIAL_APPOINTMENTS,
  INITIAL_CARE_NOTES,
  INITIAL_CARE_TASKS,
  INITIAL_FAMILY_ACTIVITY,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_HEALTH_HISTORY,
  INITIAL_MEDICAL_DOCUMENTS,
  INITIAL_MEDICATION_HISTORY,
  INITIAL_MEDICATIONS,
  INITIAL_REMINDERS,
  INITIAL_SYMPTOMS,
  INITIAL_VACCINATIONS,
  INITIAL_VITAL_RECORDS,
  INITIAL_WELLNESS_CHECKINS,
} from '../data/sampleData';

const STORAGE_KEY_V6 = 'famivelle_local_state_v6';
const STORAGE_KEY_UI_VIEW = 'famivelle_ui_view_v2';
const LEGACY_KEYS = [
  'famivelle_local_state_v5',
  'famivelle_local_state_v4',
  'famivelle_local_state_v3',
  'famivelle_local_state_v2',
];
const CURRENT_VERSION = 6;

export type HealthSubTabKey = 'vitals' | 'records' | 'documents' | 'medications';

export interface PersistedUiViewState {
  activeTab: TabKey;
  selectedMemberId: string;
  healthSubTab: HealthSubTabKey;
  profileGateOpen: boolean;
}

const VALID_TABS: TabKey[] = ['today', 'family', 'health', 'calendar'];
const VALID_HEALTH_SUBTABS: HealthSubTabKey[] = [
  'vitals',
  'records',
  'documents',
  'medications',
];

export function loadUiViewState(validMemberIds: string[]): PersistedUiViewState {
  const fallback: PersistedUiViewState = {
    activeTab: 'today',
    selectedMemberId: 'all',
    healthSubTab: 'vitals',
    profileGateOpen: true,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_UI_VIEW);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedUiViewState>;
    const activeTab =
      parsed.activeTab && VALID_TABS.includes(parsed.activeTab)
        ? parsed.activeTab
        : 'today';
    const selectedMemberId =
      parsed.selectedMemberId === 'all' ||
      (typeof parsed.selectedMemberId === 'string' &&
        validMemberIds.includes(parsed.selectedMemberId))
        ? parsed.selectedMemberId
        : 'all';
    const healthSubTab =
      parsed.healthSubTab && VALID_HEALTH_SUBTABS.includes(parsed.healthSubTab)
        ? parsed.healthSubTab
        : 'vitals';
    return {
      activeTab,
      selectedMemberId,
      healthSubTab,
      profileGateOpen: selectedMemberId === 'all' || Boolean(parsed.profileGateOpen),
    };
  } catch {
    return fallback;
  }
}

export function saveUiViewState(view: PersistedUiViewState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_UI_VIEW, JSON.stringify(view));
  } catch {
    // Ignore storage quota or private-mode errors cleanly
  }
}

/**
 * Default clean state: starts with zero auto-added family members so users
 * create their own household members manually and pick their favorite characters.
 */
export function getDefaultFamivelleState(
  preservedSettings?: Partial<AppSettings>
): PersistedFamivelleState {
  return {
    version: CURRENT_VERSION,
    settings: normalizeSettings(preservedSettings),
    familyCircle: createDefaultFamilyCircle(),
    members: [],
    medications: [],
    medicationHistory: [],
    wellnessCheckIns: [],
    careTasks: [],
    reminders: [],
    familyActivity: [],
    appointments: [],
    vitalRecords: [],
    symptoms: [],
    allergies: [],
    vaccinations: [],
    healthHistory: [],
    medicalDocuments: [],
    careNotes: [],
  };
}

/**
 * Optional fictional demo household — only loaded if the user explicitly taps
 * "Load sample data", never added automatically.
 */
export function getSampleFamivelleState(
  preservedSettings?: Partial<AppSettings>
): PersistedFamivelleState {
  return {
    version: CURRENT_VERSION,
    settings: normalizeSettings({
      ...preservedSettings,
      onboardingCompleted: true,
      planTier:
        preservedSettings?.planTier === 'extended' ? 'extended' : 'family',
    }),
    familyCircle: createDefaultFamilyCircle(),
    members: INITIAL_FAMILY_MEMBERS.map((m, idx) => ({
      ...m,
      connectionStatus: idx === 0 ? 'owner' : 'connected',
      sharesVitals: true,
    })),
    medications: INITIAL_MEDICATIONS,
    medicationHistory: INITIAL_MEDICATION_HISTORY,
    wellnessCheckIns: INITIAL_WELLNESS_CHECKINS,
    careTasks: INITIAL_CARE_TASKS,
    reminders: INITIAL_REMINDERS,
    familyActivity: INITIAL_FAMILY_ACTIVITY,
    appointments: INITIAL_APPOINTMENTS,
    vitalRecords: INITIAL_VITAL_RECORDS,
    symptoms: INITIAL_SYMPTOMS,
    allergies: INITIAL_ALLERGIES,
    vaccinations: INITIAL_VACCINATIONS,
    healthHistory: INITIAL_HEALTH_HISTORY,
    medicalDocuments: INITIAL_MEDICAL_DOCUMENTS,
    careNotes: INITIAL_CARE_NOTES,
  };
}

function normalizeMember(raw: Partial<FamilyMember>, index: number): FamilyMember {
  const role = raw.careRole ?? (index === 0 ? 'organizer' : 'caregiver');
  return {
    id: raw.id ?? `member-${index}`,
    name: raw.name ?? '',
    relationship: raw.relationship ?? '',
    age: typeof raw.age === 'number' ? raw.age : 0,
    bloodType: raw.bloodType ?? 'O+',
    avatarUrl: raw.avatarUrl,
    avatarBg: raw.avatarBg ?? '#FFD4B8',
    accentColor: raw.accentColor ?? '#D95765',
    careRole: role,
    permissions: raw.permissions ?? { ...DEFAULT_PERMISSIONS_BY_ROLE[role] },
    allergies: Array.isArray(raw.allergies) ? raw.allergies : [],
    primaryDoctor: raw.primaryDoctor ?? '',
    pharmacy: raw.pharmacy ?? '',
    emergencyPhone: raw.emergencyPhone ?? '',
    careNote: raw.careNote ?? '',
    connectionStatus:
      raw.connectionStatus ?? (index === 0 ? 'owner' : 'connected'),
    inviteCodeUsed: raw.inviteCodeUsed,
    sharesVitals: raw.sharesVitals ?? true,
    syncedSource: raw.syncedSource,
    preferSeniorMode: Boolean(raw.preferSeniorMode),
  };
}

const SUPPORTED_LANGUAGES: AppLanguage[] = [
  'en',
  'tr',
  'es',
  'de',
  'fr',
  'it',
  'pt',
  'ar',
];

function detectBrowserLanguage(): AppLanguage {
  try {
    const rawLang =
      (typeof navigator !== 'undefined' &&
        (navigator.language || navigator.languages?.[0])) ||
      'en';
    const base = rawLang.toLowerCase().split('-')[0] as AppLanguage;
    return SUPPORTED_LANGUAGES.includes(base) ? base : 'en';
  } catch {
    return 'en';
  }
}

function normalizeSettings(raw?: Partial<AppSettings>): AppSettings {
  return {
    ...DEFAULT_APP_SETTINGS,
    language: detectBrowserLanguage(),
    ...raw,
    caregiverName:
      raw?.caregiverName === 'Claire' ? '' : (raw?.caregiverName ?? ''),
    notifications: {
      ...DEFAULT_APP_SETTINGS.notifications,
      ...(raw?.notifications ?? {}),
    },
    healthSync: {
      ...DEFAULT_APP_SETTINGS.healthSync,
      ...(raw?.healthSync ?? {}),
      permissions: {
        ...DEFAULT_APP_SETTINGS.healthSync.permissions,
        ...(raw?.healthSync?.permissions ?? {}),
      },
    },
  };
}

function normalizeTask(raw: Partial<SharedCareTask>, index: number): SharedCareTask {
  return {
    id: raw.id ?? `task-${index}`,
    forMemberId: raw.forMemberId ?? '',
    assignedToId: raw.assignedToId ?? '',
    title: raw.title ?? '',
    category: raw.category ?? 'Daily Care',
    dueDate: raw.dueDate ?? '2026-12-07',
    dueLabel: raw.dueLabel ?? 'Dec 7',
    completed: Boolean(raw.completed),
    completedAtLabel: raw.completedAtLabel,
  };
}

export function loadFamivelleState(): PersistedFamivelleState {
  try {
    const rawV6 = window.localStorage.getItem(STORAGE_KEY_V6);
    if (rawV6) {
      const parsed = JSON.parse(rawV6) as Partial<PersistedFamivelleState>;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.medications)) {
        const inferredPlan =
          parsed.settings?.planTier ??
          (parsed.members.length > 5
            ? 'extended'
            : parsed.members.length > 1
              ? 'family'
              : 'solo');
        return {
          ...getDefaultFamivelleState(parsed.settings),
          ...parsed,
          version: CURRENT_VERSION,
          settings: normalizeSettings({
            ...parsed.settings,
            planTier: inferredPlan,
            onboardingCompleted:
              parsed.settings?.onboardingCompleted ??
              parsed.members.length > 0,
          }),
          familyCircle: parsed.familyCircle?.inviteCode
            ? {
                ...createDefaultFamilyCircle(),
                ...parsed.familyCircle,
                invites: Array.isArray(parsed.familyCircle.invites)
                  ? parsed.familyCircle.invites
                  : [],
              }
            : createDefaultFamilyCircle(),
          members: parsed.members.map(normalizeMember),
          careTasks: Array.isArray(parsed.careTasks)
            ? parsed.careTasks.map(normalizeTask)
            : [],
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
          vitalRecords: Array.isArray(parsed.vitalRecords) ? parsed.vitalRecords : [],
          symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
          allergies: Array.isArray(parsed.allergies) ? parsed.allergies : [],
          vaccinations: Array.isArray(parsed.vaccinations) ? parsed.vaccinations : [],
          healthHistory: Array.isArray(parsed.healthHistory) ? parsed.healthHistory : [],
          medicalDocuments: Array.isArray(parsed.medicalDocuments)
            ? parsed.medicalDocuments
            : [],
        };
      }
    }

    // Preserve language/theme preferences from earlier storage versions,
    // but start cleanly with zero auto-added family members.
    for (const legacyKey of LEGACY_KEYS) {
      const rawLegacy = window.localStorage.getItem(legacyKey);
      if (!rawLegacy) continue;
      const parsed = JSON.parse(rawLegacy) as Partial<PersistedFamivelleState>;
      if (parsed?.settings) {
        return getDefaultFamivelleState(parsed.settings);
      }
    }

    return getDefaultFamivelleState();
  } catch {
    return getDefaultFamivelleState();
  }
}

export function saveFamivelleState(state: PersistedFamivelleState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_V6, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors cleanly
  }
}

export function clearFamivelleState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY_V6);
    for (const k of LEGACY_KEYS) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore cleanly
  }
}
