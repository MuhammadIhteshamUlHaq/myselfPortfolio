import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Eye, RefreshCw } from 'lucide-react';
import { ContentContext } from '../../context/ContentContext';
import { ErrorState, PageLoader, SetupNotice } from '../../components/StateViews';
import { isBackendConfigured } from '../../utils/config';
import { normalizeContent } from '../../utils/content';
import { describeError, getRecord, listDrafts, listRecords } from '../api';
import { AuthProvider, useAuth } from '../auth';
import { NotAuthorized, safeNext } from '../pages/AuthPages';
import '../../styles/admin.css';

const STORE = 'portfolio-preview';
const SINGLETONS = { settings: 'website_settings', profile: 'profile', contact: 'contact_info' };
const COLLECTIONS = ['projects', 'experience', 'education', 'skills', 'certifications'];

/** Options arrive in the URL and survive navigation and reloads within the tab. */
function readOptions(search) {
  const params = new URLSearchParams(search);
  if (params.has('include') || params.has('back') || params.has('drafts')) {
    const options = {
      include: params.get('include')?.split(',') ?? [],
      back: safeNext(params.get('back')),
      all: params.get('drafts') === 'all',
    };
    sessionStorage.setItem(STORE, JSON.stringify(options));
    return options;
  }
  try {
    return JSON.parse(sessionStorage.getItem(STORE)) ?? { include: [], back: '/admin', all: false };
  } catch {
    return { include: [], back: '/admin', all: false };
  }
}

function PreviewContent({ children }) {
  const { pathname, search } = useLocation();
  const [options, setOptions] = useState(() => readOptions(search));
  const [data, setData] = useState({ status: 'loading', raw: null });

  const load = useCallback(async () => {
    try {
      const singletonNames = Object.keys(SINGLETONS);
      const [drafts, categories, ...rest] = await Promise.all([
        listDrafts(),
        listRecords('skill_categories'),
        ...singletonNames.map((name) => getRecord(SINGLETONS[name], 1)),
        ...COLLECTIONS.map((table) => listRecords(table)),
      ]);
      const raw = { skill_categories: categories };
      singletonNames.forEach((name, i) => {
        raw[name] = rest[i] ?? {};
      });
      COLLECTIONS.forEach((table, i) => {
        raw[table] = rest[singletonNames.length + i];
      });
      setData({ status: 'ready', raw, drafts });
    } catch (error) {
      setData({ status: 'error', message: describeError(error) });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const content = useMemo(() => {
    if (data.status !== 'ready') return null;
    const draftFor = new Map(data.drafts.map((d) => [`${d.table_name}:${d.record_id}`, d.data]));
    const merge = (table, row) => ({ ...row, ...draftFor.get(`${table}:${row.id}`) });
    const slug = pathname.match(/^\/preview\/projects\/([^/]+)/)?.[1];

    const raw = { ...data.raw };
    for (const [name, table] of Object.entries(SINGLETONS)) raw[name] = merge(table, data.raw[name]);
    for (const table of COLLECTIONS) {
      raw[table] = data.raw[table]
        .map((row) => merge(table, row))
        .filter(
          (row) =>
            options.all ||
            row.status === 'published' ||
            options.include.includes(`${table}:${row.id}`) ||
            (table === 'projects' && row.slug === slug),
        );
    }
    return normalizeContent(raw);
  }, [data, options, pathname]);

  // Don't leave draft colours behind when returning to the dashboard.
  useEffect(
    () => () => {
      for (const name of ['--accent', '--accent-2', '--on-accent']) document.documentElement.style.removeProperty(name);
    },
    [],
  );

  const toggleAll = (all) => {
    const next = { ...options, all };
    sessionStorage.setItem(STORE, JSON.stringify(next));
    setOptions(next);
  };

  const banner = (
    <div className="preview-banner" role="region" aria-label="Preview controls">
      <span className="preview-label">
        <Eye size={15} aria-hidden="true" /> Preview
      </span>
      <label className="preview-all">
        <input type="checkbox" checked={options.all} onChange={(e) => toggleAll(e.target.checked)} />
        All drafts
      </label>
      <button type="button" className="icon-btn icon-btn-sm" onClick={load} aria-label="Refresh preview" title="Refresh">
        <RefreshCw size={14} />
      </button>
      <Link className="btn btn-primary btn-sm" to={options.back}>
        <ArrowLeft size={14} aria-hidden="true" /> Back to editing
      </Link>
    </div>
  );

  const value = {
    status: data.status === 'loading' ? 'loading' : 'ready',
    content,
    retry: load,
    basePath: '/preview',
    preview: true,
    banner,
  };

  if (data.status === 'error') {
    return <ErrorState title="The preview couldn’t load" message={data.message} onRetry={load} />;
  }
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

function Gate({ children }) {
  const { loading, session, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Loading preview" />;
  if (!session) {
    return <Navigate to={`/admin/login?next=${encodeURIComponent(location.pathname + location.search + location.hash)}`} replace />;
  }
  if (!isAdmin) return <NotAuthorized />;
  return <PreviewContent>{children}</PreviewContent>;
}

export default function PreviewProvider({ children }) {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (!isBackendConfigured) return <SetupNotice />;
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}
