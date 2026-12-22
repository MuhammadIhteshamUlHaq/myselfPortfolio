import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import ContactForm from '../components/ContactForm';
import Reveal from '../components/Reveal';
import { socialList } from '../components/SocialLinks';
import { highlight } from '../utils/markdown';
import { copyText } from '../utils/clipboard';
import { prettyUrl } from '../utils/format';

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button type="button" className="btn btn-ghost btn-sm copy-btn" onClick={async () => setCopied(await copyText(value))}>
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
    </button>
  );
}

export default function Contact() {
  const { content, preview } = useContent();
  const { contact, settings } = content;
  const heading = settings.sections.contact ?? {};

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <Reveal className="contact-intro">
          <p className="eyebrow">
            <span className="eyebrow-index">06</span>
            {heading.eyebrow || 'Contact'}
          </p>
          <h2 id="contact-title" className="contact-title">
            {highlight(contact.heading || 'Get in touch.')}
          </h2>
          {contact.description && <p className="section-subtitle">{contact.description}</p>}

          <ul className="contact-list">
            {contact.email && (
              <li>
                <Mail size={18} aria-hidden="true" />
                <div>
                  <span className="contact-label">Email</span>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </div>
                <CopyButton value={contact.email} />
              </li>
            )}
            {contact.phone && (
              <li>
                <Phone size={18} aria-hidden="true" />
                <div>
                  <span className="contact-label">Phone</span>
                  <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>
                </div>
              </li>
            )}
            {socialList(contact).map(({ label, url, Icon }) => (
              <li key={url}>
                <Icon size={18} aria-hidden="true" />
                <div>
                  <span className="contact-label">{label}</span>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {prettyUrl(url)}
                  </a>
                </div>
                <ArrowUpRight size={16} className="contact-arrow" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <ContactForm fallbackEmail={contact.email} disabled={preview} />
        </Reveal>
      </div>
    </section>
  );
}
