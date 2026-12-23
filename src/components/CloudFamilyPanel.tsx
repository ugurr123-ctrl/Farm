import { useEffect, useRef, useState } from 'react';
import { discoverNativeFamivelleCloud, createNativeFamivelleCloud } from '../utils/nativeFamivelleCloud';
import type { MedicationPlan, DoseLog, PlanDetails, DoseStatus } from '../utils/famivelleApi';
import { getLocalDateIso } from '../utils/medicationHelpers';
type Cloud=ReturnType<typeof createNativeFamivelleCloud>;
type Family={id:string;title:string};
type Member={user_id:string;nickname:string;role:'organizer'|'member'};
type Share={viewer_id:string;kind:'medication_plan'|'dose_log'};
const emptyPlan:PlanDetails={name:'',medication_label:'',schedule_type:'daily',times:['09:00'],weekdays:[]};
const field='w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-900';
const btn='rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40';
const secondary='rounded-lg border border-teal-700 px-3 py-2 text-sm font-semibold text-teal-800 disabled:opacity-40';
export function CloudFamilyPanel({language}:{language:string}){
  const tr=language==='tr', t=(a:string,b:string)=>tr?a:b;
  const [cloud,setCloud]=useState<Cloud|null>(null);
  const [ready,setReady]=useState(false), [open,setOpen]=useState(false);
  const [user,setUser]=useState(''),[email,setEmail]=useState(''),[otp,setOtp]=useState(''),[sent,setSent]=useState(false);
  const [createUser,setCreateUser]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const [families,setFamilies]=useState<Family[]>([]),[family,setFamily]=useState('');
  const [members,setMembers]=useState<Member[]>([]),[shares,setShares]=useState<Share[]>([]);
  const [plans,setPlans]=useState<MedicationPlan[]>([]),[logs,setLogs]=useState<DoseLog[]>([]);
  const [shared,setShared]=useState<{owner:string;plans:MedicationPlan[];logs:DoseLog[]}|null>(null);
  const [action,setAction]=useState<'create'|'join'|null>(null);
  const [title,setTitle]=useState(''),[nick,setNick]=useState(''),[join,setJoin]=useState(''),[invite,setInvite]=useState('');
  const [plan,setPlan]=useState<PlanDetails>(emptyPlan),[planEdit,setPlanEdit]=useState('');
  const [dosePlan,setDosePlan]=useState(''),[doseDate,setDoseDate]=useState(getLocalDateIso()),
    [doseTime,setDoseTime]=useState('09:00'),[doseStatus,setDoseStatus]=useState<DoseStatus>('taken'),[doseEdit,setDoseEdit]=useState('');
  const mounted=useRef(true), lock=useRef(false);
  const clearGroup=()=>{setShared(null);setMembers([]);setShares([]);setPlans([]);setLogs([]);setInvite('');setPlan(emptyPlan);setPlanEdit('');setDosePlan('');setDoseEdit('');};
  const clear=()=>{clearGroup();setUser('');setFamilies([]);setFamily('');setEmail('');setOtp('');setSent(false);setTitle('');setNick('');setJoin('');setAction(null);};
  useEffect(()=>{mounted.current=true;void (async()=>{try{const c=await discoverNativeFamivelleCloud();if(mounted.current)setCloud(c);}catch{}finally{if(mounted.current)setReady(true);}})();return()=>{mounted.current=false;};},[]);
  async function run(fn:()=>Promise<void>){
    if(lock.current||!cloud)return;
    lock.current=true;setBusy(true);setNotice('');setShared(null);
    try{await fn();}catch{clearGroup();setNotice(t('İşlem doğrulanamadı. Bağlantıyı kontrol edin ve yenileyin.','Could not verify this operation. Check your connection and refresh.'));}
    finally{lock.current=false;if(mounted.current)setBusy(false);}
  }
  async function loadGroup(c:Cloud,id:string){
    clearGroup();setFamily(id);
    if(!id)return;
    const [m,s,p,d]=await Promise.all([c.api.listMembers(id),c.api.listOwnShares(id),c.api.listMedicationPlans(id),c.api.listDoseLogs(id)]);
    setMembers(m);setShares(s);setPlans(p);setLogs(d);
  }
  async function reload(c:Cloud,preferred=''){
    const identity=await c.identity();
    if(!identity.authenticated||!identity.userId){clear();return;}
    setUser(identity.userId);
    const groups=await c.api.listFamilies();setFamilies(groups);
    await loadGroup(c,groups.find(g=>g.id===preferred)?.id||groups[0]?.id||'');
  }
  useEffect(()=>{const hide=()=>{if(document.hidden)setShared(null);};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[]);
  useEffect(()=>{if(!shared)return;const timer=setTimeout(()=>setShared(null),30000);return()=>clearTimeout(timer);},[shared]);
  if(!ready||!cloud)return null;
  const c=cloud;
  return <section className="mb-4 space-y-3 rounded-2xl border border-teal-200 bg-white p-4 text-slate-900 shadow-sm" aria-label={t('Güvenli aile hesabı','Secure family account')}>
    <button className="flex w-full items-center justify-between text-left font-semibold" disabled={busy} onClick={()=>{if(open){setOpen(false);clear();}else{setOpen(true);void run(()=>reload(c));}}}>
      <span>{t('Güvenli aile hesabı','Secure family account')}</span><span>{open?'−':'+'}</span>
    </button>
    {!open?null:<>
      <p className="text-xs text-slate-600">{t('Bu bölüm sunucudaki aile ve ilaç kayıtları içindir. Cihazdaki sağlık ölçümleri ve yerel kayıtlar otomatik olarak yüklenmez.','This area manages cloud family and medication records. Device health measurements and local records are never automatically uploaded.')}</p>
      {notice&&<p role="status" className="rounded-lg bg-amber-50 p-2 text-sm">{notice}</p>}
      <fieldset disabled={busy} className="space-y-3">
      {!user?<div className="space-y-2">
        <label className="block text-sm">{t('E-posta','Email')}<input className={field} type="email" autoComplete="email" value={email} disabled={sent} onChange={e=>setEmail(e.target.value)} /></label>
        {!sent?<><label className="flex gap-2 text-sm"><input type="checkbox" checked={createUser} onChange={e=>setCreateUser(e.target.checked)}/>{t('Yeni hesap oluştur','Create an account')}</label>
        <button className={btn} disabled={!email.trim()} onClick={()=>void run(async()=>{const r=await c.requestEmailOtp(email.trim(),createUser);if(!r.requested)throw Error();setSent(true);setNotice(t('E-postanızı kontrol edin.','Check your email.'));})}>{t('Doğrulama kodu gönder','Send verification code')}</button></>:<>
        <label className="block text-sm">{t('E-posta doğrulama kodu','Email verification code')}<input className={field} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><button className={btn} disabled={!otp.trim()} onClick={()=>void run(async()=>{await c.verifyEmailOtp(email.trim(),otp.trim());setOtp('');setEmail('');setSent(false);await reload(c);})}>{t('Doğrula ve giriş yap','Verify and sign in')}</button><button className={secondary} onClick={()=>{setSent(false);setOtp('');}}>{t('E-postayı değiştir','Change email')}</button></div></>}
        <button className={secondary} onClick={()=>void run(async()=>{const r=await c.logout();if(!r.signedOut)throw Error();clear();setNotice(r.serverRevoked?t('Oturum kapatıldı.','Signed out.'):t('Bu cihazın oturumu kapatıldı; sunucu iptali doğrulanamadı.','Signed out on this device; server revocation could not be verified.'));})}>{t('Kayıtlı oturumu kapat','Clear saved session')}</button>
      </div>:<>
        <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>void run(()=>reload(c,family))}>{t('Yenile','Refresh')}</button><button className={secondary} onClick={()=>void run(async()=>{const r=await c.logout();if(!r.signedOut)throw Error();clear();setNotice(r.serverRevoked?t('Oturum kapatıldı.','Signed out.'):t('Bu cihaz kapatıldı; sunucu iptali doğrulanamadı.','Signed out locally; server revocation was not verified.'));})}>{t('Çıkış yap','Sign out')}</button></div>
        <label className="block text-sm">{t('Ailem','My family')}<select className={field} value={family} onChange={e=>void run(()=>loadGroup(c,e.target.value))}><option value="">{t('Aile seçin','Select family')}</option>{families.map(f=><option key={f.id} value={f.id}>{f.title}</option>)}</select></label>
        <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>setAction(action==='create'?null:'create')}>{t('Aile oluştur','Create family')}</button><button className={secondary} onClick={()=>setAction(action==='join'?null:'join')}>{t('Kodla katıl','Join with code')}</button></div>{action&&<div className="space-y-2 rounded-lg border p-2">
        <label className="block text-sm">{t('Görünen adınız','Your nickname')}<input className={field} maxLength={60} value={nick} onChange={e=>setNick(e.target.value)}/></label>
        {action==='create'?<><label className="block text-sm">{t('Yeni aile adı','New family name')}<input className={field} maxLength={80} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <button className={btn} disabled={!nick.trim()||!title.trim()} onClick={()=>void run(async()=>{const id=await c.api.createFamily(title.trim(),nick.trim());setTitle('');setAction(null);await reload(c,id);})}>{t('Aile oluştur','Create family')}</button></>:<>
        <label className="block text-sm">{t('Davet kodu','Invitation code')}<input className={field} value={join} maxLength={512} onChange={e=>setJoin(e.target.value)}/></label>
        <button className={btn} disabled={!nick.trim()||!join.trim()} onClick={()=>void run(async()=>{const id=await c.api.acceptInvite(join.trim(),nick.trim());setJoin('');setAction(null);await reload(c,id);})}>{t('Daveti kabul et','Accept invitation')}</button></>}</div>}
        {family&&<>
          <div className="space-y-2 rounded-lg border p-2"><h3 className="font-semibold">{t('Aile üyeleri ve izinler','Members and permissions')}</h3>
          {members.map(m=>{const enabled=shares.some(s=>s.viewer_id===m.user_id&&s.kind==='medication_plan')&&shares.some(s=>s.viewer_id===m.user_id&&s.kind==='dose_log');const any=shares.some(s=>s.viewer_id===m.user_id);return <div key={m.user_id} className="space-y-1 rounded border p-2"><div className="text-sm font-semibold">{m.nickname} {m.user_id===user?t('(Siz)','(You)'):''}</div>{m.user_id!==user&&<><p className="text-xs">{enabled?t('İlaç planı ve doz kaydı paylaşılıyor.','Medication plans and dose logs are shared.'):any?t('Kısmi paylaşım.','Partial sharing.'):t('Paylaşım kapalı.','Sharing off.')}</p><button className={secondary} onClick={()=>void run(async()=>{if(!any&&!window.confirm(t('Bu kişiye sunucudaki ilaç planlarınızı ve doz kayıtlarınızı okuma izni vermek istiyor musunuz? Sağlık ölçümleri paylaşılmaz.','Allow this person to read your cloud medication plans and dose logs? Health measurements remain private.')))return;await c.api.setAllSharing(family,m.user_id,!any);setShares(await c.api.listOwnShares(family));})}>{any?t('Paylaşımı durdur','Revoke sharing'):t('İlaç ve doz paylaşımına izin ver','Allow medication and dose sharing')}</button><button className={secondary} onClick={()=>void run(async()=>{setShared(null);const r=await c.api.listSharedMedication(family,m.user_id);setShared({owner:m.user_id,...r});})}>{t('Paylaşılan kayıtları görüntüle','View shared records')}</button></>}</div>})}
          {shared&&<div className="space-y-1 rounded border bg-slate-50 p-2 text-sm"><div className="flex justify-between gap-2"><strong>{members.find(m=>m.user_id===shared.owner)?.nickname}</strong><button className={secondary} onClick={()=>setShared(null)}>{t('Kapat','Close')}</button></div><p className="text-xs">{t('Yalnızca bu sorguda izin verilen kayıtlar.','Only records authorized when this request was made.')}</p>{shared.plans.length===0&&shared.logs.length===0?<p>{t('Paylaşılan erişilebilir kayıt yok.','No accessible shared records.')}</p>:<>{shared.plans.map(p=><p key={p.id}>{p.name} · {p.medication_label} · {p.times.join(', ')}</p>)}{shared.logs.map(l=><p key={l.id}>{shared.plans.find(p=>p.id===l.plan_id)?.name||t('İlaç','Medication')} · {l.local_day} {l.scheduled_at} · {l.status==='taken'?t('Alındı','Taken'):t('Atlandı','Skipped')}</p>)}</>}</div>}
          {members.some(m=>m.user_id===user&&m.role==='organizer')&&<button className={btn} onClick={()=>void run(async()=>{setInvite(await c.api.createInvite(family));})}>{t('Davet et','Invite')}</button>}
          {invite&&<div className="space-y-1"><p className="text-xs">{t('48 saat geçerli, tek kullanımlık. Yalnızca davet edeceğiniz kişiye iletin.','Valid for 48 hours, single use. Share only with the intended person.')}</p><input readOnly className={field} value={invite} onFocus={e=>e.currentTarget.select()}/><button className={secondary} onClick={()=>void run(async()=>{await navigator.clipboard.writeText(invite);setNotice(t('Kod kopyalandı.','Code copied.'));})}>{t('Kodu kopyala','Copy code')}</button></div>}
          <button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t('Aileden ayrılmanız sunucudaki aileye bağlı kayıtlarınızı silebilir. Devam edilsin mi?','Leaving may delete your records associated with this family. Continue?')))return;if(!await c.api.leaveFamily(family))throw Error();await reload(c);})}>{t('Aileden ayrıl','Leave family')}</button></div>
          <details className="space-y-2 rounded-lg border p-2"><summary className="font-semibold">{t('İlaç planlarım','My medication plans')}</summary>
          <p className="text-xs">{t('Yalnızca buradan açıkça eklediğiniz kayıtlar sunucuya gönderilir.','Only records you explicitly add here are sent to the server.')}</p>
          {plans.map(p=><div className="rounded border p-2 text-sm" key={p.id}><strong>{p.name}</strong> {p.medication_label}<div>{p.times.join(', ')}</div><div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>{setPlanEdit(p.id);setPlan({name:p.name,medication_label:p.medication_label,schedule_type:p.schedule_type,times:p.times,weekdays:p.weekdays});}}>{t('Düzenle','Edit')}</button><button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t('Bu ilaç planı ve bağlı doz kayıtları silinebilir. Devam?','Delete this plan and potentially its dose records?')))return;await c.api.deleteMedicationPlan(family,p.id);await loadGroup(c,family);})}>{t('Sil','Delete')}</button></div></div>)}
          <input className={field} aria-label={t('İlaç planı adı','Plan name')} placeholder={t('İlaç planı adı','Plan name')} maxLength={120} value={plan.name} onChange={e=>setPlan({...plan,name:e.target.value})}/>
          <input className={field} aria-label={t('İlaç etiketi','Medication label')} placeholder={t('İlaç etiketi (isteğe bağlı)','Medication label (optional)')} maxLength={120} value={plan.medication_label} onChange={e=>setPlan({...plan,medication_label:e.target.value})}/>
          <select className={field} aria-label={t('Program','Schedule')} value={plan.schedule_type} onChange={e=>{const k=e.target.value as PlanDetails['schedule_type'];setPlan({...plan,schedule_type:k,times:k==='as_needed'?[]:['09:00'],weekdays:[]});}}><option value="daily">{t('Her gün','Daily')}</option><option value="custom_days">{t('Seçili günler','Selected days')}</option><option value="as_needed">{t('Gerektiğinde','As needed')}</option></select>
          {plan.schedule_type!=='as_needed'&&<label className="text-sm">{t('Saatler (virgülle ayırın)','Times (comma separated)')}<input className={field} value={plan.times.join(',')} onChange={e=>setPlan({...plan,times:e.target.value.split(',')})}/></label>}
          {plan.schedule_type==='custom_days'&&<div className="flex flex-wrap gap-2">{(tr?['Paz','Pzt','Sal','Çar','Per','Cum','Cmt']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']).map((d,i)=><label key={d} className="text-xs"><input type="checkbox" checked={plan.weekdays.includes(i)} onChange={e=>setPlan({...plan,weekdays:e.target.checked?[...plan.weekdays,i]:plan.weekdays.filter(n=>n!==i)})}/>{d}</label>)}</div>}
          <div className="flex gap-2"><button className={btn} disabled={!plan.name.trim()} onClick={()=>void run(async()=>{const input={...plan,name:plan.name.trim(),times:plan.times.map(x=>x.trim())};if(planEdit)await c.api.updateMedicationPlan(family,planEdit,input);else await c.api.createMedicationPlan(family,input);await loadGroup(c,family);})}>{planEdit?t('Planı güncelle','Update plan'):t('Planı ekle','Add plan')}</button>{planEdit&&<button className={secondary} onClick={()=>{setPlanEdit('');setPlan(emptyPlan);}}>{t('Vazgeç','Cancel')}</button>}</div></details>
          <details className="space-y-2 rounded-lg border p-2"><summary className="font-semibold">{t('Doz kayıtlarım','My dose logs')}</summary>
          {logs.map(l=><div className="rounded border p-2 text-sm" key={l.id}>{plans.find(p=>p.id===l.plan_id)?.name||t('İlaç','Medication')} · {l.local_day} {l.scheduled_at} · {l.status==='taken'?t('Alındı','Taken'):t('Atlandı','Skipped')}<div className="flex gap-2"><button className={secondary} onClick={()=>{setDoseEdit(l.id);setDosePlan(l.plan_id);setDoseDate(l.local_day);setDoseTime(l.scheduled_at.slice(0,5));setDoseStatus(l.status);}}>{t('Düzenle','Edit')}</button><button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t('Doz kaydı silinsin mi?','Delete dose log?')))return;await c.api.deleteDoseLog(family,l.id);await loadGroup(c,family);})}>{t('Sil','Delete')}</button></div></div>)}
          <select aria-label={t('İlaç','Medication')} className={field} value={dosePlan} onChange={e=>setDosePlan(e.target.value)}><option value="">{t('İlaç seçin','Choose medication')}</option>{plans.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <input aria-label={t('Tarih','Date')} className={field} type="date" value={doseDate} onChange={e=>setDoseDate(e.target.value)}/><input aria-label={t('Saat','Time')} className={field} type="time" value={doseTime} onChange={e=>setDoseTime(e.target.value)}/>
          <select aria-label={t('Durum','Status')} className={field} value={doseStatus} onChange={e=>setDoseStatus(e.target.value as DoseStatus)}><option value="taken">{t('Alındı','Taken')}</option><option value="skipped">{t('Atlandı','Skipped')}</option></select>
          <div className="flex gap-2"><button className={btn} disabled={!dosePlan||!doseDate||!doseTime} onClick={()=>void run(async()=>{const input={plan_id:dosePlan,local_day:doseDate,scheduled_at:doseTime,status:doseStatus};if(doseEdit)await c.api.updateDoseLog(family,doseEdit,input);else await c.api.createDoseLog(family,input);await loadGroup(c,family);})}>{doseEdit?t('Dozu güncelle','Update dose'):t('Doz kaydı ekle','Add dose log')}</button>{doseEdit&&<button className={secondary} onClick={()=>{setDoseEdit('');setDosePlan('');}}>{t('Vazgeç','Cancel')}</button>}</div></details>
        </>}
      </>}
      </fieldset>
    </>}
  </section>;
}
