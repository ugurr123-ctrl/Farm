import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Accessibility,
  Activity,
  AlarmClock,
  CalendarPlus,
  Check,
  ChevronRight,
  Clock,
  FileHeart,
  HeartPulse,
  History,
  KeyRound,
  Lock,
  MapPin,
  Moon,
  Pill,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  SkipForward,
  Smartphone,
  Sparkles,
  Sun,
  Sunset,
  Thermometer,
  Users,
} from 'lucide-react';
import {
  Appointment,
  AppLanguage,
  AppSettings,
  DoseStatus,
  FamilyCircle,
  FamilyMember,
  Medication,
  MedicationRecord,
  ScheduledDoseSlot,
  SharedCareTask,
  TimeOfDay,
  VitalRecord,
  WellnessCheckIn,
} from '../types/famivelle';
import { HERO_FAMILY_ILLUSTRATION, PLAN_LIMITS } from '../data/sampleData';
import { isLowStock, TODAY_ISO } from '../utils/medicationHelpers';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getCharacterStrings } from '../utils/characterI18n';
import { getConnectStrings } from '../utils/connectI18n';
import { getPlanStrings } from '../utils/planI18n';
import { CHARACTER_CATALOG } from './CharacterAvatarArt';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MemberAvatar } from './MemberAvatar';
import { ProgressRing } from './ProgressRing';

interface TodayViewProps {
  members: FamilyMember[];
  settings: AppSettings;
  familyCircle: FamilyCircle;
  medications: Medication[];
  doseSlots: ScheduledDoseSlot[];
  medicationHistory: MedicationRecord[];
  wellnessCheckIns: WellnessCheckIn[];
  careTasks: SharedCareTask[];
  appointments: Appointment[];
  vitalRecords: VitalRecord[];
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  onMarkDoseTaken: (slot: ScheduledDoseSlot) => void;
  onMarkDoseSkipped: (slot: ScheduledDoseSlot) => void;
  onOpenSnoozeSlot: (slot: ScheduledDoseSlot) => void;
  onUndoRecord: (recordId: string) => void;
  onLogPrnDose: (med: Medication) => void;
  onInspectMedication: (med: Medication, focusedTime24?: string) => void;
  onInspectAppointment: (apt: Appointment) => void;
  onOpenAddMember: () => void;
  onOpenInviteSheet: (tab?: 'share' | 'join') => void;
  onOpenHealthSync: () => void;
  onEnterSeniorMode: () => void;
  onOpenAddMedication: () => void;
  onOpenAddAppointment: () => void;
  onOpenAddSymptom: () => void;
  onOpenRefillSheet: () => void;
  onOpenHistorySheet: () => void;
  onOpenCheckIn: (memberId?: string) => void;
  onToggleCareTask: (taskId: string) => void;
  onOpenAddTask: (memberId?: string) => void;
  onOpenSettings: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onJumpToCalendar: () => void;
  onJumpToFamily: () => void;
  onJumpToHealth: (memberId?: string) => void;
  onOpenProfileGate: () => void;
  onOpenPlanSheet: () => void;
}

const TIME_SECTIONS: {
  key: TimeOfDay;
  label: string;
  windowLabel: string;
  icon: typeof Sun;
}[] = [
  { key: 'morning', label: 'Morning', windowLabel: '12:00 AM – 11:59 AM', icon: Sun },
  { key: 'afternoon', label: 'Afternoon', windowLabel: '12:00 PM – 4:59 PM', icon: Sunset },
  { key: 'evening', label: 'Evening', windowLabel: '5:00 PM – 11:59 PM', icon: Moon },
];

function formatShortDate(dateStr: string, locale: string) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return {
    month: d.toLocaleDateString(locale, { month: 'short' }),
    day: String(day),
    weekday: d.toLocaleDateString(locale, { weekday: 'short' }),
  };
}

export function TodayView({
  members,
  settings,
  familyCircle,
  medications,
  doseSlots,
  medicationHistory,
  wellnessCheckIns,
  careTasks,
  appointments,
  vitalRecords,
  selectedMemberId,
  onSelectMember,
  onMarkDoseTaken,
  onMarkDoseSkipped,
  onOpenSnoozeSlot,
  onUndoRecord,
  onLogPrnDose,
  onInspectMedication,
  onInspectAppointment,
  onOpenAddMember,
  onOpenInviteSheet,
  onOpenHealthSync,
  onEnterSeniorMode,
  onOpenAddMedication,
  onOpenAddAppointment,
  onOpenAddSymptom,
  onOpenRefillSheet,
  onOpenHistorySheet,
  onOpenCheckIn,
  onToggleCareTask,
  onOpenAddTask,
  onOpenSettings,
  onChangeLanguage,
  onJumpToCalendar,
  onJumpToFamily,
  onJumpToHealth,
  onOpenProfileGate,
  onOpenPlanSheet,
}: TodayViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | DoseStatus>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const cStr = getConnectStrings(settings.language);
  const pStr = getPlanStrings(settings.language);
  const caregiverDisplayName = settings.caregiverName.trim();
  const todayDateLabel = useMemo(() => {
    const [y, m, d] = TODAY_ISO.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(strings.locale, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }, [strings.locale]);

  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const scopedSlots = useMemo(() => {
    if (selectedMemberId === 'all') return doseSlots;
    return doseSlots.filter((s) => s.medication.memberId === selectedMemberId);
  }, [doseSlots, selectedMemberId]);

  const prnMedications = useMemo(() => {
    const list = medications.filter((m) => m.scheduleType === 'as_needed');
    if (selectedMemberId === 'all') return list;
    return list.filter((m) => m.memberId === selectedMemberId);
  }, [medications, selectedMemberId]);

  const takenCount = scopedSlots.filter((s) => s.status === 'taken').length;
  const snoozedCount = scopedSlots.filter((s) => s.status === 'snoozed').length;
  const skippedCount = scopedSlots.filter((s) => s.status === 'skipped').length;
  const pendingCount = scopedSlots.filter((s) => s.status === 'pending').length;
  const totalCount = scopedSlots.length;
  const remainingCount = pendingCount + snoozedCount;

  const nextSlot = useMemo(
    () =>
      scopedSlots.find((s) => s.status === 'snoozed') ??
      scopedSlots.find((s) => s.status === 'pending'),
    [scopedSlots]
  );

  const visibleSlots = useMemo(() => {
    if (statusFilter === 'all') return scopedSlots;
    return scopedSlots.filter((s) => s.status === statusFilter);
  }, [scopedSlots, statusFilter]);

  const upcomingAppointments = useMemo(() => {
    const filtered =
      selectedMemberId === 'all'
        ? appointments
        : appointments.filter((a) => a.memberId === selectedMemberId);
    return [...filtered]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
  }, [appointments, selectedMemberId]);

  const lowSupplyCount = useMemo(
    () => medications.filter((m) => isLowStock(m)).length,
    [medications]
  );

  const todayPrnRecords = useMemo(
    () =>
      medicationHistory.filter(
        (r) =>
          r.date === TODAY_ISO &&
          r.scheduledTime === 'PRN' &&
          (selectedMemberId === 'all' || r.memberId === selectedMemberId)
      ),
    [medicationHistory, selectedMemberId]
  );

  const todayCheckIns = useMemo(() => {
    const todayOnly = wellnessCheckIns.filter((c) => c.date === TODAY_ISO);
    if (selectedMemberId === 'all') return todayOnly;
    return todayOnly.filter((c) => c.memberId === selectedMemberId);
  }, [wellnessCheckIns, selectedMemberId]);

  const openTasks = useMemo(() => {
    const filtered =
      selectedMemberId === 'all'
        ? careTasks
        : careTasks.filter(
            (t) =>
              t.forMemberId === selectedMemberId ||
              t.assignedToId === selectedMemberId
          );
    return filtered.filter((t) => !t.completed).slice(0, 3);
  }, [careTasks, selectedMemberId]);

  const activeMember =
    selectedMemberId === 'all' ? null : memberById[selectedMemberId];

  const isSolo = settings.planTier === 'solo' && members.length <= 1;
  const atPlanLimit = members.length >= PLAN_LIMITS[settings.planTier];

  return (
    <div className="space-y-6 pb-8">
      {/* Top Greeting Header */}
      <header className="flex items-center justify-between gap-3 pt-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC] tracking-tight">
            <span>Famivelle · {todayDateLabel}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenPlanSheet}
              className="hover:underline tabular-nums"
            >
              {pStr.plans[settings.planTier].name} ({members.length}/
              {PLAN_LIMITS[settings.planTier]})
            </button>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-0.5 truncate">
            {activeMember
              ? strings.todayHeadingFor(activeMember.name)
              : caregiverDisplayName
                ? `${strings.greetingAfternoon}, ${caregiverDisplayName}`
                : strings.greetingAfternoon}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfileGate}
            title={pStr.switchProfileBtn}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] text-xs font-semibold hover:border-[#F28B83] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
          >
            {activeMember ? (
              <MemberAvatar member={activeMember} size="xs" />
            ) : (
              <Users className="w-4 h-4 text-[#D95765] dark:text-[#F28B83] shrink-0" />
            )}
            <span className="hidden sm:inline">{pStr.switchProfileBtn}</span>
          </button>
          <LanguageSwitcher
            language={settings.language}
            onChangeLanguage={onChangeLanguage}
            ariaLabel={strings.languagePreference}
          />
          <button
            type="button"
            onClick={onEnterSeniorMode}
            title={strings.seniorMode}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/12 text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
          >
            <Accessibility className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{cStr.seniorViewShort}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={strings.settings}
            title={strings.settings}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] flex items-center justify-center hover:border-[#F28B83] active:scale-[0.98] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Hero Focal Anchor: Family Illustration + Live Daily Care Progress */}
      <section
        aria-label={strings.householdProgress}
        className="rounded-[28px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_6px_28px_rgba(48,38,41,0.04)] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="relative lg:col-span-6 h-48 sm:h-56 lg:h-auto lg:min-h-[236px] bg-[#FFE8D8] dark:bg-[#34282C] overflow-hidden">
            {!heroImgError ? (
              <img
                src={HERO_FAMILY_ILLUSTRATION}
                alt="Warm family care illustration"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FFD4B8] via-[#FFE6D6] to-[#FFF7F2] dark:from-[#3A282D] dark:via-[#2E2226] dark:to-[#261E21]">
                <HeartIllustrationFallback />
                <p className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] mt-2">
                  Famivelle
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
            {members.length === 0 ? (
              <div className="flex flex-col justify-between h-full gap-4">
                <div>
                  <p className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
                    {strings.familyProfiles}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] mt-1 leading-snug">
                    {charStr.emptyFamilyTitle}
                  </h2>
                  <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] mt-1.5 leading-relaxed">
                    {charStr.emptyFamilyDesc}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#302629]/8 dark:border-white/10 flex-wrap">
                  <div className="flex items-center -space-x-2 rtl:space-x-reverse">
                    {[
                      CHARACTER_CATALOG[0],
                      CHARACTER_CATALOG[1],
                      CHARACTER_CATALOG[12],
                      CHARACTER_CATALOG[20],
                    ].map((ch) => (
                      <MemberAvatar
                        key={ch.id}
                        member={{
                          name: ch.label,
                          avatarUrl: ch.avatarUrl,
                          avatarBg: ch.avatarBg,
                          accentColor: ch.accentColor,
                        }}
                        size="sm"
                        className="ring-2 ring-white dark:ring-[#261E21]"
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAddMember}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-2xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{charStr.addFirstMember}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                      {activeMember
                        ? strings.memberScheduleFor(activeMember.name)
                        : strings.householdProgress}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] mt-1 leading-snug">
                      {totalCount === 0
                        ? strings.noTimedDoses
                        : remainingCount === 0
                          ? strings.allDosesHandled
                          : strings.dosesTakenCount(takenCount, totalCount)}
                    </h2>
                    <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] mt-1.5 leading-relaxed">
                      {nextSlot ? (
                        <>
                          {nextSlot.status === 'snoozed'
                            ? `${strings.snoozedDose}: `
                            : `${strings.nextUp}: `}
                          <strong className="font-semibold text-[#302629] dark:text-[#FFF6F1]">
                            {nextSlot.medication.name}
                          </strong>{' '}
                          · {memberById[nextSlot.medication.memberId]?.name} ·{' '}
                          <span className="tabular-nums font-medium text-[#302629] dark:text-[#FFF6F1]">
                            {nextSlot.status === 'snoozed' && nextSlot.record?.snoozedUntil
                              ? nextSlot.record.snoozedUntil
                              : nextSlot.scheduledTimeLabel}
                          </span>
                        </>
                      ) : (
                        strings.everyoneOnTrack
                      )}
                    </p>
                  </div>

                  <ProgressRing completed={takenCount} total={totalCount} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#302629]/8 dark:border-white/10 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="tabular-nums font-semibold text-[#302629] dark:text-[#FFF6F1]">
                      {pendingCount} {strings.due.toLowerCase()}
                    </span>
                    {snoozedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
                          {snoozedCount} {strings.snoozed.toLowerCase()}
                        </span>
                      </>
                    )}
                    {skippedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {skippedCount} {strings.skipped.toLowerCase()}
                        </span>
                      </>
                    )}
                    {lowSupplyCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={onOpenRefillSheet}
                          className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline focus-visible:outline-2 focus-visible:outline-[#D95765] rounded"
                        >
                          {strings.lowStockLabel(lowSupplyCount)}
                        </button>
                      </>
                    )}
                  </div>
                  {nextSlot && (
                    <button
                      type="button"
                      onClick={() => onMarkDoseTaken(nextSlot)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {strings.take} {nextSlot.medication.name}
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Family Profiles Selector Strip — Hidden in Solo mode */}
      {!isSolo && (
      <section aria-label={strings.familyProfiles}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
            {strings.familyProfiles}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenInviteSheet('share')}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{cStr.inviteCodeBtn}</span>
              <span className="font-mono text-[11px] opacity-85">
                · {familyCircle.inviteCode}
              </span>
            </button>
            {selectedMemberId !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectMember('all')}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2"
              >
                {strings.showWholeFamily}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-stretch gap-3 pb-1">
          {members.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectMember('all')}
              aria-pressed={selectedMemberId === 'all'}
              className={`flex flex-col items-center justify-center min-w-[82px] min-h-[104px] px-3 py-3 rounded-3xl border transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                selectedMemberId === 'all'
                  ? 'bg-[#D95765] text-white border-[#D95765] shadow-sm shadow-[#D95765]/25'
                  : 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83]'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center font-display text-sm font-semibold ${
                  selectedMemberId === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FFD4B8]/60 dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1]'
                }`}
              >
                {strings.all}
              </div>
              <span className="text-xs font-semibold mt-2 whitespace-nowrap">
                {strings.everyone}
              </span>
              <span
                className={`text-[11px] tabular-nums mt-0.5 ${
                  selectedMemberId === 'all'
                    ? 'text-white/85'
                    : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                }`}
              >
                {doseSlots.filter((s) => s.status === 'taken').length}/{doseSlots.length}
              </span>
            </button>
          )}

          {members.map((member) => {
            const memberSlots = doseSlots.filter(
              (s) => s.medication.memberId === member.id
            );
            const memberTaken = memberSlots.filter((s) => s.status === 'taken').length;
            const isSelected = selectedMemberId === member.id;

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onSelectMember(isSelected ? 'all' : member.id)}
                aria-pressed={isSelected}
                className={`flex flex-col items-center justify-center min-w-[88px] min-h-[104px] px-3 py-3 rounded-3xl border transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                  isSelected
                    ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765] shadow-sm'
                    : 'bg-white dark:bg-[#261E21] border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83]'
                }`}
              >
                <MemberAvatar member={member} size="md" active={isSelected} />
                <span className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mt-2 whitespace-nowrap">
                  {member.name}
                </span>
                <span className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums mt-0.5">
                  {memberSlots.length > 0
                    ? `${memberTaken}/${memberSlots.length} ${ext.takenShort}`
                    : ext.noDoses}
                </span>
              </button>
            );
          })}

          {/* Always-Accessible Add Family Member Card (or Plan Upgrade when at limit) */}
          <button
            type="button"
            onClick={onOpenAddMember}
            className="flex flex-col items-center justify-center min-w-[92px] min-h-[104px] px-3 py-3 rounded-3xl border border-dashed border-[#D95765]/50 bg-[#FFF1E8]/60 dark:bg-[#261E21] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] hover:border-[#D95765] transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95765]"
          >
            <span className="w-12 h-12 rounded-full bg-[#D95765]/12 dark:bg-[#49252B] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center">
              {atPlanLimit ? (
                <Lock className="w-5 h-5" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
            </span>
            <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] mt-2 whitespace-nowrap">
              {atPlanLimit ? pStr.upgradeToAddTile : strings.addMember}
            </span>
            <span className="text-[10px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 whitespace-nowrap tabular-nums">
              {atPlanLimit
                ? `${members.length}/${PLAN_LIMITS[settings.planTier]}`
                : `${CHARACTER_CATALOG.length}+`}
            </span>
          </button>
        </div>
      </section>
      )}

      {/* Connected Family Health & Heart Rate Overview */}
      <section
        aria-label={isSolo ? pStr.soloHealthTitle : cStr.familyLiveHealthTitle}
        className="rounded-[26px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] inline-flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#D95765] dark:text-[#F28B83] shrink-0" />
              <span>
                {isSolo ? pStr.soloHealthTitle : cStr.familyLiveHealthTitle}
              </span>
            </h2>
            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {isSolo ? pStr.soloHealthSub : cStr.familyLiveHealthSub}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenHealthSync}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              settings.healthSync.connected
                ? 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] border border-[#D95765]/25'
                : 'bg-[#D95765] text-white hover:bg-[#C54856] shadow-xs'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>
              {settings.healthSync.connected && settings.healthSync.provider
                ? `${cStr.sourceLabels[settings.healthSync.provider]} · ${cStr.phoneHealthConnected}`
                : cStr.phoneHealthNotConnected}
            </span>
          </button>
        </div>

        {(() => {
          const displayedMembers = (
            activeMember ? [activeMember] : members
          ).filter((m) => m.sharesVitals !== false);

          const hasAnyVital = displayedMembers.some((m) =>
            vitalRecords.some((r) => r.memberId === m.id)
          );

          if (displayedMembers.length === 0 || !hasAnyVital) {
            return (
              <div className="p-4 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/7 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed max-w-xl">
                  {cStr.noVitalsSharedYet}
                </p>
                <button
                  type="button"
                  onClick={onOpenHealthSync}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white dark:bg-[#261E21] border border-[#D95765]/30 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] whitespace-nowrap"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>{cStr.phoneHealthNotConnected}</span>
                </button>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {displayedMembers.map((member) => {
                const memberVitals = vitalRecords
                  .filter((r) => r.memberId === member.id)
                  .sort((a, b) => b.date.localeCompare(a.date));
                const latestHr = memberVitals.find((r) => r.type === 'heart_rate');
                const latestBp = memberVitals.find((r) => r.type === 'blood_pressure');
                const latestTemp = memberVitals.find((r) => r.type === 'temperature');
                const latestSource =
                  latestHr?.source ?? latestBp?.source ?? latestTemp?.source;

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => onJumpToHealth(member.id)}
                    className="p-3.5 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83] text-start transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MemberAvatar member={member} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                            {member.name}
                          </p>
                          <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                            {cStr.connectionBadges[member.connectionStatus ?? 'connected']}
                          </p>
                        </div>
                      </div>
                      {latestSource && (
                        <span className="text-[10px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC] bg-[#FFF1E8] dark:bg-[#34282C] px-2 py-0.5 rounded-lg shrink-0">
                          {cStr.sourceLabels[latestSource]}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-2 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/6 dark:border-white/8">
                        <p className="text-[10px] text-[#6A5B60] dark:text-[#D2C0C5] inline-flex items-center gap-1 truncate">
                          <HeartPulse className="w-3 h-3 text-[#D95765] shrink-0" />
                          <span className="truncate">{strings.vitals.heart_rate}</span>
                        </p>
                        <p className="font-display text-sm font-bold text-[#302629] dark:text-[#FFF6F1] mt-0.5 tabular-nums">
                          {latestHr ? `${latestHr.value}` : '—'}
                          {latestHr && (
                            <span className="text-[10px] font-sans font-normal text-[#6A5B60] dark:text-[#D2C0C5] ms-0.5">
                              {latestHr.unit}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="p-2 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/6 dark:border-white/8">
                        <p className="text-[10px] text-[#6A5B60] dark:text-[#D2C0C5] inline-flex items-center gap-1 truncate">
                          <Activity className="w-3 h-3 text-[#D95765] shrink-0" />
                          <span className="truncate">{strings.vitals.blood_pressure}</span>
                        </p>
                        <p className="font-display text-sm font-bold text-[#302629] dark:text-[#FFF6F1] mt-0.5 tabular-nums">
                          {latestBp
                            ? `${latestBp.value}/${latestBp.secondaryValue ?? 0}`
                            : '—'}
                        </p>
                      </div>

                      <div className="p-2 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/6 dark:border-white/8">
                        <p className="text-[10px] text-[#6A5B60] dark:text-[#D2C0C5] inline-flex items-center gap-1 truncate">
                          <Thermometer className="w-3 h-3 text-[#D95765] shrink-0" />
                          <span className="truncate">{strings.vitals.temperature}</span>
                        </p>
                        <p className="font-display text-sm font-bold text-[#302629] dark:text-[#FFF6F1] mt-0.5 tabular-nums">
                          {latestTemp ? `${latestTemp.value}${latestTemp.unit}` : '—'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })()}
      </section>

      {/* Main Content Split on Desktop / Stacked Flow on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Primary Column: Daily Medication Schedule */}
        <section
          aria-label="Daily medication schedule"
          className="lg:col-span-7 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.medicationSchedule}
              </h2>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {strings.scheduleHint}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenHistorySheet}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors whitespace-nowrap"
            >
              <History className="w-3.5 h-3.5" />
              <span>{strings.history}</span>
            </button>
          </div>

          {/* Interactive Status Filter Controls */}
          <div
            role="group"
            aria-label={strings.medicationSchedule}
            className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#2E2428] border border-[#302629]/6 dark:border-white/8"
          >
            {(
              [
                { id: 'all', label: `${strings.all} (${totalCount})` },
                { id: 'pending', label: `${strings.due} (${pendingCount})` },
                { id: 'taken', label: `${strings.taken} (${takenCount})` },
                { id: 'snoozed', label: `${strings.snoozed} (${snoozedCount})` },
                { id: 'skipped', label: `${strings.skipped} (${skippedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 tabular-nums ${
                  statusFilter === opt.id
                    ? 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                    : 'text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {visibleSlots.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-8 text-center">
              <p className="font-display text-base font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {statusFilter === 'pending'
                  ? strings.allDosesHandled
                  : strings.noTimedDoses}
              </p>
              <button
                type="button"
                onClick={
                  statusFilter !== 'all'
                    ? () => setStatusFilter('all')
                    : onOpenAddMedication
                }
                className="mt-4 inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-sm font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors"
              >
                {statusFilter !== 'all' ? strings.all : strings.addMedication}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {TIME_SECTIONS.map(({ key, windowLabel, icon: TimeIcon }) => {
                const groupSlots = visibleSlots.filter((s) => s.timeOfDay === key);
                if (groupSlots.length === 0) return null;
                const sectionLabel =
                  key === 'morning'
                    ? strings.morning
                    : key === 'afternoon'
                      ? strings.afternoon
                      : strings.evening;

                return (
                  <div
                    key={key}
                    className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_2px_16px_rgba(48,38,41,0.03)] overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFFBF8] dark:bg-[#2E2428] border-b border-[#302629]/6 dark:border-white/8">
                      <div className="flex items-center gap-2">
                        <TimeIcon className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                        <h3 className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {sectionLabel}
                        </h3>
                      </div>
                      <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                        {windowLabel}
                      </span>
                    </div>

                    <div className="divide-y divide-[#302629]/7 dark:divide-white/8">
                      {groupSlots.map((slot) => {
                        const med = slot.medication;
                        const owner = memberById[med.memberId];
                        const lowStock = isLowStock(med);
                        const isTaken = slot.status === 'taken';
                        const isSnoozed = slot.status === 'snoozed';
                        const isSkipped = slot.status === 'skipped';

                        return (
                          <div
                            key={slot.slotKey}
                            className="px-4 sm:px-5 py-3.5 hover:bg-[#FFF7F2]/60 dark:hover:bg-[#2E2428]/70 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              {/* Tactile primary status circle >= 44px */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (isTaken && slot.record) {
                                    onUndoRecord(slot.record.id);
                                  } else {
                                    onMarkDoseTaken(slot);
                                  }
                                }}
                                aria-label={
                                  isTaken
                                    ? `Undo taking ${med.name}`
                                    : `Mark ${med.name} as taken`
                                }
                                aria-pressed={isTaken}
                                className="min-w-[44px] min-h-[44px] -ml-1 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#D95765] shrink-0"
                              >
                                <motion.span
                                  whileTap={{ scale: 0.86 }}
                                  transition={{ duration: 0.14 }}
                                  className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                                    isTaken
                                      ? 'bg-[#D95765] border-[#D95765] text-white'
                                      : isSnoozed
                                        ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765] text-[#D95765] dark:text-[#FFB3AC]'
                                        : isSkipped
                                          ? 'bg-[#F5ECE8] dark:bg-[#34282C] border-[#847479] text-[#6A5B60] dark:text-[#D2C0C5]'
                                          : 'bg-white dark:bg-[#261E21] border-[#F28B83] text-transparent hover:border-[#D95765]'
                                  }`}
                                >
                                  {isSnoozed ? (
                                    <AlarmClock className="w-3.5 h-3.5" strokeWidth={2.4} />
                                  ) : isSkipped ? (
                                    <SkipForward className="w-3.5 h-3.5" strokeWidth={2.4} />
                                  ) : (
                                    <Check className="w-4 h-4" strokeWidth={2.6} />
                                  )}
                                </motion.span>
                              </button>

                              {/* Clickable detail area */}
                              <div className="flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onInspectMedication(med, slot.scheduledTime24)
                                  }
                                  className="w-full flex items-start justify-between gap-3 text-left py-0.5 focus-visible:outline-2 focus-visible:outline-[#D95765] rounded-xl"
                                >
                                  <div className="min-w-0">
                                    <p
                                      className={`text-[15px] font-semibold truncate transition-colors ${
                                        isTaken || isSkipped
                                          ? 'line-through text-[#6A5B60] dark:text-[#D2C0C5]/75'
                                          : 'text-[#302629] dark:text-[#FFF6F1]'
                                      }`}
                                    >
                                      {med.name}
                                    </p>
                                    <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate">
                                      <span>{med.dosage}</span>
                                      <span aria-hidden="true"> · </span>
                                      <span>{owner?.name ?? strings.tabs.family}</span>
                                      <span aria-hidden="true"> · </span>
                                      <span>
                                        {isTaken && slot.record
                                          ? ext.takenAt(slot.record.recordedAtLabel)
                                          : isSnoozed && slot.record?.snoozedUntil
                                            ? ext.snoozedUntil(slot.record.snoozedUntil)
                                            : isSkipped
                                              ? ext.skippedToday
                                              : med.instructions}
                                      </span>
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2.5 shrink-0">
                                    <div className="text-end">
                                      <span className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                                        {slot.scheduledTimeLabel}
                                      </span>
                                      <span
                                        className={`block text-[11px] tabular-nums mt-0.5 ${
                                          lowStock
                                            ? 'font-semibold text-[#B83D4C] dark:text-[#FFB3AC]'
                                            : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                                        }`}
                                      >
                                        {med.remainingUnits} {med.unitLabel} {ext.leftShort}
                                      </span>
                                    </div>
                                    {owner && <MemberAvatar member={owner} size="xs" />}
                                  </div>
                                </button>

                                {/* Inline Dose Action Bar (Take / Snooze / Skip / Undo) */}
                                <div className="flex flex-wrap items-center gap-2 mt-2">
                                  {(slot.status === 'pending' || isSnoozed) && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => onMarkDoseTaken(slot)}
                                        className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>{strings.take}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onOpenSnoozeSlot(slot)}
                                        className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] text-xs font-medium hover:border-[#F28B83] transition-colors whitespace-nowrap"
                                      >
                                        <AlarmClock className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83]" />
                                        <span>{isSnoozed ? strings.resnooze : strings.snooze}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onMarkDoseSkipped(slot)}
                                        className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-xl text-[#6A5B60] dark:text-[#D2C0C5] text-xs font-medium hover:bg-[#FFF1E8]/60 dark:hover:bg-[#34282C] hover:text-[#302629] dark:hover:text-[#FFF6F1] transition-colors whitespace-nowrap"
                                      >
                                        <SkipForward className="w-3.5 h-3.5" />
                                        <span>{strings.skip}</span>
                                      </button>
                                    </>
                                  )}

                                  {slot.record && (
                                    <button
                                      type="button"
                                      onClick={() => onUndoRecord(slot.record!.id)}
                                      className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#B83D4C] dark:hover:text-[#FFB3AC] hover:bg-[#FFF1E8]/70 dark:hover:bg-[#34282C] transition-colors whitespace-nowrap"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>
                                        {strings.undo} ({ext.doseStatus[slot.status]})
                                      </span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* As-Needed (PRN) Medications */}
          {prnMedications.length > 0 && (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_2px_16px_rgba(48,38,41,0.03)] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFFBF8] dark:bg-[#2E2428] border-b border-[#302629]/6 dark:border-white/8">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                  <h3 className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                    {strings.asNeededMeds}
                  </h3>
                </div>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                  {todayPrnRecords.length}
                </span>
              </div>

              <div className="divide-y divide-[#302629]/7 dark:divide-white/8">
                {prnMedications.map((med) => {
                  const owner = memberById[med.memberId];
                  const medTodayLogs = todayPrnRecords.filter(
                    (r) => r.medId === med.id
                  );
                  return (
                    <div
                      key={med.id}
                      className="flex items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => onInspectMedication(med)}
                        className="min-w-0 flex-1 text-start focus-visible:outline-2 focus-visible:outline-[#D95765] rounded-xl"
                      >
                        <p className="text-[15px] font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                          {med.name}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate">
                          {med.dosage} · {owner?.name} ·{' '}
                          <span className="tabular-nums">
                            {med.remainingUnits} {med.unitLabel}
                          </span>
                          {medTodayLogs.length > 0 && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
                                {medTodayLogs[0].recordedAtLabel}
                              </span>
                            </>
                          )}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onLogPrnDose(med)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{strings.logDose}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right/Secondary Column: Quick Actions + Upcoming Appointments */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Actions */}
          <section aria-label={strings.quickActions}>
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1] mb-3">
              {strings.quickActions}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenAddMedication}
                className="flex flex-col items-start p-4 min-h-[96px] rounded-[22px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83] active:scale-[0.98] transition-all text-start focus-visible:outline-2 focus-visible:outline-[#D95765]"
              >
                <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center">
                  <Pill className="w-5 h-5" />
                </span>
                <span className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-3">
                  {strings.addMedication}
                </span>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {strings.addMedicationSub}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenAddSymptom}
                className="flex flex-col items-start p-4 min-h-[96px] rounded-[22px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83] active:scale-[0.98] transition-all text-start focus-visible:outline-2 focus-visible:outline-[#D95765]"
              >
                <span className="w-10 h-10 rounded-2xl bg-[#FFD4B8]/45 dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] flex items-center justify-center">
                  <FileHeart className="w-5 h-5" />
                </span>
                <span className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-3">
                  {strings.logSymptom}
                </span>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {strings.logSymptomSub}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenAddAppointment}
                className="flex flex-col items-start p-4 min-h-[96px] rounded-[22px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83] active:scale-[0.98] transition-all text-start focus-visible:outline-2 focus-visible:outline-[#D95765]"
              >
                <span className="w-10 h-10 rounded-2xl bg-[#FFE7E3] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center">
                  <CalendarPlus className="w-5 h-5" />
                </span>
                <span className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-3">
                  {strings.bookVisit}
                </span>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {strings.bookVisitSub}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenRefillSheet}
                className="flex flex-col items-start p-4 min-h-[96px] rounded-[22px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83] active:scale-[0.98] transition-all text-start focus-visible:outline-2 focus-visible:outline-[#D95765]"
              >
                <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] flex items-center justify-center">
                  <RefreshCw className="w-5 h-5" />
                </span>
                <span className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-3">
                  {strings.stockAndRefills}
                </span>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                  {lowSupplyCount > 0
                    ? strings.lowStockLabel(lowSupplyCount)
                    : strings.allSuppliesStocked}
                </span>
              </button>
            </div>
          </section>

          {/* Daily Wellness Check-ins & Shared Care Tasks */}
          <section aria-label={strings.checkInsAndTasks}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.checkInsAndTasks}
              </h2>
              <button
                type="button"
                onClick={onJumpToFamily}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2"
              >
                {isSolo ? pStr.soloProfileTab : strings.familyHub}
              </button>
            </div>

            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_2px_16px_rgba(48,38,41,0.03)] divide-y divide-[#302629]/7 dark:divide-white/8 overflow-hidden">
              {/* Wellness Check-in Row */}
              <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
                    {strings.dailyWellnessCheckIn}
                  </p>
                  <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-0.5 truncate">
                    {activeMember
                      ? todayCheckIns[0]
                        ? `${activeMember.name} · ${ext.moods[todayCheckIns[0].mood]} · ${todayCheckIns[0].energy}/5`
                        : `${activeMember.name} · —`
                      : `${todayCheckIns.length} / ${members.length}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenCheckIn(
                      selectedMemberId === 'all' ? undefined : selectedMemberId
                    )
                  }
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{strings.checkIn}</span>
                </button>
              </div>

              {/* Open Care Tasks */}
              {openTasks.length === 0 ? (
                <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                  <span>{ext.noTasksForProfile}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAddTask(
                        selectedMemberId === 'all' ? undefined : selectedMemberId
                      )
                    }
                    className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[34px] px-1"
                  >
                    + {strings.addTask}
                  </button>
                </div>
              ) : (
                openTasks.map((task) => {
                  const forMember = memberById[task.forMemberId];
                  const assignee = memberById[task.assignedToId];
                  return (
                    <div
                      key={task.id}
                      className="px-4 sm:px-5 py-3 flex items-center gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleCareTask(task.id)}
                        aria-label={task.title}
                        className="min-w-[40px] min-h-[40px] -ml-1 flex items-center justify-center rounded-full shrink-0"
                      >
                        <span className="w-5 h-5 rounded-md border-2 border-[#F28B83] bg-white dark:bg-[#261E21] hover:border-[#D95765] transition-colors" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1] truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                          {forMember?.name} · {assignee?.name} · {task.dueLabel}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Upcoming Appointments */}
          <section aria-label={strings.upcomingVisits}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.upcomingVisits}
              </h2>
              <button
                type="button"
                onClick={onJumpToCalendar}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2"
              >
                {strings.fullCalendar}
              </button>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {strings.noVisitsYet}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddAppointment}
                  className="mt-3 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {strings.scheduleAppointment}
                </button>
              </div>
            ) : (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_2px_16px_rgba(48,38,41,0.03)] divide-y divide-[#302629]/7 dark:divide-white/8 overflow-hidden">
                {upcomingAppointments.map((apt) => {
                  const owner = memberById[apt.memberId];
                  const dateMeta = formatShortDate(apt.date, strings.locale);
                  const prepDone = apt.prepChecklist.filter((i) => i.done).length;

                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => onInspectAppointment(apt)}
                      className="w-full flex items-center gap-4 p-4 sm:p-5 text-left hover:bg-[#FFF7F2]/70 dark:hover:bg-[#2E2428] transition-colors focus-visible:outline-2 focus-visible:outline-[#D95765]"
                    >
                      <div className="w-13 h-14 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8]/60 dark:border-white/10 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[11px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC] leading-none">
                          {dateMeta.month}
                        </span>
                        <span className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-0.5 tabular-nums">
                          {dateMeta.day}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {owner && <MemberAvatar member={owner} size="xs" />}
                          <span className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                            {owner?.name} · {apt.specialty}
                          </span>
                        </div>
                        <p className="text-[15px] font-semibold text-[#302629] dark:text-[#FFF6F1] truncate mt-1">
                          {apt.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-[#F28B83]" />
                            {apt.time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[#F28B83] shrink-0" />
                            <span className="truncate">{apt.doctor}</span>
                          </span>
                        </div>
                        {apt.prepChecklist.length > 0 && (
                          <p className="text-[11px] font-medium text-[#B83D4C] dark:text-[#FFB3AC] mt-1.5 tabular-nums">
                            {ext.prepChecklistCount(prepDone, apt.prepChecklist.length)}
                          </p>
                        )}
                      </div>

                      <ChevronRight className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function HeartIllustrationFallback() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="28" cy="28" r="28" fill="#FFF7F2" />
      <path
        d="M28 40s-12-7.4-12-16a7 7 0 0 1 12-4.9A7 7 0 0 1 40 24c0 8.6-12 16-12 16Z"
        fill="#D95765"
      />
    </svg>
  );
}
