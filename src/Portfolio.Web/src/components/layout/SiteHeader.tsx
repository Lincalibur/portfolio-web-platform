import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import './SiteHeader.css';

interface SiteHeaderProps {
  /** Centre slot, e.g. section navigation. */
  nav?: ReactNode;
  /** Right-hand actions, shown before the theme toggle. */
  children?: ReactNode;
}

export function SiteHeader({ nav, children }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="Liam Olivier — home">
          <span className="site-header__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <rect width="32" height="32" rx="6" fill="currentColor" />
              <path d="M8 9v14h6" fill="none" stroke="var(--bg-page)" strokeWidth="2.6" strokeLinecap="square" />
              <circle cx="21" cy="16" r="5" fill="none" stroke="var(--accent)" strokeWidth="2.6" />
            </svg>
          </span>
          <span className="site-header__name">Liam Olivier</span>
        </Link>

        {nav}

        <div className="site-header__actions">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
