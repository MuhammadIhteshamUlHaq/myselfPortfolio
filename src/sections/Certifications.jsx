import { useMemo, useState } from 'react';
import { ArrowRight, Award, ExternalLink, FileText, Search, ShieldCheck, X, ZoomIn } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import Lightbox from '../components/Lightbox';
import { EmptyState } from '../components/StateViews';
import { useDialog } from '../hooks/useDialog';
import { formatPoint } from '../utils/format';

const isPdf = (url = '') => /\.pdf($|[?#])/i.test(url);

/** Thumbnail shown on the card: the dedicated image, or a non-PDF legacy file. */
const thumbOf = (cert) => {
  const img = cert.image_url || cert.file_url || '';
  return img && !isPdf(img) ? img : null;
};

/** Full-size file “View Certificate” opens: prefer the PDF, then the image. */
const fileOf = (cert) => cert.pdf_url || cert.image_url || cert.file_url || '';

function CertCard({ cert, onOpen, delay }) {
  const thumb = thumbOf(cert);
  const isFeatured = Boolean(cert.is_featured);

  return (
    <Reveal as="article" className={`cert-card${isFeatured ? ' is-featured' : ''}`} delay={delay}>
      <button
        type="button"
        className="cert-card-media"
        onClick={() => onOpen(cert)}
        aria-label={`View details for ${cert.title}`}
      >
        {thumb ? (
          <img src={thumb} alt={`Certificate: ${cert.title}`} loading="lazy" />
        ) : (
          <span className="cert-media-fallback" aria-hidden="true">
            <FileText size={28} />
            <span>PDF</span>
          </span>
        )}
        {isFeatured && (
          <span className="cert-flag">
            <Award size={12} aria-hidden="true" /> Featured
          </span>
        )}
        <span className="cert-zoom-hint" aria-hidden="true">
          <ZoomIn size={13} /> View
        </span>
      </button>

      <div className="cert-card-body">
        {(cert.issuer || cert.issue_date) && (
          <p className="cert-card-meta">
            {cert.issuer && <span>{cert.issuer}</span>}
            {cert.issue_date && <span>{formatPoint(cert.issue_date)}</span>}
          </p>
        )}
        <h3 className="cert-card-title">
          <button type="button" onClick={() => onOpen(cert)}>
            {cert.title}
          </button>
        </h3>
        {cert.credential_id && <p className="cert-card-id">ID: {cert.credential_id}</p>}
        {cert.tags.length > 0 && (
          <ul className="tag-list" aria-label="Technologies">
            {cert.tags.slice(0, 5).map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="cert-card-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpen(cert)}>
            View Certificate
            <ArrowRight size={15} aria-hidden="true" />
            <span className="sr-only"> — {cert.title}</span>
          </button>
          {cert.credential_url && (
            <a
              className="btn btn-ghost btn-sm"
              href={cert.credential_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Verify Credential <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only"> for {cert.title} (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function CertModal({ cert, onClose, onZoom }) {
  const dialogRef = useDialog(true, onClose);
  const thumb = thumbOf(cert);
  const file = fileOf(cert);
  const fileIsPdf = isPdf(file);
  const facts = [
    ['Issued by', cert.issuer],
    ['Issued', formatPoint(cert.issue_date)],
    cert.expiry_date && ['Expires', formatPoint(cert.expiry_date)],
    cert.credential_id && ['Credential ID', cert.credential_id],
    cert.category && ['Category', cert.category],
  ].filter((entry) => entry && entry[1]);

  return (
    <div
      className="cert-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      ref={dialogRef}
      tabIndex={-1}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="cert-modal-panel">
        <button type="button" className="icon-btn cert-modal-close" onClick={onClose} aria-label="Close certificate">
          <X size={18} aria-hidden="true" />
        </button>

        <div className="cert-modal-media">
          {file && fileIsPdf ? (
            <iframe className="cert-pdf-frame" src={file} title={`${cert.title} — certificate preview`} />
          ) : thumb ? (
            <button
              type="button"
              className="cert-zoomable"
              onClick={() => onZoom(thumb, cert.title)}
              aria-label={`Open a larger preview of ${cert.title}`}
            >
              <img src={thumb} alt={`Certificate: ${cert.title}`} />
              <span className="cert-zoom-hint is-static" aria-hidden="true">
                <ZoomIn size={13} /> Click to zoom
              </span>
            </button>
          ) : (
            <span className="cert-media-fallback cert-media-lg" aria-hidden="true">
              <Award size={40} />
              <span>Certificate</span>
            </span>
          )}
        </div>

        <div className="cert-modal-body">
          {cert.is_featured && (
            <p className="cert-modal-flag">
              <Award size={13} aria-hidden="true" /> Featured certificate
            </p>
          )}
          <h3 id="cert-modal-title">{cert.title}</h3>
          {cert.description && <p className="cert-modal-desc">{cert.description}</p>}

          <dl className="cert-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className={label === 'Credential ID' ? 'cert-mono' : undefined}>{value}</dd>
              </div>
            ))}
          </dl>

          {cert.tags.length > 0 && (
            <ul className="tag-list" aria-label="Technologies">
              {cert.tags.map((tag) => (
                <li key={tag} className="tag">
                  {tag}
                </li>
              ))}
            </ul>
          )}

          <div className="cert-modal-actions">
            {file && (
              <a className="btn btn-primary btn-sm" href={file} target="_blank" rel="noopener noreferrer">
                <FileText size={15} aria-hidden="true" />
                {fileIsPdf ? 'Open full certificate' : 'Open full image'}
                <span className="sr-only"> for {cert.title} (opens in a new tab)</span>
              </a>
            )}
            {cert.credential_url && (
              <a className="btn btn-outline btn-sm" href={cert.credential_url} target="_blank" rel="noopener noreferrer">
                <ShieldCheck size={15} aria-hidden="true" />
                Verify credential <ExternalLink size={13} aria-hidden="true" />
                <span className="sr-only"> for {cert.title} (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Certifications() {
  const { content } = useContent();
  const { certifications, settings } = content;
  const heading = settings.sections.certifications ?? {};

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(null);

  const categories = useMemo(
    () => [...new Set(certifications.map((cert) => cert.category).filter(Boolean))].sort(),
    [certifications],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return certifications.filter(
      (cert) =>
        (category === 'All' || cert.category === category) &&
        (!needle ||
          cert.title.toLowerCase().includes(needle) ||
          (cert.issuer || '').toLowerCase().includes(needle)),
    );
  }, [certifications, query, category]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <section id="certifications" className="section section-alt" aria-labelledby="certifications-title">
      <div className="container">
        <SectionHeading
          id="certifications-title"
          index="06"
          eyebrow={heading.eyebrow || 'Achievements'}
          title={heading.title || 'Certifications & Achievements'}
          subtitle={
            heading.subtitle ||
            'Professional certifications, courses, and credentials that reflect my learning journey and technical development.'
          }
        />

        {certifications.length === 0 ? (
          <EmptyState title="Certificates are on the way" description="New credentials will appear here soon." />
        ) : (
          <>
            <div className="certs-toolbar">
              <div className="certs-search">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by name or issuer…"
                  aria-label="Search certificates by name or issuer"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              {categories.length > 0 && (
                <div className="certs-chips" role="group" aria-label="Filter certificates by category">
                  {['All', ...categories].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`cert-chip${category === item ? ' is-active' : ''}`}
                      aria-pressed={category === item}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="state-empty">
                <p>No certificates match your search.</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="certs-grid">
                {visible.map((cert, index) => (
                  <CertCard key={cert.id} cert={cert} onOpen={setActive} delay={(index % 3) * 0.08} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {active && <CertModal cert={active} onClose={() => setActive(null)} onZoom={(url) => setZoom(url)} />}
      {zoom && (
        <Lightbox
          images={[{ url: zoom, alt: active?.title || 'Certificate' }]}
          index={0}
          onChange={() => {}}
          onClose={() => setZoom(null)}
        />
      )}
    </section>
  );
}
