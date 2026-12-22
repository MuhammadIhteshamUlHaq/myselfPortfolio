// Mirrors the database constraints so people get feedback before sending.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const LIMITS = { name: 100, email: 200, subject: 150, message: 5000 };

export function validateContact(values) {
  const v = Object.fromEntries(Object.entries(values).map(([k, val]) => [k, String(val ?? '').trim()]));
  const errors = {};
  if (v.name.length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL.test(v.email)) errors.email = 'Enter a valid email address.';
  if (v.subject.length < 2) errors.subject = 'Add a short subject.';
  if (v.message.length < 10) errors.message = 'Write at least 10 characters.';
  for (const [key, max] of Object.entries(LIMITS)) {
    if (v[key]?.length > max) errors[key] = `Keep this under ${max} characters.`;
  }
  return { errors, values: v };
}
