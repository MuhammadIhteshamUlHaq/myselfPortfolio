import Field, { describedBy } from './Field';
import { LinesInput, ObjectsInput, TagsInput } from './inputs/ListInputs';
import { FileInput, GalleryInput, ImageInput } from './inputs/MediaInputs';
import { IconPicker, MarkdownInput, PeriodInput, SectionsInput, Toggle } from './inputs/OtherInputs';

const GROUPED = new Set(['lines', 'objects', 'image', 'file', 'gallery', 'icon', 'period', 'sections', 'markdown']);

function SimpleInput({ id, field, value, onChange, aria }) {
  switch (field.type) {
    case 'textarea':
      return <textarea id={id} rows={field.rows || 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...aria} />;
    case 'select':
      return (
        <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...aria}>
          {!field.options.includes(value) && <option value="">Choose…</option>}
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    case 'color':
      return (
        <div className="color-input">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={`${field.label} picker`} />
          <input id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={7} spellCheck={false} {...aria} />
        </div>
      );
    case 'date':
      return <input id={id} type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...aria} />;
    default: {
      const listId = field.suggestions ? `${id}-list` : undefined;
      return (
        <>
          <input
            id={id}
            type={field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder || (field.type === 'url' ? 'https://…' : undefined)}
            list={listId}
            spellCheck={field.type === 'url' || field.type === 'slug' ? false : undefined}
            autoCapitalize={field.type === 'url' || field.type === 'slug' || field.type === 'email' ? 'off' : undefined}
            {...aria}
          />
          {listId && (
            <datalist id={listId}>
              {field.suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          )}
        </>
      );
    }
  }
}

/** Renders any field described in schema.js. */
export default function FieldRenderer({ field, id, value, values, onChange, onChangeKey, error, options }) {
  const aria = {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy(id, field.hint, error),
    'aria-required': field.required || undefined,
  };

  if (field.type === 'toggle') {
    return (
      <div className={`afield afield-toggle${field.span === 2 ? ' span-2' : ''}`}>
        <span className="afield-label" aria-hidden="true">
          {field.label}
        </span>
        <Toggle id={id} checked={value} onChange={onChange} label={field.hint || field.label} />
      </div>
    );
  }

  let control;
  switch (field.type) {
    case 'markdown':
      control = <MarkdownInput id={`${id}-input`} value={value} onChange={onChange} {...aria} />;
      break;
    case 'tags':
      control = <TagsInput id={id} value={value} onChange={onChange} {...aria} />;
      break;
    case 'lines':
      control = <LinesInput id={`${id}-add`} value={value} onChange={onChange} />;
      break;
    case 'objects':
      control = (
        <ObjectsInput
          id={id}
          field={field}
          value={value}
          onChange={onChange}
          renderField={(sub, subValue, set, subId) => <FieldRenderer key={sub.name} field={sub} id={subId} value={subValue} onChange={set} />}
        />
      );
      break;
    case 'image':
      control = <ImageInput id={`${id}-upload`} field={field} value={value} onChange={onChange} />;
      break;
    case 'file':
      control = <FileInput id={`${id}-upload`} field={field} value={value} onChange={onChange} {...aria} />;
      break;
    case 'gallery':
      control = <GalleryInput id={`${id}-upload`} field={field} value={value} onChange={onChange} />;
      break;
    case 'icon':
      control = <IconPicker id={`${id}-search`} value={value} onChange={onChange} />;
      break;
    case 'period':
      control = <PeriodInput id={id} field={field} values={values} onChange={onChangeKey} />;
      break;
    case 'sections':
      control = <SectionsInput id={id} value={value} onChange={onChange} />;
      break;
    case 'category':
      control = (
        <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...aria}>
          <option value="" disabled>
            Choose a category…
          </option>
          {(options?.categories ?? []).map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      );
      break;
    default:
      control = <SimpleInput id={id} field={field} value={value} onChange={onChange} aria={aria} />;
  }

  return (
    <Field
      id={id}
      label={field.type === 'period' || field.type === 'sections' ? null : field.label}
      hint={field.hint}
      error={error}
      required={field.required}
      span={field.span}
      group={GROUPED.has(field.type)}
    >
      {control}
    </Field>
  );
}
