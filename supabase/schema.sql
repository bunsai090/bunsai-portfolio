-- Supabase Schema for Bunsai Portfolio CMS
-- Run this entire script inside the Supabase SQL Editor.

create extension if not exists pgcrypto;

-- 1. Site Profile (singleton row id = 1)
create table if not exists public.site_profile (
  id integer primary key default 1 check (id = 1),
  full_name text not null,
  short_name text not null,
  handle text not null,
  brand text not null,
  role text not null,
  location text not null,
  district text not null default '',
  time_zone text not null default 'Asia/Manila',
  education_short text not null default '',
  availability text not null default '',
  tagline text not null default '',
  about_paragraphs jsonb not null default '[]'::jsonb,
  interests jsonb not null default '[]'::jsonb,
  portrait_hero_url text not null default '',
  portrait_about_url text not null default '',
  resume_url text not null default '',
  email text not null default '',
  phone text not null default '',
  socials jsonb not null default '[]'::jsonb,
  current_focus jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  category text not null default '',
  year text not null default '',
  featured boolean not null default false,
  summary text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  stack jsonb not null default '[]'::jsonb,
  repo_url text,
  repo_label text,
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Experience & Education
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  organization text not null,
  period text not null,
  current boolean not null default false,
  summary text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Technical Skill Groups
create table if not exists public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  items jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Certifications
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  date text not null default '',
  credential_code text,
  description text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.site_profile enable row level security;
alter table public.projects enable row level security;
alter table public.experiences enable row level security;
alter table public.skill_groups enable row level security;
alter table public.certificates enable row level security;

-- Public Read Policies (visitors can view portfolio data)
drop policy if exists "Public can read site_profile" on public.site_profile;
create policy "Public can read site_profile"
  on public.site_profile for select
  using (true);

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  using (true);

drop policy if exists "Public can read experiences" on public.experiences;
create policy "Public can read experiences"
  on public.experiences for select
  using (true);

drop policy if exists "Public can read skill_groups" on public.skill_groups;
create policy "Public can read skill_groups"
  on public.skill_groups for select
  using (true);

drop policy if exists "Public can read certificates" on public.certificates;
create policy "Public can read certificates"
  on public.certificates for select
  using (true);

-- Admin-only Write Policies (locked strictly to the owner's email)
-- IMPORTANT: If you use a different email for Supabase Auth login, replace
-- 'bunsai090saporno@gmail.com' below before running in the SQL Editor.

drop policy if exists "Authenticated can write site_profile" on public.site_profile;
create policy "Authenticated can write site_profile"
  on public.site_profile for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com');

drop policy if exists "Authenticated can write projects" on public.projects;
create policy "Authenticated can write projects"
  on public.projects for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com');

drop policy if exists "Authenticated can write experiences" on public.experiences;
create policy "Authenticated can write experiences"
  on public.experiences for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com');

drop policy if exists "Authenticated can write skill_groups" on public.skill_groups;
create policy "Authenticated can write skill_groups"
  on public.skill_groups for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com');

drop policy if exists "Authenticated can write certificates" on public.certificates;
create policy "Authenticated can write certificates"
  on public.certificates for all
  to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com');

-- Storage Bucket for Portraits, Project Screenshots, Certificates & Resume PDF
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio media" on storage.objects;
create policy "Public can view portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Authenticated can upload portfolio media" on storage.objects;
create policy "Authenticated can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com'
  );

drop policy if exists "Authenticated can update portfolio media" on storage.objects;
create policy "Authenticated can update portfolio media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com'
  )
  with check (
    bucket_id = 'portfolio-media'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com'
  );

drop policy if exists "Authenticated can delete portfolio media" on storage.objects;
create policy "Authenticated can delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'bunsai090saporno@gmail.com'
  );
