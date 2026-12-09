import { CalendarDays, HeartPulse, Sun, User, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { AppLanguage, PlanTier, TabKey } from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { getPlanStrings } from '../utils/planI18n';

interface BottomNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  remainingDosesCount: number;
  language: AppLanguage;
  planTier?: PlanTier;
  seniorMode?: boolean;
}

const NAV_ICONS: Record<TabKey, typeof Sun> = {
  today: Sun,
  family: Users,
  health: HeartPulse,
  calendar: CalendarDays,
};

const TAB_KEYS: TabKey[] = ['today', 'family', 'health', 'calendar'];

export function BottomNav({
  activeTab,
  onSelectTab,
  remainingDosesCount,
  language,
  planTier = 'family',
  seniorMode = false,
}: BottomNavProps) {
  const strings = getStrings(language);
  const pStr = getPlanStrings(language);
  const isSolo = planTier === 'solo';

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/94 dark:bg-[#261E21]/95 backdrop-blur-md border-t border-[#302629]/8 dark:border-white/12 shadow-[0_-4px_24px_rgba(48,38,41,0.05)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div
        className={`max-w-xl mx-auto grid grid-cols-4 items-center px-2 ${
          seniorMode ? 'h-[72px]' : 'h-16'
        }`}
      >
        {TAB_KEYS.map((key) => {
          const Icon = key === 'family' && isSolo ? User : NAV_ICONS[key];
          const label =
            key === 'family' && isSolo ? pStr.soloProfileTab : strings.tabs[key];
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectTab(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center rounded-2xl transition-colors focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                seniorMode ? 'min-h-[56px]' : 'min-h-[48px]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="famivelle-bottom-tab-pill"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-2.5 inset-y-1.5 rounded-2xl bg-[#FFD4B8]/45 dark:bg-[#D95765]/25"
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`${
                    seniorMode ? 'w-6 h-6' : 'w-[22px] h-[22px]'
                  } transition-colors ${
                    isActive
                      ? 'text-[#D95765] dark:text-[#FFB3AC]'
                      : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                  }`}
                  strokeWidth={isActive ? 2.4 : 1.9}
                />
                {key === 'today' && remainingDosesCount > 0 && !isActive && (
                  <span className="sr-only">
                    {remainingDosesCount} remaining doses today
                  </span>
                )}
              </span>
              <span
                className={`relative z-10 leading-none mt-1.5 whitespace-nowrap transition-colors ${
                  seniorMode ? 'text-xs' : 'text-[11px]'
                } ${
                  isActive
                    ? 'font-semibold text-[#B83D4C] dark:text-[#FFB3AC]'
                    : 'font-medium text-[#6A5B60] dark:text-[#D2C0C5]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
