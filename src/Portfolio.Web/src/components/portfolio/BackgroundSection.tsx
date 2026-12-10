import type { Profile } from '../../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';
import './Background.css';

export function BackgroundSection({ profile }: { profile: Profile }) {
  return (
    <section id="background" className="section background" aria-labelledby="background-title">
      <div className="container">
        <SectionHeading
          id="background-title"
          index="03"
          label="Background"
          title={
            <>
              Hardware-first, <em>full-stack</em> by trade
            </>
          }
        />

        <div className="about">
          <Reveal className="about__text">
            {profile.about.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </Reveal>
          <Reveal as="figure" className="about__quote" delay={100}>
            <blockquote>
              <p>&ldquo;{profile.quote}&rdquo;</p>
            </blockquote>
            <figcaption>— Engineering philosophy</figcaption>
          </Reveal>
        </div>

        <div className="background__grid">
          <Reveal className="timeline-wrap">
            <h3 className="background__subhead">Experience &amp; education</h3>
            <ol className="timeline">
              {profile.background.map((entry) => (
                <li key={entry.title} className="timeline__item">
                  <span className="timeline__marker" aria-hidden="true" />
                  <div className="timeline__head">
                    <span className="badge badge-muted">{entry.kind}</span>
                    {entry.period && <span className="timeline__period">{entry.period}</span>}
                  </div>
                  <h4 className="timeline__title">
                    {entry.title}
                    {entry.org && <span className="timeline__org"> · {entry.org}</span>}
                  </h4>
                  <ul className="timeline__points">
                    {entry.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal className="skills" delay={100}>
            <h3 className="background__subhead">Toolkit</h3>
            <dl className="skills__list">
              {profile.skills.map((g) => (
                <div key={g.group} className="skills__group">
                  <dt>{g.group}</dt>
                  <dd>
                    <ul>
                      {g.items.map((s) => (
                        <li key={s} className="chip">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
