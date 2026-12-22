import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function NotFound({ what = 'page' }) {
  const basePath = useContent()?.basePath ?? '';
  useDocumentMeta({ title: 'Not found · Muhammad Ihtesham Ul Haq' });
  return (
    <div className="full-state not-found">
      <p className="eyebrow">404</p>
      <h1>This {what} doesn’t exist</h1>
      <p>It may have been moved or unpublished.</p>
      <Link className="btn btn-outline btn-sm" to={basePath || '/'}>
        <ArrowLeft size={15} aria-hidden="true" />
        Back home
      </Link>
    </div>
  );
}
