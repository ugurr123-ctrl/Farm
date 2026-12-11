import { FormEvent, useState } from 'react';
import {
  Check,
  Clock,
  MapPin,
  Minus,
  Pencil,
  Phone,
  Pill,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  AllergyRecord,
  Appointment,
  AppSettings,
  CareRole,
  DeviceHealthSyncSettings,
  FamilyCircle,
  FamilyMember,
  FamilyReminder,
  HealthAppProvider,
  HealthHistoryItem,
  MedicalDocument,
  Medication,
  MedicationRecord,
  MemberPermissions,
  PlanTier,
  ScheduledDoseSlot,
  SharedCareTask,
  SymptomRecord,
  VaccinationRecord,
  VitalRecord,
  VitalType,
  WellnessCheckIn,
  WellnessMood,
} from '../types/famivelle';
import {
  estimateDaysRemaining,
  formatScheduleSummary,
  isLowStock,
} from '../utils/medicationHelpers';
import { BottomSheet } from './BottomSheet';
import { MemberAvatar } from './MemberAvatar';
import {
  MedicationDetailSheet,
  MedicationFormSheet,
  MedicationHistorySheet,
  SnoozeDoseSheet,
} from './MedicationSheets';
import {
  CareTaskFormSheet,
  FamilyMemberFormSheet,
  SharingPermissionsSheet,
  WellnessCheckInSheet,
} from './FamilySheets';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import {
  AllergyFormSheet,
  HealthHistoryFormSheet,
  MedicalDocumentFormSheet,
  ReminderFormSheet,
  SymptomFormSheet,
  VaccinationFormSheet,
  VitalRecordFormSheet,
} from './HealthSheets';
import { SettingsSheet } from './SettingsSheet';
import { DeviceHealthSyncSheet } from './DeviceHealthSyncSheet';
import { FamilyInviteSheet } from './FamilyInviteSheet';
import { PlanPickerSheet } from './PlanPickerSheet';

export type ActiveSheetState =
  | null
  | { type: 'settings' }
  | { type: 'add-medication'; defaultMemberId?: string }
  | { type: 'edit-medication'; medId: string }
  | { type: 'snooze-dose'; slot: ScheduledDoseSlot }
  | { type: 'medication-history' }
  | { type: 'add-appointment'; defaultDate?: string; defaultMemberId?: string }
  | { type: 'add-reminder'; defaultDate?: string; defaultMemberId?: string }
  | { type: 'edit-reminder'; reminderId: string }
  | { type: 'add-vital'; defaultMemberId?: string; defaultType?: VitalType }
  | { type: 'edit-vital'; vitalId: string }
  | { type: 'add-symptom'; defaultMemberId?: string }
  | { type: 'edit-symptom'; symptomId: string }
  | { type: 'add-allergy'; defaultMemberId?: string }
  | { type: 'edit-allergy'; allergyId: string }
  | { type: 'add-vaccination'; defaultMemberId?: string }
  | { type: 'edit-vaccination'; vaccinationId: string }
  | { type: 'add-health-history'; defaultMemberId?: string }
  | { type: 'edit-health-history'; historyId: string }
  | { type: 'add-document'; defaultMemberId?: string }
  | { type: 'edit-document'; documentId: string }
  | { type: 'add-member' }
  | { type: 'edit-member'; memberId: string }
  | { type: 'wellness-checkin'; memberId?: string }
  | { type: 'add-care-task'; forMemberId?: string; defaultDueDate?: string }
  | { type: 'sharing-permissions'; memberId?: string }
  | { type: 'refills' }
  | { type: 'medication-detail'; medId: string }
  | { type: 'appointment-detail'; aptId: string }
  | { type: 'member-detail'; memberId: string }
  | { type: 'health-sync'; defaultMemberId?: string }
  | { type: 'family-invite'; initialTab?: 'share' | 'join' }
  | { type: 'plan-picker'; limitReached?: boolean };

interface CareSheetsProps {
  healthPermissionProfile?: string;
  todayIso: string;
  sheet: ActiveSheetState;
  onClose: () => void;
  onOpenSheet: (next: ActiveSheetState) => void;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  familyCircle: FamilyCircle;
  members: FamilyMember[];
  medications: Medication[];
  doseSlots: ScheduledDoseSlot[];
  medicationHistory: MedicationRecord[];
  wellnessCheckIns: WellnessCheckIn[];
  appointments: Appointment[];
  reminders: FamilyReminder[];
  vitalRecords: VitalRecord[];
  symptoms: SymptomRecord[];
  allergies: AllergyRecord[];
  vaccinations: VaccinationRecord[];
  healthHistory: HealthHistoryItem[];
  medicalDocuments: MedicalDocument[];
  onAddMedication: (med: Omit<Medication, 'id'>) => void;
  onUpdateMedication: (medId: string, med: Omit<Medication, 'id'>) => void;
  onDeleteMedication: (medId: string) => void;
  onMarkDoseTaken: (slot: ScheduledDoseSlot) => void;
  onMarkDoseSkipped: (slot: ScheduledDoseSlot) => void;
  onConfirmSnooze: (slot: ScheduledDoseSlot, minutes: number, note: string) => void;
  onUndoRecord: (recordId: string) => void;
  onLogPrnDose: (med: Medication) => void;
  onAdjustStock: (medId: string, delta: number) => void;
  onRefillMedication: (medId: string) => void;
  onAddAppointment: (apt: Omit<Appointment, 'id'>) => void;
  onTogglePrepItem: (aptId: string, itemId: string) => void;
  onAddReminder: (rem: Omit<FamilyReminder, 'id' | 'completed'>) => void;
  onUpdateReminder: (id: string, rem: Omit<FamilyReminder, 'id' | 'completed'>) => void;
  onDeleteReminder: (id: string) => void;
  onAddVital: (record: Omit<VitalRecord, 'id'>) => void;
  onUpdateVital: (id: string, record: Omit<VitalRecord, 'id'>) => void;
  onDeleteVital: (id: string) => void;
  onAddSymptom: (symptom: Omit<SymptomRecord, 'id'>) => void;
  onUpdateSymptom: (id: string, symptom: Omit<SymptomRecord, 'id'>) => void;
  onDeleteSymptom: (id: string) => void;
  onAddAllergy: (allergy: Omit<AllergyRecord, 'id'>) => void;
  onUpdateAllergy: (id: string, allergy: Omit<AllergyRecord, 'id'>) => void;
  onDeleteAllergy: (id: string) => void;
  onAddVaccination: (vac: Omit<VaccinationRecord, 'id'>) => void;
  onUpdateVaccination: (id: string, vac: Omit<VaccinationRecord, 'id'>) => void;
  onDeleteVaccination: (id: string) => void;
  onAddHealthHistory: (item: Omit<HealthHistoryItem, 'id'>) => void;
  onUpdateHealthHistory: (id: string, item: Omit<HealthHistoryItem, 'id'>) => void;
  onDeleteHealthHistory: (id: string) => void;
  onAddDocument: (doc: Omit<MedicalDocument, 'id'>) => void;
  onUpdateDocument: (id: string, doc: Omit<MedicalDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
  onAddMember: (member: Omit<FamilyMember, 'id'>) => void;
  onUpdateMember: (memberId: string, member: Omit<FamilyMember, 'id'>) => void;
  onDeleteMember: (memberId: string) => void;
  onSaveCheckIn: (data: {
    memberId: string;
    mood: WellnessMood;
    energy: number;
    hydrationCups: number;
    note: string;
  }) => void;
  onAddCareTask: (task: Omit<SharedCareTask, 'id' | 'completed'>) => void;
  onUpdateRoleAndPermissions: (
    memberId: string,
    careRole: CareRole,
    permissions: MemberPermissions
  ) => void;
  onJumpToMemberSchedule: (memberId: string) => void;
  onConnectAndSyncHealth: (
    provider: HealthAppProvider,
    permissions: Record<VitalType, boolean>,
    shareWithFamily: boolean,
    autoSync: boolean,
    targetMemberId: string
  ) => void;
  onUpdateHealthSync: (next: DeviceHealthSyncSettings) => void;
  onDisconnectHealthSync: () => void;
  onCopyInviteCode: (code: string) => void;
  onRegenerateInviteCode: () => void;
  onCreateFamilyInvite: (data: {
    recipientName: string;
    relationship: string;
    careRole: CareRole;
    avatarUrl?: string;
    avatarBg: string;
    accentColor: string;
    sharesVitals: boolean;
  }) => void;
  onAcceptInvitePreview: (inviteId: string) => void;
  onJoinWithInviteCode: (
    code: string,
    memberData: Omit<FamilyMember, 'id'>
  ) => void;
  onSelectPlanTier: (tier: PlanTier) => void;
  onReplayIntro: () => void;
  onClearAllData: () => void;
}

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765] focus:ring-2 focus:ring-[#FFD4B8]/60 dark:focus:ring-[#D95765]/30';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5';

export function CareSheets({
  healthPermissionProfile,
  todayIso,
  sheet,
  onClose,
  onOpenSheet,
  settings,
  onUpdateSettings,
  familyCircle,
  members,
  medications,
  doseSlots,
  medicationHistory,
  wellnessCheckIns,
  appointments,
  reminders,
  vitalRecords,
  symptoms,
  allergies,
  vaccinations,
  healthHistory,
  medicalDocuments,
  onAddMedication,
  onUpdateMedication,
  onDeleteMedication,
  onMarkDoseTaken,
  onMarkDoseSkipped,
  onConfirmSnooze,
  onUndoRecord,
  onLogPrnDose,
  onAdjustStock,
  onRefillMedication,
  onAddAppointment,
  onTogglePrepItem,
  onAddReminder,
  onUpdateReminder,
  onDeleteReminder,
  onAddVital,
  onUpdateVital,
  onDeleteVital,
  onAddSymptom,
  onUpdateSymptom,
  onDeleteSymptom,
  onAddAllergy,
  onUpdateAllergy,
  onDeleteAllergy,
  onAddVaccination,
  onUpdateVaccination,
  onDeleteVaccination,
  onAddHealthHistory,
  onUpdateHealthHistory,
  onDeleteHealthHistory,
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onSaveCheckIn,
  onAddCareTask,
  onUpdateRoleAndPermissions,
  onJumpToMemberSchedule,
  onConnectAndSyncHealth,
  onUpdateHealthSync,
  onDisconnectHealthSync,
  onCopyInviteCode,
  onRegenerateInviteCode,
  onCreateFamilyInvite,
  onAcceptInvitePreview,
  onJoinWithInviteCode,
  onSelectPlanTier,
  onReplayIntro,
  onClearAllData,
}: CareSheetsProps) {
  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);

  if (!sheet) {
    return (
      <BottomSheet open={false} onClose={onClose} title="">
        <div />
      </BottomSheet>
    );
  }

  if (sheet.type === 'settings') {
    return (
      <SettingsSheet
        healthPermissionProfile={healthPermissionProfile}
        settings={settings}
        memberCount={members.length}
        onClearAllData={onClearAllData}
        onUpdateSettings={onUpdateSettings}
        onOpenPlanSheet={() => onOpenSheet({ type: 'plan-picker' })}
        onReplayIntro={() => {
          onClose();
          onReplayIntro();
        }}
        onClose={onClose}
      />
    );
  }

  if (sheet.type === 'health-sync') {
    return (
      <DeviceHealthSyncSheet
        settings={settings}
        members={members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onConnectAndSync={onConnectAndSyncHealth}
        onUpdateHealthSync={onUpdateHealthSync}
        onDisconnect={onDisconnectHealthSync}
      />
    );
  }

  if (sheet.type === 'family-invite') {
    return (
      <FamilyInviteSheet
        language={settings.language}
        familyCircle={familyCircle}
        connectedCount={members.length}
        initialTab={sheet.initialTab}
        onClose={onClose}
        onCopyCode={onCopyInviteCode}
        onRegenerateCode={onRegenerateInviteCode}
        onCreateInvite={onCreateFamilyInvite}
        onAcceptInvitePreview={onAcceptInvitePreview}
        onJoinWithCode={onJoinWithInviteCode}
      />
    );
  }

  if (sheet.type === 'plan-picker') {
    return (
      <PlanPickerSheet
        language={settings.language}
        currentTier={settings.planTier}
        memberCount={members.length}
        limitReached={sheet.limitReached}
        onSelectPlan={onSelectPlanTier}
        onClose={onClose}
      />
    );
  }

  if (sheet.type === 'add-medication') {
    return (
      <MedicationFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={(med) => {
          onAddMedication(med);
          onClose();
        }}
      />
    );
  }

  if (sheet.type === 'edit-medication') {
    const existing = medications.find((m) => m.id === sheet.medId);
    if (!existing) return null;
    return (
      <MedicationFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingMedication={existing}
        onClose={onClose}
        onSubmit={(med) => {
          onUpdateMedication(existing.id, med);
          onClose();
        }}
      />
    );
  }

  if (sheet.type === 'snooze-dose') {
    const owner = members.find((m) => m.id === sheet.slot.medication.memberId);
    return (
      <SnoozeDoseSheet
        language={settings.language}
        slot={sheet.slot}
        member={owner}
        onClose={onClose}
        onConfirmSnooze={(minutes, note) =>
          onConfirmSnooze(sheet.slot, minutes, note)
        }
      />
    );
  }

  if (sheet.type === 'medication-history') {
    return (
      <MedicationHistorySheet
        language={settings.language}
        members={members}
        history={medicationHistory}
        onUndoRecord={onUndoRecord}
        onClose={onClose}
      />
    );
  }

  if (sheet.type === 'medication-detail') {
    const med = medications.find((m) => m.id === sheet.medId);
    if (!med) return null;
    const owner = members.find((m) => m.id === med.memberId);
    const medTodaySlots = doseSlots.filter((s) => s.medication.id === med.id);
    const medHistory = medicationHistory.filter((r) => r.medId === med.id);

    return (
      <MedicationDetailSheet
        language={settings.language}
        medication={med}
        owner={owner}
        todaySlots={medTodaySlots}
        recentHistory={medHistory}
        onClose={onClose}
        onEdit={() => onOpenSheet({ type: 'edit-medication', medId: med.id })}
        onDelete={() => onDeleteMedication(med.id)}
        onMarkDoseTaken={onMarkDoseTaken}
        onMarkDoseSkipped={onMarkDoseSkipped}
        onOpenSnoozeSlot={(slot) => onOpenSheet({ type: 'snooze-dose', slot })}
        onUndoRecord={onUndoRecord}
        onLogPrnDose={onLogPrnDose}
        onAdjustStock={onAdjustStock}
        onRefillMedication={onRefillMedication}
      />
    );
  }

  if (sheet.type === 'add-member') {
    return (
      <FamilyMemberFormSheet
        language={settings.language}
        onClose={onClose}
        onSubmit={(member) => {
          onAddMember(member);
          onClose();
        }}
      />
    );
  }

  if (sheet.type === 'edit-member') {
    const existing = members.find((m) => m.id === sheet.memberId);
    if (!existing) return null;
    return (
      <FamilyMemberFormSheet
        language={settings.language}
        existingMember={existing}
        canDelete={true}
        onClose={onClose}
        onSubmit={(updated) => {
          onUpdateMember(existing.id, updated);
          onClose();
        }}
        onDelete={() => onDeleteMember(existing.id)}
      />
    );
  }

  if (sheet.type === 'wellness-checkin') {
    const todayCheckIns = wellnessCheckIns.filter((c) => c.date === todayIso);
    return (
      <WellnessCheckInSheet
        key={todayIso}
        language={settings.language}
        members={sheet.memberId ? members.filter(member => member.id === sheet.memberId) : members}
        defaultMemberId={sheet.memberId}
        existingCheckIns={todayCheckIns}
        onClose={onClose}
        onSubmit={onSaveCheckIn}
      />
    );
  }

  if (sheet.type === 'add-care-task') {
    return (
      <CareTaskFormSheet
        language={settings.language}
        members={members}
        defaultForMemberId={sheet.forMemberId}
        defaultDueDate={sheet.defaultDueDate}
        onClose={onClose}
        onSubmit={onAddCareTask}
      />
    );
  }

  if (sheet.type === 'sharing-permissions') {
    return (
      <SharingPermissionsSheet
        language={settings.language}
        members={members}
        initialMemberId={sheet.memberId}
        onUpdateRoleAndPermissions={onUpdateRoleAndPermissions}
        onClose={onClose}
      />
    );
  }

  if (sheet.type === 'add-appointment') {
    return (
      <AddAppointmentSheet
        todayIso={todayIso}
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultDate={sheet.defaultDate}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={(apt) => {
          onAddAppointment(apt);
          onClose();
        }}
      />
    );
  }

  if (sheet.type === 'add-reminder') {
    return (
      <ReminderFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultDate={sheet.defaultDate}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddReminder}
      />
    );
  }

  if (sheet.type === 'edit-reminder') {
    const existing = reminders.find((r) => r.id === sheet.reminderId);
    if (!existing) return null;
    return (
      <ReminderFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingReminder={existing}
        onClose={onClose}
        onSubmit={(rem) => onUpdateReminder(existing.id, rem)}
        onDelete={() => onDeleteReminder(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-vital') {
    return (
      <VitalRecordFormSheet
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        settings={settings}
        defaultMemberId={sheet.defaultMemberId}
        defaultType={sheet.defaultType}
        onClose={onClose}
        onSubmit={onAddVital}
      />
    );
  }

  if (sheet.type === 'edit-vital') {
    const existing = vitalRecords.find((v) => v.id === sheet.vitalId);
    if (!existing) return null;
    return (
      <VitalRecordFormSheet
        members={members.filter(member => member.id === existing.memberId)}
        settings={settings}
        existingRecord={existing}
        onClose={onClose}
        onSubmit={(rec) => onUpdateVital(existing.id, rec)}
        onDelete={() => onDeleteVital(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-symptom') {
    return (
      <SymptomFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddSymptom}
      />
    );
  }

  if (sheet.type === 'edit-symptom') {
    const existing = symptoms.find((s) => s.id === sheet.symptomId);
    if (!existing) return null;
    return (
      <SymptomFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingSymptom={existing}
        onClose={onClose}
        onSubmit={(sym) => onUpdateSymptom(existing.id, sym)}
        onDelete={() => onDeleteSymptom(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-allergy') {
    return (
      <AllergyFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddAllergy}
      />
    );
  }

  if (sheet.type === 'edit-allergy') {
    const existing = allergies.find((a) => a.id === sheet.allergyId);
    if (!existing) return null;
    return (
      <AllergyFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingAllergy={existing}
        onClose={onClose}
        onSubmit={(alg) => onUpdateAllergy(existing.id, alg)}
        onDelete={() => onDeleteAllergy(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-vaccination') {
    return (
      <VaccinationFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddVaccination}
      />
    );
  }

  if (sheet.type === 'edit-vaccination') {
    const existing = vaccinations.find((v) => v.id === sheet.vaccinationId);
    if (!existing) return null;
    return (
      <VaccinationFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingVaccination={existing}
        onClose={onClose}
        onSubmit={(vac) => onUpdateVaccination(existing.id, vac)}
        onDelete={() => onDeleteVaccination(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-health-history') {
    return (
      <HealthHistoryFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddHealthHistory}
      />
    );
  }

  if (sheet.type === 'edit-health-history') {
    const existing = healthHistory.find((h) => h.id === sheet.historyId);
    if (!existing) return null;
    return (
      <HealthHistoryFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingItem={existing}
        onClose={onClose}
        onSubmit={(item) => onUpdateHealthHistory(existing.id, item)}
        onDelete={() => onDeleteHealthHistory(existing.id)}
      />
    );
  }

  if (sheet.type === 'add-document') {
    return (
      <MedicalDocumentFormSheet
        language={settings.language}
        members={sheet.defaultMemberId ? members.filter(member => member.id === sheet.defaultMemberId) : members}
        defaultMemberId={sheet.defaultMemberId}
        onClose={onClose}
        onSubmit={onAddDocument}
      />
    );
  }

  if (sheet.type === 'edit-document') {
    const existing = medicalDocuments.find((d) => d.id === sheet.documentId);
    if (!existing) return null;
    return (
      <MedicalDocumentFormSheet
        language={settings.language}
        members={members.filter(member => member.id === existing.memberId)}
        existingDocument={existing}
        onClose={onClose}
        onSubmit={(doc) => onUpdateDocument(existing.id, doc)}
        onDelete={() => onDeleteDocument(existing.id)}
      />
    );
  }

  if (sheet.type === 'refills') {
    const sorted = [...medications].sort(
      (a, b) => a.remainingUnits - b.remainingUnits
    );
    return (
      <BottomSheet
        open
        onClose={onClose}
        title={ext.stockRefillsTitle}
        subtitle={ext.stockRefillsSub}
      >
        <div className="space-y-3">
          {sorted.length === 0 ? (
            <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] p-6 text-center rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12">
              {ext.noMedsTracked}
            </p>
          ) : (
            sorted.map((med) => {
              const owner = members.find((m) => m.id === med.memberId);
              const low = isLowStock(med);
              const daysLeft = estimateDaysRemaining(med);
              return (
                <div
                  key={med.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                        {med.name} · {med.dosage}
                      </p>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                        {owner?.name} ·{' '}
                        <span
                          className={
                            low
                              ? 'font-semibold text-[#B83D4C] dark:text-[#FFB3AC]'
                              : ''
                          }
                        >
                          {med.remainingUnits}/{med.totalUnits} {med.unitLabel}{' '}
                          {ext.leftShort}
                        </span>
                        {daysLeft !== null && ` (${ext.daysLeft(daysLeft)})`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenSheet({ type: 'edit-medication', medId: med.id })
                      }
                      className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] min-h-[32px] px-2"
                    >
                      {ext.edit}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(med.id, -1)}
                        aria-label={`-1 ${med.name}`}
                        className="min-w-[38px] min-h-[38px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(med.id, 1)}
                        aria-label={`+1 ${med.name}`}
                        className="min-w-[38px] min-h-[38px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRefillMedication(med.id)}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        low
                          ? 'bg-[#D95765] text-white hover:bg-[#C54856]'
                          : 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{ext.refillFullPack}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </BottomSheet>
    );
  }

  if (sheet.type === 'appointment-detail') {
    const apt = appointments.find((a) => a.id === sheet.aptId);
    if (!apt) return null;
    const owner = members.find((m) => m.id === apt.memberId);

    return (
      <BottomSheet
        open
        onClose={onClose}
        title={apt.title}
        subtitle={`${owner?.name ?? strings.tabs.family} · ${apt.specialty}`}
      >
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-2.5 text-sm">
            <div className="flex items-center gap-2.5 text-[#302629] dark:text-[#FFF6F1]">
              <Clock className="w-4 h-4 text-[#D95765] dark:text-[#F28B83] shrink-0" />
              <span className="font-semibold tabular-nums">
                {apt.date} {ext.atWord} {apt.time}
              </span>
            </div>
            {apt.doctor && (
              <div className="flex items-center gap-2.5 text-[#302629] dark:text-[#FFF6F1]">
                <Stethoscope className="w-4 h-4 text-[#D95765] dark:text-[#F28B83] shrink-0" />
                <span>{apt.doctor}</span>
              </div>
            )}
            {apt.location && (
              <div className="flex items-center gap-2.5 text-[#6A5B60] dark:text-[#D2C0C5]">
                <MapPin className="w-4 h-4 text-[#F28B83] shrink-0" />
                <span>{apt.location}</span>
              </div>
            )}
            {apt.notes && (
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] pt-2 border-t border-[#302629]/7 dark:border-white/10 leading-relaxed">
                {apt.notes}
              </p>
            )}
          </div>

          {apt.prepChecklist.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-2.5">
                {ext.visitPrepChecklist}
              </h3>
              <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
                {apt.prepChecklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePrepItem(apt.id, item.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-start hover:bg-[#FFF7F2]/60 dark:hover:bg-[#34282C]/60 transition-colors min-h-[48px]"
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                        item.done
                          ? 'bg-[#D95765] border-[#D95765] text-white'
                          : 'border-[#F28B83] bg-white dark:bg-[#261E21] text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <span
                      className={`text-sm ${
                        item.done
                          ? 'line-through text-[#6A5B60] dark:text-[#D2C0C5]'
                          : 'text-[#302629] dark:text-[#FFF6F1]'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    );
  }

  if (sheet.type === 'member-detail') {
    const member = members.find((m) => m.id === sheet.memberId);
    if (!member) return null;
    const memberMeds = medications.filter((m) => m.memberId === member.id);
    const todayCheckIn = wellnessCheckIns.find(
      (c) => c.memberId === member.id && c.date === todayIso
    );

    const memberMeta = [
      member.relationship,
      member.age > 0 ? `${ext.age} ${member.age}` : '',
      member.bloodType ? `${ext.blood} ${member.bloodType}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    return (
      <BottomSheet
        open
        onClose={onClose}
        title={member.name}
        subtitle={memberMeta}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12">
            <div className="flex items-center gap-3.5 min-w-0">
              <MemberAvatar member={member} size="lg" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                  {member.primaryDoctor || '—'}
                </p>
                {member.pharmacy && (
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate">
                    {member.pharmacy}
                  </p>
                )}
                {member.emergencyPhone && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC] mt-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5" />
                    {member.emergencyPhone}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenSheet({ type: 'edit-member', memberId: member.id })
              }
              aria-label={ext.editMemberTitle(member.name)}
              className="min-w-[42px] min-h-[42px] rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] flex items-center justify-center shrink-0 hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]"
            >
              <Pencil className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
                {strings.todaysCheckIn}
              </p>
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-0.5">
                {todayCheckIn
                  ? `${ext.moods[todayCheckIn.mood]} · ${ext.energy} ${todayCheckIn.energy}/5 · ${todayCheckIn.hydrationCups} ${ext.cups}`
                  : ext.noCheckInToday}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenSheet({ type: 'wellness-checkin', memberId: member.id })
              }
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{todayCheckIn ? ext.update : ext.log}</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#302629] dark:text-[#FFF6F1]">
              <ShieldAlert className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
              <span>{ext.allergiesSensitivities}</span>
            </div>
            <p className="text-sm text-[#302629] dark:text-[#FFF6F1]">
              {member.allergies.length > 0
                ? member.allergies.join(', ')
                : ext.noKnownAllergies}
            </p>
            {member.careNote && (
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] pt-1">
                {member.careNote}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {ext.individualMedications(memberMeds.length)}
              </h3>
              <button
                type="button"
                onClick={() =>
                  onOpenSheet({
                    type: 'add-medication',
                    defaultMemberId: member.id,
                  })
                }
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline"
              >
                + {strings.addMed}
              </button>
            </div>
            {memberMeds.length === 0 ? (
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12">
                {ext.noActiveMeds}
              </p>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
                {memberMeds.map((med) => (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() =>
                      onOpenSheet({ type: 'medication-detail', medId: med.id })
                    }
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-start hover:bg-[#FFF7F2]/60 dark:hover:bg-[#34282C]/60 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Pill className="w-4 h-4 text-[#D95765] dark:text-[#F28B83] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                          {med.name} · {med.dosage}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate tabular-nums">
                          {formatScheduleSummary(med, settings.language)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums shrink-0">
                      {med.remainingUnits} {ext.leftShort}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                onJumpToMemberSchedule(member.id);
                onClose();
              }}
              className="flex-1 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856] transition-colors"
            >
              {ext.switchToMember(member.name)}
            </button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  return null;
}

function AddAppointmentSheet({
  todayIso,
  language,
  members,
  defaultDate,
  defaultMemberId,
  onClose,
  onSubmit,
}: {
  todayIso: string;
  language: AppSettings['language'];
  members: FamilyMember[];
  defaultDate?: string;
  defaultMemberId?: string;
  onClose: () => void;
  onSubmit: (apt: Omit<Appointment, 'id'>) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);

  const [memberId, setMemberId] = useState(
    defaultMemberId && defaultMemberId !== 'all'
      ? defaultMemberId
      : members[0]?.id ?? ''
  );
  const [title, setTitle] = useState('');
  const [doctor, setDoctor] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [chosenDate, setDate] = useState<string | undefined>(defaultDate);
  const date = chosenDate ?? todayIso;
  const [time, setTime] = useState('10:00 AM');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(ext.errAptTitle);
      return;
    }
    if (!date) {
      setError(ext.errAptDate);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      title: title.trim(),
      doctor:
        doctor.trim() ||
        members.find((m) => m.id === memberId)?.primaryDoctor ||
        '',
      specialty: specialty.trim() || strings.tabs.health,
      date,
      time: time.trim() || '10:00 AM',
      location: location.trim(),
      notes: '',
      prepChecklist: [],
    });
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={ext.bookAppointmentTitle}
      subtitle={ext.bookAppointmentSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <p
            role="alert"
            className="p-3 rounded-2xl bg-[#FFE7E3] dark:bg-[#49252B] border border-[#D95765]/30 text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]"
          >
            {error}
          </p>
        )}

        <div>
          <label htmlFor="apt-member" className={LABEL_CLASS}>
            {ext.familyMember}
          </label>
          <select
            id="apt-member"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className={INPUT_CLASS}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="apt-title" className={LABEL_CLASS}>
            {ext.visitTitle}
          </label>
          <input
            id="apt-title"
            type="text"
            required
            placeholder="..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="apt-date" className={LABEL_CLASS}>
              {ext.date}
            </label>
            <input
              id="apt-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="apt-time" className={LABEL_CLASS}>
              {ext.time}
            </label>
            <input
              id="apt-time"
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="apt-doctor" className={LABEL_CLASS}>
              {ext.doctor}
            </label>
            <input
              id="apt-doctor"
              type="text"
              placeholder="..."
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="apt-specialty" className={LABEL_CLASS}>
              {ext.specialty}
            </label>
            <input
              id="apt-specialty"
              type="text"
              placeholder="..."
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="apt-loc" className={LABEL_CLASS}>
            {ext.clinicLocation}
          </label>
          <input
            id="apt-loc"
            type="text"
            placeholder="..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="pt-2 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]"
          >
            {strings.cancel}
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
          >
            {ext.saveVisit}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
