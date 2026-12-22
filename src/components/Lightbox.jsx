import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDialog } from '../hooks/useDialog';

export default function Lightbox({ images, index, onChange, onClose }) {
  const open = index !== null;
  const ref = useDialog(open, onClose);
  const count = images.length;

  useEffect(() => {
    if (!open || count < 2) return undefined;
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onChange((index + 1) % count);
      if (event.key === 'ArrowLeft') onChange((index - 1 + count) % count);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, index, count, onChange]);

  if (!open) return null;
  const image = images[index];

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot viewer" ref={ref} tabIndex={-1}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button type="button" className="icon-btn lightbox-close" onClick={onClose} aria-label="Close viewer">
        <X size={20} />
      </button>
      {count > 1 && (
        <button type="button" className="icon-btn lightbox-prev" onClick={() => onChange((index - 1 + count) % count)} aria-label="Previous screenshot">
          <ChevronLeft size={22} />
        </button>
      )}
      <figure>
        <img src={image.url} alt={image.alt || `Screenshot ${index + 1}`} />
        <figcaption>
          {image.alt || `Screenshot ${index + 1}`} · {index + 1} / {count}
        </figcaption>
      </figure>
      {count > 1 && (
        <button type="button" className="icon-btn lightbox-next" onClick={() => onChange((index + 1) % count)} aria-label="Next screenshot">
          <ChevronRight size={22} />
        </button>
      )}
    </div>
  );
}
