import { useMemo, useState } from 'react';
import {
  Activity,
  Check,
  ChevronRight,
  Copy,
  Droplets,
  HeartPulse,
  KeyRound,
  Link2,
  Lock,
  Pencil,
  Phone,
  Pill,
  Plus,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  Trash2,
  User,
} from 'lucide-react';
import {
  ActivityCategory,
  Appointment,
  AppSettings,
  FamilyActivityItem,
  FamilyCircle,
  FamilyMember,
  Medication,
  ScheduledDoseSlot,
  SharedCareTask,
  VitalRecord,
  WellnessCheckIn,
} from '../types/famivelle';
import {
  formatHistoryDateLabel,
  formatScheduleSummary,
  TODAY_ISO,
} from '../utils/medicationHelpers';
import { PLAN_LIMITS } from '../data/sampleData';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getCharacterStrings } from '../utils/characterI18n';
import { getConnectStrings } from '../utils/connectI18n';
import { getPlanStrings } from '../utils/planI18n';
import { CHARACTER_CATALOG } from './CharacterAvatarArt';
import { formatVitalValue } from './HealthTrendChart';
import { MemberAvatar } from './MemberAvatar';

interface FamilyViewProps {
  members: FamilyMember[];
  familyCircle: FamilyCircle;
  settings: AppSettings;
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  medications: Medication[];
  doseSlots: ScheduledDoseSlot[];
  appointments: Appointment[];
  wellnessCheckIns: WellnessCheckIn[];
  careTasks: SharedCareTask[];
  familyActivity: FamilyActivityItem[];
  vitalRecords: VitalRecord[];
  onInspectMember: (member: FamilyMember) => void;
  onEditMember: (member: FamilyMember) => void;
  onViewMemberSchedule: (memberId: string) => void;
  onOpenAddMember: () => void;
  onOpenInviteSheet: (tab?: 'share' | 'join') => void;
  onCopyInviteCode: (code: string) => void;
  onOpenHealthSync: () => void;
  onOpenAddMedicationForMember: (memberId: string) => void;
  onOpenCheckIn: (memberId?: string) => void;
  onOpenAddTask: (memberId?: string) => void;
  onToggleCareTask: (taskId: string) => void;
  onDeleteCareTask: (taskId: string) => void;
  onOpenSharingPermissions: (memberId?: string) => void;
  onInspectMedication: (med: Medication) => void;
  onOpenSettings: () => void;
  onOpenPlanSheet: () => void;
  onClearAllData: () => void;
  onLoadSampleData: () => void;
}

const PREVIEW_CHARACTERS = [
  CHARACTER_CATALOG[0],
  CHARACTER_CATALOG[1],
  CHARACTER_CATALOG[8],
  CHARACTER_CATALOG[12],
  CHARACTER_CATALOG[20],
  CHARACTER_CATALOG[21],
];

export function FamilyView({
  members,
  familyCircle,
  settings,
  selectedMemberId,
  onSelectMember,
  medications,
  doseSlots,
  appointments,
  wellnessCheckIns,
  careTasks,
  familyActivity,
  vitalRecords,
  onInspectMember,
  onEditMember,
  onViewMemberSchedule,
  onOpenAddMember,
  onOpenInviteSheet,
  onCopyInviteCode,
  onOpenHealthSync,
  onOpenAddMedicationForMember,
  onOpenCheckIn,
  onOpenAddTask,
  onToggleCareTask,
  onDeleteCareTask,
  onOpenSharingPermissions,
  onInspectMedication,
  onOpenSettings,
  onOpenPlanSheet,
  onClearAllData,
  onLoadSampleData,
}: FamilyViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState(false);
  const [activityFilter, setActivityFilter] = useState<'all' | ActivityCategory>(
    'all'
  );

  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const cStr = getConnectStrings(settings.language);
  const pStr = getPlanStrings(settings.language);
  const maxMembers = PLAN_LIMITS[settings.planTier];
  const isSolo = settings.planTier === 'solo' && members.length <= 1;
  const atPlanLimit = members.length >= maxMembers;

  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const activeMember =
    selectedMemberId === 'all' ? null : memberById[selectedMemberId] ?? null;

  const visibleMembers = useMemo(
    () => (activeMember ? [activeMember] : members),
    [activeMember, members]
  );

  const todayCheckInsByMember = useMemo(() => {
    const map: Record<string, WellnessCheckIn> = {};
    for (const chk of wellnessCheckIns) {
      if (chk.date === TODAY_ISO) map[chk.memberId] = chk;
    }
    return map;
  }, [wellnessCheckIns]);

  const scopedTasks = useMemo(() => {
    const list = activeMember
      ? careTasks.filter(
          (t) =>
            t.forMemberId === activeMember.id ||
            t.assignedToId === activeMember.id
        )
      : careTasks;
    return [...list].sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [careTasks, activeMember]);

  const scopedActivity = useMemo(() => {
    return familyActivity.filter((item) => {
      if (activeMember && item.memberId !== activeMember.id) return false;
      if (activityFilter !== 'all' && item.category !== activityFilter)
        return false;
      return true;
    });
  }, [familyActivity, activeMember, activityFilter]);

  const focusedMember =
    activeMember ?? (isSolo ? (visibleMembers[0] ?? null) : null);

  const focusedMemberMeds = useMemo(
    () =>
      focusedMember
        ? medications.filter((m) => m.memberId === focusedMember.id)
        : [],
    [focusedMember, medications]
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 pt-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
            {isSolo
              ? pStr.soloHeaderSub
              : activeMember
                ? ext.familySubtitleIndividual(activeMember.relationship)
                : ext.familySubtitleHousehold(members.length)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-0.5 truncate">
            {isSolo
              ? visibleMembers[0]
                ? ext.memberProfileTitle(visibleMembers[0].name)
                : pStr.soloProfileTab
              : activeMember
                ? ext.memberProfileTitle(activeMember.name)
                : strings.familyHeading}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSolo ? (
            <button
              type="button"
              onClick={onOpenPlanSheet}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/25 text-[#B83D4C] dark:text-[#FFB3AC] text-xs sm:text-sm font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{pStr.managePlanBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenInviteSheet('share')}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/25 text-[#B83D4C] dark:text-[#FFB3AC] text-xs sm:text-sm font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
            >
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>{cStr.inviteCodeBtn}</span>
            </button>
          )}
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

      {/* Plan / Connected Family Circle Banner */}
      {isSolo ? (
        <section
          aria-label={pStr.soloBannerTitle}
          className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="font-display text-base sm:text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {pStr.soloBannerTitle}
                </h2>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                  · {pStr.slotsUsage(members.length, maxMembers)}
                </span>
              </div>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
                {pStr.soloBannerDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPlanSheet}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{pStr.managePlanBtn}</span>
          </button>
        </section>
      ) : (
        <section
          aria-label={cStr.familyCircleTitle}
          className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="font-display text-base sm:text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {cStr.familyCircleTitle}
                </h2>
                <span className="text-xs font-bold tracking-wider text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
                  · {familyCircle.inviteCode}
                </span>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                  · {pStr.plans[settings.planTier].name} (
                  {pStr.slotsUsage(members.length, maxMembers)})
                </span>
              </div>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
                {cStr.familyCircleSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPlanSheet}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] whitespace-nowrap"
            >
              <span>{pStr.managePlanBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(familyCircle.inviteCode).catch(() => {});
                }
                onCopyInviteCode(familyCircle.inviteCode);
                setCopiedBanner(true);
                window.setTimeout(() => setCopiedBanner(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] whitespace-nowrap"
            >
              {copiedBanner ? (
                <Check className="w-3.5 h-3.5 text-[#D95765]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#B83D4C] dark:text-[#FFB3AC]" />
              )}
              <span>{copiedBanner ? cStr.copiedCode : cStr.copyCode}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenInviteSheet('join')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856] transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{cStr.tabJoinWithCode}</span>
            </button>
          </div>
        </section>
      )}

      {/* Empty Family State — No Auto-Added Members */}
      {members.length === 0 ? (
        <section className="rounded-[28px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_6px_28px_rgba(48,38,41,0.04)] p-6 sm:p-8 text-center space-y-5">
          <div className="flex items-center justify-center -space-x-2 rtl:space-x-reverse">
            {PREVIEW_CHARACTERS.map((ch) => (
              <MemberAvatar
                key={ch.id}
                member={{
                  name: ch.label,
                  avatarUrl: ch.avatarUrl,
                  avatarBg: ch.avatarBg,
                  accentColor: ch.accentColor,
                }}
                size="md"
                className="ring-2 ring-white dark:ring-[#261E21]"
              />
            ))}
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {charStr.emptyFamilyTitle}
            </h2>
            <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
              {charStr.emptyFamilyDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {!isSolo && (
              <button
                type="button"
                onClick={() => onOpenInviteSheet('join')}
                className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-[#D95765] text-white text-sm font-semibold shadow-sm shadow-[#D95765]/25 hover:bg-[#C54856] active:scale-[0.98] transition-all"
              >
                <KeyRound className="w-4 h-4" />
                <span>{cStr.tabJoinWithCode}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddMember}
              className={`inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl text-sm font-semibold active:scale-[0.98] transition-all ${
                isSolo
                  ? 'bg-[#D95765] text-white shadow-sm shadow-[#D95765]/25 hover:bg-[#C54856]'
                  : 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{charStr.addFirstMember}</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#302629]/7 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
            <span>{strings.localStorageNotice}</span>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[34px] px-1 whitespace-nowrap"
            >
              {charStr.loadDemoOptional}
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Family Member Switcher — Shown only when multiple profiles exist */}
          {!isSolo && members.length > 1 && (
          <section aria-label={strings.switchActiveProfile}>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
                {strings.switchActiveProfile}
              </h2>
              {activeMember && (
                <button
                  type="button"
                  onClick={() => onSelectMember('all')}
                  className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[32px] px-1"
                >
                  {strings.showWholeHousehold}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pb-1">
              <button
                type="button"
                onClick={() => onSelectMember('all')}
                aria-pressed={selectedMemberId === 'all'}
                className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  selectedMemberId === 'all'
                    ? 'bg-[#D95765] text-white shadow-xs'
                    : 'bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                }`}
              >
                {strings.allFamily} ({members.length})
              </button>

              {members.map((m) => {
                const isActive = selectedMemberId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMember(isActive ? 'all' : m.id)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-2 min-h-[44px] ps-1.5 pe-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#D95765] text-white shadow-xs'
                        : 'bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                    }`}
                  >
                    <MemberAvatar member={m} size="xs" />
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
          )}

          {/* Family Profiles Grid (or Focused Member Card + Individual Schedule) */}
          <section
            aria-label={isSolo ? pStr.soloProfileTab : strings.familyProfiles}
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {isSolo
                  ? pStr.soloProfileTab
                  : `${strings.familyProfiles} (${visibleMembers.length})`}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenHealthSync}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83]" />
                  <span>{cStr.phoneHealthSyncBtn}</span>
                </button>
                {!isSolo && (
                  <button
                    type="button"
                    onClick={onOpenAddMember}
                    className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] whitespace-nowrap"
                  >
                    {atPlanLimit ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {atPlanLimit ? pStr.upgradeToAddTile : strings.addMember}
                    </span>
                  </button>
                )}
              </div>
            </div>
            <div
              className={`grid grid-cols-1 ${
                focusedMember ? 'lg:grid-cols-12' : 'md:grid-cols-2'
              } gap-4`}
            >
          {visibleMembers.map((member) => {
            const memberMeds = medications.filter(
              (m) => m.memberId === member.id
            );
            const memberSlots = doseSlots.filter(
              (s) => s.medication.memberId === member.id
            );
            const takenCount = memberSlots.filter(
              (s) => s.status === 'taken'
            ).length;
            const progressPct =
              memberSlots.length > 0
                ? Math.round((takenCount / memberSlots.length) * 100)
                : 100;
            const nextApt = appointments
              .filter((a) => a.memberId === member.id)
              .sort((a, b) => a.date.localeCompare(b.date))[0];
            const checkIn = todayCheckInsByMember[member.id];
            const isSelected = selectedMemberId === member.id;
            const memberVitals = vitalRecords
              .filter((v) => v.memberId === member.id)
              .sort(
                (a, b) =>
                  b.date.localeCompare(a.date) ||
                  b.timeLabel.localeCompare(a.timeLabel)
              );
            const latestHr = memberVitals.find((v) => v.type === 'heart_rate');
            const latestBp = memberVitals.find((v) => v.type === 'blood_pressure');
            const connectionBadge =
              cStr.connectionBadges[member.connectionStatus ?? 'connected'];

            return (
              <article
                key={member.id}
                className={`${
                  focusedMember ? 'lg:col-span-6' : ''
                } rounded-[26px] bg-white dark:bg-[#261E21] border ${
                  isSelected
                    ? 'border-[#D95765]/55'
                    : 'border-[#302629]/8 dark:border-white/10'
                } shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-5 flex flex-col justify-between gap-4`}
              >
                <div className="flex items-start gap-4">
                  <MemberAvatar member={member} size="lg" active={isSelected} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="font-display text-xl font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                            {member.name}
                          </h2>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FFF1E8] dark:bg-[#34282C] text-[10px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC] whitespace-nowrap">
                            {connectionBadge}
                          </span>
                        </div>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                          {member.relationship}
                          {member.age > 0 ? ` · ${ext.age} ${member.age}` : ''}
                          {member.bloodType ? ` · ${ext.blood} ${member.bloodType}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEditMember(member)}
                        aria-label={ext.editMemberTitle(member.name)}
                        className="min-w-[40px] min-h-[40px] -mt-1 -me-1 rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors shrink-0"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                    {member.careNote && (
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-2 leading-relaxed">
                        {member.careNote}
                      </p>
                    )}
                    {(latestHr || latestBp) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold tabular-nums">
                        {latestHr && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/8 dark:border-white/10 text-[#302629] dark:text-[#FFF6F1]">
                            <HeartPulse className="w-3.5 h-3.5 text-[#D95765]" />
                            {formatVitalValue(latestHr)} {latestHr.unit}
                          </span>
                        )}
                        {latestBp && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/8 dark:border-white/10 text-[#302629] dark:text-[#FFF6F1]">
                            <Activity className="w-3.5 h-3.5 text-[#B83D4C] dark:text-[#F28B83]" />
                            {formatVitalValue(latestBp)} {latestBp.unit}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-[#302629]/7 dark:border-white/8 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#6A5B60] dark:text-[#D2C0C5]">
                      <Pill className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83]" />
                      {strings.individualSchedule} ({memberMeds.length})
                    </span>
                    <span className="font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                      {memberSlots.length > 0
                        ? strings.dosesTakenCount(takenCount, memberSlots.length)
                        : strings.noTimedDoses}
                    </span>
                  </div>

                  {memberSlots.length > 0 && (
                    <div
                      className="h-2 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-[#D95765] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#F28B83]" />
                      {strings.todaysCheckIn}
                    </span>
                    <span className="font-medium text-[#302629] dark:text-[#FFF6F1] truncate">
                      {checkIn
                        ? `${ext.moods[checkIn.mood]} · ${checkIn.energy}/5 · ${checkIn.hydrationCups}`
                        : '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
                      <Stethoscope className="w-3.5 h-3.5 text-[#F28B83]" />
                      {strings.primaryDoctor}
                    </span>
                    <span className="font-medium text-[#302629] dark:text-[#FFF6F1] truncate">
                      {member.primaryDoctor || '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#F28B83]" />
                      {strings.allergies}
                    </span>
                    <span className="font-medium text-[#302629] dark:text-[#FFF6F1] truncate">
                      {member.allergies.length > 0
                        ? member.allergies.join(', ')
                        : '—'}
                    </span>
                  </div>

                  {nextApt && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
                        {strings.nextVisit}
                      </span>
                      <span className="font-medium text-[#B83D4C] dark:text-[#FFB3AC] truncate tabular-nums">
                        {nextApt.title} ({nextApt.date.slice(5)})
                      </span>
                    </div>
                  )}
                </div>

                {/* Member Card Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#302629]/7 dark:border-white/8">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewMemberSchedule(member.id)}
                      className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap"
                    >
                      {strings.todaysSchedule}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCheckIn(member.id)}
                      className="inline-flex items-center justify-center min-h-[40px] px-3 py-2 rounded-2xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] text-xs font-semibold hover:border-[#F28B83] transition-colors whitespace-nowrap"
                    >
                      {checkIn ? strings.updateCheckIn : strings.checkIn}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectMember(member)}
                    className="inline-flex items-center gap-1 min-h-[40px] px-2.5 py-2 rounded-2xl text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF7F2] dark:hover:bg-[#34282C] transition-colors whitespace-nowrap"
                  >
                    <span>{strings.careCard}</span>
                    <ChevronRight className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5]" />
                  </button>
                </div>
              </article>
            );
          })}

          {/* Focused Member's Separate Medication Schedule Card */}
          {focusedMember && (
            <section className="lg:col-span-6 rounded-[26px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#302629]/7 dark:border-white/8">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                      {ext.memberMedScheduleTitle(focusedMember.name)}
                    </h2>
                    <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                      {ext.separateLocalPrescriptions(focusedMember.name)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenAddMedicationForMember(focusedMember.id)}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{strings.addMed}</span>
                  </button>
                </div>

                {focusedMemberMeds.length === 0 ? (
                  <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] py-6 text-center">
                    {ext.noMedsForMember(focusedMember.name)}
                  </p>
                ) : (
                  <div className="divide-y divide-[#302629]/7 dark:divide-white/8 mt-1">
                    {focusedMemberMeds.map((med) => (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => onInspectMedication(med)}
                        className="w-full py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FFF7F2]/60 dark:hover:bg-[#2E2428] -mx-2 px-2 rounded-xl transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                            {med.name}{' '}
                            <span className="font-normal text-[#6A5B60] dark:text-[#D2C0C5]">
                              · {med.dosage}
                            </span>
                          </p>
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate tabular-nums">
                            {formatScheduleSummary(med, settings.language)}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums shrink-0">
                          {med.remainingUnits} {med.unitLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!isSolo && (
                <div className="pt-3 border-t border-[#302629]/7 dark:border-white/8 flex items-center justify-between gap-2 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                  <span>
                    {ext.roleLabel}: {ext.careRoles[focusedMember.careRole]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenSharingPermissions(focusedMember.id)}
                    className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-1"
                  >
                    {ext.editPermissions}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </section>

      {/* Daily Wellness Check-ins & Shared Care Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Wellness Check-ins */}
        <section
          aria-label="Daily wellness check-ins"
          className="lg:col-span-6 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.dailyWellnessCheckIns}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckIn(activeMember?.id)}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{strings.logCheckIn}</span>
            </button>
          </div>

          <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 divide-y divide-[#302629]/7 dark:divide-white/8 overflow-hidden">
            {visibleMembers.map((member) => {
              const chk = todayCheckInsByMember[member.id];
              return (
                <div
                  key={member.id}
                  className="p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <MemberAvatar member={member} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                        {member.name}
                        {chk && (
                          <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                            {' '}
                            · {ext.moods[chk.mood]}
                          </span>
                        )}
                      </p>
                      {chk ? (
                        <>
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2">
                            <span>
                              {ext.energy} {chk.energy}/5
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Droplets className="w-3 h-3 text-[#D95765] dark:text-[#F28B83]" />
                              {chk.hydrationCups} {ext.cups}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{chk.updatedAtLabel}</span>
                          </p>
                          {chk.note && (
                            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1 leading-relaxed">
                              {chk.note}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                          {ext.noCheckInToday}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenCheckIn(member.id)}
                    className="min-h-[38px] px-3 rounded-xl bg-[#FFF7F2] dark:bg-[#2E2428] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] transition-colors whitespace-nowrap shrink-0"
                  >
                    {chk ? ext.update : strings.checkIn}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Shared Care Tasks */}
        <section
          aria-label="Shared care tasks"
          className="lg:col-span-6 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.sharedCareTasks}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenAddTask(activeMember?.id)}
              className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#433339] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{strings.addTask}</span>
            </button>
          </div>

          {scopedTasks.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-6 text-center">
              <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                {ext.noTasksForProfile}
              </p>
              <button
                type="button"
                onClick={() => onOpenAddTask(activeMember?.id)}
                className="mt-2 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
              >
                {ext.createCareTask}
              </button>
            </div>
          ) : (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 divide-y divide-[#302629]/7 dark:divide-white/8 overflow-hidden">
              {scopedTasks.map((task) => {
                const forMember = memberById[task.forMemberId];
                const assignee = memberById[task.assignedToId];
                return (
                  <div
                    key={task.id}
                    className="px-4 py-3.5 flex items-start gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleCareTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark ${task.title} incomplete`
                          : `Complete ${task.title}`
                      }
                      aria-pressed={task.completed}
                      className="min-w-[44px] min-h-[44px] -ml-1.5 -mt-1 flex items-center justify-center rounded-full shrink-0 focus-visible:outline-2 focus-visible:outline-[#D95765]"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-colors ${
                          task.completed
                            ? 'bg-[#D95765] border-[#D95765] text-white'
                            : 'bg-white dark:bg-[#261E21] border-[#F28B83] text-transparent hover:border-[#D95765]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                      </span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          task.completed
                            ? 'line-through text-[#6A5B60] dark:text-[#D2C0C5]/75'
                            : 'text-[#302629] dark:text-[#FFF6F1]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
                        <span>{ext.forMember(forMember?.name ?? strings.tabs.family)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{ext.assignedTo(assignee?.name ?? '—')}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{ext.taskCategory[task.category]}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">
                          {task.completed && task.completedAtLabel
                            ? ext.doneAt(task.completedAtLabel)
                            : task.dueLabel}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteCareTask(task.id)}
                      aria-label={`Delete task ${task.title}`}
                      className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#B83D4C] dark:hover:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Sharing Permissions & Family Activity History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sharing Permissions Interface — Multi-member plans only */}
        {!isSolo && (
        <section
          aria-label="Sharing and permissions"
          className="lg:col-span-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.sharingAndPermissions}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenSharingPermissions(activeMember?.id)}
              className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2"
            >
              {strings.manageAll}
            </button>
          </div>

          <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 overflow-hidden">
            <div className="px-4 py-3 bg-[#FFFBF8] dark:bg-[#2E2428] border-b border-[#302629]/7 dark:border-white/8 flex items-center gap-2 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
              <Lock className="w-3.5 h-3.5 text-[#B83D4C] dark:text-[#FFB3AC] shrink-0" />
              <span>{strings.localOnlySharingNote}</span>
            </div>

            <div className="divide-y divide-[#302629]/7 dark:divide-white/8">
              {members.map((member) => {
                const enabledCount = Object.values(member.permissions).filter(
                  Boolean
                ).length;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => onOpenSharingPermissions(member.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FFF7F2]/70 dark:hover:bg-[#2E2428] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar member={member} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                          {member.name}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                          {ext.careRoles[member.careRole]} · {enabledCount}/5
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                      <ChevronRight className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        )}

        {/* Family Activity History */}
        <section
          aria-label={strings.familyActivityHistory}
          className={`${isSolo ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.familyActivityHistory}
              </h2>
            </div>
            <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
              {scopedActivity.length}
            </span>
          </div>

          <div
            role="group"
            aria-label={strings.familyActivityHistory}
            className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#2E2428]"
          >
            {(
              [
                { id: 'all', label: strings.all },
                { id: 'medication', label: strings.healthSubTabs.medications },
                { id: 'checkin', label: strings.checkIn },
                { id: 'task', label: strings.calendarFilters.tasks },
                ...(isSolo
                  ? []
                  : [
                      {
                        id: 'sharing' as const,
                        label: strings.sharingAndPermissions,
                      },
                    ]),
              ] as { id: 'all' | ActivityCategory; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActivityFilter(opt.id)}
                className={`px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activityFilter === opt.id
                    ? 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                    : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {scopedActivity.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-6 text-center">
              <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                {ext.noActivityInFilter}
              </p>
            </div>
          ) : (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 divide-y divide-[#302629]/7 dark:divide-white/8 overflow-hidden">
              {scopedActivity.slice(0, 10).map((item) => {
                const subject = memberById[item.memberId];
                return (
                  <div
                    key={item.id}
                    className="p-4 flex items-start gap-3"
                  >
                    {subject ? (
                      <MemberAvatar member={subject} size="xs" />
                    ) : (
                      <span className="w-7 h-7 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
                        <Activity className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#302629] dark:text-[#FFF6F1] leading-snug">
                        <span className="font-semibold">{item.actorName}</span>{' '}
                        <span className="text-[#6A5B60] dark:text-[#D2C0C5]">·</span>{' '}
                        {item.summary}
                      </p>
                      <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-1 tabular-nums">
                        {formatHistoryDateLabel(item.date, settings.language)} ·{' '}
                        {item.timestampLabel}
                        {subject ? ` · ${ext.memberRecordSuffix(subject.name)}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Local Data & Start Fresh */}
      <section className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-5 space-y-4">
        {members.some((m) => m.pharmacy || m.emergencyPhone) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#302629]/7 dark:border-white/8">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {strings.sharedFamilyPharmacy}
              </h2>
              <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {members.find((m) => m.pharmacy)?.pharmacy || '—'}
              </p>
            </div>
            {members.find((m) => m.emergencyPhone)?.emergencyPhone && (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums shrink-0">
                <Phone className="w-4 h-4" />
                <span>{members.find((m) => m.emergencyPhone)?.emergencyPhone}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
            {strings.localStorageNotice}
          </p>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#B83D4C] dark:hover:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{charStr.startFresh}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[36px] px-3 rounded-xl text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF7F2] dark:hover:bg-[#34282C]"
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmClear(false);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
              >
                {charStr.confirmStartFresh}
              </button>
            </div>
          )}
        </div>
      </section>
        </>
      )}
    </div>
  );
}
