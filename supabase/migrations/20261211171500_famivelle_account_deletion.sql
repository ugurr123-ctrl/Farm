begin;
-- The caller can delete only their own verified account, after a recent sign-in.
-- Do not silently destroy a multi-member group or other people's records.
create function public.fv_delete_own_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
  caller_session uuid := (auth.jwt()->>'session_id')::uuid;
begin
  if caller is null or not exists (
    select 1 from auth.sessions s
    join auth.users u on u.id = s.user_id
    where s.id = caller_session and s.user_id = caller
      and u.email_confirmed_at is not null
      and s.created_at >= now() - interval '10 minutes'
  ) then
    raise insufficient_privilege using message = 'Recent sign-in required';
  end if;
  -- Serialize membership changes during the final check and account deletion.
  lock table public.fv_members in share row exclusive mode;
  if exists (
    select 1 from public.fv_members owner
    join public.fv_members another on another.family_id = owner.family_id
      and another.user_id <> caller
    where owner.user_id = caller and owner.role = 'organizer'
  ) then
    raise sqlstate 'PT409' using message = 'Transfer or close owned family first';
  end if;
  delete from public.fv_groups g where exists (
    select 1 from public.fv_members m where m.family_id = g.id
      and m.user_id = caller and m.role = 'organizer'
  );
  delete from auth.users where id = caller;
end;
$$;
revoke all on function public.fv_delete_own_account() from public, anon, authenticated;
grant execute on function public.fv_delete_own_account() to authenticated;
commit;
