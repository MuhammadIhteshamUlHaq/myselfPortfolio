# Muhammad Ihtesham Ul Haq — Portfolio

A personal portfolio with a private admin dashboard. The public site is React + Vite; content,
authentication, messages and uploads live in Supabase.

## What's inside

**Public site** (`/`): hero, about and journey, projects with their own pages (`/projects/:slug`),
skills, experience and education, a certifications gallery (search, category filters, detail
modal with image/PDF preview), "currently exploring", and a contact form.

**Dashboard** (`/admin`):

| Area | What you can do |
| --- | --- |
| Projects, Experience, Education, Certifications | Add, edit, reorder, delete; save drafts, preview, publish or unpublish |
| Skills | Categories and skills, built-in or uploaded icons |
| About Me | Biography, photo, resume, interests, journey, "currently exploring" |
| Contact Information | Email and social links |
| Website Settings | Hero text, section headings, theme colours, logo, favicon, SEO and share image |
| Messages | Inbox for the contact form |
| Account | Change your password |

Drafts are visible only to you, at `/preview`.

## Run it locally

Needs Node 20.19 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev                  # http://localhost:5173
```

| Variable | Required | Notes |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | yes | Project URL |
| `VITE_SUPABASE_ANON_KEY` | yes | Publishable (or legacy anon) key. **Never** the secret / service-role key |
| `VITE_SITE_URL` | no | Canonical URL for SEO. On Vercel it defaults to the production domain |

## Create your admin account

Public sign-ups are disabled, so you create the one account yourself:

1. Supabase dashboard → **Authentication → Users → Add user → Create new user**.
2. Use the email listed in the `admin_allowlist` table, choose a strong password, and tick
   **Auto Confirm User**.
3. Sign in at `/admin`.

A database trigger grants admin rights to confirmed allow-listed emails. Any other account sees
"Not authorised", and the database gives it no more access than an anonymous visitor.

"Forgot your password?" uses Supabase's built-in email sender, which is rate-limited and only
delivers to members of your Supabase organisation unless you configure custom SMTP.

## Deploy (Vercel)

1. Import the repository (framework preset: **Vite**).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
3. In Supabase → **Authentication → URL Configuration**, set the Site URL to your domain and add
   `https://<your-domain>/admin/reset-password` to the redirect URLs.

`vercel.json` handles single-page-app routing and caching.

**Content changes appear immediately.** Search engines and link previews read tags generated at
build time, so redeploy after changing SEO settings, the share image, or adding a project you want
in the sitemap.

## Setting up a fresh Supabase project

Run the files in `supabase/migrations/` in order (SQL editor or `supabase db push`), change the
email in the `admin_allowlist` insert if needed, and turn off **Allow new users to sign up**.

For an existing project, don't re-run these files — put schema changes in a new migration.

## Good to know

- Free Supabase projects pause after a week without activity. The site then shows the snapshot
  taken at the last build; restore the project from the Supabase dashboard to get the contact form
  and dashboard back.
- The contact form is rate-limited in the database (3 messages per address and 30 in total per
  10 minutes).
- Images over 350 KB are resized and converted to WebP before upload. Uploads are limited to 10 MB.
- Row Level Security is what protects the data; the dashboard's sign-in screen is only the
  front door.

## Project layout

```
src/
  pages/ sections/ components/   public site
  admin/                         dashboard (loaded only on /admin)
  styles/                        plain CSS
scripts/vite-seo-plugin.js       build-time meta tags, sitemap, content snapshot
supabase/migrations/             schema, security policies, starting content
```
