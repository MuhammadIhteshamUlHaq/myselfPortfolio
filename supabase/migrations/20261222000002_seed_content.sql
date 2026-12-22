-- ============================================================================
-- Initial content. Everything here can be edited later from /admin.
-- Items marked 'draft' came from your previous site/CV and are hidden until
-- you publish them.
-- ============================================================================

-- Accounts with this email become administrators once they are confirmed.
insert into public.admin_allowlist (email) values ('muhammadihteshamulhaq1@gmail.com')
on conflict (email) do nothing;

-- Promote the account if it already exists.
insert into public.admins (user_id)
select u.id from auth.users u
join public.admin_allowlist a on a.email = lower(u.email)
where u.email_confirmed_at is not null
on conflict (user_id) do nothing;

update public.website_settings set
  site_title = 'Muhammad Ihtesham Ul Haq',
  logo_text = 'IH',
  hero_eyebrow = 'SOFTWARE ENGINEER • DEVELOPER • BUILDER',
  hero_heading = E'Hi, I''m Ihtesham.\nI build digital experiences and software that *solve real problems.*',
  hero_description = 'I''m a Software Engineering graduate passionate about building modern web and mobile applications, exploring new technologies, and turning ideas into practical digital products.',
  hero_roles = array['Software Developer', 'Mobile App Developer', 'Technology Enthusiast', 'Digital Product Builder'],
  seo_title = 'Muhammad Ihtesham Ul Haq — Software Developer',
  seo_description = 'Software Engineering graduate building web and mobile apps with Flutter and React. Founder of ZORIX Technologies, based in Abbottabad, Pakistan.',
  footer_text = 'Designed and built with curiosity.',
  sections = jsonb_build_object(
    'about', jsonb_build_object('eyebrow', 'About', 'title', 'A little about me.'),
    'projects', jsonb_build_object('eyebrow', 'Work', 'title', 'Selected Projects', 'subtitle', 'Things I''ve built and explored.'),
    'skills', jsonb_build_object('eyebrow', 'Toolkit', 'title', 'Technical skills', 'subtitle', 'What I work with, and what I''m still getting better at.'),
    'experience', jsonb_build_object('eyebrow', 'Background', 'title', 'Experience & education', 'subtitle', 'Where I''ve studied, worked and volunteered.'),
    'exploring', jsonb_build_object('eyebrow', 'Now', 'title', 'Currently exploring', 'subtitle', 'A snapshot of what I''m learning and building toward.'),
    'contact', jsonb_build_object('eyebrow', 'Contact')
  )
where id = 1 and site_title = '';

update public.profile set
  full_name = 'Muhammad Ihtesham Ul Haq',
  short_name = 'Ihtesham',
  headline = 'Software Engineering Graduate & Developer',
  intro = 'Software Engineering graduate from COMSATS University Islamabad, building web and mobile applications and founder of ZORIX Technologies.',
  bio = E'I''m a Software Engineering graduate from COMSATS University Islamabad with an interest in building practical, user-focused software solutions.\n\nMy journey combines academic foundations in software engineering with hands-on project development, experimentation with modern development technologies, and continuous learning.\n\nI enjoy exploring how technology can solve real-world problems, developing applications, and building ideas into working products.',
  tagline = 'Curious by nature. Builder by choice.',
  location = 'Abbottabad, Pakistan',
  available = true,
  availability_label = 'Open to opportunities',
  interests = array['Software Engineering', 'Flutter & Dart', 'Mobile Application Development',
                    'Web Application Development', 'Full-Stack Development', 'Cybersecurity',
                    'Technology & Entrepreneurship'],
  journey = $json$[
    {"period": "2021 — 2022", "title": "Computer Operator", "description": "IT and administrative support at Peshawar Science School & College."},
    {"period": "2022", "title": "Started BS Software Engineering", "description": "COMSATS University Islamabad, Abbottabad Campus."},
    {"period": "2026", "title": "Graduated, with PhysioVision", "description": "Completed the degree in September 2026 with PhysioVision as my final year project."},
    {"period": "Now", "title": "Founder, ZORIX Technologies", "description": "Exploring software solutions and digital products while I keep learning."}
  ]$json$::jsonb,
  exploring = $json$[
    {"title": "Flutter & Dart development", "description": "Building cross-platform mobile apps and going deeper into the Dart language.", "stage": "Building", "tags": ["Flutter", "Dart"]},
    {"title": "Mobile application architecture", "description": "State management, clear layering and local persistence that keep apps maintainable.", "stage": "Learning", "tags": ["State", "Architecture", "Storage"]},
    {"title": "Full-stack application development", "description": "Connecting React front ends to Node.js services and PostgreSQL databases.", "stage": "Building", "tags": ["React", "Node.js", "PostgreSQL"]},
    {"title": "Cybersecurity fundamentals", "description": "Networking basics, web application security and safe defaults.", "stage": "Learning", "tags": ["Networking", "Web security"]},
    {"title": "Modern software development practices", "description": "Version control habits, testing, code review and reliable deployments.", "stage": "Practising", "tags": ["Git", "Testing", "CI/CD"]}
  ]$json$::jsonb,
  resume_url = 'https://muhammadihteshamulhaq.vercel.app/resume/cv-placeholder.pdf'
where id = 1 and full_name = '';

update public.contact_info set
  email = 'muhammadihteshamulhaq1@gmail.com',
  linkedin_url = 'https://www.linkedin.com/in/muhammadihteshamulhaq/',
  github_url = 'https://github.com/MuhammadIhteshamUlHaq',
  heading = 'Have an idea? Let''s build something.',
  description = 'I''m always interested in connecting with developers, exploring opportunities, discussing technology, and collaborating on meaningful projects.'
where id = 1 and email = '';

-- ---------------------------------------------------------------------------
-- Projects
-- ---------------------------------------------------------------------------
insert into public.projects
  (slug, title, short_description, description, features, technologies, category, project_status, year,
   thumbnail_url, github_url, live_url, is_featured, sort_order, status)
values
(
  'physiovision', 'PhysioVision',
  'A webcam-based physiotherapy assistance system designed to guide users through exercises using real-time pose estimation, movement analysis, and feedback.',
  E'## Overview\nPhysioVision is my academic final year project: a web application that helps people perform rehabilitation and fitness exercises at home with real-time posture monitoring.\n\n## How it works\nThe webcam feed is analysed with **MediaPipe Pose**, which detects 33 body landmarks. Rule-based joint-angle calculations turn those landmarks into repetition counts and corrective feedback while you move.\n\n## Around the exercise\nThe interface brings together an exercise library, dashboards, session tracking and progress visualisation so practice is easy to follow over time.',
  array['Webcam-based movement tracking', 'Exercise guidance', 'Repetition and set tracking',
        'Visual and audio feedback', 'Progress reports', 'Physiotherapy-oriented interface'],
  array['React', 'Tailwind CSS', 'Node.js', 'Express.js', 'MediaPipe', 'PostgreSQL', 'Supabase'],
  'Web application · Computer vision', 'Academic Final Year Project', '2026',
  '/images/projects/physiovision.svg', null, null, true, 1, 'published'
),
(
  'flutter-expense-tracker', 'Flutter Expense Tracker',
  'A modern mobile application concept for tracking personal expenses, managing budgets, and understanding spending habits.',
  E'## The idea\nA focused mobile app for recording everyday expenses, setting budgets and seeing where money actually goes.\n\n## Current stage\nThis is a portfolio project that is still in development. The goals are quick expense entry, simple budgets and clear spending summaries — this page will be updated as features land.',
  '{}', array['Flutter', 'Dart'],
  'Mobile application', 'Development / Portfolio Project', '',
  '/images/projects/expense-tracker.svg', null, null, true, 2, 'published'
),
(
  'personal-portfolio', 'Personal Portfolio',
  'My personal digital space showcasing my technical journey, projects, skills, and professional identity.',
  E'## Overview\nThe site you are looking at: a React and Vite front end backed by Supabase, with a private dashboard so every section can be edited without touching code.\n\n## Under the hood\nContent lives in PostgreSQL behind Row Level Security. Changes can be saved as drafts, previewed, and published when ready.',
  array['Private admin dashboard with draft, preview and publish', 'Content stored in Supabase with Row Level Security',
        'Contact form with an admin inbox', 'Responsive, keyboard-friendly design'],
  array['React', 'Vite', 'JavaScript', 'CSS', 'Supabase'],
  'Website', 'Portfolio Project', '2026',
  '/images/projects/portfolio.svg', 'https://github.com/MuhammadIhteshamUlHaq/myselfPortfolio', null, true, 3, 'published'
),
(
  'zorix-technologies', 'ZORIX Technologies',
  'A technology brand focused on exploring software solutions, digital products, and innovative ideas.',
  E'## Overview\nZORIX Technologies is my founder-led technology brand — a place to explore software solutions, digital products and new ideas.\n\n## Direction\nThe brand website sets out areas such as web and mobile development, automation and AI integration. It is an emerging venture that I am building step by step.',
  '{}', array['React', 'Vite', 'Supabase'],
  'Founder-led technology brand', 'Founder · Website live', '2026',
  '/images/projects/zorix.svg', null, 'https://zorix-technologies.vercel.app', true, 4, 'published'
),
(
  'recipe-meal-planner', 'Recipe & Weekly Meal Planner',
  'A cross-platform Flutter app for discovering recipes, planning the week''s meals and managing grocery lists.',
  E'## Overview\nA cross-platform mobile application for discovering recipes, organising weekly meal plans and managing grocery lists.\n\n## Highlights\nRecipe favourites, personalised meal scheduling and shopping lists generated from the plan, with local storage in SQLite and Hive for offline use.',
  array['Recipe favourites', 'Weekly meal scheduling', 'Generated shopping lists', 'Offline persistence'],
  array['Flutter', 'Dart', 'SQLite', 'Hive'],
  'Mobile application', 'Personal project', '',
  null, null, null, false, 5, 'draft'
)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Experience
-- ---------------------------------------------------------------------------
insert into public.experience
  (company, role, employment_type, location, start_date, end_date, date_precision, summary, responsibilities, sort_order, status)
select * from (values
  ('Peshawar Science School & College', 'Computer Operator', '', 'Abbottabad, Pakistan',
   date '2021-08-01', date '2022-08-01', 'month',
   'IT and administrative support: digital records, examination reports and day-to-day troubleshooting.',
   array['Maintained student admission and attendance records.',
         'Prepared and managed examination records and reports.',
         'Used Microsoft Office applications for administrative documentation.',
         'Assisted with computer, printer and scanner troubleshooting.'],
   1, 'published'),
  ('KP Government Health Department', 'Data Entry Volunteer — Measles Campaign', 'Volunteer', 'Pakistan',
   date '2020-01-01', date '2021-01-01', 'year',
   'Volunteered on a public-health measles campaign, with a focus on accurate and organised records.',
   array['Supported public-health campaign data entry.',
         'Maintained accurate electronic records.',
         'Assisted with data organisation and record management.'],
   2, 'published'),
  ('World Health Organization (WHO)', 'Data Entry Volunteer — COVID-19 Vaccination Campaign', 'Volunteer', 'Pakistan',
   date '2021-01-01', date '2021-02-01', 'month',
   'Contributed to vaccination campaign data operations.',
   array['Supported public-health campaign data entry.',
         'Maintained accurate electronic records.'],
   3, 'draft')
) as v
where not exists (select 1 from public.experience);

-- ---------------------------------------------------------------------------
-- Education
-- ---------------------------------------------------------------------------
insert into public.education
  (institution, degree, field_of_study, location, start_date, end_date, date_precision, description, grade, sort_order, status)
select * from (values
  ('COMSATS University Islamabad', 'Bachelor of Science (BS)', 'Software Engineering', 'Abbottabad Campus',
   date '2022-01-01', date '2026-09-01', 'year',
   'Graduated September 2026. Coursework included data structures and algorithms, object-oriented programming, database systems, web and mobile application development, and software engineering.',
   '', 1, 'published'),
  ('Government Post Graduate College', 'Higher Secondary School Certificate (HSSC)', '', 'Lakki Marwat',
   null::date, date '2021-08-01', 'month', '', '976 / 1100', 2, 'draft'),
  ('Faiz Model High School', 'Secondary School Certificate (SSC)', '', 'Lakki Marwat',
   null::date, date '2019-05-01', 'month', '', '1006 / 1100', 3, 'draft')
) as v
where not exists (select 1 from public.education);

-- ---------------------------------------------------------------------------
-- Skills
-- ---------------------------------------------------------------------------
insert into public.skill_categories (name, sort_order) values
  ('Programming', 1), ('Frontend', 2), ('Mobile', 3), ('Backend', 4),
  ('Database', 5), ('Tools', 6), ('Additional interests', 7)
on conflict (name) do nothing;

insert into public.skills (category_id, name, icon, is_featured, sort_order, status)
select c.id, v.name, v.icon, v.featured, v.sort_order, v.status
from (values
  ('Programming', 'Dart', 'dart', true, 1, 'published'),
  ('Programming', 'JavaScript', 'javascript', true, 2, 'published'),
  ('Programming', 'Python', 'python', false, 3, 'published'),
  ('Programming', 'Java', 'java', false, 4, 'draft'),
  ('Programming', 'C++', 'cplusplus', false, 5, 'draft'),
  ('Programming', 'SQL', 'database', false, 6, 'draft'),
  ('Frontend', 'HTML', 'html', false, 1, 'published'),
  ('Frontend', 'CSS', 'css', false, 2, 'published'),
  ('Frontend', 'React', 'react', true, 3, 'published'),
  ('Frontend', 'Tailwind CSS', 'tailwind', false, 4, 'published'),
  ('Mobile', 'Flutter', 'flutter', true, 1, 'published'),
  ('Mobile', 'Dart', 'dart', false, 2, 'published'),
  ('Backend', 'Node.js', 'nodejs', false, 1, 'published'),
  ('Backend', 'Express.js', 'express', false, 2, 'published'),
  ('Backend', 'REST APIs', 'api', false, 3, 'published'),
  ('Database', 'PostgreSQL', 'postgresql', false, 1, 'published'),
  ('Database', 'Supabase', 'supabase', false, 2, 'published'),
  ('Database', 'MySQL', 'mysql', false, 3, 'published'),
  ('Database', 'SQLite', 'sqlite', false, 4, 'draft'),
  ('Tools', 'Git', 'git', false, 1, 'published'),
  ('Tools', 'GitHub', 'github', false, 2, 'published'),
  ('Tools', 'VS Code', 'vscode', false, 3, 'published'),
  ('Tools', 'Postman', 'postman', false, 4, 'published'),
  ('Tools', 'Android Studio', 'androidstudio', false, 5, 'draft'),
  ('Tools', 'Docker', 'docker', false, 6, 'draft'),
  ('Tools', 'Linux', 'linux', false, 7, 'draft'),
  ('Additional interests', 'Networking', 'network', false, 1, 'published'),
  ('Additional interests', 'Cybersecurity', 'shield', false, 2, 'published'),
  ('Additional interests', 'Software Engineering', 'code', false, 3, 'published'),
  ('Additional interests', 'Automation', 'workflow', false, 4, 'published')
) as v(category, name, icon, featured, sort_order, status)
join public.skill_categories c on c.name = v.category
where not exists (select 1 from public.skills);
