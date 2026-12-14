-- 0001_initial_schema.sql
-- Core schema for Our Little World

create extension if not exists pgcrypto;

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  name text,
  relationship_start_date date,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  couple_id uuid references public.couples(id) on delete set null,
  display_name text not null default '',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couple_invitations (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  memory_date date not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  storage_path text not null,
  thumbnail_path text,
  mime_type text not null,
  width integer,
  height integer,
  file_size_bytes bigint,
  caption text,
  location_name text,
  latitude double precision,
  longitude double precision,
  taken_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  description text,
  cover_photo_id uuid references public.photos(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.album_memories (
  album_id uuid not null references public.albums(id) on delete cascade,
  memory_id uuid not null references public.memories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (album_id, memory_id)
);

create table if not exists public.special_dates (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  event_date date not null,
  repeat_yearly boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_profiles_couple_id on public.profiles(couple_id);
create index if not exists idx_memories_couple_date on public.memories(couple_id, memory_date desc);
create index if not exists idx_photos_couple_memory on public.photos(couple_id, memory_id);
create index if not exists idx_photos_couple_coords
  on public.photos(couple_id, latitude, longitude)
  where latitude is not null and longitude is not null;
create index if not exists idx_albums_couple_id on public.albums(couple_id);
create index if not exists idx_special_dates_couple_id on public.special_dates(couple_id);

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_memories_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

create trigger trg_albums_updated_at
  before update on public.albums
  for each row execute function public.set_updated_at();

create trigger trg_special_dates_updated_at
  before update on public.special_dates
  for each row execute function public.set_updated_at();

-- Auto-create profile on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enforce photos.couple_id matches memories.couple_id
create or replace function public.sync_photo_couple_id()
returns trigger
language plpgsql
as $$
declare
  v_couple_id uuid;
begin
  select couple_id into v_couple_id
  from public.memories
  where id = new.memory_id;

  if v_couple_id is null then
    raise exception 'Referenced memory does not exist';
  end if;

  new.couple_id := v_couple_id;
  return new;
end;
$$;

create trigger trg_photos_sync_couple_id
  before insert or update of memory_id on public.photos
  for each row execute function public.sync_photo_couple_id();
