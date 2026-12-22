import { useId, useRef, useState } from 'react';
import { CheckCircle2, Send, TriangleAlert } from 'lucide-react';
import { sendContactMessage } from '../utils/publicApi';
import { LIMITS, validateContact } from '../utils/contactForm';

const EMPTY = { name: '', email: '', subject: '', message: '' };

export default function ContactForm({ fallbackEmail, disabled = false }) {
  const id = useId();
  const formRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle' });

  const update = (event) => {
    const { name, value } = event.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (disabled) {
      setStatus({ type: 'preview' });
      return;
    }
    const honeypot = new FormData(event.currentTarget).get('website_hp');
    const { errors: found, values: clean } = validateContact(values);
    setErrors(found);
    const firstInvalid = Object.keys(EMPTY).find((key) => found[key]);
    if (firstInvalid) {
      formRef.current.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setStatus({ type: 'sending' });
    try {
      if (honeypot) throw new Error('spam_check');
      await sendContactMessage(clean);
      setStatus({ type: 'sent', name: clean.name, email: clean.email });
      setValues(EMPTY);
    } catch (error) {
      console.error('Contact form:', error);
      setStatus({ type: 'error', rateLimited: /rate_limited/.test(error.message) });
    }
  };

  const field = (name, label, props = {}) => {
    const Tag = props.rows ? 'textarea' : 'input';
    const fieldId = `${id}-${name}`;
    return (
      <div className={`field field-${name}`}>
        <label htmlFor={fieldId}>{label}</label>
        <Tag
          id={fieldId}
          name={name}
          value={values[name]}
          onChange={update}
          maxLength={LIMITS[name]}
          required
          aria-invalid={errors[name] ? 'true' : undefined}
          aria-describedby={errors[name] ? `${fieldId}-error` : undefined}
          {...props}
        />
        {errors[name] && (
          <p id={`${fieldId}-error`} className="field-error">
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  if (status.type === 'sent') {
    return (
      <div className="contact-form form-success" role="status">
        <CheckCircle2 size={36} aria-hidden="true" />
        <h3>Message received</h3>
        <p>
          Thanks, {status.name}. Your message has been saved and I’ll reply to <strong>{status.email}</strong>.
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus({ type: 'idle' })}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate ref={formRef}>
      {field('name', 'Name', { type: 'text', autoComplete: 'name', placeholder: 'Your name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
      {field('subject', 'Subject', { type: 'text', placeholder: 'What is this about?' })}
      {field('message', 'Message', { rows: 5, placeholder: 'Tell me a bit more…' })}

      <div className="hp-field" aria-hidden="true">
        <label htmlFor={`${id}-hp`}>Leave this empty</label>
        <input id={`${id}-hp`} name="website_hp" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-footer">
        <button type="submit" className="btn btn-primary" disabled={status.type === 'sending'}>
          {status.type === 'sending' ? 'Sending…' : 'Send message'}
          <Send size={16} aria-hidden="true" />
        </button>
        <p className="form-status" aria-live="polite">
          {status.type === 'preview' && 'Sending is turned off in preview mode.'}
          {status.type === 'error' && (
            <span className="form-error">
              <TriangleAlert size={15} aria-hidden="true" />
              {status.rateLimited ? 'Too many messages in a short time. ' : 'Your message wasn’t sent. '}
              {fallbackEmail ? (
                <>
                  Please try again or email <a href={`mailto:${fallbackEmail}`}>{fallbackEmail}</a>.
                </>
              ) : (
                'Please try again in a few minutes.'
              )}
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
