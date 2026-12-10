import { useEffect, useState } from 'react';
import type { AppLanguage } from '../types/famivelle';
import { doseNotificationBridge, doseNotificationsEnabled, isIOSNotifications, reminderCopy, setDoseNotificationsEnabled } from '../utils/doseNotifications';

export function DoseNotificationSettings({ language }: { language: AppLanguage }) {
  const [enabled, setEnabled] = useState(doseNotificationsEnabled);
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const native = isIOSNotifications();
  const [label, on, off, , note, denied, failed] = reminderCopy[language];

  useEffect(() => {
    if (!native) return;
    let active = true;
    const check = () => {
      if (document.hidden) return;
      doseNotificationBridge.permission().then(({ status }) => {
        if (active) setBlocked(status === 'blocked');
      }).catch(() => { if (active) setError(true); });
    };
    const report = () => setError(true);
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('famivelle-dose-notifications-error', report);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('famivelle-dose-notifications-error', report);
    };
  }, [native]);

  async function toggle() {
    setError(false);
    if (enabled) {
      setDoseNotificationsEnabled(false);
      setEnabled(false);
      return;
    }
    setBusy(true);
    try {
      const { status } = await doseNotificationBridge.ask();
      setBlocked(status === 'blocked');
      const next = status === 'allowed';
      setEnabled(next);
      setDoseNotificationsEnabled(next);
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  return native ? (
    <section aria-label={label} className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 p-4">
      <h3 className="font-semibold">{label}</h3>
      <p className="mt-1 text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{note}</p>
      <button type="button" role="switch" aria-label={label} aria-checked={enabled && !blocked} disabled={busy || (blocked && !enabled)} onClick={toggle} className="min-h-12 mt-3 rounded-xl px-4 bg-[#A83B4E] text-white font-semibold disabled:opacity-60">
        {enabled ? off : on}
      </button>
      {blocked && <p role="status" className="mt-2 text-sm">{denied}</p>}
      {error && <p role="alert" className="mt-2 text-sm">{failed}</p>}
    </section>
  ) : null;
}
