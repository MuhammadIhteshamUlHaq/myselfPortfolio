import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useContent } from '../context/ContentContext';

export function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

/**
 * Links to home-page sections. On the home page they scroll smoothly; from
 * another page the router navigates and jumps straight to the section.
 */
export function useAnchorNav() {
  const basePath = useContent()?.basePath ?? '';
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname.replace(/\/+$/, '') === basePath;

  const to = useCallback(
    (id) => ({ pathname: basePath || '/', hash: id === 'home' ? '' : `#${id}` }),
    [basePath],
  );

  const onClick = (id) => (event) => {
    if (!onHome || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate(to(id), { replace: true, preventScrollReset: true });
    requestAnimationFrame(() => {
      if (id === 'home') window.scrollTo({ top: 0, behavior: scrollBehavior() });
      else document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    });
  };

  return { to, onClick, onHome };
}
