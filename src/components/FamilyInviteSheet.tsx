import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Link2,
  Lock,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import {
  AppLanguage,
  CareRole,
  FamilyCircle,
  FamilyMember,
} from '../types/famivelle';
import { DEFAULT_PERMISSIONS_BY_ROLE } from '../data/sampleData';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getCharacterStrings } from '../utils/characterI18n';
import { getConnectStrings } from '../utils/connectI18n';
import { BottomSheet } from './BottomSheet';
import { CHARACTER_CATALOG } from './CharacterAvatarArt';
import { MemberAvatar } from './MemberAvatar';

const INPUT_CLASS =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765] focus:ring-2 focus:ring-[#FFD4B8]/60 dark:focus:ring-[#D95765]/30';

const LABEL_CLASS =
  'block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5';

const QUICK_CHARACTERS = CHARACTER_CATALOG.slice(0, 12);

export function FamilyInviteSheet({
  language = 'en',
  familyCircle,
  connectedCount,
  initialTab = 'share',
  onClose,
  onCopyCode,
  onRegenerateCode,
  onCreateInvite,
  onAcceptInvitePreview,
  onJoinWithCode,
}: {
  language?: AppLanguage;
  familyCircle: FamilyCircle;
  connectedCount: number;
  initialTab?: 'share' | 'join';
  onClose: () => void;
  onCopyCode: (code: string) => void;
  onRegenerateCode: () => void;
  onCreateInvite: (data: {
    recipientName: string;
    relationship: string;
    careRole: CareRole;
    avatarUrl?: string;
    avatarBg: string;
    accentColor: string;
    sharesVitals: boolean;
  }) => void;
  onAcceptInvitePreview: (inviteId: string) => void;
  onJoinWithCode: (
    code: string,
    memberData: Omit<FamilyMember, 'id'>
  ) => void;
}) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const charStr = getCharacterStrings(language);
  const cStr = getConnectStrings(language);

  const [tab, setTab] = useState<'share' | 'join'>(initialTab);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Share Personal Invite state
  const [invName, setInvName] = useState('');
  const [invRelation, setInvRelation] = useState('');
  const [invRole, setInvRole] = useState<CareRole>('caregiver');
  const [invCharId, setInvCharId] = useState(QUICK_CHARACTERS[0].id);
  const [invShareVitals, setInvShareVitals] = useState(true);
  const [invError, setInvError] = useState('');

  // Join With Code state
  const [joinCode, setJoinCode] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinRelation, setJoinRelation] = useState('');
  const [joinRole, setJoinRole] = useState<CareRole>('caregiver');
  const [joinCharId, setJoinCharId] = useState(QUICK_CHARACTERS[2].id);
  const [joinShareVitals, setJoinShareVitals] = useState(true);
  const [joinError, setJoinError] = useState('');

  const handleCopy = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // Fallback gracefully in restricted iframes
    }
    setCopiedCode(code);
    onCopyCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreatePersonalInvite = (e: FormEvent) => {
    e.preventDefault();
    if (!invName.trim()) {
      setInvError(cStr.errEnterName);
      return;
    }
    setInvError('');
    const chosen =
      CHARACTER_CATALOG.find((c) => c.id === invCharId) ?? QUICK_CHARACTERS[0];
    onCreateInvite({
      recipientName: invName.trim(),
      relationship: invRelation.trim() || ext.familyMember,
      careRole: invRole,
      avatarUrl: chosen.avatarUrl,
      avatarBg: chosen.avatarBg,
      accentColor: chosen.accentColor,
      sharesVitals: invShareVitals,
    });
    setInvName('');
    setInvRelation('');
  };

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setJoinError(cStr.errInvalidCode);
      return;
    }
    if (!joinName.trim()) {
      setJoinError(cStr.errEnterName);
      return;
    }
    setJoinError('');
    const chosen =
      CHARACTER_CATALOG.find((c) => c.id === joinCharId) ?? QUICK_CHARACTERS[2];
    onJoinWithCode(cleaned, {
      name: joinName.trim(),
      relationship: joinRelation.trim() || ext.familyMember,
      age: 0,
      bloodType: 'O+',
      avatarUrl: chosen.avatarUrl,
      avatarBg: chosen.avatarBg,
      accentColor: chosen.accentColor,
      careRole: joinRole,
      permissions: { ...DEFAULT_PERMISSIONS_BY_ROLE[joinRole] },
      allergies: [],
      primaryDoctor: '',
      pharmacy: '',
      emergencyPhone: '',
      careNote: '',
      connectionStatus: 'connected',
      inviteCodeUsed: cleaned,
      sharesVitals: joinShareVitals,
    });
    onClose();
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={cStr.familyCircleTitle}
      subtitle={cStr.familyCircleSubtitle}
    >
      <div className="space-y-5">
        {/* Household Invite Code Banner */}
        <div className="p-4 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/12 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] inline-flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              {cStr.yourHouseholdCode}
            </span>
            <span className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
              {cStr.connectedMembersCount(connectedCount)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-2xl font-bold tracking-widest text-[#302629] dark:text-[#FFF6F1]">
              {familyCircle.inviteCode}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(familyCircle.inviteCode)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856] transition-colors"
              >
                {copiedCode === familyCircle.inviteCode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{cStr.copiedCode}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{cStr.copyCode}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onRegenerateCode}
                title={cStr.newCode}
                className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{cStr.newCode}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#261E21]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'share'}
            onClick={() => setTab('share')}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-all ${
              tab === 'share'
                ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                : 'text-[#6A5B60] dark:text-[#D2C0C5]'
            }`}
          >
            {cStr.tabShareInvite}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'join'}
            onClick={() => setTab('join')}
            className={`min-h-[40px] rounded-xl text-xs font-semibold transition-all ${
              tab === 'join'
                ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                : 'text-[#6A5B60] dark:text-[#D2C0C5]'
            }`}
          >
            {cStr.tabJoinWithCode}
          </button>
        </div>

        {/* TAB 1: Create Personal Invite & List Pending Invites */}
        {tab === 'share' ? (
          <div className="space-y-4">
            <form
              onSubmit={handleCreatePersonalInvite}
              noValidate
              className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-3.5"
            >
              <div>
                <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {cStr.createPersonalInviteTitle}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {cStr.createPersonalInviteDesc}
                </p>
              </div>

              {invError && (
                <p
                  role="alert"
                  className="p-2.5 rounded-xl bg-[#FFE7E3] dark:bg-[#49252B] text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]"
                >
                  {invError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inv-name" className={LABEL_CLASS}>
                    {cStr.memberNameLabel}
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    placeholder="..."
                    value={invName}
                    onChange={(e) => setInvName(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="inv-rel" className={LABEL_CLASS}>
                    {cStr.relationLabel}
                  </label>
                  <input
                    id="inv-rel"
                    type="text"
                    placeholder="..."
                    value={invRelation}
                    onChange={(e) => setInvRelation(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inv-role" className={LABEL_CLASS}>
                  {ext.careRole}
                </label>
                <select
                  id="inv-role"
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value as CareRole)}
                  className={INPUT_CLASS}
                >
                  <option value="organizer">{ext.careRoles.organizer}</option>
                  <option value="caregiver">{ext.careRoles.caregiver}</option>
                  <option value="assisted">{ext.careRoles.assisted}</option>
                  <option value="child">{ext.careRoles.child}</option>
                </select>
              </div>

              {/* Quick Character Selection */}
              <div>
                <span className={LABEL_CLASS}>{charStr.chooseCharacter}</span>
                <div className="grid grid-cols-6 gap-2">
                  {QUICK_CHARACTERS.map((ch) => {
                    const active = invCharId === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setInvCharId(ch.id)}
                        className={`p-1 rounded-2xl border flex items-center justify-center transition-all ${
                          active
                            ? 'border-[#D95765] bg-[#FFF1E8] dark:bg-[#34282C] ring-2 ring-[#D95765]/25'
                            : 'border-[#302629]/8 dark:border-white/10'
                        }`}
                      >
                        <MemberAvatar
                          member={{
                            name: invName.trim() || ch.label,
                            avatarUrl: ch.avatarUrl,
                            avatarBg: ch.avatarBg,
                            accentColor: ch.accentColor,
                          }}
                          size="sm"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
                <span className="text-xs font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {cStr.shareVitalsMemberLabel}
                </span>
                <input
                  type="checkbox"
                  checked={invShareVitals}
                  onChange={(e) => setInvShareVitals(e.target.checked)}
                  className="w-4 h-4 accent-[#D95765]"
                />
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856] transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>{cStr.createInviteCodeBtn}</span>
              </button>
            </form>

            {/* Pending / Sent Invites List */}
            {familyCircle.invites.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {cStr.pendingInvitesTitle(familyCircle.invites.length)}
                </p>
                <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
                  {familyCircle.invites.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3.5 flex flex-wrap items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                          {inv.recipientName}{' '}
                          <span className="font-normal text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                            · {inv.relationship}
                          </span>
                        </p>
                        <p className="text-xs font-mono font-semibold text-[#B83D4C] dark:text-[#FFB3AC] mt-0.5">
                          {inv.code} ·{' '}
                          <span className="font-sans">
                            {inv.status === 'accepted'
                              ? cStr.inviteAcceptedBadge
                              : cStr.invitePendingBadge}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(inv.code)}
                          className="min-h-[34px] px-2.5 rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]"
                        >
                          {copiedCode === inv.code
                            ? cStr.copiedCode
                            : cStr.copyCode}
                        </button>
                        {inv.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onAcceptInvitePreview(inv.id)}
                            className="min-h-[34px] px-2.5 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
                          >
                            {cStr.acceptPreviewBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* TAB 2: Join / Link Member Using Invite Code */
          <form
            onSubmit={handleJoinSubmit}
            noValidate
            className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-3.5"
          >
            <div>
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {cStr.joinWithCodeTitle}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {cStr.joinWithCodeDesc}
              </p>
            </div>

            {joinError && (
              <p
                role="alert"
                className="p-2.5 rounded-xl bg-[#FFE7E3] dark:bg-[#49252B] text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]"
              >
                {joinError}
              </p>
            )}

            <div>
              <label htmlFor="join-code" className={LABEL_CLASS}>
                {cStr.enterInviteCodeLabel}
              </label>
              <input
                id="join-code"
                type="text"
                placeholder={cStr.enterInviteCodePlaceholder}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className={`${INPUT_CLASS} font-mono tracking-wider uppercase`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="join-name" className={LABEL_CLASS}>
                  {cStr.memberNameLabel}
                </label>
                <input
                  id="join-name"
                  type="text"
                  placeholder="..."
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="join-rel" className={LABEL_CLASS}>
                  {cStr.relationLabel}
                </label>
                <input
                  id="join-rel"
                  type="text"
                  placeholder="..."
                  value={joinRelation}
                  onChange={(e) => setJoinRelation(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="join-role" className={LABEL_CLASS}>
                {ext.careRole}
              </label>
              <select
                id="join-role"
                value={joinRole}
                onChange={(e) => setJoinRole(e.target.value as CareRole)}
                className={INPUT_CLASS}
              >
                <option value="organizer">{ext.careRoles.organizer}</option>
                <option value="caregiver">{ext.careRoles.caregiver}</option>
                <option value="assisted">{ext.careRoles.assisted}</option>
                <option value="child">{ext.careRoles.child}</option>
              </select>
            </div>

            <div>
              <span className={LABEL_CLASS}>{charStr.chooseCharacter}</span>
              <div className="grid grid-cols-6 gap-2">
                {QUICK_CHARACTERS.map((ch) => {
                  const active = joinCharId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setJoinCharId(ch.id)}
                      className={`p-1 rounded-2xl border flex items-center justify-center transition-all ${
                        active
                          ? 'border-[#D95765] bg-[#FFF1E8] dark:bg-[#34282C] ring-2 ring-[#D95765]/25'
                          : 'border-[#302629]/8 dark:border-white/10'
                      }`}
                    >
                      <MemberAvatar
                        member={{
                          name: joinName.trim() || ch.label,
                          avatarUrl: ch.avatarUrl,
                          avatarBg: ch.avatarBg,
                          accentColor: ch.accentColor,
                        }}
                        size="sm"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
              <span className="text-xs font-medium text-[#302629] dark:text-[#FFF6F1]">
                {cStr.shareVitalsMemberLabel}
              </span>
              <input
                type="checkbox"
                checked={joinShareVitals}
                onChange={(e) => setJoinShareVitals(e.target.checked)}
                className="w-4 h-4 accent-[#D95765]"
              />
            </label>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[46px] rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]"
              >
                {strings.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
              >
                <Link2 className="w-4 h-4" />
                <span>{cStr.linkToFamilyBtn}</span>
              </button>
            </div>
          </form>
        )}

        {/* Honest Local Device Notice */}
        <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-[#261E21]/70 border border-[#302629]/8 dark:border-white/10 flex items-start gap-2.5 text-xs text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
          <Lock className="w-4 h-4 text-[#B83D4C] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {cStr.localInviteNoticeTitle}
            </p>
            <p className="mt-0.5">{cStr.localInviteNoticeDesc}</p>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}
