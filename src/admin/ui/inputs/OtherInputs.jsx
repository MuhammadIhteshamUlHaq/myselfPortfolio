import { useState } from 'react';
import { Search } from 'lucide-react';
import SkillIcon, { useSkillIcons } from '../../../components/SkillIcon';
import { Markdown } from '../../../utils/markdown';
import { SECTION_KEYS } from '../../schema';

export function Toggle({ id, checked, onChange, label, ...aria }) {
  return (
    <label className="toggle">
      <input id={id} type="checkbox" role="switch" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} {...aria} />
      <span className="toggle-track" aria-hidden="true" />
      <span className="toggle-text">{label}</span>
    </label>
  );
}

export function MarkdownInput({ id, value, onChange, rows = 10, ...aria }) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="markdown-input">
      <div className="segmented" role="group" aria-label="Editor mode">
        <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>
          Write
        </button>
        <button type="button" aria-pressed={preview} onClick={() => setPreview(true)}>
          Preview
        </button>
      </div>
      {preview ? (
        <div className="markdown-preview">
          {value?.trim() ? <Markdown source={value} /> : <p className="muted">Nothing to preview yet.</p>}
        </div>
      ) : (
        <textarea id={id} rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...aria} />
      )}
      <p className="afield-hint">Supports **bold**, *italic*, [links](https://…), lists starting with “-” and ## headings.</p>
    </div>
  );
}

export function IconPicker({ id, value, onChange }) {
  const icons = useSkillIcons();
  const [query, setQuery] = useState('');
  const keys = Object.keys(icons ?? {}).filter((key) => key.includes(query.trim().toLowerCase()));
  return (
    <div className="icon-picker">
      <div className="search-box">
        <Search size={15} aria-hidden="true" />
        <input id={id} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search icons" aria-label="Search icons" />
      </div>
      <div className="icon-grid">
        {keys.map((key) => (
          <button key={key} type="button" aria-pressed={value === key} title={key} onClick={() => onChange(key)}>
            <SkillIcon icon={key} size={20} />
            <span>{key}</span>
          </button>
        ))}
        {icons && keys.length === 0 && <p className="muted">No icon matches. Upload a custom one below.</p>}
      </div>
    </div>
  );
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n) => String(n).padStart(2, '0');

/** Month + year selectors (date inputs are awkward for "Aug 2021"). */
function PointInput({ id, label, value, precision, onChange, disabled }) {
  const [year = '', month = ''] = value ? value.split('-') : [];
  const [draftYear, setDraftYear] = useState(null);
  const shownYear = draftYear ?? year;
  const commit = (y, m) => onChange(`${y}-${precision === 'year' ? '01' : m || '01'}-01`);
  return (
    <fieldset className="point-input" disabled={disabled}>
      <legend>{label}</legend>
      {precision !== 'year' && (
        <select
          value={month}
          onChange={(e) => commit(shownYear || String(new Date().getFullYear()), e.target.value)}
          aria-label={`${label} month`}
        >
          <option value="" disabled>
            Month
          </option>
          {MONTHS.map((name, i) => (
            <option key={name} value={pad(i + 1)}>
              {name}
            </option>
          ))}
        </select>
      )}
      <input
        id={id}
        inputMode="numeric"
        placeholder="Year"
        maxLength={4}
        value={shownYear}
        aria-label={`${label} year`}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, '');
          setDraftYear(next);
          if (next.length === 4) commit(next, month);
        }}
        onBlur={() => {
          // Only clear the date once the field is left empty, so retyping keeps the month.
          if (draftYear === '') onChange(null);
          setDraftYear(null);
        }}
      />
    </fieldset>
  );
}

export function PeriodInput({ id, field, values, onChange }) {
  const precision = values.date_precision || 'month';
  return (
    <div className="period-input">
      <div className="period-row">
        <PointInput id={`${id}-start`} label={field.startLabel || 'Start date'} value={values.start_date} precision={precision} onChange={(v) => onChange('start_date', v)} />
        <PointInput
          label={field.endLabel || 'End date'}
          value={field.allowCurrent && values.is_current ? null : values.end_date}
          precision={precision}
          disabled={field.allowCurrent && values.is_current}
          onChange={(v) => onChange('end_date', v)}
        />
      </div>
      <div className="period-options">
        {field.allowCurrent && (
          <Toggle id={`${id}-current`} checked={values.is_current} onChange={(v) => onChange('is_current', v)} label="I currently work here" />
        )}
        <Toggle
          id={`${id}-precision`}
          checked={precision === 'year'}
          onChange={(v) => onChange('date_precision', v ? 'year' : 'month')}
          label="Show years only"
        />
      </div>
    </div>
  );
}

export function SectionsInput({ id, value, onChange }) {
  const sections = value ?? {};
  const update = (key, name, v) => onChange({ ...sections, [key]: { ...sections[key], [name]: v } });
  return (
    <div className="sections-input">
      {SECTION_KEYS.map(([key, label]) => (
        <fieldset key={key} className="object-item">
          <legend>{label}</legend>
          <div className="form-grid">
            {[
              ['eyebrow', 'Small label'],
              ...(key === 'contact' ? [] : [['title', 'Title'], ['subtitle', 'Subtitle']]),
            ].map(([name, text]) => (
              <div className={`afield${name === 'subtitle' ? ' span-2' : ''}`} key={name}>
                <label className="afield-label" htmlFor={`${id}-${key}-${name}`}>
                  {text}
                </label>
                <input id={`${id}-${key}-${name}`} value={sections[key]?.[name] ?? ''} onChange={(e) => update(key, name, e.target.value)} />
              </div>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
