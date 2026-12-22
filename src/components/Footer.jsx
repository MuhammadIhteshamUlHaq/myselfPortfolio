import { ArrowUp } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { scrollBehavior } from '../hooks/useAnchorNav';
import Logo from './Logo';
import SocialLinks from './SocialLinks';

export default function Footer() {
  const { content } = useContent();
  if (!content) return null;
  const { settings, profile, contact } = content;

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo text={settings.logo_text} imageUrl={settings.logo_url} size={44} />
          <div>
            <p className="footer-name">{profile.full_name}</p>
            {settings.footer_text && <p className="footer-text">{settings.footer_text}</p>}
          </div>
        </div>

        <div className="footer-actions">
          <SocialLinks contact={contact} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}>
            Back to top
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>

        <p className="footer-legal">
          © {new Date().getFullYear()} {profile.full_name}
        </p>
      </div>
    </footer>
  );
}
