import { Check, Lock, User, Users, UsersRound } from 'lucide-react';
import { AppLanguage, PlanTier } from '../types/famivelle';
import { PLAN_LIMITS } from '../data/sampleData';
import { getPlanStrings } from '../utils/planI18n';
import { BottomSheet } from './BottomSheet';

const TIERS: { id: PlanTier; icon: typeof User }[] = [
  { id: 'solo', icon: User },
  { id: 'family', icon: Users },
  { id: 'extended', icon: UsersRound },
];

export function PlanPickerSheet({
  language,
  currentTier,
  memberCount,
  limitReached = false,
  onSelectPlan,
  onClose,
}: {
  language: AppLanguage;
  currentTier: PlanTier;
  memberCount: number;
  limitReached?: boolean;
  onSelectPlan: (tier: PlanTier) => void;
  onClose: () => void;
}) {
  const pStr = getPlanStrings(language);
  const currentMax = PLAN_LIMITS[currentTier];

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={pStr.planModalTitle}
      subtitle={pStr.planModalSubtitle}
    >
      <div className="space-y-4">
        {limitReached && (
          <div className="p-4 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/30 flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#D95765] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {pStr.limitReachedTitle}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] leading-relaxed">
                {pStr.limitReachedDesc(
                  memberCount,
                  currentMax,
                  pStr.plans[currentTier].name
                )}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-[#6A5B60] dark:text-[#D2C0C5] px-1 tabular-nums">
          <span>
            {pStr.currentPlanLabel}:{' '}
            <strong className="text-[#302629] dark:text-[#FFF6F1]">
              {pStr.plans[currentTier].name}
            </strong>
          </span>
          <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
            {pStr.slotsUsage(memberCount, currentMax)}
          </span>
        </div>

        <div className="space-y-3">
          {TIERS.map(({ id, icon: Icon }) => {
            const info = pStr.plans[id];
            const max = PLAN_LIMITS[id];
            const isCurrent = id === currentTier;
            const isDowngradeBelowCount = memberCount > max;

            return (
              <div
                key={id}
                className={`p-5 rounded-[24px] border-2 transition-all space-y-3.5 ${
                  isCurrent
                    ? 'bg-[#FFF1E8]/70 dark:bg-[#34282C] border-[#D95765]'
                    : 'bg-white dark:bg-[#261E21] border-[#302629]/10 dark:border-white/12'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[#D95765] text-white'
                          : 'bg-[#FFF7F2] dark:bg-[#2E2428] text-[#D95765] dark:text-[#F28B83]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {info.name}
                        </h3>
                        <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums">
                          · {info.limitLabel}
                        </span>
                        {id === 'family' && !isCurrent && (
                          <span className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                            · {pStr.recommendedLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 leading-relaxed">
                        {info.tagline}
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-[#302629] dark:text-[#FFF6F1]/90">
                  {info.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className="w-3.5 h-3.5 text-[#D95765] dark:text-[#F28B83] shrink-0 mt-0.5"
                        strokeWidth={2.6}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {isDowngradeBelowCount && !isCurrent && (
                  <p className="text-[11px] text-[#B83D4C] dark:text-[#FFB3AC] leading-relaxed">
                    {pStr.downgradeWarning(memberCount, max)}
                  </p>
                )}

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => {
                    onSelectPlan(id);
                    onClose();
                  }}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-semibold transition-all ${
                    isCurrent
                      ? 'bg-[#D95765]/15 dark:bg-[#D95765]/25 text-[#B83D4C] dark:text-[#FFB3AC] cursor-default'
                      : 'bg-[#D95765] hover:bg-[#C54856] text-white active:scale-[0.99]'
                  }`}
                >
                  {isCurrent ? pStr.selectedPlanBtn : pStr.selectPlanBtn}
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-center text-[#6A5B60] dark:text-[#D2C0C5] pt-1 leading-relaxed">
          {pStr.localPlanNotice}
        </p>
      </div>
    </BottomSheet>
  );
}
