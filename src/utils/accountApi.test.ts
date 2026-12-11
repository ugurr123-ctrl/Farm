import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createAccountApi,AccountError} from './accountApi';
import {appStorage,eraseAccountStorage,setAccountScope} from './accountScope';
const id = 'c961d8eb-51c6-4ebd-8eb4-c6f3c1903b7a';
const fixture = {user: {id, email_confirmed_at: new Date().toISOString()}, access_token:'test-only', refresh_token:'do-not-retain'};

test('separates sign-up and sign-in; uses only a verified server identity',async () => {
  const paths: string[] = [], payloads: unknown[] = [];
  const api = createAccountApi('https://example.test','anon', async (url, init) => {
    paths.push(String(url));payloads.push(JSON.parse(init?.body as string));
    return Response.json(String(url).endsWith('/verify') ? fixture : {});
  });
  await api.sendCode(' person@example.test ',false);
  await api.sendCode(' person@example.test ',true);
  assert.deepEqual(await api.verifyCode('person@example.test','123456'),{id,accessToken:'test-only'});
  assert.deepEqual(payloads,[{email:'person@example.test',create_user:false},{email:'person@example.test',create_user:true},{email:'person@example.test',token:'123456',type:'email'}]);
  assert.ok(paths.every(path=>path.startsWith('https://example.test/auth/v1/')));
});

test('bad and unverified codes cannot enter; rate limits propagate',async () => {
  let requests = 0;
  const api = createAccountApi('https://example.test','anon',async()=>{requests++;return Response.json({...fixture,user:{id}});});
  await assert.rejects(api.verifyCode('person@example.test','12ab56'), AccountError);
  assert.equal(requests,0);
  await assert.rejects(api.verifyCode('person@example.test','123456'), AccountError);
  const limited = createAccountApi('https://example.test','anon',async()=>new Response(null,{status:429}));
  await assert.rejects(limited.sendCode('person@example.test',true), {status:429});
});

test('uses HTTPS and prevents cross-origin redirects and ambient credentials',async () => {
  assert.throws(()=>createAccountApi('http://example.test','anon'));
  assert.throws(()=>createAccountApi('https://u:p@example.test','anon'));
  const api = createAccountApi('https://example.test','anon',async(url,init)=>{
    assert.equal(String(url),'https://example.test/rest/v1/rpc/fv_delete_own_account');
    assert.equal(init?.redirect,'error');assert.equal(init?.credentials,'omit');
    assert.equal(new Headers(init?.headers).get('authorization'),'Bearer test-token');
    return new Response(null,{status:204});
  });
  await api.deleteAccount({id,accessToken:'test-token'});
});

test('isolates plans and records across accounts and leaves legacy records intact', () => {
  const map = new Map<string,string>();
  const storage = {
    getItem:(k:string)=>map.get(k)??null, setItem:(k:string,v:string)=>{map.set(k,v);},
    removeItem:(k:string)=>{map.delete(k);}, get length(){return map.size;},
    key:(i:number)=>[...map.keys()][i]??null,clear:()=>map.clear(),
  };
  Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
  appStorage.setItem('state','legacy');
  setAccountScope(id);appStorage.setItem('state','first account');appStorage.setItem('plan','family');
  setAccountScope('other');assert.equal(appStorage.getItem('state'),null);appStorage.setItem('state','other account');assert.equal(appStorage.getItem('plan'),null);
  eraseAccountStorage(id,storage);
  assert.equal(appStorage.getItem('state'),'other account');
  setAccountScope(id);assert.equal(appStorage.getItem('state'),null);assert.equal(appStorage.getItem('plan'),null);
  setAccountScope(null);assert.equal(appStorage.getItem('state'),'legacy');
});
