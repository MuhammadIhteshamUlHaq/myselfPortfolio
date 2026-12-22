/**
 * Profile photo, with a typographic monogram placeholder until one is uploaded
 * (Admin → About Me, or Website Settings).
 */
export default function Portrait({ src, name, monogram = 'IH', eager = false, className = '' }) {
  return (
    <div className={`portrait ${className}`}>
      {src ? (
        <img
          src={src}
          alt={`Portrait of ${name}`}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
        />
      ) : (
        <div className="portrait-placeholder" role="img" aria-label={`${name} monogram`}>
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <pattern id="portrait-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="rgba(226, 232, 255, 0.05)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="400" height="500" fill="url(#portrait-grid)" />
            <g fill="none" stroke="currentColor" className="portrait-rings">
              <circle cx="200" cy="235" r="88" />
              <circle cx="200" cy="235" r="138" strokeDasharray="2 8" />
              <circle cx="200" cy="235" r="196" />
            </g>
          </svg>
          <span className="portrait-monogram">{monogram.slice(0, 3)}</span>
        </div>
      )}
    </div>
  );
}
