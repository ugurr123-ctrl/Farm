import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { AppLanguage } from '../types/famivelle';
import { LANGUAGE_OPTIONS } from '../utils/i18n';

interface LanguageSwitcherProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  ariaLabel?: string;
  large?: boolean;
}

export function LanguageSwitcher({
  language,
  onChangeLanguage,
  ariaLabel = 'Language',
  large = false,
}: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${current.nativeName}`}
        title={current.nativeName}
        className={`inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83] active:scale-[0.98] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765] ${
          large
            ? 'min-h-[52px] px-3.5 border-2 border-[#302629]/25 dark:border-white/25 text-sm font-bold'
            : 'min-h-[44px] px-3 border border-[#302629]/10 dark:border-white/12 text-xs font-semibold'
        }`}
      >
        <Globe className={large ? 'w-5 h-5 text-[#D95765] dark:text-[#FFB3AC]' : 'w-4 h-4 text-[#D95765] dark:text-[#FFB3AC]'} />
        <span className="tabular-nums">{current.shortCode}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={ariaLabel}
          className="absolute end-0 mt-2 w-52 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 shadow-[0_12px_36px_rgba(48,38,41,0.16)] p-1.5 z-50"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onChangeLanguage(opt.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[40px] rounded-xl text-start transition-colors ${
                  active
                    ? 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] font-semibold'
                    : 'text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF7F2] dark:hover:bg-[#2E2428]'
                }`}
              >
                <span className="min-w-0">
                  <span className="block text-xs font-semibold truncate">
                    {opt.nativeName}
                  </span>
                  <span className="block text-[10px] text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                    {opt.englishName}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-semibold text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                    {opt.shortCode}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[#D95765] dark:text-[#FFB3AC]" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
