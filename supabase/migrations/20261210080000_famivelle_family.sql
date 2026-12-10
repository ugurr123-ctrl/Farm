begin;
create schema famivelle_private;
revoke all on schema famivelle_private from public, anon, authenticated;
grant usage on schema famivelle_private to authenticated;

create table public.fv_groups (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  created_at timestamptz not null default now()
);
create table public.fv_members (
  family_id uuid not null references public.fv_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 60),
  role text not null check (role in ('organizer','member')),
  primary key (family_id,user_id)
);
create index on public.fv_members(user_id,family_id);
create unique index on public.fv_members(family_id) where role = 'organizer';

-- Raw tokens never remain in the database. Invitations expire and are single-use.
create table famivelle_private.invitations (
  token_hash bytea primary key,
  family_id uuid not null references public.fv_groups(id) on delete cascade,
  expires_at timestamptz not null
);
alter table famivelle_private.invitations enable row level security;
revoke all on famivelle_private.invitations from public, anon, authenticated;

create table public.fv_shares (
  family_id uuid not null,
  owner_id uuid not null default auth.uid(),
  viewer_id uuid not null,
  kind text not null check (kind in ('medication_plan','dose_log')),
  primary key(family_id,owner_id,viewer_id,kind),
  check (owner_id <> viewer_id),
  foreign key (family_id,owner_id) references public.fv_members(family_id,user_id) on delete cascade,
  foreign key (family_id,viewer_id) references public.fv_members(family_id,user_id) on delete cascade
);
create index on public.fv_shares(viewer_id,family_id);

create table public.fv_medication_plans (
  id uuid not null default gen_random_uuid(),
  family_id uuid not null,
  owner_id uuid not null default auth.uid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  medication_label text not null default '' check (char_length(medication_label) <= 120),
  schedule_type text not null check (schedule_type in ('daily','custom_days','as_needed')),
  times time[] not null check (cardinality(times) <= 12 and array_position(times,null) is null),
  weekdays smallint[] not null default '{}' check (cardinality(weekdays) <= 7 and weekdays <@ array[0,1,2,3,4,5,6]::smallint[]),
  check ((schedule_type <> 'as_needed' and cardinality(times) > 0) or (schedule_type = 'as_needed' and cardinality(times) = 0)),
  check (schedule_type <> 'custom_days' or cardinality(weekdays) > 0),
  primary key (family_id,owner_id,id),
  foreign key (family_id,owner_id) references public.fv_members(family_id,user_id) on delete cascade
);
create table public.fv_dose_logs (
  id uuid not null default gen_random_uuid(),
  family_id uuid not null,
  owner_id uuid not null default auth.uid(),
  plan_id uuid not null,
  local_day date not null,
  scheduled_at time not null,
  status text not null check (status in ('taken','skipped')),
  recorded_at timestamptz not null default now(),
  primary key(family_id,owner_id,id),
  unique(family_id,owner_id,plan_id,local_day,scheduled_at),
  foreign key (family_id,owner_id,plan_id) references public.fv_medication_plans(family_id,owner_id,id) on delete cascade
);

create function famivelle_private.my_groups() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select family_id from public.fv_members where user_id = (select auth.uid())
$$;
revoke all on function famivelle_private.my_groups() from public, anon, authenticated;
grant execute on function famivelle_private.my_groups() to authenticated;

alter table public.fv_groups enable row level security;
alter table public.fv_members enable row level security;
alter table public.fv_shares enable row level security;
alter table public.fv_medication_plans enable row level security;
alter table public.fv_dose_logs enable row level security;
revoke all on public.fv_groups, public.fv_members, public.fv_shares, public.fv_medication_plans, public.fv_dose_logs from public, anon, authenticated;
grant select on public.fv_groups, public.fv_members to authenticated;
grant select, insert, delete on public.fv_shares to authenticated;
grant select, insert, update, delete on public.fv_medication_plans, public.fv_dose_logs to authenticated;

create policy roster_group_select on public.fv_groups for select to authenticated
using (id in (select famivelle_private.my_groups()));
create policy roster_member_select on public.fv_members for select to authenticated
using (family_id in (select famivelle_private.my_groups()));

create policy entitlement_select on public.fv_shares for select to authenticated
using (owner_id = (select auth.uid()) or viewer_id = (select auth.uid()));
create policy entitlement_insert on public.fv_shares for insert to authenticated
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy entitlement_delete on public.fv_shares for delete to authenticated
using (owner_id = (select auth.uid()) or viewer_id = (select auth.uid()));

create policy plan_read on public.fv_medication_plans for select to authenticated
using (owner_id = (select auth.uid()) or exists (
  select 1 from public.fv_shares s
  where s.family_id = fv_medication_plans.family_id and s.owner_id = fv_medication_plans.owner_id
    and s.viewer_id = (select auth.uid()) and s.kind = 'medication_plan'
));
create policy plan_write on public.fv_medication_plans for insert to authenticated
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy plan_edit on public.fv_medication_plans for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy plan_delete on public.fv_medication_plans for delete to authenticated using (owner_id = (select auth.uid()));

create policy log_read on public.fv_dose_logs for select to authenticated
using (owner_id = (select auth.uid()) or exists (
  select 1 from public.fv_shares s
  where s.family_id = fv_dose_logs.family_id and s.owner_id = fv_dose_logs.owner_id
    and s.viewer_id = (select auth.uid()) and s.kind = 'dose_log'
));
create policy log_write on public.fv_dose_logs for insert to authenticated
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy log_edit on public.fv_dose_logs for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy log_delete on public.fv_dose_logs for delete to authenticated using (owner_id = (select auth.uid()));

create function public.fv_create_family(group_title text, my_nickname text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid; me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign-in required'; end if;
  insert into public.fv_groups(title) values (btrim(group_title)) returning id into new_id;
  insert into public.fv_members(family_id,user_id,nickname,role)
    values (new_id,me,btrim(my_nickname),'organizer');
  return new_id;
end;
$$;
create function public.fv_create_invite(group_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare token text;
begin
  if not exists(select 1 from public.fv_members where family_id=group_id and user_id=auth.uid() and role='organizer')
    then raise exception 'Organizer required'; end if;
  -- Serialize creation for this family; bound outstanding links and remove expired links.
  perform 1 from public.fv_groups where id=group_id for update;
  delete from famivelle_private.invitations where family_id=group_id and expires_at<=now();
  if (select count(*) from famivelle_private.invitations where family_id=group_id) >= 10
    then raise exception 'Too many active invitations'; end if;
  token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into famivelle_private.invitations(token_hash,family_id,expires_at)
    values (sha256(convert_to(token,'UTF8')),group_id,now()+interval '48 hours');
  return token;
end;
$$;
create function public.fv_accept_invite(invitation text,my_nickname text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare family uuid; me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign-in required'; end if;
  if invitation is null or invitation !~ '^[0-9a-f]{64}$' then raise exception 'Invalid or expired invitation'; end if;
  delete from famivelle_private.invitations
    where token_hash=sha256(convert_to(invitation,'UTF8')) and expires_at>now()
    returning family_id into family;
  if family is null then raise exception 'Invalid or expired invitation'; end if;
  if exists (select 1 from public.fv_members where family_id=family and user_id=me)
    then raise exception 'Already in this family'; end if;
  insert into public.fv_members(family_id,user_id,nickname,role)
    values (family,me,btrim(my_nickname),'member');
  return family;
end;
$$;
create function public.fv_leave_family(group_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fv_members where family_id=group_id and user_id=auth.uid() and role='member';
  return found;
end;
$$;
revoke all on function public.fv_create_family(text,text), public.fv_create_invite(uuid), public.fv_accept_invite(text,text), public.fv_leave_family(uuid) from public, anon, authenticated;
grant execute on function public.fv_create_family(text,text), public.fv_create_invite(uuid), public.fv_accept_invite(text,text), public.fv_leave_family(uuid) to authenticated;
commit;
