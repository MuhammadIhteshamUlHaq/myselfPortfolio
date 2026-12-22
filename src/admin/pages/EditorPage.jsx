import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, RotateCcw, Trash2 } from 'lucide-react';
import { slugify } from '../../utils/format';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import {
  deleteRecord, describeError, discardDraft, getDraft, getRecord, insertRecord, listRecords,
  publishRecord, saveDraft, updateRecord,
} from '../api';
import { flatFields, toPayload, validate } from '../schema';
import FieldRenderer from '../ui/FieldRenderer';
import { BusyContext, useBusyTracker } from '../ui/busy';
import { useConfirm } from '../ui/Confirm';
import { useToast } from '../ui/Toast';
import { PageHeader, Spinner, StatusPill } from '../ui/common';

/** Key order independent comparison (jsonb reorders object keys). */
const stable = (value) =>
  JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v,
  );

async function nextSortOrder(table, resource) {
  const rows = await listRecords(table);
  if (resource?.newFirst) {
    // Newest-first collections (certificates) put brand new items on top.
    return rows.length ? Math.min(...rows.map((row) => row.sort_order ?? 0)) - 1 : 0;
  }
  return rows.reduce((max, row) => Math.max(max, row.sort_order ?? 0), 0) + 1;
}

/**
 * Create/edit screen for any content type.
 * - Draft items are edited directly (visitors can't see them).
 * - Changes to published items are kept in `content_drafts` until published.
 */
export default function EditorPage({ resource, resourceKey, id, singleton = false }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const toast = useToast();
  const confirm = useConfirm();
  const { table } = resource;
  const isNew = !singleton && id === 'new';
  const listPath = `/admin/${resourceKey}`;

  const [state, setState] = useState({ status: 'loading' });
  const [values, setValues] = useState(null);
  const [baseline, setBaseline] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(null);
  const [categories, setCategories] = useState([]);
  const [uploading, track] = useBusyTracker();
  const slugTouched = useRef(!isNew);
  const dirtyRef = useRef(false);
  const formRef = useRef(null);
  const loadedKey = useRef(null);
  const asking = useRef(false);

  const load = useCallback(async () => {
    try {
      const recordId = singleton ? 1 : id;
      const [record, draft, cats] = await Promise.all([
        isNew ? null : getRecord(table, recordId),
        isNew ? null : getDraft(table, recordId),
        table === 'skills' ? listRecords('skill_categories') : [],
      ]);
      if (!isNew && !record) {
        setState({ status: 'missing' });
        return;
      }
      const initial = { ...resource.defaults, ...record, ...draft?.data };
      if (isNew && table === 'skills') initial.category_id = params.get('category') || cats[0]?.id || '';
      setCategories(cats);
      setValues(initial);
      setBaseline(stable(toPayload(resource, initial)));
      setErrors({});
      setState({ status: 'ready', record, draft });
    } catch (error) {
      setState({ status: 'error', message: describeError(error) });
    }
    // `params` is only read for new records.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, table, id, isNew, singleton]);

  useEffect(() => {
    // Saving a new record changes the URL to its id; don't flash a loader then.
    const key = `${table}:${id}`;
    if (loadedKey.current !== key) {
      loadedKey.current = key;
      slugTouched.current = id !== 'new';
      setState((s) => (s.record && String(s.record.id) === String(id) ? s : { status: 'loading' }));
      load();
    }
  }, [table, id, load]);

  const { record, draft } = state;
  // Based on the loaded record, not the URL: the URL changes first after creating.
  const creating = !singleton && !record;
  const published = singleton || record?.status === 'published';
  const dirty = Boolean(values) && stable(toPayload(resource, values)) !== baseline;
  dirtyRef.current = dirty;

  const name = singleton ? resource.title : values ? resource.nameOf(values) : '';
  useDocumentMeta({ title: `${creating ? `New ${resource.singular}` : name || resource.title} · Admin` });

  // Warn before losing unsaved work.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirtyRef.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked' || asking.current) return;
    asking.current = true;
    confirm({ title: 'Discard unsaved changes?', message: 'You’ve edited this page without saving.', confirmLabel: 'Discard', danger: true }).then(
      (ok) => {
        asking.current = false;
        if (ok) blocker.proceed();
        else blocker.reset();
      },
    );
  }, [blocker, confirm]);
  useEffect(() => {
    const warn = (event) => {
      if (dirtyRef.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const onChangeKey = useCallback((key, value) => setValues((v) => ({ ...v, [key]: value })), []);

  const onFieldChange = (field, value) => {
    if (field.type === 'slug') slugTouched.current = true;
    setValues((current) => {
      const next = { ...current, [field.name]: value };
      const slugField = flatFields(resource).find((f) => f.type === 'slug' && f.from === field.name);
      if (slugField && !slugTouched.current) next[slugField.name] = slugify(value);
      return next;
    });
    if (errors[field.name]) setErrors(({ [field.name]: _, ...rest }) => rest);
  };

  const focusError = (found) => {
    const first = flatFields(resource).find((f) => found[f.type === 'period' ? 'period' : f.name]);
    const node = first && formRef.current?.querySelector(`#f-${first.type === 'period' ? 'period' : first.name}`);
    if (!node) return;
    node.scrollIntoView({ block: 'center', behavior: 'smooth' });
    (node.matches('input, textarea, select') ? node : node.querySelector('input, textarea, select, button'))?.focus({ preventScroll: true });
  };

  /** Returns the saved record id, or null if nothing was saved. */
  const save = async (publish) => {
    if (saving || uploading) return null;
    const found = validate(resource, values);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.');
      requestAnimationFrame(() => focusError(found));
      return null;
    }
    setSaving(publish ? 'publish' : 'draft');
    try {
      const payload = toPayload(resource, values);
      let recordId = singleton ? 1 : record?.id;
      let matchesLive = false;
      if (singleton || (record && record.status === 'published')) {
        // Keep the live version untouched until "Publish".
        matchesLive = !publish && stable(payload) === stable(toPayload(resource, record));
        if (matchesLive) await discardDraft(table, recordId);
        else await saveDraft(table, recordId, payload);
        if (publish) await publishRecord(table, recordId, 'published');
      } else if (record) {
        await updateRecord(table, recordId, publish ? { ...payload, status: 'published' } : payload);
        if (draft) await discardDraft(table, recordId);
      } else {
        const created = await insertRecord(table, {
          ...payload,
          sort_order: await nextSortOrder(table, resource),
          status: publish ? 'published' : 'draft',
        });
        recordId = created.id;
      }
      setBaseline(stable(payload));
      dirtyRef.current = false;
      const [fresh, freshDraft] = await Promise.all([getRecord(table, recordId), getDraft(table, recordId)]);
      const next = { ...resource.defaults, ...fresh, ...freshDraft?.data };
      setValues(next);
      setBaseline(stable(toPayload(resource, next)));
      setState({ status: 'ready', record: fresh, draft: freshDraft });
      if (creating) {
        // Stay on the form; just switch the URL to the new record.
        loadedKey.current = `${table}:${recordId}`;
        navigate(`${listPath}/${recordId}`, { replace: true });
      }
      if (publish) toast.success(singleton ? 'Published — your site is updated.' : `Published “${resource.nameOf(next)}”.`);
      else if (matchesLive) toast.info('This matches the live version, so there’s nothing to publish.');
      else toast.success(fresh.status === 'published' || singleton ? 'Draft saved. Publish it to update the site.' : 'Draft saved.');
      return recordId;
    } catch (error) {
      toast.error(describeError(error));
      return null;
    } finally {
      setSaving(null);
    }
  };

  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (dirtyRef.current) saveRef.current(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const preview = async () => {
    let recordId = singleton ? 1 : record?.id;
    if (dirty || creating) {
      recordId = await save(false);
      if (!recordId) return;
    }
    const target = new URL(resource.previewPath(values), window.location.origin);
    target.searchParams.set('include', `${table}:${recordId}`);
    target.searchParams.set('back', singleton ? listPath : `${listPath}/${recordId}`);
    dirtyRef.current = false;
    navigate({ pathname: target.pathname, search: target.search, hash: target.hash });
  };

  const run = async (label, action, success) => {
    setSaving(label);
    try {
      await action();
      await load();
      toast.success(success);
    } catch (error) {
      toast.error(describeError(error));
    } finally {
      setSaving(null);
    }
  };

  const unpublish = async () => {
    const ok = await confirm({
      title: 'Unpublish this item?',
      message: 'It will be hidden from the public site. You can publish it again any time.',
      confirmLabel: 'Unpublish',
    });
    if (!ok) return;
    await run('unpublish', async () => {
      if (dirty) {
        const found = validate(resource, values);
        if (Object.keys(found).length) throw new Error('Fix the highlighted fields first.');
        await saveDraft(table, record.id, toPayload(resource, values));
      }
      await publishRecord(table, record.id, 'draft');
    }, 'Unpublished.');
  };

  const discard = async () => {
    const ok = await confirm({
      title: 'Discard unpublished changes?',
      message: 'The form will go back to the version that is live now.',
      confirmLabel: 'Discard changes',
      danger: true,
    });
    if (ok) await run('discard', () => discardDraft(table, singleton ? 1 : record.id), 'Changes discarded.');
  };

  const remove = async () => {
    const ok = await confirm({
      title: `Delete this ${resource.singular}?`,
      message: `“${resource.nameOf(record)}” will be permanently removed. This can’t be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    setSaving('delete');
    try {
      await deleteRecord(table, record.id);
      dirtyRef.current = false;
      setBaseline(stable(toPayload(resource, values)));
      toast.success('Deleted.');
      navigate(listPath, { replace: true });
    } catch (error) {
      toast.error(describeError(error));
      setSaving(null);
    }
  };

  const options = useMemo(() => ({ categories }), [categories]);

  if (state.status === 'loading') return <Spinner />;
  if (state.status === 'error') {
    return (
      <div className="state-empty">
        <p>{state.message}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={load}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'missing') {
    return (
      <div className="state-empty">
        <p>This {resource.singular} no longer exists.</p>
        <Link className="btn btn-outline btn-sm" to={listPath}>
          Back to {resource.title}
        </Link>
      </div>
    );
  }

  const busy = Boolean(saving) || uploading;
  const hasPending = Boolean(draft) && published;
  const canPublish = !published || dirty || hasPending;
  const spinner = <LoaderCircle size={15} className="spin" aria-hidden="true" />;

  return (
    <BusyContext.Provider value={track}>
      <form
        ref={formRef}
        className="editor"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save(false);
        }}
      >
        <PageHeader
          title={creating ? `New ${resource.singular}` : name}
          back={!singleton && { to: listPath, label: resource.title, icon: ArrowLeft }}
          badge={
            !creating && (
              <>
                {!singleton && <StatusPill status={record.status} />}
                {hasPending && <span className="pill pill-amber">Unpublished changes</span>}
                {dirty && <span className="pill">Not saved</span>}
              </>
            )
          }
          actions={
            <>
              <button type="button" className="btn btn-ghost btn-sm" onClick={preview} disabled={busy}>
                <Eye size={15} aria-hidden="true" /> Preview
              </button>
              <button type="submit" className="btn btn-outline btn-sm" disabled={busy || (!creating && !dirty)}>
                {saving === 'draft' && spinner} Save draft
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => save(true)} disabled={busy || !canPublish}>
                {saving === 'publish' && spinner} {published ? 'Publish changes' : 'Publish'}
              </button>
            </>
          }
        />

        {hasPending && (
          <p className="notice notice-amber">
            Visitors still see the previous version. Publish to make these changes live.
            <button type="button" className="btn btn-ghost btn-sm" onClick={discard} disabled={busy}>
              <RotateCcw size={14} aria-hidden="true" /> Discard changes
            </button>
          </p>
        )}

        {resource.groups.map((group) => (
          <section className="panel" key={group.title}>
            <header className="panel-head">
              <h2>{group.title}</h2>
              {group.description && <p>{group.description}</p>}
            </header>
            <div className="form-grid">
              {group.fields.map((field) => (
                <FieldRenderer
                  key={field.name}
                  field={field}
                  id={`f-${field.name}`}
                  value={values[field.name]}
                  values={values}
                  onChange={(v) => onFieldChange(field, v)}
                  onChangeKey={onChangeKey}
                  error={errors[field.type === 'period' ? 'period' : field.name]}
                  options={options}
                />
              ))}
            </div>
          </section>
        ))}

        {record && !singleton && (
          <section className="panel panel-danger">
            {record.status === 'published' && (
              <div className="danger-row">
                <div>
                  <h2>Unpublish</h2>
                  <p>Hide this from the public site without deleting it.</p>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={unpublish} disabled={busy}>
                  <EyeOff size={15} aria-hidden="true" /> Unpublish
                </button>
              </div>
            )}
            <div className="danger-row">
              <div>
                <h2>Delete</h2>
                <p>Permanently remove this {resource.singular}.</p>
              </div>
              <button type="button" className="btn btn-sm btn-danger-outline" onClick={remove} disabled={busy}>
                <Trash2 size={15} aria-hidden="true" /> Delete
              </button>
            </div>
          </section>
        )}
      </form>
    </BusyContext.Provider>
  );
}
