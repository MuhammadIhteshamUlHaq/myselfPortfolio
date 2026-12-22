import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CONTENT_CACHE_KEY, isBackendConfigured } from '../utils/config';
import { normalizeContent } from '../utils/content';
import { fetchPublicContent } from '../utils/publicApi';

export const ContentContext = createContext(null);
export const useContent = () => useContext(ContentContext);

function readCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(CONTENT_CACHE_KEY));
    return cached?.settings ? cached : null;
  } catch {
    return null;
  }
}

function writeCache(raw) {
  try {
    localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(raw));
  } catch {
    /* storage full or disabled — caching is optional */
  }
}

/** Build-time snapshot, used only when the live API can't be reached. */
async function fetchSnapshot() {
  const response = await fetch('/content.json');
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) throw new Error('no snapshot');
  return response.json();
}

export function PublicContentProvider({ children }) {
  const [state, setState] = useState(() => {
    if (!isBackendConfigured) return { status: 'unconfigured', content: null };
    const cached = readCache();
    return cached ? { status: 'ready', content: normalizeContent(cached) } : { status: 'loading', content: null };
  });

  const load = useCallback(async (signal) => {
    if (!isBackendConfigured) return;
    try {
      const raw = await fetchPublicContent(signal);
      writeCache(raw);
      setState({ status: 'ready', content: normalizeContent(raw) });
    } catch (error) {
      if (error.name === 'AbortError') return;
      console.error('Could not load portfolio content:', error);
      try {
        const snapshot = await fetchSnapshot();
        setState((s) => (s.content ? s : { status: 'ready', content: normalizeContent(snapshot) }));
      } catch {
        setState((s) => (s.content ? s : { status: 'error', content: null }));
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const retry = () => {
    setState({ status: 'loading', content: null });
    load();
  };

  return <ContentContext.Provider value={{ ...state, retry, basePath: '' }}>{children}</ContentContext.Provider>;
}
