-- ============================================================================
-- Migration 001: Initial Portfolio Schema, Constraints, Indexes, RLS & Storage
-- Target: Supabase PostgreSQL
-- ============================================================================

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Server-controlled Admin authorization check (reads app_metadata.role ONLY)
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- ============================================================================
-- 1. profiles (singleton profile & academic record)
-- ============================================================================
create table if not exists public.profiles (
  id text primary key default 'default',
  full_name text not null,
  professional_title text not null,
  headline text not null default 'Building. Learning. Improving.',
  hero_intro text not null default '',
  about text not null,
  profile_image_url text,
  profile_image_path text,
  college text not null,
  degree text not null,
  branch text not null,
  affiliation text not null default 'Affiliated with AKTU',
  current_year text not null,
  graduation_year text not null,
  location text not null default '',
  contact_email text not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. skills
-- ============================================================================
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Programming Languages', 'Frontend', 'Tools')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint skills_name_category_unique unique (name, category)
);

create index if not exists idx_skills_display_order on public.skills (display_order asc);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
before update on public.skills
for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. projects
-- ============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null,
  category text not null default 'Web Application',
  status_label text not null default 'Live Demo Available',
  visual_motif text not null default 'organ-grid',
  short_description text not null,
  full_description text not null,
  problem_statement text not null default '',
  solution text not null default '',
  solution_decisions jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  feature_groups jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  current_stack jsonb not null default '[]'::jsonb,
  planned_stack jsonb,
  context_specs jsonb not null default '[]'::jsonb,
  learning_and_contribution jsonb not null default '[]'::jsonb,
  technical_accuracy_note text not null default '',
  disclaimer text,
  github_url text not null,
  live_url text,
  thumbnail_url text,
  thumbnail_path text,
  screenshots jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_visible_order on public.projects (visible, display_order asc);
create index if not exists idx_projects_featured on public.projects (featured) where visible = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. certificates
-- ============================================================================
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  issuer text not null,
  issue_date text not null,
  duration text not null default '',
  description text not null default '',
  image_url text,
  storage_path text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_certificates_display_order on public.certificates (display_order asc);

drop trigger if exists trg_certificates_updated_at on public.certificates;
create trigger trg_certificates_updated_at
before update on public.certificates
for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. social_links
-- ============================================================================
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null unique,
  label text not null,
  handle text not null default '',
  url text not null,
  display_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_social_links_order on public.social_links (display_order asc);

drop trigger if exists trg_social_links_updated_at on public.social_links;
create trigger trg_social_links_updated_at
before update on public.social_links
for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. site_settings (key-value configuration)
-- ============================================================================
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. resumes (PDF metadata; public Download CTA appears only when active row exists)
-- ============================================================================
create table if not exists public.resumes (
  id text primary key default 'default',
  file_name text not null,
  file_url text not null,
  storage_path text not null,
  file_size_bytes integer not null check (file_size_bytes > 0),
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_resumes_updated_at on public.resumes;
create trigger trg_resumes_updated_at
before update on public.resumes
for each row execute function public.set_updated_at();

-- ============================================================================
-- 8. contact_messages (strictly private reads; narrowly scoped public insert)
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(trim(sender_name)) between 2 and 120),
  sender_email text not null check (char_length(trim(sender_email)) between 5 and 254),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(trim(message)) between 10 and 4000),
  is_read boolean not null default false,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);
create index if not exists idx_contact_messages_unread on public.contact_messages (is_read) where is_read = false;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.social_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.resumes enable row level security;
alter table public.contact_messages enable row level security;

-- Public Read-Only Policies
drop policy if exists "Public read profiles" on public.profiles;
create policy "Public read profiles" on public.profiles
  for select using (true);

drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills" on public.skills
  for select using (true);

drop policy if exists "Public read visible projects" on public.projects;
create policy "Public read visible projects" on public.projects
  for select using (visible = true or public.is_portfolio_admin());

drop policy if exists "Public read certificates" on public.certificates;
create policy "Public read certificates" on public.certificates
  for select using (true);

drop policy if exists "Public read visible social links" on public.social_links;
create policy "Public read visible social links" on public.social_links
  for select using (visible = true or public.is_portfolio_admin());

drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings" on public.site_settings
  for select using (true);

drop policy if exists "Public read resumes" on public.resumes;
create policy "Public read resumes" on public.resumes
  for select using (true);

-- Narrow Public Contact Submission (insert only; no select/update/delete)
drop policy if exists "Public submit contact message" on public.contact_messages;
create policy "Public submit contact message" on public.contact_messages
  for insert with check (
    char_length(trim(sender_name)) between 2 and 120
    and sender_email ~* '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
    and char_length(trim(message)) between 10 and 4000
    and is_read = false
  );

-- Admin Full Management Policies
drop policy if exists "Admin manage profiles" on public.profiles;
create policy "Admin manage profiles" on public.profiles
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage skills" on public.skills;
create policy "Admin manage skills" on public.skills
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage projects" on public.projects;
create policy "Admin manage projects" on public.projects
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage certificates" on public.certificates;
create policy "Admin manage certificates" on public.certificates
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage social links" on public.social_links;
create policy "Admin manage social links" on public.social_links
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage site settings" on public.site_settings;
create policy "Admin manage site settings" on public.site_settings
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin manage resumes" on public.resumes;
create policy "Admin manage resumes" on public.resumes
  for all using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin read and manage contact messages" on public.contact_messages;
create policy "Admin read and manage contact messages" on public.contact_messages
  for select using (public.is_portfolio_admin());

drop policy if exists "Admin update contact messages" on public.contact_messages;
create policy "Admin update contact messages" on public.contact_messages
  for update using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Admin delete contact messages" on public.contact_messages;
create policy "Admin delete contact messages" on public.contact_messages
  for delete using (public.is_portfolio_admin());

-- ============================================================================
-- Storage Buckets & Policies
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-images', 'profile-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('project-images', 'project-images', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('certificates', 'certificates', true, 5242880, array['image/png', 'image/jpeg', 'image/webp']),
  ('resumes', 'resumes', true, 5242880, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio storage" on storage.objects;
create policy "Public read portfolio storage" on storage.objects
  for select using (
    bucket_id in ('profile-images', 'project-images', 'certificates', 'resumes')
  );

drop policy if exists "Admin insert portfolio storage" on storage.objects;
create policy "Admin insert portfolio storage" on storage.objects
  for insert with check (
    bucket_id in ('profile-images', 'project-images', 'certificates', 'resumes')
    and public.is_portfolio_admin()
  );

drop policy if exists "Admin update portfolio storage" on storage.objects;
create policy "Admin update portfolio storage" on storage.objects
  for update using (
    bucket_id in ('profile-images', 'project-images', 'certificates', 'resumes')
    and public.is_portfolio_admin()
  );

drop policy if exists "Admin delete portfolio storage" on storage.objects;
create policy "Admin delete portfolio storage" on storage.objects
  for delete using (
    bucket_id in ('profile-images', 'project-images', 'certificates', 'resumes')
    and public.is_portfolio_admin()
  );
