import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw } from 'lucide-react';
import {
  ActivityCategory,
  AllergyRecord,
  Appointment,
  AppSettings,
  CareRole,
  DeviceHealthSyncSettings,
  FamilyActivityItem,
  FamilyInvite,
  FamilyMember,
  FamilyReminder,
  HealthAppProvider,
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
  generateFamilyInviteCode,
  PLAN_LIMITS,
} from './data/sampleData';
import {
  buildDailyDoseSlots,
  computeSnoozeUntilLabel,
  formatNowTimeLabel,
  TODAY_ISO,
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
import { getExtendedStrings } from './utils/i18nExtended';
import { getCharacterStrings } from './utils/characterI18n';
import { getConnectStrings } from './utils/connectI18n';
import { getPlanStrings } from './utils/planI18n';
import { getOnboardingStrings } from './utils/onboardingI18n';
import { BottomNav } from './components/BottomNav';
import { TodayView } from './components/TodayView';
import { SeniorTodayView } from './components/SeniorTodayView';
import { ProfileGateView } from './components/ProfileGateView';
import { OnboardingResult, OnboardingView } from './components/OnboardingView';
import { FamilyView } from './components/FamilyView';
import { HealthView } from './components/HealthView';
import { CalendarView } from './components/CalendarView';
import { ActiveSheetState, CareSheets } from './components/CareSheets';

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
    date: TODAY_ISO,
  };
}

export default function App() {
  const [appState, setAppState] = useState<PersistedFamivelleState>(() =>
    loadFamivelleState()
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

  // Sync Dark Mode, Senior Mode, Language & RTL direction on root html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    document.documentElement.classList.toggle(
      'senior-mode',
      settings.seniorMode && !profileGateOpen && !showOnboarding
    );
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [
    settings.darkMode,
    settings.seniorMode,
    settings.language,
    profileGateOpen,
    showOnboarding,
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

  const todayDoseSlots = useMemo(
    () => buildDailyDoseSlots(medications, medicationHistory, TODAY_ISO),
    [medications, medicationHistory]
  );

  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const cStr = getConnectStrings(settings.language);
  const pStr = getPlanStrings(settings.language);
  const oStr = getOnboardingStrings(settings.language);
  const maxMembersForPlan = PLAN_LIMITS[settings.planTier];

  const caregiverActor =
    settings.caregiverName.trim() || members[0]?.name || 'Famivelle';

  const getActorName = useCallback(
    (memberId: string, list: FamilyMember[]) =>
      list.find((m) => m.id === memberId)?.name ?? caregiverActor,
    [caregiverActor]
  );

  // Guard member-dependent sheets when no family members exist yet
  const openMemberScopedSheet = useCallback(
    (next: ActiveSheetState) => {
      if (members.length === 0) {
        setSheet({ type: 'add-member' });
        showToast(charStr.addMemberFirstToast);
        return;
      }
      setSheet(next);
    },
    [members.length, showToast, charStr.addMemberFirstToast]
  );

  const handleUpdateSettings = (nextSettings: AppSettings) => {
    setAppState((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const handleSelectPlanTier = (tier: PlanTier) => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        planTier: tier,
      },
    }));
    showToast(pStr.toastPlanChanged(pStr.plans[tier].name, PLAN_LIMITS[tier]));
  };

  const openAddMemberWithPlanCheck = useCallback(() => {
    if (members.length >= maxMembersForPlan) {
      setSheet({ type: 'plan-picker', limitReached: true });
      showToast(
        pStr.toastLimitReached(
          pStr.plans[settings.planTier].name,
          maxMembersForPlan
        )
      );
      return;
    }
    setSheet({ type: 'add-member' });
  }, [members.length, maxMembersForPlan, pStr, settings.planTier, showToast]);

  const openInviteWithPlanCheck = useCallback(
    (initialTab?: 'share' | 'join') => {
      if (members.length >= maxMembersForPlan) {
        setSheet({ type: 'plan-picker', limitReached: true });
        showToast(
          pStr.toastLimitReached(
            pStr.plans[settings.planTier].name,
            maxMembersForPlan
          )
        );
        return;
      }
      setSheet({ type: 'family-invite', initialTab });
    },
    [members.length, maxMembersForPlan, pStr, settings.planTier, showToast]
  );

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
                      remainingUnits: Math.min(
                        m.totalUnits,
                        m.remainingUnits + target.stockDeducted
                      ),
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
      options?: { snoozedUntil?: string; note?: string }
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
        const stockPerDose = currentMed?.dosePerIntake ?? med.dosePerIntake ?? 1;

        const prevDeducted = existingRecord?.stockDeducted ?? 0;
        const nextDeducted = status === 'taken' ? stockPerDose : 0;
        const stockNetDelta = prevDeducted - nextDeducted;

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
          note: options?.note,
          stockDeducted: nextDeducted,
        };

        const cleanedHistory = existingRecord
          ? prev.medicationHistory.filter((r) => r.id !== existingRecord.id)
          : prev.medicationHistory;

        const nextMeds =
          stockNetDelta !== 0
            ? prev.medications.map((m) =>
                m.id === med.id
                  ? {
                      ...m,
                      remainingUnits: Math.max(
                        0,
                        Math.min(m.totalUnits, m.remainingUnits + stockNetDelta)
                      ),
                    }
                  : m
              )
            : prev.medications;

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

  const handleConfirmSnooze = useCallback(
    (slot: ScheduledDoseSlot, minutes: number, note: string) => {
      const until = computeSnoozeUntilLabel(slot.scheduledTime24, minutes);
      recordSlotStatus(slot, 'snoozed', {
        snoozedUntil: until,
        note: note || undefined,
      });
    },
    [recordSlotStatus]
  );

  const handleLogPrnDose = useCallback(
    (med: Medication) => {
      const recordId = `rec-prn-${Date.now()}`;
      const nowLabel = formatNowTimeLabel();

      setAppState((prev) => {
        const currentMed = prev.medications.find((m) => m.id === med.id);
        const deduct = currentMed?.dosePerIntake ?? 1;
        const record: MedicationRecord = {
          id: recordId,
          medId: med.id,
          medicationName: med.name,
          dosage: med.dosage,
          memberId: med.memberId,
          date: TODAY_ISO,
          scheduledTime: 'PRN',
          status: 'taken',
          recordedAtLabel: nowLabel,
          recordedAtIso: new Date().toISOString(),
          stockDeducted: deduct,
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
              ? { ...m, remainingUnits: Math.max(0, m.remainingUnits - deduct) }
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
        medicationHistory: prev.medicationHistory.map((r) =>
          r.medId === medId
            ? {
                ...r,
                medicationName: updatedData.name,
                dosage: updatedData.dosage,
                memberId: updatedData.memberId,
              }
            : r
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
    if (members.length >= maxMembersForPlan) {
      setSheet({ type: 'plan-picker', limitReached: true });
      showToast(
        pStr.toastLimitReached(
          pStr.plans[settings.planTier].name,
          maxMembersForPlan
        )
      );
      return;
    }
    const created: FamilyMember = {
      ...newMember,
      id: `member-${Date.now()}`,
    };
    setAppState((prev) => {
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
          m.id === memberId ? { ...updatedMember, id: memberId } : m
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
      wellnessCheckIns: prev.wellnessCheckIns.filter(
        (c) => c.memberId !== memberId
      ),
      careTasks: prev.careTasks.filter((t) => t.forMemberId !== memberId),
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
    if (selectedMemberId === memberId) setSelectedMemberId('all');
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
    setAppState((prev) => {
      const existing = prev.wellnessCheckIns.find(
        (c) => c.memberId === data.memberId && c.date === TODAY_ISO
      );
      const nextCheckIn: WellnessCheckIn = {
        id: existing?.id ?? `chk-${Date.now()}`,
        memberId: data.memberId,
        date: TODAY_ISO,
        mood: data.mood,
        energy: data.energy,
        hydrationCups: data.hydrationCups,
        note: data.note,
        updatedAtLabel: nowLabel,
      };
      const filtered = prev.wellnessCheckIns.filter(
        (c) => !(c.memberId === data.memberId && c.date === TODAY_ISO)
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
    clearFamivelleState();
    setAppState(
      getDefaultFamivelleState({
        ...settings,
        onboardingCompleted: false,
      })
    );
    setSelectedMemberId('all');
    setProfileGateOpen(true);
    showToast(charStr.startFresh);
  };

  const handleLoadSampleData = () => {
    setAppState(getSampleFamivelleState(settings));
    setSelectedMemberId('all');
    setProfileGateOpen(false);
    setActiveTab('today');
    showToast(ext.toastRestoredSample);
  };

  const handleCompleteOnboarding = (result: OnboardingResult) => {
    const limitForNextPlan = PLAN_LIMITS[result.planTier];
    const existingMatch = members.find(
      (m) => m.name.trim().toLowerCase() === result.name.trim().toLowerCase()
    );
    const newMemberId = `member-${Date.now()}`;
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
          sharesVitals: true,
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
          planTier: result.planTier,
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
    setProfileGateOpen(false);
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

  // Phone Health App Sync & Permissions (Local Web Preview)
  const handleConnectAndSyncHealth = (
    provider: HealthAppProvider,
    permissions: Record<VitalType, boolean>,
    shareWithFamily: boolean,
    autoSync: boolean,
    targetMemberId: string
  ) => {
    const nowLabel = formatNowTimeLabel();
    const providerLabel = cStr.sourceLabels[provider];
    let createdCount = 0;

    setAppState((prev) => {
      const targetMembers =
        targetMemberId === 'all'
          ? prev.members
          : prev.members.filter((m) => m.id === targetMemberId);

      const newVitals: VitalRecord[] = [];
      const baseTs = Date.now();
      let idx = 0;

      targetMembers.forEach((member, mIdx) => {
        const seed = (mIdx * 7 + (member.name.charCodeAt(0) || 3)) % 11;

        if (permissions.heart_rate) {
          newVitals.push({
            id: `vr-sync-${baseTs}-${idx++}`,
            memberId: member.id,
            type: 'heart_rate',
            value: 66 + ((seed * 3 + Math.floor(Math.random() * 6)) % 18),
            unit: 'bpm',
            date: TODAY_ISO,
            timeLabel: nowLabel,
            context: providerLabel,
            source: provider,
          });
        }
        if (permissions.blood_pressure) {
          newVitals.push({
            id: `vr-sync-${baseTs}-${idx++}`,
            memberId: member.id,
            type: 'blood_pressure',
            value: 114 + ((seed * 2 + Math.floor(Math.random() * 5)) % 14),
            secondaryValue: 73 + ((seed + Math.floor(Math.random() * 4)) % 9),
            unit: 'mmHg',
            date: TODAY_ISO,
            timeLabel: nowLabel,
            context: providerLabel,
            source: provider,
          });
        }
        if (permissions.blood_glucose) {
          newVitals.push({
            id: `vr-sync-${baseTs}-${idx++}`,
            memberId: member.id,
            type: 'blood_glucose',
            value: 90 + ((seed * 3 + Math.floor(Math.random() * 8)) % 20),
            unit: 'mg/dL',
            date: TODAY_ISO,
            timeLabel: nowLabel,
            context: providerLabel,
            source: provider,
          });
        }
        if (permissions.temperature) {
          const isC = prev.settings.temperatureUnit === '°C';
          const tempVal = isC
            ? Number((36.4 + ((seed % 5) * 0.1)).toFixed(1))
            : Number((97.6 + ((seed % 6) * 0.15)).toFixed(1));
          newVitals.push({
            id: `vr-sync-${baseTs}-${idx++}`,
            memberId: member.id,
            type: 'temperature',
            value: tempVal,
            unit: isC ? '°C' : '°F',
            date: TODAY_ISO,
            timeLabel: nowLabel,
            context: providerLabel,
            source: provider,
          });
        }
        if (permissions.weight) {
          const isKg = prev.settings.weightUnit === 'kg';
          const weightVal = isKg
            ? Number((62 + (seed % 14) + 0.2).toFixed(1))
            : Number((136 + (seed % 28) + 0.4).toFixed(1));
          newVitals.push({
            id: `vr-sync-${baseTs}-${idx++}`,
            memberId: member.id,
            type: 'weight',
            value: weightVal,
            unit: isKg ? 'kg' : 'lbs',
            date: TODAY_ISO,
            timeLabel: nowLabel,
            context: providerLabel,
            source: provider,
          });
        }
      });

      createdCount = newVitals.length;
      const syncedIds = new Set(targetMembers.map((m) => m.id));
      const nextMembers = prev.members.map((m) =>
        syncedIds.has(m.id)
          ? { ...m, syncedSource: provider, sharesVitals: shareWithFamily ? true : m.sharesVitals }
          : m
      );

      const act = makeActivity(
        targetMembers[0]?.id ?? 'household',
        caregiverActor,
        'health',
        `${providerLabel}: ${newVitals.length}`
      );

      return {
        ...prev,
        settings: {
          ...prev.settings,
          healthSync: {
            connected: true,
            provider,
            lastSyncedAt: nowLabel,
            shareWithFamily,
            autoSync,
            permissions,
          },
        },
        members: nextMembers,
        vitalRecords: [...newVitals, ...prev.vitalRecords],
        familyActivity: [act, ...prev.familyActivity],
      };
    });

    if (createdCount > 0) {
      showToast(cStr.toastHealthSynced(createdCount));
    } else {
      showToast(cStr.toastHealthConnected(providerLabel));
    }
  };

  const handleUpdateHealthSync = (nextHealthSync: DeviceHealthSyncSettings) => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        healthSync: nextHealthSync,
      },
    }));
  };

  const handleDisconnectHealthSync = () => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        healthSync: {
          ...prev.settings.healthSync,
          connected: false,
        },
      },
    }));
    showToast(cStr.toastHealthDisconnected);
  };

  // Family Invite Code & Circle Connection
  const handleCopyInviteCode = (code: string) => {
    showToast(cStr.toastCodeCopied(code));
  };

  const handleRegenerateInviteCode = () => {
    const nextCode = generateFamilyInviteCode();
    setAppState((prev) => ({
      ...prev,
      familyCircle: {
        ...prev.familyCircle,
        inviteCode: nextCode,
      },
    }));
    showToast(cStr.toastCodeRegenerated(nextCode));
  };

  const handleCreateFamilyInvite = (data: {
    recipientName: string;
    relationship: string;
    careRole: CareRole;
    avatarUrl?: string;
    avatarBg: string;
    accentColor: string;
    sharesVitals: boolean;
  }) => {
    if (members.length >= maxMembersForPlan) {
      setSheet({ type: 'plan-picker', limitReached: true });
      showToast(
        pStr.toastLimitReached(
          pStr.plans[settings.planTier].name,
          maxMembersForPlan
        )
      );
      return;
    }
    const code = generateFamilyInviteCode();
    const memberId = `member-${Date.now()}`;
    const inviteId = `inv-${Date.now()}`;

    const newMember: FamilyMember = {
      id: memberId,
      name: data.recipientName,
      relationship: data.relationship,
      age: 0,
      bloodType: '',
      avatarUrl: data.avatarUrl,
      avatarBg: data.avatarBg,
      accentColor: data.accentColor,
      primaryDoctor: '',
      pharmacy: '',
      emergencyPhone: '',
      allergies: [],
      careNote: '',
      careRole: data.careRole,
      permissions: { ...DEFAULT_PERMISSIONS_BY_ROLE[data.careRole] },
      connectionStatus: 'invited',
      inviteCodeUsed: code,
      sharesVitals: data.sharesVitals,
    };

    const newInvite: FamilyInvite = {
      id: inviteId,
      code,
      recipientName: data.recipientName,
      relationship: data.relationship,
      careRole: data.careRole,
      status: 'pending',
      createdAt: formatNowTimeLabel(),
      memberId,
    };

    setAppState((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
      familyCircle: {
        ...prev.familyCircle,
        invites: [newInvite, ...prev.familyCircle.invites],
      },
      familyActivity: [
        makeActivity(
          memberId,
          caregiverActor,
          'sharing',
          `${data.recipientName} (${code})`
        ),
        ...prev.familyActivity,
      ],
    }));

    showToast(cStr.toastInviteCreated(data.recipientName, code));
  };

  const handleAcceptInvitePreview = (inviteId: string) => {
    let linkedName = '';
    setAppState((prev) => {
      const target = prev.familyCircle.invites.find((i) => i.id === inviteId);
      if (!target) return prev;
      linkedName = target.recipientName;

      const nextInvites: FamilyInvite[] = prev.familyCircle.invites.map((inv) =>
        inv.id === inviteId ? { ...inv, status: 'accepted' } : inv
      );

      const nextMembers: FamilyMember[] = prev.members.map((m) =>
        m.id === target.memberId ? { ...m, connectionStatus: 'connected' } : m
      );

      return {
        ...prev,
        members: nextMembers,
        familyCircle: {
          ...prev.familyCircle,
          invites: nextInvites,
        },
        familyActivity: [
          makeActivity(
            target.memberId ?? 'household',
            target.recipientName,
            'sharing',
            `${target.recipientName} · ${target.code}`
          ),
          ...prev.familyActivity,
        ],
      };
    });

    if (linkedName) {
      showToast(cStr.toastMemberLinked(linkedName));
    }
  };

  const handleJoinWithInviteCode = (
    code: string,
    memberData: Omit<FamilyMember, 'id'>
  ) => {
    if (members.length >= maxMembersForPlan) {
      setSheet({ type: 'plan-picker', limitReached: true });
      showToast(
        pStr.toastLimitReached(
          pStr.plans[settings.planTier].name,
          maxMembersForPlan
        )
      );
      return;
    }
    const memberId = `member-${Date.now()}`;
    const created: FamilyMember = {
      ...memberData,
      id: memberId,
      connectionStatus: 'connected',
      inviteCodeUsed: code,
    };

    const acceptedInvite: FamilyInvite = {
      id: `inv-${Date.now()}`,
      code,
      recipientName: created.name,
      relationship: created.relationship,
      careRole: created.careRole,
      status: 'accepted',
      createdAt: formatNowTimeLabel(),
      memberId,
    };

    setAppState((prev) => ({
      ...prev,
      members: [...prev.members, created],
      familyCircle: {
        ...prev.familyCircle,
        invites: [acceptedInvite, ...prev.familyCircle.invites],
      },
      familyActivity: [
        makeActivity(
          memberId,
          created.name,
          'sharing',
          `${created.name} · ${code}`
        ),
        ...prev.familyActivity,
      ],
    }));

    showToast(cStr.toastMemberLinked(created.name));
  };

  const remainingDosesCount = todayDoseSlots.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  ).length;

  return (
    <div className="min-h-screen bg-[#FFF7F2] dark:bg-[#1B1517] text-[#302629] dark:text-[#FFF6F1] transition-colors duration-200">
      <main
        className={`max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 ${
          settings.seniorMode || profileGateOpen || showOnboarding
            ? 'pb-12'
            : 'pb-24'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={
              showOnboarding
                ? 'onboarding'
                : profileGateOpen
                  ? 'profiles'
                  : settings.seniorMode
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
            ) : profileGateOpen ? (
              <ProfileGateView
                members={members}
                settings={settings}
                onSelectProfile={(memberId) => {
                  const chosen = members.find((m) => m.id === memberId);
                  setSelectedMemberId(memberId);
                  setProfileGateOpen(false);
                  setActiveTab('today');
                  handleUpdateSettings({
                    ...settings,
                    seniorMode: Boolean(chosen?.preferSeniorMode),
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onSelectWholeFamily={() => {
                  setSelectedMemberId('all');
                  setProfileGateOpen(false);
                  setActiveTab('today');
                  handleUpdateSettings({
                    ...settings,
                    seniorMode: false,
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onAddProfile={openAddMemberWithPlanCheck}
                onSelectPlanTier={handleSelectPlanTier}
                onOpenPlanSheet={() => setSheet({ type: 'plan-picker' })}
                onOpenInviteJoin={() => openInviteWithPlanCheck('join')}
                onChangeLanguage={(lang) =>
                  handleUpdateSettings({ ...settings, language: lang })
                }
                onLoadSampleData={handleLoadSampleData}
                onReplayIntro={handleReplayIntro}
              />
            ) : settings.seniorMode ? (
              <SeniorTodayView
                members={members}
                settings={settings}
                selectedMemberId={selectedMemberId}
                onSelectMember={setSelectedMemberId}
                doseSlots={todayDoseSlots}
                appointments={appointments}
                vitalRecords={vitalRecords}
                onMarkDoseTaken={handleMarkDoseTaken}
                onOpenSnoozeSlot={(slot) =>
                  setSheet({ type: 'snooze-dose', slot })
                }
                onUndoRecord={handleUndoRecord}
                onInspectAppointment={(apt) =>
                  setSheet({ type: 'appointment-detail', aptId: apt.id })
                }
                onOpenAddMember={openAddMemberWithPlanCheck}
                onOpenHealthSync={() =>
                  setSheet({
                    type: 'health-sync',
                    defaultMemberId: selectedMemberId,
                  })
                }
                onExitSeniorMode={() =>
                  handleUpdateSettings({ ...settings, seniorMode: false })
                }
              />
            ) : (
              <>
                {activeTab === 'today' && (
                  <TodayView
                    members={members}
                    settings={settings}
                    familyCircle={familyCircle}
                    medications={medications}
                    doseSlots={todayDoseSlots}
                    medicationHistory={medicationHistory}
                    wellnessCheckIns={wellnessCheckIns}
                    careTasks={careTasks}
                    appointments={appointments}
                    vitalRecords={vitalRecords}
                    selectedMemberId={selectedMemberId}
                    onSelectMember={setSelectedMemberId}
                    onMarkDoseTaken={handleMarkDoseTaken}
                    onMarkDoseSkipped={handleMarkDoseSkipped}
                    onOpenSnoozeSlot={(slot) =>
                      setSheet({ type: 'snooze-dose', slot })
                    }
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
                    onOpenHealthSync={() =>
                      setSheet({
                        type: 'health-sync',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onEnterSeniorMode={() => {
                      handleUpdateSettings({ ...settings, seniorMode: true });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenAddMedication={() =>
                      openMemberScopedSheet({
                        type: 'add-medication',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenAddAppointment={() =>
                      openMemberScopedSheet({
                        type: 'add-appointment',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenAddSymptom={() =>
                      openMemberScopedSheet({
                        type: 'add-symptom',
                        defaultMemberId: selectedMemberId,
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
                    onJumpToHealth={(memberId) => {
                      if (memberId) setSelectedMemberId(memberId);
                      setActiveTab('health');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenProfileGate={() => {
                      setProfileGateOpen(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onOpenPlanSheet={() => setSheet({ type: 'plan-picker' })}
                  />
                )}

                {activeTab === 'family' && (
                  <FamilyView
                    members={members}
                    familyCircle={familyCircle}
                    settings={settings}
                    selectedMemberId={selectedMemberId}
                    onSelectMember={setSelectedMemberId}
                    medications={medications}
                    doseSlots={todayDoseSlots}
                    appointments={appointments}
                    wellnessCheckIns={wellnessCheckIns}
                    careTasks={careTasks}
                    familyActivity={familyActivity}
                    vitalRecords={vitalRecords}
                    onInspectMember={(member) =>
                      setSheet({ type: 'member-detail', memberId: member.id })
                    }
                    onEditMember={(member) =>
                      setSheet({ type: 'edit-member', memberId: member.id })
                    }
                    onViewMemberSchedule={handleJumpToMemberSchedule}
                    onOpenAddMember={openAddMemberWithPlanCheck}
                    onOpenInviteSheet={openInviteWithPlanCheck}
                    onCopyInviteCode={handleCopyInviteCode}
                    onOpenHealthSync={() =>
                      setSheet({
                        type: 'health-sync',
                        defaultMemberId: selectedMemberId,
                      })
                    }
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
                    onOpenSharingPermissions={(memberId) =>
                      openMemberScopedSheet({
                        type: 'sharing-permissions',
                        memberId,
                      })
                    }
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onOpenSettings={() => setSheet({ type: 'settings' })}
                    onOpenPlanSheet={() => setSheet({ type: 'plan-picker' })}
                    onClearAllData={handleClearAllData}
                    onLoadSampleData={handleLoadSampleData}
                  />
                )}

                {activeTab === 'health' && (
                  <HealthView
                    members={members}
                    settings={settings}
                    activeSubTab={healthSubTab}
                    onChangeSubTab={setHealthSubTab}
                    selectedMemberId={selectedMemberId}
                    onSelectMember={setSelectedMemberId}
                    medications={medications}
                    doseSlots={todayDoseSlots}
                    medicationHistory={medicationHistory}
                    vitalRecords={vitalRecords}
                    symptoms={symptoms}
                    allergies={allergies}
                    vaccinations={vaccinations}
                    healthHistory={healthHistory}
                    medicalDocuments={medicalDocuments}
                    onAdjustStock={handleAdjustStock}
                    onRefillMedication={handleRefillMedication}
                    onUndoRecord={handleUndoRecord}
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onEditMedication={(med) =>
                      setSheet({ type: 'edit-medication', medId: med.id })
                    }
                    onOpenAddMedication={() =>
                      openMemberScopedSheet({
                        type: 'add-medication',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenAddVital={(defaultType) =>
                      openMemberScopedSheet({
                        type: 'add-vital',
                        defaultMemberId: selectedMemberId,
                        defaultType,
                      })
                    }
                    onOpenEditVital={(rec) =>
                      setSheet({ type: 'edit-vital', vitalId: rec.id })
                    }
                    onOpenAddSymptom={() =>
                      openMemberScopedSheet({
                        type: 'add-symptom',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenEditSymptom={(sym) =>
                      setSheet({ type: 'edit-symptom', symptomId: sym.id })
                    }
                    onToggleSymptomStatus={handleToggleSymptomStatus}
                    onOpenAddAllergy={() =>
                      openMemberScopedSheet({
                        type: 'add-allergy',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenEditAllergy={(alg) =>
                      setSheet({ type: 'edit-allergy', allergyId: alg.id })
                    }
                    onOpenAddVaccination={() =>
                      openMemberScopedSheet({
                        type: 'add-vaccination',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenEditVaccination={(vac) =>
                      setSheet({ type: 'edit-vaccination', vaccinationId: vac.id })
                    }
                    onOpenAddHealthHistory={() =>
                      openMemberScopedSheet({
                        type: 'add-health-history',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenEditHealthHistory={(item) =>
                      setSheet({ type: 'edit-health-history', historyId: item.id })
                    }
                    onOpenAddDocument={() =>
                      openMemberScopedSheet({
                        type: 'add-document',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                    onOpenEditDocument={(doc) =>
                      setSheet({ type: 'edit-document', documentId: doc.id })
                    }
                    onOpenHealthSync={() =>
                      setSheet({
                        type: 'health-sync',
                        defaultMemberId: selectedMemberId,
                      })
                    }
                  />
                )}

                {activeTab === 'calendar' && (
                  <CalendarView
                    members={members}
                    settings={settings}
                    selectedMemberId={selectedMemberId}
                    onSelectMember={setSelectedMemberId}
                    medications={medications}
                    medicationHistory={medicationHistory}
                    appointments={appointments}
                    careTasks={careTasks}
                    reminders={reminders}
                    onInspectAppointment={(apt) =>
                      setSheet({ type: 'appointment-detail', aptId: apt.id })
                    }
                    onInspectMedication={(med) =>
                      setSheet({ type: 'medication-detail', medId: med.id })
                    }
                    onMarkDoseTaken={handleMarkDoseTaken}
                    onMarkDoseSkipped={handleMarkDoseSkipped}
                    onOpenSnoozeSlot={(slot) =>
                      setSheet({ type: 'snooze-dose', slot })
                    }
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
              settings.seniorMode || profileGateOpen || showOnboarding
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

      {/* Interactive Bottom Sheets */}
      <CareSheets
        sheet={sheet}
        onClose={() => setSheet(null)}
        onOpenSheet={(next) => setSheet(next)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        familyCircle={familyCircle}
        members={members}
        medications={medications}
        doseSlots={todayDoseSlots}
        medicationHistory={medicationHistory}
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
        onConnectAndSyncHealth={handleConnectAndSyncHealth}
        onUpdateHealthSync={handleUpdateHealthSync}
        onDisconnectHealthSync={handleDisconnectHealthSync}
        onCopyInviteCode={handleCopyInviteCode}
        onRegenerateInviteCode={handleRegenerateInviteCode}
        onCreateFamilyInvite={handleCreateFamilyInvite}
        onAcceptInvitePreview={handleAcceptInvitePreview}
        onJoinWithInviteCode={handleJoinWithInviteCode}
        onSelectPlanTier={handleSelectPlanTier}
        onReplayIntro={handleReplayIntro}
      />

      {/* Four-Tab Bottom Navigation Bar — Hidden in Onboarding, simple Senior Mode & Profile Picker */}
      {!settings.seniorMode && !profileGateOpen && !showOnboarding && (
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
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
