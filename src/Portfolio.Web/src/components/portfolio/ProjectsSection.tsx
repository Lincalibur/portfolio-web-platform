import { useEffect, useMemo, useRef, useState } from 'react';
import { logInteraction } from '../../api/apiClient';
import type { Project, ProjectsData } from '../../data/portfolio';
import { ProjectCover } from './ProjectCover';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';
import './Projects.css';

const ALL = 'All';

function code(index: number) {
  return `P-${String(index + 1).padStart(2, '0')}`;
}

function statusTone(status: string) {
  const s = status.toLowerCase();
  if (s === 'live' || s === 'working') return 'badge-success';
  if (s === 'in progress' || s === 'building') return 'badge-accent';
  return 'badge-muted';
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M6 3H3v10h10v-3M9 3h4v4M13 3 7 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProjectsSection({ data }: { data: ProjectsData }) {
  const [filter, setFilter] = useState(ALL);
  const [openId, setOpenId] = useState<string | null>(null);

  const indexed = useMemo(() => data.projects.map((project, i) => ({ project, code: code(i) })), [data.projects]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { [ALL]: data.projects.length };
    for (const c of data.categories) map[c] = data.projects.filter((p) => p.categories.includes(c)).length;
    return map;
  }, [data]);

  const visible = filter === ALL ? indexed : indexed.filter(({ project }) => project.categories.includes(filter));
  const open = indexed.find(({ project }) => project.id === openId) ?? null;

  function openProject(id: string) {
    setOpenId(id);
    void logInteraction('projects', 'open', JSON.stringify({ id }), null);
  }

  return (
    <section id="work" className="section projects" aria-labelledby="work-title">
      <div className="container">
        <SectionHeading
          id="work-title"
          index="01"
          label="Selected work"
          title={
            <>
              Things I&rsquo;ve <em>built</em>
            </>
          }
          intro="From firmware and Bluetooth protocols to APIs, automation and CI pipelines. Open any project for the details."
        />

        <Reveal className="projects__filters" as="div">
          <div role="group" aria-label="Filter projects by area" className="filter-chips">
            {[ALL, ...data.categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip${filter === cat ? ' filter-chip--active' : ''}`}
                aria-pressed={filter === cat}
                onClick={() => setFilter(cat)}
                disabled={counts[cat] === 0}
              >
                {cat}
                <span className="filter-chip__count">{counts[cat]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <ul className={`projects__grid${filter === ALL ? ' projects__grid--curated' : ''}`}>
          {visible.map(({ project, code: c }, i) => (
            <Reveal
              as="li"
              key={project.id}
              delay={Math.min(i, 5) * 60}
              className={`project-card${project.featured && filter === ALL ? ' project-card--featured' : ''}`}
            >
              <ProjectCover kind={project.cover} image={project.image} alt={project.title} label={`FIG. ${c}`} />
              <div className="project-card__body">
                <div className="project-card__meta">
                  <span className="project-card__code">{c}</span>
                  <span className={`badge ${statusTone(project.status)}`}>{project.status}</span>
                </div>
                <h3 className="project-card__title">
                  <button type="button" className="project-card__open" onClick={() => openProject(project.id)}>
                    {project.title}
                  </button>
                </h3>
                <p className="project-card__tagline">{project.tagline}</p>
                <ul className="project-card__stack" aria-label="Tech stack">
                  {project.stack.slice(0, project.featured ? 6 : 4).map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                  {project.stack.length > (project.featured ? 6 : 4) && (
                    <li className="chip chip--more">+{project.stack.length - (project.featured ? 6 : 4)}</li>
                  )}
                </ul>
                <div className="project-card__footer">
                  <span className="project-card__more" aria-hidden="true">
                    Details →
                  </span>
                  {project.links.repo && (
                    <a className="project-card__repo" href={project.links.repo} target="_blank" rel="noreferrer">
                      Code <ExternalIcon />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>

      <ProjectDialog entry={open} onClose={() => setOpenId(null)} />
    </section>
  );
}

function ProjectDialog({ entry, onClose }: { entry: { project: Project; code: string } | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (entry && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!entry && dialog.open) {
      dialog.close();
    }
  }, [entry]);

  function handleClose() {
    document.body.style.overflow = '';
    onClose();
  }

  const project = entry?.project;

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
    >
      {project && entry && (
        <article className="project-dialog__inner">
          <ProjectCover kind={project.cover} image={project.image} alt={project.title} label={`FIG. ${entry.code}`} />
          <button type="button" className="project-dialog__close" onClick={() => ref.current?.close()} aria-label="Close">
            <svg viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" strokeLinecap="round" />
            </svg>
          </button>

          <div className="project-dialog__body">
            <div className="project-card__meta">
              <span className="project-card__code">{entry.code}</span>
              <span className={`badge ${statusTone(project.status)}`}>{project.status}</span>
              {project.categories.map((c) => (
                <span key={c} className="badge badge-muted">
                  {c}
                </span>
              ))}
            </div>
            <h3 id="project-dialog-title" className="project-dialog__title">
              {project.title}
            </h3>
            <p className="project-dialog__tagline">{project.tagline}</p>
            <p>{project.summary}</p>

            <h4 className="project-dialog__subhead">Highlights</h4>
            <ul className="project-dialog__highlights">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <h4 className="project-dialog__subhead">Stack</h4>
            <ul className="project-card__stack">
              {project.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>

            <div className="project-dialog__actions">
              {project.links.live && (
                <a className="btn btn-primary" href={project.links.live} target="_blank" rel="noreferrer">
                  Visit live site <ExternalIcon />
                </a>
              )}
              {project.links.repo && (
                <a
                  className={`btn ${project.links.live ? 'btn-secondary' : 'btn-primary'}`}
                  href={project.links.repo}
                  target="_blank"
                  rel="noreferrer"
                >
                  View source on GitHub <ExternalIcon />
                </a>
              )}
            </div>
          </div>
        </article>
      )}
    </dialog>
  );
}
