import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';

const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

export function MoveButtons({ index, length, onMove, onRemove, label }) {
  return (
    <div className="row-actions">
      <button type="button" className="icon-btn icon-btn-sm" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${label} up`}>
        <ArrowUp size={15} />
      </button>
      <button type="button" className="icon-btn icon-btn-sm" disabled={index === length - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${label} down`}>
        <ArrowDown size={15} />
      </button>
      <button type="button" className="icon-btn icon-btn-sm icon-btn-danger" onClick={() => onRemove(index)} aria-label={`Remove ${label}`}>
        <Trash2 size={15} />
      </button>
    </div>
  );
}

/** Chips: type and press Enter or comma. Backspace removes the last one. */
export function TagsInput({ id, value, onChange, placeholder = 'Type and press Enter', ...aria }) {
  const [text, setText] = useState('');
  const tags = value ?? [];
  const add = (raw) => {
    const parts = raw.split(',').map((t) => t.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...tags];
    for (const part of parts) if (!next.some((t) => t.toLowerCase() === part.toLowerCase())) next.push(part);
    onChange(next);
    setText('');
  };
  return (
    <div className="tags-input">
      {tags.map((tag, i) => (
        <span key={tag} className="chip">
          {tag}
          <button type="button" onClick={() => onChange(tags.filter((_, j) => j !== i))} aria-label={`Remove ${tag}`}>
            <X size={13} />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={text}
        placeholder={tags.length ? '' : placeholder}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(text);
          } else if (e.key === 'Backspace' && !text && tags.length) {
            onChange(tags.slice(0, -1));
          }
        }}
        onBlur={() => add(text)}
        {...aria}
      />
    </div>
  );
}

/** One text input per bullet point. */
export function LinesInput({ id, value, onChange }) {
  const lines = value ?? [];
  const update = (i, v) => onChange(lines.map((line, j) => (j === i ? v : line)));
  return (
    <div className="lines-input">
      {lines.map((line, i) => (
        <div className="line-row" key={i}>
          <input
            value={line}
            onChange={(e) => update(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onChange([...lines.slice(0, i + 1), '', ...lines.slice(i + 1)]);
                const container = e.currentTarget.closest('.lines-input');
                requestAnimationFrame(() => container?.querySelectorAll('input')[i + 1]?.focus());
              }
            }}
            aria-label={`Item ${i + 1}`}
            autoFocus={false}
          />
          <MoveButtons
            index={i}
            length={lines.length}
            label={`item ${i + 1}`}
            onMove={(a, b) => onChange(move(lines, a, b))}
            onRemove={(j) => onChange(lines.filter((_, k) => k !== j))}
          />
        </div>
      ))}
      <button type="button" id={id} className="btn btn-outline btn-sm add-row" onClick={() => onChange([...lines, ''])}>
        <Plus size={15} aria-hidden="true" /> Add item
      </button>
    </div>
  );
}

/** Repeatable group of fields, e.g. journey milestones or social links. */
export function ObjectsInput({ id, field, value, onChange, renderField }) {
  const items = value ?? [];
  const update = (i, name, v) => onChange(items.map((item, j) => (j === i ? { ...item, [name]: v } : item)));
  const empty = Object.fromEntries(field.fields.map((f) => [f.name, f.type === 'tags' ? [] : f.type === 'select' ? f.options[0] : '']));
  return (
    <div className="objects-input">
      {items.map((item, i) => (
        <fieldset className="object-item" key={i}>
          <legend className="sr-only">{`${field.label} ${i + 1}`}</legend>
          <div className="object-head">
            <span className="object-index">{String(i + 1).padStart(2, '0')}</span>
            <span className="object-title">{item.title || item.label || 'Untitled'}</span>
            <MoveButtons
              index={i}
              length={items.length}
              label={item.title || item.label || `entry ${i + 1}`}
              onMove={(a, b) => onChange(move(items, a, b))}
              onRemove={(j) => onChange(items.filter((_, k) => k !== j))}
            />
          </div>
          <div className="form-grid">
            {field.fields.map((sub) =>
              renderField(sub, item[sub.name], (v) => update(i, sub.name, v), `${id}-${i}-${sub.name}`),
            )}
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn btn-outline btn-sm add-row" onClick={() => onChange([...items, empty])}>
        <Plus size={15} aria-hidden="true" /> {field.addLabel || 'Add entry'}
      </button>
    </div>
  );
}
