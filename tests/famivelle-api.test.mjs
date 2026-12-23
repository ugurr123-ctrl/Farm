import test from 'node:test';
import assert from 'node:assert/strict';
import { createFamivelleApi, FamivelleApiError } from '../src/utils/famivelleApi.ts';

const origin='https://api.example.test';
const userId='12345678-1234-4321-8123-123456789abc';
const otherId='22345678-1234-4321-8123-123456789abc';
const familyId='32345678-1234-4321-8123-123456789abc';
const planId='42345678-1234-4321-8123-123456789abc';
const logId='52345678-1234-4321-8123-123456789abc';
const token='test.jwt.secret';
const plan={name:'Synthetic plan',medication_label:'Test only',schedule_type:'custom_days',times:['08:30:00'],weekdays:[1,4]};
const planRecord={...plan,id:planId,family_id:familyId,owner_id:userId};
const dose={plan_id:planId,local_day:'2026-12-22',scheduled_at:'08:30:00',status:'taken'};
const doseRecord={...dose,id:logId,family_id:familyId,owner_id:userId,recorded_at:'2026-12-22T08:30:00+00:00'};
function harness(replies, session={accessToken:token,userId}) {
  const calls=[];
  const api=createFamivelleApi({origin,getSession: async()=>session,fetchImpl:async(url,init)=>{
    calls.push({url:new URL(url),init,body:init.body===undefined?undefined:JSON.parse(init.body)});
    assert.ok(replies.length,'unexpected network');
    const reply=replies.shift();
    if(reply instanceof Error)throw reply;
    if(reply instanceof Response)return reply;
    return new Response(JSON.stringify(reply),{status:200,headers:{'Content-Type':'application/json'}});
  }});
  return {api,calls};
}
const code=(expected,status)=>error=>error instanceof FamivelleApiError && error.code===expected &&
  (status===undefined || error.status===status);

test('origin is HTTPS-only and secure session is mandatory before any transport', async()=>{
  for(const origin of ['', 'http://api.example.test', 'https://a:b@api.example.test','https://api.example.test/path','https://api.example.test?key=x','https://api.example.test#bad']) {
    assert.throws(()=>createFamivelleApi({origin,getSession:()=>null}),code('not_configured'));
  }
  const missing=harness([],null);
  await assert.rejects(missing.api.createFamily('Synthetic','Tester'),code('no_session'));
  assert.equal(missing.calls.length,0);
  const bad=harness([],{accessToken:'not-a-jwt',userId});
  await assert.rejects(bad.api.listMedicationPlans(familyId),code('no_session'));
  assert.equal(bad.calls.length,0);
});

test('all RPC methods use exact verified contracts and omit cookie credentials',async()=>{
  const {api,calls}=harness([familyId,'opaque-invite',familyId,true,null]);
  assert.equal(await api.createFamily('Synthetic','Member'),familyId);
  assert.equal(await api.createInvite(familyId),'opaque-invite');
  assert.equal(await api.acceptInvite('opaque-invite','Member'),familyId);
  assert.equal(await api.leaveFamily(familyId),true);
  await api.setAllSharing(familyId,otherId,false);
  assert.deepEqual(calls.map(c=>c.url.pathname),[
    '/rest/v1/rpc/fv_create_family','/rest/v1/rpc/fv_create_invite','/rest/v1/rpc/fv_accept_invite','/rest/v1/rpc/fv_leave_family','/rest/v1/rpc/fv_set_all_sharing',
  ]);
  assert.deepEqual(calls.map(c=>c.body),[
    {group_title:'Synthetic',my_nickname:'Member'},{group_id:familyId},{invitation:'opaque-invite',my_nickname:'Member'},{group_id:familyId},{group_id:familyId,recipient_id:otherId,enabled:false},
  ]);
  for(const c of calls) {
    assert.equal(c.url.origin,origin);
    assert.equal(c.init.credentials,'omit');
    assert.equal(c.init.redirect,'error');
    assert.equal(c.init.cache,'no-store');
    assert.equal(c.init.headers.Authorization,'Bearer '+token);
    assert.doesNotMatch(c.url.href,/test\.jwt\.secret/);
  }
});

test('plan and dose CRUD use RLS owner filters, strict rows, and server-derived owner',async()=>{
  const {api,calls}=harness([[planRecord],[planRecord],[planRecord],[planRecord],[planRecord],[doseRecord],[doseRecord],[doseRecord],[doseRecord],[doseRecord]]);
  assert.deepEqual(await api.listMedicationPlans(familyId,0,20),[planRecord]);
  assert.deepEqual(await api.getMedicationPlan(familyId,planId),planRecord);
  assert.deepEqual(await api.createMedicationPlan(familyId,{...plan,owner_id:otherId}),planRecord);
  await api.updateMedicationPlan(familyId,planId,plan);
  await api.deleteMedicationPlan(familyId,planId);
  await api.listDoseLogs(familyId);
  await api.getDoseLog(familyId,logId);
  await api.createDoseLog(familyId,{...dose,owner_id:otherId});
  await api.updateDoseLog(familyId,logId,dose);
  await api.deleteDoseLog(familyId,logId);
  assert.deepEqual(calls.map(c=>c.init.method),['GET','GET','POST','PATCH','DELETE','GET','GET','POST','PATCH','DELETE']);
  for(const c of calls.filter(c=>c.init.method!=='POST')) {
    assert.equal(c.url.searchParams.get('owner_id'),'eq.'+userId);
    assert.equal(c.url.searchParams.get('family_id'),'eq.'+familyId);
  }
  assert.deepEqual(calls[2].body,{...plan,family_id:familyId});
  assert.deepEqual(calls[7].body,{...dose,family_id:familyId});
  assert.equal(calls[3].url.searchParams.get('id'),'eq.'+planId);
  assert.equal(calls[9].url.searchParams.get('id'),'eq.'+logId);
  assert.equal(calls[2].init.headers.Prefer,'return=representation');
});

test('reject malformed requests and responses, never fake success or expose response body',async()=>{
  const invalid=harness([]);
  for(const details of [{...plan,times:[]},{...plan,schedule_type:'as_needed'},{...plan,weekdays:[]},{...plan,times:['27:00']}]) {
    await assert.rejects(async()=>invalid.api.createMedicationPlan(familyId,details),code('invalid_input'));
  }
  await assert.rejects(async()=>invalid.api.createDoseLog(familyId,{...dose,local_day:'2026-02-30'}),code('invalid_input'));
  await assert.rejects(invalid.api.createInvite('wrong'),code('invalid_input'));
  assert.equal(invalid.calls.length,0);
  const {api}=harness([new Response('token private patient record',{status:403}),[{...planRecord,owner_id:otherId}],[], 'not-a-uuid',true,new Error(token)]);
  await assert.rejects(api.getMedicationPlan(familyId,planId),error=>{
    assert.ok(code('http_error',403)(error)); assert.doesNotMatch(error.message,/private|patient|token/); return true;
  });
  await assert.rejects(api.getMedicationPlan(familyId,planId),code('invalid_response'));
  await assert.rejects(api.deleteMedicationPlan(familyId,planId),code('not_found'));
  await assert.rejects(api.createFamily('Synthetic','Member'),code('invalid_response'));
  await assert.rejects(api.setAllSharing(familyId,otherId,true),code('invalid_response'));
  await assert.rejects(api.listDoseLogs(familyId),error=>{
    assert.ok(code('network_error')(error));assert.doesNotMatch(error.message,/test\.jwt\.secret/);return true;
  });
});

test('opaque native transport never passes bearer or refresh tokens into JavaScript',async()=>{
  const nativeCalls=[];
  const api=createFamivelleApi({
    origin,
    nativeTransport:{
      async getIdentity(configured) {assert.equal(configured,origin);return{userId};},
      async request(input) {
        nativeCalls.push(input);
        return {status:200,body:JSON.stringify(familyId)};
      }
    }
  });
  assert.equal(await api.createFamily('Synthetic','Member'),familyId);
  assert.deepEqual(nativeCalls,[{
    origin,userId,path:'/rest/v1/rpc/fv_create_family',method:'POST',query:'',
    returnRepresentation:false,bodyJson:JSON.stringify({group_title:'Synthetic',my_nickname:'Member'}),
  }]);
  assert.doesNotMatch(JSON.stringify(nativeCalls),/Authorization|accessToken|refreshToken/i);
});

test('family, member, consent and recipient reads are scoped, validated and never write shared rows',async()=>{
  const member={family_id:familyId,user_id:otherId,nickname:'Tester',role:'member'};
  const share={family_id:familyId,owner_id:userId,viewer_id:otherId,kind:'dose_log'};
  const {api,calls}=harness([[{id:familyId,title:'Test family'}],[member],[share],[{...planRecord,owner_id:otherId}],[{...doseRecord,owner_id:otherId}]]);
  assert.deepEqual(await api.listFamilies(),[{id:familyId,title:'Test family'}]);
  assert.deepEqual(await api.listMembers(familyId),[member]);
  assert.deepEqual(await api.listOwnShares(familyId),[{viewer_id:otherId,kind:'dose_log'}]);
  const shared=await api.listSharedMedication(familyId,otherId);
  assert.equal(shared.plans[0].owner_id,otherId);
  assert.equal(shared.logs[0].owner_id,otherId);
  assert.ok(calls.every(c=>c.init.method==='GET'));
  assert.equal(calls[2].url.searchParams.get('owner_id'),'eq.'+userId);
  assert.ok(calls.slice(3).every(c=>c.url.searchParams.get('owner_id')==='eq.'+otherId));
  const bad=harness([[{...share,owner_id:otherId}]]);
  await assert.rejects(bad.api.listOwnShares(familyId),code('invalid_response'));
});

test('account deletion requires explicit true confirmation, sends no account selector and trusts only boolean response',async()=>{
  const {api,calls}=harness([true,false,{}]);
  await assert.rejects(api.deleteOwnAccount(false),code('invalid_input'));
  assert.equal(calls.length,0);
  assert.equal(await api.deleteOwnAccount(true),true);
  assert.equal(await api.deleteOwnAccount(true),false);
  assert.ok(calls.every(c=>c.url.pathname==='/rest/v1/rpc/fv_delete_account'));
  assert.deepEqual(calls.map(c=>c.body),[{confirm_delete:true},{confirm_delete:true}]);
  await assert.rejects(api.deleteOwnAccount(true),code('invalid_response'));
});
