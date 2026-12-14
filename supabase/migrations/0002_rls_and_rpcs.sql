-- 0002_rls_and_rpcs.sql
-- Row Level Security policies and atomic couple-pairing RPCs

create or replace function public.get_my_couple_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select couple_id from public.profiles where id = auth.uid();
$$;

alter table public.couples enable row level security;
alter table public.profiles enable row level security;
alter table public.couple_invitations enable row level security;
alter table public.memories enable row level security;
alter table public.photos enable row level security;
alter table public.albums enable row level security;
alter table public.album_memories enable row level security;
alter table public.special_dates enable row level security;

-- profiles
create policy "profiles_select_self_or_partner"
  on public.profiles for select
  to authenticated
  using (
    id = (select auth.uid())
    or (couple_id is not null and couple_id = public.get_my_couple_id())
  );

create policy "profiles_update_self_only"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and couple_id is not distinct from public.get_my_couple_id()
  );

-- couples
create policy "couples_select_member"
  on public.couples for select
  to authenticated
  using (id = public.get_my_couple_id());

create policy "couples_update_member"
  on public.couples for update
  to authenticated
  using (id = public.get_my_couple_id())
  with check (id = public.get_my_couple_id());

-- couple_invitations (read-only for members; mutations via RPC)
create policy "invitations_select_member"
  on public.couple_invitations for select
  to authenticated
  using (couple_id = public.get_my_couple_id());

-- memories
create policy "memories_member_all"
  on public.memories for all
  to authenticated
  using (couple_id = public.get_my_couple_id())
  with check (couple_id = public.get_my_couple_id());

-- photos
create policy "photos_member_all"
  on public.photos for all
  to authenticated
  using (couple_id = public.get_my_couple_id())
  with check (couple_id = public.get_my_couple_id());

-- albums
create policy "albums_member_all"
  on public.albums for all
  to authenticated
  using (couple_id = public.get_my_couple_id())
  with check (couple_id = public.get_my_couple_id());

-- album_memories
create policy "album_memories_member_all"
  on public.album_memories for all
  to authenticated
  using (
    exists (
      select 1 from public.albums a
      where a.id = album_id and a.couple_id = public.get_my_couple_id()
    )
    and exists (
      select 1 from public.memories m
      where m.id = memory_id and m.couple_id = public.get_my_couple_id()
    )
  )
  with check (
    exists (
      select 1 from public.albums a
      where a.id = album_id and a.couple_id = public.get_my_couple_id()
    )
    and exists (
      select 1 from public.memories m
      where m.id = memory_id and m.couple_id = public.get_my_couple_id()
    )
  );

-- special_dates
create policy "special_dates_member_all"
  on public.special_dates for all
  to authenticated
  using (couple_id = public.get_my_couple_id())
  with check (couple_id = public.get_my_couple_id());

-- Atomic RPCs
create or replace function public.create_couple_space(
  p_name text default 'Our Little World'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing_couple uuid;
  v_couple_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select couple_id into v_existing_couple
  from public.profiles
  where id = v_user_id
  for update;

  if v_existing_couple is not null then
    raise exception 'User already belongs to a couple space';
  end if;

  insert into public.couples (name, created_by)
  values (nullif(trim(p_name), ''), v_user_id)
  returning id into v_couple_id;

  update public.profiles
  set couple_id = v_couple_id
  where id = v_user_id;

  return v_couple_id;
end;
$$;

create or replace function public.create_couple_invitation(
  p_ttl_hours integer default 48
)
returns table(
  invitation_id uuid,
  raw_token text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_couple_id uuid;
  v_member_count integer;
  v_raw_token text;
  v_token_hash text;
  v_expires_at timestamptz;
  v_inv_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select couple_id into v_couple_id
  from public.profiles
  where id = v_user_id;

  if v_couple_id is null then
    raise exception 'Create a couple space before inviting a partner';
  end if;

  select count(*) into v_member_count
  from public.profiles
  where couple_id = v_couple_id;

  if v_member_count >= 2 then
    raise exception 'Couple space already has two members';
  end if;

  v_raw_token := encode(gen_random_bytes(24), 'hex');
  v_token_hash := encode(digest(v_raw_token, 'sha256'), 'hex');
  v_expires_at := now() + make_interval(hours => greatest(1, least(p_ttl_hours, 168)));

  insert into public.couple_invitations (couple_id, token_hash, created_by, expires_at)
  values (v_couple_id, v_token_hash, v_user_id, v_expires_at)
  returning id into v_inv_id;

  return query select v_inv_id, v_raw_token, v_expires_at;
end;
$$;

create or replace function public.accept_couple_invitation(
  p_raw_token text
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing_couple uuid;
  v_token_hash text;
  v_inv record;
  v_member_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select couple_id into v_existing_couple
  from public.profiles
  where id = v_user_id
  for update;

  if v_existing_couple is not null then
    raise exception 'User already belongs to a couple space';
  end if;

  v_token_hash := encode(digest(trim(p_raw_token), 'sha256'), 'hex');

  select * into v_inv
  from public.couple_invitations
  where token_hash = v_token_hash
  for update;

  if not found then
    raise exception 'Invalid invitation code';
  end if;

  if v_inv.used_at is not null then
    raise exception 'Invitation code has already been used';
  end if;

  if v_inv.expires_at <= now() then
    raise exception 'Invitation code has expired';
  end if;

  -- Lock the couple row to serialize concurrent joins
  perform 1 from public.couples where id = v_inv.couple_id for update;

  select count(*) into v_member_count
  from public.profiles
  where couple_id = v_inv.couple_id;

  if v_member_count >= 2 then
    raise exception 'Couple space already has two members';
  end if;

  update public.couple_invitations
  set used_at = now(), used_by = v_user_id
  where id = v_inv.id;

  update public.profiles
  set couple_id = v_inv.couple_id
  where id = v_user_id;

  return v_inv.couple_id;
end;
$$;

revoke all on function public.get_my_couple_id() from public, anon;
grant execute on function public.get_my_couple_id() to authenticated;
revoke all on function public.create_couple_space(text) from public, anon;
grant execute on function public.create_couple_space(text) to authenticated;
revoke all on function public.create_couple_invitation(integer) from public, anon;
grant execute on function public.create_couple_invitation(integer) to authenticated;
revoke all on function public.accept_couple_invitation(text) from public, anon;
grant execute on function public.accept_couple_invitation(text) to authenticated;
