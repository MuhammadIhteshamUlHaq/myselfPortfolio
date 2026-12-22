/**
 * Build-time SEO from the database.
 *
 * Social-media crawlers don't run JavaScript, so at build time we fetch the
 * published content from Supabase and:
 *   - fill <title>, description, Open Graph and JSON-LD tags in index.html
 *   - emit sitemap.xml and robots.txt
 *   - emit content.json, a snapshot the site falls back to if the API is
 *     unreachable (for example when a free Supabase project is paused)
 * If Supabase isn't configured or reachable, sensible defaults are used.
 */
const DEFAULTS = {
  title: 'Muhammad Ihtesham Ul Haq — Software Developer',
  description:
    'Portfolio of Muhammad Ihtesham Ul Haq: software engineering, Flutter and web development.',
};

const escapeHtml = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function fetchSnapshot(env) {
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const bearer = key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {};
  try {
    const response = await fetch(`${url}/rest/v1/rpc/get_public_content`, {
      method: 'POST',
      headers: { apikey: key, ...bearer, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`[seo] Could not load content snapshot (${error.message}). Using defaults.`);
    return null;
  }
}

function resolveSiteUrl(env) {
  const explicit = env.VITE_SITE_URL;
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return (explicit || vercel || '').replace(/\/+$/, '');
}

export function portfolioSeo(env) {
  let isBuild = false;
  let snapshot = null;
  const siteUrl = resolveSiteUrl(env);

  return {
    name: 'portfolio-seo',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    async buildStart() {
      if (isBuild) snapshot = await fetchSnapshot(env);
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const settings = snapshot?.settings ?? {};
        const profile = snapshot?.profile ?? {};
        const contact = snapshot?.contact ?? {};
        const title = settings.seo_title || settings.site_title || DEFAULTS.title;
        const description = settings.seo_description || DEFAULTS.description;
        let ogImage = settings.og_image_url || '/og-image.png';
        if (ogImage.startsWith('/')) ogImage = `${siteUrl}${ogImage}`;

        const jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.full_name || 'Muhammad Ihtesham Ul Haq',
          jobTitle: profile.headline || undefined,
          url: siteUrl || undefined,
          sameAs: [contact.linkedin_url, contact.github_url, contact.website_url].filter(Boolean),
        };

        // Canonical and og:url need an absolute URL; drop them when we don't know it.
        let template = siteUrl ? html : html.replace(/^.*%SITE_URL%.*\n/gm, '');
        // The declared 1200×630 only holds for the bundled share image.
        if (settings.og_image_url) template = template.replace(/^.*og:image:(width|height).*\n/gm, '');

        return template
          .replaceAll('%SEO_TITLE%', escapeHtml(title))
          .replaceAll('%SEO_DESCRIPTION%', escapeHtml(description))
          .replaceAll('%SITE_URL%', escapeHtml(siteUrl))
          .replaceAll('%OG_IMAGE%', escapeHtml(ogImage))
          .replace('%JSON_LD%', JSON.stringify(jsonLd).replace(/</g, '\\u003c'));
      },
    },
    generateBundle() {
      if (snapshot) {
        this.emitFile({ type: 'asset', fileName: 'content.json', source: JSON.stringify(snapshot) });
      }
      const robots = ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /preview'];
      if (siteUrl) {
        robots.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
        const paths = ['/', ...(snapshot?.projects ?? []).map((p) => `/projects/${p.slug}`)];
        const urls = paths.map((path) => `  <url><loc>${escapeHtml(siteUrl + path)}</loc></url>`).join('\n');
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` });
    },
  };
}
