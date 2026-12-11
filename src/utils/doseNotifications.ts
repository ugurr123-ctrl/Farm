import { appStorage } from './accountScope';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect } from 'react';
import type { AppLanguage, Medication, MedicationRecord } from '../types/famivelle';
import { planDoseReminders } from './doseReminderPlan';

const pref = 'famivelle:dose-notifications:enabled';
const changed = 'famivelle-dose-notifications-changed';
export const isIOSNotifications = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
export const doseNotificationsEnabled = () => appStorage.getItem(pref) === '1';
export function setDoseNotificationsEnabled(enabled: boolean) {
  if (enabled) appStorage.setItem(pref, '1');
  else appStorage.removeItem(pref);
  window.dispatchEvent(new Event(changed));
}

export const reminderCopy = {
  tr: ['İlaç bildirimleri', 'Aç', 'Kapat', 'İlaç planını kontrol et', 'Kilit ekranında ilaç veya kişi adı yazmaz. En fazla 60 bildirim ve 14 gün planlanır; yenilemek için uygulamayı aç.', 'iPhone Ayarları → Bildirimler → Famivelle bölümünden izin ver.', 'Bildirim ayarı tamamlanamadı. Yeniden dene.'],
  en: ['Medication notifications', 'Turn on', 'Turn off', 'Check your medication schedule', 'No names or medicines appear on the lock screen. Up to 60 reminders and 14 days are scheduled. Open the app to refresh.', 'Allow notifications in iPhone Settings → Notifications → Famivelle.', 'Could not update notifications. Try again.'],
  es: ['Avisos de medicación', 'Activar', 'Desactivar', 'Revisa tu horario de medicación', 'No aparecen nombres ni medicamentos en la pantalla bloqueada. Hasta 60 avisos y 14 días. Abre la app para actualizar.', 'Permite avisos en Ajustes → Notificaciones → Famivelle.', 'No se pudo actualizar. Inténtalo de nuevo.'],
  de: ['Medikamentenhinweise', 'Aktivieren', 'Deaktivieren', 'Überprüfe deinen Medikamentenplan', 'Keine Namen auf dem Sperrbildschirm. Bis zu 60 Hinweise und 14 Tage. Öffne die App zum Aktualisieren.', 'Erlaube Hinweise unter Einstellungen → Mitteilungen → Famivelle.', 'Aktualisierung fehlgeschlagen. Erneut versuchen.'],
  fr: ['Rappels de médicaments', 'Activer', 'Désactiver', 'Consultez votre planning de médicaments', 'Aucun nom sur l’écran verrouillé. Jusqu’à 60 rappels et 14 jours. Ouvrez l’app pour actualiser.', 'Autorisez les notifications dans Réglages → Notifications → Famivelle.', 'Échec de la mise à jour. Réessayez.'],
  it: ['Notifiche dei farmaci', 'Attiva', 'Disattiva', 'Controlla il programma dei farmaci', 'Nessun nome sul blocco schermo. Fino a 60 promemoria e 14 giorni. Apri l’app per aggiornare.', 'Consenti le notifiche in Impostazioni → Notifiche → Famivelle.', 'Aggiornamento non riuscito. Riprova.'],
  pt: ['Notificações de medicação', 'Ativar', 'Desativar', 'Consulta os teus horários de medicação', 'Sem nomes no ecrã bloqueado. Até 60 lembretes e 14 dias. Abre a app para atualizar.', 'Permite notificações em Definições → Notificações → Famivelle.', 'Não foi possível atualizar. Tenta novamente.'],
  ar: ['إشعارات الأدوية', 'تشغيل', 'إيقاف', 'تحقق من جدول أدويتك', 'لا تظهر الأسماء على شاشة القفل. حتى ٦٠ تذكيرًا و١٤ يومًا. افتح التطبيق للتحديث.', 'اسمح بالإشعارات في الإعدادات ← الإشعارات ← Famivelle.', 'تعذر التحديث. حاول مجددًا.'],
} satisfies Record<AppLanguage, readonly string[]>;

type Permission = 'allowed' | 'blocked' | 'prompt';
export const doseNotificationBridge = registerPlugin<{
  permission(): Promise<{ status: Permission }>;
  ask(): Promise<{ status: Permission }>;
  reconcile(options: { times: number[]; title: string; body: string; disabled: boolean }): Promise<void>;
}>('FamivelleDoseNotifications');

let latest = 0;
let queue = Promise.resolve();
function sync(medications: Medication[], history: MedicationRecord[], language: AppLanguage, eligible: boolean) {
  const revision = ++latest;
  queue = queue.catch(() => {}).then(async () => {
    if (revision !== latest) return;
    const enabled = eligible && doseNotificationsEnabled();
    await doseNotificationBridge.reconcile({
      times: enabled ? planDoseReminders(medications, history, new Date()) : [],
      title: 'Famivelle', body: reminderCopy[language][3], disabled: !enabled,
    });
  }).catch(() => { window.dispatchEvent(new Event('famivelle-dose-notifications-error')); });
}

export function useDoseNotifications(medications: Medication[], history: MedicationRecord[], language: AppLanguage, eligible: boolean) {
  useEffect(() => {
    if (!isIOSNotifications()) return;
    const renew = () => sync(medications, history, language, eligible);
    const visibility = () => { if (!document.hidden) renew(); };
    renew();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener(changed, renew);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener(changed, renew);
    };
  }, [medications, history, language, eligible]);
}

export function cancelAccountReminders(language: AppLanguage) {
  if (!isIOSNotifications()) return Promise.resolve();
  ++latest;
  return queue = queue.catch(() => {}).then(() => doseNotificationBridge.reconcile({
    times: [], title: 'Famivelle', body: reminderCopy[language][3], disabled: true,
  }));
}
