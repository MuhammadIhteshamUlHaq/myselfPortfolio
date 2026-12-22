-- ============================================================================
-- Certificates & certifications enhancements
-- Adds description / category / tags / featured fields, splits the combined
-- file_url into a thumbnail image plus a full certificate file, seeds the
-- display order as newest-first and adds sample draft certificates.
-- Safe to run once on an existing portfolio project.
-- ============================================================================

alter table public.certifications
  add column description text not null default '',
  add column category text not null default '',
  add column tags text[] not null default '{}',
  add column is_featured boolean not null default false,
  add column image_url text,
  add column pdf_url text;

-- Migrate the old single-file column into the new split columns.
update public.certifications
   set image_url = file_url
 where file_url is not null and file_url <> ''
   and file_url !~* '\.pdf([?#].*)?$';

update public.certifications
   set pdf_url = file_url
 where file_url is not null and file_url <> ''
   and file_url ~* '\.pdf([?#].*)?$';

alter table public.certifications
  add constraint certifications_description_len check (char_length(description) <= 4000),
  add constraint certifications_category_len check (char_length(category) <= 60),
  add constraint certifications_tags_len check (array_length(tags, 1) is null or array_length(tags, 1) <= 24),
  add constraint certifications_image_url
    check (image_url is null or image_url = '' or image_url ~* '^(https?://|/)'),
  add constraint certifications_pdf_url
    check (pdf_url is null or pdf_url = '' or pdf_url ~* '^(https?://|/)'),
  add constraint certifications_dates_ordered
    check (expiry_date is null or issue_date is null or expiry_date >= issue_date);

-- The public gallery lists certificates by sort_order; seed it with the
-- current date order (newest first) so existing rows keep their meaning.
with ordered as (
  select id,
         row_number() over (order by issue_date desc nulls last, created_at desc) as rn
    from public.certifications
)
update public.certifications c
   set sort_order = o.rn::int
  from ordered o
 where c.id = o.id
   and c.sort_order is distinct from o.rn::int;

-- Sample certificates, inserted as drafts: they appear in the admin list and
-- in the admin preview, but never on the public site until published.
insert into public.certifications
  (title, issuer, description, category, issue_date, credential_id, image_url, pdf_url,
   tags, is_featured, sort_order, status)
values
  ('Cloud Practitioner Essentials', 'Horizon Tech Academy',
   'Foundational cloud course covering core services, pricing models and well-architected design principles, finished with a hands-on capstone project.',
   'Cloud', date '2025-08-14', 'HTA-CPE-2025-0847',
   '/images/certificates/cloud-practitioner.jpg', '/images/certificates/sample-credential.pdf',
   array['Cloud', 'Fundamentals', 'Architecture'], true, 1, 'draft'),
  ('Flutter & Dart Development Bootcamp', 'Institute of Mobile Engineering',
   'Intensive program on building cross-platform mobile apps: widget composition, state management, local storage and release workflows.',
   'Mobile', date '2025-03-02', 'IME-FDB-2025-0312',
   '/images/certificates/flutter-bootcamp.jpg', null,
   array['Flutter', 'Dart', 'Mobile'], false, 2, 'draft'),
  ('JavaScript Algorithms & Data Structures', 'Open Web Institute',
   'Course on core data structures, algorithmic thinking and clean problem solving in modern JavaScript.',
   'Web Development', date '2024-11-20', 'OWI-JAD-2024-1189',
   '/images/certificates/javascript-algorithms.jpg', null,
   array['JavaScript', 'Algorithms', 'Data Structures'], false, 3, 'draft');
