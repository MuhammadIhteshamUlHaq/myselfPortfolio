import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Download, Menu, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { NAV_ITEMS } from '../data/navigation';
import { useActiveSection } from '../hooks/useActiveSection';
import { useAnchorNav } from '../hooks/useAnchorNav';
import { useDialog } from '../hooks/useDialog';
import { resumeLink } from '../utils/format';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import { EASE } from './Reveal';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export default function Navbar() {
  const { content } = useContent();
  const { pathname } = useLocation();
  const { to, onClick, onHome } = useAnchorNav();
  const activeSection = useActiveSection(SECTION_IDS, onHome);
  const active = onHome ? activeSection : pathname.includes('/projects/') ? 'projects' : null;

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const linkRefs = useRef({});
  const [indicator, setIndicator] = useState(null);

  const resume = resumeLink(content?.profile.resume_url, content?.profile.short_name);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const node = linkRefs.current[active];
      setIndicator(node ? { x: node.offsetLeft, width: node.offsetWidth } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 900px)');
    const close = () => query.matches && setOpen(false);
    query.addEventListener('change', close);
    return () => query.removeEventListener('change', close);
  }, []);

  const menuRef = useDialog(open, () => setOpen(false));

  const goTo = (event, id) => {
    setOpen(false);
    onClick(id)(event);
  };

  const logoText = content?.settings.logo_text || 'IH';
  const name = content?.profile.full_name || 'Home';

  return (
    <header className={`nav-wrap${scrolled || open ? ' is-scrolled' : ''}`} ref={menuRef} tabIndex={-1}>
      <nav className="nav" aria-label="Primary">
        <Link to={to('home')} className="nav-brand" onClick={(e) => goTo(e, 'home')} aria-label={`${name} — home`}>
          <Logo text={logoText} imageUrl={content?.settings.logo_url} />
          <span className="nav-brand-name">{content?.profile.short_name}</span>
        </Link>

        <ul className="nav-links">
          {indicator && (
            <li aria-hidden="true" className="nav-indicator" style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width }} />
          )}
          {NAV_ITEMS.map((item) => (
            <li key={item.id} ref={(node) => (linkRefs.current[item.id] = node)}>
              <Link
                to={to(item.id)}
                onClick={(e) => goTo(e, item.id)}
                className={active === item.id ? 'is-active' : undefined}
                aria-current={active === item.id ? 'location' : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          {resume && (
            <a {...resume} className="btn btn-outline btn-sm nav-resume">
              <Download size={15} aria-hidden="true" />
              Resume
            </a>
          )}
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <ul>
              {NAV_ITEMS.map((item, i) => (
                <m.li
                  key={item.id}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + i * 0.035, duration: 0.25, ease: EASE }}
                >
                  <Link to={to(item.id)} onClick={(e) => goTo(e, item.id)} className={active === item.id ? 'is-active' : undefined}>
                    <span className="mobile-menu-index">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </Link>
                </m.li>
              ))}
            </ul>
            <div className="mobile-menu-footer">
              {resume && (
                <a {...resume} className="btn btn-primary" onClick={() => setOpen(false)}>
                  <Download size={16} aria-hidden="true" />
                  Download resume
                </a>
              )}
              {content && <SocialLinks contact={content.contact} />}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
