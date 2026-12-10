begin;
-- This switch affects the caller's records for one named recipient. It does not
-- make the organizer a reader, enable a group-wide default, or copy device data.
create function public.fv_set_all_sharing(group_id uuid, recipient_id uuid, enabled boolean)
returns void
language plpgsql security invoker set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or recipient_id is null or recipient_id = me or enabled is null
    or not exists (select 1 from public.fv_members m where m.family_id = group_id and m.user_id = me)
    or not exists (select 1 from public.fv_members m where m.family_id = group_id and m.user_id = recipient_id)
  then
    raise exception 'Choose another member of this family';
  end if;
  -- Serialize competing bulk requests for the same permission pair.
  perform pg_advisory_xact_lock(hashtextextended(group_id::text || me::text || recipient_id::text, 0));
  if enabled then
    -- Enumerate explicitly: adding data categories in the future must not extend old consent.
    insert into public.fv_shares (family_id, owner_id, viewer_id, kind) values
      (group_id, me, recipient_id, 'medication_plan'),
      (group_id, me, recipient_id, 'dose_log')
      on conflict (family_id, owner_id, viewer_id, kind) do nothing;
  else
    delete from public.fv_shares s
    where s.family_id = group_id and s.owner_id = me and s.viewer_id = recipient_id;
  end if;
end;
$$;
revoke all on function public.fv_set_all_sharing(uuid,uuid,boolean) from public, anon, authenticated;
grant execute on function public.fv_set_all_sharing(uuid,uuid,boolean) to authenticated;
commit;
