import {registerPlugin} from '@capacitor/core';
import type {PlanTier} from '../types/famivelle';
export const storePlans = ['solo', 'family', 'extended'] as const;
export const storePeriods = ['monthly', 'yearly'] as const;
export type StorePeriod = typeof storePeriods[number];
export const storeSku = (tier: PlanTier, period: StorePeriod) => `com.ugurbilgin.famivelle.${tier}.${period}`;
export type StoreProduct = {id:string; displayPrice:string; name:string};
export type StoreResult = {ids:string[]; outcome:'checked'|'cancelled'|'pending'|'purchased'};
export const billing = registerPlugin<{
  catalog(): Promise<{products: StoreProduct[]}>;
  status(params: {accountId:string}): Promise<StoreResult>;
  purchase(params: {accountId:string; productId:string}): Promise<StoreResult>;
  restore(params: {accountId:string}): Promise<StoreResult>;
}>('FamivelleBilling');
export function verifiedPlan(result: StoreResult): PlanTier | undefined {
  if (!Array.isArray(result?.ids)) return;
  return [...storePlans].reverse().find(t => storePeriods.some(p => result.ids.includes(storeSku(t,p))));
}
