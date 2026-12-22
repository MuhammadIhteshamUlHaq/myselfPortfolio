import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="admin-loading" role="status">
      <LoaderCircle size={22} className="spin" aria-hidden="true" />
      <span className="sr-only">{label}…</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, back, badge, actions }) {
  const BackIcon = back?.icon;
  return (
    <header className="page-head">
      <div className="page-head-text">
        {back && (
          <Link to={back.to} className="back-crumb">
            {BackIcon && <BackIcon size={14} aria-hidden="true" />} {back.label}
          </Link>
        )}
        <h1>{title || 'Untitled'}</h1>
        {subtitle && <p>{subtitle}</p>}
        {badge && <div className="page-badges">{badge}</div>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function StatusPill({ status }) {
  return <span className={`pill ${status === 'published' ? 'pill-green' : 'pill-muted'}`}>{status === 'published' ? 'Published' : 'Draft'}</span>;
}

export function ErrorNotice({ message, onRetry }) {
  return (
    <div className="state-empty" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
