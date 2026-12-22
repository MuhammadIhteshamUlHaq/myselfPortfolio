import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, FolderKanban, Mail, Plus, Sparkles, UserRound } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { describeError, listDrafts, listMessages, listRecords } from '../api';
import { COLLECTIONS, SINGLETONS } from '../schema';
import { ErrorNotice, PageHeader, Spinner } from '../ui/common';
import { formatDateTime } from './MessagesPage';

const singletonKey = (table) => Object.keys(SINGLETONS).find((key) => SINGLETONS[key].table === table);

export default function Dashboard() {
  const [data, setData] = useState({ status: 'loading' });
  useDocumentMeta({ title: 'Overview · Admin' });

  const load = useCallback(async () => {
    try {
      const keys = Object.keys(COLLECTIONS);
      const [drafts, messages, ...lists] = await Promise.all([
        listDrafts(),
        listMessages(100),
        ...keys.map((key) => listRecords(COLLECTIONS[key].table)),
      ]);
      const records = Object.fromEntries(keys.map((key, i) => [key, lists[i]]));
      setData({ status: 'ready', drafts, messages, records });
    } catch (error) {
      setData({ status: 'error', message: describeError(error) });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (data.status === 'loading') return <Spinner />;
  if (data.status === 'error') return <ErrorNotice message={data.message} onRetry={load} />;

  const { drafts, messages, records } = data;

  // Edits waiting to be published, plus items that have never been published.
  const pending = drafts.map((draft) => {
    const single = singletonKey(draft.table_name);
    if (single) return { key: `s-${single}`, name: SINGLETONS[single].title, kind: 'Unpublished changes', to: `/admin/${single}` };
    const key = Object.keys(COLLECTIONS).find((k) => COLLECTIONS[k].table === draft.table_name);
    const record = records[key]?.find((r) => String(r.id) === draft.record_id);
    return record && { key: `c-${record.id}`, name: COLLECTIONS[key].nameOf(record), kind: 'Unpublished changes', to: `/admin/${key}/${record.id}` };
  });
  for (const [key, rows] of Object.entries(records)) {
    for (const row of rows) {
      if (row.status === 'draft') {
        pending.push({ key: `d-${row.id}`, name: COLLECTIONS[key].nameOf(row), kind: `Draft ${COLLECTIONS[key].singular}`, to: `/admin/${key}/${row.id}` });
      }
    }
  }
  const waiting = pending.filter(Boolean);
  const unread = messages.filter((m) => !m.is_read).length;
  const published = (key) => records[key].filter((r) => r.status === 'published').length;

  const stats = [
    { label: 'Projects live', value: published('projects'), to: '/admin/projects', icon: FolderKanban },
    { label: 'Skills listed', value: published('skills'), to: '/admin/skills', icon: Sparkles },
    { label: 'Unread messages', value: unread, to: '/admin/messages', icon: Mail },
    { label: 'Drafts & edits', value: waiting.length, to: null, icon: Eye },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Everything on your portfolio is edited here."
        actions={
          <>
            <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
              <Plus size={15} aria-hidden="true" /> New project
            </Link>
            <Link to="/admin/about" className="btn btn-outline btn-sm">
              <UserRound size={15} aria-hidden="true" /> Edit About
            </Link>
          </>
        }
      />

      <ul className="stats">
        {stats.map(({ label, value, to, icon: Icon }) => {
          const content = (
            <>
              <Icon size={18} aria-hidden="true" />
              <strong>{value}</strong>
              <span>{label}</span>
            </>
          );
          return (
            <li key={label}>
              {to ? (
                <Link to={to}>{content}</Link>
              ) : (
                <button type="button" onClick={() => document.getElementById('waiting')?.scrollIntoView({ behavior: 'smooth' })}>
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="dashboard-grid">
        <section className="panel" id="waiting">
          <header className="panel-head">
            <h2>Not on the site yet</h2>
          </header>
          {waiting.length === 0 ? (
            <p className="muted">Everything is published.</p>
          ) : (
            <ul className="simple-list">
              {waiting.map((item) => (
                <li key={item.key}>
                  <Link to={item.to}>
                    <span>{item.name}</span>
                    <small>{item.kind}</small>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Recent messages</h2>
          </header>
          {messages.length === 0 ? (
            <p className="muted">No messages yet.</p>
          ) : (
            <ul className="simple-list">
              {messages.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <Link to="/admin/messages">
                    <span className={m.is_read ? '' : 'strong'}>{m.subject}</span>
                    <small>
                      {m.name} · {formatDateTime(m.created_at)}
                    </small>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
