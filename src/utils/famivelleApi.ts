/**
 * Explicit, inactive production API adapter. Do not instantiate from the
 * current local-only app until HTTPS gateway + live authentication are verified.
 * Session credentials originate from a secure native bridge, never localStorage.
 */
export interface SecureSession {
  accessToken: string;
  userId: string;
}
export interface NativeRestRequest {
  origin: string;
  userId: string;
  path: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query: string;
  bodyJson?: string;
  returnRepresentation: boolean;
}
export interface NativeRestTransport {
  getIdentity(origin: string): Promise<{userId:string} | null>;
  request(input: NativeRestRequest): Promise<{status:number; body:string}>;
}
export type FamivelleApiOptions =
  | {origin:string; nativeTransport:NativeRestTransport}
  | {origin:string; getSession:()=>SecureSession|null|Promise<SecureSession|null>; fetchImpl?:typeof fetch};
type RequestSession = {userId:string; accessToken?:string};

export type ApiErrorCode = 'not_configured' | 'invalid_input' | 'no_session' |
  'network_error' | 'http_error' | 'invalid_response' | 'not_found';

export class FamivelleApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  constructor(code: ApiErrorCode, status?: number) {
    super(status === undefined ? code : code + ' (' + status + ')');
    this.name = 'FamivelleApiError';
    this.code = code;
    this.status = status;
  }
}

export type ScheduleType = 'daily' | 'custom_days' | 'as_needed';
export interface PlanDetails {
  name: string;
  medication_label: string;
  schedule_type: ScheduleType;
  times: string[];
  weekdays: number[];
}
export interface MedicationPlan extends PlanDetails {
  id: string;
  family_id: string;
  owner_id: string;
}
export type DoseStatus = 'taken' | 'skipped';
export interface DoseLogDetails {
  plan_id: string;
  local_day: string;
  scheduled_at: string;
  status: DoseStatus;
}
export interface DoseLog extends DoseLogDetails {
  id: string;
  family_id: string;
  owner_id: string;
  recorded_at: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/;
const DATE = /^(?!0000)\d{4}-\d{2}-\d{2}$/;
const JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const PLAN_COLUMNS = 'id,family_id,owner_id,name,medication_label,schedule_type,times,weekdays';
const DOSE_COLUMNS = 'id,family_id,owner_id,plan_id,local_day,scheduled_at,status,recorded_at';
const fail = (code: ApiErrorCode, status?: number): never => { throw new FamivelleApiError(code, status); };
const isText = (v: unknown, max: number, nonblank = true): v is string =>
  typeof v === 'string' && v.length <= max && (!nonblank || Boolean(v.trim())) && !/[\u0000-\u001f\u007f]/.test(v);
const isUuid = (v: unknown): v is string => typeof v === 'string' && v.length === 36 && UUID.test(v);
const object = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const isTime = (v: unknown): v is string => typeof v === 'string' && v.trim() === v && TIME.test(v);
function isDate(v: unknown): v is string {
  if (typeof v !== 'string' || !DATE.test(v)) return false;
  const t = new Date(v + 'T00:00:00Z');
  return Number.isFinite(t.valueOf()) && t.toISOString().slice(0,10) === v;
}
function isTimestamp(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(v) &&
    isDate(v.slice(0,10)) && Number.isFinite(Date.parse(v));
}
function uuid(v: unknown, code: ApiErrorCode = 'invalid_input'): string {
  return isUuid(v) ? v.toLowerCase() : fail(code);
}
function text(v: unknown, max: number, code: ApiErrorCode = 'invalid_input'): string {
  return isText(v,max) ? v : fail(code);
}
function bool(v: unknown, code: ApiErrorCode = 'invalid_input'): boolean {
  return typeof v === 'boolean' ? v : fail(code);
}
function planDetails(v: unknown, code: ApiErrorCode): PlanDetails {
  if (!object(v) || !isText(v.name,120) || !isText(v.medication_label,120,false)) return fail(code);
  const kind = v.schedule_type;
  if (kind !== 'daily' && kind !== 'custom_days' && kind !== 'as_needed') return fail(code);
  if (!Array.isArray(v.times) || v.times.length > 12 || !v.times.every(isTime)) return fail(code);
  if ((kind === 'as_needed' && v.times.length !== 0) || (kind !== 'as_needed' && v.times.length === 0)) return fail(code);
  if (!Array.isArray(v.weekdays) || v.weekdays.length > 7 ||
      !v.weekdays.every(d => Number.isInteger(d) && d >= 0 && d <= 6) ||
      (kind === 'custom_days' && v.weekdays.length === 0)) return fail(code);
  return {
    name: v.name, medication_label: v.medication_label, schedule_type: kind,
    times: [...v.times], weekdays: [...v.weekdays],
  };
}
function doseDetails(v: unknown, code: ApiErrorCode): DoseLogDetails {
  if (!object(v) || !isUuid(v.plan_id) || !isDate(v.local_day) || !isTime(v.scheduled_at) ||
      (v.status !== 'taken' && v.status !== 'skipped')) return fail(code);
  return {plan_id:v.plan_id, local_day:v.local_day, scheduled_at:v.scheduled_at, status:v.status};
}
function normalizeOrigin(raw: string): string {
  let u: URL;
  try { u = new URL(raw); } catch { return fail('not_configured'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' ||
      u.search || u.hash || !u.hostname) return fail('not_configured');
  return u.origin;
}
function arrayRows(v: unknown): unknown[] { return Array.isArray(v) ? v : fail('invalid_response'); }
function oneRow(v: unknown): unknown {
  const rows = arrayRows(v);
  if (!rows.length) return fail('not_found');
  if (rows.length !== 1) return fail('invalid_response');
  return rows[0];
}
function rowIdentity(v: unknown, familyId: string, ownerId: string): {id:string;family_id:string;owner_id:string} {
  if (!object(v) || !isUuid(v.id) || v.family_id !== familyId || v.owner_id !== ownerId) return fail('invalid_response');
  return {id:v.id,family_id:familyId,owner_id:ownerId};
}
function planRow(v: unknown, familyId: string, ownerId: string): MedicationPlan {
  return {...rowIdentity(v,familyId,ownerId), ...planDetails(v,'invalid_response')};
}
function doseRow(v: unknown, familyId: string, ownerId: string): DoseLog {
  if (!object(v) || !isTimestamp(v.recorded_at)) return fail('invalid_response');
  return {...rowIdentity(v,familyId,ownerId), ...doseDetails(v,'invalid_response'), recorded_at:v.recorded_at};
}
function requireRowId<T extends {id:string}>(row: T, id: string): T {
  if (row.id !== id) return fail('invalid_response');
  return row;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type Table = 'fv_medication_plans' | 'fv_dose_logs';

/** No token is persisted or returned, even on errors. All writes rely on RLS. */
export function createFamivelleApi(options: FamivelleApiOptions) {
  const origin = normalizeOrigin(options.origin);
  const nativeTransport = 'nativeTransport' in options ? options.nativeTransport : undefined;
  const fetcher = 'getSession' in options ? (options.fetchImpl ?? globalThis.fetch.bind(globalThis)) : undefined;
  async function requireSession(): Promise<RequestSession> {
    if ('nativeTransport' in options) {
      let identity: {userId:string} | null;
      try { identity = await options.nativeTransport.getIdentity(origin); } catch { return fail('no_session'); }
      if (!identity || !isUuid(identity.userId)) return fail('no_session');
      return {userId:identity.userId.toLowerCase()};
    }
    let s: SecureSession | null;
    try { s = await options.getSession(); } catch { return fail('no_session'); }
    if (!s || !isUuid(s.userId) || typeof s.accessToken !== 'string' ||
      s.accessToken.length > 8192 || s.accessToken.trim() !== s.accessToken || !JWT.test(s.accessToken)) return fail('no_session');
    return {userId:s.userId.toLowerCase(),accessToken:s.accessToken};
  }
  async function request(session: RequestSession, method: Method, path: string, query?: URLSearchParams, body?: object, representation = false): Promise<unknown> {
    if (nativeTransport) {
      // The native transport obtains and attaches its own Keychain token.
      // No access or refresh token is transferred into JavaScript.
      let result: {status:number;body:string};
      try {
        result=await nativeTransport.request({
          origin,userId:session.userId,path:'/rest/v1/'+path,method,
          query:query?.toString()??'',returnRepresentation:representation,
          ...(body===undefined?{}:{bodyJson:JSON.stringify(body)}),
        });
      } catch { return fail('network_error'); }
      if (!result || !Number.isSafeInteger(result.status) || result.status < 100 || result.status > 599 ||
        typeof result.body!=='string') return fail('invalid_response');
      if (result.status < 200 || result.status >= 300) return fail('http_error',result.status);
      if (result.status===204 || !result.body.trim()) return null;
      try { return JSON.parse(result.body); } catch { return fail('invalid_response'); }
    }
    if (!fetcher || !session.accessToken) return fail('no_session');
    const url = new URL('/rest/v1/' + path, origin);
    if (query) url.search = query.toString();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const headers: Record<string,string> = {
      Accept:'application/json', Authorization:'Bearer '+session.accessToken,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (representation) headers.Prefer = 'return=representation';
    try {
      let response: Response;
      try {
        response = await fetcher(url, {
          method, headers, credentials:'omit', cache:'no-store', redirect:'error',
          body:body === undefined ? undefined : JSON.stringify(body),
          signal:controller.signal,
        });
      } catch { return fail('network_error'); }
      if (response.redirected) return fail('network_error');
      if (!response.ok) return fail('http_error', response.status);
      if (response.status === 204) return null;
      const raw = await response.text();
      if (!raw.trim()) return null;
      try { return JSON.parse(raw); } catch { return fail('invalid_response'); }
    } catch (e) {
      if (e instanceof FamivelleApiError) throw e;
      return fail('network_error');
    } finally { clearTimeout(timeout); }
  }
  async function rpc(path: string, body: object): Promise<unknown> {
    return request(await requireSession(),'POST','rpc/'+path,undefined,body);
  }
  function ownQuery(familyId: string, ownerId: string, columns: string, id?: string, offset?: number, limit?: number): URLSearchParams {
    const q = new URLSearchParams({select:columns, family_id:'eq.'+familyId, owner_id:'eq.'+ownerId});
    if (id !== undefined) q.set('id','eq.'+id);
    if (offset !== undefined) {
      if (!Number.isSafeInteger(offset) || offset < 0) return fail('invalid_input');
      q.set('offset',String(offset));
    }
    if (limit !== undefined) {
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 200) return fail('invalid_input');
      q.set('limit',String(limit));
    }
    return q;
  }
  async function ownList<T>(table: Table, columns: string, parse: (v:unknown,familyId:string,ownerId:string)=>T,
    family: string, offset: number, limit: number): Promise<T[]> {
    const familyId = uuid(family);
    const s = await requireSession();
    const q=ownQuery(familyId,s.userId,columns,undefined,offset,limit);
    q.set('order','id.asc');
    const v=await request(s,'GET',table,q);
    return arrayRows(v).map(row=>parse(row,familyId,s.userId));
  }
  async function ownOne<T extends {id:string}>(table: Table, columns: string, parse: (v:unknown,familyId:string,ownerId:string)=>T,
    method:'GET'|'PATCH'|'DELETE', family: string, row: string, body?: object): Promise<T> {
    const familyId=uuid(family), id=uuid(row);
    const s=await requireSession();
    const v=await request(s,method,table,ownQuery(familyId,s.userId,columns,id),body,method!=='GET');
    return requireRowId(parse(oneRow(v),familyId,s.userId),id);
  }
  async function ownCreate<T>(table: Table, columns: string, parse: (v:unknown,familyId:string,ownerId:string)=>T,
    family: string, details: object): Promise<T> {
    const familyId=uuid(family);
    const s=await requireSession();
    // owner_id is deliberately omitted; Postgres derives it from auth.uid().
    const v=await request(s,'POST',table,new URLSearchParams({select:columns}),
      {...details,family_id:familyId},true);
    return parse(oneRow(v),familyId,s.userId);
  }

  return {
    async listSharedMedication(family:string,owner:string):Promise<{plans:MedicationPlan[];logs:DoseLog[]}> {
      const familyId=uuid(family), ownerId=uuid(owner), s=await requireSession();
      if(ownerId===s.userId)return fail('invalid_input');
      const read=async<T>(table:Table,columns:string,parse:(v:unknown,f:string,o:string)=>T)=>{
        const q=ownQuery(familyId,ownerId,columns,undefined,0,100);
        q.set('order','id.asc');
        return arrayRows(await request(s,'GET',table,q)).map(row=>parse(row,familyId,ownerId));
      };
      const [plans,logs]=await Promise.all([read('fv_medication_plans',PLAN_COLUMNS,planRow),read('fv_dose_logs',DOSE_COLUMNS,doseRow)]);
      return {plans,logs};
    },
    async listFamilies():Promise<{id:string;title:string}[]> {
      const s=await requireSession();
      const v=await request(s,'GET','fv_groups',new URLSearchParams({select:'id,title',order:'id.asc',limit:'100'}));
      return arrayRows(v).map(r=>{
        if(!object(r))return fail('invalid_response');
        return {id:uuid(r.id,'invalid_response'),title:text(r.title,80,'invalid_response')};
      });
    },
    async listMembers(familyId:string):Promise<{family_id:string;user_id:string;nickname:string;role:'organizer'|'member'}[]> {
      const family=uuid(familyId), s=await requireSession();
      const v=await request(s,'GET','fv_members',new URLSearchParams({select:'family_id,user_id,nickname,role',family_id:'eq.'+family,order:'user_id.asc',limit:'100'}));
      return arrayRows(v).map(r=>{
        if(!object(r)||r.family_id!==family||(r.role!=='organizer'&&r.role!=='member'))return fail('invalid_response');
        return {family_id:family,user_id:uuid(r.user_id,'invalid_response'),nickname:text(r.nickname,60,'invalid_response'),role:r.role};
      });
    },
    async listOwnShares(familyId:string):Promise<{viewer_id:string;kind:'medication_plan'|'dose_log'}[]> {
      const family=uuid(familyId), s=await requireSession();
      const v=await request(s,'GET','fv_shares',new URLSearchParams({select:'family_id,owner_id,viewer_id,kind',family_id:'eq.'+family,owner_id:'eq.'+s.userId,order:'viewer_id.asc,kind.asc',limit:'200'}));
      return arrayRows(v).map(r=>{
        if(!object(r)||r.family_id!==family||r.owner_id!==s.userId||(r.kind!=='medication_plan'&&r.kind!=='dose_log'))return fail('invalid_response');
        return {viewer_id:uuid(r.viewer_id,'invalid_response'),kind:r.kind};
      });
    },
    async createFamily(groupTitle: string,myNickname: string): Promise<string> {
      return uuid(await rpc('fv_create_family',{group_title:text(groupTitle,80),my_nickname:text(myNickname,60)}),'invalid_response');
    },
    async createInvite(groupId: string): Promise<string> {
      return text(await rpc('fv_create_invite',{group_id:uuid(groupId)}),512,'invalid_response');
    },
    async acceptInvite(invitation: string,myNickname: string): Promise<string> {
      return uuid(await rpc('fv_accept_invite',{invitation:text(invitation,512),my_nickname:text(myNickname,60)}),'invalid_response');
    },
    async deleteOwnAccount(confirmDelete: true): Promise<boolean> {
      if(confirmDelete!==true)return fail("invalid_input");
      return bool(await rpc("fv_delete_account",{confirm_delete:true}),"invalid_response");
    },
    async leaveFamily(groupId: string): Promise<boolean> {
      return bool(await rpc('fv_leave_family',{group_id:uuid(groupId)}),'invalid_response');
    },
    async setAllSharing(groupId: string,recipientId: string,enabled: boolean): Promise<void> {
      const v=await rpc('fv_set_all_sharing',{group_id:uuid(groupId),recipient_id:uuid(recipientId),enabled:bool(enabled)});
      if (v !== null) return fail('invalid_response');
    },
    listMedicationPlans(familyId:string,offset=0,limit=100) {
      return ownList('fv_medication_plans',PLAN_COLUMNS,planRow,familyId,offset,limit);
    },
    getMedicationPlan(familyId:string,id:string) {
      return ownOne('fv_medication_plans',PLAN_COLUMNS,planRow,'GET',familyId,id);
    },
    createMedicationPlan(familyId:string,input:PlanDetails) {
      return ownCreate('fv_medication_plans',PLAN_COLUMNS,planRow,familyId,planDetails(input,'invalid_input'));
    },
    updateMedicationPlan(familyId:string,id:string,input:PlanDetails) {
      return ownOne('fv_medication_plans',PLAN_COLUMNS,planRow,'PATCH',familyId,id,planDetails(input,'invalid_input'));
    },
    async deleteMedicationPlan(familyId:string,id:string):Promise<void> {
      await ownOne('fv_medication_plans',PLAN_COLUMNS,planRow,'DELETE',familyId,id);
    },
    listDoseLogs(familyId:string,offset=0,limit=100) {
      return ownList('fv_dose_logs',DOSE_COLUMNS,doseRow,familyId,offset,limit);
    },
    getDoseLog(familyId:string,id:string) {
      return ownOne('fv_dose_logs',DOSE_COLUMNS,doseRow,'GET',familyId,id);
    },
    createDoseLog(familyId:string,input:DoseLogDetails) {
      return ownCreate('fv_dose_logs',DOSE_COLUMNS,doseRow,familyId,doseDetails(input,'invalid_input'));
    },
    updateDoseLog(familyId:string,id:string,input:DoseLogDetails) {
      return ownOne('fv_dose_logs',DOSE_COLUMNS,doseRow,'PATCH',familyId,id,doseDetails(input,'invalid_input'));
    },
    async deleteDoseLog(familyId:string,id:string):Promise<void> {
      await ownOne('fv_dose_logs',DOSE_COLUMNS,doseRow,'DELETE',familyId,id);
    },
  };
}
