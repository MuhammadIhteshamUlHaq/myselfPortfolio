import { Inbox, RefreshCw, TriangleAlert } from 'lucide-react';

export function EmptyState({ title, description, icon: Icon = Inbox, children }) {
  return (
    <div className="state state-empty">
      <Icon size={22} aria-hidden="true" />
      <p className="state-title">{title}</p>
      {description && <p>{description}</p>}
      {children}
    </div>
  );
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** Placeholder that mirrors the hero layout while content loads. */
export function HeroSkeleton() {
  return (
    <div className="hero hero-skeleton" role="status" aria-label="Loading portfolio">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="skeleton" style={{ width: '40%', height: 14 }} />
          <span className="skeleton" style={{ width: '55%', height: 30 }} />
          <span className="skeleton" style={{ width: '95%', height: 56 }} />
          <span className="skeleton" style={{ width: '80%', height: 56 }} />
          <span className="skeleton" style={{ width: '70%', height: 18 }} />
          <span className="skeleton" style={{ width: '50%', height: 44 }} />
        </div>
        <div className="hero-visual">
          <span className="skeleton hero-skeleton-frame" />
        </div>
      </div>
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, children }) {
  return (
    <div className="full-state" role="alert">
      <TriangleAlert size={30} aria-hidden="true" />
      <h1>{title}</h1>
      {message && <p>{message}</p>}
      <div className="state-actions">
        {onRetry && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function SetupNotice() {
  return (
    <div className="full-state" role="alert">
      <TriangleAlert size={30} aria-hidden="true" />
      <h1>Connect the database</h1>
      <p>
        Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env.local</code> (or in your
        hosting provider), then restart. See the README for the steps.
      </p>
    </div>
  );
}
