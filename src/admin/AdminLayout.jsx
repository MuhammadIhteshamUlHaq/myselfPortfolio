import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Award, Briefcase, Contact, ExternalLink, Eye, FolderKanban, GraduationCap, LayoutDashboard, LogOut,
  Mail, Menu, Settings2, ShieldCheck, Sparkles, UserRound, X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useDialog } from '../hooks/useDialog';
import { countUnread } from './api';
import { useAuth } from './auth';

const NAV = [
  {
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/messages', label: 'Messages', icon: Mail, badge: true },
    ],
  },
  {
    heading: 'Content',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { to: '/admin/experience', label: 'Experience', icon: Briefcase },
      { to: '/admin/education', label: 'Education', icon: GraduationCap },
      { to: '/admin/skills', label: 'Skills', icon: Sparkles },
      { to: '/admin/certifications', label: 'Certifications', icon: Award },
    ],
  },
  {
    heading: 'Site',
    items: [
      { to: '/admin/about', label: 'About Me', icon: UserRound },
      { to: '/admin/contact', label: 'Contact Information', icon: Contact },
      { to: '/admin/settings', label: 'Website Settings', icon: Settings2 },
      { to: '/admin/account', label: 'Account', icon: ShieldCheck },
    ],
  },
];

function NavContent({ unread, onNavigate }) {
  const { session, signOut } = useAuth();
  return (
    <>
      <nav aria-label="Admin">
        {NAV.map((group, i) => (
          <div className="side-group" key={group.heading ?? i}>
            {group.heading && <p>{group.heading}</p>}
            <ul>
              {group.items.map(({ to, label, icon: Icon, end, badge }) => (
                <li key={to}>
                  <NavLink to={to} end={end} onClick={onNavigate} className="side-link">
                    <Icon size={17} aria-hidden="true" />
                    <span>{label}</span>
                    {badge && unread > 0 && (
                      <span className="side-badge">
                        {unread}
                        <span className="sr-only"> unread</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="side-footer">
        <Link to="/preview?drafts=all&back=/admin" className="side-link" onClick={onNavigate}>
          <Eye size={17} aria-hidden="true" />
          <span>Preview drafts</span>
        </Link>
        <a href="/" target="_blank" rel="noopener" className="side-link">
          <ExternalLink size={17} aria-hidden="true" />
          <span>View live site</span>
        </a>
        <button type="button" className="side-link" onClick={signOut}>
          <LogOut size={17} aria-hidden="true" />
          <span>Sign out</span>
        </button>
        <p className="side-user" title={session?.user?.email}>
          {session?.user?.email}
        </p>
      </div>
    </>
  );
}

export default function AdminLayout() {
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const menuRef = useDialog(menuOpen, () => setMenuOpen(false));

  const refreshUnread = useCallback(async () => {
    try {
      setUnread(await countUnread());
    } catch {
      /* the badge is a nicety */
    }
  }, []);

  useEffect(() => {
    refreshUnread();
  }, [pathname, refreshUnread]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="admin">
      <a className="skip-link" href="#admin-main">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link to="/admin" className="side-brand">
          <Logo size={32} />
          <span>Portfolio admin</span>
        </Link>
        <NavContent unread={unread} />
      </aside>

      <header className="topbar">
        <Link to="/admin" className="side-brand">
          <Logo size={30} />
          <span>Portfolio admin</span>
        </Link>
        <button type="button" className="icon-btn" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label="Open menu">
          <Menu size={18} />
          {unread > 0 && <span className="menu-dot" aria-hidden="true" />}
        </button>
      </header>

      {menuOpen && (
        <div className="drawer-backdrop" onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}>
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu" ref={menuRef} tabIndex={-1}>
            <div className="drawer-head">
              <span>Menu</span>
              <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <NavContent unread={unread} onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <main id="admin-main" className="admin-main" tabIndex={-1}>
        <Outlet context={{ unread, refreshUnread }} />
      </main>
    </div>
  );
}
