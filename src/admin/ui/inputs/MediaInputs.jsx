import { useId, useRef, useState } from 'react';
import { ExternalLink, FileText, ImageOff, Link2, LoaderCircle, Plus, Upload, X } from 'lucide-react';
import { describeError, uploadFile } from '../../api';
import { useToast } from '../Toast';
import { useBusy } from '../busy';
import { MoveButtons } from './ListInputs';

const isPdf = (url = '') => /\.pdf($|\?)/i.test(url);

function useUpload(folder) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const track = useBusy();
  const upload = async (files) => {
    setBusy(true);
    const urls = [];
    try {
      await track(
        (async () => {
          for (const file of files) urls.push(await uploadFile(file, folder));
        })(),
      );
    } catch (error) {
      toast.error(`Upload failed: ${describeError(error)}`);
    } finally {
      setBusy(false);
    }
    return urls;
  };
  return [busy, upload];
}

function UploadButton({ id, accept, multiple, busy, onFiles, children }) {
  const input = useRef(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const files = [...e.target.files];
          e.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
      <button type="button" id={id} className="btn btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Upload size={15} aria-hidden="true" />}
        {busy ? 'Uploading…' : children}
      </button>
    </>
  );
}

/** Lets the admin paste a link instead of uploading. */
function UrlToggle({ value, onChange, label }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!open) {
    return (
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
        <Link2 size={15} aria-hidden="true" /> Use a link
      </button>
    );
  }
  return (
    <div className="url-row">
      <label htmlFor={id} className="sr-only">
        {label} link
      </label>
      <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="https://…" autoFocus />
    </div>
  );
}

export function ImageInput({ id, field, value, onChange }) {
  const [busy, upload] = useUpload(field.folder);
  const [broken, setBroken] = useState(null);
  const accept = field.accept || 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
  return (
    <div className="image-input">
      <div className="image-preview">
        {value && broken !== value ? (
          <img src={value} alt="" onError={() => setBroken(value)} />
        ) : (
          <span className="image-empty">
            <ImageOff size={20} aria-hidden="true" />
            {value ? 'Can’t load image' : 'No image'}
          </span>
        )}
      </div>
      <div className="image-controls">
        <UploadButton id={id} accept={accept} busy={busy} onFiles={async (files) => {
          const [url] = await upload(files.slice(0, 1));
          if (url) onChange(url);
        }}>
          {value ? 'Replace' : 'Upload image'}
        </UploadButton>
        {value && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange('')}>
            <X size={15} aria-hidden="true" /> Remove
          </button>
        )}
        <UrlToggle value={value} onChange={onChange} label={field.label} />
      </div>
    </div>
  );
}

export function FileInput({ id, field, value, onChange, ...aria }) {
  const [busy, upload] = useUpload(field.folder);
  return (
    <div className="file-input">
      <div className="file-row">
        <FileText size={18} aria-hidden="true" />
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload a file" aria-label={`${field.label} link`} {...aria} />
        {value && (
          <a className="icon-btn icon-btn-sm" href={value} target="_blank" rel="noopener noreferrer" aria-label={`Open current ${field.label}`}>
            <ExternalLink size={15} />
          </a>
        )}
      </div>
      <div className="image-controls">
        <UploadButton id={id} accept={field.accept} busy={busy} onFiles={async (files) => {
          const [url] = await upload(files.slice(0, 1));
          if (url) onChange(url);
        }}>
          {value ? 'Replace file' : 'Upload file'}
        </UploadButton>
        {value && !isPdf(value) && /image/.test(field.accept || '') && <img className="file-thumb" src={value} alt="" />}
      </div>
    </div>
  );
}

export function GalleryInput({ id, field, value, onChange }) {
  const [busy, upload] = useUpload(field.folder);
  const [link, setLink] = useState('');
  const shots = value ?? [];
  const move = (a, b) => {
    const next = [...shots];
    const [item] = next.splice(a, 1);
    next.splice(b, 0, item);
    onChange(next);
  };
  const addLink = () => {
    if (!link.trim()) return;
    onChange([...shots, { url: link.trim(), alt: '' }]);
    setLink('');
  };
  return (
    <div className="gallery-input">
      {shots.length > 0 && (
        <ol className="gallery-list">
          {shots.map((shot, i) => (
            <li key={shot.url + i}>
              <img src={shot.url} alt="" />
              <input
                value={shot.alt ?? ''}
                onChange={(e) => onChange(shots.map((s, j) => (j === i ? { ...s, alt: e.target.value } : s)))}
                placeholder="Describe this screenshot"
                aria-label={`Description of screenshot ${i + 1}`}
              />
              <MoveButtons index={i} length={shots.length} label={`screenshot ${i + 1}`} onMove={move} onRemove={(j) => onChange(shots.filter((_, k) => k !== j))} />
            </li>
          ))}
        </ol>
      )}
      <div className="image-controls">
        <UploadButton id={id} accept="image/png,image/jpeg,image/webp,image/gif" multiple busy={busy} onFiles={async (files) => {
          const urls = await upload(files);
          if (urls.length) onChange([...shots, ...urls.map((url) => ({ url, alt: '' }))]);
        }}>
          Upload screenshots
        </UploadButton>
        <div className="url-row">
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLink())}
            placeholder="…or paste an image link"
            aria-label="Screenshot link"
          />
          <button type="button" className="btn btn-ghost btn-sm" onClick={addLink} disabled={!link.trim()}>
            <Plus size={15} aria-hidden="true" /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
