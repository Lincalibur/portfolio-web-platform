import { useState } from 'react';
import { logInteraction } from '../../api/apiClient';
import { VectorIcon, type IconName } from '../icons/VectorIcon';
import type { Contact } from '../../data/portfolio';
import { Reveal } from './Reveal';
import '../icons/VectorIcon.css';
import './Contact.css';

export function ContactSection({ contact }: { contact: Contact }) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      void logInteraction('contact', 'copy_email', null, null);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  }

  const channels: { key: string; label: string; value: string; href: string; icon: IconName; external?: boolean }[] = [
    { key: 'linkedin', label: 'LinkedIn', value: contact.linkedinHandle, href: contact.linkedin, icon: 'linkedin', external: true },
    { key: 'github', label: 'GitHub', value: contact.githubHandle, href: contact.github, icon: 'github', external: true },
  ];
  if (contact.cell) {
    channels.push({ key: 'cell', label: 'Phone', value: contact.cell, href: `tel:${contact.cell.replace(/\s/g, '')}`, icon: 'phone' });
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <Reveal className="contact__panel">
          <p className="contact__eyebrow">
            <span>04</span> Contact
          </p>
          <h2 id="contact-title" className="contact__title">
            Let&rsquo;s build something <em>solid</em>.
          </h2>
          <p className="contact__lead">
            Hiring, collaborating, or just want to talk ESP32s and APIs? Email is the fastest way to reach me.
          </p>

          <div className="contact__email">
            <a
              href={`mailto:${contact.email}`}
              className="contact__email-link"
              onClick={() => void logInteraction('contact', 'click_channel', JSON.stringify({ channel: 'email' }), null)}
            >
              <VectorIcon name="mail" />
              {contact.email}
            </a>
            <button type="button" className="contact__copy" onClick={() => void copyEmail()} aria-live="polite">
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
          </div>

          <ul className="contact__channels">
            {channels.map((c) => (
              <li key={c.key}>
                <a
                  href={c.href}
                  target={c.external ? '_blank' : undefined}
                  rel={c.external ? 'noreferrer' : undefined}
                  onClick={() => void logInteraction('contact', 'click_channel', JSON.stringify({ channel: c.key }), null)}
                >
                  <VectorIcon name={c.icon} />
                  <span className="contact__channel-label">{c.label}</span>
                  <span className="contact__channel-value">{c.value}</span>
                  <span className="contact__channel-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
