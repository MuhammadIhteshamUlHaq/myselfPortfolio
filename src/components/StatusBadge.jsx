function tone(status) {
  if (/progress|develop|learning|concept|prototype/i.test(status)) return 'amber';
  if (/live|founder|complete|shipped/i.test(status)) return 'green';
  return 'accent';
}

export default function StatusBadge({ children }) {
  if (!children) return null;
  return (
    <span className={`status-badge tone-${tone(children)}`}>
      <span className="status-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
