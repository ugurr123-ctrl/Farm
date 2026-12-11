import { useEffect, useRef, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import type { AppLanguage } from '../types/famivelle';
import { APPLE_HEALTH_KEYS, appleHealth, getAppleHealthProfile, isAppleHealthEnabled, isNativeAppleHealth, setAppleHealthEnabled, validateAppleHealthReadings, type AppleHealthKey, type Readings } from '../utils/appleHealth';

const copy = {
  en: ['My Apple Health', 'Read only. Readings appear only on the linked profile and are not automatically shared with the family. It isn’t live monitoring.', 'Enable Apple Health', 'Turn off', 'Refresh', 'No reading available', 'Check Famivelle’s access in the Health app if data is missing. Turning this off stops reading; revoke permissions in Health.', 'Couldn’t read Apple Health. Try again.', 'Steps today', 'Last measurement in the past 30 days'],
  tr: ['Sağlık verilerim', 'Yalnızca okuma. Bu iPhone’un ölçümleri yalnızca bağlanan profilde görünür, aileye otomatik paylaşılmaz. Canlı takip değildir.', 'Apple Sağlık’ı aç', 'Kapat', 'Yenile', 'Veri yok', 'Veri görünmüyorsa Sağlık uygulamasında Famivelle izinlerini kontrol edin. Kapatmak okumayı durdurur; izni Sağlık uygulamasından kaldırabilirsiniz.', 'Apple Sağlık verileri okunamadı. Tekrar deneyin.', 'Bugünkü adımlar', 'Son 30 günde kaydedilen en yeni ölçüm'],
  de: ['Meine Apple-Gesundheitsdaten', 'Nur Lesen. Daten dieses Geräts erscheinen nur hier und nicht in Familienprofilen. Keine Live-Überwachung.', 'Apple Health aktivieren', 'Deaktivieren', 'Aktualisieren', 'Kein Messwert verfügbar', 'Prüfe bei fehlenden Daten den Famivelle-Zugriff in Health. Deaktivieren stoppt das Lesen. Berechtigungen entziehst du in Health.', 'Apple Health konnte nicht gelesen werden. Versuche es erneut.', 'Schritte heute', 'Letzte Messung der letzten 30 Tage'],
  es: ['Mis datos de Apple Salud', 'Solo lectura. Los datos de este dispositivo solo aparecen aquí, no en los perfiles familiares. No es monitoreo en vivo.', 'Activar Apple Salud', 'Desactivar', 'Actualizar', 'No hay datos', 'Si faltan datos, revisa el acceso de Famivelle en Salud. Desactivar detiene la lectura. Retira los permisos en Salud.', 'No se pudo leer Apple Salud. Inténtalo de nuevo.', 'Pasos de hoy', 'Última medición de los últimos 30 días'],
  fr: ['Mes données Apple Santé', 'Lecture seule. Les données de cet appareil apparaissent uniquement ici, pas dans les profils familiaux. Aucun suivi en direct.', 'Activer Apple Santé', 'Désactiver', 'Actualiser', 'Aucune donnée', 'Si des données manquent, vérifiez les autorisations de Famivelle dans Santé. La désactivation arrête la lecture. Révoquez les droits dans Santé.', 'Impossible de lire Apple Santé. Réessayez.', 'Pas du jour', 'Dernière mesure des 30 derniers jours'],
  it: ['I miei dati Apple Salute', 'Sola lettura. I dati di questo dispositivo compaiono solo qui, non nei profili familiari. Nessun monitoraggio in tempo reale.', 'Attiva Apple Salute', 'Disattiva', 'Aggiorna', 'Nessun dato', 'Se mancano dati, controlla l’accesso di Famivelle in Salute. Disattivare interrompe la lettura. Revoca i permessi in Salute.', 'Impossibile leggere Apple Salute. Riprova.', 'Passi di oggi', 'Ultima misurazione degli ultimi 30 giorni'],
  pt: ['Os meus dados da app Saúde', 'Só leitura. Os dados deste dispositivo aparecem apenas aqui, não nos perfis familiares. Não é monitorização em tempo real.', 'Ativar a app Saúde', 'Desativar', 'Atualizar', 'Sem dados', 'Se faltarem dados, verifica o acesso da Famivelle na app Saúde. Desativar para a leitura. Revoga as permissões na app Saúde.', 'Não foi possível ler a app Saúde. Tenta novamente.', 'Passos de hoje', 'Última medição dos últimos 30 dias'],
  ar: ['بياناتي في صحتي', 'للقراءة فقط. تظهر بيانات هذا الجهاز هنا فقط، لا في ملفات العائلة. لا توجد متابعة مباشرة.', 'تفعيل صحتي', 'إيقاف', 'تحديث', 'لا توجد بيانات متاحة', 'إذا غابت البيانات، راجع إذن Famivelle في تطبيق صحتي. الإيقاف يوقف القراءة. يمكن سحب الإذن من تطبيق صحتي.', 'تعذرت قراءة بيانات صحتي. حاول مجددًا.', 'خطوات اليوم', 'آخر قياس خلال آخر ٣٠ يومًا'],
} satisfies Record<AppLanguage, readonly string[]>;

const units: Record<AppleHealthKey, string> = {
  steps: '', heart_rate: 'bpm', weight: 'kg', blood_pressure: 'mmHg', blood_glucose: 'mg/dL', temperature: '°C'
};

export function AppleHealthCard({ language, labels, profileId, setup = false, readOnly = false }: { profileId: string; readOnly?: boolean; language: AppLanguage; labels: Record<Exclude<AppleHealthKey, 'steps'>, string>; setup?: boolean }) {
  const native = isNativeAppleHealth();
  const boundProfile = getAppleHealthProfile();
  const mayShow = !!profileId && profileId !== 'all' && (!boundProfile || boundProfile === profileId);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [enabled, setEnabled] = useState(() => isAppleHealthEnabled(profileId));
  const [readings, setReadings] = useState<Readings>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const request = useRef(0);
  const [title, note, enable, disable, refresh, empty, permissions, failure, steps, recent] = copy[language];
  const bindLabel = language === 'tr' ? 'Bu iPhone bana ait · Apple Sağlık’ı bağla' : language === 'en' ? 'This is my iPhone · Connect Apple Health' : enable;
  const formatNumber = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });

  useEffect(() => {
    if (!isNativeAppleHealth() || !mayShow || (readOnly && !enabled)) return;
    let active = true;
    appleHealth.availability().then(({ available }) => {
      if (active) setAvailable(available);
    }).catch(() => { if (active) { setAvailable(false); setError(true); } });
    return () => { active = false; request.current++; };
  }, [profileId, mayShow, readOnly, enabled]);

  function load() {
    if (!isAppleHealthEnabled(profileId)) return;
    const current = ++request.current;
    setReadings({});
    setError(false);
    setBusy(true);
    appleHealth.snapshot().then(({ readings }) => {
      if (current === request.current && !document.hidden && isAppleHealthEnabled(profileId)) {
        setReadings(validateAppleHealthReadings(readings));
      }
    }).catch(() => {
      if (current === request.current) setError(true);
    }).finally(() => {
      if (current === request.current) setBusy(false);
    });
  }

  useEffect(() => {
    if (!enabled || !available || setup || !mayShow) return;
    const handleVisibility = () => {
      if (document.hidden) {
        request.current++;
        setReadings({});
        setBusy(false);
      } else if (isAppleHealthEnabled(profileId)) load();
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      request.current++;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [available, enabled, setup, mayShow, profileId]);

  async function changeEnabled() {
    if (!mayShow || readOnly) return;
    const current = ++request.current;
    setError(false);
    if (enabled) {
      setAppleHealthEnabled(false, profileId);
      setEnabled(false);
      setReadings({});
      setBusy(false);
      return;
    }
    setBusy(true);
    try {
      await appleHealth.askToRead();
      if (current !== request.current) return;
      if (!setAppleHealthEnabled(true, profileId)) { setError(true); return; }
      setEnabled(true);
    } catch {
      if (current === request.current) setError(true);
    } finally {
      if (current === request.current) setBusy(false);
    }
  }

  const renderReading = (key: AppleHealthKey) => {
            const item = readings[key];
            return <div key={key} className="min-w-0 rounded-2xl p-3 bg-[#FFF7F2] dark:bg-[#34282C]">
              <dt className="text-sm font-medium">{key === 'steps' ? steps : labels[key]}</dt>
              <dd className="mt-1">
                {item ? <>
                  <span className="tabular-nums font-semibold text-xl" dir="ltr">{formatNumber.format(item.value)}{item.secondary === undefined ? '' : '/' + formatNumber.format(item.secondary)}</span>
                  {' '}<span className="text-xs">{units[key]}</span>
                  {key !== 'steps' && <time dateTime={item.date} className="block text-xs mt-1">{formatDate.format(new Date(item.date))}</time>}
                </> : <span className="text-xs">{busy ? '…' : empty}</span>}
              </dd>
            </div>;
  };

  if (!native || !mayShow || (readOnly && !enabled) || (!setup && available !== true && !error)) return null;
  return (
    <section aria-label={title} className="rounded-[26px] p-4 sm:p-5 bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/15">
      <div className="flex items-start gap-3">
        <HeartPulse className="mt-0.5 w-6 h-6 shrink-0 text-[#B84155] dark:text-[#F28B83]" aria-hidden="true" />
        <div>
          <h3 className="font-display text-xl font-semibold">{title} <span className="text-sm font-semibold text-[#8D3C50] dark:text-[#FFB3AC]">· Apple Health</span></h3>
          <p className="text-sm mt-1 text-[#6A5B60] dark:text-[#D2C0C5]">{note}</p>
        </div>
      </div>
      {!readOnly && <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={changeEnabled} disabled={available !== true || (busy && !enabled)} className="min-h-12 rounded-xl px-4 bg-[#A83B4E] text-white font-semibold disabled:opacity-60">
          {enabled ? disable : bindLabel}
        </button>
        {enabled && !setup && <button type="button" onClick={load} disabled={busy} className="min-h-12 rounded-xl px-4 border border-current font-semibold disabled:opacity-60">{refresh}</button>}
      </div>}
      {(error || (setup && available === false)) && <p role="alert" className="mt-3 text-sm">{failure}</p>}
      {enabled && !setup && <>
        <p className="mt-4 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{recent}</p>
        <dl aria-busy={busy} className="grid grid-cols-2 lg:grid-cols-3 gap-2 mt-2">
          {(['heart_rate', 'blood_pressure'] as const).map(renderReading)}
        </dl>
        <details className="mt-3 rounded-xl border border-[#302629]/10 p-3 dark:border-white/15">
          <summary className="cursor-pointer text-sm font-semibold">{language === 'tr' ? 'Diğer ölçümler' : language === 'en' ? 'Other measurements' : recent}</summary>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {APPLE_HEALTH_KEYS.filter(key => key !== 'heart_rate' && key !== 'blood_pressure').map(renderReading)}
          </dl>
        </details>
        <p className="mt-3 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{permissions}</p>
      </>}
    </section>
  );
}
