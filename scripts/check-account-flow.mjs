import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {createServer} from 'vite';
const base = 'http://127.0.0.1:39155';
process.env.VITE_FAMIVELLE_ACCOUNT_TEST = '1';
process.env.VITE_FAMIVELLE_AUTH_URL = base;
process.env.VITE_FAMIVELLE_ANON_KEY = 'browser-fixture-only';
const requests = [];
const fixture = {name:'test-only-auth-fixture',configureServer(server){
  server.middlewares.use(async (req,res,next)=>{
    if (!req.url.startsWith('/auth/v1/')) return next();
    const chunks=[]; for await (const c of req) chunks.push(c);
    const body=chunks.length?JSON.parse(Buffer.concat(chunks)):null;
    requests.push({path:req.url,body});
    res.setHeader('Content-Type','application/json');
    if (req.url.endsWith('/verify')) {
      if (body.token!=='123456') {res.statusCode=400; return res.end('{}');}
      const last=body.email.startsWith('new')?'a':'b';
      return res.end(JSON.stringify({access_token:'fixture',user:{email_confirmed_at:'2026-12-11T17:00:00Z',id:'b961d8eb-51c6-4ebd-8eb4-c6f3c1903b7'+last}}));
    }
    res.end('{}');
  });
}};
const server = await createServer({plugins:[fixture],server:{host:'127.0.0.1',port:39155,strictPort:true}});
const dir = await mkdtemp(join(tmpdir(),'famivelle-test-'));
await server.listen();
const browser=spawn(process.env.CHROMIUM || 'chromium',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=39156','--window-size=390,844','--lang=en-US','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
let socket;
async function until(fn,msg) { let last; for(let i=0;i<120;i++){try{last=await fn(); if(last)return last;}catch(e){last=e;} await pause(100);} throw Error(msg+' '+String(last)); }
try {
  const [target]=await until(async()=>{const r=await fetch('http://127.0.0.1:39156/json/list');return (await r.json()).filter(x=>x.type==='page');},'Chromium not ready');
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail;});
  const waiting=new Map();let seq=0;
  socket.onmessage=e=>{const m=JSON.parse(e.data);if(waiting.has(m.id)){waiting.get(m.id)(m);waiting.delete(m.id);}};
  const send=(method,params)=>new Promise((ok,fail)=>{const id=++seq;waiting.set(id,m=>m.error?fail(m.error):ok(m.result));socket.send(JSON.stringify({id,method,params}));});
  await send('Page.navigate',{url:base});
  const js=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true}); if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const h=(title)=>until(()=>js(`Array.from(document.querySelectorAll('h1')).some(x=>x.textContent.trim()===${JSON.stringify(title)})`),title);
  const click=(label)=>until(()=>js(`(()=>{const n=[...document.querySelectorAll('button,summary')].find(e=>!e.disabled&&e.textContent.trim()===${JSON.stringify(label)});if(!n)return false;n.click();return true})()`),label);
  const input=(selector,value)=>until(()=>js(`(()=>{const n=document.querySelector(${JSON.stringify(selector)});if(!n)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(n,${JSON.stringify(value)});n.dispatchEvent(new Event('input',{bubbles:true}));return true})()`),selector);
  await h('Sign in');
  await click('Create account');
  await h('Create account');
  await input('input[type=email]','new@example.test');await click('Email me a code');
  await h('Enter code');
  await input('input[inputmode=numeric]','999999');await click('Verify code');
  await until(()=>js("document.querySelector('[role=alert]')?.textContent.includes('Check the code')"),'invalid code');
  await input('input[inputmode=numeric]','123456');await click('Verify code');
  await h('Choose your plan'); assert.equal(requests[0].body.create_user,true);
  assert.equal(await js("document.querySelectorAll('input[name=plan]').length"),3);
  await js("document.querySelectorAll('input[name=plan]')[1].click()");
  await click('Continue');
  await until(()=>js("document.body.innerText.includes('1 of 2') && !document.body.innerText.includes('Choose your plan')"), 'Profile setup');
  assert.equal(await js("Object.keys(localStorage).filter(k=>k.endsWith(':selected-plan-v1')).map(k=>localStorage[k]).join()"),'family');
  await input('input[placeholder^="e.g., Selin"]','Fictional Alex');
  await click('Continue');await click('Start with Famivelle');await h('Who is using Famivelle?');
  assert.equal(await js("!!document.querySelector('button[aria-label=\"Fictional Alex\"]')"),true);
  await until(()=>js(`(()=>{const b=document.querySelector('button[aria-label="Fictional Alex"]');if(!b)return false;b.click();return true;})()`),'select profile');
  await until(()=>js("document.body.innerText.includes('Today’s profile')"),'personal today');
  await click('Health');await h('Family health');
  assert.equal(await js("document.body.innerText.includes('Read only')"),true);
  await click('Account');await click('Sign out');await h('Sign in');
  await input('input[type=email]','other@example.test');await click('Email me a code');
  await h('Enter code');
  await input('input[inputmode=numeric]','123456');await click('Verify code');
  await h('Choose your plan');
  assert.equal(requests.find(x=>x.body?.email==='other@example.test').body.create_user,false);
  assert.equal(await js("document.querySelectorAll('input[name=plan]')[0].checked"),true);
  console.log('PASS: signup, invalid OTP, verification, plan → profile, sign-out, isolated second account (fixture, no email or payment)');
} finally {
  socket?.close();browser.kill();await server.close();await pause(500);await rm(dir,{recursive:true,force:true});
}
