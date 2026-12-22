/** Label + control + hint + error, wired up for screen readers. */
export default function Field({ id, label, hint, error, required, span, group = false, children }) {
  const Label = group ? 'span' : 'label';
  return (
    <div
      className={`afield${span === 2 ? ' span-2' : ''}${error ? ' has-error' : ''}`}
      {...(group && { role: 'group', 'aria-labelledby': label ? `${id}-label` : undefined, id })}
    >
      {label && (
        <Label className="afield-label" id={`${id}-label`} {...(!group && { htmlFor: id })}>
          {label}
          {required && (
            <span className="req" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {hint && (
        <p className="afield-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="afield-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export const describedBy = (id, hint, error) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
