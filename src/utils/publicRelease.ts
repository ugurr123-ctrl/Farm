import type { AppLanguage, PersistedFamivelleState } from '../types/famivelle';
import { DEFAULT_APP_SETTINGS, INITIAL_FAMILY_MEMBERS } from '../data/sampleData';

export function sanitizePublicState(state: PersistedFamivelleState, tier = 'extended' as PersistedFamivelleState['settings']['planTier']): PersistedFamivelleState {
  return {
    ...state,
    settings: { ...state.settings, planTier: tier, healthSync: {
      ...DEFAULT_APP_SETTINGS.healthSync, connected: false, provider: null, autoSync: false, shareWithFamily: false,
    } },
    familyCircle: { ...state.familyCircle, inviteCode: '', invites: [] },
    members: state.members.map(member => ({
      ...member, syncedSource: undefined, inviteCodeUsed: undefined, connectionStatus: 'local',
    })),
    // Legacy preview generated readings and labeled them as if imported from Apple/Android.
    vitalRecords: state.vitalRecords.filter(vital =>
      !vital.id.startsWith('vr-sync-') && (vital.source === undefined || vital.source === 'manual')
    ),
    familyActivity: state.familyActivity.filter(item => item.category !== 'sharing'),
  };
}

const sampleIds = new Set(INITIAL_FAMILY_MEMBERS.map(member => member.id));
export function hasSampleHousehold(state: Pick<PersistedFamivelleState, 'members'>): boolean {
  return state.members.some(member => sampleIds.has(member.id));
}

const SAMPLE_LABEL: Record<AppLanguage, string> = {
  en: 'Sample household: all example profiles and readings are fictional.',
  tr: 'Örnek aile: örnek profiller ve ölçümler tamamen kurgusaldır.',
  es: 'Familia de ejemplo: los perfiles y las mediciones de muestra son ficticios.',
  de: 'Beispielhaushalt: Alle Beispielprofile und Messwerte sind fiktiv.',
  fr: 'Famille de démonstration : les profils et mesures d’exemple sont fictifs.',
  it: 'Famiglia di esempio: i profili e le misurazioni di esempio sono fittizi.',
  pt: 'Família de exemplo: os perfis e as medições de demonstração são fictícios.',
  ar: 'عائلة تجريبية: جميع الملفات الشخصية والقياسات النموذجية خيالية.',
};
export const sampleLabel = (language: AppLanguage) => SAMPLE_LABEL[language];

const introByLanguage = {
  en: ['Daily medication schedule', 'Appointments and household profiles', 'Records stay on this device', 'Care at your pace', 'A simpler view for the day', 'Use larger text for today’s doses and keep notes in your own time.', 'Larger text and buttons', 'Manually enter records for each person', 'Switch views in settings'],
  tr: ['Günlük ilaç programı', 'Randevular ve aile profilleri', 'Kayıtlar bu cihazda kalır', 'Kendi temponuzda bakım', 'Güne daha sade bir bakış', 'Bugünkü ilaçları daha büyük yazıyla görün ve notlarınızı istediğiniz zaman kaydedin.', 'Büyük yazılar ve düğmeler', 'Her kişi için elle kayıt ekleme', 'Ayarlardan görünümü değiştirme'],
  es: ['Horarios de medicación diarios', 'Citas y perfiles familiares', 'Los registros se quedan en este dispositivo', 'Cuidados a tu ritmo', 'Una vista diaria más sencilla', 'Consulta las tomas del día con texto más grande y anota tus datos cuando quieras.', 'Texto y botones más grandes', 'Registros manuales para cada persona', 'Cambia la vista en los ajustes'],
  de: ['Täglicher Medikamentenplan', 'Termine und Familienprofile', 'Die Einträge bleiben auf diesem Gerät', 'Pflege in deinem Tempo', 'Eine einfachere Tagesansicht', 'Sieh die heutigen Dosen in größerer Schrift und ergänze bei Bedarf Notizen.', 'Größere Schrift und Schaltflächen', 'Einträge pro Person manuell erfassen', 'Ansicht in den Einstellungen ändern'],
  fr: ['Planning quotidien des médicaments', 'Rendez-vous et profils du foyer', 'Les données restent sur cet appareil', 'Prenez soin à votre rythme', 'Une vue quotidienne plus simple', 'Consultez les prises du jour en grands caractères et prenez des notes à votre rythme.', 'Texte et boutons plus grands', 'Saisie manuelle par personne', 'Changez de vue dans les réglages'],
  it: ['Programma giornaliero dei farmaci', 'Appuntamenti e profili familiari', 'I dati restano su questo dispositivo', 'Prenditi cura al tuo ritmo', 'Una vista quotidiana più semplice', 'Consulta le dosi del giorno con caratteri più grandi e aggiungi le tue note quando vuoi.', 'Testo e pulsanti più grandi', 'Inserimento manuale per ogni persona', 'Cambia vista dalle impostazioni'],
  pt: ['Horários diários de medicação', 'Consultas e perfis da família', 'Os registos ficam neste dispositivo', 'Cuidados ao seu ritmo', 'Uma vista diária mais simples', 'Veja as doses de hoje em texto maior e adicione notas quando quiser.', 'Texto e botões maiores', 'Registos manuais para cada pessoa', 'Altere a vista nas definições'],
  ar: ['جدول الأدوية اليومي', 'المواعيد وملفات أفراد الأسرة', 'تبقى السجلات على هذا الجهاز', 'العناية على وتيرتك', 'عرض يومي أبسط', 'اطّلع على جرعات اليوم بخط أكبر وأضف ملاحظاتك حين ترغب.', 'نص وأزرار أكبر', 'إدخال السجلات لكل شخص يدويًا', 'غيّر طريقة العرض في الإعدادات'],
} as const satisfies Record<AppLanguage, readonly string[]>;

export function localIntro(language: AppLanguage) {
  const t = introByLanguage[language];
  return { slide1Points: t.slice(0, 3), slide2Eyebrow: t[3], slide2Title: t[4], slide2Desc: t[5], slide2Points: t.slice(6) };
}

const ORGANIZER_NOTE: Record<AppLanguage, string> = {
  en: 'Famivelle is a record organizer, not a medical service or a substitute for professional medical advice.',
  tr: 'Famivelle bir kayıt düzenleyicisidir. Sağlık hizmeti veya profesyonel tıbbi danışmanlık sunmaz.',
  es: 'Famivelle organiza tus registros. No es un servicio médico ni sustituye el consejo médico profesional.',
  de: 'Famivelle organisiert deine Daten. Die App ist kein medizinischer Dienst und ersetzt keine medizinische Beratung.',
  fr: 'Famivelle organise vos données. Ce n’est pas un service médical et l’application ne remplace pas l’avis d’un professionnel de santé.',
  it: 'Famivelle organizza i tuoi dati. Non è un servizio medico e non sostituisce il parere di un professionista sanitario.',
  pt: 'A Famivelle organiza os seus registos. Não é um serviço médico e não substitui o aconselhamento médico profissional.',
  ar: 'يُنظّم Famivelle سجلاتك، ولا يقدّم خدمة طبية أو يغني عن المشورة الطبية المتخصصة.',
};
export const organizerNote = (language: AppLanguage) => ORGANIZER_NOTE[language];

const PROFILE_SUBTITLE: Record<AppLanguage, string> = {
  en: 'Choose a profile or add a new person on this device.',
  tr: 'Bu cihazda bir profil seçin veya yeni bir kişi ekleyin.',
  es: 'Elige un perfil o añade a una persona en este dispositivo.',
  de: 'Wähle ein Profil oder füge auf diesem Gerät eine Person hinzu.',
  fr: 'Choisissez un profil ou ajoutez une personne sur cet appareil.',
  it: 'Scegli un profilo o aggiungi una persona su questo dispositivo.',
  pt: 'Escolha um perfil ou adicione uma pessoa neste dispositivo.',
  ar: 'اختر ملفًا شخصيًا أو أضف شخصًا جديدًا على هذا الجهاز.',
};
export const localProfileSubtitle = (language: AppLanguage) => PROFILE_SUBTITLE[language];
