import test from 'node:test';
import assert from 'node:assert/strict';
import { createFamivelleEmailAuth } from '../src/utils/famivelleEmailAuth.ts';
const origin='https://auth.example.test';
const userId='12345678-1234-4321-8123-123456789abc';
const verified={access_token:'access.jwt.secret',refresh_token:'refresh-secret',expires_in:3600,user:{id:userId}};
function setup(replies){
  const calls=[];
  const auth=createFamivelleEmailAuth({origin,fetchImpl:async(url,init)=>{
    calls.push({url:new URL(url),init,body:init.body===undefined?undefined:JSON.parse(init.body)});
    assert.ok(replies.length);
    const reply=replies.shift();
    if(reply instanceof Error)throw reply;
    return reply instanceof Response?reply:new Response(JSON.stringify(reply),{status:200});
  }});
  return {auth,calls};
}
test('explicit OTP, verification, refresh and logout use only exact HTTPS GoTrue routes',async()=>{
  const {auth,calls}=setup([{},verified,{...verified,access_token:'rotated.jwt.token',refresh_token:'rotated-secret'},new Response(null,{status:204})]);
  assert.equal(await auth.getSession(),null);
  await auth.requestEmailOtp('synthetic@example.test',true);
  assert.deepEqual(await auth.verifyEmailOtp('synthetic@example.test','123456'),{userId});
  assert.deepEqual(await auth.getSession(),{userId,accessToken:'access.jwt.secret'});
  assert.deepEqual(await auth.refreshSession(),{userId});
  assert.deepEqual(await auth.getSession(),{userId,accessToken:'rotated.jwt.token'});
  assert.deepEqual(await auth.logout(),{signedOut:true,serverRevoked:true});
  assert.equal(await auth.getSession(),null);
  assert.deepEqual(calls.map(c=>c.url.pathname),['/auth/v1/otp','/auth/v1/verify','/auth/v1/token','/auth/v1/logout']);
  assert.equal(calls[2].url.search,'?grant_type=refresh_token');
  assert.equal(calls[3].url.search,'?scope=local');
  assert.deepEqual(calls[0].body,{email:'synthetic@example.test',create_user:true});
  assert.deepEqual(calls[1].body,{email:'synthetic@example.test',token:'123456',type:'email'});
  assert.deepEqual(calls[2].body,{refresh_token:'refresh-secret'});
  assert.equal(calls[3].init.headers.Authorization,'Bearer rotated.jwt.token');
  for(const c of calls) {
    assert.equal(c.url.origin,origin);
    assert.equal(c.init.credentials,'omit');
    assert.equal(c.init.redirect,'error');
    assert.equal(c.init.cache,'no-store');
    assert.doesNotMatch(c.url.href,/secret|synthetic/);
  }
});
test('invalid origin/inputs, malformed sessions and network errors fail closed',async()=>{
  assert.throws(()=>createFamivelleEmailAuth({origin:'http://insecure.test'}),/not_configured/);
  const {auth,calls}=setup([{...verified,access_token:'notjwt'},new Response('secret patient info',{status:400}),verified,new Error('refresh-secret')]);
  await assert.rejects(auth.requestEmailOtp('bad-email',true),/invalid_input/);
  await assert.rejects(auth.verifyEmailOtp('synthetic@example.test','short'),/invalid_input/);
  assert.equal(calls.length,0);
  await assert.rejects(auth.verifyEmailOtp('synthetic@example.test','123456'),/invalid_response/);
  assert.equal(await auth.getSession(),null);
  await assert.rejects(auth.verifyEmailOtp('synthetic@example.test','123456'),error=>{
    assert.equal(error.code,'http_error');assert.doesNotMatch(error.message,/secret|patient/);return true;
  });
  await auth.verifyEmailOtp('synthetic@example.test','123456');
  assert.deepEqual(await auth.logout(),{signedOut:true,serverRevoked:false});
  assert.equal(await auth.getSession(),null);
});
