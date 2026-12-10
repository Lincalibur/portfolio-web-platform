import { useEffect, useState } from 'react';
import { BackgroundSection } from '../components/portfolio/BackgroundSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { Hero } from '../components/portfolio/Hero';
import { LabSection } from '../components/portfolio/LabSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SiteHeader } from '../components/layout/SiteHeader';
import { usePortfolioData } from '../data/portfolio';
import './PortfolioPage.css';

const sections = [
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'background', label: 'Background' },
  { id: 'contact', label: 'Contact' },
] as const;

function useActiveSection(ready: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    const nodes = sections
      .map((s) => document.getElementById(s.id))
      .filter((n): n is HTMLElement => n !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [ready]);

  return active;
}

export function PortfolioPage() {
  const { data, error } = usePortfolioData();
  const active = useActiveSection(data !== null);

  // Honour #hash deep links (incl. legacy /story/* redirects) once content exists.
  useEffect(() => {
    if (!data) return;
    const hash = window.location.hash.slice(1);
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
  }, [data]);

  return (
    <div className="page portfolio-page">
      <a href="#work" className="skip-link">
        Skip to projects
      </a>

      <SiteHeader
        nav={
          <nav className="portfolio-nav" aria-label="Sections">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`portfolio-nav__link${active === s.id ? ' portfolio-nav__link--active' : ''}`}
                aria-current={active === s.id ? 'location' : undefined}
              >
                {s.label}
              </a>
            ))}
          </nav>
        }
      >
        {data?.profile.cvUrl && (
          <a href={data.profile.cvUrl} className="btn btn-secondary btn-sm portfolio-header-cta" download>
            CV
          </a>
        )}
      </SiteHeader>

      <main>
        {error && (
          <div className="container" style={{ paddingTop: '3rem' }}>
            <div className="alert alert-error">{error}</div>
          </div>
        )}

        {!data && !error && (
          <div className="portfolio-loading" aria-busy="true">
            <span className="portfolio-loading__bar" />
          </div>
        )}

        {data && (
          <>
            <Hero profile={data.profile} projectCount={data.projects.projects.length} />
            <ProjectsSection data={data.projects} />
            <LabSection />
            <BackgroundSection profile={data.profile} />
            <ContactSection contact={data.profile.contact} />
          </>
        )}
      </main>

      {data && (
        <footer className="site-footer">
          <div className="container site-footer__inner">
            <span>
              © {new Date().getFullYear()} {data.profile.name}
            </span>
            <span className="site-footer__meta">
              React + .NET ·{' '}
              <a href="https://github.com/Lincalibur/portfolio-web-platform" target="_blank" rel="noreferrer">
                source
              </a>
            </span>
            <a href="#top" className="site-footer__top">
              Back to top ↑
            </a>
          </div>
        </footer>
      )}
    </div>
  );
}
