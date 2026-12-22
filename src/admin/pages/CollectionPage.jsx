import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { initials } from '../../utils/format';
import { deleteRecord, describeError, listDrafts, listRecords, publishRecord, reorderRecords } from '../api';
import { useConfirm } from '../ui/Confirm';
import { useToast } from '../ui/Toast';
import { ErrorNotice, PageHeader, Spinner, StatusPill } from '../ui/common';

const FILTERS = [
  ['all', 'All'],
  ['published', 'Published'],
  ['draft', 'Drafts'],
];

/** Shared behaviour for publish / unpublish / delete from a list. */
export function useRowActions(resource, reload) {
  const confirm = useConfirm();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);

  const run = async (id, action, message) => {
    setBusyId(id);
    try {
      await action();
      await reload();
      toast.success(message);
    } catch (error) {
      toast.error(describeError(error));
    } finally {
      setBusyId(null);
    }
  };

  return {
    busyId,
    publish: (row) => run(row.id, () => publishRecord(resource.table, row.id, 'published'), `Published “${resource.nameOf(row)}”.`),
    unpublish: async (row) => {
      const ok = await confirm({
        title: 'Unpublish this item?',
        message: `“${resource.nameOf(row)}” will be hidden from the public site.`,
        confirmLabel: 'Unpublish',
      });
      if (ok) await run(row.id, () => publishRecord(resource.table, row.id, 'draft'), 'Unpublished.');
    },
    remove: async (row) => {
      const ok = await confirm({
        title: `Delete this ${resource.singular}?`,
        message: `“${resource.nameOf(row)}” will be permanently removed. This can’t be undone.`,
        confirmLabel: 'Delete',
        danger: true,
      });
      if (ok) await run(row.id, () => deleteRecord(resource.table, row.id), 'Deleted.');
    },
  };
}

export function RecordRow({ resource, row, editPath, pending, actions, index, total, onMove, thumb }) {
  const name = resource.nameOf(row);
  const busy = actions.busyId === row.id;
  const image = resource.imageOf?.(row);
  return (
    <li className="record-row" aria-busy={busy}>
      {onMove && (
        <div className="reorder">
          <button type="button" className="icon-btn icon-btn-sm" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${name} up`}>
            <ArrowUp size={14} />
          </button>
          <button type="button" className="icon-btn icon-btn-sm" disabled={index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${name} down`}>
            <ArrowDown size={14} />
          </button>
        </div>
      )}
      {thumb ?? (
        <span className="record-thumb" aria-hidden="true">
          {image ? <img src={image} alt="" loading="lazy" /> : initials(name)}
        </span>
      )}
      <div className="record-main">
        <Link to={editPath} className="record-name">
          {name}
        </Link>
        <p>{resource.subtitleOf(row)}</p>
        <div className="record-pills">
          <StatusPill status={row.status} />
          {pending && row.status === 'published' && <span className="pill pill-amber">Unpublished changes</span>}
          {row.is_featured && <span className="pill pill-accent">Featured</span>}
        </div>
      </div>
      <div className="record-actions">
        {row.status === 'published' ? (
          <>
            {pending && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => actions.publish(row)} disabled={busy}>
                <Upload size={14} aria-hidden="true" /> Publish
              </button>
            )}
            <button type="button" className="icon-btn" onClick={() => actions.unpublish(row)} disabled={busy} aria-label={`Unpublish ${name}`} title="Unpublish">
              <EyeOff size={16} />
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => actions.publish(row)} disabled={busy}>
            <Eye size={14} aria-hidden="true" /> Publish
          </button>
        )}
        <Link to={editPath} className="icon-btn" aria-label={`Edit ${name}`} title="Edit">
          <Pencil size={16} />
        </Link>
        <button type="button" className="icon-btn icon-btn-danger" onClick={() => actions.remove(row)} disabled={busy} aria-label={`Delete ${name}`} title="Delete">
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}

export default function CollectionPage({ resource, resourceKey }) {
  const [data, setData] = useState({ status: 'loading', rows: [], pending: new Set() });
  const [filter, setFilter] = useState('all');
  const toast = useToast();
  useDocumentMeta({ title: `${resource.title} · Admin` });

  const load = useCallback(async () => {
    try {
      const [rows, drafts] = await Promise.all([listRecords(resource.table), listDrafts()]);
      const pending = new Set(drafts.filter((d) => d.table_name === resource.table).map((d) => d.record_id));
      setData({ status: 'ready', rows, pending });
    } catch (error) {
      setData((d) => ({ ...d, status: 'error', message: describeError(error) }));
    }
  }, [resource]);

  useEffect(() => {
    load();
  }, [load]);

  const actions = useRowActions(resource, load);

  const move = async (from, to) => {
    const rows = [...data.rows];
    const [row] = rows.splice(from, 1);
    rows.splice(to, 0, row);
    const previous = data.rows;
    setData((d) => ({ ...d, rows }));
    try {
      await reorderRecords(resource.table, rows.map((r) => r.id));
    } catch (error) {
      setData((d) => ({ ...d, rows: previous }));
      toast.error(describeError(error));
    }
  };

  const visible = data.rows.filter((r) => filter === 'all' || r.status === filter);

  return (
    <>
      <PageHeader
        title={resource.title}
        subtitle={filter === 'all' ? 'The order here is the order on your site.' : 'Switch to “All” to reorder.'}
        actions={
          <Link to={`/admin/${resourceKey}/new`} className="btn btn-primary btn-sm">
            <Plus size={15} aria-hidden="true" /> New {resource.singular}
          </Link>
        }
      />

      <div className="segmented" role="group" aria-label="Filter">
        {FILTERS.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {label}
            <span className="count">{key === 'all' ? data.rows.length : data.rows.filter((r) => r.status === key).length}</span>
          </button>
        ))}
      </div>

      {data.status === 'loading' && <Spinner />}
      {data.status === 'error' && <ErrorNotice message={data.message} onRetry={load} />}
      {data.status === 'ready' && visible.length === 0 && (
        <div className="state-empty">
          <p>{data.rows.length ? 'Nothing matches this filter.' : `No ${resource.title.toLowerCase()} yet.`}</p>
          {!data.rows.length && (
            <Link to={`/admin/${resourceKey}/new`} className="btn btn-outline btn-sm">
              Add your first {resource.singular}
            </Link>
          )}
        </div>
      )}
      {visible.length > 0 && (
        <ul className="record-list">
          {visible.map((row, index) => (
            <RecordRow
              key={row.id}
              resource={resource}
              row={row}
              editPath={`/admin/${resourceKey}/${row.id}`}
              pending={data.pending.has(String(row.id))}
              actions={actions}
              index={index}
              total={visible.length}
              onMove={filter === 'all' ? move : undefined}
            />
          ))}
        </ul>
      )}
    </>
  );
}
