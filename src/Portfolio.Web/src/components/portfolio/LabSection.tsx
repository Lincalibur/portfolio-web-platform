import { useRef, useState, type KeyboardEvent } from 'react';
import { PayloadTester } from './lab/PayloadTester';
import { RoutePlanner } from './lab/RoutePlanner';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';
import './Lab.css';

const tabs = [
  { id: 'route', label: 'Route planner', blurb: 'ClientMeetMatic’s scheduling logic, running in your browser.', Component: RoutePlanner },
  { id: 'security', label: 'Payload tester', blurb: 'Try to sneak an SQL injection past the filter.', Component: PayloadTester },
] as const;

export function LabSection() {
  const [active, setActive] = useState<(typeof tabs)[number]['id']>('route');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = tabs.find((t) => t.id === active)!;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === active);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    if (next >= 0) {
      e.preventDefault();
      setActive(tabs[next].id);
      tabRefs.current[next]?.focus();
    }
  }

  return (
    <section id="lab" className="section lab" aria-labelledby="lab-title">
      <div className="container">
        <SectionHeading
          id="lab-title"
          index="02"
          label="Interactive lab"
          title={
            <>
              Try it, don&rsquo;t just <em>read</em> it
            </>
          }
          intro="Nothing simulated: real code from my projects, running right here in your browser."
        />

        <Reveal className="lab__shell">
          <div className="lab__tabs" role="tablist" aria-label="Lab demos" onKeyDown={onKeyDown}>
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`lab-tab-${tab.id}`}
                aria-selected={active === tab.id}
                aria-controls={`lab-panel-${tab.id}`}
                tabIndex={active === tab.id ? 0 : -1}
                className={`lab__tab${active === tab.id ? ' lab__tab--active' : ''}`}
                onClick={() => setActive(tab.id)}
              >
                <span className="lab__tab-index">0{i + 1}</span>
                <span className="lab__tab-text">
                  <span className="lab__tab-label">{tab.label}</span>
                  <span className="lab__tab-blurb">{tab.blurb}</span>
                </span>
              </button>
            ))}
          </div>

          <div
            className="lab__panel"
            role="tabpanel"
            id={`lab-panel-${current.id}`}
            aria-labelledby={`lab-tab-${current.id}`}
          >
            <current.Component key={current.id} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
