import { MEDIA_BUCKET } from '../utils/config';
import { slugify } from '../utils/format';
import { optimizeImage } from './optimizeImage';
import { supabase } from './supabase';

export function describeError(error) {
  if (!error) return 'Something went wrong.';
  const { code, message = '' } = error;
  if (code === '42501' || /not_authorized|row-level security/i.test(message)) {
    return 'You don’t have permission to do that. Make sure you’re signed in as the admin.';
  }
  if (code === '23505') return 'That value is already in use (for example, a project slug or category name).';
  if (code === '23503') return 'This category still has skills. Move or delete them first.';
  if (code === '23514') return 'One of the values isn’t valid. Links must start with https:// and end dates can’t precede start dates.';
  if (/failed to fetch|networkerror|load failed/i.test(message)) return 'Network error — check your connection and try again.';
  return message || 'Something went wrong.';
}

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

export async function listRecords(table) {
  return unwrap(await supabase.from(table).select('*').order('sort_order', { ascending: true }));
}

export async function getRecord(table, id) {
  return unwrap(await supabase.from(table).select('*').eq('id', id).maybeSingle());
}

export async function insertRecord(table, row) {
  return unwrap(await supabase.from(table).insert(row).select().single());
}

export async function updateRecord(table, id, patch) {
  return unwrap(await supabase.from(table).update(patch).eq('id', id).select().single());
}

export async function deleteRecord(table, id) {
  unwrap(await supabase.from(table).delete().eq('id', id));
}

export async function reorderRecords(table, ids) {
  unwrap(await supabase.rpc('reorder_content', { p_table: table, p_ids: ids }));
}

// ── Drafts & publishing ──────────────────────────────────────────────────
export async function listDrafts() {
  return unwrap(await supabase.from('content_drafts').select('*'));
}

export async function getDraft(table, id) {
  return unwrap(
    await supabase.from('content_drafts').select('*').eq('table_name', table).eq('record_id', String(id)).maybeSingle(),
  );
}

export async function saveDraft(table, id, data) {
  unwrap(
    await supabase
      .from('content_drafts')
      .upsert({ table_name: table, record_id: String(id), data }, { onConflict: 'table_name,record_id' }),
  );
}

export async function discardDraft(table, id) {
  unwrap(await supabase.from('content_drafts').delete().eq('table_name', table).eq('record_id', String(id)));
}

/** Apply any saved draft and set visibility, atomically (database function). */
export async function publishRecord(table, id, status = 'published') {
  unwrap(await supabase.rpc('publish_content', { p_table: table, p_id: String(id), p_status: status }));
}

// ── Messages ─────────────────────────────────────────────────────────────
export async function listMessages(limit = 200) {
  return unwrap(await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(limit));
}

export async function setMessageRead(id, isRead) {
  unwrap(await supabase.from('messages').update({ is_read: isRead }).eq('id', id));
}

export async function deleteMessage(id) {
  unwrap(await supabase.from('messages').delete().eq('id', id));
}

export async function countUnread() {
  const { count, error } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false);
  if (error) throw error;
  return count ?? 0;
}

// ── Storage ──────────────────────────────────────────────────────────────
const MAX_BYTES = 10 * 1024 * 1024;

export async function uploadFile(file, folder = 'uploads') {
  if (file.size > MAX_BYTES) throw new Error('Files must be 10 MB or smaller.');
  const { blob, extension } = await optimizeImage(file);
  const base = slugify(file.name.replace(/\.[^.]+$/, '')) || 'file';
  const path = `${folder}/${Date.now().toString(36)}-${base}.${extension}`;
  unwrap(
    await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
      contentType: blob.type || file.type,
      cacheControl: '31536000',
      upsert: false,
    }),
  );
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
