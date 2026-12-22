import { Globe, Link2 } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../assets/BrandIcons';

export function socialList(contact) {
  return [
    contact.github_url && { label: 'GitHub', url: contact.github_url, Icon: GitHubIcon },
    contact.linkedin_url && { label: 'LinkedIn', url: contact.linkedin_url, Icon: LinkedInIcon },
    contact.website_url && { label: 'Website', url: contact.website_url, Icon: Globe },
    ...contact.socials
      .filter((s) => s?.url && /^https?:\/\//i.test(s.url))
      .map((s) => ({ label: s.label || 'Link', url: s.url, Icon: Link2 })),
  ].filter(Boolean);
}

export default function SocialLinks({ contact, className = 'social-links', size = 18 }) {
  const links = socialList(contact);
  if (!links.length) return null;
  return (
    <ul className={className}>
      {links.map(({ label, url, Icon }) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
            <Icon size={size} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
