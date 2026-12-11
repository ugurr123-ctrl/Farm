import {useEffect,useState} from 'react';
import type {AppLanguage, PlanTier} from '../types/famivelle';
import {getPlanStrings} from '../utils/planI18n';
import {billing,storeSku,storePeriods,storePlans,verifiedPlan,type StoreProduct,type StoreResult} from '../utils/billing';

const copies = {
  en: ['Apple test store. No real charge. All plans require a subscription.', 'Monthly','Yearly','Subscribe','Restore purchases','Payment is pending. The plan unlocks after verification.','No active subscription for this Famivelle account.','The test store is unavailable.','Try again','Renews automatically unless cancelled in your Apple subscriptions.'],
  tr: ['Apple test mağazası. Gerçek ücret alınmaz. Tüm paketler abonelik gerektirir.', 'Aylık','Yıllık','Abone ol','Satın almaları geri yükle','Ödeme onayı bekleniyor. Paket doğrulamadan sonra açılır.','Bu Famivelle hesabında etkin abonelik bulunamadı.','Test mağazasına ulaşılamıyor.','Tekrar dene','Apple aboneliklerinden iptal etmediğin sürece otomatik yenilenir.'],
  es: ['Tienda de prueba de Apple. Sin cobro real. Todos los planes requieren suscripción.', 'Mensual','Anual','Suscribirme','Restaurar compras','Pago pendiente de verificación.','No hay suscripción activa para esta cuenta.','La tienda de prueba no está disponible.','Reintentar','Renovación automática salvo cancelación en las suscripciones de Apple.'],
  fr: ['Boutique de test Apple, sans débit réel. Toutes les formules sont sur abonnement.', 'Mensuel','Annuel','S’abonner','Restaurer les achats','Paiement en attente de vérification.','Aucun abonnement actif pour ce compte.','La boutique de test est indisponible.','Réessayer','Renouvellement automatique sauf annulation dans les abonnements Apple.'],
  de: ['Apple-Teststore ohne echte Abbuchung. Alle Tarife erfordern ein Abo.', 'Monatlich','Jährlich','Abonnieren','Käufe wiederherstellen','Zahlung wartet auf Bestätigung.','Kein aktives Abo für dieses Konto.','Der Teststore ist nicht verfügbar.','Erneut versuchen','Automatische Verlängerung, sofern nicht in den Apple-Abos gekündigt.'],
  it: ['Store di prova Apple, senza addebiti reali. Tutti i piani richiedono un abbonamento.', 'Mensile','Annuale','Abbonati','Ripristina acquisti','Pagamento in attesa di verifica.','Nessun abbonamento attivo per questo account.','Lo store di prova non è disponibile.','Riprova','Rinnovo automatico salvo annullamento negli abbonamenti Apple.'],
  pt: ['Loja de testes Apple, sem cobrança real. Todos os planos exigem assinatura.', 'Mensal','Anual','Assinar','Restaurar compras','Pagamento a aguardar verificação.','Sem assinatura ativa para esta conta.','A loja de testes está indisponível.','Tentar novamente','Renova automaticamente, salvo cancelamento nas assinaturas Apple.'],
  ar: ['متجر Apple تجريبي بلا رسوم فعلية. تتطلب جميع الباقات اشتراكًا.', 'شهري','سنوي','اشترك','استعادة المشتريات','الدفع في انتظار التحقق.','لا يوجد اشتراك نشط لهذا الحساب.','متجر الاختبار غير متاح.','حاول مجددًا','يتجدد تلقائيًا ما لم تلغه في اشتراكات Apple.'],
} as const satisfies Record<AppLanguage, readonly string[]>;
const primary = 'min-h-12 rounded-2xl bg-[#A8374A] px-4 font-semibold text-white disabled:opacity-50';
const secondary = 'min-h-11 rounded-xl px-3 font-semibold text-[#8C3141] underline disabled:opacity-50';
export function StorePlans({accountId,lang,onPaid,onBusy}:{
  accountId:string; lang:AppLanguage; onPaid:(tier:PlanTier)=>void; onBusy:(value:boolean)=>void;
}) {
  const [products,setProducts] = useState<StoreProduct[]>([]);
  const [chosen,setChosen] = useState('');
  const [busy,setBusy] = useState(false);
  const [note,setNote] = useState<number>();
  const [retry,setRetry] = useState(0);
  const t=copies[lang];const p=getPlanStrings(lang);
  useEffect(()=>{
    let active=true;
    billing.catalog().then(result=>{
      if (!active) return;
      setProducts(result.products);
      if (!result.products.length) setNote(7);
    }).catch(()=>{if(active)setNote(7);});
    return ()=>{active=false;};
  },[retry]);

  async function submit(restore:boolean) {
    if (busy || (!restore && !chosen)) return;
    setBusy(true);onBusy(true);setNote(undefined);
    try {
      const result: StoreResult = restore ? await billing.restore({accountId}) : await billing.purchase({accountId,productId:chosen});
      if (result.outcome === 'pending') {setNote(5);return;}
      if (result.outcome === 'cancelled') return;
      const tier = verifiedPlan(result);
      if (tier) onPaid(tier); else setNote(6);
    } catch { setNote(7); }
    finally {setBusy(false);onBusy(false);}
  }
  return <form className="grid gap-3" onSubmit={e=>{e.preventDefault();void submit(false);}}>
    <p className="text-sm text-[#68555A]">{t[0]}</p>
    {storePlans.map(tier=>{
      const options=storePeriods.flatMap((period,i)=>{
        const item=products.find(product=>product.id===storeSku(tier,period));
        return item ? [{item,label:t[i+1]}] : [];
      });
      return !!options.length && <fieldset key={tier} className="grid gap-2 rounded-2xl border border-[#EAD0CA] bg-white p-3">
        <legend className="px-2 font-semibold">{p.plans[tier].name} · {p.plans[tier].limitLabel}</legend>
        {options.map(({item,label})=><label key={item.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-[#FFF7F2] px-3">
          <input type="radio" name="paid-plan" checked={chosen===item.id} onChange={()=>setChosen(item.id)} disabled={busy} className="h-5 w-5 accent-[#A8374A]" />
          <span className="flex-1">{label}</span><strong dir="auto">{item.displayPrice}</strong>
        </label>)}
      </fieldset>;
    })}
    {note!==undefined && <p className="text-sm" role="status">{t[note]}</p>}
    {note===7 && <button type="button" className={secondary} disabled={busy} onClick={()=>{setNote(undefined);setRetry(n=>n+1);}}>{t[8]}</button>}
    <button className={primary} disabled={busy||!chosen}>{t[3]}</button>
    <button type="button" className={secondary} disabled={busy} onClick={()=>void submit(true)}>{t[4]}</button>
    <p className="text-xs text-[#68555A]">{t[9]}</p>
  </form>;
}
