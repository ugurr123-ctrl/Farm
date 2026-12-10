import { ChangeEvent, FormEvent, useState } from 'react';
import { FileUp, Trash2 } from 'lucide-react';
import {
  AllergyRecord,
  AppLanguage,
  AppSettings,
  FamilyMember,
  FamilyReminder,
  HealthHistoryCategory,
  HealthHistoryItem,
  MedicalDocCategory,
  MedicalDocument,
  SymptomRecord,
  VaccinationRecord,
  VitalRecord,
  VitalType,
} from '../types/famivelle';
import { useLocalDateIso } from '../utils/localDate';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { BottomSheet } from './BottomSheet';
import { VITAL_META } from './HealthTrendChart';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765] focus:ring-2 focus:ring-[#FFD4B8]/60 dark:focus:ring-[#D95765]/30';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5';

// An untouched date follows the device day; a date explicitly supplied or edited stays pinned.
function useLocalDateField(initial?: string) {
  const todayIso = useLocalDateIso();
  const [date, setDate] = useState<string | undefined>(initial);
  return [date ?? todayIso, setDate, todayIso] as const;
}

function FormErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="p-3 rounded-2xl bg-[#FFE7E3] dark:bg-[#49252B] border border-[#D95765]/30 text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]"
    >
      {message}
    </p>
  );
}

function InlineDeleteRow({
  label,
  confirmText,
  keepLabel,
  deleteLabel,
  onConfirm,
}: {
  label: string;
  confirmText: string;
  keepLabel: string;
  deleteLabel: string;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="pt-3 border-t border-[#302629]/8 dark:border-white/10">
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#B83D4C] dark:hover:text-[#FFB3AC]"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{label}</span>
        </button>
      ) : (
        <div className="p-3.5 rounded-2xl bg-[#FFE7E3]/70 dark:bg-[#49252B] border border-[#D95765]/25 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#302629] dark:text-[#FFF6F1]">
            {confirmText}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-[36px] px-3 rounded-xl bg-white dark:bg-[#261E21] text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]"
            >
              {keepLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="min-h-[36px] px-3 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
            >
              {deleteLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function getDefaultUnitForVital(type: VitalType, settings: AppSettings): string {
  if (type === 'temperature') return settings.temperatureUnit;
  if (type === 'weight') return settings.weightUnit;
  return VITAL_META[type].defaultUnit;
}

export function VitalRecordFormSheet({
  members,
  settings,
  defaultMemberId,
  defaultType,
  existingRecord,
  onClose,
  onSubmit,
  onDelete,
}: {
  members: FamilyMember[];
  settings: AppSettings;
  defaultMemberId?: string;
  defaultType?: VitalType;
  existingRecord?: VitalRecord;
  onClose: () => void;
  onSubmit: (record: Omit<VitalRecord, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const isEditing = Boolean(existingRecord);
  const initialType: VitalType =
    existingRecord?.type ?? defaultType ?? 'blood_pressure';

  const [memberId, setMemberId] = useState(
    existingRecord?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [type, setType] = useState<VitalType>(initialType);
  const [value, setValue] = useState(
    existingRecord ? String(existingRecord.value) : ''
  );
  const [secondaryValue, setSecondaryValue] = useState(
    existingRecord?.secondaryValue !== undefined
      ? String(existingRecord.secondaryValue)
      : ''
  );
  const [unit, setUnit] = useState(
    existingRecord?.unit ?? getDefaultUnitForVital(initialType, settings)
  );
  const [date, setDate] = useLocalDateField(existingRecord?.date);
  const [timeLabel, setTimeLabel] = useState(
    existingRecord?.timeLabel ?? '08:00 AM'
  );
  const [context, setContext] = useState(existingRecord?.context ?? '');
  const [note, setNote] = useState(existingRecord?.note ?? '');
  const [error, setError] = useState('');

  const handleTypeChange = (nextType: VitalType) => {
    setType(nextType);
    setUnit(getDefaultUnitForVital(nextType, settings));
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numVal = Number(value);
    if (!value.trim() || Number.isNaN(numVal) || numVal <= 0) {
      setError(ext.errPositiveNumber);
      return;
    }

    let parsedSecondary: number | undefined;
    if (type === 'blood_pressure') {
      const sec = Number(secondaryValue);
      if (!secondaryValue.trim() || Number.isNaN(sec) || sec <= 0) {
        setError(ext.errBothBp);
        return;
      }
      parsedSecondary = sec;
    }

    if (!date) {
      setError(ext.errSelectDate);
      return;
    }

    setError('');
    onSubmit({
      memberId,
      type,
      value: numVal,
      secondaryValue: parsedSecondary,
      unit: unit.trim() || getDefaultUnitForVital(type, settings),
      date,
      timeLabel: timeLabel.trim() || '08:00 AM',
      context: context.trim() || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editVitalTitle : ext.logVitalTitle}
      subtitle={ext.vitalSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="vr-member" className={LABEL_CLASS}>
              {ext.familyMember}
            </label>
            <select
              id="vr-member"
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
            <label htmlFor="vr-type" className={LABEL_CLASS}>
              {ext.measurement}
            </label>
            <select
              id="vr-type"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as VitalType)}
              className={INPUT_CLASS}
            >
              {(Object.keys(VITAL_META) as VitalType[]).map((vt) => (
                <option key={vt} value={vt}>
                  {strings.vitals[vt]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {type === 'blood_pressure' ? (
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="vr-sys" className={LABEL_CLASS}>
                {ext.systolic}
              </label>
              <input
                id="vr-sys"
                type="number"
                step="1"
                placeholder="122"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="vr-dia" className={LABEL_CLASS}>
                {ext.diastolic}
              </label>
              <input
                id="vr-dia"
                type="number"
                step="1"
                placeholder="78"
                value={secondaryValue}
                onChange={(e) => setSecondaryValue(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="vr-unit" className={LABEL_CLASS}>
                {ext.unit}
              </label>
              <input
                id="vr-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label htmlFor="vr-val" className={LABEL_CLASS}>
                {ext.readingValue}
              </label>
              <input
                id="vr-val"
                type="number"
                step="0.1"
                placeholder={VITAL_META[type].placeholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="vr-unit" className={LABEL_CLASS}>
                {ext.unit}
              </label>
              <input
                id="vr-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="vr-date" className={LABEL_CLASS}>
              {ext.date}
            </label>
            <input
              id="vr-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="vr-time" className={LABEL_CLASS}>
              {ext.time}
            </label>
            <input
              id="vr-time"
              type="text"
              placeholder="08:00"
              value={timeLabel}
              onChange={(e) => setTimeLabel(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="vr-context" className={LABEL_CLASS}>
            {ext.contextOptional}
          </label>
          <input
            id="vr-context"
            type="text"
            placeholder="..."
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="vr-note" className={LABEL_CLASS}>
            {ext.personalNoteOptional}
          </label>
          <textarea
            id="vr-note"
            rows={2}
            placeholder="..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={`${INPUT_CLASS} min-h-[70px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveReading}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteReading}
            confirmText={ext.deleteReadingConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function SymptomFormSheet({
  language = 'en',
  members,
  defaultMemberId,
  existingSymptom,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultMemberId?: string;
  existingSymptom?: SymptomRecord;
  onClose: () => void;
  onSubmit: (symptom: Omit<SymptomRecord, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingSymptom);
  const [memberId, setMemberId] = useState(
    existingSymptom?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [name, setName] = useState(existingSymptom?.name ?? '');
  const [intensity, setIntensity] = useState<SymptomRecord['intensity']>(
    existingSymptom?.intensity ?? 'Mild'
  );
  const [status, setStatus] = useState<SymptomRecord['status']>(
    existingSymptom?.status ?? 'Ongoing'
  );
  const [date, setDate, todayIso] = useLocalDateField(existingSymptom?.date);
  const [timeLabel, setTimeLabel] = useState(
    existingSymptom?.timeLabel ?? '09:00 AM'
  );
  const [notes, setNotes] = useState(existingSymptom?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(ext.errSymptomDesc);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      name: name.trim(),
      intensity,
      status,
      date: date || todayIso,
      timeLabel: timeLabel.trim() || '09:00 AM',
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editSymptomTitle : strings.logSymptom}
      subtitle={ext.symptomSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div>
          <label htmlFor="sym-member" className={LABEL_CLASS}>
            {ext.familyMember}
          </label>
          <select
            id="sym-member"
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
          <label htmlFor="sym-name" className={LABEL_CLASS}>
            {ext.symptomDescription}
          </label>
          <input
            id="sym-name"
            type="text"
            placeholder="..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sym-intensity" className={LABEL_CLASS}>
              {ext.observedIntensity}
            </label>
            <select
              id="sym-intensity"
              value={intensity}
              onChange={(e) =>
                setIntensity(e.target.value as SymptomRecord['intensity'])
              }
              className={INPUT_CLASS}
            >
              <option value="Mild">{ext.symptomIntensity.Mild}</option>
              <option value="Moderate">{ext.symptomIntensity.Moderate}</option>
              <option value="Severe">{ext.symptomIntensity.Severe}</option>
            </select>
          </div>
          <div>
            <label htmlFor="sym-status" className={LABEL_CLASS}>
              {ext.status}
            </label>
            <select
              id="sym-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as SymptomRecord['status'])
              }
              className={INPUT_CLASS}
            >
              <option value="Ongoing">{ext.symptomStatus.Ongoing}</option>
              <option value="Resolved">{ext.symptomStatus.Resolved}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sym-date" className={LABEL_CLASS}>
              {ext.date}
            </label>
            <input
              id="sym-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="sym-time" className={LABEL_CLASS}>
              {ext.timeNoted}
            </label>
            <input
              id="sym-time"
              type="text"
              value={timeLabel}
              onChange={(e) => setTimeLabel(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="sym-notes" className={LABEL_CLASS}>
            {ext.notes}
          </label>
          <textarea
            id="sym-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[72px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveSymptom}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteSymptom}
            confirmText={ext.deleteSymptomConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function AllergyFormSheet({
  language = 'en',
  members,
  defaultMemberId,
  existingAllergy,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultMemberId?: string;
  existingAllergy?: AllergyRecord;
  onClose: () => void;
  onSubmit: (allergy: Omit<AllergyRecord, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingAllergy);
  const [memberId, setMemberId] = useState(
    existingAllergy?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [allergen, setAllergen] = useState(existingAllergy?.allergen ?? '');
  const [category, setCategory] = useState<AllergyRecord['category']>(
    existingAllergy?.category ?? 'Food'
  );
  const [reaction, setReaction] = useState(existingAllergy?.reaction ?? '');
  const [severity, setSeverity] = useState<AllergyRecord['severity']>(
    existingAllergy?.severity ?? 'Mild'
  );
  const [notedDate, setNotedDate, todayIso] = useLocalDateField(existingAllergy?.notedDate);
  const [notes, setNotes] = useState(existingAllergy?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!allergen.trim()) {
      setError(ext.errAllergen);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      allergen: allergen.trim(),
      category,
      reaction: reaction.trim() || '—',
      severity,
      notedDate: notedDate || todayIso,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editAllergyTitle : ext.addAllergyTitle}
      subtitle={ext.allergySub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="alg-member" className={LABEL_CLASS}>
              {ext.familyMember}
            </label>
            <select
              id="alg-member"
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
            <label htmlFor="alg-cat" className={LABEL_CLASS}>
              {ext.category}
            </label>
            <select
              id="alg-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as AllergyRecord['category'])
              }
              className={INPUT_CLASS}
            >
              <option value="Food">{ext.allergyCategory.Food}</option>
              <option value="Medication">{ext.allergyCategory.Medication}</option>
              <option value="Environmental">
                {ext.allergyCategory.Environmental}
              </option>
              <option value="Other">{ext.allergyCategory.Other}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="alg-name" className={LABEL_CLASS}>
            {ext.allergen}
          </label>
          <input
            id="alg-name"
            type="text"
            placeholder="..."
            value={allergen}
            onChange={(e) => setAllergen(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="alg-reaction" className={LABEL_CLASS}>
            {ext.recordedReaction}
          </label>
          <input
            id="alg-reaction"
            type="text"
            placeholder="..."
            value={reaction}
            onChange={(e) => setReaction(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="alg-sev" className={LABEL_CLASS}>
              {ext.severityNoted}
            </label>
            <select
              id="alg-sev"
              value={severity}
              onChange={(e) =>
                setSeverity(e.target.value as AllergyRecord['severity'])
              }
              className={INPUT_CLASS}
            >
              <option value="Mild">{ext.symptomIntensity.Mild}</option>
              <option value="Moderate">{ext.symptomIntensity.Moderate}</option>
              <option value="Severe">{ext.symptomIntensity.Severe}</option>
            </select>
          </div>
          <div>
            <label htmlFor="alg-date" className={LABEL_CLASS}>
              {ext.dateNoted}
            </label>
            <input
              id="alg-date"
              type="date"
              value={notedDate}
              onChange={(e) => setNotedDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="alg-notes" className={LABEL_CLASS}>
            {ext.additionalNotes}
          </label>
          <textarea
            id="alg-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[70px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveAllergy}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteAllergy}
            confirmText={ext.deleteAllergyConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function VaccinationFormSheet({
  language = 'en',
  members,
  defaultMemberId,
  existingVaccination,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultMemberId?: string;
  existingVaccination?: VaccinationRecord;
  onClose: () => void;
  onSubmit: (vac: Omit<VaccinationRecord, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingVaccination);
  const [memberId, setMemberId] = useState(
    existingVaccination?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [vaccineName, setVaccineName] = useState(
    existingVaccination?.vaccineName ?? ''
  );
  const [doseLabel, setDoseLabel] = useState(
    existingVaccination?.doseLabel ?? ''
  );
  const [dateAdministered, setDateAdministered] = useLocalDateField(existingVaccination?.dateAdministered);
  const [nextDueDate, setNextDueDate] = useState(
    existingVaccination?.nextDueDate ?? ''
  );
  const [provider, setProvider] = useState(existingVaccination?.provider ?? '');
  const [lotNumber, setLotNumber] = useState(
    existingVaccination?.lotNumber ?? ''
  );
  const [notes, setNotes] = useState(existingVaccination?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!vaccineName.trim()) {
      setError(ext.errVaccineName);
      return;
    }
    if (!dateAdministered) {
      setError(ext.errDateReceived);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      vaccineName: vaccineName.trim(),
      doseLabel: doseLabel.trim() || '—',
      dateAdministered,
      nextDueDate: nextDueDate || undefined,
      provider: provider.trim() || '—',
      lotNumber: lotNumber.trim() || undefined,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editVaccineTitle : ext.addVaccineTitle}
      subtitle={ext.vaccineSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div>
          <label htmlFor="vac-member" className={LABEL_CLASS}>
            {ext.familyMember}
          </label>
          <select
            id="vac-member"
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="vac-name" className={LABEL_CLASS}>
              {ext.vaccineName}
            </label>
            <input
              id="vac-name"
              type="text"
              placeholder="..."
              value={vaccineName}
              onChange={(e) => setVaccineName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="vac-dose" className={LABEL_CLASS}>
              {ext.doseSeriesLabel}
            </label>
            <input
              id="vac-dose"
              type="text"
              placeholder="..."
              value={doseLabel}
              onChange={(e) => setDoseLabel(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="vac-date" className={LABEL_CLASS}>
              {ext.dateReceived}
            </label>
            <input
              id="vac-date"
              type="date"
              value={dateAdministered}
              onChange={(e) => setDateAdministered(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="vac-next" className={LABEL_CLASS}>
              {ext.nextScheduledOpt}
            </label>
            <input
              id="vac-next"
              type="date"
              value={nextDueDate}
              onChange={(e) => setNextDueDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="vac-provider" className={LABEL_CLASS}>
              {ext.clinicOrPharmacy}
            </label>
            <input
              id="vac-provider"
              type="text"
              placeholder="..."
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="vac-lot" className={LABEL_CLASS}>
              {ext.lotNumberOpt}
            </label>
            <input
              id="vac-lot"
              type="text"
              placeholder="FL-2641A"
              value={lotNumber}
              onChange={(e) => setLotNumber(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="vac-notes" className={LABEL_CLASS}>
            {ext.notes}
          </label>
          <textarea
            id="vac-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[70px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveVaccination}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteVaccine}
            confirmText={ext.deleteVaccineConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function HealthHistoryFormSheet({
  language = 'en',
  members,
  defaultMemberId,
  existingItem,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultMemberId?: string;
  existingItem?: HealthHistoryItem;
  onClose: () => void;
  onSubmit: (item: Omit<HealthHistoryItem, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingItem);
  const [memberId, setMemberId] = useState(
    existingItem?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [title, setTitle] = useState(existingItem?.title ?? '');
  const [category, setCategory] = useState<HealthHistoryCategory>(
    existingItem?.category ?? 'Past Visit'
  );
  const [date, setDate, todayIso] = useLocalDateField(existingItem?.date);
  const [provider, setProvider] = useState(existingItem?.provider ?? '');
  const [notes, setNotes] = useState(existingItem?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(ext.errHistoryTitle);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      title: title.trim(),
      category,
      date: date || todayIso,
      provider: provider.trim() || '—',
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editHistoryTitle : ext.addHistoryTitle}
      subtitle={ext.historySub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hh-member" className={LABEL_CLASS}>
              {ext.familyMember}
            </label>
            <select
              id="hh-member"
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
            <label htmlFor="hh-cat" className={LABEL_CLASS}>
              {ext.category}
            </label>
            <select
              id="hh-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as HealthHistoryCategory)
              }
              className={INPUT_CLASS}
            >
              <option value="Past Visit">
                {ext.healthHistoryCategory['Past Visit']}
              </option>
              <option value="Procedure">
                {ext.healthHistoryCategory.Procedure}
              </option>
              <option value="Milestone">
                {ext.healthHistoryCategory.Milestone}
              </option>
              <option value="Family History">
                {ext.healthHistoryCategory['Family History']}
              </option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="hh-title" className={LABEL_CLASS}>
            {ext.titleLabel}
          </label>
          <input
            id="hh-title"
            type="text"
            placeholder="..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hh-date" className={LABEL_CLASS}>
              {ext.date}
            </label>
            <input
              id="hh-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="hh-provider" className={LABEL_CLASS}>
              {ext.providerClinic}
            </label>
            <input
              id="hh-provider"
              type="text"
              placeholder="..."
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="hh-notes" className={LABEL_CLASS}>
            {ext.summaryNotes}
          </label>
          <textarea
            id="hh-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[72px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveEntry}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteHistory}
            confirmText={ext.deleteHistoryConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function MedicalDocumentFormSheet({
  language = 'en',
  members,
  defaultMemberId,
  existingDocument,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultMemberId?: string;
  existingDocument?: MedicalDocument;
  onClose: () => void;
  onSubmit: (doc: Omit<MedicalDocument, 'id'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingDocument);
  const [memberId, setMemberId] = useState(
    existingDocument?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [title, setTitle] = useState(existingDocument?.title ?? '');
  const [category, setCategory] = useState<MedicalDocCategory>(
    existingDocument?.category ?? 'Lab Summary'
  );
  const [folder, setFolder] = useState(existingDocument?.folder ?? '');
  const [date, setDate, todayIso] = useLocalDateField(existingDocument?.date);
  const [provider, setProvider] = useState(existingDocument?.provider ?? '');
  const [fileName, setFileName] = useState(existingDocument?.fileName ?? '');
  const [fileSizeLabel, setFileSizeLabel] = useState(
    existingDocument?.fileSizeLabel ?? 'PDF'
  );
  const [notes, setNotes] = useState(existingDocument?.notes ?? '');
  const [error, setError] = useState('');

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const fileExt = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSizeLabel(`${fileExt} · ${kb} KB`);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(ext.errDocTitle);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      title: title.trim(),
      category,
      folder: folder.trim() || ext.docCategory[category],
      date: date || todayIso,
      provider: provider.trim() || '—',
      fileName:
        fileName.trim() ||
        `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`,
      fileSizeLabel: fileSizeLabel.trim() || 'PDF',
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editDocTitle : ext.organizeDocTitle}
      subtitle={ext.docSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        {/* Local File Reference Picker */}
        <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-dashed border-[#D95765]/40 cursor-pointer hover:bg-[#FFF1E8]/60 dark:hover:bg-[#34282C] transition-colors">
          <span className="w-10 h-10 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83] flex items-center justify-center shrink-0">
            <FileUp className="w-5 h-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
              {fileName || ext.attachFileRef}
            </p>
            <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {fileName ? fileSizeLabel : ext.attachFileHint}
            </p>
          </div>
          <input
            type="file"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <div>
          <label htmlFor="doc-title" className={LABEL_CLASS}>
            {ext.documentTitle}
          </label>
          <input
            id="doc-title"
            type="text"
            placeholder="..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="doc-member" className={LABEL_CLASS}>
              {ext.familyMember}
            </label>
            <select
              id="doc-member"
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
            <label htmlFor="doc-cat" className={LABEL_CLASS}>
              {ext.category}
            </label>
            <select
              id="doc-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as MedicalDocCategory)
              }
              className={INPUT_CLASS}
            >
              <option value="Lab Summary">
                {ext.docCategory['Lab Summary']}
              </option>
              <option value="Insurance">{ext.docCategory.Insurance}</option>
              <option value="Immunization">
                {ext.docCategory.Immunization}
              </option>
              <option value="Prescription">
                {ext.docCategory.Prescription}
              </option>
              <option value="Visit Summary">
                {ext.docCategory['Visit Summary']}
              </option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="doc-folder" className={LABEL_CLASS}>
              {ext.folderLabel}
            </label>
            <input
              id="doc-folder"
              type="text"
              placeholder="..."
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="doc-date" className={LABEL_CLASS}>
              {ext.documentDate}
            </label>
            <input
              id="doc-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="doc-provider" className={LABEL_CLASS}>
            {ext.clinicLabInsurer}
          </label>
          <input
            id="doc-provider"
            type="text"
            placeholder="..."
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="doc-notes" className={LABEL_CLASS}>
            {ext.notes}
          </label>
          <textarea
            id="doc-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[70px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveDocument}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteDoc}
            confirmText={ext.deleteDocConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}

export function ReminderFormSheet({
  language = 'en',
  members,
  defaultDate,
  defaultMemberId,
  existingReminder,
  onClose,
  onSubmit,
  onDelete,
}: {
  language?: AppLanguage;
  members: FamilyMember[];
  defaultDate?: string;
  defaultMemberId?: string;
  existingReminder?: FamilyReminder;
  onClose: () => void;
  onSubmit: (reminder: Omit<FamilyReminder, 'id' | 'completed'>) => void;
  onDelete?: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const isEditing = Boolean(existingReminder);
  const [memberId, setMemberId] = useState(
    existingReminder?.memberId ??
      (defaultMemberId && defaultMemberId !== 'all'
        ? defaultMemberId
        : members[0]?.id ?? '')
  );
  const [title, setTitle] = useState(existingReminder?.title ?? '');
  const [date, setDate] = useLocalDateField(existingReminder?.date ?? defaultDate);
  const [time, setTime] = useState(existingReminder?.time ?? '09:00 AM');
  const [category, setCategory] = useState<FamilyReminder['category']>(
    existingReminder?.category ?? 'Wellness'
  );
  const [notes, setNotes] = useState(existingReminder?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(ext.errReminderTitle);
      return;
    }
    if (!date) {
      setError(ext.errReminderDate);
      return;
    }
    setError('');
    onSubmit({
      memberId,
      title: title.trim(),
      date,
      time: time.trim() || '09:00 AM',
      category,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={isEditing ? ext.editReminderTitle : ext.addReminderTitle}
      subtitle={ext.reminderSub}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormErrorBanner message={error} />

        <div>
          <label htmlFor="rem-title" className={LABEL_CLASS}>
            {ext.reminderTitle}
          </label>
          <input
            id="rem-title"
            type="text"
            placeholder="..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rem-member" className={LABEL_CLASS}>
              {ext.familyMember}
            </label>
            <select
              id="rem-member"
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
            <label htmlFor="rem-cat" className={LABEL_CLASS}>
              {ext.category}
            </label>
            <select
              id="rem-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as FamilyReminder['category'])
              }
              className={INPUT_CLASS}
            >
              <option value="Wellness">{ext.reminderCategory.Wellness}</option>
              <option value="Refill">{ext.reminderCategory.Refill}</option>
              <option value="Follow-up">
                {ext.reminderCategory['Follow-up']}
              </option>
              <option value="General">{ext.reminderCategory.General}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rem-date" className={LABEL_CLASS}>
              {ext.date}
            </label>
            <input
              id="rem-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="rem-time" className={LABEL_CLASS}>
              {ext.time}
            </label>
            <input
              id="rem-time"
              type="text"
              placeholder="09:00"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="rem-notes" className={LABEL_CLASS}>
            {ext.notesOptional}
          </label>
          <textarea
            id="rem-notes"
            rows={2}
            placeholder="..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${INPUT_CLASS} min-h-[68px] resize-none`}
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
            {isEditing ? ext.saveChanges : ext.saveReminder}
          </button>
        </div>

        {isEditing && onDelete && (
          <InlineDeleteRow
            label={ext.deleteReminder}
            confirmText={ext.deleteReminderConfirm}
            keepLabel={ext.keep}
            deleteLabel={ext.delete}
            onConfirm={() => {
              onDelete();
              onClose();
            }}
          />
        )}
      </form>
    </BottomSheet>
  );
}
