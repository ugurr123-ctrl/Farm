/** Used only by the isolated screenshot capture entry, never by production main.tsx. */
import type { AppLanguage, PersistedFamivelleState } from '../src/types/famivelle';
import { getDefaultFamivelleState, getSampleFamivelleState } from '../src/utils/storage';
import { sanitizePublicState } from '../src/utils/publicRelease';
import { getLocalDateIso, addLocalDaysIso } from '../src/utils/localDate';

export const screenshotLanguages = ['en','tr','es','de','fr','it','pt','ar'] as const;
export const screenshotScreens = ['onboarding','today','calendar','settings'] as const;
export type ScreenshotScreen = typeof screenshotScreens[number];
const localeLabels:Record<AppLanguage,readonly string[]> = {
  en:['Care organizer','Grandmother','Example medication A','Example medication B','Routine appointment','Health center','Check-up','Example unit'],
  tr:['Bakım düzenleyicisi','Büyükanne','Örnek ilaç A','Örnek ilaç B','Kontrol randevusu','Sağlık merkezi','Kontrol','Örnek birim'],
  es:['Organizadora del cuidado','Abuela','Medicamento de ejemplo A','Medicamento de ejemplo B','Cita de control','Centro de salud','Revisión','Unidad de ejemplo'],
  de:['Pflegeorganisation','Großmutter','Beispielmedikament A','Beispielmedikament B','Kontrolltermin','Gesundheitszentrum','Kontrolle','Beispieleinheit'],
  fr:['Organisation des soins','Grand-mère','Médicament exemple A','Médicament exemple B','Rendez-vous de suivi','Centre de santé','Suivi','Unité exemple'],
  it:['Organizzatrice delle cure','Nonna','Farmaco di esempio A','Farmaco di esempio B','Visita di controllo','Centro sanitario','Controllo','Unità di esempio'],
  pt:['Organizadora de cuidados','Avó','Medicamento de exemplo A','Medicamento de exemplo B','Consulta de rotina','Centro de saúde','Avaliação','Unidade de exemplo'],
  ar:['منظمة الرعاية','الجدة','دواء تجريبي أ','دواء تجريبي ب','موعد متابعة','مركز صحي','متابعة','وحدة تجريبية'],
};
export function makeScreenshotState(language:AppLanguage,screen:ScreenshotScreen,today=getLocalDateIso()):PersistedFamivelleState {
  if(!screenshotLanguages.includes(language)||!screenshotScreens.includes(screen))throw Error('Invalid screenshot case');
  if(screen==='onboarding')return sanitizePublicState(getDefaultFamivelleState({language,onboardingCompleted:false}));
  const l=localeLabels[language];
  const base=getSampleFamivelleState({language,caregiverName:'',darkMode:false,seniorMode:false});
  const members=base.members.filter(m=>['claire','eleanor'].includes(m.id)).map(m=>({
    ...m,relationship:m.id==='claire'?l[0]:l[1],bloodType:'',allergies:[],primaryDoctor:'',pharmacy:'',emergencyPhone:'',careNote:'',sharesVitals:false,
  }));
  const medications=base.medications.filter(m=>['med-1','med-2'].includes(m.id)).map((m,i)=>({
    ...m,name:l[i+2],dosage:'—',instructions:'',prescribedBy:'',form:'Tablet' as const,unitLabel:l[7],
    times:i===0?['08:00','18:00']:['09:00','19:00'],remainingUnits:24,totalUnits:30,lowStockThreshold:5,refillDate:addLocalDaysIso(today,14),
  }));
  const med=medications[0];
  const appointments=[0,3,10].map((offset,i)=>({
    id:'screenshot-appointment-'+i, memberId:i%2===0?'claire':'eleanor',title:l[4],doctor:'',specialty:l[6],
    date:addLocalDaysIso(today,offset),time:'10:30',location:l[5],notes:'',prepChecklist:[],
  }));
  return sanitizePublicState({
    ...base,members,medications,appointments,medicationHistory:[{
      id:'screenshot-dose',medId:med.id,medicationName:med.name,dosage:med.dosage,memberId:med.memberId,date:today,
      scheduledTime:'08:00',status:'taken',recordedAtLabel:'08:01',recordedAtIso:today+'T08:01:00Z',stockDeducted:0,
    }],
    wellnessCheckIns:[],careTasks:[],reminders:[],familyActivity:[],vitalRecords:[],symptoms:[],allergies:[],vaccinations:[],healthHistory:[],medicalDocuments:[],careNotes:[],
    familyCircle:{...base.familyCircle,householdName:'Famivelle',inviteCode:'',invites:[]},
  });
}
