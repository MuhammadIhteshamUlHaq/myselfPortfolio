const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Dates arrive as 'YYYY-MM-DD'; parse by hand so time zones can't shift them.
export function formatPoint(value, precision = 'month') {
  if (!value) return '';
  const [year, month] = String(value).split('-').map(Number);
  if (!year) return '';
  return precision === 'year' || !month ? String(year) : `${MONTHS[month - 1]} ${year}`;
}

export function formatPeriod(start, end, { current = false, precision = 'month' } = {}) {
  const from = formatPoint(start, precision);
  const to = current ? 'Present' : formatPoint(end, precision);
  if (from && to) return from === to ? from : `${from} — ${to}`;
  return from || to;
}

export function slugify(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function initials(value = '') {
  return String(value)
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

/** Anchor props for the resume link, or null when no resume is set. */
export function resumeLink(url, name) {
  if (!url) return null;
  const filename = `${slugify(name) || 'resume'}-resume.pdf`;
  if (url.includes('/storage/v1/object/public/')) {
    return { href: `${url}${url.includes('?') ? '&' : '?'}download=${encodeURIComponent(filename)}` };
  }
  if (url.startsWith('/')) return { href: url, download: filename };
  return { href: url, target: '_blank', rel: 'noopener noreferrer' };
}

export const prettyUrl = (url = '') => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
