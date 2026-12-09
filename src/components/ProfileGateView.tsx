import { KeyRound, Lock, Plus, Sparkles, Users } from 'lucide-react';
import {
  AppLanguage,
  AppSettings,
  FamilyMember,
  PlanTier,
} from '../types/famivelle';
import { PLAN_LIMITS } from '../data/sampleData';
import { getStrings } from '../utils/i18n';
import { getCharacterStrings } from '../utils/characterI18n';
import { getPlanStrings } from '../utils/planI18n';
import { getOnboardingStrings } from '../utils/onboardingI18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MemberAvatar } from './MemberAvatar';

const PLAN_TABS: PlanTier[] = ['solo', 'family', 'extended'];

interface ProfileGateViewProps {
  members: FamilyMember[];
  settings: AppSettings;
  onSelectProfile: (memberId: string) => void;
  onSelectWholeFamily: () => void;
  onAddProfile: () => void;
  onSelectPlanTier: (tier: PlanTier) => void;
  onOpenPlanSheet: () => void;
  onOpenInviteJoin: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
  onLoadSampleData: () => void;
  onReplayIntro: () => void;
}

export function ProfileGateView({
  members,
  settings,
  onSelectProfile,
  onSelectWholeFamily,
  onAddProfile,
  onSelectPlanTier,
  onOpenPlanSheet,
  onOpenInviteJoin,
  onChangeLanguage,
  onLoadSampleData,
  onReplayIntro,
}: ProfileGateViewProps) {
  const strings = getStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const pStr = getPlanStrings(settings.language);
  const oStr = getOnboardingStrings(settings.language);

  const maxMembers = PLAN_LIMITS[settings.planTier];
  const atLimit = members.length >= maxMembers;

  return (
    <div className="min-h-[calc(100vh-3rem)] flex flex-col justify-between py-4 sm:py-6">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-display text-2xl font-semibold tracking-tight text-[#D95765] dark:text-[#FFB3AC]">
            Famivelle
          </span>
          <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
            {pStr.plans[settings.planTier].name} ·{' '}
            {pStr.slotsUsage(members.length, maxMembers)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher
            language={settings.language}
            onChangeLanguage={onChangeLanguage}
            ariaLabel={strings.languagePreference}
          />
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/20 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{oStr.replayIntro}</span>
          </button>
          <button
            type="button"
            onClick={onOpenPlanSheet}
            className="min-h-[42px] px-4 py-2 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] transition-colors whitespace-nowrap"
          >
            {pStr.managePlanBtn}
          </button>
        </div>
      </header>

      {/* Main Netflix-Style Profile Selection Stage */}
      <div className="my-auto py-8 sm:py-12 max-w-3xl w-full mx-auto space-y-8 text-center">
        <div className="space-y-2.5">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#302629] dark:text-[#FFF6F1] tracking-tight text-balance">
            {pStr.whoIsUsingTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#6A5B60] dark:text-[#D2C0C5] max-w-xl mx-auto">
            {pStr.whoIsUsingSubtitle}
          </p>
        </div>

        {/* Interactive Plan Tier Segmented Control (Solo / Family / Extended) */}
        <div
          role="group"
          aria-label={pStr.planModalTitle}
          className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10"
        >
          {PLAN_TABS.map((tier) => {
            const active = settings.planTier === tier;
            const limit = PLAN_LIMITS[tier];
            return (
              <button
                key={tier}
                type="button"
                onClick={() => onSelectPlanTier(tier)}
                aria-pressed={active}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all tabular-nums whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                    : 'text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1]'
                }`}
              >
                {pStr.plans[tier].name} · {limit}
              </button>
            );
          })}
        </div>

        {/* Profile Tiles Grid */}
        <div className="flex flex-wrap items-start justify-center gap-5 sm:gap-7 pt-2">
          {/* Individual Member Profiles */}
          {members.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectProfile(member.id)}
              className="group w-32 sm:w-36 flex flex-col items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95765] rounded-3xl"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[28px] bg-white dark:bg-[#261E21] border-2 border-transparent group-hover:border-[#D95765] shadow-[0_8px_28px_rgba(48,38,41,0.06)] flex items-center justify-center transition-all group-hover:-translate-y-1">
                <MemberAvatar member={member} size="xl" />
              </div>
              <div className="space-y-0.5 w-full">
                <p className="font-display text-base sm:text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] truncate group-hover:text-[#D95765] dark:group-hover:text-[#FFB3AC] transition-colors">
                  {member.name}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                  {member.preferSeniorMode
                    ? pStr.seniorProfileLabel
                    : member.relationship || pStr.standardProfileLabel}
                </p>
              </div>
            </button>
          ))}

          {/* Whole Family Tile (when 2+ profiles exist) */}
          {members.length > 1 && (
            <button
              type="button"
              onClick={onSelectWholeFamily}
              className="group w-32 sm:w-36 flex flex-col items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95765] rounded-3xl"
            >
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[28px] bg-[#FFF1E8] dark:bg-[#34282C] border-2 border-transparent group-hover:border-[#D95765] shadow-[0_8px_28px_rgba(48,38,41,0.05)] flex items-center justify-center text-[#D95765] dark:text-[#FFB3AC] transition-all group-hover:-translate-y-1">
                <Users className="w-11 h-11" strokeWidth={1.9} />
              </div>
              <div className="space-y-0.5 w-full">
                <p className="font-display text-base sm:text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] truncate group-hover:text-[#D95765] dark:group-hover:text-[#FFB3AC] transition-colors">
                  {pStr.wholeFamilyTile}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                  {pStr.wholeFamilySub}
                </p>
              </div>
            </button>
          )}

          {/* Add Profile or Upgrade Plan Tile */}
          <button
            type="button"
            onClick={atLimit ? onOpenPlanSheet : onAddProfile}
            className="group w-32 sm:w-36 flex flex-col items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D95765] rounded-3xl"
          >
            <div
              className={`w-28 h-28 sm:w-32 sm:h-32 rounded-[28px] border-2 border-dashed flex items-center justify-center transition-all group-hover:-translate-y-1 ${
                atLimit
                  ? 'border-[#302629]/20 dark:border-white/20 bg-white/70 dark:bg-[#261E21]/70 text-[#6A5B60] dark:text-[#D2C0C5] group-hover:border-[#D95765] group-hover:text-[#D95765]'
                  : 'border-[#D95765]/45 bg-white dark:bg-[#261E21] text-[#D95765] dark:text-[#FFB3AC] group-hover:border-[#D95765] group-hover:bg-[#FFF1E8] dark:group-hover:bg-[#34282C]'
              }`}
            >
              {atLimit ? (
                <Lock className="w-9 h-9" strokeWidth={1.9} />
              ) : (
                <Plus className="w-11 h-11" strokeWidth={2} />
              )}
            </div>
            <div className="space-y-0.5 w-full">
              <p className="font-display text-base sm:text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                {atLimit ? pStr.upgradeToAddTile : pStr.addProfileTile}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                {pStr.slotsUsage(members.length, maxMembers)}
              </p>
            </div>
          </button>
        </div>

        {/* Clean Secondary Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {settings.planTier !== 'solo' && (
            <button
              type="button"
              onClick={atLimit ? onOpenPlanSheet : onOpenInviteJoin}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] transition-colors"
            >
              <KeyRound className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
              <span>{pStr.joinWithCodeBtn}</span>
            </button>
          )}

          {members.length === 0 && (
            <button
              type="button"
              onClick={onLoadSampleData}
              className="min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline"
            >
              {charStr.loadDemoOptional}
            </button>
          )}
        </div>
      </div>

      {/* Quiet Local Footer */}
      <footer className="text-center text-xs text-[#6A5B60] dark:text-[#D2C0C5] pt-4">
        {pStr.localPlanNotice}
      </footer>
    </div>
  );
}
