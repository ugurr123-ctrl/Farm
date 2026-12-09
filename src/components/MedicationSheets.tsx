import { FormEvent, useState } from 'react';
import {
  AlarmClock,
  Check,
  Minus,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Trash2,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  FamilyMember,
  Medication,
  MedicationRecord,
  RecordedDoseStatus,
  ScheduleType,
  ScheduledDoseSlot,
} from '../types/famivelle';
import {
  computeSnoozeUntilLabel,
  estimateDaysRemaining,
  formatHistoryDateLabel,
  formatScheduleSummary,
  formatTime24To12,
  isLowStock,
} from '../utils/medicationHelpers';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { BottomSheet } from './BottomSheet';
import { MemberAvatar } from './MemberAvatar';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765] focus:ring-2 focus:ring-[#FFD4B8]/60 dark:focus:ring-[#D95765]/30';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5';

export function MedicationFormSheet({
  language = 'en',
  members,
  existingMedication,
  defaultMemberId,
  onClose,
  onSubmit,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  existingMedication?: Medication;
  defaultMemberId?: string;
  onClose: () => void;
  onSubmit: (medData: Omit<Medication, 'id'>) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingMedication);

  const [memberId, setMemberId] = useState(
    existingMedication?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [name, setName] = useState(existingMedication?.name ?? '');
  const [dosage, setDosage] = useState(existingMedication?.dosage ?? '');
  const [form, setForm] = useState<Medication['form']>(
    existingMedication?.form ?? 'Tablet'
  );
  const [dosePerIntake, setDosePerIntake] = useState(
    String(existingMedication?.dosePerIntake ?? 1)
  );
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    existingMedication?.scheduleType ?? 'daily'
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    existingMedication?.daysOfWeek.length
      ? existingMedication.daysOfWeek
      : [0, 1, 2, 3, 4, 5, 6]
  );
  const [times, setTimes] = useState<string[]>(
    existingMedication?.times.length ? existingMedication.times : ['08:00']
  );
  const [instructions, setInstructions] = useState(
    existingMedication?.instructions ?? ''
  );
  const [remainingUnits, setRemainingUnits] = useState(
    String(existingMedication?.remainingUnits ?? 30)
  );
  const [totalUnits, setTotalUnits] = useState(
    String(existingMedication?.totalUnits ?? 30)
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    String(existingMedication?.lowStockThreshold ?? 7)
  );
  const [refillDate, setRefillDate] = useState(
    existingMedication?.refillDate ?? '2026-12-29'
  );
  const [prescribedBy, setPrescribedBy] = useState(
    existingMedication?.prescribedBy ?? ''
  );
  const [error, setError] = useState('');

  const localizedWeekdays = Array.from({ length: 7 }, (_, idx) =>
    new Date(2026, 11, 6 + idx).toLocaleDateString(strings.locale, {
      weekday: 'short',
    })
  );

  const toggleDay = (dayIndex: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(dayIndex)) {
        return prev.length > 1 ? prev.filter((d) => d !== dayIndex) : prev;
      }
      return [...prev, dayIndex].sort((a, b) => a - b);
    });
  };

  const handleAddTime = () => {
    if (times.length >= 6) return;
    const defaults = ['08:00', '13:00', '19:30', '21:30', '10:00', '16:00'];
    const nextTime = defaults.find((t) => !times.includes(t)) ?? '12:00';
    setTimes((prev) => [...prev, nextTime]);
  };

  const handleUpdateTime = (idx: number, val: string) => {
    setTimes((prev) => prev.map((t, i) => (i === idx ? val : t)));
  };

  const handleRemoveTime = (idx: number) => {
    if (times.length <= 1) return;
    setTimes((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(ext.errMedName);
      return;
    }
    if (scheduleType === 'custom_days' && daysOfWeek.length === 0) {
      setError(ext.errChooseDay);
      return;
    }
    setError('');

    const cleanTimes =
      scheduleType === 'as_needed'
        ? []
        : Array.from(new Set(times.filter(Boolean))).sort();
    const finalTimes =
      scheduleType === 'as_needed'
        ? []
        : cleanTimes.length > 0
          ? cleanTimes
          : ['08:00'];

    const parsedTotal = Math.max(1, Number(totalUnits) || 30);
    const parsedRemaining = Math.max(0, Number(remainingUnits) || 0);
    const parsedThreshold = Math.max(1, Number(lowStockThreshold) || 7);
    const parsedPerIntake = Math.max(1, Number(dosePerIntake) || 1);

    onSubmit({
      memberId,
      name: name.trim(),
      dosage: dosage.trim() || `${parsedPerIntake} ${ext.medForms[form]}`,
      form,
      scheduleType,
      daysOfWeek:
        scheduleType === 'daily'
          ? [0, 1, 2, 3, 4, 5, 6]
          : scheduleType === 'custom_days'
            ? daysOfWeek
            : [],
      times: finalTimes,
      dosePerIntake: parsedPerIntake,
      instructions: instructions.trim(),
      remainingUnits: parsedRemaining,
      totalUnits: Math.max(parsedTotal, parsedRemaining),
      lowStockThreshold: parsedThreshold,
      unitLabel: ext.medForms[form],
      refillDate: refillDate || '2026-12-29',
      prescribedBy:
        prescribedBy.trim() ||
        members.find((m) => m.id === memberId)?.primaryDoctor ||
        '',
    });
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={
        isEditing
          ? ext.editMedTitle(existingMedication?.name ?? '')
          : ext.addMedTitle
      }
      subtitle={isEditing ? ext.editMedSub : ext.addMedSub}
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
          <label htmlFor="med-member" className={LABEL_CLASS}>
            {ext.familyMember}
          </label>
          <select
            id="med-member"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            className={INPUT_CLASS}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.relationship})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="med-name" className={LABEL_CLASS}>
              {ext.medName}
            </label>
            <input
              id="med-name"
              type="text"
              required
              placeholder="..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="med-dosage" className={LABEL_CLASS}>
              {ext.strengthDosage}
            </label>
            <input
              id="med-dosage"
              type="text"
              placeholder="500 mg"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="med-form" className={LABEL_CLASS}>
              {ext.form}
            </label>
            <select
              id="med-form"
              value={form}
              onChange={(e) => setForm(e.target.value as Medication['form'])}
              className={INPUT_CLASS}
            >
              {(
                ['Tablet', 'Capsule', 'Chewable', 'Drops', 'Inhaler', 'Syrup'] as const
              ).map((f) => (
                <option key={f} value={f}>
                  {ext.medForms[f]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="med-per-intake" className={LABEL_CLASS}>
              {ext.unitsPerDose}
            </label>
            <input
              id="med-per-intake"
              type="number"
              min={1}
              max={10}
              value={dosePerIntake}
              onChange={(e) => setDosePerIntake(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {/* Custom Schedule Builder */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 space-y-3.5">
          <div>
            <span className={LABEL_CLASS}>{ext.customSchedule}</span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C]">
              {(['daily', 'custom_days', 'as_needed'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setScheduleType(opt)}
                  className={`min-h-[36px] px-2 py-1.5 rounded-xl text-xs font-semibold transition-colors truncate ${
                    scheduleType === opt
                      ? 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                      : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                  }`}
                >
                  {ext.scheduleTypes[opt]}
                </button>
              ))}
            </div>
          </div>

          {scheduleType === 'custom_days' && (
            <div>
              <span className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-2">
                {ext.chooseDays}
              </span>
              <div className="grid grid-cols-7 gap-1">
                {localizedWeekdays.map((dayLabel, idx) => {
                  const active = daysOfWeek.includes(idx);
                  return (
                    <button
                      key={`${dayLabel}-${idx}`}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#D95765] text-white'
                          : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#6A5B60] dark:text-[#D2C0C5] border border-[#302629]/8 dark:border-white/12'
                      }`}
                    >
                      {dayLabel.slice(0, 2)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {scheduleType !== 'as_needed' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                  {ext.doseTimes(times.length)}
                </span>
                {times.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddTime}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[32px] px-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{ext.addTime}</span>
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {times.map((timeVal, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${ext.time} ${idx + 1}`}
                      value={timeVal}
                      onChange={(e) => handleUpdateTime(idx, e.target.value)}
                      className={`${INPUT_CLASS} flex-1 tabular-nums`}
                    />
                    {times.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTime(idx)}
                        aria-label={ext.delete}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Stock Tracking */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 space-y-3">
          <span className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
            {ext.stockTracking}
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="med-remaining"
                className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
              >
                {ext.currentStock}
              </label>
              <input
                id="med-remaining"
                type="number"
                min={0}
                max={999}
                value={remainingUnits}
                onChange={(e) => setRemainingUnits(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label
                htmlFor="med-pack"
                className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
              >
                {ext.packSize}
              </label>
              <input
                id="med-pack"
                type="number"
                min={1}
                max={999}
                value={totalUnits}
                onChange={(e) => setTotalUnits(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label
                htmlFor="med-low"
                className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
              >
                {ext.lowAlertAt}
              </label>
              <input
                id="med-low"
                type="number"
                min={1}
                max={100}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="med-refill"
                className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
              >
                {ext.targetRefillDate}
              </label>
              <input
                id="med-refill"
                type="date"
                value={refillDate}
                onChange={(e) => setRefillDate(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label
                htmlFor="med-doc"
                className="block text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
              >
                {ext.prescribedBy}
              </label>
              <input
                id="med-doc"
                type="text"
                placeholder="..."
                value={prescribedBy}
                onChange={(e) => setPrescribedBy(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="med-notes" className={LABEL_CLASS}>
            {ext.instructions}
          </label>
          <input
            id="med-notes"
            type="text"
            placeholder="..."
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="pt-2 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF1E8]/50 dark:hover:bg-[#34282C] transition-colors"
          >
            {strings.cancel}
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856] transition-colors"
          >
            {isEditing ? ext.saveChanges : ext.saveMedication}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

export function SnoozeDoseSheet({
  language = 'en',
  slot,
  member,
  onClose,
  onConfirmSnooze,
}: {
  language?: AppLanguage;
  slot: ScheduledDoseSlot;
  member?: FamilyMember;
  onClose: () => void;
  onConfirmSnooze: (minutes: number, note: string) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const [minutes, setMinutes] = useState(30);
  const [note, setNote] = useState('');

  const presets = [
    { value: 15, label: ext.min15 },
    { value: 30, label: ext.min30 },
    { value: 60, label: ext.hour1 },
    { value: 120, label: ext.hours2 },
  ];

  const previewTime = computeSnoozeUntilLabel(slot.scheduledTime24, minutes);

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={ext.snoozeTitle(slot.medication.name)}
      subtitle={ext.snoozeSub(
        member?.name ?? strings.tabs.family,
        slot.scheduledTimeLabel
      )}
    >
      <div className="space-y-4">
        <div>
          <span className={LABEL_CLASS}>{ext.remindAgainIn}</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {presets.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setMinutes(p.value)}
                aria-pressed={minutes === p.value}
                className={`min-h-[48px] rounded-2xl text-sm font-semibold transition-colors ${
                  minutes === p.value
                    ? 'bg-[#D95765] text-white shadow-xs'
                    : 'bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-2 tabular-nums">
            {ext.newReminderTime}{' '}
            <strong className="font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {previewTime}
            </strong>
          </p>
        </div>

        <div>
          <label htmlFor="snooze-note" className={LABEL_CLASS}>
            {ext.optionalNote}
          </label>
          <input
            id="snooze-note"
            type="text"
            placeholder="..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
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
            type="button"
            onClick={() => {
              onConfirmSnooze(minutes, note.trim());
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
          >
            <AlarmClock className="w-4 h-4" />
            <span>{ext.snoozeTo(previewTime)}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

export function MedicationDetailSheet({
  language = 'en',
  medication,
  owner,
  todaySlots,
  recentHistory,
  onClose,
  onEdit,
  onDelete,
  onMarkDoseTaken,
  onMarkDoseSkipped,
  onOpenSnoozeSlot,
  onUndoRecord,
  onLogPrnDose,
  onAdjustStock,
  onRefillMedication,
}: {
  language?: AppLanguage;
  medication: Medication;
  owner?: FamilyMember;
  todaySlots: ScheduledDoseSlot[];
  recentHistory: MedicationRecord[];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onMarkDoseTaken: (slot: ScheduledDoseSlot) => void;
  onMarkDoseSkipped: (slot: ScheduledDoseSlot) => void;
  onOpenSnoozeSlot: (slot: ScheduledDoseSlot) => void;
  onUndoRecord: (recordId: string) => void;
  onLogPrnDose: (med: Medication) => void;
  onAdjustStock: (medId: string, delta: number) => void;
  onRefillMedication: (medId: string) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pct = Math.min(
    100,
    Math.round(
      (medication.remainingUnits / Math.max(1, medication.totalUnits)) * 100
    )
  );
  const daysLeft = estimateDaysRemaining(medication);
  const low = isLowStock(medication);

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={medication.name}
      subtitle={`${medication.dosage} · ${ext.medForms[medication.form]} · ${owner?.name ?? strings.tabs.family}`}
    >
      <div className="space-y-5">
        {/* Schedule & Details */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#6A5B60] dark:text-[#D2C0C5]">
              {ext.scheduleLabel}
            </span>
            <span className="font-semibold text-[#302629] dark:text-[#FFF6F1] text-end tabular-nums">
              {formatScheduleSummary(medication, language)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[#6A5B60] dark:text-[#D2C0C5]">
              {ext.unitsPerDose}
            </span>
            <span className="font-medium text-[#302629] dark:text-[#FFF6F1] tabular-nums">
              {medication.dosePerIntake} {medication.unitLabel}
            </span>
          </div>
          {medication.prescribedBy && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#6A5B60] dark:text-[#D2C0C5]">
                {ext.prescribedBy}
              </span>
              <span className="font-medium text-[#302629] dark:text-[#FFF6F1]">
                {medication.prescribedBy}
              </span>
            </div>
          )}
          {medication.instructions && (
            <div className="pt-2 border-t border-[#302629]/7 dark:border-white/10">
              <p className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
                {ext.instructions}
              </p>
              <p className="text-sm text-[#302629] dark:text-[#FFF6F1] mt-1 leading-relaxed">
                {medication.instructions}
              </p>
            </div>
          )}
        </div>

        {/* Today's Dose Controls */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
            {ext.todaysDoses}
          </h3>
          {medication.scheduleType === 'as_needed' ? (
            <button
              type="button"
              onClick={() => onLogPrnDose(medication)}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{ext.logAsNeededNow}</span>
            </button>
          ) : todaySlots.length === 0 ? (
            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12">
              {ext.notScheduledToday}
            </p>
          ) : (
            <div className="space-y-2.5">
              {todaySlots.map((slot) => (
                <div
                  key={slot.slotKey}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                      {slot.scheduledTimeLabel}
                    </span>
                    <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                      {slot.status === 'snoozed' && slot.record?.snoozedUntil
                        ? ext.snoozedUntil(slot.record.snoozedUntil)
                        : slot.status === 'taken' && slot.record
                          ? ext.takenAt(slot.record.recordedAtLabel)
                          : ext.doseStatus[slot.status]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {slot.status !== 'taken' && (
                      <button
                        type="button"
                        onClick={() => onMarkDoseTaken(slot)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{strings.take}</span>
                      </button>
                    )}
                    {slot.status !== 'taken' && slot.status !== 'skipped' && (
                      <button
                        type="button"
                        onClick={() => onOpenSnoozeSlot(slot)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]"
                      >
                        <AlarmClock className="w-3.5 h-3.5" />
                        <span>{strings.snooze}</span>
                      </button>
                    )}
                    {slot.status !== 'taken' && slot.status !== 'skipped' && (
                      <button
                        type="button"
                        onClick={() => onMarkDoseSkipped(slot)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 text-[#6A5B60] dark:text-[#D2C0C5] text-xs font-semibold hover:text-[#302629] dark:hover:text-[#FFF6F1]"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>{strings.skip}</span>
                      </button>
                    )}
                    {slot.record && (
                      <button
                        type="button"
                        onClick={() => onUndoRecord(slot.record!.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{strings.undo}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock Tracking Card */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {ext.stockTracking}
            </span>
            <span
              className={`font-semibold tabular-nums ${
                low
                  ? 'text-[#B83D4C] dark:text-[#FFB3AC]'
                  : 'text-[#302629] dark:text-[#FFF6F1]'
              }`}
            >
              {medication.remainingUnits} / {medication.totalUnits}{' '}
              {medication.unitLabel}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                low ? 'bg-[#D95765]' : 'bg-[#F28B83]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
            <span>
              {daysLeft !== null
                ? ext.daysLeft(daysLeft)
                : ext.trackedAsNeeded}{' '}
              · {ext.alertAt(medication.lowStockThreshold)}
            </span>
            <span>
              {ext.refillDateShort} {medication.refillDate}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#302629]/7 dark:border-white/10">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAdjustStock(medication.id, -1)}
                aria-label="-1"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onAdjustStock(medication.id, 1)}
                aria-label="+1"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onRefillMedication(medication.id)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{ext.refillFullPack}</span>
            </button>
          </div>
        </div>

        {/* Recent Medication History */}
        <div>
          <h3 className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-2">
            {ext.recentHistory(recentHistory.length)}
          </h3>
          {recentHistory.length === 0 ? (
            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12">
              {ext.noDoseRecordsYet}
            </p>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
              {recentHistory.slice(0, 5).map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#302629] dark:text-[#FFF6F1]">
                      {ext.doseStatus[rec.status]}
                      {rec.snoozedUntil
                        ? ` ${ext.untilWord} ${rec.snoozedUntil}`
                        : ''}
                    </p>
                    <p className="text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums mt-0.5">
                      {formatHistoryDateLabel(rec.date, language)} ·{' '}
                      {formatTime24To12(rec.scheduledTime)} ·{' '}
                      {ext.loggedAt(rec.recordedAtLabel)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUndoRecord(rec.id)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{strings.undo}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit & Delete Controls */}
        <div className="pt-2 border-t border-[#302629]/8 dark:border-white/10 space-y-2.5">
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onEdit}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] transition-colors"
            >
              <Pencil className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
              <span>{ext.editMedication}</span>
            </button>
            {!confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFE7E3]/60 dark:hover:bg-[#49252B] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>{ext.delete}</span>
              </button>
            )}
          </div>

          {confirmDelete && (
            <div className="p-3.5 rounded-2xl bg-[#FFE7E3]/70 dark:bg-[#49252B] border border-[#D95765]/25 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#302629] dark:text-[#FFF6F1]">
                {ext.removeMedConfirm(medication.name)}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#261E21] text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]"
                >
                  {ext.keep}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete();
                    onClose();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
                >
                  {ext.confirmDelete}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

export function MedicationHistorySheet({
  language = 'en',
  members,
  history,
  onUndoRecord,
  onClose,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  history: MedicationRecord[];
  onUndoRecord: (recordId: string) => void;
  onClose: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const [statusFilter, setStatusFilter] = useState<'all' | RecordedDoseStatus>(
    'all'
  );
  const [memberFilter, setMemberFilter] = useState<string>('all');

  const memberById = Object.fromEntries(members.map((m) => [m.id, m]));

  const visible = history.filter((rec) => {
    if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
    if (memberFilter !== 'all' && rec.memberId !== memberFilter) return false;
    return true;
  });

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={strings.medicationHistory}
      subtitle={ext.medHistorySub}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#261E21]">
            {(['all', 'taken', 'snoozed', 'skipped'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                    : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                }`}
              >
                {st === 'all' ? strings.all : ext.doseStatus[st]}
              </button>
            ))}
          </div>

          <select
            aria-label={ext.familyMember}
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]"
          >
            <option value="all">{strings.allFamily}</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 text-center">
            <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
              {ext.noMatchingMedRecords}
            </p>
            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
              {ext.medHistoryEmptySub}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
            {visible.map((rec) => {
              const owner = memberById[rec.memberId];
              return (
                <div
                  key={rec.id}
                  className="p-4 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {owner && <MemberAvatar member={owner} size="sm" />}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                        {rec.medicationName}{' '}
                        <span className="font-normal text-[#6A5B60] dark:text-[#D2C0C5]">
                          · {rec.dosage}
                        </span>
                      </p>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                        <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                          {ext.doseStatus[rec.status]}
                        </span>
                        {rec.snoozedUntil
                          ? ` ${ext.untilWord} ${rec.snoozedUntil}`
                          : ''}
                        <span aria-hidden="true"> · </span>
                        <span>{formatHistoryDateLabel(rec.date, language)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{rec.recordedAtLabel}</span>
                      </p>
                      {rec.note && (
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1 italic">
                          {rec.note}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUndoRecord(rec.id)}
                    className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{strings.undo}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
