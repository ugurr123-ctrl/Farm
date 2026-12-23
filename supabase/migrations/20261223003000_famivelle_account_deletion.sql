-- Verified deployed account-deletion contract, migration only.
begin;
create or replace function public.fv_delete_account(confirm_delete boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  grp uuid;
  successor uuid;
begin
  if me is null or confirm_delete is distinct from true then
    raise exception 'Account deletion confirmation required';
  end if;
  perform 1 from auth.users where id=me for update;
  if not found then return false; end if;
  for grp in
    select m.family_id from public.fv_members m
    where m.user_id=me and m.role='organizer'
    order by m.family_id
  loop
    perform 1 from public.fv_groups where id=grp for update;
    select m.user_id into successor from public.fv_members m
    where m.family_id=grp and m.user_id<>me order by m.user_id limit 1 for update;
    delete from famivelle_private.invitations where family_id=grp;
    if successor is null then
      delete from public.fv_groups where id=grp;
    else
      delete from public.fv_members where family_id=grp and user_id=me;
      update public.fv_members set role='organizer' where family_id=grp and user_id=successor;
    end if;
  end loop;
  delete from auth.users where id=me;
  return found;
end;
$$;
revoke all on function public.fv_delete_account(boolean) from public, anon, authenticated;
grant execute on function public.fv_delete_account(boolean) to authenticated;
notify pgrst, 'reload schema';
commit;
