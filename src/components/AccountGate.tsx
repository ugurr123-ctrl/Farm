import {billing, verifiedPlan} from '../utils/billing';
import {StorePlans} from './StorePlans';
import {useEffect, useState, type FormEvent} from 'react';
import {Heart, Home, User, Users} from 'lucide-react';
import App from '../App';
import type {AppLanguage, PlanTier} from '../types/famivelle';
import {LANGUAGE_OPTIONS} from '../utils/i18n';
import {getPlanStrings} from '../utils/planI18n';
import {AccountError, createAccountApi, type AccountSession} from '../utils/accountApi';
import {appStorage, eraseAccountStorage, setAccountScope} from '../utils/accountScope';
import {cancelAccountReminders} from '../utils/doseNotifications';
import {getAppleHealthProfile, setAppleHealthEnabled} from '../utils/appleHealth';
import {loadFamivelleState} from '../utils/storage';
import {LanguageSwitcher} from './LanguageSwitcher';

const planKey = 'selected-plan-v1';
const tiers = ['solo', 'family', 'extended'] as const;
const icon = {solo: User, family: Users, extended: Home};
const caps = {solo: 1, family: 5, extended: 10};
const button = 'min-h-12 rounded-2xl bg-[#A8374A] px-4 py-2 font-semibold text-white disabled:opacity-55';
const quiet = 'min-h-11 rounded-xl px-2 py-1 font-semibold text-[#8C3141] underline decoration-[#E8BBC0] underline-offset-4';
const field = 'min-h-12 w-full rounded-xl border border-[#DFC6C4] bg-white px-4 text-base outline-none focus:border-[#A8374A] focus:ring-2 focus:ring-[#A8374A]/20';
const copy = {
  en: ['Sign in','Create account','Email address','Email me a code','Enter code','Verify code','Change email','If eligible, you’ll receive a six-digit code by email. Check spam too.','Couldn’t complete that. Check the code or try again.','Too many attempts. Wait a minute and try again.','Choose your plan','Test plans. No charges or data sharing between devices.','profiles on this device','Continue','Account','Sign out','Delete account','Permanently delete this account and its local records? This cannot be undone.','Cancel','Sign in again with a new code before deleting.','Privacy policy','Try again'],
  tr: ['Giriş yap','Kayıt ol','E-posta adresi','Kod gönder','Kodu gir','Kodu doğrula','E-postayı değiştir','Uygunsa e-postana altı haneli bir kod gelir. Spam klasörünü de kontrol et.','İşlem tamamlanamadı. Kodu kontrol et veya yeniden dene.','Çok fazla deneme yapıldı. Bir dakika sonra tekrar dene.','Paketini seç','Test paketleri. Ücret alınmaz ve veriler cihazlar arasında paylaşılmaz.','profil, bu cihazda','Devam et','Hesap','Çıkış yap','Hesabı sil','Hesabın ve bu cihazdaki kayıtların kalıcı olarak silinsin mi? Bu işlem geri alınamaz.','Vazgeç','Silmek için yeni bir kodla tekrar giriş yap.','Gizlilik politikası','Tekrar dene'],
  de: ['Anmelden','Konto erstellen','E-Mail-Adresse','Code senden','Code eingeben','Code prüfen','E-Mail ändern','Falls möglich, erhältst du einen sechsstelligen Code per E-Mail. Prüfe auch den Spamordner.','Nicht abgeschlossen. Prüfe den Code oder versuche es erneut.','Zu viele Versuche. Warte eine Minute.','Tarif wählen','Testtarife. Keine Kosten, keine Freigabe zwischen Geräten.','Profile auf diesem Gerät','Weiter','Konto','Abmelden','Konto löschen','Konto und lokale Daten endgültig löschen? Das kann nicht rückgängig gemacht werden.','Abbrechen','Melde dich vor dem Löschen mit einem neuen Code an.','Datenschutz','Erneut versuchen'],
  fr: ['Se connecter','Créer un compte','Adresse e-mail','Envoyer un code','Saisir le code','Vérifier le code','Modifier l’e-mail','Si possible, un code à six chiffres arrivera par e-mail. Vérifiez aussi les indésirables.','Action impossible. Vérifiez le code ou réessayez.','Trop de tentatives. Attendez une minute.','Choisir une formule','Formules de test. Aucun frais ni partage entre appareils.','profils sur cet appareil','Continuer','Compte','Se déconnecter','Supprimer le compte','Supprimer définitivement le compte et ses données locales ? Cette action est irréversible.','Annuler','Reconnectez-vous avec un nouveau code avant la suppression.','Confidentialité','Réessayer'],
  es: ['Iniciar sesión','Crear cuenta','Correo electrónico','Enviar código','Introduce el código','Verificar código','Cambiar correo','Si procede, recibirás un código de seis cifras. Revisa también el correo no deseado.','No se pudo completar. Comprueba el código o inténtalo de nuevo.','Demasiados intentos. Espera un minuto.','Elige un plan','Planes de prueba. Sin cargos ni intercambio entre dispositivos.','perfiles en este dispositivo','Continuar','Cuenta','Cerrar sesión','Eliminar cuenta','¿Eliminar la cuenta y los datos locales permanentemente? Esta acción no se puede deshacer.','Cancelar','Vuelve a iniciar sesión con un código nuevo antes de eliminar.','Privacidad','Reintentar'],
  it: ['Accedi','Crea account','Indirizzo email','Invia codice','Inserisci il codice','Verifica codice','Cambia email','Se possibile, riceverai un codice a sei cifre. Controlla anche lo spam.','Operazione non completata. Controlla il codice o riprova.','Troppi tentativi. Attendi un minuto.','Scegli un piano','Piani di prova. Nessun costo o condivisione tra dispositivi.','profili su questo dispositivo','Continua','Account','Disconnetti','Elimina account','Eliminare definitivamente l’account e i dati locali? L’operazione è irreversibile.','Annulla','Accedi con un nuovo codice prima di eliminare.','Privacy','Riprova'],
  pt: ['Iniciar sessão','Criar conta','Endereço de e-mail','Enviar código','Introduzir código','Verificar código','Alterar e-mail','Se possível, receberás um código de seis dígitos. Verifica também o spam.','Não foi possível concluir. Verifica o código ou tenta novamente.','Demasiadas tentativas. Espera um minuto.','Escolhe um plano','Planos de teste. Sem cobranças nem partilha entre dispositivos.','perfis neste dispositivo','Continuar','Conta','Terminar sessão','Eliminar conta','Eliminar permanentemente a conta e os dados locais? Não é possível desfazer.','Cancelar','Inicia sessão com um código novo antes de eliminar.','Privacidade','Tentar novamente'],
  ar: ['تسجيل الدخول','إنشاء حساب','البريد الإلكتروني','إرسال رمز','أدخل الرمز','التحقق من الرمز','تغيير البريد','إذا أمكن، سيصلك رمز من ستة أرقام. تحقق من البريد غير المرغوب.','تعذّر إتمام العملية. تحقّق من الرمز أو حاول مجددًا.','محاولات كثيرة. انتظر دقيقة.','اختر باقتك','باقات تجريبية دون رسوم أو مشاركة بين الأجهزة.','ملفات على هذا الجهاز','متابعة','الحساب','تسجيل الخروج','حذف الحساب','هل تريد حذف الحساب وسجلاته المحلية نهائيًا؟ لا يمكن التراجع.','إلغاء','سجّل الدخول برمز جديد قبل الحذف.','سياسة الخصوصية','حاول مجددًا'],
} as const satisfies Record<AppLanguage, readonly string[]>;

export function AccountGate({api, paidSandbox = false}: {api: ReturnType<typeof createAccountApi>; paidSandbox?: boolean}) {
  const [lang, setLang] = useState<AppLanguage>(() => LANGUAGE_OPTIONS.find(x => x.code === navigator.language.split('-')[0])?.code ?? 'en');
  const [register, setRegister] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState<AccountSession>();
  const [plan, setPlan] = useState<PlanTier>();
  const [storeBusy, setStoreBusy] = useState(false);
  const [planEditing, setPlanEditing] = useState(false);
  const [selected, setSelected] = useState<PlanTier>('solo');
  const [confirm, setConfirm] = useState(false);
  const t = copy[lang];
  const p = getPlanStrings(lang);
  useEffect(() => {
    if (session && plan && !planEditing) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.classList.remove('senior-mode', 'dark');
  }, [lang, session, plan, planEditing]);

  useEffect(() => {
    if (!session || !paidSandbox || planEditing || storeBusy) return;
    let active = true;
    let checking = false;
    async function refresh() {
      if (!session || document.hidden || checking) return;
      checking = true;
      try {
        const result = await billing.status({accountId:session.id});
        if (active) setPlan(verifiedPlan(result));
      } catch { /* A temporary store error is not proof of revocation. */ }
      finally { checking = false; }
    }
    void refresh();
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {active=false; window.clearInterval(timer); document.removeEventListener('visibilitychange',refresh);};
  },[session,paidSandbox,planEditing,storeBusy]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try {
      if (!sent) { await api.sendCode(email, register); setSent(true); }
      else {
        const next = await api.verifyCode(email, code);
        setAccountScope(next.id);
        const saved = appStorage.getItem(planKey) as PlanTier;
        setPlan(!paidSandbox && tiers.includes(saved) ? saved : undefined);
        setSelected(tiers.includes(saved) ? saved : 'solo');
        setSession(next); setCode('');
      }
    } catch (e) { setError(e instanceof AccountError && e.status === 429 ? t[9] : t[8]); }
    finally { setBusy(false); }
  }
  async function leave(deleting = false) {
    if (!session || busy || storeBusy) return;
    setBusy(true); setError('');
    try {
      await cancelAccountReminders(lang);
      if (deleting) {
        try { await api.deleteAccount(session); }
        catch (e) {
          setError(e instanceof AccountError && [401, 403].includes(e.status) ? t[19] : t[8]); return;
        }
        const binding = getAppleHealthProfile();
        if (binding && loadFamivelleState().members.some(member => member.id === binding)) setAppleHealthEnabled(false, binding);
        eraseAccountStorage(session.id);
      } else {
        // User can log out while offline; this client keeps no refresh token.
        void api.logout(session).catch(() => {});
      }
      setSession(undefined); setPlan(undefined); setConfirm(false); setPlanEditing(false);
      setAccountScope(null); setRegister(false); setSent(false); setCode(''); setEmail('');
    } catch { setError(t[8]); }
    finally { setBusy(false); }
  }

  const account = <details className="mb-3 rounded-2xl border border-[#EAD0CA] bg-white px-4 py-2 text-[#302629]">
    <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t[14]}</summary>
    {confirm ? <div className="grid gap-2 pb-2">
      <p>{t[17]}</p>
      <button type="button" className={button} disabled={busy || storeBusy} onClick={() => void leave(true)}>{t[16]}</button>
      <button type="button" className={quiet} disabled={busy} onClick={() => {setConfirm(false); setError('');}}>{t[18]}</button>
    </div> : <div className="flex flex-wrap gap-2 pb-2">
      {plan && !planEditing && <button type="button" className={quiet} disabled={busy} onClick={() => {setSelected(plan);setError('');setPlanEditing(true);window.scrollTo({top:0});}}>{p.managePlanBtn}</button>}
      <button type="button" className={quiet} disabled={busy || storeBusy} onClick={() => void leave()}>{t[15]}</button>
      <button type="button" className={quiet} disabled={busy || storeBusy} onClick={() => setConfirm(true)}>{t[16]}</button>
    </div>}
    {error && <p role="alert" className="pb-3 text-sm text-[#93293A]">{error}</p>}
  </details>;

  if (session && plan && !planEditing) return <App key={session.id} accountPlan={plan} accountLanguage={lang} accountControls={account} />;
  return <div className="min-h-dvh bg-[#FFF7F2] text-[#302629]">
    <main className="fv-safe-content fv-safe-content--compact mx-auto max-w-md">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-2xl font-semibold text-[#8C3141]"><Heart size={26} aria-hidden />Famivelle</div>
        <LanguageSwitcher language={lang} onChangeLanguage={setLang} />
      </header>
      {session ? <>
        {account}
        <h1 className="mb-2 font-display text-3xl font-semibold">{t[10]}</h1>
        {paidSandbox ? <>
          <StorePlans accountId={session.id} lang={lang} onBusy={setStoreBusy} onPaid={tier=>{setPlan(tier);setPlanEditing(false);}} />
          {planEditing && <button type="button" className={quiet} disabled={storeBusy} onClick={()=>setPlanEditing(false)}>{t[18]}</button>}
        </> : <>
        <p className="mb-4 text-sm text-[#68555A]">{t[11]}</p>
        <form className="grid gap-3" onSubmit={e => {
          e.preventDefault();
          if (loadFamivelleState().members.length > caps[selected]) {
            setError(p.downgradeWarning(loadFamivelleState().members.length, caps[selected])); return;
          }
          appStorage.setItem(planKey, selected); setError(''); setPlan(selected); setPlanEditing(false);
        }}>
          <fieldset className="grid gap-3" aria-label={t[10]}>
            {tiers.map(tier => {
              const Icon = icon[tier];
              return <label key={tier} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border bg-white px-4 py-3 ${selected === tier ? 'border-[#A8374A]' : 'border-[#EAD0CA]'}`}>
                <input type="radio" name="plan" checked={selected === tier} onChange={() => setSelected(tier)} className="h-5 w-5 accent-[#A8374A]" />
                <Icon size={22} aria-hidden />
                <span><strong className="block">{p.plans[tier].name}</strong><span className="text-sm text-[#68555A]">{caps[tier]} {t[12]}</span></span>
              </label>;
            })}
          </fieldset>
          <button className={button} disabled={busy}>{t[13]}</button>
          {planEditing && <button type="button" className={quiet} onClick={() => {setError('');setPlanEditing(false);}}>{t[18]}</button>}
        </form>
        </>}
      </> : <>
        <h1 className="mb-4 font-display text-3xl font-semibold">{sent ? t[4] : register ? t[1] : t[0]}</h1>
        <form className="grid gap-3" onSubmit={submit}>
          {sent ? <>
            <p className="break-words text-sm text-[#68555A]">{t[7]} <b dir="ltr">{email}</b></p>
            <label className="grid gap-1 font-semibold">{t[4]}<input className={field} required pattern="[0-9]{6}" dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} /></label>
          </> : <label className="grid gap-1 font-semibold">{t[2]}<input className={field} required type="email" dir="ltr" autoComplete="email" autoCapitalize="none" value={email} onChange={e => setEmail(e.target.value)} /></label>}
          {error && <p role="alert" className="text-sm text-[#93293A]">{error}</p>}
          <button className={button} disabled={busy}>{sent ? t[5] : t[3]}</button>
          <button type="button" className={quiet} disabled={busy} onClick={() => {setError(''); if (sent) {setSent(false); setCode('');} else setRegister(!register);}}>{sent ? t[6] : register ? t[0] : t[1]}</button>
        </form>
      </>}

    </main>
  </div>;
}
