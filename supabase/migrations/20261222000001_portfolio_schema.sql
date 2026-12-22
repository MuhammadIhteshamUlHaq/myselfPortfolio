-- ============================================================================
-- Portfolio CMS schema
-- Tables, Row Level Security, storage bucket and helper functions.
-- Safe to run once on a fresh Supabase project.
-- ============================================================================

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Generic helpers
-- ---------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Administrators
-- Only users listed in public.admins can change content. Accounts whose email
-- is on public.admin_allowlist are promoted automatically once confirmed.
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.admin_allowlist (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function private.promote_allowlisted_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null
     and new.email_confirmed_at is not null
     and exists (select 1 from public.admin_allowlist a where a.email = lower(new.email)) then
    insert into public.admins (user_id) values (new.id) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger promote_allowlisted_admin
after insert or update of email, email_confirmed_at on auth.users
for each row execute function private.promote_allowlisted_admin();

-- ---------------------------------------------------------------------------
-- Singleton tables (exactly one row each, id = 1)
-- ---------------------------------------------------------------------------
create table public.profile (
  id int primary key default 1 check (id = 1),
  full_name text not null default '',
  short_name text not null default '',
  headline text not null default '',
  intro text not null default '',
  bio text not null default '',
  tagline text not null default '',
  location text not null default '',
  available boolean not null default true,
  availability_label text not null default 'Open to opportunities',
  interests text[] not null default '{}',
  journey jsonb not null default '[]'::jsonb check (jsonb_typeof(journey) = 'array'),
  exploring jsonb not null default '[]'::jsonb check (jsonb_typeof(exploring) = 'array'),
  photo_url text,
  about_image_url text,
  resume_url text check (resume_url is null or resume_url = '' or resume_url ~* '^(https?://|/)'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contact_info (
  id int primary key default 1 check (id = 1),
  email text not null default '',
  phone text not null default '',
  linkedin_url text check (linkedin_url is null or linkedin_url = '' or linkedin_url ~* '^https?://'),
  github_url text check (github_url is null or github_url = '' or github_url ~* '^https?://'),
  website_url text check (website_url is null or website_url = '' or website_url ~* '^https?://'),
  socials jsonb not null default '[]'::jsonb check (jsonb_typeof(socials) = 'array'),
  heading text not null default '',
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.website_settings (
  id int primary key default 1 check (id = 1),
  site_title text not null default '',
  logo_text text not null default 'IH',
  logo_url text,
  favicon_url text,
  hero_eyebrow text not null default '',
  hero_heading text not null default '',
  hero_description text not null default '',
  hero_roles text[] not null default '{}',
  accent_color text not null default '#6e8bff' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  accent_color_2 text not null default '#5fd4e8' check (accent_color_2 ~ '^#[0-9a-fA-F]{6}$'),
  seo_title text not null default '',
  seo_description text not null default '',
  og_image_url text,
  footer_text text not null default '',
  sections jsonb not null default '{}'::jsonb check (jsonb_typeof(sections) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  short_description text not null default '',
  description text not null default '',
  features text[] not null default '{}',
  technologies text[] not null default '{}',
  category text not null default '',
  project_status text not null default '',
  year text not null default '',
  thumbnail_url text,
  screenshots jsonb not null default '[]'::jsonb check (jsonb_typeof(screenshots) = 'array'),
  github_url text check (github_url is null or github_url = '' or github_url ~* '^https?://'),
  live_url text check (live_url is null or live_url = '' or live_url ~* '^https?://'),
  is_featured boolean not null default false,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.experience (
  id uuid primary key default gen_random_uuid(),
  company text not null check (char_length(company) between 1 and 160),
  role text not null check (char_length(role) between 1 and 160),
  employment_type text not null default '',
  location text not null default '',
  start_date date,
  end_date date,
  is_current boolean not null default false,
  date_precision text not null default 'month' check (date_precision in ('month', 'year')),
  summary text not null default '',
  responsibilities text[] not null default '{}',
  achievements text[] not null default '{}',
  logo_url text,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_dates_ordered check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null check (char_length(institution) between 1 and 160),
  degree text not null check (char_length(degree) between 1 and 160),
  field_of_study text not null default '',
  location text not null default '',
  start_date date,
  end_date date,
  date_precision text not null default 'month' check (date_precision in ('month', 'year')),
  description text not null default '',
  grade text not null default '',
  logo_url text,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_dates_ordered check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 60),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.skill_categories (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 60),
  icon text,
  icon_url text,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  issuer text not null default '',
  issue_date date,
  expiry_date date,
  credential_id text not null default '',
  credential_url text check (credential_url is null or credential_url = '' or credential_url ~* '^https?://'),
  file_url text,
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Contact form inbox
-- ---------------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  email text not null check (char_length(email) <= 200 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  subject text not null check (char_length(trim(subject)) between 2 and 150),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Basic flood protection for the public form.
create or replace function private.limit_messages()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.messages m
        where m.created_at > now() - interval '10 minutes') >= 30
     or (select count(*) from public.messages m
        where lower(m.email) = lower(new.email) and m.created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'rate_limited';
  end if;
  return new;
end;
$$;

create trigger messages_rate_limit
before insert on public.messages
for each row execute function private.limit_messages();

-- ---------------------------------------------------------------------------
-- Unpublished changes to already-published content. Kept in a separate,
-- admin-only table so visitors can never read work in progress.
-- ---------------------------------------------------------------------------
create table public.content_drafts (
  table_name text not null check (table_name in (
    'projects', 'experience', 'education', 'skills', 'certifications',
    'profile', 'contact_info', 'website_settings')),
  record_id text not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_by uuid default auth.uid() references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (table_name, record_id)
);

create or replace function private.delete_content_draft()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.content_drafts where table_name = tg_table_name and record_id = old.id::text;
  return old;
end;
$$;

-- ---------------------------------------------------------------------------
-- updated_at triggers and draft cleanup
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['profile', 'contact_info', 'website_settings', 'projects', 'experience',
                           'education', 'skill_categories', 'skills', 'certifications', 'content_drafts']
  loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function private.set_updated_at()', t);
  end loop;

  foreach t in array array['projects', 'experience', 'education', 'skills', 'certifications']
  loop
    execute format('create trigger delete_draft after delete on public.%I
                    for each row execute function private.delete_content_draft()', t);
  end loop;
end;
$$;

create index projects_order_idx on public.projects (status, sort_order);
create index experience_order_idx on public.experience (status, sort_order);
create index education_order_idx on public.education (status, sort_order);
create index skills_order_idx on public.skills (category_id, sort_order);
create index certifications_order_idx on public.certifications (status, sort_order);
create index messages_created_idx on public.messages (created_at desc);

-- ---------------------------------------------------------------------------
-- Privileges + Row Level Security
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['admins', 'admin_allowlist', 'profile', 'contact_info', 'website_settings',
                           'projects', 'experience', 'education', 'skill_categories', 'skills',
                           'certifications', 'messages', 'content_drafts']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;

  -- Published collections
  foreach t in array array['projects', 'experience', 'education', 'skills', 'certifications']
  loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Anyone can read published" on public.%I for select
                    to anon, authenticated using (status = ''published'')', t);
    execute format('create policy "Admins can read all" on public.%I for select
                    to authenticated using ((select private.is_admin()))', t);
    execute format('create policy "Admins can insert" on public.%I for insert
                    to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "Admins can update" on public.%I for update
                    to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('create policy "Admins can delete" on public.%I for delete
                    to authenticated using ((select private.is_admin()))', t);
  end loop;

  -- Always-public lookups and singletons
  foreach t in array array['profile', 'contact_info', 'website_settings', 'skill_categories']
  loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "Admins can insert" on public.%I for insert
                    to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "Admins can update" on public.%I for update
                    to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('create policy "Admins can delete" on public.%I for delete
                    to authenticated using ((select private.is_admin()))', t);
  end loop;
end;
$$;

-- admins: a signed-in user may only check their own membership.
grant select on public.admins to authenticated;
create policy "Users can see own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- messages: anyone may send one (only the form columns), only admins may read.
grant insert (name, email, subject, message) on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;
grant update (is_read) on public.messages to authenticated;
create policy "Anyone can send a message" on public.messages
  for insert to anon, authenticated with check (is_read = false);
create policy "Admins can read messages" on public.messages
  for select to authenticated using ((select private.is_admin()));
create policy "Admins can mark messages" on public.messages
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins can delete messages" on public.messages
  for delete to authenticated using ((select private.is_admin()));

-- content_drafts: admins only.
grant select, insert, update, delete on public.content_drafts to authenticated;
create policy "Admins manage drafts" on public.content_drafts
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- API functions
-- ---------------------------------------------------------------------------

-- Everything the public website needs, in one request. SECURITY INVOKER:
-- Row Level Security still applies, and drafts are filtered explicitly.
create or replace function public.get_public_content()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'settings', (select to_jsonb(s) from public.website_settings s where s.id = 1),
    'profile', (select to_jsonb(p) from public.profile p where p.id = 1),
    'contact', (select to_jsonb(c) from public.contact_info c where c.id = 1),
    'skill_categories', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.name)
                                  from public.skill_categories x), '[]'::jsonb),
    'skills', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.name)
                        from public.skills x where x.status = 'published'), '[]'::jsonb),
    'projects', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.created_at)
                          from public.projects x where x.status = 'published'), '[]'::jsonb),
    'experience', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.start_date desc nulls last)
                            from public.experience x where x.status = 'published'), '[]'::jsonb),
    'education', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.start_date desc nulls last)
                           from public.education x where x.status = 'published'), '[]'::jsonb),
    'certifications', coalesce((select jsonb_agg(to_jsonb(x) order by x.sort_order, x.issue_date desc nulls last)
                                from public.certifications x where x.status = 'published'), '[]'::jsonb)
  );
$$;

grant execute on function public.get_public_content() to anon, authenticated;

-- Atomically apply pending draft changes to a record and set its visibility.
create or replace function public.publish_content(p_table text, p_id text, p_status text default 'published')
returns void
language plpgsql
set search_path = ''
as $$
declare
  draft jsonb;
  cols text;
  is_singleton boolean := p_table in ('profile', 'contact_info', 'website_settings');
begin
  if not (select private.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if p_table not in ('projects', 'experience', 'education', 'skills', 'certifications',
                     'profile', 'contact_info', 'website_settings') then
    raise exception 'unknown_table';
  end if;
  if p_status not in ('draft', 'published') then
    raise exception 'unknown_status';
  end if;

  select d.data into draft from public.content_drafts d where d.table_name = p_table and d.record_id = p_id;

  if draft is not null then
    select string_agg(format('%I', c.column_name), ', ')
      into cols
      from information_schema.columns c
     where c.table_schema = 'public'
       and c.table_name = p_table
       and draft ? c.column_name::text
       and c.column_name not in ('id', 'created_at', 'updated_at', 'status', 'sort_order');

    if cols is not null then
      execute format('update public.%I t set (%s) = (select %s from jsonb_populate_record(t, $1)) where t.id::text = $2',
                     p_table, cols, cols)
        using draft, p_id;
    end if;

    delete from public.content_drafts where table_name = p_table and record_id = p_id;
  end if;

  if not is_singleton then
    execute format('update public.%I set status = $1 where id::text = $2', p_table) using p_status, p_id;
  end if;
end;
$$;

revoke all on function public.publish_content(text, text, text) from public, anon;
grant execute on function public.publish_content(text, text, text) to authenticated;

-- Persist a new display order in one transaction. RLS limits this to admins.
create or replace function public.reorder_content(p_table text, p_ids uuid[])
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if p_table not in ('projects', 'experience', 'education', 'skills', 'skill_categories', 'certifications') then
    raise exception 'unknown_table';
  end if;
  execute format(
    'update public.%I t set sort_order = o.ord::int from unnest($1) with ordinality as o(id, ord) where t.id = o.id',
    p_table)
    using p_ids;
end;
$$;

revoke all on function public.reorder_content(text, uuid[]) from public, anon;
grant execute on function public.reorder_content(text, uuid[]) to authenticated;

-- ---------------------------------------------------------------------------
-- Singleton rows
-- ---------------------------------------------------------------------------
insert into public.profile (id) values (1) on conflict (id) do nothing;
insert into public.contact_info (id) values (1) on conflict (id) do nothing;
insert into public.website_settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Storage: one public-read bucket for images and documents, admin-only writes.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml',
        'image/x-icon', 'image/vnd.microsoft.icon', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can list media" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins can upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins can update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and (select private.is_admin()));
create policy "Admins can delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select private.is_admin()));
