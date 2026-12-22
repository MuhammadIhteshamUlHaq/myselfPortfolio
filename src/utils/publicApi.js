/**
 * Minimal REST client for the public site. Visitors don't need the full
 * Supabase SDK (only the admin dashboard loads it), which keeps the first
 * page load small.
 */
import { SUPABASE_KEY, SUPABASE_URL } from './config';

// Legacy anon keys are JWTs and also go in Authorization; publishable keys don't.
const bearer = SUPABASE_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SUPABASE_KEY}` } : {};

async function post(path, body, { headers = {}, signal } = {}) {
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method: 'POST',
    signal,
    headers: {
      apikey: SUPABASE_KEY,
      ...bearer,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    const error = new Error(details.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return response;
}

export async function fetchPublicContent(signal) {
  const response = await post('/rest/v1/rpc/get_public_content', {}, { signal });
  return response.json();
}

export async function sendContactMessage({ name, email, subject, message }) {
  await post(
    '/rest/v1/messages',
    { name, email, subject, message },
    { headers: { Prefer: 'return=minimal' } },
  );
}
