begin;
-- A specific, time-limited copy for one recipient, not a window into HealthKit.
-- Access to fv_shares (medications) never confers access to this table.
create table public.fv_measurement_shares (
  family_id uuid not null,
  owner_id uuid not null default auth.uid(),
  viewer_id uuid not null,
  kind text not null check (kind in ('steps','heart_rate','weight','blood_pressure','blood_glucose','temperature')),
  source text not null check (source in ('manual','apple_health')),
  measured_at timestamptz not null check (isfinite(measured_at)),
  value numeric(12,3) not null check (value > -1000000000 and value < 1000000000),
  secondary numeric(12,3),
  shared_at timestamptz not null default transaction_timestamp(),
  expires_at timestamptz not null default transaction_timestamp() + interval '7 days',
  primary key(family_id,owner_id,viewer_id,kind),
  check (owner_id <> viewer_id),
  check (kind = 'temperature' or value >= 0),
  check ((kind = 'blood_pressure' and secondary is not null and secondary >= 0 and secondary < 1000000000)
         or (kind <> 'blood_pressure' and secondary is null)),
  foreign key (family_id,owner_id) references public.fv_members(family_id,user_id) on delete cascade,
  foreign key (family_id,viewer_id) references public.fv_members(family_id,user_id) on delete cascade
);
create index on public.fv_measurement_shares(viewer_id,family_id);
create index on public.fv_measurement_shares(expires_at);

create function famivelle_private.fv_measurement_share_timestamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.measured_at > statement_timestamp() + interval '5 minutes' then
    raise exception 'Measurement time cannot be in the future';
  end if;
  new.shared_at := statement_timestamp();
  new.expires_at := new.shared_at + interval '7 days';
  return new;
end;
$$;
revoke all on function famivelle_private.fv_measurement_share_timestamp() from public, anon, authenticated;
create trigger fv_measurement_share_timestamp before insert or update on public.fv_measurement_shares
for each row execute function famivelle_private.fv_measurement_share_timestamp();

alter table public.fv_measurement_shares enable row level security;
revoke all on public.fv_measurement_shares from public, anon, authenticated;
grant select, delete on public.fv_measurement_shares to authenticated;
grant insert (family_id,viewer_id,kind,source,measured_at,value,secondary)
  on public.fv_measurement_shares to authenticated;
grant update (source,measured_at,value,secondary)
  on public.fv_measurement_shares to authenticated;

create policy measurement_read on public.fv_measurement_shares for select to authenticated
using (owner_id = (select auth.uid()) or (viewer_id = (select auth.uid()) and expires_at > now()));
create policy measurement_insert on public.fv_measurement_shares for insert to authenticated
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy measurement_update on public.fv_measurement_shares for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()) and family_id in (select famivelle_private.my_groups()));
create policy measurement_revoke on public.fv_measurement_shares for delete to authenticated
using (owner_id = (select auth.uid()));

-- Invoke ONLY after displaying the actual reading and recipient and receiving a
-- deliberate confirmation. A new call supersedes that reader's previous copy.
create function public.fv_share_measurement(group_id uuid, recipient_id uuid, metric text, origin text,
                                            recorded_at timestamptz, reading numeric, paired_reading numeric default null)
returns void
language plpgsql security invoker set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or recipient_id is null or recipient_id = me
    or not exists (select 1 from public.fv_members m where m.family_id=group_id and m.user_id=me)
    or not exists (select 1 from public.fv_members m where m.family_id=group_id and m.user_id=recipient_id)
  then raise exception 'Choose another member of this family'; end if;

  insert into public.fv_measurement_shares(family_id,viewer_id,kind,source,measured_at,value,secondary)
  values(group_id,recipient_id,metric,origin,recorded_at,reading,paired_reading)
  on conflict(family_id,owner_id,viewer_id,kind) do update
  set source=excluded.source, measured_at=excluded.measured_at, value=excluded.value, secondary=excluded.secondary;
end;
$$;
revoke all on function public.fv_share_measurement(uuid,uuid,text,text,timestamptz,numeric,numeric) from public, anon, authenticated;
grant execute on function public.fv_share_measurement(uuid,uuid,text,text,timestamptz,numeric,numeric) to authenticated;
commit;
