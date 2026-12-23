import { Capacitor, registerPlugin } from '@capacitor/core';
import { createFamivelleApi, FamivelleApiError, type NativeRestRequest } from './famivelleApi';

interface NativeCloudBridge {
  availability(input:{origin?:string}):Promise<{available:boolean;origin?:string}>;
  requestEmailOtp(input:{origin:string;email:string;createUser:boolean}):Promise<{requested:boolean}>;
  verifyEmailOtp(input:{origin:string;email:string;token:string}):Promise<{userId:string}>;
  identity(input:{origin:string}):Promise<{authenticated:boolean;userId?:string}>;
  request(input:NativeRestRequest):Promise<{status:number;body:string}>;
  logout(input:{origin:string}):Promise<{signedOut:boolean;serverRevoked:boolean}>;
}
const cloud = registerPlugin<NativeCloudBridge>('FamivelleCloud');

/** Inactive integration boundary; no App imports or automatic login requests. */
export function createNativeFamivelleCloud(rawOrigin:string) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform()!=='ios')
    throw new FamivelleApiError('not_configured');
  let u:URL;
  try{u=new URL(rawOrigin);}catch{throw new FamivelleApiError('not_configured');}
  if(u.protocol!=='https:' || u.username || u.password || u.pathname!=='/' || u.search || u.hash ||
      (u.port && u.port!=='443'))throw new FamivelleApiError('not_configured');
  const origin=u.origin;
  const api=createFamivelleApi({origin,nativeTransport:{
    async getIdentity(expected){
      const identity=await cloud.identity({origin:expected});
      return identity.authenticated && identity.userId ? {userId:identity.userId} : null;
    },
    request: input=>cloud.request(input),
  }});
  return {
    api,
    availability:()=>cloud.availability({origin}),
    requestEmailOtp:(email:string,createUser:boolean)=>cloud.requestEmailOtp({origin,email,createUser}),
    verifyEmailOtp:(email:string,token:string)=>cloud.verifyEmailOtp({origin,email,token}),
    identity:()=>cloud.identity({origin}),
    logout:()=>cloud.logout({origin}),
  };
}

/** Native signed-build configuration is the only source of the cloud origin. */
export async function discoverNativeFamivelleCloud(){
  if(!Capacitor.isNativePlatform()||Capacitor.getPlatform()!=='ios')return null;
  const result=await cloud.availability({});
  if(!result.available||!result.origin)return null;
  return createNativeFamivelleCloud(result.origin);
}