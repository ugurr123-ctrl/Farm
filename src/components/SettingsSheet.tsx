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
  onUpdateSettings: (next: AppSettings) => void;
  onOpenPlanSheet: () => void;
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
  onUpdateSettings,
  onOpenPlanSheet,
  onReplayIntro,
  onClose,
}: SettingsSheetProps) {
  const strings = getStrings(settings.language);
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
        <section aria-label={pStr.planModalTitle}>
          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10 overflow-hidden">
            <button
              type="button"
              onClick={onOpenPlanSheet}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FFF7F2]/70 dark:hover:bg-[#2E2428] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                    {pStr.plans[settings.planTier].name}
                  </p>
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                    {pStr.slotsUsage(memberCount, maxMembers)} · {pStr.managePlanBtn}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5] shrink-0" />
            </button>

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
        <section aria-labelledby="set-notif-heading">
          <div className="flex items-center gap-2 mb-2.5">
            <Bell className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
            <h3
              id="set-notif-heading"
              className="text-xs font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]"
            >
              {strings.notificationPrefs}
            </h3>
          </div>

          {/* Native Integration Notice */}
          <div className="p-3.5 mb-3 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/12 flex items-start gap-3">
            <Smartphone className="w-4 h-4 text-[#B83D4C] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
            <div className="text-xs text-[#302629] dark:text-[#FFF6F1] leading-relaxed">
              <p className="font-semibold">{strings.nativeMobileTitle}</p>
              <p className="text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {strings.nativeMobileDesc}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
            <ToggleRow
              label={strings.notifMedAlerts}
              description={strings.notifMedAlertsDesc}
              checked={settings.notifications.medicationReminders}
              onToggle={() =>
                updateNotif(
                  'medicationReminders',
                  !settings.notifications.medicationReminders
                )
              }
            />
            <ToggleRow
              label={strings.notifSnooze}
              description={strings.notifSnoozeDesc}
              checked={settings.notifications.snoozeFollowUps}
              onToggle={() =>
                updateNotif(
                  'snoozeFollowUps',
                  !settings.notifications.snoozeFollowUps
                )
              }
            />
            <ToggleRow
              label={strings.notifVisits}
              description={strings.notifVisitsDesc}
              checked={settings.notifications.appointmentAlerts}
              onToggle={() =>
                updateNotif(
                  'appointmentAlerts',
                  !settings.notifications.appointmentAlerts
                )
              }
            />
            <ToggleRow
              label={strings.notifLowStock}
              description={strings.notifLowStockDesc}
              checked={settings.notifications.lowStockAlerts}
              onToggle={() =>
                updateNotif(
                  'lowStockAlerts',
                  !settings.notifications.lowStockAlerts
                )
              }
            />
            <ToggleRow
              label={strings.notifCheckIn}
              description={strings.notifCheckInDesc}
              checked={settings.notifications.dailyCheckInNudge}
              onToggle={() =>
                updateNotif(
                  'dailyCheckInNudge',
                  !settings.notifications.dailyCheckInNudge
                )
              }
            />

            {/* Lead Time */}
            <div className="px-4 py-3.5">
              <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-2">
                {strings.leadTimeLabel}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([0, 10, 30] as const).map((mins) => {
                  const active = settings.notifications.leadMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => updateNotif('leadMinutes', mins)}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-[#D95765] text-white'
                          : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1]'
                      }`}
                    >
                      {mins === 0 ? strings.atTime : strings.minsBefore(mins)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Hours */}
            <div className="px-4 py-3.5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                    {strings.quietHours}
                  </p>
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                    {strings.quietHoursDesc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.notifications.quietHoursEnabled}
                  aria-label={strings.quietHours}
                  onClick={() =>
                    updateNotif(
                      'quietHoursEnabled',
                      !settings.notifications.quietHoursEnabled
                    )
                  }
                  className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 ${
                    settings.notifications.quietHoursEnabled
                      ? 'bg-[#D95765]'
                      : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
                  }`}
                >
                  <span
                    className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      settings.notifications.quietHoursEnabled
                        ? 'translate-x-6 rtl:-translate-x-6'
                        : 'translate-x-1 rtl:-translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {settings.notifications.quietHoursEnabled && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="quiet-start"
                      className="block text-[11px] font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
                    >
                      {strings.start}
                    </label>
                    <input
                      id="quiet-start"
                      type="time"
                      value={settings.notifications.quietStart}
                      onChange={(e) => updateNotif('quietStart', e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-xs text-[#302629] dark:text-[#FFF6F1] tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quiet-end"
                      className="block text-[11px] font-semibold text-[#6A5B60] dark:text-[#D2C0C5] mb-1"
                    >
                      {strings.end}
                    </label>
                    <input
                      id="quiet-end"
                      type="time"
                      value={settings.notifications.quietEnd}
                      onChange={(e) => updateNotif('quietEnd', e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/12 dark:border-white/14 text-xs text-[#302629] dark:text-[#FFF6F1] tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="p-3 rounded-2xl bg-white/70 dark:bg-[#261E21]/70 border border-[#302629]/8 dark:border-white/10 flex items-start gap-2.5 text-[11px] text-[#6A5B60] dark:text-[#D2C0C5]">
          <Info className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83] shrink-0 mt-0.5" />
          <span>{strings.localStorageNotice}</span>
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
