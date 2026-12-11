import { AppleHealthCard } from './AppleHealthCard';
import { DoseNotificationSettings } from './DoseNotificationSettings';
import { organizerNote } from '../utils/publicRelease';
import { getCharacterStrings } from '../utils/characterI18n';
import { useState } from 'react';
import {
  Accessibility,
  Bell,
  ChevronRight,
  Globe,
  Info,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { AppSettings, NotificationSettings } from '../types/famivelle';
import { PLAN_LIMITS } from '../data/sampleData';
import { getStrings, LANGUAGE_OPTIONS } from '../utils/i18n';
import { getPlanStrings } from '../utils/planI18n';
import { getOnboardingStrings } from '../utils/onboardingI18n';
import { BottomSheet } from './BottomSheet';

interface SettingsSheetProps {
  settings: AppSettings;
  memberCount: number;
  healthPermissionProfile?: string;
  onUpdateSettings: (next: AppSettings) => void;
  onOpenPlanSheet: () => void;
  onClearAllData: () => void;
  onReplayIntro: () => void;
  onClose: () => void;
}

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
          {label}
        </p>
        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
          checked ? 'bg-[#D95765]' : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
        }`}
      >
        <span
          className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsSheet({
  settings,
  memberCount,
  healthPermissionProfile,
  onUpdateSettings,
  onOpenPlanSheet,
  onClearAllData,
  onReplayIntro,
  onClose,
}: SettingsSheetProps) {
  const strings = getStrings(settings.language);
  const charStr = getCharacterStrings(settings.language);
  const [confirmErase, setConfirmErase] = useState(false);
  const pStr = getPlanStrings(settings.language);
  const oStr = getOnboardingStrings(settings.language);
  const maxMembers = PLAN_LIMITS[settings.planTier];

  const updateNotif = <K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K]
  ) => {
    onUpdateSettings({
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: value,
      },
    });
  };

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={strings.settingsTitle}
      subtitle={strings.settingsSubtitle}
    >
      <div className="space-y-5">
        {/* Plan & Welcome Guide */}
        <section aria-label={strings.settingsTitle}>
          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10 overflow-hidden">
            <></>

            <button
              type="button"
              onClick={onReplayIntro}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FFF7F2]/70 dark:hover:bg-[#2E2428] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                    {oStr.replayIntro}
                  </p>
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                    {oStr.slide1Eyebrow}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0" />
            </button>
          </div>
        </section>

        <DoseNotificationSettings language={settings.language} />
        {healthPermissionProfile && <AppleHealthCard key={healthPermissionProfile} profileId={healthPermissionProfile} language={settings.language} labels={strings.vitals} setup />}

        {/* Accessibility & Appearance */}
        <section aria-labelledby="set-access-heading">
          <div className="flex items-center gap-2 mb-2.5">
            <Accessibility className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
            <h3
              id="set-access-heading"
              className="text-xs font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]"
            >
              {strings.accessibilityDisplay}
            </h3>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
            <ToggleRow
              label={strings.seniorMode}
              description={strings.seniorModeDesc}
              checked={settings.seniorMode}
              onToggle={() =>
                onUpdateSettings({
                  ...settings,
                  seniorMode: !settings.seniorMode,
                })
              }
            />

            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] inline-flex items-center gap-1.5">
                  {settings.darkMode ? (
                    <Moon className="w-4 h-4 text-[#F28B83]" />
                  ) : (
                    <Sun className="w-4 h-4 text-[#D95765]" />
                  )}
                  <span>{strings.darkMode}</span>
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {strings.darkModeDesc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.darkMode}
                aria-label={strings.darkMode}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    darkMode: !settings.darkMode,
                  })
                }
                className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
                  settings.darkMode
                    ? 'bg-[#D95765]'
                    : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    settings.darkMode
                      ? 'translate-x-6 rtl:-translate-x-6'
                      : 'translate-x-1 rtl:-translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Language Preferences (8 Languages) */}
        <section aria-labelledby="set-lang-heading">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
              <h3
                id="set-lang-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]"
              >
                {strings.languagePreference}
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
              {LANGUAGE_OPTIONS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = settings.language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      language: opt.code,
                    })
                  }
                  aria-pressed={active}
                  className={`min-h-[48px] px-3.5 py-2 rounded-2xl border text-start transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-[#D95765] border-[#D95765] text-white'
                      : 'bg-white dark:bg-[#261E21] border-[#302629]/10 dark:border-white/12 text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold truncate">
                      {opt.nativeName}
                    </span>
                    <span
                      className={`block text-[10px] truncate ${
                        active
                          ? 'text-white/80'
                          : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                      }`}
                    >
                      {opt.englishName}
                    </span>
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums shrink-0 ${
                      active
                        ? 'text-white/90'
                        : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                    }`}
                  >
                    {opt.shortCode}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Profile & Units */}
        <section aria-labelledby="set-profile-heading">
          <div className="flex items-center gap-2 mb-2.5">
            <User className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
            <h3
              id="set-profile-heading"
              className="text-xs font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]"
            >
              {strings.profileUnits}
            </h3>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 space-y-4">
            <div>
              <label
                htmlFor="set-caregiver-name"
                className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5"
              >
                {strings.caregiverNameLabel}
              </label>
              <input
                id="set-caregiver-name"
                type="text"
                value={settings.caregiverName}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    caregiverName: e.target.value,
                  })
                }
                placeholder="..."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] focus:outline-none focus:border-[#D95765]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5">
                  {strings.temperatureUnit}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['°F', '°C'] as const).map((unit) => {
                    const active = settings.temperatureUnit === unit;
                    return (
                      <button
                        key={unit}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            temperatureUnit: unit,
                          })
                        }
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#D95765] text-white'
                            : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1]'
                        }`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5">
                  {strings.weightUnit}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['lbs', 'kg'] as const).map((unit) => {
                    const active = settings.weightUnit === unit;
                    return (
                      <button
                        key={unit}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            weightUnit: unit,
                          })
                        }
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#D95765] text-white'
                            : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1]'
                        }`}
                      >
                        {unit}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Notification Settings */}
        <></>

        <div className="p-3 rounded-2xl bg-white/70 dark:bg-[#261E21]/70 border border-[#302629]/8 dark:border-white/10 flex items-start gap-2.5 text-[11px] text-[#6A5B60] dark:text-[#D2C0C5]">
          <Info className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83] shrink-0 mt-0.5" />
          <span>{strings.localStorageNotice}</span>
          <span>{organizerNote(settings.language)}</span>
          <div className="flex flex-wrap items-center gap-2">
            {confirmErase ? <>
              <button type="button" className="min-h-11 px-3 underline" onClick={() => setConfirmErase(false)}>{strings.cancel}</button>
              <button type="button" className="min-h-11 rounded-xl bg-[#B83D4C] px-3 text-white" onClick={() => {onClose(); onClearAllData();}}>{charStr.confirmStartFresh}</button>
            </> : <button type="button" className="min-h-11 px-3 text-[#B83D4C] underline" onClick={() => setConfirmErase(true)}>{charStr.startFresh}</button>}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856]"
        >
          {strings.done}
        </button>
      </div>
    </BottomSheet>
  );
}
