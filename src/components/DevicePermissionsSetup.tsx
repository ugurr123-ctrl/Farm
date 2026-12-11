import { ShieldCheck } from 'lucide-react';
import type { AppLanguage } from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { AppleHealthCard } from './AppleHealthCard';
import { DoseNotificationSettings } from './DoseNotificationSettings';

const copy = {
  tr: ['iPhone izinleri', 'İkisi de isteğe bağlı. Ayrı ayrı açabilir veya hiçbir izin vermeden devam edebilirsin.', 'Uygulamaya geç'],
  en: ['iPhone permissions', 'Both are optional. Turn them on separately or continue without granting either permission.', 'Continue to Famivelle'],
  es: ['Permisos del iPhone', 'Ambos son opcionales. Actívalos por separado o continúa sin conceder permisos.', 'Continuar a Famivelle'],
  de: ['iPhone-Berechtigungen', 'Beide sind freiwillig. Aktiviere sie einzeln oder fahre ohne Berechtigungen fort.', 'Weiter zu Famivelle'],
  fr: ['Autorisations iPhone', 'Elles sont facultatives. Activez-les séparément ou continuez sans rien autoriser.', 'Continuer vers Famivelle'],
  it: ['Permessi iPhone', 'Sono entrambi facoltativi. Attivali separatamente oppure continua senza concederli.', 'Continua su Famivelle'],
  pt: ['Permissões do iPhone', 'São opcionais. Ativa-as separadamente ou continua sem conceder permissões.', 'Continuar para Famivelle'],
  ar: ['أذونات iPhone', 'كلاهما اختياري. يمكنك تفعيل كل إذن على حدة أو المتابعة دون منح أي إذن.', 'المتابعة إلى Famivelle'],
} satisfies Record<AppLanguage, readonly [string, string, string]>;

export function DevicePermissionsSetup({ profileId, language, onContinue }: { profileId: string; language: AppLanguage; onContinue: () => void }) {
  const [title, description, next] = copy[language];
  return (
    <section aria-labelledby="device-permissions-title" className="mx-auto max-w-xl space-y-4 py-4">
      <header className="pb-1">
        <div className="mb-3 inline-flex rounded-2xl bg-[#FFF1E8] p-3 text-[#A83B4E] dark:bg-[#34282C] dark:text-[#FFB3AC]">
          <ShieldCheck size={25} aria-hidden="true" />
        </div>
        <h1 id="device-permissions-title" className="font-display text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{description}</p>
      </header>
      <DoseNotificationSettings language={language} />
      <AppleHealthCard profileId={profileId} language={language} labels={getStrings(language).vitals} setup />
      <button type="button" onClick={onContinue} className="min-h-12 w-full rounded-2xl border border-[#A83B4E] px-4 py-3 font-semibold text-[#A83B4E] dark:border-[#FFB3AC] dark:text-[#FFB3AC]">
        {next}
      </button>
    </section>
  );
}
