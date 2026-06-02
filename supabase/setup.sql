-- Run this once in Supabase Dashboard > SQL Editor.
-- Enable Anonymous Sign-Ins in Authentication > Providers before using the app.

create table if not exists public.child_profiles (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  age text not null,
  body_type text not null,
  disability text not null,
  communication text not null,
  mobility text not null,
  behavioral text not null,
  calming_notes text not null default '',
  avoid_notes text not null default '',
  allergies text not null default '',
  guardian_name text not null,
  guardian_phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe to run again when upgrading an existing SafeChild table.
alter table public.child_profiles add column if not exists photo_data text not null default '';
alter table public.child_profiles add column if not exists photo_path text not null default '';
alter table public.child_profiles add column if not exists secondary_guardian_name text not null default '';
alter table public.child_profiles add column if not exists secondary_guardian_phone text not null default '';
alter table public.child_profiles add column if not exists emergency_phone text not null default '';
alter table public.child_profiles add column if not exists consent_accepted boolean not null default false;

alter table public.child_profiles enable row level security;

drop policy if exists "Device owners can view child profiles" on public.child_profiles;
create policy "Device owners can view child profiles"
on public.child_profiles for select
to authenticated
using ((select auth.uid()) = owner_id);

drop policy if exists "Device owners can create child profiles" on public.child_profiles;
create policy "Device owners can create child profiles"
on public.child_profiles for insert
to authenticated
with check ((select auth.uid()) = owner_id);

drop policy if exists "Device owners can update child profiles" on public.child_profiles;
create policy "Device owners can update child profiles"
on public.child_profiles for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

drop policy if exists "Device owners can delete child profiles" on public.child_profiles;
create policy "Device owners can delete child profiles"
on public.child_profiles for delete
to authenticated
using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.child_profiles to authenticated;

-- Child photos are private. The first folder is always the anonymous device owner's ID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'child-profile-photos',
  'child-profile-photos',
  false,
  750000,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Device owners can view child photos" on storage.objects;
create policy "Device owners can view child photos"
on storage.objects for select
to authenticated
using (
  bucket_id = 'child-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "Device owners can create child photos" on storage.objects;
create policy "Device owners can create child photos"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'child-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "Device owners can update child photos" on storage.objects;
create policy "Device owners can update child photos"
on storage.objects for update
to authenticated
using (
  bucket_id = 'child-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'child-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "Device owners can delete child photos" on storage.objects;
create policy "Device owners can delete child photos"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'child-profile-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
