import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Check,
  HeartPulse,
  Home,
  Shuffle,
  User,
  Users,
} from 'lucide-react';
import {
  AppLanguage,
  AppSettings,
  CareRole,
  PlanTier,
} from '../types/famivelle';
import { ONBOARDING_ILLUSTRATIONS } from '../data/sampleData';
import { getStrings } from '../utils/i18n';
import { getCharacterStrings } from '../utils/characterI18n';
import { getPlanStrings } from '../utils/planI18n';
import { getOnboardingStrings } from '../utils/onboardingI18n';
import {
  AVATAR_BG_SWATCHES,
  CHARACTER_CATALOG,
  CharacterCategory,
} from './CharacterAvatarArt';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MemberAvatar } from './MemberAvatar';

export interface OnboardingResult {
  planTier: PlanTier;
  name: string;
  relationship: string;
  age: number;
  careRole: CareRole;
  householdName: string;
  preferSeniorMode: boolean;
  avatarUrl?: string;
  avatarBg: string;
  accentColor: string;
}

interface OnboardingViewProps {
  settings: AppSettings;
  hasExistingMembers: boolean;
  initialName?: string;
  onChangeLanguage: (lang: AppLanguage) => void;
  onComplete: (result: OnboardingResult) => void;
  onSkip: () => void;
  onLoadSampleData: () => void;
}

const TOTAL_STEPS = 5;
const PLAN_TIERS: PlanTier[] = ['solo', 'family', 'extended'];
const ROLE_OPTIONS: CareRole[] = ['organizer', 'caregiver', 'assisted', 'child'];
const CATEGORY_TABS: ('all' | CharacterCategory)[] = [
  'all',
  'adults',
  'seniors',
  'kids',
  'companions',
  'portraits',
  'monograms',
];

const PLAN_ICONS: Record<PlanTier, typeof User> = {
  solo: User,
  family: Users,
  extended: Home,
};

export function OnboardingView({
  settings,
  hasExistingMembers,
  initialName = '',
  onChangeLanguage,
  onComplete,
  onSkip,
  onLoadSampleData,
}: OnboardingViewProps) {
  const strings = getStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const pStr = getPlanStrings(settings.language);
  const oStr = getOnboardingStrings(settings.language);

  const [step, setStep] = useState<number>(1);
  const [planTier, setPlanTier] = useState<PlanTier>(settings.planTier);
  const [name, setName] = useState<string>(initialName || settings.caregiverName || '');
  const [relationship, setRelationship] = useState<string>('');
  const [ageInput, setAgeInput] = useState<string>('');
  const [householdName, setHouseholdName] = useState<string>('');
  const [careRole, setCareRole] = useState<CareRole>('organizer');
  const [preferSeniorMode, setPreferSeniorMode] = useState<boolean>(
    settings.seniorMode
  );
  const [nameError, setNameError] = useState<string>('');

  const [avatarCategory, setAvatarCategory] = useState<'all' | CharacterCategory>(
    'all'
  );
  const [selectedCharId, setSelectedCharId] = useState<string>(
    CHARACTER_CATALOG[0].id
  );
  const [avatarBg, setAvatarBg] = useState<string>(CHARACTER_CATALOG[0].avatarBg);
  const [accentColor, setAccentColor] = useState<string>(
    CHARACTER_CATALOG[0].accentColor
  );

  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const selectedChar = useMemo(
    () =>
      CHARACTER_CATALOG.find((c) => c.id === selectedCharId) ??
      CHARACTER_CATALOG[0],
    [selectedCharId]
  );

  const filteredCharacters = useMemo(() => {
    if (avatarCategory === 'all') return CHARACTER_CATALOG;
    return CHARACTER_CATALOG.filter((c) => c.category === avatarCategory);
  }, [avatarCategory]);

  const handleSelectCharacter = (charId: string) => {
    const ch = CHARACTER_CATALOG.find((c) => c.id === charId);
    if (!ch) return;
    setSelectedCharId(ch.id);
    setAvatarBg(ch.avatarBg);
    setAccentColor(ch.accentColor);
  };

  const handleSurpriseAvatar = () => {
    const pool = CHARACTER_CATALOG.filter((c) => c.id !== selectedCharId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? CHARACTER_CATALOG[0];
    setSelectedCharId(pick.id);
    setAvatarBg(pick.avatarBg);
    setAccentColor(pick.accentColor);
  };

  const goNext = () => {
    if (step === 4) {
      if (!name.trim()) {
        setNameError(oStr.nameRequiredError);
        return;
      }
      setNameError('');
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setStep(4);
      setNameError(oStr.nameRequiredError);
      return;
    }

    const parsedAge = Number.parseInt(ageInput.trim(), 10);
    onComplete({
      planTier,
      name: trimmedName,
      relationship: relationship.trim() || oStr.defaultSelfRelationship,
      age: Number.isFinite(parsedAge) && parsedAge > 0 && parsedAge <= 120 ? parsedAge : 0,
      careRole: preferSeniorMode ? 'assisted' : careRole,
      householdName: householdName.trim() || 'Famivelle',
      preferSeniorMode,
      avatarUrl: selectedChar.avatarUrl,
      avatarBg,
      accentColor,
    });
  };

  const goBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const displayName = name.trim() || oStr.defaultSelfRelationship;
  const displayRelation =
    relationship.trim() ||
    (preferSeniorMode ? pStr.seniorProfileLabel : oStr.roleOptions[careRole]);

  return (
    <div className="min-h-[calc(100vh-2.5rem)] flex flex-col justify-between py-3 sm:py-5 max-w-5xl mx-auto">
      {/* Clean Top Bar: Wordmark · Step Indicator · Language + Skip */}
      <header className="flex items-center justify-between gap-3 pb-4">
        <div className="flex items-baseline gap-3 min-w-0">
          <span className="font-display text-2xl font-semibold tracking-tight text-[#D95765] dark:text-[#FFB3AC] whitespace-nowrap shrink-0">
            Famivelle
          </span>
          <span className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums whitespace-nowrap">
            {oStr.stepOf(step, TOTAL_STEPS)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher
            language={settings.language}
            onChangeLanguage={onChangeLanguage}
            ariaLabel={strings.languagePreference}
          />
          {step <= 2 ? (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] hover:bg-white dark:hover:bg-[#261E21] transition-colors whitespace-nowrap shrink-0"
            >
              {oStr.skipToSetup}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[42px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] hover:bg-white dark:hover:bg-[#261E21] transition-colors whitespace-nowrap shrink-0"
            >
              {oStr.skipAll}
            </button>
          )}
        </div>
      </header>

      {/* Progress Track */}
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
        aria-valuenow={step}
        aria-label={oStr.stepOf(step, TOTAL_STEPS)}
        className="grid grid-cols-5 gap-2 mb-6"
      >
        {Array.from({ length: TOTAL_STEPS }).map((_, index) => {
          const stepNum = index + 1;
          const isCompleted = stepNum < step;
          const isCurrent = stepNum === step;
          return (
            <button
              key={stepNum}
              type="button"
              disabled={stepNum > step && (stepNum >= 5 && !name.trim())}
              onClick={() => {
                if (stepNum <= step || (stepNum < 5)) {
                  setStep(stepNum);
                }
              }}
              aria-label={oStr.stepOf(stepNum, TOTAL_STEPS)}
              className="h-2 rounded-full overflow-hidden bg-[#302629]/10 dark:bg-white/12 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
            >
              <span
                className={`block h-full rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'w-full bg-[#D95765]'
                    : isCompleted
                      ? 'w-full bg-[#F28B83]'
                      : 'w-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Main Step Content Stage */}
      <div className="flex-1 flex items-center">
        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {/* STEP 1: Warm Family Care Intro */}
            {step === 1 && (
              <div className="rounded-[32px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_8px_36px_rgba(48,38,41,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 relative bg-[#FFE8D8] dark:bg-[#34282C] min-h-[250px] sm:min-h-[320px] lg:min-h-[460px]">
                  {!imgErrors.familyCare ? (
                    <img
                      src={ONBOARDING_ILLUSTRATIONS.familyCare}
                      alt={oStr.slide1Title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, familyCare: true }))
                      }
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#FFD4B8] via-[#FFE9D9] to-[#FFF7F2] dark:from-[#3A282D] dark:to-[#261E21]">
                      <HeartPulse className="w-14 h-14 text-[#D95765]" />
                      <p className="font-display text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] mt-3">
                        Famivelle
                      </p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                      {oStr.slide1Eyebrow}
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-[1.15] tracking-tight text-balance">
                      {oStr.slide1Title}
                    </h1>
                    <p className="text-sm sm:text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                      {oStr.slide1Desc}
                    </p>

                    <ul className="space-y-3 pt-2 border-t border-[#302629]/8 dark:border-white/10">
                      {oStr.slide1Points.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm text-[#302629] dark:text-[#FFF6F1]"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </span>
                          <span className="leading-snug">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {!hasExistingMembers && (
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                      <span>{pStr.localPlanNotice}</span>
                      <button
                        type="button"
                        onClick={onLoadSampleData}
                        className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline whitespace-nowrap"
                      >
                        {charStr.loadDemoOptional}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Connected Phone Health & Simple Senior Mode */}
            {step === 2 && (
              <div className="rounded-[32px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_8px_36px_rgba(48,38,41,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-6 p-4 sm:p-5 bg-[#FFF1E8]/70 dark:bg-[#221A1D] flex flex-col gap-4 justify-between">
                  <div className="rounded-[24px] overflow-hidden bg-[#FFE8D8] dark:bg-[#34282C] aspect-[4/3] w-full">
                    {!imgErrors.smartHealth ? (
                      <img
                        src={ONBOARDING_ILLUSTRATIONS.smartHealth}
                        alt={oStr.slide2Title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({
                            ...prev,
                            smartHealth: true,
                          }))
                        }
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FFD4B8] to-[#FFF7F2] dark:from-[#3A282D] dark:to-[#261E21]">
                        <HeartPulse className="w-12 h-12 text-[#D95765]" />
                      </div>
                    )}
                  </div>

                  <div className="rounded-[22px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 p-3 flex items-center gap-3.5">
                    <div className="w-20 h-16 rounded-2xl overflow-hidden bg-[#FFE8D8] dark:bg-[#34282C] shrink-0">
                      {!imgErrors.senior ? (
                        <img
                          src={ONBOARDING_ILLUSTRATIONS.seniorSimplicity}
                          alt={oStr.slide2SeniorCaption}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, senior: true }))
                          }
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#D95765]">
                          <Accessibility className="w-7 h-7" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] leading-snug">
                        {strings.seniorMode}
                      </p>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-snug">
                        {oStr.slide2SeniorCaption}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-center gap-5">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                      {oStr.slide2Eyebrow}
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-[1.15] tracking-tight text-balance">
                      {oStr.slide2Title}
                    </h1>
                    <p className="text-sm sm:text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                      {oStr.slide2Desc}
                    </p>

                    <ul className="space-y-3 pt-2 border-t border-[#302629]/8 dark:border-white/10">
                      {oStr.slide2Points.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 text-sm text-[#302629] dark:text-[#FFF6F1]"
                        >
                          <span className="w-5 h-5 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </span>
                          <span className="leading-snug">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Choose Plan Tier (Solo / Family / Extended) */}
            {step === 3 && (
              <div className="rounded-[32px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_8px_36px_rgba(48,38,41,0.05)] p-6 sm:p-9 space-y-6">
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                    {oStr.planEyebrow}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight tracking-tight text-balance">
                    {oStr.planTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                    {oStr.planDesc}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PLAN_TIERS.map((tier) => {
                    const copy = pStr.plans[tier];
                    const Icon = PLAN_ICONS[tier];
                    const selected = planTier === tier;

                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setPlanTier(tier)}
                        aria-pressed={selected}
                        className={`text-start rounded-[26px] p-5 border-2 transition-all flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
                          selected
                            ? 'bg-[#FFF7F2] dark:bg-[#312429] border-[#D95765] shadow-[0_6px_24px_rgba(217,87,101,0.12)]'
                            : 'bg-[#FFFBF8] dark:bg-[#1F181B] border-[#302629]/8 dark:border-white/10 hover:border-[#F28B83]'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                                selected
                                  ? 'bg-[#D95765] text-white'
                                  : 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC]'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </span>
                            <span
                              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                selected
                                  ? 'bg-[#D95765] border-[#D95765] text-white'
                                  : 'border-[#302629]/20 dark:border-white/20 text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                            </span>
                          </div>

                          <div>
                            <h2 className="font-display text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                              {copy.name}
                            </h2>
                            <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] mt-0.5 tabular-nums">
                              {copy.limitLabel}
                            </p>
                          </div>

                          <p className="text-xs sm:text-sm text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                            {copy.tagline}
                          </p>
                        </div>

                        <ul className="space-y-1.5 pt-3 border-t border-[#302629]/8 dark:border-white/10 text-xs text-[#302629] dark:text-[#FFF6F1]">
                          {copy.features.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-[#D95765] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                  {oStr.planAdaptiveNote}
                </p>
              </div>
            )}

            {/* STEP 4: Name, Role & View Style */}
            {step === 4 && (
              <div className="rounded-[32px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_8px_36px_rgba(48,38,41,0.05)] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                    {oStr.nameEyebrow}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight tracking-tight text-balance">
                    {oStr.nameTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                    {oStr.nameDesc}
                  </p>

                  {/* Live Profile Card Preview */}
                  <div className="pt-4">
                    <div className="rounded-[24px] bg-[#FFF7F2] dark:bg-[#1F181B] border border-[#302629]/8 dark:border-white/10 p-4 flex items-center gap-4">
                      <MemberAvatar
                        member={{
                          name: displayName,
                          avatarUrl: selectedChar.avatarUrl,
                          avatarBg,
                          accentColor,
                        }}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                          {displayName}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate mt-0.5">
                          {displayRelation} · {pStr.plans[planTier].name}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div>
                    <label
                      htmlFor="onboarding-name"
                      className="block text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5"
                    >
                      {oStr.nameLabel}
                    </label>
                    <input
                      id="onboarding-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          goNext();
                        }
                      }}
                      placeholder={oStr.namePlaceholder}
                      autoFocus
                      className={`w-full min-h-[50px] px-4 py-3 rounded-2xl bg-[#FFFBF8] dark:bg-[#1B1517] border text-base text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/65 dark:placeholder:text-[#D2C0C5]/50 focus:outline-none focus:ring-2 focus:ring-[#D95765]/30 transition-all ${
                        nameError
                          ? 'border-[#D95765]'
                          : 'border-[#302629]/14 dark:border-white/14 focus:border-[#D95765]'
                      }`}
                    />
                    {nameError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC] mt-1.5"
                      >
                        {nameError}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="onboarding-relationship"
                        className="block text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-1.5"
                      >
                        {oStr.relationshipLabel}
                      </label>
                      <input
                        id="onboarding-relationship"
                        type="text"
                        value={relationship}
                        onChange={(e) => setRelationship(e.target.value)}
                        placeholder={oStr.relationshipPlaceholder}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFFBF8] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/65 focus:outline-none focus:border-[#D95765]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="onboarding-age"
                        className="block text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-1.5"
                      >
                        {oStr.ageLabel}
                      </label>
                      <input
                        id="onboarding-age"
                        type="number"
                        min={1}
                        max={120}
                        inputMode="numeric"
                        value={ageInput}
                        onChange={(e) => setAgeInput(e.target.value)}
                        placeholder={oStr.agePlaceholder}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFFBF8] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/65 tabular-nums focus:outline-none focus:border-[#D95765]"
                      />
                    </div>
                  </div>

                  {planTier !== 'solo' && (
                    <div>
                      <label
                        htmlFor="onboarding-household"
                        className="block text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-1.5"
                      >
                        {oStr.householdLabel}
                      </label>
                      <input
                        id="onboarding-household"
                        type="text"
                        value={householdName}
                        onChange={(e) => setHouseholdName(e.target.value)}
                        placeholder={oStr.householdPlaceholder}
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFFBF8] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/65 focus:outline-none focus:border-[#D95765]"
                      />
                    </div>
                  )}

                  {planTier !== 'solo' && (
                    <div>
                      <span className="block text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-2">
                        {oStr.roleLabel}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {ROLE_OPTIONS.map((role) => {
                          const active = careRole === role;
                          return (
                            <button
                              key={role}
                              type="button"
                              onClick={() => {
                                setCareRole(role);
                                if (role === 'assisted') setPreferSeniorMode(true);
                              }}
                              aria-pressed={active}
                              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                                active
                                  ? 'bg-[#D95765] text-white'
                                  : 'bg-[#FFF7F2] dark:bg-[#1F181B] border border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                              }`}
                            >
                              {oStr.roleOptions[role]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Senior Mode Friendly Toggle */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferSeniorMode}
                    onClick={() => setPreferSeniorMode((v) => !v)}
                    className={`w-full text-start p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      preferSeniorMode
                        ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765]/50'
                        : 'bg-[#FFFBF8] dark:bg-[#1F181B] border-[#302629]/10 dark:border-white/12 hover:border-[#F28B83]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#261E21] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0 mt-0.5">
                        <Accessibility className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {oStr.seniorToggleTitle}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
                          {oStr.seniorToggleDesc}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                        preferSeniorMode
                          ? 'bg-[#D95765] justify-end'
                          : 'bg-[#302629]/20 dark:bg-white/20 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Avatar & Color Studio */}
            {step === 5 && (
              <div className="rounded-[32px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/10 shadow-[0_8px_36px_rgba(48,38,41,0.05)] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: Live Profile Spotlight + Color Swatches */}
                <div className="lg:col-span-4 space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                      {oStr.avatarEyebrow}
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight text-balance">
                      {oStr.avatarTitle}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                      {oStr.avatarDesc}
                    </p>
                  </div>

                  {/* Oversized Live Preview */}
                  <div className="rounded-[26px] bg-[#FFF7F2] dark:bg-[#1F181B] border border-[#302629]/8 dark:border-white/10 p-6 flex flex-col items-center text-center gap-3">
                    <MemberAvatar
                      member={{
                        name: displayName,
                        avatarUrl: selectedChar.avatarUrl,
                        avatarBg,
                        accentColor,
                      }}
                      size="xl"
                      active
                    />
                    <div className="space-y-0.5 max-w-full">
                      <p className="font-display text-xl font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                        {displayName}
                      </p>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                        {displayRelation} · {pStr.plans[planTier].name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSurpriseAvatar}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] transition-colors mt-1"
                    >
                      <Shuffle className="w-3.5 h-3.5 text-[#D95765] dark:text-[#FFB3AC]" />
                      <span>{oStr.surpriseMe}</span>
                    </button>
                  </div>

                  {/* Background Color Swatches */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
                      {oStr.colorLabel}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {AVATAR_BG_SWATCHES.map((swatch) => {
                        const active = avatarBg === swatch.hex;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => {
                              setAvatarBg(swatch.hex);
                              setAccentColor(swatch.accent);
                            }}
                            aria-label={swatch.id}
                            aria-pressed={active}
                            style={{ backgroundColor: swatch.hex }}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
                              active
                                ? 'ring-2 ring-offset-2 ring-[#D95765] dark:ring-offset-[#261E21] scale-105'
                                : 'hover:scale-105'
                            }`}
                          >
                            {active && (
                              <Check
                                className="w-4 h-4 text-[#302629]"
                                strokeWidth={2.6}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right: Category Filter + Character Grid */}
                <div className="lg:col-span-8 space-y-4">
                  <div
                    role="group"
                    aria-label={charStr.chooseCharacter}
                    className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#1F181B]"
                  >
                    {CATEGORY_TABS.map((cat) => {
                      const active = avatarCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setAvatarCategory(cat)}
                          aria-pressed={active}
                          className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                              : 'text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1]'
                          }`}
                        >
                          {charStr.categories[cat]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {filteredCharacters.map((ch) => {
                      const active = selectedCharId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handleSelectCharacter(ch.id)}
                          aria-label={ch.label}
                          aria-pressed={active}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border-2 transition-all focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                            active
                              ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765] shadow-xs'
                              : 'bg-[#FFFBF8] dark:bg-[#1F181B] border-transparent hover:border-[#F28B83]'
                          }`}
                        >
                          <MemberAvatar
                            member={{
                              name: displayName,
                              avatarUrl: ch.avatarUrl,
                              avatarBg: active ? avatarBg : ch.avatarBg,
                              accentColor: active ? accentColor : ch.accentColor,
                            }}
                            size="md"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* Thumb-Friendly Bottom Action Bar */}
      <footer className="pt-6 pb-2 flex items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{oStr.back}</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-2xl bg-[#D95765] text-white text-sm sm:text-base font-semibold shadow-sm shadow-[#D95765]/25 hover:bg-[#C54856] active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <span>{step === TOTAL_STEPS ? oStr.finish : oStr.next}</span>
          {step === TOTAL_STEPS ? (
            <Check className="w-4 h-4" strokeWidth={2.5} />
          ) : (
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          )}
        </button>
      </footer>
    </div>
  );
}
