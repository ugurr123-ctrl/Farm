// Install @electric-sql/pglite in an isolated test directory. Set PGLITE_MODULE to
// its dist/index.js file URL (or install it in this checkout for local QA only).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const db = new PGlite();
const one = async (sql, args=[]) => (await db.query(sql,args)).rows[0]?.value;
const actors = ['a','b','c','d'].map(a=>a.repeat(8)+'-'+a.repeat(4)+'-'+a.repeat(4)+'-'+a.repeat(4)+'-'+a.repeat(12));
const [organizer, parent, outsider, relative] = actors;
await db.exec(`
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  grant usage on schema auth to authenticated;
`);
for(const actor of actors) await db.query('insert into auth.users values ($1)',[actor]);
await db.exec(await readFile(new URL('../migrations/20261210080000_famivelle_family.sql',import.meta.url),'utf8'));
async function act(user) {
  await db.exec('reset role; set role authenticated');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);
}
async function rows(table) { return Number(await one('select count(*) as value from public.'+table)); }
await db.exec('set role anon');
await assert.rejects(() => rows('fv_groups'), /permission denied/);
await act(organizer);
const group = await one("select public.fv_create_family('Fictional family','Organizer') as value");
const invite1 = await one("select public.fv_create_invite($1) as value",[group]);
const invite2 = await one("select public.fv_create_invite($1) as value",[group]);
const expired = await one("select public.fv_create_invite($1) as value",[group]);
await db.exec('reset role');
await db.query("update famivelle_private.invitations set expires_at = now() - interval '1 hour' where token_hash=sha256(convert_to($1,'UTF8'))",[expired]);
await act(outsider);
assert.equal(await rows('fv_groups'),0);
await assert.rejects(()=>one("select public.fv_accept_invite($1,'Outsider') as value",[expired]),/Invalid or expired invitation/);
await act(parent);
assert.equal(await one("select public.fv_accept_invite($1,'Parent') as value",[invite1]),group);
assert.equal(await rows('fv_members'),2);
await assert.rejects(()=>one("select public.fv_create_invite($1) as value",[group]),/Organizer required/);
const plan = await one("insert into public.fv_medication_plans(family_id,name,schedule_type,times) values ($1,'Fictional medicine','daily',array['08:00'::time]) returning id as value",[group]);
await db.query("insert into public.fv_dose_logs(family_id,plan_id,local_day,scheduled_at,status) values($1,$2,'2026-12-10','08:00','taken')",[group,plan]);
await act(relative);
await assert.rejects(()=>one("select public.fv_accept_invite($1,'Relative') as value",[invite1]),/Invalid or expired invitation/);
await one("select public.fv_accept_invite($1,'Relative') as value",[invite2]);
assert.equal(await rows('fv_medication_plans'),0);
await act(organizer);
assert.equal(await rows('fv_medication_plans'),0);
assert.equal(await rows('fv_dose_logs'),0);
await assert.rejects(()=>db.query("insert into public.fv_shares(family_id,owner_id,viewer_id,kind) values($1,$2,$3,'medication_plan')",[group,parent,organizer]),/row-level security/);
await act(parent);
await db.query("insert into public.fv_shares(family_id,viewer_id,kind) values($1,$2,'medication_plan')",[group,organizer]);
await act(organizer);
assert.equal(await rows('fv_medication_plans'),1);
assert.equal(await rows('fv_dose_logs'),0);
assert.equal((await db.query("update public.fv_medication_plans set name='Changed'")).affectedRows,0);
await act(relative);
assert.equal(await rows('fv_medication_plans'),0);
await act(parent);
await assert.rejects(()=>db.query("insert into public.fv_shares(family_id,viewer_id,kind) values($1,$2,'medication_plan')",[group,outsider]),/foreign key/);
await db.query("delete from public.fv_shares where family_id=$1 and viewer_id=$2",[group,organizer]);
await act(organizer);
assert.equal(await rows('fv_medication_plans'),0);
await act(parent);
await db.query("insert into public.fv_shares(family_id,viewer_id,kind) values($1,$2,'dose_log')",[group,relative]);
await act(relative);
assert.equal(await rows('fv_dose_logs'),1);
assert.equal(await rows('fv_medication_plans'),0);
assert.equal(await one("select public.fv_leave_family($1) as value",[group]),true);
assert.equal(await rows('fv_groups'),0);
assert.equal(await rows('fv_dose_logs'),0);
await db.exec('reset role');
assert.equal(await rows('fv_shares'),0);
await db.close();
console.log('Family authorization scenario passed: anonymous and outsider isolation, expired and reused tokens, independent read-only grants, revocation, and leave.');
