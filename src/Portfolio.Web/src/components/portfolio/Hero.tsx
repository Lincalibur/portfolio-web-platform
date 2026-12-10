import { Fragment } from 'react';
import type { Profile } from '../../data/portfolio';
import './Hero.css';

/** Renders "{word}" segments of the headline in the accent serif. */
function Headline({ text }: { text: string }) {
  const parts = text.split(/(\{[^}]+\})/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('{') ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

export function Hero({ profile, projectCount }: { profile: Profile; projectCount: number }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <svg className="hero__traces" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-20 470H240l40-40h220l30 30h160" />
        <path d="M-20 520H180l30-30h120" />
        <path className="hero__trace-live" pathLength={700} d="M1220 120H980l-40 40H780l-30-30H600" />
        <path d="M1220 170h-160l-30 30H880" />
        <circle cx="690" cy="460" r="5" />
        <circle cx="330" cy="490" r="5" />
        <circle cx="600" cy="130" r="5" />
        <circle cx="880" cy="200" r="5" />
      </svg>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="hero__pulse" aria-hidden="true" />
            {profile.role} · {profile.location.split(',')[0]}, ZA
          </p>
          <h1 id="hero-name" className="hero__name">
            {profile.name}
          </h1>
          <p className="hero__headline">
            <Headline text={profile.headline} />
          </p>
          <p className="hero__summary">{profile.summary}</p>

          <div className="hero__actions">
            <a href="#work" className="btn btn-primary">
              See selected work
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            {profile.cvUrl ? (
              <a href={profile.cvUrl} className="btn btn-secondary" download>
                Download CV
              </a>
            ) : (
              <a href="#contact" className="btn btn-secondary">
                Get in touch
              </a>
            )}
            <a href={profile.contact.github} className="btn btn-ghost" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>

        <aside className="datasheet" aria-label="At a glance">
          <header className="datasheet__header">
            <span>Datasheet</span>
            <span>LO—{new Date().getFullYear()}</span>
          </header>
          <dl className="datasheet__rows">
            {profile.specs.map((spec) => (
              <div key={spec.label} className="datasheet__row">
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
            <div className="datasheet__row">
              <dt>Projects</dt>
              <dd>
                <a href="#work">{projectCount} featured below</a>
              </dd>
            </div>
          </dl>
          <footer className="datasheet__footer">
            <span className="datasheet__status" aria-hidden="true" />
            <span>
              <strong>Open to</strong> — {profile.openTo}
            </span>
          </footer>
        </aside>
      </div>
    </section>
  );
}
