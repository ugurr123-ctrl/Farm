import { appStorage } from './utils/accountScope';
import { updateDoseStock } from './utils/doseStock';
import { AppleHealthCard } from './components/AppleHealthCard';
import { BottomSheet } from './components/BottomSheet';
import { MemberAvatar } from './components/MemberAvatar';
import { forProfile, profileTarget, visibleMeasurements } from './utils/profileScope';
import { isIOSNotifications, setDoseNotificationsEnabled, useDoseNotifications } from './utils/doseNotifications';
import { getAppleHealthProfile, setAppleHealthEnabled } from './utils/appleHealth';
import { DevicePermissionsSetup } from './components/DevicePermissionsSetup';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw } from 'lucide-react';
import {
  ActivityCategory,
  AllergyRecord,
  Appointment,
  AppSettings,
  AppLanguage,
  CareRole,
  FamilyActivityItem,
  FamilyMember,
  FamilyReminder,
  HealthHistoryItem,
  MedicalDocument,
  Medication,
  MedicationRecord,
  MemberPermissions,
  PersistedFamivelleState,
  PlanTier,
  ScheduledDoseSlot,
  SharedCareTask,
  SymptomRecord,
  TabKey,
  VaccinationRecord,
  VitalRecord,
  VitalType,
  WellnessCheckIn,
  WellnessMood,
} from './types/famivelle';
import {
  DEFAULT_PERMISSIONS_BY_ROLE,
  PLAN_LIMITS,
} from './data/sampleData';
import {
  buildDailyDoseSlots,
  computeSnoozeTarget,
  formatNowTimeLabel,
  getLocalDateIso,
  useLocalDateIso,
} from './utils/medicationHelpers';
import {
  clearFamivelleState,
  getDefaultFamivelleState,
  getSampleFamivelleState,
  HealthSubTabKey,
  loadFamivelleState,
  loadUiViewState,
  saveFamivelleState,
  saveUiViewState,
} from './utils/storage';
import { getStrings } from './utils/i18n';
import { sanitizePublicState, hasSampleHousehold, sampleLabel } from './utils/publicRelease';
import { getExtendedStrings } from './utils/i18nExtended';
import { getCharacterStrings } from './utils/characterI18n';
import { getPlanStrings } from './utils/planI18n';
import { getOnboardingStrings } from './utils/onboardingI18n';
import { BottomNav } from './components/BottomNav';
import { TodayView } from './components/TodayView';
import { SeniorTodayView } from './components/SeniorTodayView';
import { ProfileGateView } from './components/ProfileGateView';
import { OnboardingResult, OnboardingView } from './components/OnboardingView';
import { FamilyView } from './components/FamilyView';
import { FamilyHealthBoard } from './components/FamilyHealthBoard';
import { CalendarView } from './components/CalendarView';
import { ActiveSheetState, CareSheets } from './components/CareSheets';

const permissionIntroKey = 'famivelle:ios-permissions-intro:v1';

interface ToastState {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

function makeActivity(
  memberId: string,
  actorName: string,
  category: ActivityCategory,
  summary: string
): FamilyActivityItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memberId,
    actorName,
    category,
    summary,
    timestampLabel: formatNowTimeLabel(),
    date: getLocalDateIso(),
  };
}

export default function App({ accountPlan, accountLanguage, accountControls }: { accountPlan?: PlanTier; accountLanguage?: AppLanguage; accountControls?: React.ReactNode } = {}) {
  const [appState, setAppState] = useState<PersistedFamivelleState>(() =>
    (() => {
      const state = sanitizePublicState(loadFamivelleState(), accountPlan);
      if (accountLanguage && !state.settings.onboardingCompleted) state.settings.language = accountLanguage;
      return state;
    })()
  );
  const initialUiView = useMemo(
    () => loadUiViewState(appState.members.map((m) => m.id)),
    // Run only once for initial persisted UI state restoration
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [activeTab, setActiveTab] = useState<TabKey>(initialUiView.activeTab);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    initialUiView.selectedMemberId
  );
  const [healthSubTab, setHealthSubTab] = useState<HealthSubTabKey>(
    initialUiView.healthSubTab
  );
  const [profileGateOpen, setProfileGateOpen] = useState<boolean>(
    initialUiView.profileGateOpen
  );
  const [permissionsIntroSeen, setPermissionsIntroSeen] = useState(() => appStorage.getItem(permissionIntroKey) === '1');
  const [familyViewProfile, setFamilyViewProfile] = useState('all');
  const [pendingProfileAction, setPendingProfileAction] = useState<NonNullable<ActiveSheetState> | null>(null);
  const [sheet, setSheet] = useState<ActiveSheetState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const {
    settings,
    familyCircle,
    members,
    medications,
    medicationHistory,
    wellnessCheckIns,
    careTasks,
    reminders,
    familyActivity,
    appointments,
    vitalRecords,
    symptoms,
    allergies,
    vaccinations,
    healthHistory,
    medicalDocuments,
  } = appState;

  const showOnboarding = !settings.onboardingCompleted;
  const showDevicePermissions = isIOSNotifications() && !permissionsIntroSeen &&
    !showOnboarding && !profileGateOpen && members.length > 0 && !hasSampleHousehold(appState);
  function finishPermissionsIntro() {
    appStorage.setItem(permissionIntroKey, '1');
    setPermissionsIntroSeen(true);
    window.scrollTo({ top: 0 });
  }
  useDoseNotifications(medications, medicationHistory, settings.language, !showOnboarding && !hasSampleHousehold(appState));

  // Sync Dark Mode, Senior Mode, Language & RTL direction on root html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.classList.toggle(
      'senior-mode',
      settings.seniorMode && !profileGateOpen && !showOnboarding && !showDevicePermissions
    );
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [
    settings.darkMode,
    settings.seniorMode,
    settings.language,
    profileGateOpen,
    showOnboarding,
    showDevicePermissions,
  ]);

  // Persist all changes to localStorage automatically
  useEffect(() => {
    saveFamivelleState(appState);
  }, [appState]);

  // Persist current view (tab, member filter, health sub-tab, profile picker) across app restarts
  useEffect(() => {
    saveUiViewState({
      activeTab,
      selectedMemberId,
      healthSubTab,
      profileGateOpen,
    });
  }, [activeTab, selectedMemberId, healthSubTab, profileGateOpen]);

  const showToast = useCallback(
    (message: string, undoAction?: { label?: string; onUndo: () => void }) => {
      setToast({
        id: Date.now(),
        message,
        undoLabel: undoAction?.label,
        onUndo: undoAction?.onUndo,
      });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const duration = toast.onUndo ? 5000 : 2800;
    const timer = window.setTimeout(() => setToast(null), duration);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const todayIso = useLocalDateIso();
  const todayDoseSlots = useMemo(
    () => buildDailyDoseSlots(medications, medicationHistory, todayIso),
    [medications, medicationHistory, todayIso]
  );

  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const oStr = getOnboardingStrings(settings.language);

  const caregiverActor =
    settings.caregiverName.trim() || members[0]?.name || 'Famivelle';

  const getActorName = useCallback(
    (memberId: string, list: FamilyMember[]) =>
      list.find((m) => m.id === memberId)?.name ?? caregiverActor,
    [caregiverActor]
  );

  const isTurkish = settings.language === 'tr';
  const workingProfile = members.find(member => member.id === selectedMemberId) ?? (members.length === 1 ? members[0] : undefined);
  const ownId = workingProfile?.id ?? '';
  const personalMembers = workingProfile ? [workingProfile] : [];
  const personal = <T extends { memberId: string },>(records: T[]) => records.filter(record => record.memberId === ownId);
  const personalSlots = todayDoseSlots.filter(slot => slot.medication.memberId === ownId);
  const personalTasks = careTasks.filter(task => task.forMemberId === ownId);
  const sharedVitals = useMemo(() => visibleMeasurements(vitalRecords, members), [vitalRecords, members]);
  const workingVitals = useMemo(
    () => visibleMeasurements(vitalRecords, members, workingProfile?.id),
    [vitalRecords, members, workingProfile?.id],
  );
  const openMemberScopedSheet = useCallback((next: ActiveSheetState) => {
    if (!next) return;
    if (!members.length) {
      setSheet({ type: 'add-member' });
      showToast(charStr.addMemberFirstToast);
      return;
    }
    const target = profileTarget(next, selectedMemberId, members);
    if (!target) {
      setPendingProfileAction(next);
      return;
    }
    setSheet(forProfile(next, target));
  }, [members, selectedMemberId, showToast, charStr.addMemberFirstToast]);

  const setDemoMeasurementSharing = (enabled: boolean) => {
    if (!workingProfile) return;
    setAppState(prev => ({ ...prev, members: prev.members.map(member =>
      member.id === workingProfile.id ? { ...member, sharesVitals: enabled } : member
    ) }));
  };

  const handleUpdateSettings = (nextSettings: AppSettings) => {
    setAppState((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const handleSelectPlanTier = () => {};
  const openAddMemberWithPlanCheck = useCallback(() => {
    if (accountPlan && members.length >= PLAN_LIMITS[accountPlan]) {
      const p = getPlanStrings(settings.language);
      showToast(p.toastLimitReached(p.plans[accountPlan].name, PLAN_LIMITS[accountPlan]));
      return;
    }
    setSheet({ type: 'add-member' });
  }, [accountPlan, members.length, settings.language, showToast]);
  const openInviteWithPlanCheck = () => {};

  // Undo any medication history record & restore stock if it was taken
  const handleUndoRecord = useCallback(
    (recordId: string) => {
      const matched = medicationHistory.find((r) => r.id === recordId);
      setAppState((prev) => {
        const target = prev.medicationHistory.find((r) => r.id === recordId);
        if (!target) return prev;
        const nextHistory = prev.medicationHistory.filter(
          (r) => r.id !== recordId
        );
        const nextMeds =
          target.stockDeducted > 0
            ? prev.medications.map((m) =>
                m.id === target.medId
                  ? {
                      ...m,
                      remainingUnits: updateDoseStock(m.remainingUnits, m.totalUnits, target.stockDeducted, 0).remaining,
                    }
                  : m
              )
            : prev.medications;

        const actor = getActorName(target.memberId, prev.members);
        const act = makeActivity(
          target.memberId,
          actor,
          'medication',
          `${strings.undo}: ${target.medicationName}`
        );

        return {
          ...prev,
          medications: nextMeds,
          medicationHistory: nextHistory,
          familyActivity: [act, ...prev.familyActivity],
        };
      });
      if (matched) {
        showToast(`${strings.undo}: ${matched.medicationName}`);
      }
    },
    [getActorName, medicationHistory, showToast, strings.undo]
  );

  const recordSlotStatus = useCallback(
    (
      slot: ScheduledDoseSlot,
      status: 'taken' | 'snoozed' | 'skipped',
      options?: { snoozedUntil?: string; snoozedUntilIso?: string; note?: string }
    ) => {
      const recordId = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const med = slot.medication;
      const nowLabel = formatNowTimeLabel();

      setAppState((prev) => {
        const existingRecord = prev.medicationHistory.find(
          (r) =>
            r.medId === med.id &&
            r.date === slot.date &&
            r.scheduledTime === slot.scheduledTime24
        );
        const currentMed = prev.medications.find((m) => m.id === med.id);
        if (!currentMed || currentMed.memberId !== med.memberId ||
            !currentMed.times.includes(slot.scheduledTime24) || currentMed.scheduleType === 'as_needed') return prev;
        if (existingRecord?.status === 'taken' && status === 'taken') return prev;
        const nextStock = updateDoseStock(currentMed.remainingUnits, currentMed.totalUnits, existingRecord?.stockDeducted ?? 0,
          status === 'taken' ? currentMed.dosePerIntake : 0);

        const nextRecord: MedicationRecord = {
          id: recordId,
          medId: med.id,
          medicationName: med.name,
          dosage: med.dosage,
          memberId: med.memberId,
          date: slot.date,
          scheduledTime: slot.scheduledTime24,
          status,
          recordedAtLabel: nowLabel,
          recordedAtIso: new Date().toISOString(),
          snoozedUntil: options?.snoozedUntil,
          snoozedUntilIso: options?.snoozedUntilIso,
          note: options?.note,
          stockDeducted: nextStock.deducted,
        };

        const cleanedHistory = existingRecord
          ? prev.medicationHistory.filter((r) => r.id !== existingRecord.id)
          : prev.medicationHistory;

        const nextMeds = nextStock.remaining === currentMed.remainingUnits ? prev.medications :
          prev.medications.map(m => m.id === med.id ? { ...m, remainingUnits: nextStock.remaining } : m);

        const actor = getActorName(med.memberId, prev.members);
        const verb =
          status === 'taken'
            ? `Took ${med.name} (${med.dosage})`
            : status === 'snoozed'
              ? `Snoozed ${med.name} until ${options?.snoozedUntil ?? 'later'}`
              : `Skipped ${med.name} (${med.dosage})`;

        const act = makeActivity(med.memberId, actor, 'medication', verb);

        return {
          ...prev,
          medications: nextMeds,
          medicationHistory: [nextRecord, ...cleanedHistory],
          familyActivity: [act, ...prev.familyActivity],
        };
      });

      const statusText =
        status === 'taken'
          ? `${med.name} · ${strings.taken}`
          : status === 'snoozed'
            ? `${med.name} · ${
                options?.snoozedUntil
                  ? ext.snoozedUntil(options.snoozedUntil)
                  : strings.snoozed
              }`
            : `${med.name} · ${strings.skipped}`;

      showToast(statusText, {
        label: strings.undo,
        onUndo: () => handleUndoRecord(recordId),
      });
    },
    [ext, getActorName, handleUndoRecord, showToast, strings.skipped, strings.snoozed, strings.taken, strings.undo]
  );

  const handleMarkDoseTaken = useCallback(
    (slot: ScheduledDoseSlot) => {
      recordSlotStatus(slot, 'taken');
    },
    [recordSlotStatus]
  );

  const handleMarkDoseSkipped = useCallback(
    (slot: ScheduledDoseSlot) => {
      recordSlotStatus(slot, 'skipped');
    },
    [recordSlotStatus]
  );

  const handleOpenSnooze = (slot: ScheduledDoseSlot) => {
    if (slot.date === getLocalDateIso()) setSheet({ type: 'snooze-dose', slot });
  };
  const handleTodayDoseTaken = (slot: ScheduledDoseSlot) => {
    if (slot.date === getLocalDateIso()) handleMarkDoseTaken(slot);
  };
  const handleTodayDoseSkipped = (slot: ScheduledDoseSlot) => {
    if (slot.date === getLocalDateIso()) handleMarkDoseSkipped(slot);
  };

  const handleConfirmSnooze = useCallback(
    (slot: ScheduledDoseSlot, minutes: number, note: string) => {
      if (slot.date !== getLocalDateIso()) return;
      const target = computeSnoozeTarget(slot.scheduledTime24, minutes);
      const until = target.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      recordSlotStatus(slot, 'snoozed', {
        snoozedUntil: until,
        snoozedUntilIso: target.toISOString(),
        note: note || undefined,
      });
    },
    [recordSlotStatus]
  );

  const handleLogPrnDose = useCallback(
    (med: Medication) => {
      const clock = new Date();
      const recordId = `rec-prn-${clock.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
      const nowLabel = formatNowTimeLabel();

      setAppState((prev) => {
        const currentMed = prev.medications.find((m) => m.id === med.id);
        if (!currentMed || currentMed.memberId !== med.memberId || currentMed.scheduleType !== 'as_needed') return prev;
        if (prev.medicationHistory.some(record => record.medId === med.id && record.scheduledTime === 'PRN' &&
            record.status === 'taken' && Math.abs(clock.getTime() - Date.parse(record.recordedAtIso)) < 1000)) return prev;
        const nextStock = updateDoseStock(currentMed.remainingUnits, currentMed.totalUnits, 0, currentMed.dosePerIntake);
        const record: MedicationRecord = {
          id: recordId,
          medId: med.id,
          medicationName: med.name,
          dosage: med.dosage,
          memberId: med.memberId,
          date: getLocalDateIso(),
          scheduledTime: 'PRN',
          status: 'taken',
          recordedAtLabel: nowLabel,
          recordedAtIso: clock.toISOString(),
          stockDeducted: nextStock.deducted,
        };
        const actor = getActorName(med.memberId, prev.members);
        const act = makeActivity(
          med.memberId,
          actor,
          'medication',
          `Logged as-needed ${med.name} (${med.dosage})`
        );
        return {
          ...prev,
          medications: prev.medications.map((m) =>
            m.id === med.id
              ? { ...m, remainingUnits: nextStock.remaining }
              : m
          ),
          medicationHistory: [record, ...prev.medicationHistory],
          familyActivity: [act, ...prev.familyActivity],
        };
      });

      showToast(`${med.name} · ${strings.taken}`, {
        label: strings.undo,
        onUndo: () => handleUndoRecord(recordId),
      });
    },
    [getActorName, handleUndoRecord, showToast, strings.taken, strings.undo]
  );

  const handleAddMedication = (newMed: Omit<Medication, 'id'>) => {
    const created: Medication = {
      ...newMed,
      id: `med-${Date.now()}`,
    };
    setAppState((prev) => {
      const owner = getActorName(created.memberId, prev.members);
      const act = makeActivity(
        created.memberId,
        caregiverActor,
        'medication',
        `${ext.toastSaved(created.name)} · ${owner}`
      );
      return {
        ...prev,
        medications: [...prev.medications, created],
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastSaved(created.name));
  };

  const handleUpdateMedication = (
    medId: string,
    updatedData: Omit<Medication, 'id'>
  ) => {
    setAppState((prev) => {
      const act = makeActivity(
        updatedData.memberId,
        caregiverActor,
        'medication',
        ext.toastUpdated(updatedData.name)
      );
      return {
        ...prev,
        medications: prev.medications.map((m) =>
          m.id === medId ? { ...updatedData, id: medId } : m
        ),
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastUpdated(updatedData.name));
  };

  const handleDeleteMedication = (medId: string) => {
    const removedMed = medications.find((m) => m.id === medId);
    if (!removedMed) return;
    setAppState((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== medId),
    }));
    showToast(ext.toastDeleted(removedMed.name), {
      label: strings.undo,
      onUndo: () => {
        setAppState((prev) => ({
          ...prev,
          medications: [...prev.medications, removedMed],
        }));
        showToast(ext.toastSaved(removedMed.name));
      },
    });
  };

  const handleAdjustStock = (medId: string, delta: number) => {
    setAppState((prev) => ({
      ...prev,
      medications: prev.medications.map((m) => {
        if (m.id !== medId) return m;
        const nextUnits = Math.max(0, m.remainingUnits + delta);
        return {
          ...m,
          remainingUnits: nextUnits,
          totalUnits: Math.max(m.totalUnits, nextUnits),
        };
      }),
    }));
  };

  const handleRefillMedication = (medId: string) => {
    const matched = medications.find((m) => m.id === medId);
    if (!matched) return;
    setAppState((prev) => {
      const target = prev.medications.find((m) => m.id === medId);
      if (!target) return prev;
      const act = makeActivity(
        target.memberId,
        caregiverActor,
        'medication',
        `${ext.refill}: ${target.name} (${target.totalUnits} ${target.unitLabel})`
      );
      return {
        ...prev,
        medications: prev.medications.map((m) =>
          m.id === medId
            ? {
                ...m,
                remainingUnits: m.totalUnits,
                refillDate: '2027-01-05',
              }
            : m
        ),
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(`${ext.refill}: ${matched.name}`);
  };

  // Family Members
  const handleAddMember = (newMember: Omit<FamilyMember, 'id'>) => {
    if (accountPlan && members.length >= PLAN_LIMITS[accountPlan]) return;
    const created: FamilyMember = {
      ...newMember,
      id: `member-${crypto.randomUUID()}`,
    };
    setAppState((prev) => {
      if (accountPlan && prev.members.length >= PLAN_LIMITS[accountPlan]) return prev;
      const act = makeActivity(
        created.id,
        caregiverActor,
        'profile',
        `Added ${created.name} (${created.relationship}) to your family circle`
      );
      return {
        ...prev,
        members: [...prev.members, created],
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastSaved(created.name));
  };

  const handleUpdateMember = (
    memberId: string,
    updatedMember: Omit<FamilyMember, 'id'>
  ) => {
    setAppState((prev) => {
      const act = makeActivity(
        memberId,
        caregiverActor,
        'profile',
        `Updated ${updatedMember.name}'s profile details`
      );
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...updatedMember, id: memberId, sharesVitals: m.sharesVitals } : m
        ),
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastUpdated(updatedMember.name));
  };

  const handleDeleteMember = (memberId: string) => {
    const removed = members.find((m) => m.id === memberId);
    if (!removed) return;
    setAppState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
      medications: prev.medications.filter((m) => m.memberId !== memberId),
      medicationHistory: prev.medicationHistory.filter((r) => r.memberId !== memberId),
      wellnessCheckIns: prev.wellnessCheckIns.filter(
        (c) => c.memberId !== memberId
      ),
      careTasks: prev.careTasks.filter((t) => t.forMemberId !== memberId).map(t =>
        t.assignedToId === memberId ? { ...t, assignedToId: t.forMemberId } : t),
      familyActivity: prev.familyActivity.filter((entry) => entry.memberId !== memberId),
      reminders: prev.reminders.filter((r) => r.memberId !== memberId),
      appointments: prev.appointments.filter((a) => a.memberId !== memberId),
      vitalRecords: prev.vitalRecords.filter((v) => v.memberId !== memberId),
      symptoms: prev.symptoms.filter((s) => s.memberId !== memberId),
      allergies: prev.allergies.filter((a) => a.memberId !== memberId),
      vaccinations: prev.vaccinations.filter((v) => v.memberId !== memberId),
      healthHistory: prev.healthHistory.filter((h) => h.memberId !== memberId),
      medicalDocuments: prev.medicalDocuments.filter(
        (d) => d.memberId !== memberId
      ),
      careNotes: prev.careNotes.filter((n) => n.memberId !== memberId),
    }));
    if (getAppleHealthProfile() === memberId) setAppleHealthEnabled(false);
    if (selectedMemberId === memberId) {
      setSelectedMemberId('all');
      setProfileGateOpen(true);
      setActiveTab('today');
    }
    showToast(ext.toastDeleted(removed.name));
  };

  const handleSaveCheckIn = (data: {
    memberId: string;
    mood: WellnessMood;
    energy: number;
    hydrationCups: number;
    note: string;
  }) => {
    const nowLabel = formatNowTimeLabel();
    const checkInDate = getLocalDateIso();
    setAppState((prev) => {
      const existing = prev.wellnessCheckIns.find(
        (c) => c.memberId === data.memberId && c.date === checkInDate
      );
      const nextCheckIn: WellnessCheckIn = {
        id: existing?.id ?? `chk-${Date.now()}`,
        memberId: data.memberId,
        date: checkInDate,
        mood: data.mood,
        energy: data.energy,
        hydrationCups: data.hydrationCups,
        note: data.note,
        updatedAtLabel: nowLabel,
      };
      const filtered = prev.wellnessCheckIns.filter(
        (c) => !(c.memberId === data.memberId && c.date === checkInDate)
      );
      const actor = getActorName(data.memberId, prev.members);
      const act = makeActivity(
        data.memberId,
        actor,
        'checkin',
        `Logged daily wellness check-in · Feeling ${data.mood} (${data.energy}/5 energy)`
      );
      return {
        ...prev,
        wellnessCheckIns: [nextCheckIn, ...filtered],
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    const memberName =
      members.find((m) => m.id === data.memberId)?.name ?? strings.tabs.family;
    showToast(ext.toastSaved(`${memberName} · ${strings.checkIn}`));
  };

  // Care Tasks
  const handleAddCareTask = (task: Omit<SharedCareTask, 'id' | 'completed'>) => {
    const created: SharedCareTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setAppState((prev) => {
      const assignee = getActorName(created.assignedToId, prev.members);
      const act = makeActivity(
        created.forMemberId,
        assignee,
        'task',
        ext.toastSaved(created.title)
      );
      return {
        ...prev,
        careTasks: [created, ...prev.careTasks],
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastSaved(created.title));
  };

  const handleToggleCareTask = (taskId: string) => {
    const matched = careTasks.find((t) => t.id === taskId);
    if (!matched) return;
    const nextCompleted = !matched.completed;
    const nowLabel = formatNowTimeLabel();
    const feedback = nextCompleted
      ? `${strings.done}: ${matched.title}`
      : `${ext.reopen}: ${matched.title}`;

    setAppState((prev) => {
      const target = prev.careTasks.find((t) => t.id === taskId);
      if (!target) return prev;

      const assignee = getActorName(target.assignedToId, prev.members);
      const act = makeActivity(
        target.forMemberId,
        assignee,
        'task',
        feedback
      );

      return {
        ...prev,
        careTasks: prev.careTasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                completed: nextCompleted,
                completedAtLabel: nextCompleted ? nowLabel : undefined,
              }
            : t
        ),
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(feedback);
  };

  const handleDeleteCareTask = (taskId: string) => {
    const removed = careTasks.find((t) => t.id === taskId);
    if (!removed) return;
    setAppState((prev) => ({
      ...prev,
      careTasks: prev.careTasks.filter((t) => t.id !== taskId),
    }));
    showToast(ext.toastDeleted(removed.title), {
      label: strings.undo,
      onUndo: () => {
        setAppState((prev) => ({
          ...prev,
          careTasks: [removed, ...prev.careTasks],
        }));
      },
    });
  };

  const handleUpdateRoleAndPermissions = (
    memberId: string,
    careRole: CareRole,
    permissions: MemberPermissions
  ) => {
    setAppState((prev) => {
      const target = prev.members.find((m) => m.id === memberId);
      if (!target) return prev;
      const enabledCount = Object.values(permissions).filter(Boolean).length;
      const act = makeActivity(
        memberId,
        caregiverActor,
        'sharing',
        `${target.name} · ${ext.careRoles[careRole]} · ${enabledCount}/5`
      );
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, careRole, permissions } : m
        ),
        familyActivity: [act, ...prev.familyActivity],
      };
    });
  };

  // Appointments & Reminders
  const handleAddAppointment = (newApt: Omit<Appointment, 'id'>) => {
    const created: Appointment = {
      ...newApt,
      id: `apt-${Date.now()}`,
    };
    setAppState((prev) => ({
      ...prev,
      appointments: [...prev.appointments, created],
    }));
    showToast(ext.toastSaved(created.title));
  };

  const handleTogglePrepItem = (aptId: string, itemId: string) => {
    setAppState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) => {
        if (apt.id !== aptId) return apt;
        return {
          ...apt,
          prepChecklist: apt.prepChecklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      }),
    }));
  };

  const handleAddReminder = (rem: Omit<FamilyReminder, 'id' | 'completed'>) => {
    const created: FamilyReminder = {
      ...rem,
      id: `rem-${Date.now()}`,
      completed: false,
    };
    setAppState((prev) => ({
      ...prev,
      reminders: [created, ...prev.reminders],
    }));
    showToast(ext.toastSaved(created.title));
  };

  const handleUpdateReminder = (
    id: string,
    rem: Omit<FamilyReminder, 'id' | 'completed'>
  ) => {
    setAppState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, ...rem } : r
      ),
    }));
    showToast(ext.toastUpdated(rem.title));
  };

  const handleToggleReminder = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    const removed = reminders.find((r) => r.id === id);
    setAppState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    showToast(ext.toastDeleted(removed?.title ?? strings.calendarFilters.reminders));
  };

  // Health Records: Vitals
  const handleAddVital = (record: Omit<VitalRecord, 'id'>) => {
    const created: VitalRecord = { ...record, id: `vr-${Date.now()}` };
    const vitalLabel = strings.vitals[created.type];
    setAppState((prev) => {
      const act = makeActivity(
        created.memberId,
        caregiverActor,
        'health',
        ext.toastSaved(vitalLabel)
      );
      return {
        ...prev,
        vitalRecords: [created, ...prev.vitalRecords],
        familyActivity: [act, ...prev.familyActivity],
      };
    });
    showToast(ext.toastSaved(vitalLabel));
  };

  const handleUpdateVital = (id: string, record: Omit<VitalRecord, 'id'>) => {
    setAppState((prev) => ({
      ...prev,
      vitalRecords: prev.vitalRecords.map((v) =>
        v.id === id ? { ...record, id } : v
      ),
    }));
    showToast(ext.toastUpdated(strings.vitals[record.type]));
  };

  const handleDeleteVital = (id: string) => {
    const removed = vitalRecords.find((v) => v.id === id);
    setAppState((prev) => ({
      ...prev,
      vitalRecords: prev.vitalRecords.filter((v) => v.id !== id),
    }));
    showToast(
      ext.toastDeleted(
        removed ? strings.vitals[removed.type] : strings.healthSubTabs.vitals
      )
    );
  };

  // Symptoms
  const handleAddSymptom = (symptom: Omit<SymptomRecord, 'id'>) => {
    const created: SymptomRecord = { ...symptom, id: `sym-${Date.now()}` };
    setAppState((prev) => ({
      ...prev,
      symptoms: [created, ...prev.symptoms],
      familyActivity: [
        makeActivity(
          created.memberId,
          caregiverActor,
          'health',
          ext.toastSaved(created.name)
        ),
        ...prev.familyActivity,
      ],
    }));
    showToast(ext.toastSaved(created.name));
  };

  const handleUpdateSymptom = (id: string, symptom: Omit<SymptomRecord, 'id'>) => {
    setAppState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.map((s) =>
        s.id === id ? { ...symptom, id } : s
      ),
    }));
    showToast(ext.toastUpdated(symptom.name));
  };

  const handleToggleSymptomStatus = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.map((s) =>
        s.id === id
          ? { ...s, status: s.status === 'Ongoing' ? 'Resolved' : 'Ongoing' }
          : s
      ),
    }));
  };

  const handleDeleteSymptom = (id: string) => {
    const removed = symptoms.find((s) => s.id === id);
    setAppState((prev) => ({
      ...prev,
      symptoms: prev.symptoms.filter((s) => s.id !== id),
    }));
    showToast(ext.toastDeleted(removed?.name ?? strings.symptoms));
  };

  // Allergies (also keeps FamilyMember.allergies summary in sync)
  const syncMemberAllergies = (
    membersList: FamilyMember[],
    allergyList: AllergyRecord[],
    memberId: string
  ) => {
    const names = allergyList
      .filter((a) => a.memberId === memberId)
      .map((a) => a.allergen);
    return membersList.map((m) =>
      m.id === memberId ? { ...m, allergies: names } : m
    );
  };

  const handleAddAllergy = (allergy: Omit<AllergyRecord, 'id'>) => {
    const created: AllergyRecord = { ...allergy, id: `alg-${Date.now()}` };
    setAppState((prev) => {
      const nextAllergies = [created, ...prev.allergies];
      return {
        ...prev,
        allergies: nextAllergies,
        members: syncMemberAllergies(prev.members, nextAllergies, created.memberId),
      };
    });
    showToast(ext.toastSaved(created.allergen));
  };

  const handleUpdateAllergy = (id: string, allergy: Omit<AllergyRecord, 'id'>) => {
    setAppState((prev) => {
      const nextAllergies = prev.allergies.map((a) =>
        a.id === id ? { ...allergy, id } : a
      );
      return {
        ...prev,
        allergies: nextAllergies,
        members: syncMemberAllergies(prev.members, nextAllergies, allergy.memberId),
      };
    });
    showToast(ext.toastUpdated(allergy.allergen));
  };

  const handleDeleteAllergy = (id: string) => {
    const removed = allergies.find((a) => a.id === id);
    setAppState((prev) => {
      const target = prev.allergies.find((a) => a.id === id);
      const nextAllergies = prev.allergies.filter((a) => a.id !== id);
      return {
        ...prev,
        allergies: nextAllergies,
        members: target
          ? syncMemberAllergies(prev.members, nextAllergies, target.memberId)
          : prev.members,
      };
    });
    showToast(ext.toastDeleted(removed?.allergen ?? strings.allergies));
  };

  // Vaccinations
  const handleAddVaccination = (vac: Omit<VaccinationRecord, 'id'>) => {
    const created: VaccinationRecord = { ...vac, id: `vac-${Date.now()}` };
    setAppState((prev) => ({
      ...prev,
      vaccinations: [created, ...prev.vaccinations],
    }));
    showToast(ext.toastSaved(created.vaccineName));
  };

  const handleUpdateVaccination = (
    id: string,
    vac: Omit<VaccinationRecord, 'id'>
  ) => {
    setAppState((prev) => ({
      ...prev,
      vaccinations: prev.vaccinations.map((v) =>
        v.id === id ? { ...vac, id } : v
      ),
    }));
    showToast(ext.toastUpdated(vac.vaccineName));
  };

  const handleDeleteVaccination = (id: string) => {
    const removed = vaccinations.find((v) => v.id === id);
    setAppState((prev) => ({
      ...prev,
      vaccinations: prev.vaccinations.filter((v) => v.id !== id),
    }));
    showToast(ext.toastDeleted(removed?.vaccineName ?? strings.vaccinations));
  };

  // Health History
  const handleAddHealthHistory = (item: Omit<HealthHistoryItem, 'id'>) => {
    const created: HealthHistoryItem = { ...item, id: `hh-${Date.now()}` };
    setAppState((prev) => ({
      ...prev,
      healthHistory: [created, ...prev.healthHistory],
    }));
    showToast(ext.toastSaved(created.title));
  };

  const handleUpdateHealthHistory = (
    id: string,
    item: Omit<HealthHistoryItem, 'id'>
  ) => {
    setAppState((prev) => ({
      ...prev,
      healthHistory: prev.healthHistory.map((h) =>
        h.id === id ? { ...item, id } : h
      ),
    }));
    showToast(ext.toastUpdated(item.title));
  };

  const handleDeleteHealthHistory = (id: string) => {
    const removed = healthHistory.find((h) => h.id === id);
    setAppState((prev) => ({
      ...prev,
      healthHistory: prev.healthHistory.filter((h) => h.id !== id),
    }));
    showToast(ext.toastDeleted(removed?.title ?? strings.healthHistory));
  };

  // Medical Documents
  const handleAddDocument = (doc: Omit<MedicalDocument, 'id'>) => {
    const created: MedicalDocument = { ...doc, id: `doc-${Date.now()}` };
    setAppState((prev) => ({
      ...prev,
      medicalDocuments: [created, ...prev.medicalDocuments],
    }));
    showToast(ext.toastSaved(created.title));
  };

  const handleUpdateDocument = (id: string, doc: Omit<MedicalDocument, 'id'>) => {
    setAppState((prev) => ({
      ...prev,
      medicalDocuments: prev.medicalDocuments.map((d) =>
        d.id === id ? { ...doc, id } : d
      ),
    }));
    showToast(ext.toastUpdated(doc.title));
  };

  const handleDeleteDocument = (id: string) => {
    const removed = medicalDocuments.find((d) => d.id === id);
    setAppState((prev) => ({
      ...prev,
      medicalDocuments: prev.medicalDocuments.filter((d) => d.id !== id),
    }));
    showToast(ext.toastDeleted(removed?.title ?? strings.healthSubTabs.documents));
  };

  const handleClearAllData = () => {
    appStorage.removeItem(permissionIntroKey);
    setPermissionsIntroSeen(false);
    setDoseNotificationsEnabled(false);
    setAppleHealthEnabled(false);
    clearFamivelleState();
    setAppState(
      getDefaultFamivelleState({
        language: settings.language,
        planTier: accountPlan ?? 'extended',
        onboardingCompleted: false,
      })
    );
    setSelectedMemberId('all');
    setActiveTab('today');
    setHealthSubTab('vitals');
    setProfileGateOpen(true);
    showToast(charStr.startFresh);
  };

  const handleLoadSampleData = () => {
    setAppleHealthEnabled(false);
    if (members.length > 0) return;
    setDoseNotificationsEnabled(false);
    setAppState(sanitizePublicState(getSampleFamivelleState(settings)));
    setSelectedMemberId('all');
    setProfileGateOpen(true);
    setActiveTab('today');
    showToast(ext.toastRestoredSample);
  };

  const handleCompleteOnboarding = (result: OnboardingResult) => {
    const limitForNextPlan = PLAN_LIMITS[result.planTier];
    const existingMatch = members.find(
      (m) => m.name.trim().toLowerCase() === result.name.trim().toLowerCase()
    );
    const newMemberId = `member-${crypto.randomUUID()}`;
    const targetMemberId = existingMatch
      ? existingMatch.id
      : members.length < limitForNextPlan
        ? newMemberId
        : (members[0]?.id ?? newMemberId);

    setAppState((prev) => {
      const prevMatch = prev.members.find(
        (m) => m.name.trim().toLowerCase() === result.name.trim().toLowerCase()
      );

      let nextMembers = prev.members;
      if (prevMatch) {
        nextMembers = prev.members.map((m) =>
          m.id === prevMatch.id
            ? {
                ...m,
                name: result.name,
                relationship: result.relationship,
                age: result.age || m.age,
                careRole: result.careRole,
                avatarUrl: result.avatarUrl,
                avatarBg: result.avatarBg,
                accentColor: result.accentColor,
                preferSeniorMode: result.preferSeniorMode,
              }
            : m
        );
      } else if (prev.members.length < limitForNextPlan) {
        const created: FamilyMember = {
          id: newMemberId,
          name: result.name,
          relationship: result.relationship,
          age: result.age,
          bloodType: 'O+',
          avatarUrl: result.avatarUrl,
          avatarBg: result.avatarBg,
          accentColor: result.accentColor,
          careRole: result.careRole,
          permissions: { ...DEFAULT_PERMISSIONS_BY_ROLE[result.careRole] },
          allergies: [],
          primaryDoctor: '',
          pharmacy: '',
          emergencyPhone: '',
          careNote: '',
          connectionStatus: prev.members.length === 0 ? 'owner' : 'connected',
          sharesVitals: false,
          preferSeniorMode: result.preferSeniorMode,
        };
        nextMembers = [...prev.members, created];
      } else if (prev.members[0]) {
        nextMembers = prev.members.map((m, idx) =>
          idx === 0
            ? {
                ...m,
                name: result.name,
                relationship: result.relationship,
                age: result.age || m.age,
                careRole: result.careRole,
                avatarUrl: result.avatarUrl,
                avatarBg: result.avatarBg,
                accentColor: result.accentColor,
                preferSeniorMode: result.preferSeniorMode,
              }
            : m
        );
      }

      const act = makeActivity(
        targetMemberId,
        result.name,
        'profile',
        oStr.welcomeToast(result.name)
      );

      return {
        ...prev,
        settings: {
          ...prev.settings,
          caregiverName: result.name,
          planTier: accountPlan ?? 'extended',
          seniorMode: result.preferSeniorMode,
          onboardingCompleted: true,
        },
        familyCircle: {
          ...prev.familyCircle,
          householdName: result.householdName || prev.familyCircle.householdName,
        },
        members: nextMembers,
        familyActivity: [act, ...prev.familyActivity],
      };
    });

    setSelectedMemberId(targetMemberId);
    setProfileGateOpen(true);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(oStr.welcomeToast(result.name));
  };

  const handleSkipOnboarding = () => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        onboardingCompleted: true,
      },
    }));
    setProfileGateOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayIntro = () => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        onboardingCompleted: false,
      },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToMemberSchedule = (memberId: string) => {
    setSelectedMemberId(memberId);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Unsupported preview-only features are not available in public builds.
  const unavailable = () => {};

  const remainingDosesCount = personalSlots.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  ).length;

  return (
    <div className="min-h-dvh bg-[#FFF7F2] dark:bg-[#1B1517] text-[#302629] dark:text-[#FFF6F1] transition-colors duration-200">
      <main
        className={`fv-safe-content max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${
          settings.seniorMode || profileGateOpen || showOnboarding || showDevicePermissions
            ? 'fv-safe-content--compact'
            : ''
        }`}
      >
        {accountControls}
        {hasSampleHousehold(appState) && (
          <p role="note" className="mb-3 rounded-2xl border border-[#D95765]/30 bg-[#FFF1E8] px-4 py-3 text-sm font-semibold text-[#7B303C] dark:bg-[#34282C] dark:text-[#FFB3AC]">
            {sampleLabel(settings.language)}
          </p>
        )}
        {!showOnboarding && !showDevicePermissions && !profileGateOpen && workingProfile && activeTab === 'today' && (
          <section aria-label={isTurkish ? 'Bugünkü profil' : 'Today’s profile'} className="mb-4 space-y-3 rounded-2xl border border-[#D95765]/20 bg-white px-4 py-3 dark:bg-[#261E21]">
            <div className="flex flex-wrap items-center gap-3">
              <MemberAvatar member={workingProfile} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{isTurkish ? 'Bugünkü profil' : 'Today’s profile'}</p>
                <p className="break-words font-semibold">{workingProfile.name}</p>
              </div>
              <button type="button" onClick={() => { setSheet(null); setToast(null); setProfileGateOpen(true); window.scrollTo({ top: 0 }); }} className="min-h-11 rounded-xl bg-[#FFF1E8] px-3 text-sm font-semibold text-[#853543]">{isTurkish ? 'Profil değiştir' : 'Switch profile'}</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings.seniorMode && <button type="button" onClick={() => openMemberScopedSheet({ type: 'add-medication' })} className="min-h-11 rounded-xl bg-[#D95765] px-3 text-sm font-semibold text-white">{isTurkish ? 'İlaç ekle' : 'Add medication'}</button>}
              <button type="button" onClick={() => openMemberScopedSheet({ type: 'add-vital' })} className="min-h-11 rounded-xl border border-[#D95765]/30 px-3 text-sm font-semibold">{isTurkish ? 'Ölçüm ekle' : 'Add measurement'}</button>
            </div>
          </section>
        )}
        {!showOnboarding && !showDevicePermissions && !profileGateOpen && workingProfile && activeTab === 'today' && !hasSampleHousehold(appState) && (
          <AppleHealthCard key={ownId} profileId={ownId} language={settings.language} labels={strings.vitals} />
        )}
        {!showOnboarding && !showDevicePermissions && !profileGateOpen && workingProfile && activeTab === 'family' && (
          <label className="mb-4 flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-[#D95765]/20 bg-white px-4 py-3 text-sm font-semibold dark:bg-[#261E21]">
            <span>{workingProfile.name} · {isTurkish ? 'Ölçümlerimi aileyle paylaş' : 'Share my measurements with family'}</span>
            <input type="checkbox" className="h-5 w-5 accent-[#D95765]" checked={workingProfile.sharesVitals === true} onChange={event => setDemoMeasurementSharing(event.target.checked)} />
          </label>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={
              showOnboarding
                ? 'onboarding'
                : showDevicePermissions
                  ? 'device-permissions'
                  : profileGateOpen
                  ? 'profiles'
                  : settings.seniorMode && activeTab === 'today'
                    ? 'senior'
                    : activeTab
            }
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {showOnboarding ? (
              <OnboardingView
                chosenTier={accountPlan}
                settings={settings}
                hasExistingMembers={members.length > 0}
                initialName={settings.caregiverName || members[0]?.name || ''}
                onChangeLanguage={(lang) =>
                  handleUpdateSettings({ ...settings, language: lang })
                }
                onComplete={handleCompleteOnboarding}
                onSkip={handleSkipOnboarding}
                onLoadSampleData={handleLoadSampleData}
              />
            ) : showDevicePermissions ? (
              <DevicePermissionsSetup profileId={selectedMemberId} language={settings.language} onContinue={finishPermissionsIntro} />
            ) : profileGateOpen ? (
              <ProfileGateView
                members={members}
                settings={settings}
                onSelectProfile={(memberId) => {
                  const chosen = members.find((m) => m.id === memberId);
                  if (!chosen) return;
                  setSheet(null);
                  setToast(null);
                  setSelectedMemberId(memberId);
                  setProfileGateOpen(false);
                  setActiveTab('today');
                  handleUpdateSettings({
                    ...settings,
                    seniorMode: Boolean(chosen?.preferSeniorMode),
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onAddProfile={openAddMemberWithPlanCheck}
                onSelectPlanTier={handleSelectPlanTier}
                onOpenPlanSheet={unavailable}
                onOpenInviteJoin={unavailable}
                onChangeLanguage={(lang) =>
                  handleUpdateSettings({ ...settings, language: lang })
                }
                onLoadSampleData={handleLoadSampleData}
                onReplayIntro={handleReplayIntro}
              />
            ) : settings.seniorMode && activeTab === 'today' ? (
              <SeniorTodayView
                todayIso={todayIso}
                members={personalMembers}
                settings={settings}
                selectedMemberId={ownId}
                onSelectMember={unavailable}
                doseSlots={personalSlots}
                appointments={personal(appointments)}
                vitalRecords={personal(vitalRecords)}
                onMarkDoseTaken={handleTodayDoseTaken}
                onOpenSnoozeSlot={handleOpenSnooze}
                onUndoRecord={handleUndoRecord}
                onInspectAppointment={(apt) =>
                  setSheet({ type: 'appointment-detail', aptId: apt.id })
                }
                onOpenAddMember={openAddMemberWithPlanCheck}
                onOpenHealthSync={unavailable}
                onExitSeniorMode={() =>
                  handleUpdateSettings({ ...settings, seniorMode: false })
                }
              />
            ) : (
              <>
                {activeTab === 'today' && (
                  <TodayView
                    todayIso={todayIso}
                    members={personalMembers}
                    settings={settings}
                    familyCircle={familyCircle}
                    medications={personal(medications)}
                    doseSlots={personalSlots}
                    medicationHistory={personal(medicationHistory)}
                    wellnessCheckIns={personal(wellnessCheckIns)}
                    careTasks={personalTasks}
                    appointments={personal(appointments)}
                    vitalRecords={personal(vitalRecords)}
                    selectedMemberId={ownId}
                    onSelectMember={unavailable}
                    onMarkDoseTaken={handleTodayDoseTaken}
                    onMarkDoseSkipped={handleTodayDoseSkipped}
                    onOpenSnoozeSlot={handleOpenSnooze}
                    onUndoRecord={handleUndoRecord}
                    onLogPrnDose={handleLogPrnDose}
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onInspectAppointment={(apt) =>
                      setSheet({ type: 'appointment-detail', aptId: apt.id })
                    }
                    onOpenAddMember={openAddMemberWithPlanCheck}
                    onOpenInviteSheet={openInviteWithPlanCheck}
                    onOpenHealthSync={unavailable}
                    onEnterSeniorMode={() => {
                      handleUpdateSettings({ ...settings, seniorMode: true });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenAddMedication={() =>
                      openMemberScopedSheet({
                        type: 'add-medication',
                        defaultMemberId: ownId,
                      })
                    }
                    onOpenAddAppointment={() =>
                      openMemberScopedSheet({
                        type: 'add-appointment',
                        defaultMemberId: ownId,
                      })
                    }
                    onOpenAddSymptom={() =>
                      openMemberScopedSheet({
                        type: 'add-symptom',
                        defaultMemberId: ownId,
                      })
                    }
                    onOpenRefillSheet={() => setSheet({ type: 'refills' })}
                    onOpenHistorySheet={() =>
                      setSheet({ type: 'medication-history' })
                    }
                    onOpenCheckIn={(memberId) =>
                      openMemberScopedSheet({ type: 'wellness-checkin', memberId })
                    }
                    onToggleCareTask={handleToggleCareTask}
                    onOpenAddTask={(forMemberId) =>
                      openMemberScopedSheet({ type: 'add-care-task', forMemberId })
                    }
                    onOpenSettings={() => setSheet({ type: 'settings' })}
                    onChangeLanguage={(lang) =>
                      handleUpdateSettings({ ...settings, language: lang })
                    }
                    onJumpToCalendar={() => {
                      setActiveTab('calendar');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onJumpToFamily={() => {
                      setActiveTab('family');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onJumpToHealth={() => {
                      setActiveTab('health');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenProfileGate={() => {
                      setProfileGateOpen(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenPlanSheet={unavailable}
                  />
                )}

                {activeTab === 'family' && (
                  <FamilyView
                    todayIso={todayIso}
                    members={members}
                    familyCircle={familyCircle}
                    settings={settings}
                    selectedMemberId={familyViewProfile}
                    onSelectMember={setFamilyViewProfile}
                    medications={medications}
                    doseSlots={todayDoseSlots}
                    appointments={appointments}
                    wellnessCheckIns={wellnessCheckIns}
                    careTasks={careTasks}
                    familyActivity={familyActivity.filter(item => item.category !== 'health' || members.some(member =>
                      member.id === item.memberId && (member.sharesVitals === true || member.id === workingProfile?.id)
                    ))}
                    vitalRecords={familyViewProfile === ownId ? workingVitals : sharedVitals}
                    onInspectMember={(member) =>
                      setSheet({ type: 'member-detail', memberId: member.id })
                    }
                    onEditMember={(member) =>
                      setSheet({ type: 'edit-member', memberId: member.id })
                    }
                    onViewMemberSchedule={handleJumpToMemberSchedule}
                    onOpenAddMember={openAddMemberWithPlanCheck}
                    onOpenInviteSheet={openInviteWithPlanCheck}
                    onCopyInviteCode={unavailable}
                    onOpenHealthSync={unavailable}
                    onOpenAddMedicationForMember={(memberId) =>
                      openMemberScopedSheet({
                        type: 'add-medication',
                        defaultMemberId: memberId,
                      })
                    }
                    onOpenCheckIn={(memberId) =>
                      openMemberScopedSheet({ type: 'wellness-checkin', memberId })
                    }
                    onOpenAddTask={(forMemberId) =>
                      openMemberScopedSheet({ type: 'add-care-task', forMemberId })
                    }
                    onToggleCareTask={handleToggleCareTask}
                    onDeleteCareTask={handleDeleteCareTask}
                    onOpenSharingPermissions={unavailable}
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onOpenSettings={() => setSheet({ type: 'settings' })}
                    onOpenPlanSheet={unavailable}
                    onClearAllData={handleClearAllData}
                    onLoadSampleData={handleLoadSampleData}
                  />
                )}

                {activeTab === 'health' && (
                  <>
                    <FamilyHealthBoard members={members} slots={todayDoseSlots} history={medicationHistory} readings={workingVitals} ownId={ownId} date={todayIso} language={settings.language} />
                    {!hasSampleHousehold(appState) && <AppleHealthCard key={ownId} profileId={ownId} readOnly language={settings.language} labels={strings.vitals} />}
                  </>
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    todayIso={todayIso}
                    members={personalMembers}
                    settings={settings}
                    selectedMemberId={ownId}
                    onSelectMember={unavailable}
                    medications={personal(medications)}
                    medicationHistory={personal(medicationHistory)}
                    appointments={personal(appointments)}
                    careTasks={personalTasks}
                    reminders={personal(reminders)}
                    onInspectAppointment={(apt) =>
                      setSheet({ type: 'appointment-detail', aptId: apt.id })
                    }
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onMarkDoseTaken={handleMarkDoseTaken}
                    onMarkDoseSkipped={handleMarkDoseSkipped}
                    onOpenSnoozeSlot={handleOpenSnooze}
                    onUndoRecord={handleUndoRecord}
                    onToggleCareTask={handleToggleCareTask}
                    onToggleReminder={handleToggleReminder}
                    onEditReminder={(rem) =>
                      setSheet({ type: 'edit-reminder', reminderId: rem.id })
                    }
                    onOpenAddAppointment={(defaultDate) =>
                      openMemberScopedSheet({
                        type: 'add-appointment',
                        defaultDate,
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenAddReminder={(defaultDate) =>
                      openMemberScopedSheet({
                        type: 'add-reminder',
                        defaultDate,
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenAddCareTask={(defaultDueDate) =>
                      openMemberScopedSheet({
                        type: 'add-care-task',
                        forMemberId: selectedMemberId,
                        defaultDueDate,
                      })
                    }
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Interactive Feedback Toast with Instant Undo */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className={`fixed ${
              settings.seniorMode || profileGateOpen || showOnboarding || showDevicePermissions
                ? 'bottom-6'
                : 'bottom-20'
            } left-1/2 -translate-x-1/2 z-50 pl-4 pr-3 py-2 rounded-2xl bg-[#302629] dark:bg-[#FFF6F1] text-[#FFF7F2] dark:text-[#302629] text-xs font-semibold shadow-lg shadow-[#302629]/20 inline-flex items-center gap-3 max-w-[92vw]`}
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Check className="w-3.5 h-3.5 text-[#FFD4B8] dark:text-[#D95765] shrink-0" />
              <span className="truncate">{toast.message}</span>
            </span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  setToast(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{toast.undoLabel ?? strings.undo}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <BottomSheet
        open={pendingProfileAction !== null}
        onClose={() => setPendingProfileAction(null)}
        title={isTurkish ? 'Kimin için ekliyorsun?' : 'Who is this for?'}
        subtitle={isTurkish ? 'Kaydın ekleneceği aile üyesini seç.' : 'Choose the profile that will own this record.'}
      >
        <div className="grid gap-2">
          {members.map(member => (
            <button type="button" key={member.id} aria-label={member.name}
              className="flex min-h-12 items-center gap-3 rounded-2xl border border-[#D95765]/20 bg-white px-3 py-2 text-left font-semibold hover:border-[#D95765] dark:bg-[#261E21]"
              onClick={() => {
                if (!pendingProfileAction) return;
                setSelectedMemberId(member.id);
                setPendingProfileAction(null);
                setSheet(forProfile(pendingProfileAction, member.id));
              }}
            >
              <MemberAvatar member={member} size="xs" />
              {member.name}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Interactive Bottom Sheets */}
      <CareSheets
        todayIso={todayIso}
        sheet={sheet && !['health-sync','family-invite','plan-picker','sharing-permissions'].includes(sheet.type) && (sheet.type !== 'snooze-dose' || sheet.slot.date === todayIso) ? sheet : null}
        onClose={() => setSheet(null)}
        onOpenSheet={(next) => setSheet(next)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        familyCircle={familyCircle}
        members={members}
        medications={activeTab === 'today' ? personal(medications) : medications}
        doseSlots={activeTab === 'today' ? personalSlots : todayDoseSlots}
        medicationHistory={activeTab === 'today' ? personal(medicationHistory) : medicationHistory}
        wellnessCheckIns={wellnessCheckIns}
        appointments={appointments}
        reminders={reminders}
        vitalRecords={vitalRecords}
        symptoms={symptoms}
        allergies={allergies}
        vaccinations={vaccinations}
        healthHistory={healthHistory}
        medicalDocuments={medicalDocuments}
        onAddMedication={handleAddMedication}
        onUpdateMedication={handleUpdateMedication}
        onDeleteMedication={handleDeleteMedication}
        onMarkDoseTaken={handleMarkDoseTaken}
        onMarkDoseSkipped={handleMarkDoseSkipped}
        onConfirmSnooze={handleConfirmSnooze}
        onUndoRecord={handleUndoRecord}
        onLogPrnDose={handleLogPrnDose}
        onAdjustStock={handleAdjustStock}
        onRefillMedication={handleRefillMedication}
        onAddAppointment={handleAddAppointment}
        onTogglePrepItem={handleTogglePrepItem}
        onAddReminder={handleAddReminder}
        onUpdateReminder={handleUpdateReminder}
        onDeleteReminder={handleDeleteReminder}
        onAddVital={handleAddVital}
        onUpdateVital={handleUpdateVital}
        onDeleteVital={handleDeleteVital}
        onAddSymptom={handleAddSymptom}
        onUpdateSymptom={handleUpdateSymptom}
        onDeleteSymptom={handleDeleteSymptom}
        onAddAllergy={handleAddAllergy}
        onUpdateAllergy={handleUpdateAllergy}
        onDeleteAllergy={handleDeleteAllergy}
        onAddVaccination={handleAddVaccination}
        onUpdateVaccination={handleUpdateVaccination}
        onDeleteVaccination={handleDeleteVaccination}
        onAddHealthHistory={handleAddHealthHistory}
        onUpdateHealthHistory={handleUpdateHealthHistory}
        onDeleteHealthHistory={handleDeleteHealthHistory}
        onAddDocument={handleAddDocument}
        onUpdateDocument={handleUpdateDocument}
        onDeleteDocument={handleDeleteDocument}
        onAddMember={handleAddMember}
        onUpdateMember={handleUpdateMember}
        onDeleteMember={handleDeleteMember}
        onSaveCheckIn={handleSaveCheckIn}
        onAddCareTask={handleAddCareTask}
        onUpdateRoleAndPermissions={handleUpdateRoleAndPermissions}
        onJumpToMemberSchedule={handleJumpToMemberSchedule}
        onConnectAndSyncHealth={unavailable}
        onUpdateHealthSync={unavailable}
        onDisconnectHealthSync={unavailable}
        onCopyInviteCode={unavailable}
        onRegenerateInviteCode={unavailable}
        onCreateFamilyInvite={unavailable}
        onAcceptInvitePreview={unavailable}
        onJoinWithInviteCode={unavailable}
        onSelectPlanTier={handleSelectPlanTier}
        onReplayIntro={handleReplayIntro}
        onClearAllData={handleClearAllData}
      />

      {/* Four-Tab Bottom Navigation Bar — Hidden in Onboarding, simple Senior Mode & Profile Picker */}
      {!profileGateOpen && !showOnboarding && !showDevicePermissions && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSheet(null);
            setToast(null);
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          remainingDosesCount={remainingDosesCount}
          language={settings.language}
          seniorMode={false}
          planTier={settings.planTier}
        />
      )}
    </div>
  );
}
