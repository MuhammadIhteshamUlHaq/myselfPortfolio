/**
 * Turns the raw database payload into the shape the UI renders.
 * No content lives here — only safe empty fallbacks.
 */
const list = (value) => (Array.isArray(value) ? value : []);
const byOrder = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0);

export function normalizeContent(raw = {}) {
  const settings = raw.settings ?? {};
  const profile = raw.profile ?? {};
  const contact = raw.contact ?? {};

  const skills = list(raw.skills).slice().sort(byOrder);
  const skillGroups = list(raw.skill_categories)
    .slice()
    .sort(byOrder)
    .map((category) => ({ ...category, skills: skills.filter((s) => s.category_id === category.id) }))
    .filter((group) => group.skills.length > 0);

  return {
    settings: {
      ...settings,
      site_title: settings.site_title || profile.full_name || 'Portfolio',
      logo_text: settings.logo_text || 'IH',
      hero_heading: settings.hero_heading || '',
      hero_roles: list(settings.hero_roles),
      sections: settings.sections ?? {},
    },
    profile: {
      ...profile,
      full_name: profile.full_name || '',
      bio: profile.bio || '',
      interests: list(profile.interests),
      journey: list(profile.journey),
      exploring: list(profile.exploring),
    },
    contact: { ...contact, socials: list(contact.socials) },
    projects: list(raw.projects)
      .slice()
      .sort(byOrder)
      .map((project) => ({
        ...project,
        features: list(project.features),
        technologies: list(project.technologies),
        screenshots: list(project.screenshots),
      })),
    experience: list(raw.experience)
      .slice()
      .sort(byOrder)
      .map((item) => ({
        ...item,
        responsibilities: list(item.responsibilities),
        achievements: list(item.achievements),
      })),
    education: list(raw.education).slice().sort(byOrder),
    certifications: list(raw.certifications)
      .slice()
      .sort(byOrder)
      .map((cert) => ({
        ...cert,
        description: cert.description || '',
        category: cert.category || '',
        tags: list(cert.tags),
      })),
    skills,
    skillGroups,
  };
}
