/**
 * Declarative description of every editable content type. The list, editor,
 * validation and preview screens are all generated from this file.
 */
import { formatPoint } from '../utils/format';

const image = (name, label, folder, extra = {}) => ({ name, label, type: 'image', folder, span: 2, ...extra });
const url = (name, label, extra = {}) => ({ name, label, type: 'url', ...extra });

export const COLLECTIONS = {
  projects: {
    table: 'projects',
    title: 'Projects',
    singular: 'project',
    nameOf: (r) => r.title,
    subtitleOf: (r) => [r.category, r.year].filter(Boolean).join(' · ') || `/projects/${r.slug}`,
    imageOf: (r) => r.thumbnail_url,
    previewPath: (r) => `/preview/projects/${r.slug}`,
    defaults: {
      title: '', slug: '', short_description: '', description: '', features: [], technologies: [], category: '',
      project_status: '', year: '', thumbnail_url: '', screenshots: [], github_url: '', live_url: '', is_featured: false,
    },
    groups: [
      {
        title: 'Basics',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true, max: 120 },
          { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, hint: 'The page address: /projects/…' },
          { name: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Web application' },
          {
            name: 'project_status', label: 'Project status', type: 'text', placeholder: 'e.g. In development',
            suggestions: ['In development', 'Academic Final Year Project', 'Portfolio Project', 'Live', 'Completed', 'Concept'],
          },
          { name: 'year', label: 'Year', type: 'text', placeholder: '2026', max: 20 },
          { name: 'is_featured', label: 'Featured', type: 'toggle', hint: 'Show as a large showcase on the home page' },
        ],
      },
      {
        title: 'Description',
        fields: [
          { name: 'short_description', label: 'Short description', type: 'textarea', rows: 3, span: 2, max: 320 },
          { name: 'description', label: 'Detailed description', type: 'markdown', span: 2 },
        ],
      },
      {
        title: 'Images',
        fields: [
          image('thumbnail_url', 'Thumbnail', 'projects', { hint: '16:10 works best, e.g. 1600 × 1000.' }),
          { name: 'screenshots', label: 'Screenshots', type: 'gallery', folder: 'projects', span: 2 },
        ],
      },
      {
        title: 'Technologies & features',
        fields: [
          { name: 'technologies', label: 'Technologies', type: 'tags', span: 2 },
          { name: 'features', label: 'Key features', type: 'lines', span: 2 },
        ],
      },
      {
        title: 'Links',
        description: 'Only add links that really exist — buttons are hidden when a link is empty.',
        fields: [url('github_url', 'GitHub repository'), url('live_url', 'Live demo')],
      },
    ],
  },

  experience: {
    table: 'experience',
    title: 'Experience',
    singular: 'experience',
    nameOf: (r) => r.role,
    subtitleOf: (r) => r.company,
    imageOf: (r) => r.logo_url,
    previewPath: () => '/preview#experience',
    defaults: {
      role: '', company: '', employment_type: '', location: '', start_date: null, end_date: null, is_current: false,
      date_precision: 'month', summary: '', responsibilities: [], achievements: [], logo_url: '',
    },
    groups: [
      {
        title: 'Role',
        fields: [
          { name: 'role', label: 'Title', type: 'text', required: true, max: 160 },
          { name: 'company', label: 'Organization', type: 'text', required: true, max: 160 },
          {
            name: 'employment_type', label: 'Employment type', type: 'text', placeholder: 'e.g. Volunteer',
            suggestions: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Volunteer'],
          },
          { name: 'location', label: 'Location', type: 'text' },
          { name: 'period', type: 'period', allowCurrent: true, span: 2 },
        ],
      },
      {
        title: 'Details',
        fields: [
          { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, span: 2 },
          { name: 'responsibilities', label: 'Responsibilities', type: 'lines', span: 2 },
          { name: 'achievements', label: 'Achievements', type: 'lines', span: 2 },
          image('logo_url', 'Organization logo', 'logos'),
        ],
      },
    ],
  },

  education: {
    table: 'education',
    title: 'Education',
    singular: 'education entry',
    nameOf: (r) => [r.degree, r.field_of_study].filter(Boolean).join(' — '),
    subtitleOf: (r) => r.institution,
    imageOf: (r) => r.logo_url,
    previewPath: () => '/preview#experience',
    defaults: {
      degree: '', field_of_study: '', institution: '', location: '', start_date: null, end_date: null,
      date_precision: 'year', description: '', grade: '', logo_url: '',
    },
    groups: [
      {
        title: 'Studies',
        fields: [
          { name: 'degree', label: 'Degree', type: 'text', required: true, max: 160 },
          { name: 'field_of_study', label: 'Field of study', type: 'text' },
          { name: 'institution', label: 'Institution', type: 'text', required: true, max: 160 },
          { name: 'location', label: 'Location / campus', type: 'text' },
          { name: 'period', type: 'period', startLabel: 'Start', endLabel: 'Graduation', span: 2 },
          { name: 'grade', label: 'GPA / percentage (optional)', type: 'text', hint: 'Shown only if filled in.' },
          { name: 'description', label: 'Description', type: 'textarea', rows: 3, span: 2 },
          image('logo_url', 'Institution logo', 'logos'),
        ],
      },
    ],
  },

  skills: {
    table: 'skills',
    title: 'Skills',
    singular: 'skill',
    nameOf: (r) => r.name,
    subtitleOf: () => '',
    imageOf: (r) => r.icon_url,
    previewPath: () => '/preview#skills',
    defaults: { name: '', category_id: '', icon: 'code', icon_url: '', is_featured: false },
    groups: [
      {
        title: 'Skill',
        fields: [
          { name: 'name', label: 'Name', type: 'text', required: true, max: 60 },
          { name: 'category_id', label: 'Category', type: 'category', required: true },
          { name: 'icon', label: 'Icon', type: 'icon', span: 2 },
          image('icon_url', 'Custom icon (overrides the one above)', 'icons', { hint: 'SVG or PNG, square.' }),
          { name: 'is_featured', label: 'Featured', type: 'toggle', hint: 'Highlight this skill' },
        ],
      },
    ],
  },

  certifications: {
    table: 'certifications',
    title: 'Certifications',
    singular: 'certification',
    nameOf: (r) => r.title,
    subtitleOf: (r) => [r.issuer, formatPoint(r.issue_date)].filter(Boolean).join(' · '),
    imageOf: (r) => {
      const file = r.image_url || r.file_url || '';
      return file && !/\.pdf($|[?#])/i.test(file) ? file : null;
    },
    previewPath: () => '/preview#certifications',
    // New certificates are inserted above the current list (newest first).
    newFirst: true,
    defaults: {
      title: '', issuer: '', description: '', category: '', issue_date: null, expiry_date: null,
      credential_id: '', credential_url: '', image_url: '', pdf_url: '', tags: [], is_featured: false,
    },
    groups: [
      {
        title: 'Certificate',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true, max: 160, span: 2 },
          { name: 'issuer', label: 'Issuing organization', type: 'text', required: true, max: 160 },
          {
            name: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Cloud', max: 60,
            suggestions: ['Cloud', 'Mobile', 'Web Development', 'Data', 'Security', 'DevOps', 'Professional', 'Course', 'Academic'],
          },
          { name: 'issue_date', label: 'Issue date', type: 'date' },
          {
            name: 'expiry_date', label: 'Expiry date (optional)', type: 'date',
            after: 'issue_date', afterLabel: 'issue date', hint: 'Leave empty for lifetime credentials.',
          },
          { name: 'credential_id', label: 'Credential ID', type: 'text', placeholder: 'e.g. ABC-123-XYZ' },
          url('credential_url', 'Credential verification URL', { span: 2 }),
        ],
      },
      {
        title: 'Description',
        fields: [
          {
            name: 'description', label: 'Description', type: 'textarea', rows: 4, span: 2, max: 4000,
            hint: 'Shown in the certificate detail view.',
          },
        ],
      },
      {
        title: 'Media',
        description: 'The thumbnail shown on the card, plus the full certificate file that “View Certificate” opens.',
        fields: [
          image('image_url', 'Certificate image / thumbnail', 'certificates', { hint: 'About 16:10, e.g. 1600 × 1000.' }),
          {
            name: 'pdf_url', label: 'Certificate file (PDF or image)', type: 'file',
            accept: 'image/*,application/pdf', folder: 'certificates', span: 2,
            hint: 'Optional — the full-size certificate visitors can open or download.',
          },
        ],
      },
      {
        title: 'Tags & visibility',
        fields: [
          { name: 'tags', label: 'Technology / category tags', type: 'tags', span: 2 },
          { name: 'is_featured', label: 'Featured', type: 'toggle', hint: 'Highlight this certificate in the gallery' },
        ],
      },
    ],
  },
};

export const SINGLETONS = {
  about: {
    table: 'profile',
    title: 'About Me',
    previewPath: () => '/preview#about',
    defaults: {},
    groups: [
      {
        title: 'Identity',
        fields: [
          { name: 'full_name', label: 'Full name', type: 'text', required: true },
          { name: 'short_name', label: 'Short name', type: 'text', hint: 'Used in the navigation bar.' },
          { name: 'headline', label: 'Headline', type: 'text', span: 2 },
          { name: 'tagline', label: 'Tagline', type: 'text', span: 2 },
          { name: 'location', label: 'Location', type: 'text' },
        ],
      },
      {
        title: 'About section',
        fields: [
          { name: 'intro', label: 'Introduction', type: 'textarea', rows: 3, span: 2 },
          { name: 'bio', label: 'Biography', type: 'markdown', span: 2 },
          { name: 'interests', label: 'Interests', type: 'tags', span: 2 },
        ],
      },
      {
        title: 'Availability',
        fields: [
          { name: 'available', label: 'Available', type: 'toggle', hint: 'Show the availability badge' },
          { name: 'availability_label', label: 'Badge text', type: 'text' },
        ],
      },
      {
        title: 'Photo & resume',
        fields: [
          image('photo_url', 'Profile photo', 'profile', { hint: 'Portrait, about 4:5. Shown in the hero and About section.' }),
          image('about_image_url', 'Second photo for About (optional)', 'profile'),
          { name: 'resume_url', label: 'Resume (PDF)', type: 'file', accept: 'application/pdf', folder: 'resume', allowRelative: true, span: 2 },
        ],
      },
      {
        title: 'Journey',
        fields: [
          {
            name: 'journey', label: 'Milestones', type: 'objects', span: 2, addLabel: 'Add milestone',
            fields: [
              { name: 'period', label: 'When', type: 'text', placeholder: '2026' },
              { name: 'title', label: 'Title', type: 'text' },
              { name: 'description', label: 'Description', type: 'textarea', rows: 2, span: 2 },
            ],
          },
        ],
      },
      {
        title: 'Currently exploring',
        fields: [
          {
            name: 'exploring', label: 'Focus areas', type: 'objects', span: 2, addLabel: 'Add focus area',
            fields: [
              { name: 'title', label: 'Topic', type: 'text' },
              { name: 'stage', label: 'Stage', type: 'select', options: ['Learning', 'Building', 'Practising'] },
              { name: 'description', label: 'Description', type: 'textarea', rows: 2, span: 2 },
              { name: 'tags', label: 'Tags', type: 'tags', span: 2 },
            ],
          },
        ],
      },
    ],
  },

  contact: {
    table: 'contact_info',
    title: 'Contact Information',
    previewPath: () => '/preview#contact',
    defaults: {},
    groups: [
      {
        title: 'Contact section',
        fields: [
          { name: 'heading', label: 'Heading', type: 'text', span: 2, hint: 'Wrap words in *asterisks* to highlight them.' },
          { name: 'description', label: 'Description', type: 'textarea', rows: 3, span: 2 },
        ],
      },
      {
        title: 'Details',
        fields: [
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'phone', label: 'Phone (optional)', type: 'text', hint: 'Only shown if filled in.' },
          url('github_url', 'GitHub'),
          url('linkedin_url', 'LinkedIn'),
          url('website_url', 'Website', { span: 2 }),
        ],
      },
      {
        title: 'Other social links',
        fields: [
          {
            name: 'socials', label: 'Links', type: 'objects', span: 2, addLabel: 'Add link',
            fields: [
              { name: 'label', label: 'Label', type: 'text', placeholder: 'e.g. X' },
              { name: 'url', label: 'URL', type: 'url' },
            ],
          },
        ],
      },
    ],
  },

  settings: {
    table: 'website_settings',
    title: 'Website Settings',
    previewPath: () => '/preview#home',
    defaults: {},
    groups: [
      {
        title: 'Branding',
        fields: [
          { name: 'site_title', label: 'Site title', type: 'text', required: true },
          { name: 'logo_text', label: 'Logo initials', type: 'text', max: 3 },
          image('logo_url', 'Logo image (optional, replaces initials)', 'branding'),
          image('favicon_url', 'Favicon (optional)', 'branding', { hint: 'Square SVG, PNG or ICO.', accept: 'image/svg+xml,image/png,image/x-icon' }),
        ],
      },
      {
        title: 'Hero',
        fields: [
          { name: 'hero_eyebrow', label: 'Small label', type: 'text', span: 2 },
          {
            name: 'hero_heading', label: 'Heading', type: 'textarea', rows: 3, span: 2,
            hint: 'The first line is the greeting. Wrap words in *asterisks* to highlight them.',
          },
          { name: 'hero_description', label: 'Description', type: 'textarea', rows: 3, span: 2 },
          { name: 'hero_roles', label: 'Rotating roles', type: 'tags', span: 2 },
        ],
      },
      {
        title: 'Theme',
        fields: [
          { name: 'accent_color', label: 'Accent colour', type: 'color' },
          { name: 'accent_color_2', label: 'Secondary accent', type: 'color' },
        ],
      },
      {
        title: 'Section headings',
        fields: [{ name: 'sections', type: 'sections', span: 2 }],
      },
      {
        title: 'Search & social sharing',
        fields: [
          { name: 'seo_title', label: 'SEO title', type: 'text', span: 2, max: 70 },
          { name: 'seo_description', label: 'SEO description', type: 'textarea', rows: 2, span: 2, max: 180 },
          image('og_image_url', 'Social preview image (1200 × 630)', 'branding'),
        ],
        description: 'Search engines pick these up after the next deployment.',
      },
      {
        title: 'Footer',
        fields: [{ name: 'footer_text', label: 'Footer text', type: 'text', span: 2 }],
      },
    ],
  },
};

export const SECTION_KEYS = [
  ['about', 'About'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['experience', 'Experience & education'],
  ['exploring', 'Currently exploring'],
  ['certifications', 'Certifications'],
  ['contact', 'Contact (label only)'],
];

export const flatFields = (resource) => resource.groups.flatMap((group) => group.fields);

const PERIOD_KEYS = ['start_date', 'end_date', 'is_current', 'date_precision'];
const NULLABLE = new Set(['image', 'file', 'url', 'date', 'icon']);

/** Keep only editable columns and normalise empty values for the database. */
export function toPayload(resource, values) {
  const payload = {};
  for (const field of flatFields(resource)) {
    if (field.type === 'period') {
      for (const key of PERIOD_KEYS) {
        if (key === 'is_current' && !field.allowCurrent) continue;
        payload[key] = values[key] === '' ? null : values[key];
      }
      if (payload.is_current) payload.end_date = null;
      continue;
    }
    let value = values[field.name];
    if (typeof value === 'string') value = value.trim();
    if (field.type === 'lines' || field.type === 'tags') value = (value ?? []).map((v) => v.trim()).filter(Boolean);
    if (field.type === 'objects') {
      value = (value ?? []).filter((item) => Object.values(item).some((v) => (Array.isArray(v) ? v.length : String(v ?? '').trim())));
    }
    if (NULLABLE.has(field.type) && !value) value = null;
    if (field.name in values) payload[field.name] = value;
  }
  return payload;
}

export function validate(resource, values) {
  const errors = {};
  const isUrl = (v, relative) => /^https?:\/\/\S+$/i.test(v) || (relative && v.startsWith('/'));
  for (const field of flatFields(resource)) {
    if (field.type === 'period') {
      if (values.start_date && values.end_date && !values.is_current && values.end_date < values.start_date) {
        errors.period = 'The end date is before the start date.';
      }
      continue;
    }
    const value = typeof values[field.name] === 'string' ? values[field.name].trim() : values[field.name];
    if (field.required && !value) errors[field.name] = 'This field is required.';
    else if (field.max && typeof value === 'string' && value.length > field.max) errors[field.name] = `Keep this under ${field.max} characters.`;
    else if ((field.type === 'url' || field.type === 'file') && value && !isUrl(value, field.allowRelative)) {
      errors[field.name] = 'Enter a full link starting with https://';
    } else if (field.type === 'slug' && value && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
      errors[field.name] = 'Use lowercase letters, numbers and single hyphens.';
    } else if (field.type === 'email' && value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      errors[field.name] = 'Enter a valid email address.';
    } else if (field.type === 'color' && value && !/^#[0-9a-f]{6}$/i.test(value)) {
      errors[field.name] = 'Use a colour like #6e8bff.';
    } else if (field.after && value && values[field.after] && value < values[field.after]) {
      errors[field.name] = `Choose a date on or after the ${field.afterLabel || 'earlier date'}.`;
    } else if (field.type === 'objects') {
      const urlFields = field.fields.filter((f) => f.type === 'url');
      const bad = (value ?? []).some((item) => urlFields.some((f) => item[f.name] && !isUrl(item[f.name])));
      if (bad) errors[field.name] = 'Links must start with https://';
    }
  }
  return errors;
}
