import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ChevronDown, Mail, MailOpen, RefreshCw, Reply, Trash2 } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { copyText } from '../../utils/clipboard';
import { deleteMessage, describeError, listMessages, setMessageRead } from '../api';
import { useConfirm } from '../ui/Confirm';
import { useToast } from '../ui/Toast';
import { ErrorNotice, PageHeader, Spinner } from '../ui/common';

export const formatDateTime = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function MessagesPage() {
  const [data, setData] = useState({ status: 'loading', messages: [] });
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);
  const { refreshUnread } = useOutletContext();
  const toast = useToast();
  const confirm = useConfirm();
  useDocumentMeta({ title: 'Messages · Admin' });

  const load = useCallback(async () => {
    try {
      setData({ status: 'ready', messages: await listMessages() });
      refreshUnread();
    } catch (error) {
      setData((d) => ({ ...d, status: 'error', message: describeError(error) }));
    }
  }, [refreshUnread]);

  useEffect(() => {
    load();
  }, [load]);

  const patch = (id, changes) =>
    setData((d) => ({ ...d, messages: d.messages.map((m) => (m.id === id ? { ...m, ...changes } : m)) }));

  const mark = async (message, isRead) => {
    patch(message.id, { is_read: isRead });
    try {
      await setMessageRead(message.id, isRead);
      refreshUnread();
    } catch (error) {
      patch(message.id, { is_read: message.is_read });
      toast.error(describeError(error));
    }
  };

  const toggle = (message) => {
    const opening = openId !== message.id;
    setOpenId(opening ? message.id : null);
    if (opening && !message.is_read) mark(message, true);
  };

  const remove = async (message) => {
    const ok = await confirm({
      title: 'Delete message?',
      message: `The message from ${message.name} will be permanently removed.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteMessage(message.id);
      setData((d) => ({ ...d, messages: d.messages.filter((m) => m.id !== message.id) }));
      refreshUnread();
      toast.success('Message deleted.');
    } catch (error) {
      toast.error(describeError(error));
    }
  };

  const unread = data.messages.filter((m) => !m.is_read).length;
  // Keep the open message visible after it's been marked read.
  const visible = data.messages.filter((m) => filter === 'all' || !m.is_read || m.id === openId);

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Sent through the contact form on your site."
        actions={
          <button type="button" className="btn btn-outline btn-sm" onClick={load}>
            <RefreshCw size={14} aria-hidden="true" /> Refresh
          </button>
        }
      />
      <div className="segmented" role="group" aria-label="Filter">
        <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          All<span className="count">{data.messages.length}</span>
        </button>
        <button type="button" aria-pressed={filter === 'unread'} onClick={() => setFilter('unread')}>
          Unread<span className="count">{unread}</span>
        </button>
      </div>

      {data.status === 'loading' && <Spinner />}
      {data.status === 'error' && <ErrorNotice message={data.message} onRetry={load} />}
      {data.status === 'ready' && visible.length === 0 && (
        <div className="state-empty">
          <Mail size={22} aria-hidden="true" />
          <p>{data.messages.length ? 'You’re all caught up.' : 'No messages yet.'}</p>
        </div>
      )}
      <ul className="message-list">
        {visible.map((message) => {
          const open = openId === message.id;
          return (
            <li key={message.id} className={`message${message.is_read ? '' : ' is-unread'}${open ? ' is-open' : ''}`}>
              <button type="button" className="message-head" aria-expanded={open} aria-controls={`m-${message.id}`} onClick={() => toggle(message)}>
                <span className="message-dot" aria-hidden="true" />
                <span className="message-meta">
                  <span className="message-from">
                    {message.name}
                    {!message.is_read && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="message-subject">{message.subject}</span>
                </span>
                <time dateTime={message.created_at}>{formatDateTime(message.created_at)}</time>
                <ChevronDown size={16} aria-hidden="true" className="message-chevron" />
              </button>
              {open && (
                <div className="message-body" id={`m-${message.id}`}>
                  <p className="message-email">
                    <button
                      type="button"
                      className="link-button"
                      onClick={async () => (await copyText(message.email)) && toast.success('Email address copied.')}
                      title="Copy address"
                    >
                      {message.email}
                    </button>
                  </p>
                  <p className="message-text">{message.message}</p>
                  <div className="message-actions">
                    <a
                      className="btn btn-primary btn-sm"
                      href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                    >
                      <Reply size={14} aria-hidden="true" /> Reply
                    </a>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => { mark(message, false); setOpenId(null); }}>
                      <MailOpen size={14} aria-hidden="true" /> Mark unread
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => remove(message)}>
                      <Trash2 size={14} aria-hidden="true" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
