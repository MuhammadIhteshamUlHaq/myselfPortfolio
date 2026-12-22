import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import Navbar from './Navbar';
import Footer from './Footer';
import { ErrorState, HeroSkeleton, SetupNotice } from './StateViews';
import { applyTheme } from '../utils/theme';

export default function PublicLayout() {
  const { status, content, retry, banner } = useContent();
  const { pathname, hash } = useLocation();
  const initialHash = useRef(hash);

  useEffect(() => {
    if (content) applyTheme(content.settings);
  }, [content]);

  // A direct visit to /#contact should land there once content has rendered.
  useEffect(() => {
    if (!content || !initialHash.current) return;
    const id = decodeURIComponent(initialHash.current.slice(1));
    initialHash.current = '';
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, [content]);

  if (status === 'unconfigured') return <SetupNotice />;
  if (status === 'loading') return <HeroSkeleton />;
  if (!content) {
    return (
      <ErrorState
        title="The portfolio couldn’t load"
        message="The content service didn’t respond. Check your connection and try again."
        onRetry={retry}
      />
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {banner}
      <Navbar />
      <main id="main" tabIndex={-1}>
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  );
}
