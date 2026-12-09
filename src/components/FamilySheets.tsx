import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  CloudSun,
  Droplets,
  KeyRound,
  Lock,
  Minus,
  Moon,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  AppLanguage,
  CareRole,
  CareTaskCategory,
  FamilyMember,
  MemberPermissions,
  SharedCareTask,
  WellnessCheckIn,
  WellnessMood,
} from '../types/famivelle';
import { DEFAULT_PERMISSIONS_BY_ROLE } from '../data/sampleData';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getCharacterStrings } from '../utils/characterI18n';
import { getConnectStrings } from '../utils/connectI18n';
import { getPlanStrings } from '../utils/planI18n';
import { BottomSheet } from './BottomSheet';
import {
  AVATAR_BG_SWATCHES,
  CHARACTER_CATALOG,
  CharacterCategory,
} from './CharacterAvatarArt';
import { MemberAvatar } from './MemberAvatar';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765] focus:ring-2 focus:ring-[#FFD4B8]/60 dark:focus:ring-[#D95765]/30';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5';

export const CARE_ROLE_LABELS: Record<CareRole, string> = {
  organizer: 'Care Organizer',
  caregiver: 'Adult Caregiver',
  assisted: 'Assisted Care',
  child: 'Child Profile',
};

const CATEGORY_TABS: ('all' | CharacterCategory)[] = [
  'all',
  'adults',
  'seniors',
  'kids',
  'companions',
  'portraits',
  'monograms',
];

export function FamilyMemberFormSheet({
  existingMember,
  canDelete = true,
  language = 'en',
  householdInviteCode,
  onSwitchToInviteCode,
  onClose,
  onSubmit,
  onDelete,
}: {
  existingMember?: FamilyMember;
  canDelete?: boolean;
  language?: AppLanguage;
  householdInviteCode?: string;
  onSwitchToInviteCode?: () => void;
  onClose: () => void;
  onSubmit: (memberData: Omit<FamilyMember, 'id'>) => void;
  onDelete?: () => void;
}) {
  const isEditing = Boolean(existingMember);
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const charStr = getCharacterStrings(language);
  const cStr = getConnectStrings(language);
  const pStr = getPlanStrings(language);

  const initialPreset =
    CHARACTER_CATALOG.find(
      (p) =>
        (existingMember?.avatarUrl && p.avatarUrl === existingMember.avatarUrl) ||
        (!existingMember?.avatarUrl &&
          !p.avatarUrl &&
          p.avatarBg === existingMember?.avatarBg)
    ) ?? CHARACTER_CATALOG[0];

  const [name, setName] = useState(existingMember?.name ?? '');
  const [relationship, setRelationship] = useState(
    existingMember?.relationship ?? ''
  );
  const [age, setAge] = useState(
    existingMember && existingMember.age > 0 ? String(existingMember.age) : ''
  );
  const [bloodType, setBloodType] = useState(existingMember?.bloodType ?? 'O+');
  const [careRole, setCareRole] = useState<CareRole>(
    existingMember?.careRole ?? 'caregiver'
  );
  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset.id);
  const [selectedBg, setSelectedBg] = useState(
    existingMember?.avatarBg ?? initialPreset.avatarBg
  );
  const [selectedAccent, setSelectedAccent] = useState(
    existingMember?.accentColor ?? initialPreset.accentColor
  );
  const [charCategory, setCharCategory] = useState<'all' | CharacterCategory>(
    'all'
  );
  const [primaryDoctor, setPrimaryDoctor] = useState(
    existingMember?.primaryDoctor ?? ''
  );
  const [pharmacy, setPharmacy] = useState(existingMember?.pharmacy ?? '');
  const [emergencyPhone, setEmergencyPhone] = useState(
    existingMember?.emergencyPhone ?? ''
  );
  const [allergies, setAllergies] = useState(
    existingMember?.allergies.join(', ') ?? ''
  );
  const [careNote, setCareNote] = useState(existingMember?.careNote ?? '');
  const [sharesVitals, setSharesVitals] = useState(
    existingMember?.sharesVitals ?? true
  );
  const [preferSeniorMode, setPreferSeniorMode] = useState(
    existingMember?.preferSeniorMode ?? false
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  const activePreset =
    CHARACTER_CATALOG.find((p) => p.id === selectedPresetId) ??
    CHARACTER_CATALOG[0];

  const filteredCharacters = useMemo(() => {
    if (charCategory === 'all') return CHARACTER_CATALOG;
    return CHARACTER_CATALOG.filter((c) => c.category === charCategory);
  }, [charCategory]);

  const handleSelectCharacter = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = CHARACTER_CATALOG.find((p) => p.id === presetId);
    if (found) {
      setSelectedBg(found.avatarBg);
      setSelectedAccent(found.accentColor);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(ext.errFirstName);
      return;
    }
    const trimmedAge = age.trim();
    const parsedAge = trimmedAge === '' ? 0 : Number(trimmedAge);
    if (Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 120) {
      setError(ext.errAge);
      return;
    }
    setError('');

    const permissions: MemberPermissions =
      existingMember && existingMember.careRole === careRole
        ? existingMember.permissions
        : { ...DEFAULT_PERMISSIONS_BY_ROLE[careRole] };

    onSubmit({
      name: name.trim(),
      relationship: relationship.trim() || ext.familyMember,
      age: Math.max(0, parsedAge),
      bloodType,
      avatarUrl: activePreset.avatarUrl,
      avatarBg: selectedBg,
      accentColor: selectedAccent,
      careRole,
      permissions,
      allergies: allergies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      primaryDoctor: primaryDoctor.trim(),
      pharmacy: pharmacy.trim(),
      emergencyPhone: emergencyPhone.trim(),
      careNote: careNote.trim(),
      connectionStatus: existingMember?.connectionStatus ?? 'connected',
      inviteCodeUsed: existingMember?.inviteCodeUsed ?? householdInviteCode,
      sharesVitals,
      syncedSource: existingMember?.syncedSource,
      preferSeniorMode,
    });
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={
        isEditing
          ? ext.editMemberTitle(existingMember?.name ?? '')
          : ext.addMemberTitle
      }
      subtitle={isEditing ? ext.editMemberSub : ext.addMemberSub}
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

        {/* Invite Code Link Banner when adding a new family member */}
        {!isEditing && onSwitchToInviteCode && (
          <button
            type="button"
            onClick={onSwitchToInviteCode}
            className="w-full p-3.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/14 flex items-center justify-between gap-3 text-start hover:border-[#D95765] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#D95765] text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {cStr.tabJoinWithCode} / {cStr.inviteCodeBtn}
                </p>
                <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                  {householdInviteCode
                    ? `${cStr.yourHouseholdCode}: ${householdInviteCode}`
                    : cStr.familyCircleSubtitle}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] shrink-0">
              {cStr.inviteCodeBtn}
            </span>
          </button>
        )}

        {/* Expanded Character Picker */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 space-y-3.5">
          {/* Live Character Preview */}
          <div className="flex items-center gap-4">
            <MemberAvatar
              member={{
                name: name.trim() || '?',
                avatarUrl: activePreset.avatarUrl,
                avatarBg: selectedBg,
                accentColor: selectedAccent,
              }}
              size="xl"
              active
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {charStr.chooseCharacter}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
                {charStr.chooseCharacterSub(CHARACTER_CATALOG.length)}
              </p>
            </div>
          </div>

          {/* Character Category Tabs */}
          <div
            role="tablist"
            aria-label={charStr.chooseCharacter}
            className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517]"
          >
            {CATEGORY_TABS.map((cat) => {
              const active = charCategory === cat;
              const count =
                cat === 'all'
                  ? CHARACTER_CATALOG.length
                  : CHARACTER_CATALOG.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCharCategory(cat)}
                  className={`px-2.5 py-1.5 min-h-[32px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[#D95765] text-white shadow-xs'
                      : 'text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1]'
                  }`}
                >
                  {charStr.categories[cat]} ({count})
                </button>
              );
            })}
          </div>

          {/* Character Grid (no nested scroll) */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-0.5">
            {filteredCharacters.map((preset) => {
              const selected = preset.id === selectedPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectCharacter(preset.id)}
                  aria-label={preset.label}
                  aria-pressed={selected}
                  title={preset.label}
                  className={`relative min-h-[60px] rounded-2xl flex items-center justify-center p-1.5 transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                    selected
                      ? 'bg-[#FFF1E8] dark:bg-[#49252B] ring-2 ring-[#D95765]'
                      : 'bg-[#FFF7F2] dark:bg-[#34282C] hover:bg-[#FFF1E8]/80 dark:hover:bg-[#3F3136]'
                  }`}
                >
                  <MemberAvatar
                    member={{
                      name: name.trim() || 'FM',
                      avatarUrl: preset.avatarUrl,
                      avatarBg: selected ? selectedBg : preset.avatarBg,
                      accentColor: preset.accentColor,
                    }}
                    size="md"
                  />
                  {selected && (
                    <span className="absolute top-1 end-1 w-4 h-4 rounded-full bg-[#D95765] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Backdrop Color Swatches */}
          <div className="pt-2.5 border-t border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px] font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
              {charStr.backdropColor}
            </span>
            <div className="flex items-center gap-1.5">
              {AVATAR_BG_SWATCHES.map((swatch) => {
                const isSelected = selectedBg === swatch.hex;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => {
                      setSelectedBg(swatch.hex);
                      setSelectedAccent(swatch.accent);
                    }}
                    aria-label={swatch.id}
                    aria-pressed={isSelected}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                      isSelected
                        ? 'ring-2 ring-[#D95765] ring-offset-2 ring-offset-white dark:ring-offset-[#261E21] scale-105'
                        : 'ring-1 ring-[#302629]/15 dark:ring-white/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && (
                      <Check
                        className="w-3.5 h-3.5 text-[#302629]"
                        strokeWidth={2.8}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="mem-name" className={LABEL_CLASS}>
              {ext.firstName} *
            </label>
            <input
              id="mem-name"
              type="text"
              required
              placeholder="..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mem-rel" className={LABEL_CLASS}>
              {ext.relationship}
            </label>
            <input
              id="mem-rel"
              type="text"
              placeholder={charStr.ageOptionalHint}
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label htmlFor="mem-age" className={LABEL_CLASS}>
              {ext.age}
            </label>
            <input
              id="mem-age"
              type="number"
              min={0}
              max={120}
              placeholder="—"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="mem-blood" className={LABEL_CLASS}>
              {ext.bloodType}
            </label>
            <select
              id="mem-blood"
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className={INPUT_CLASS}
            >
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mem-role" className={LABEL_CLASS}>
              {ext.careRole}
            </label>
            <select
              id="mem-role"
              value={careRole}
              onChange={(e) => setCareRole(e.target.value as CareRole)}
              className={INPUT_CLASS}
            >
              <option value="organizer">{ext.careRoles.organizer}</option>
              <option value="caregiver">{ext.careRoles.caregiver}</option>
              <option value="assisted">{ext.careRoles.assisted}</option>
              <option value="child">{ext.careRoles.child}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="mem-doc" className={LABEL_CLASS}>
              {strings.primaryDoctor}
            </label>
            <input
              id="mem-doc"
              type="text"
              placeholder={charStr.ageOptionalHint}
              value={primaryDoctor}
              onChange={(e) => setPrimaryDoctor(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mem-phone" className={LABEL_CLASS}>
              {ext.emergencyContact}
            </label>
            <input
              id="mem-phone"
              type="text"
              placeholder={charStr.ageOptionalHint}
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="mem-pharmacy" className={LABEL_CLASS}>
              {ext.preferredPharmacy}
            </label>
            <input
              id="mem-pharmacy"
              type="text"
              placeholder={charStr.ageOptionalHint}
              value={pharmacy}
              onChange={(e) => setPharmacy(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mem-allergy" className={LABEL_CLASS}>
              {ext.allergiesComma}
            </label>
            <input
              id="mem-allergy"
              type="text"
              placeholder={charStr.ageOptionalHint}
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="mem-note" className={LABEL_CLASS}>
            {ext.carePreferencesNotes}
          </label>
          <textarea
            id="mem-note"
            rows={2}
            placeholder={ext.notesOptional}
            value={careNote}
            onChange={(e) => setCareNote(e.target.value)}
            className={`${INPUT_CLASS} min-h-[72px] resize-none`}
          />
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 cursor-pointer">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {cStr.shareVitalsMemberLabel}
            </p>
            <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {cStr.shareVitalsMemberDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={sharesVitals}
            onChange={(e) => setSharesVitals(e.target.checked)}
            className="w-4 h-4 accent-[#D95765] shrink-0"
          />
        </label>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 cursor-pointer">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {pStr.preferSeniorLabel}
            </p>
            <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {pStr.preferSeniorDesc}
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferSeniorMode}
            onChange={(e) => setPreferSeniorMode(e.target.checked)}
            className="w-4 h-4 accent-[#D95765] shrink-0"
          />
        </label>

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
            {isEditing ? ext.saveChanges : ext.addProfile}
          </button>
        </div>

        {isEditing && canDelete && onDelete && (
          <div className="pt-3 border-t border-[#302629]/8 dark:border-white/10">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#B83D4C] dark:hover:text-[#FFB3AC]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{ext.removeProfile(existingMember?.name ?? '')}</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#FFE7E3]/70 dark:bg-[#49252B] border border-[#D95765]/25 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.removeProfileConfirm(existingMember?.name ?? '')}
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
                    {ext.confirmRemove}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </BottomSheet>
  );
}

const MOOD_ICONS: { mood: WellnessMood; icon: typeof Sun }[] = [
  { mood: 'Great', icon: Sun },
  { mood: 'Calm', icon: CloudSun },
  { mood: 'Tired', icon: Moon },
  { mood: 'Unwell', icon: Thermometer },
];

export function WellnessCheckInSheet({
  members,
  defaultMemberId,
  existingCheckIns,
  language = 'en',
  onClose,
  onSubmit,
}: {
  members: FamilyMember[];
  defaultMemberId?: string;
  existingCheckIns: WellnessCheckIn[];
  language?: AppLanguage;
  onClose: () => void;
  onSubmit: (data: {
    memberId: string;
    mood: WellnessMood;
    energy: number;
    hydrationCups: number;
    note: string;
  }) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);

  const initialMemberId =
    defaultMemberId &&
    defaultMemberId !== 'all' &&
    members.some((m) => m.id === defaultMemberId)
      ? defaultMemberId
      : members[0]?.id ?? '';

  const findExisting = (id: string) =>
    existingCheckIns.find((c) => c.memberId === id);

  const initialExisting = findExisting(initialMemberId);

  const [memberId, setMemberId] = useState(initialMemberId);
  const [mood, setMood] = useState<WellnessMood>(
    initialExisting?.mood ?? 'Great'
  );
  const [energy, setEnergy] = useState<number>(initialExisting?.energy ?? 4);
  const [hydrationCups, setHydrationCups] = useState<number>(
    initialExisting?.hydrationCups ?? 5
  );
  const [note, setNote] = useState<string>(initialExisting?.note ?? '');

  const handleMemberChange = (nextId: string) => {
    setMemberId(nextId);
    const existing = findExisting(nextId);
    setMood(existing?.mood ?? 'Great');
    setEnergy(existing?.energy ?? 4);
    setHydrationCups(existing?.hydrationCups ?? 4);
    setNote(existing?.note ?? '');
  };

  const appendQuickNote = (phrase: string) => {
    setNote((prev) => {
      if (!prev.trim()) return phrase;
      if (prev.toLowerCase().includes(phrase.toLowerCase())) return prev;
      return `${prev.trim()} · ${phrase}`;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!memberId) return;
    onSubmit({
      memberId,
      mood,
      energy,
      hydrationCups,
      note: note.trim() || ext.moods[mood],
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={strings.dailyWellnessCheckIn}
      subtitle={ext.checkInSub}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="chk-member" className={LABEL_CLASS}>
            {ext.familyMember}
          </label>
          <select
            id="chk-member"
            value={memberId}
            onChange={(e) => handleMemberChange(e.target.value)}
            className={INPUT_CLASS}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.relationship ? `(${m.relationship})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className={LABEL_CLASS}>{ext.howFeelingToday}</span>
          <div className="grid grid-cols-2 gap-2.5">
            {MOOD_ICONS.map(({ mood: m, icon: Icon }) => {
              const active = mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  aria-pressed={active}
                  className={`flex items-center gap-3 p-3.5 min-h-[58px] rounded-2xl border text-start transition-all ${
                    active
                      ? 'bg-[#FFF1E8] dark:bg-[#49252B] border-[#D95765] shadow-xs'
                      : 'bg-white dark:bg-[#261E21] border-[#302629]/10 dark:border-white/12 hover:border-[#F28B83]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#D95765] text-white'
                        : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight">
                      {ext.moods[m]}
                    </p>
                    <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate">
                      {ext.moodCaptions[m]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Energy Level */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {ext.energyLevel}
              </span>
              <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
                {energy} / 5
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEnergy(lvl)}
                  aria-label={`${ext.energy} ${lvl} / 5`}
                  aria-pressed={energy === lvl}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                    lvl <= energy
                      ? 'bg-[#D95765] text-white'
                      : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#6A5B60] dark:text-[#D2C0C5]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Hydration */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                <Droplets className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83]" />
                {ext.hydration}
              </span>
              <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
                {hydrationCups} {ext.cups}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHydrationCups((c) => Math.max(0, c - 1))}
                aria-label="-1"
                className="min-w-[44px] min-h-[40px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                {hydrationCups} / 8
              </span>
              <button
                type="button"
                onClick={() => setHydrationCups((c) => Math.min(12, c + 1))}
                aria-label="+1"
                className="min-w-[44px] min-h-[40px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="chk-note" className={LABEL_CLASS}>
            {ext.dailyNote}
          </label>
          <textarea
            id="chk-note"
            rows={2}
            placeholder={ext.notesOptional}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={`${INPUT_CLASS} min-h-[72px] resize-none`}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {ext.quickFeelingChips.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => appendQuickNote(phrase)}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] hover:border-[#F28B83] hover:text-[#302629] dark:hover:text-[#FFF6F1] transition-colors"
              >
                + {phrase}
              </button>
            ))}
          </div>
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
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{ext.saveCheckIn}</span>
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

export function CareTaskFormSheet({
  members,
  defaultForMemberId,
  defaultDueDate,
  language = 'en',
  onClose,
  onSubmit,
}: {
  members: FamilyMember[];
  defaultForMemberId?: string;
  defaultDueDate?: string;
  language?: AppLanguage;
  onClose: () => void;
  onSubmit: (task: Omit<SharedCareTask, 'id' | 'completed'>) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);

  const [forMemberId, setForMemberId] = useState(
    defaultForMemberId &&
      defaultForMemberId !== 'all' &&
      members.some((m) => m.id === defaultForMemberId)
      ? defaultForMemberId
      : members[0]?.id ?? ''
  );
  const [assignedToId, setAssignedToId] = useState(members[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CareTaskCategory>('Medication');
  const [dueDate, setDueDate] = useState(defaultDueDate || '2026-12-07');
  const [dueLabel, setDueLabel] = useState(() => {
    const parsed = new Date(`${defaultDueDate || '2026-12-07'}T12:00:00`);
    return Number.isNaN(parsed.getTime())
      ? ''
      : parsed.toLocaleDateString(strings.locale, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
  });
  const [error, setError] = useState('');

  const handleDateChange = (iso: string) => {
    setDueDate(iso);
    if (iso) {
      const parsed = new Date(`${iso}T12:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        setDueLabel(
          parsed.toLocaleDateString(strings.locale, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })
        );
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(ext.errTaskDesc);
      return;
    }
    if (!dueDate) {
      setError(ext.errDueDate);
      return;
    }
    setError('');
    onSubmit({
      forMemberId,
      assignedToId,
      title: title.trim(),
      category,
      dueDate,
      dueLabel: dueLabel.trim() || dueDate,
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={ext.addTaskTitle}
      subtitle={ext.addTaskSub}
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
          <label htmlFor="task-title" className={LABEL_CLASS}>
            {ext.taskDescription}
          </label>
          <input
            id="task-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-for" className={LABEL_CLASS}>
              {ext.careFor}
            </label>
            <select
              id="task-for"
              value={forMemberId}
              onChange={(e) => setForMemberId(e.target.value)}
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
            <label htmlFor="task-assignee" className={LABEL_CLASS}>
              {ext.assignedToLabel}
            </label>
            <select
              id="task-assignee"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className={INPUT_CLASS}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-cat" className={LABEL_CLASS}>
              {ext.category}
            </label>
            <select
              id="task-cat"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as CareTaskCategory)
              }
              className={INPUT_CLASS}
            >
              {(
                ['Medication', 'Pharmacy', 'Appointment', 'Daily Care'] as CareTaskCategory[]
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {ext.taskCategory[cat]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="task-date" className={LABEL_CLASS}>
              {ext.dueDate}
            </label>
            <input
              id="task-date"
              type="date"
              required
              value={dueDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="task-due" className={LABEL_CLASS}>
            {ext.timeOrNoteLabel}
          </label>
          <input
            id="task-due"
            type="text"
            value={dueLabel}
            onChange={(e) => setDueLabel(e.target.value)}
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
            {ext.saveTask}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

const PERMISSION_KEYS: (keyof MemberPermissions)[] = [
  'viewMedications',
  'logDoses',
  'manageAppointments',
  'viewCheckIns',
  'editProfile',
];

export function SharingPermissionsSheet({
  members,
  initialMemberId,
  language = 'en',
  onUpdateRoleAndPermissions,
  onClose,
}: {
  members: FamilyMember[];
  initialMemberId?: string;
  language?: AppLanguage;
  onUpdateRoleAndPermissions: (
    memberId: string,
    careRole: CareRole,
    permissions: MemberPermissions
  ) => void;
  onClose: () => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);

  const [selectedId, setSelectedId] = useState(
    initialMemberId && members.some((m) => m.id === initialMemberId)
      ? initialMemberId
      : members[0]?.id ?? ''
  );

  const member = members.find((m) => m.id === selectedId) ?? members[0];
  if (!member) return null;

  const handleRoleChange = (nextRole: CareRole) => {
    onUpdateRoleAndPermissions(member.id, nextRole, {
      ...DEFAULT_PERMISSIONS_BY_ROLE[nextRole],
    });
  };

  const handleTogglePermission = (key: keyof MemberPermissions) => {
    onUpdateRoleAndPermissions(member.id, member.careRole, {
      ...member.permissions,
      [key]: !member.permissions[key],
    });
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={strings.sharingAndPermissions}
      subtitle={ext.sharingSub}
    >
      <div className="space-y-4">
        {/* Local-only Reassurance Banner */}
        <div className="p-3.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/12 flex items-start gap-3">
          <Lock className="w-4 h-4 text-[#B83D4C] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
          <p className="text-xs text-[#302629] dark:text-[#FFF6F1] leading-relaxed">
            <strong className="font-semibold">{ext.localDeviceMode}:</strong>{' '}
            {ext.localDeviceModeDesc}
          </p>
        </div>

        {/* Member Selector Strip */}
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {members.map((m) => {
            const active = m.id === member.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`inline-flex items-center gap-2 min-h-[42px] ps-1.5 pe-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#D95765] text-white'
                    : 'bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1]'
                }`}
              >
                <MemberAvatar member={m} size="xs" />
                <span>{m.name}</span>
              </button>
            );
          })}
        </div>

        {/* Care Role Presets */}
        <div>
          <span className={LABEL_CLASS}>{ext.rolePresetFor(member.name)}</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              ['organizer', 'caregiver', 'assisted', 'child'] as CareRole[]
            ).map((role) => {
              const active = member.careRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleChange(role)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 py-2 rounded-2xl text-xs font-semibold text-start flex items-center justify-between transition-colors ${
                    active
                      ? 'bg-[#FFF1E8] dark:bg-[#49252B] border border-[#D95765] text-[#B83D4C] dark:text-[#FFB3AC]'
                      : 'bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                  }`}
                >
                  <span>{ext.careRoles[role]}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Granular Permission Switches */}
        <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
          {PERMISSION_KEYS.map((key) => {
            const enabled = member.permissions[key];
            const item = ext.permissions[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-4 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`${item.title} — ${member.name}`}
                  onClick={() => handleTogglePermission(key)}
                  className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
                    enabled ? 'bg-[#D95765]' : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
                  }`}
                >
                  <span
                    className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enabled
                        ? 'translate-x-6 rtl:-translate-x-6'
                        : 'translate-x-1 rtl:-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{strings.done}</span>
        </button>
      </div>
    </BottomSheet>
  );
}
