import { getPlanStrings } from '../utils/planI18n';
import { hasSampleHousehold } from '../utils/publicRelease';
import {
  Activity,
  AlarmClock,
  ArrowLeft,
  Check,
  Clock,
  HeartPulse,
  Plus,
  RotateCcw,
  Smartphone,
  Stethoscope,
} from 'lucide-react';
import {
  Appointment,
  AppSettings,
  FamilyMember,
  ScheduledDoseSlot,
  VitalRecord,
} from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getCharacterStrings } from '../utils/characterI18n';
import { getConnectStrings } from '../utils/connectI18n';
import { parseLocalDateIso } from '../utils/medicationHelpers';
import { MemberAvatar } from './MemberAvatar';

interface SeniorTodayViewProps {
  todayIso: string;
  members: FamilyMember[];
  settings: AppSettings;
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  doseSlots: ScheduledDoseSlot[];
  appointments: Appointment[];
  vitalRecords: VitalRecord[];
  onMarkDoseTaken: (slot: ScheduledDoseSlot) => void;
  onOpenSnoozeSlot: (slot: ScheduledDoseSlot) => void;
  onUndoRecord: (recordId: string) => void;
  onInspectAppointment: (apt: Appointment) => void;
  onOpenAddMember: () => void;
  onOpenHealthSync: () => void;
  onExitSeniorMode: () => void;
  onOpenProfileGate: () => void;
  onOpenAddMedication: () => void;
  onOpenAddMeasurement: () => void;
}

export function SeniorTodayView({
  todayIso,
  members,
  settings,
  selectedMemberId,
  onSelectMember,
  doseSlots,
  appointments,
  vitalRecords,
  onMarkDoseTaken,
  onOpenSnoozeSlot,
  onUndoRecord,
  onInspectAppointment,
  onOpenAddMember,
  onOpenHealthSync,
  onExitSeniorMode,
  onOpenProfileGate,
  onOpenAddMedication,
  onOpenAddMeasurement,
}: SeniorTodayViewProps) {
  const strings = getStrings(settings.language);
  const profileLabel = getPlanStrings(settings.language).switchProfileBtn;
  const ext = getExtendedStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const cStr = getConnectStrings(settings.language);
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]));

  const todayLabel = parseLocalDateIso(todayIso).toLocaleDateString(strings.locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const activeMember =
    selectedMemberId !== 'all' ? memberById[selectedMemberId] : undefined;

  const visibleSlots =
    selectedMemberId === 'all'
      ? doseSlots
      : doseSlots.filter((s) => s.medication.memberId === selectedMemberId);

  const pendingSlots = visibleSlots.filter(
    (s) => s.status === 'pending' || s.status === 'snoozed'
  );
  const completedSlots = visibleSlots.filter(
    (s) => s.status === 'taken' || s.status === 'skipped'
  );

  const nextAppointment = [...appointments]
    .filter((a) =>
      a.date >= todayIso && (selectedMemberId === 'all' || a.memberId === selectedMemberId)
    )
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  const seniorMembersWithVitals = (
    selectedMemberId === 'all'
      ? members
      : members.filter((member) => member.id === selectedMemberId)
  )
    .filter((member) => member.sharesVitals !== false)
    .map((member) => {
      const mv = vitalRecords
        .filter((r) => r.memberId === member.id)
        .sort(
          (a, b) =>
            b.date.localeCompare(a.date) ||
            b.timeLabel.localeCompare(a.timeLabel)
        );
      return {
        member,
        hr: mv.find((r) => r.type === 'heart_rate'),
        bp: mv.find((r) => r.type === 'blood_pressure'),
      };
    })
    .filter((entry) => entry.hr || entry.bp);

  const caregiverDisplayName = settings.caregiverName.trim();
  const headingText = activeMember
    ? activeMember.name
    : members.length === 1
      ? members[0].name
      : caregiverDisplayName || strings.greetingAfternoon;

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-8">
      {/* Ultra-Simple High-Contrast Header */}
      <header className="pt-2 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-bold text-[#B83D4C] dark:text-[#FFB3AC] capitalize">
              {todayLabel}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-1 truncate">
              {headingText}
            </h1>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            {activeMember && <button type="button" onClick={onOpenProfileGate} aria-label={profileLabel} title={profileLabel} className="min-h-[50px] min-w-[50px] rounded-2xl border-2 border-[#302629]/25 dark:border-white/25 bg-white dark:bg-[#261E21] grid place-items-center">
              <MemberAvatar member={activeMember} size="xs" />
            </button>}
            <button
              type="button"
              onClick={onExitSeniorMode}
              className="inline-flex items-center gap-2 min-h-[50px] px-4 rounded-2xl bg-white dark:bg-[#261E21] border-2 border-[#302629]/25 dark:border-white/25 text-sm font-bold text-[#302629] dark:text-[#FFF6F1] shrink-0 active:scale-[0.98] transition-transform"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{strings.exitSeniorMode}</span>
            </button>
          </div>
        </div>

        {/* Member Selector — Only shown when there are 2+ members */}
        {members.length > 1 && (
          <div
            role="group"
            aria-label={strings.familyProfiles}
            className="flex flex-wrap items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => onSelectMember('all')}
              aria-pressed={selectedMemberId === 'all'}
              className={`min-h-[54px] px-5 rounded-2xl text-base font-bold border-2 transition-colors whitespace-nowrap ${
                selectedMemberId === 'all'
                  ? 'bg-[#D95765] border-[#D95765] text-white'
                  : 'bg-white dark:bg-[#261E21] border-[#302629]/20 dark:border-white/25 text-[#302629] dark:text-[#FFF6F1]'
              }`}
            >
              {strings.allFamily}
            </button>
            {members.map((member) => {
              const active = selectedMemberId === member.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => onSelectMember(member.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2.5 min-h-[54px] ps-2.5 pe-5 rounded-2xl text-base font-bold border-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D95765] border-[#D95765] text-white'
                      : 'bg-white dark:bg-[#261E21] border-[#302629]/20 dark:border-white/25 text-[#302629] dark:text-[#FFF6F1]'
                  }`}
                >
                  <MemberAvatar member={member} size="sm" />
                  <span>{member.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Empty State when no family member exists yet */}
      {members.length === 0 ? (
        <section className="p-7 rounded-[28px] bg-white dark:bg-[#261E21] border-2 border-[#302629]/20 dark:border-white/25 text-center space-y-5">
          <p className="font-display text-2xl font-bold text-[#302629] dark:text-[#FFF6F1]">
            {charStr.emptyFamilyTitle}
          </p>
          <p className="text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
            {charStr.emptyFamilyDesc}
          </p>
          <button
            type="button"
            onClick={onOpenAddMember}
            className="w-full min-h-[60px] rounded-2xl bg-[#D95765] hover:bg-[#C54856] text-white text-lg font-bold inline-flex items-center justify-center gap-2.5"
          >
            <Plus className="w-6 h-6" />
            <span>{strings.addMember}</span>
          </button>
        </section>
      ) : (
        <>
          {/* 1. Primary Focus: Medications to Take Now */}
          <section aria-label={strings.medicationsToTake} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#302629] dark:text-[#FFF6F1]">
                {strings.medicationsToTake}
              </h2>
              {pendingSlots.length > 0 && (
                <span className="px-3.5 py-1.5 rounded-xl bg-[#D95765] text-white text-base font-bold tabular-nums">
                  {pendingSlots.length}
                </span>
              )}
            </div>

            {pendingSlots.length === 0 ? (
              <div className="p-7 rounded-[28px] bg-white dark:bg-[#261E21] border-2 border-[#302629]/20 dark:border-white/25 text-center space-y-2.5">
                <span className="w-14 h-14 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] mx-auto flex items-center justify-center">
                  <Check className="w-8 h-8" strokeWidth={3} />
                </span>
                <p className="font-display text-2xl font-bold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.allCaughtUp}
                </p>
                <p className="text-base text-[#6A5B60] dark:text-[#D2C0C5]">
                  {strings.everyMedLogged}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingSlots.map((slot) => {
                  const owner = memberById[slot.medication.memberId];
                  return (
                    <article
                      key={slot.slotKey}
                      className="p-6 rounded-[28px] bg-white dark:bg-[#261E21] border-2 border-[#302629]/25 dark:border-white/25 space-y-5"
                    >
                      <div className="space-y-1.5">
                        <p className="text-base font-bold text-[#B83D4C] dark:text-[#FFB3AC] inline-flex items-center gap-2 tabular-nums">
                          <Clock className="w-5 h-5 shrink-0" />
                          <span>
                            {slot.scheduledTimeLabel}
                            {members.length > 1 && owner ? ` · ${owner.name}` : ''}
                          </span>
                        </p>
                        <h3 className="font-display text-3xl font-bold text-[#302629] dark:text-[#FFF6F1] leading-snug">
                          {slot.medication.name}
                        </h3>
                        <p className="text-lg font-semibold text-[#302629]/90 dark:text-[#FFF6F1]/90">
                          {slot.medication.dosage}
                        </p>
                        {slot.medication.instructions && (
                          <p className="text-base text-[#6A5B60] dark:text-[#D2C0C5]">
                            {slot.medication.instructions}
                          </p>
                        )}
                        {slot.status === 'snoozed' && slot.record?.snoozedUntil && (
                          <p className="text-sm font-bold text-[#B83D4C] dark:text-[#FFB3AC] pt-1">
                            {ext.snoozedUntil(slot.record.snoozedUntil)}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => onMarkDoseTaken(slot)}
                          className="w-full min-h-[64px] rounded-2xl bg-[#D95765] hover:bg-[#C54856] text-white text-xl font-bold inline-flex items-center justify-center gap-3 active:scale-[0.99] transition-transform"
                        >
                          <Check className="w-7 h-7" strokeWidth={3} />
                          <span>{strings.takeNow}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenSnoozeSlot(slot)}
                          className="w-full min-h-[52px] rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border-2 border-[#D95765]/30 text-[#B83D4C] dark:text-[#FFB3AC] text-base font-bold inline-flex items-center justify-center gap-2"
                        >
                          <AlarmClock className="w-5 h-5" />
                          <span>{strings.snooze}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Simple Family Health Numbers (Heart Rate & Blood Pressure) */}
          <section
            aria-label={cStr.seniorHealthTitle}
            className="p-6 rounded-[28px] bg-white dark:bg-[#261E21] border-2 border-[#302629]/20 dark:border-white/25 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-[#302629] dark:text-[#FFF6F1] inline-flex items-center gap-2.5">
              <HeartPulse className="w-6 h-6 text-[#D95765]" />
              <span>{cStr.seniorHealthTitle}</span>
            </h2>

            {seniorMembersWithVitals.length === 0 ? (
              <p className="text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                {cStr.seniorNoVitalsYet}
              </p>
            ) : (
              <div className="space-y-3">
                {seniorMembersWithVitals.map(({ member, hr, bp }) => (
                  <div
                    key={member.id}
                    className="p-4 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/15 space-y-3"
                  >
                    {members.length > 1 && (
                      <p className="text-lg font-bold text-[#302629] dark:text-[#FFF6F1]">
                        {member.name}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/15">
                        <p className="text-sm font-bold text-[#6A5B60] dark:text-[#D2C0C5] inline-flex items-center gap-1.5">
                          <HeartPulse className="w-4 h-4 text-[#D95765]" />
                          <span>{strings.vitals.heart_rate}</span>
                        </p>
                        <p className="font-display text-2xl sm:text-3xl font-bold text-[#302629] dark:text-[#FFF6F1] mt-1 tabular-nums">
                          {hr ? `${hr.value}` : '—'}
                          {hr && (
                            <span className="text-sm font-sans font-semibold text-[#6A5B60] dark:text-[#D2C0C5] ms-1">
                              {hr.unit}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/15">
                        <p className="text-sm font-bold text-[#6A5B60] dark:text-[#D2C0C5] inline-flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-[#D95765]" />
                          <span>{strings.vitals.blood_pressure}</span>
                        </p>
                        <p className="font-display text-2xl sm:text-3xl font-bold text-[#302629] dark:text-[#FFF6F1] mt-1 tabular-nums">
                          {bp ? `${bp.value}/${bp.secondaryValue ?? 0}` : '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <></>
          </section>

          {/* 3. Completed Today (Only shown when at least 1 dose is done) */}
          {completedSlots.length > 0 && (
            <section aria-label={strings.loggedEarlierToday} className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#302629] dark:text-[#FFF6F1]">
                {strings.loggedEarlierToday} ({completedSlots.length})
              </h2>
              <div className="space-y-2.5">
                {completedSlots.map((slot) => (
                  <div
                    key={slot.slotKey}
                    className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border-2 border-[#302629]/15 dark:border-white/18 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-lg font-bold text-[#302629] dark:text-[#FFF6F1] truncate">
                        {slot.medication.name}
                      </p>
                      <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                        {slot.status === 'taken' ? strings.taken : strings.skipped} ·{' '}
                        {slot.record?.recordedAtLabel ?? slot.scheduledTimeLabel}
                      </p>
                    </div>
                    {slot.record && (
                      <button
                        type="button"
                        onClick={() => onUndoRecord(slot.record!.id)}
                        className="inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-sm font-bold shrink-0"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{strings.undo}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}


          <section aria-label={strings.quickActions} className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={onOpenAddMedication} className="min-h-[54px] rounded-2xl border-2 border-[#302629]/20 dark:border-white/25 bg-white dark:bg-[#261E21] px-4 text-base font-bold">{strings.addMedication}</button>
            <button type="button" onClick={onOpenAddMeasurement} className="min-h-[54px] rounded-2xl border-2 border-[#302629]/20 dark:border-white/25 bg-white dark:bg-[#261E21] px-4 text-base font-bold">{ext.addVital(strings.healthSubTabs.vitals)}</button>
          </section>
          {/* 4. Next Doctor Visit (Only if scheduled) */}
          {nextAppointment && (
            <section aria-label={strings.nextVisit}>
              <button
                type="button"
                onClick={() => onInspectAppointment(nextAppointment)}
                className="w-full p-5 rounded-[24px] bg-white dark:bg-[#261E21] border-2 border-[#302629]/20 dark:border-white/25 text-start flex items-center gap-4"
              >
                <span className="w-14 h-14 rounded-2xl bg-[#FFE7E3] dark:bg-[#49252B] text-[#D95765] dark:text-[#F28B83] flex items-center justify-center shrink-0">
                  <Stethoscope className="w-7 h-7" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
                    {strings.nextVisit} · {nextAppointment.date} ·{' '}
                    {nextAppointment.time}
                  </p>
                  <p className="font-display text-xl font-bold text-[#302629] dark:text-[#FFF6F1] mt-0.5 truncate">
                    {nextAppointment.title}
                  </p>
                </div>
              </button>
            </section>
          )}
        </>
      )}
    </div>
  );
}
