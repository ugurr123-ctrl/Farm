import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import type { AppLanguage } from '../types/famivelle';
import { cloudFamilyString, type CloudFamilyKey } from '../utils/cloudFamilyI18n';
import { LANGUAGE_OPTIONS } from '../utils/i18n';
import { discoverNativeFamivelleCloud, createNativeFamivelleCloud } from '../utils/nativeFamivelleCloud';
import type { MedicationPlan, DoseLog, PlanDetails, DoseStatus } from '../utils/famivelleApi';
import { getLocalDateIso } from '../utils/medicationHelpers';
type Cloud=ReturnType<typeof createNativeFamivelleCloud>;
type Family={id:string;title:string};
type Member={user_id:string;nickname:string;role:'organizer'|'member'};
type Share={viewer_id:string;kind:'medication_plan'|'dose_log'};
const emptyPlan:PlanDetails={name:'',medication_label:'',schedule_type:'daily',times:['09:00'],weekdays:[]};
const field='min-h-[44px] w-full rounded-xl border border-[var(--fv-border)] bg-[var(--fv-surface-subtle)] px-3 py-2.5 text-sm text-[var(--fv-ink)] focus-visible:outline-2 focus-visible:outline-[var(--fv-accent)]';
const btn='min-h-[44px] rounded-xl bg-[#B83D4C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fv-accent)]';
const secondary='min-h-[44px] rounded-xl border border-[var(--fv-border)] bg-[var(--fv-surface-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--fv-accent-ink)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fv-accent)]';
export function CloudFamilyPanel({language}:{language:AppLanguage}){
  const t=(key:CloudFamilyKey)=>cloudFamilyString(language,key);
  const weekdays=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(LANGUAGE_OPTIONS.find(l=>l.code===language)?.locale??'en-US',{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2023,0,1+i))));
  const [cloud,setCloud]=useState<Cloud|null>(null);
  const [ready,setReady]=useState(false), [open,setOpen]=useState(false);
  const [user,setUser]=useState(''),[email,setEmail]=useState(''),[otp,setOtp]=useState(''),[sent,setSent]=useState(false);
  const [createUser,setCreateUser]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const [families,setFamilies]=useState<Family[]>([]),[family,setFamily]=useState('');
  const [members,setMembers]=useState<Member[]>([]),[shares,setShares]=useState<Share[]>([]);
  const [plans,setPlans]=useState<MedicationPlan[]>([]),[logs,setLogs]=useState<DoseLog[]>([]);
  const [shared,setShared]=useState<{owner:string;plans:MedicationPlan[];logs:DoseLog[]}|null>(null);
  const [deleteConfirmed,setDeleteConfirmed]=useState(false);
  const [action,setAction]=useState<'create'|'join'|null>(null);
  const [title,setTitle]=useState(''),[nick,setNick]=useState(''),[join,setJoin]=useState(''),[invite,setInvite]=useState('');
  const [plan,setPlan]=useState<PlanDetails>(emptyPlan),[planEdit,setPlanEdit]=useState('');
  const [dosePlan,setDosePlan]=useState(''),[doseDate,setDoseDate]=useState(getLocalDateIso()),
    [doseTime,setDoseTime]=useState('09:00'),[doseStatus,setDoseStatus]=useState<DoseStatus>('taken'),[doseEdit,setDoseEdit]=useState('');
  const mounted=useRef(true), lock=useRef(false);
  const clearGroup=()=>{setShared(null);setMembers([]);setShares([]);setPlans([]);setLogs([]);setInvite('');setPlan(emptyPlan);setPlanEdit('');setDosePlan('');setDoseEdit('');};
  const clear=()=>{clearGroup();setUser('');setFamilies([]);setFamily('');setEmail('');setOtp('');setSent(false);setTitle('');setNick('');setJoin('');setAction(null);setDeleteConfirmed(false);};
  useEffect(()=>{mounted.current=true;void (async()=>{try{const c=await discoverNativeFamivelleCloud();if(mounted.current)setCloud(c);}catch{}finally{if(mounted.current)setReady(true);}})();return()=>{mounted.current=false;};},[]);
  async function run(fn:()=>Promise<void>){
    if(lock.current||!cloud)return;
    lock.current=true;setBusy(true);setNotice('');setShared(null);
    try{await fn();}catch{clearGroup();setNotice(t("Could not verify this operation. Check your connection and refresh."));}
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
  return <section className="mb-4 space-y-4 rounded-[28px] border border-[var(--fv-border)] bg-[var(--fv-surface)] p-4 text-[var(--fv-ink)] shadow-[0_6px_28px_rgba(48,38,41,0.04)]" aria-label={t("Secure family account")}>
    <button className="flex min-h-[48px] w-full items-center gap-3 text-start font-semibold focus-visible:outline-2 focus-visible:outline-[var(--fv-accent)]" aria-expanded={open} disabled={busy} onClick={()=>{if(open){setOpen(false);clear();}else{setOpen(true);void run(()=>reload(c));}}}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--fv-surface-soft)] text-[var(--fv-accent-ink)]"><ShieldCheck aria-hidden size={22}/></span><span className="flex-1 font-display text-lg">{t("Secure family account")}</span>{open?<ChevronUp aria-hidden size={18}/>:<ChevronDown aria-hidden size={18}/>}
    </button>
    {!open?null:<>
      <p className="text-sm leading-relaxed text-[var(--fv-ink-muted)]">{t("This area manages cloud family and medication records. Device health measurements and local records are never automatically uploaded.")}</p>
      {notice&&<p role="status" className="rounded-lg bg-[var(--fv-surface-soft)] p-2 text-sm">{notice}</p>}
      <fieldset disabled={busy} aria-busy={busy} className="min-w-0 space-y-4">
      {!user?<div className="space-y-2">
        <label className="block space-y-1 text-sm font-medium">{t("Email")}<input className={field} type="email" autoComplete="email" value={email} disabled={sent} onChange={e=>setEmail(e.target.value)} /></label>
        {!sent?<><label className="flex min-h-[44px] items-center gap-3 text-sm"><input className="h-5 w-5 accent-[var(--fv-accent)]" type="checkbox" checked={createUser} onChange={e=>setCreateUser(e.target.checked)}/>{t("Create an account")}</label>
        <button className={btn} disabled={!email.trim()} onClick={()=>void run(async()=>{const r=await c.requestEmailOtp(email.trim(),createUser);if(!r.requested)throw Error();setSent(true);setNotice(t("Check your email."));})}>{t("Send verification code")}</button></>:<>
        <label className="block space-y-1 text-sm font-medium">{t("Email verification code")}<input className={field} inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value)} /></label>
        <div className="flex flex-wrap gap-2"><button className={btn} disabled={!otp.trim()} onClick={()=>void run(async()=>{await c.verifyEmailOtp(email.trim(),otp.trim());setOtp('');setEmail('');setSent(false);await reload(c);})}>{t("Verify and sign in")}</button><button className={secondary} onClick={()=>{setSent(false);setOtp('');}}>{t("Change email")}</button></div></>}
        <button className={secondary} onClick={()=>void run(async()=>{const r=await c.logout();if(!r.signedOut)throw Error();clear();setNotice(r.serverRevoked?t("Signed out."):t("Signed out on this device; server revocation could not be verified."));})}>{t("Clear saved session")}</button>
      </div>:<>
        <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>void run(()=>reload(c,family))}>{t("Refresh")}</button><button className={secondary} onClick={()=>void run(async()=>{const r=await c.logout();if(!r.signedOut)throw Error();clear();setNotice(r.serverRevoked?t("Signed out."):t("Signed out locally; server revocation was not verified."));})}>{t("Sign out")}</button></div>
        <label className="block space-y-1 text-sm font-medium">{t("My family")}<select className={field} value={family} onChange={e=>void run(()=>loadGroup(c,e.target.value))}><option value="">{t("Select family")}</option>{families.map(f=><option key={f.id} value={f.id}>{f.title}</option>)}</select></label>
        <div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>setAction(action==='create'?null:'create')}>{t("Create family")}</button><button className={secondary} onClick={()=>setAction(action==='join'?null:'join')}>{t("Join with code")}</button></div>{action&&<div className="space-y-2 rounded-2xl border border-[var(--fv-border)] p-3">
        <label className="block space-y-1 text-sm font-medium">{t("Your nickname")}<input className={field} maxLength={60} value={nick} onChange={e=>setNick(e.target.value)}/></label>
        {action==='create'?<><label className="block space-y-1 text-sm font-medium">{t("New family name")}<input className={field} maxLength={80} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <button className={btn} disabled={!nick.trim()||!title.trim()} onClick={()=>void run(async()=>{const id=await c.api.createFamily(title.trim(),nick.trim());setTitle('');setAction(null);await reload(c,id);})}>{t("Create family")}</button></>:<>
        <label className="block space-y-1 text-sm font-medium">{t("Invitation code")}<input className={field} value={join} maxLength={512} onChange={e=>setJoin(e.target.value)}/></label>
        <button className={btn} disabled={!nick.trim()||!join.trim()} onClick={()=>void run(async()=>{const id=await c.api.acceptInvite(join.trim(),nick.trim());setJoin('');setAction(null);await reload(c,id);})}>{t("Accept invitation")}</button></>}</div>}
        {family&&<>
          <div className="space-y-2 rounded-2xl border border-[var(--fv-border)] p-3"><h3 className="font-semibold">{t("Members and permissions")}</h3>
          {members.map(m=>{const enabled=shares.some(s=>s.viewer_id===m.user_id&&s.kind==='medication_plan')&&shares.some(s=>s.viewer_id===m.user_id&&s.kind==='dose_log');const any=shares.some(s=>s.viewer_id===m.user_id);return <div key={m.user_id} className="space-y-1 rounded-xl border border-[var(--fv-border)] p-3"><div className="text-sm font-semibold">{m.nickname} {m.user_id===user?t("(You)"):''}</div>{m.user_id!==user&&<><p className="text-xs">{enabled?t("Medication plans and dose logs are shared."):any?t("Partial sharing."):t("Sharing off.")}</p><button className={secondary} onClick={()=>void run(async()=>{if(!any&&!window.confirm(t("Allow this person to read your cloud medication plans and dose logs? Health measurements remain private.")))return;await c.api.setAllSharing(family,m.user_id,!any);setShares(await c.api.listOwnShares(family));})}>{any?t("Revoke sharing"):t("Allow medication and dose sharing")}</button><button className={secondary} onClick={()=>void run(async()=>{setShared(null);const r=await c.api.listSharedMedication(family,m.user_id);setShared({owner:m.user_id,...r});})}>{t("View shared records")}</button></>}</div>})}
          {shared&&<div className="space-y-1 rounded-xl border border-[var(--fv-border)] bg-[var(--fv-surface-subtle)] p-2 text-sm"><div className="flex justify-between gap-2"><strong>{members.find(m=>m.user_id===shared.owner)?.nickname}</strong><button className={secondary} onClick={()=>setShared(null)}>{t("Close")}</button></div><p className="text-xs">{t("Only records authorized when this request was made.")}</p>{shared.plans.length===0&&shared.logs.length===0?<p>{t("No accessible shared records.")}</p>:<>{shared.plans.map(p=><p key={p.id}>{p.name} · {p.medication_label} · {p.times.join(', ')}</p>)}{shared.logs.map(l=><p key={l.id}>{shared.plans.find(p=>p.id===l.plan_id)?.name||t("Medication")} · {l.local_day} {l.scheduled_at} · {l.status==='taken'?t("Taken"):t("Skipped")}</p>)}</>}</div>}
          {members.some(m=>m.user_id===user&&m.role==='organizer')&&<button className={btn} onClick={()=>void run(async()=>{setInvite(await c.api.createInvite(family));})}>{t("Invite")}</button>}
          {invite&&<div className="space-y-1"><p className="text-xs">{t("Valid for 48 hours, single use. Share only with the intended person.")}</p><input readOnly className={field} value={invite} onFocus={e=>e.currentTarget.select()}/><button className={secondary} onClick={()=>void run(async()=>{await navigator.clipboard.writeText(invite);setNotice(t("Code copied."));})}>{t("Copy code")}</button></div>}
          {members.some(m=>m.user_id===user&&m.role==="organizer")?<p className="text-xs text-[var(--fv-ink-muted)]">{t("Family organizers cannot leave directly.")}</p>:<button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t("Leaving may delete your records associated with this family. Continue?")))return;if(!await c.api.leaveFamily(family))throw Error();await reload(c);})}>{t("Leave family")}</button>}</div>
          <details className="space-y-2 rounded-2xl border border-[var(--fv-border)] p-3"><summary className="min-h-[44px] cursor-pointer py-2.5 font-semibold">{t("My medication plans")}</summary>
          <p className="text-xs">{t("Only records you explicitly add here are sent to the server.")}</p>
          {plans.map(p=><div className="rounded-xl border border-[var(--fv-border)] p-3 text-sm" key={p.id}><strong>{p.name}</strong> {p.medication_label}<div>{p.times.join(', ')}</div><div className="flex flex-wrap gap-2"><button className={secondary} onClick={()=>{setPlanEdit(p.id);setPlan({name:p.name,medication_label:p.medication_label,schedule_type:p.schedule_type,times:p.times,weekdays:p.weekdays});}}>{t("Edit")}</button><button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t("Delete this plan and potentially its dose records?")))return;await c.api.deleteMedicationPlan(family,p.id);await loadGroup(c,family);})}>{t("Delete")}</button></div></div>)}
          <input className={field} aria-label={t("Plan name")} placeholder={t("Plan name")} maxLength={120} value={plan.name} onChange={e=>setPlan({...plan,name:e.target.value})}/>
          <input className={field} aria-label={t("Medication label")} placeholder={t("Medication label (optional)")} maxLength={120} value={plan.medication_label} onChange={e=>setPlan({...plan,medication_label:e.target.value})}/>
          <select className={field} aria-label={t("Schedule")} value={plan.schedule_type} onChange={e=>{const k=e.target.value as PlanDetails['schedule_type'];setPlan({...plan,schedule_type:k,times:k==='as_needed'?[]:['09:00'],weekdays:[]});}}><option value="daily">{t("Daily")}</option><option value="custom_days">{t("Selected days")}</option><option value="as_needed">{t("As needed")}</option></select>
          {plan.schedule_type!=='as_needed'&&<label className="text-sm">{t("Times (comma separated)")}<input className={field} value={plan.times.join(',')} onChange={e=>setPlan({...plan,times:e.target.value.split(',')})}/></label>}
          {plan.schedule_type==='custom_days'&&<div className="flex flex-wrap gap-2">{weekdays.map((d,i)=><label key={d} className="text-xs"><input type="checkbox" checked={plan.weekdays.includes(i)} onChange={e=>setPlan({...plan,weekdays:e.target.checked?[...plan.weekdays,i]:plan.weekdays.filter(n=>n!==i)})}/>{d}</label>)}</div>}
          <div className="flex gap-2"><button className={btn} disabled={!plan.name.trim()} onClick={()=>void run(async()=>{const input={...plan,name:plan.name.trim(),times:plan.times.map(x=>x.trim())};if(planEdit)await c.api.updateMedicationPlan(family,planEdit,input);else await c.api.createMedicationPlan(family,input);await loadGroup(c,family);})}>{planEdit?t("Update plan"):t("Add plan")}</button>{planEdit&&<button className={secondary} onClick={()=>{setPlanEdit('');setPlan(emptyPlan);}}>{t("Cancel")}</button>}</div></details>
          <details className="space-y-2 rounded-2xl border border-[var(--fv-border)] p-3"><summary className="min-h-[44px] cursor-pointer py-2.5 font-semibold">{t("My dose logs")}</summary>
          {logs.map(l=><div className="rounded-xl border border-[var(--fv-border)] p-3 text-sm" key={l.id}>{plans.find(p=>p.id===l.plan_id)?.name||t("Medication")} · {l.local_day} {l.scheduled_at} · {l.status==='taken'?t("Taken"):t("Skipped")}<div className="flex gap-2"><button className={secondary} onClick={()=>{setDoseEdit(l.id);setDosePlan(l.plan_id);setDoseDate(l.local_day);setDoseTime(l.scheduled_at.slice(0,5));setDoseStatus(l.status);}}>{t("Edit")}</button><button className={secondary} onClick={()=>void run(async()=>{if(!window.confirm(t("Delete dose log?")))return;await c.api.deleteDoseLog(family,l.id);await loadGroup(c,family);})}>{t("Delete")}</button></div></div>)}
          <select aria-label={t("Medication")} className={field} value={dosePlan} onChange={e=>setDosePlan(e.target.value)}><option value="">{t("Choose medication")}</option>{plans.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <input aria-label={t("Date")} className={field} type="date" value={doseDate} onChange={e=>setDoseDate(e.target.value)}/><input aria-label={t("Time")} className={field} type="time" value={doseTime} onChange={e=>setDoseTime(e.target.value)}/>
          <select aria-label={t("Status")} className={field} value={doseStatus} onChange={e=>setDoseStatus(e.target.value as DoseStatus)}><option value="taken">{t("Taken")}</option><option value="skipped">{t("Skipped")}</option></select>
          <div className="flex gap-2"><button className={btn} disabled={!dosePlan||!doseDate||!doseTime} onClick={()=>void run(async()=>{const input={plan_id:dosePlan,local_day:doseDate,scheduled_at:doseTime,status:doseStatus};if(doseEdit)await c.api.updateDoseLog(family,doseEdit,input);else await c.api.createDoseLog(family,input);await loadGroup(c,family);})}>{doseEdit?t("Update dose"):t("Add dose log")}</button>{doseEdit&&<button className={secondary} onClick={()=>{setDoseEdit('');setDosePlan('');}}>{t("Cancel")}</button>}</div></details>
        </>}
      <details className="rounded-2xl border border-[var(--fv-border)] p-3 space-y-3" onToggle={e=>{if(!e.currentTarget.open)setDeleteConfirmed(false);}}>
        <summary className="min-h-[44px] cursor-pointer py-2.5 font-semibold text-[var(--fv-accent-ink)]">{t("Delete cloud account")}</summary>
        <p className="text-sm text-[var(--fv-ink-muted)] leading-relaxed">{t("Permanently delete your cloud account, family membership, cloud medication plans and dose records. Local device records stay on this device. This cannot be undone.")}</p>
        <label className="flex min-h-[44px] items-center gap-3 text-sm"><input className="h-5 w-5 shrink-0 accent-[var(--fv-accent)]" type="checkbox" checked={deleteConfirmed} onChange={e=>setDeleteConfirmed(e.target.checked)}/>{t("I understand that cloud account deletion is permanent.")}</label>
        <button className={btn} disabled={!deleteConfirmed} onClick={()=>void run(async()=>{if(!window.confirm(t("Confirm permanent account deletion?")))return;await c.api.deleteOwnAccount(true);clear();setNotice(t("Cloud account deleted. Local records were not deleted."));})}>{t("Delete my cloud account permanently")}</button>
      </details>
      </>}
      </fieldset>
    </>}
  </section>;
}
