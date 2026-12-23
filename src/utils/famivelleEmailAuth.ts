import { FamivelleApiError, type SecureSession } from './famivelleApi.ts';

/**
 * Inactive GoTrue email-code client for contract/transport testing.
 * No token storage; private closure only. Packaged iOS will instead use
 * the native Keychain bridge. Never call automatically on application startup.
 */
export interface EmailAuthOptions { origin: string; fetchImpl?: typeof fetch }
interface InternalSession extends SecureSession { refreshToken: string; expiresAt: number }
export interface AccountIdentity { userId: string }
const JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP = /^\d{6}$/;
const err = (code: ConstructorParameters<typeof FamivelleApiError>[0],status?:number): never => { throw new FamivelleApiError(code,status); };
const obj = (v:unknown):v is Record<string,unknown>=>v!==null && typeof v==='object' && !Array.isArray(v);
function checkedEmail(raw: string): string {
  const email = typeof raw==='string' ? raw.trim() : '';
  return email.length <= 254 && EMAIL.test(email) && !/[\u0000-\u001f\u007f]/.test(email)
    ? email : err('invalid_input');
}
function checkedCode(raw: string): string {
  return typeof raw==='string' && raw.length===6 && OTP.test(raw) ? raw : err('invalid_input');
}
function exactOrigin(raw: string):string {
  let u:URL;
  try { u=new URL(raw); } catch { return err('not_configured'); }
  if (u.protocol!=='https:' || u.username || u.password || u.pathname!=='/' || u.search || u.hash || !u.hostname)
    return err('not_configured');
  return u.origin;
}
function sessionResponse(v:unknown, expectedUserId?:string):InternalSession {
  if (!obj(v) || !obj(v.user) || typeof v.user.id!=='string' || !UUID.test(v.user.id) ||
      typeof v.access_token!=='string' || v.access_token.length>8192 || v.access_token.trim()!==v.access_token || !JWT.test(v.access_token) ||
      typeof v.refresh_token!=='string' || !/^[\x21-\x7e]{1,4096}$/.test(v.refresh_token) ||
      typeof v.expires_in!=='number' || !Number.isSafeInteger(v.expires_in) || v.expires_in < 1 || v.expires_in > 604800)
    return err('invalid_response');
  const userId=v.user.id.toLowerCase();
  if (expectedUserId && userId!==expectedUserId) return err('invalid_response');
  return {userId,accessToken:v.access_token, refreshToken:v.refresh_token, expiresAt:Date.now()+v.expires_in*1000};
}
export function createFamivelleEmailAuth(options: EmailAuthOptions) {
  const origin=exactOrigin(options.origin);
  const fetcher=options.fetchImpl??globalThis.fetch.bind(globalThis);
  let session:InternalSession|null=null;
  let generation=0, verifying=false;
  let refreshFlight:Promise<InternalSession>|null=null;
  async function post(path:string,body?:object,bearer?:string):Promise<unknown> {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),15000);
    const headers:Record<string,string>={Accept:'application/json','X-Famivelle-Native':'1'};
    if (body!==undefined) headers['Content-Type']='application/json';
    if(bearer)headers.Authorization='Bearer '+bearer;
    try {
      let response:Response;
      try {
        response=await fetcher(new URL('/auth/v1/'+path,origin),{method:'POST',headers,
          credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal,
          body:body===undefined?undefined:JSON.stringify(body)});
      } catch {return err('network_error');}
      if(response.redirected)return err('network_error');
      if(!response.ok)return err('http_error',response.status);
      if(response.status===204)return null;
      const raw=await response.text();
      if(!raw.trim())return null;
      try{return JSON.parse(raw);}catch{return err('invalid_response');}
    } catch(e) {
      if(e instanceof FamivelleApiError)throw e;
      return err('network_error');
    } finally{clearTimeout(timer);}
  }
  async function refresh():Promise<InternalSession> {
    if (!session) return err('no_session');
    if (refreshFlight) return refreshFlight;
    const active=session, version=generation;
    const pending=(async()=>{
      try {
        const refreshed=sessionResponse(await post('token?grant_type=refresh_token',{refresh_token:active.refreshToken}),active.userId);
        if(version!==generation || session!==active)return err('no_session');
        session=refreshed;
        return refreshed;
      }catch(e){
        if(version===generation && session===active && e instanceof FamivelleApiError &&
            (e.code==='invalid_response' || (e.code==='http_error' && (e.status===400 || e.status===401)))) session=null;
        throw e;
      }
    })();
    refreshFlight=pending;
    try{return await pending;}finally{if(refreshFlight===pending)refreshFlight=null;}
  }
  return {
    async requestEmailOtp(email:string, createUser:boolean):Promise<void> {
      if (session || verifying) return err('invalid_input');
      if(typeof createUser!=='boolean')return err('invalid_input');
      const v=await post('otp',{email:checkedEmail(email),create_user:createUser});
      if(v!==null && !obj(v))return err('invalid_response');
    },
    async verifyEmailOtp(email:string,token:string):Promise<AccountIdentity> {
      if (session || verifying)return err('invalid_input');
      const version=generation;
      verifying=true;
      try {
        const authenticated=sessionResponse(await post('verify',{email:checkedEmail(email),token:checkedCode(token),type:'email'}));
        if(version!==generation)return err('no_session');
        session=authenticated;
        return {userId:authenticated.userId};
      } finally {verifying=false;}
    },
    /** In-memory adapter only; never pass through UI or persist. */
    async getSession():Promise<SecureSession|null>{
      if(!session)return null;
      const active=session.expiresAt-Date.now()>30000?session:await refresh();
      return {userId:active.userId,accessToken:active.accessToken};
    },
    async refreshSession():Promise<AccountIdentity> {
      return {userId:(await refresh()).userId};
    },
    async logout():Promise<{signedOut:true;serverRevoked:boolean}> {
      const prior=session;
      session=null;
      generation++;
      refreshFlight=null;
      if(!prior)return {signedOut:true,serverRevoked:true};
      try {
        await post('logout?scope=local',undefined,prior.accessToken);
        return {signedOut:true,serverRevoked:true};
      }catch{return {signedOut:true,serverRevoked:false};}
    },
  };
}
