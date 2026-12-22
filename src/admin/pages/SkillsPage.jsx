import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import SkillIcon from '../../components/SkillIcon';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { deleteRecord, describeError, insertRecord, listDrafts, listRecords, reorderRecords, updateRecord } from '../api';
import { COLLECTIONS } from '../schema';
import { useConfirm } from '../ui/Confirm';
import { useToast } from '../ui/Toast';
import { ErrorNotice, PageHeader, Spinner } from '../ui/common';
import { RecordRow, useRowActions } from './CollectionPage';

const resource = COLLECTIONS.skills;

function CategoryName({ category, onRename }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  if (!editing) {
    return (
      <h2>
        {category.name}
        <button type="button" className="icon-btn icon-btn-sm" onClick={() => { setName(category.name); setEditing(true); }} aria-label={`Rename ${category.name}`}>
          <Pencil size={13} />
        </button>
      </h2>
    );
  }
  return (
    <form
      className="rename-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (name.trim() && (await onRename(category, name.trim()))) setEditing(false);
      }}
    >
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus aria-label="Category name" onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} />
      <button type="submit" className="icon-btn icon-btn-sm" aria-label="Save name">
        <Check size={14} />
      </button>
      <button type="button" className="icon-btn icon-btn-sm" onClick={() => setEditing(false)} aria-label="Cancel">
        <X size={14} />
      </button>
    </form>
  );
}

export default function SkillsPage() {
  const [data, setData] = useState({ status: 'loading', categories: [], skills: [], pending: new Set() });
  const [newCategory, setNewCategory] = useState('');
  const toast = useToast();
  const confirm = useConfirm();
  useDocumentMeta({ title: 'Skills · Admin' });

  const load = useCallback(async () => {
    try {
      const [categories, skills, drafts] = await Promise.all([listRecords('skill_categories'), listRecords('skills'), listDrafts()]);
      const pending = new Set(drafts.filter((d) => d.table_name === 'skills').map((d) => d.record_id));
      setData({ status: 'ready', categories, skills, pending });
    } catch (error) {
      setData((d) => ({ ...d, status: 'error', message: describeError(error) }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const actions = useRowActions(resource, load);

  const attempt = async (action, message) => {
    try {
      await action();
      await load();
      if (message) toast.success(message);
      return true;
    } catch (error) {
      toast.error(describeError(error));
      await load();
      return false;
    }
  };

  const swap = (list, from, to) => {
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  };

  const moveCategory = (from, to) => {
    const categories = swap(data.categories, from, to);
    setData((d) => ({ ...d, categories }));
    attempt(() => reorderRecords('skill_categories', categories.map((c) => c.id)));
  };

  const moveSkill = (group, from, to) => {
    const ordered = swap(group, from, to);
    setData((d) => ({ ...d, skills: [...d.skills.filter((s) => !ordered.includes(s)), ...ordered] }));
    attempt(() => reorderRecords('skills', ordered.map((s) => s.id)));
  };

  const addCategory = async (event) => {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    const sort_order = data.categories.reduce((max, c) => Math.max(max, c.sort_order), 0) + 1;
    if (await attempt(() => insertRecord('skill_categories', { name, sort_order }), `Added “${name}”.`)) setNewCategory('');
  };

  const removeCategory = async (category) => {
    const ok = await confirm({ title: 'Delete category?', message: `“${category.name}” will be removed.`, confirmLabel: 'Delete', danger: true });
    if (ok) await attempt(() => deleteRecord('skill_categories', category.id), 'Category deleted.');
  };

  return (
    <>
      <PageHeader
        title="Skills"
        subtitle="Grouped by category, in the order shown on your site."
        actions={
          <Link to="/admin/skills/new" className="btn btn-primary btn-sm">
            <Plus size={15} aria-hidden="true" /> New skill
          </Link>
        }
      />

      {data.status === 'loading' && <Spinner />}
      {data.status === 'error' && <ErrorNotice message={data.message} onRetry={load} />}
      {data.status === 'ready' &&
        data.categories.map((category, ci) => {
          const skills = data.skills.filter((s) => s.category_id === category.id).sort((a, b) => a.sort_order - b.sort_order);
          return (
            <section className="panel category-panel" key={category.id} aria-label={category.name}>
              <header className="category-head">
                <CategoryName
                  category={category}
                  onRename={(c, name) => attempt(() => updateRecord('skill_categories', c.id, { name }), 'Renamed.')}
                />
                <div className="row-actions">
                  <button type="button" className="icon-btn icon-btn-sm" disabled={ci === 0} onClick={() => moveCategory(ci, ci - 1)} aria-label={`Move ${category.name} category up`}>
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="icon-btn icon-btn-sm" disabled={ci === data.categories.length - 1} onClick={() => moveCategory(ci, ci + 1)} aria-label={`Move ${category.name} category down`}>
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm icon-btn-danger"
                    onClick={() => removeCategory(category)}
                    disabled={skills.length > 0}
                    title={skills.length ? 'Move or delete its skills first' : 'Delete category'}
                    aria-label={`Delete ${category.name} category`}
                  >
                    <Trash2 size={14} />
                  </button>
                  <Link to={`/admin/skills/new?category=${category.id}`} className="btn btn-ghost btn-sm">
                    <Plus size={14} aria-hidden="true" /> Add skill
                  </Link>
                </div>
              </header>
              {skills.length === 0 ? (
                <p className="muted empty-category">No skills yet — empty categories are hidden on the site.</p>
              ) : (
                <ul className="record-list record-list-compact">
                  {skills.map((skill, i) => (
                    <RecordRow
                      key={skill.id}
                      resource={resource}
                      row={skill}
                      editPath={`/admin/skills/${skill.id}`}
                      pending={data.pending.has(String(skill.id))}
                      actions={actions}
                      index={i}
                      total={skills.length}
                      onMove={(from, to) => moveSkill(skills, from, to)}
                      thumb={
                        <span className="record-thumb record-thumb-icon">
                          <SkillIcon icon={skill.icon} iconUrl={skill.icon_url} size={18} />
                        </span>
                      }
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}

      {data.status === 'ready' && (
        <form className="panel add-category" onSubmit={addCategory}>
          <label htmlFor="new-category">New category</label>
          <div>
            <input id="new-category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} maxLength={60} placeholder="e.g. DevOps" />
            <button type="submit" className="btn btn-outline btn-sm" disabled={!newCategory.trim()}>
              <Plus size={15} aria-hidden="true" /> Add
            </button>
          </div>
        </form>
      )}
    </>
  );
}
