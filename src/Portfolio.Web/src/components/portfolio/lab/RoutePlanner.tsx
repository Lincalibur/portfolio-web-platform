import { useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { logInteraction } from '../../../api/apiClient';
import {
  buildSchedule,
  DEFAULT_DAY,
  formatClock,
  orderClients,
  PRIORITY_TIERS,
  totalTravel,
  type Client,
  type Point,
  type Priority,
} from './routeLogic';
import './RoutePlanner.css';

const W = 640;
const H = 400;
const KM_PER_UNIT = 0.1; // map is ~64 km wide
const AVG_KMH = 50;
const ROAD_FACTOR = 1.3; // roads are longer than straight lines
const MAX_CLIENTS = 10;
const LETTERS = 'ABCDEFGHIJ';

const OFFICE: Point = { x: 96, y: 214 };

function travelMinutes(a: Point, b: Point): number {
  const km = Math.hypot(a.x - b.x, a.y - b.y) * KM_PER_UNIT * ROAD_FACTOR;
  return Math.max(1, Math.round((km / AVG_KMH) * 60));
}

// High-priority clients far east, low-priority ones beside the office: priority beats distance.
const SAMPLE: Array<[number, number, Priority]> = [
  [560, 170, 'High'],
  [250, 215, 'Low'],
  [300, 110, 'High'],
  [500, 300, 'Medium'],
  [450, 80, 'High'],
  [180, 320, 'Low'],
  [360, 320, 'Medium'],
];

function sampleClients(duration: number): Client[] {
  return SAMPLE.map(([x, y, priority], i) => ({
    id: LETTERS[i],
    name: `Client ${LETTERS[i]}`,
    x,
    y,
    priority,
    durationMinutes: duration,
  }));
}

const nextPriority = (p: Priority): Priority => PRIORITY_TIERS[(PRIORITY_TIERS.indexOf(p) + 1) % PRIORITY_TIERS.length];

export function RoutePlanner() {
  const [duration, setDuration] = useState(60);
  const [clients, setClients] = useState<Client[]>(() => sampleClients(60));
  const [addPriority, setAddPriority] = useState<Priority>('High');

  const withDuration = useMemo(() => clients.map((c) => ({ ...c, durationMinutes: duration })), [clients, duration]);
  const ordered = useMemo(() => orderClients(withDuration, OFFICE, travelMinutes), [withDuration]);
  const schedule = useMemo(() => buildSchedule(ordered, DEFAULT_DAY), [ordered]);

  const routeDrive = ordered.reduce((sum, c) => sum + c.travelMinutesFromPrevious, 0);
  // Same priority tiers, but each tier visited in the order the clients were added (like reading a spreadsheet top to bottom).
  const listOrder = PRIORITY_TIERS.flatMap((t) => withDuration.filter((c) => c.priority === t));
  const listDrive = totalTravel(OFFICE, listOrder, travelMinutes);
  const saved = listDrive - routeDrive;

  const orderIndex = new Map(ordered.map((c, i) => [c.id, i + 1]));
  const unscheduledIds = new Set(schedule.unscheduled.map((c) => c.id));
  const routeKey = ordered.map((c) => `${c.id}${c.x},${c.y}`).join('|');

  function addClient(e: MouseEvent<SVGSVGElement>) {
    if (clients.length >= MAX_CLIENTS) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const local = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const free = [...LETTERS].find((l) => !clients.some((c) => c.id === l))!;
    setClients((prev) => [
      ...prev,
      {
        id: free,
        name: `Client ${free}`,
        x: Math.round(Math.min(W - 20, Math.max(20, local.x))),
        y: Math.round(Math.min(H - 20, Math.max(20, local.y))),
        priority: addPriority,
        durationMinutes: duration,
      },
    ]);
    void logInteraction('route', 'add_client', null, null);
  }

  function cyclePriority(id: string) {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, priority: nextPriority(c.priority) } : c)));
  }

  function removeClient(id: string) {
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  function onPinKey(e: KeyboardEvent<SVGGElement>, id: string) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      cyclePriority(id);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      removeClient(id);
    }
  }

  const routePoints = [OFFICE, ...ordered].map((p) => `${p.x},${p.y}`).join(' ');
  const scheduledCount = ordered.length - schedule.unscheduled.length;

  return (
    <div className="rp">
      <header className="rp__header">
        <div>
          <h3 className="rp__title">Plan a day of client visits</h3>
          <p className="rp__sub">
            The routing and scheduling logic from{' '}
            <a href="https://github.com/Lincalibur/ClientMeetMatic" target="_blank" rel="noreferrer">
              ClientMeetMatic
            </a>
            , ported to TypeScript. Click the map to add a client, and click a pin to change its priority.
          </p>
        </div>
      </header>

      <div className="rp__toolbar">
        <div className="rp__segment" role="radiogroup" aria-label="Priority for new clients">
          <span className="rp__segment-label">New pins</span>
          {PRIORITY_TIERS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={addPriority === p}
              className={`rp__seg rp__seg--${p.toLowerCase()}${addPriority === p ? ' rp__seg--active' : ''}`}
              onClick={() => setAddPriority(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <label className="rp__select">
          <span>Meetings</span>
          <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[30, 45, 60, 90].map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </label>

        <div className="rp__actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setClients(sampleClients(duration))}>
            Reset sample
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setClients([])} disabled={clients.length === 0}>
            Clear
          </button>
        </div>
      </div>

      <div className="rp__body">
        <div className="rp__map-wrap">
          <svg
            className="rp__map"
            viewBox={`0 0 ${W} ${H}`}
            onClick={addClient}
            role="img"
            aria-label={`Map with ${clients.length} clients. Click to add a client.`}
          >
            <defs>
              <pattern id="rp-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0V32" className="rp__grid" />
              </pattern>
            </defs>
            <rect width={W} height={H} fill="url(#rp-grid)" />
            <path className="rp__terrain" d="M0 380 C 120 340, 160 390, 260 372 S 420 330, 640 360" />
            <path className="rp__terrain" d="M380 0 C 360 80, 410 140, 380 210 S 330 320, 360 400" />

            <polyline key={routeKey} className="rp__route" points={routePoints} pathLength={1} />

            <g className="rp__office" transform={`translate(${OFFICE.x} ${OFFICE.y})`}>
              <rect x="-13" y="-13" width="26" height="26" rx="5" />
              <path d="M-6 5V-2l6-5 6 5v7z" />
              <text y="30" textAnchor="middle">
                Office
              </text>
            </g>

            {clients.map((c) => {
              const n = orderIndex.get(c.id);
              const late = unscheduledIds.has(c.id);
              return (
                <g
                  key={c.id}
                  className={`rp__pin rp__pin--${c.priority.toLowerCase()}${late ? ' rp__pin--late' : ''}`}
                  transform={`translate(${c.x} ${c.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${c.name}, ${c.priority} priority${late ? ', does not fit in the day' : `, stop ${n}`}. Press Enter to change priority, Delete to remove.`}
                  onClick={(e) => {
                    e.stopPropagation();
                    cyclePriority(c.id);
                  }}
                  onKeyDown={(e) => onPinKey(e, c.id)}
                >
                  <circle r="14" />
                  <text className="rp__pin-letter" y="4.5" textAnchor="middle">
                    {c.id}
                  </text>
                  {n && (
                    <g className="rp__badge-g">
                      <circle className="rp__badge" r="8" />
                      <text className="rp__badge-text" y="3.5" textAnchor="middle">
                        {n}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {clients.length === 0 && (
              <text className="rp__empty" x={W / 2} y={H / 2} textAnchor="middle">
                Click anywhere to add your first client
              </text>
            )}
          </svg>
          <p className="rp__map-note">
            Straight-line distance × {ROAD_FACTOR} at {AVG_KMH} km/h stands in for Google Maps driving times.
            {clients.length >= MAX_CLIENTS && ` Maximum of ${MAX_CLIENTS} clients.`}
          </p>
        </div>

        <aside className="rp__plan" aria-live="polite">
          <dl className="rp__stats">
            <div>
              <dt>Booked</dt>
              <dd>
                {scheduledCount}
                <span>/{ordered.length}</span>
              </dd>
            </div>
            <div>
              <dt>Driving</dt>
              <dd>
                {routeDrive}
                <span> min</span>
              </dd>
            </div>
            <div>
              <dt>vs list order</dt>
              <dd className={saved > 0 ? 'rp__good' : undefined}>
                {saved > 0 ? `−${saved}` : saved === 0 ? '±0' : `+${-saved}`}
                <span> min</span>
              </dd>
            </div>
          </dl>

          {ordered.length === 0 ? (
            <p className="rp__plan-empty">No clients yet.</p>
          ) : (
            <ol className="rp__itinerary">
              {schedule.appointments.map(({ client, start, end }, i) => (
                <li key={client.id} className="rp__stop">
                  <span className="rp__time">{formatClock(start)}</span>
                  <span className={`rp__dot rp__dot--${client.priority.toLowerCase()}`} aria-hidden="true" />
                  <span className="rp__stop-text">
                    <strong>{client.name}</strong>
                    <span>
                      {client.priority} · until {formatClock(end)}
                      {i > 0 && ` · ${client.travelMinutesFromPrevious} min drive`}
                    </span>
                  </span>
                  <button type="button" className="rp__remove" onClick={() => removeClient(client.id)} aria-label={`Remove ${client.name}`}>
                    ×
                  </button>
                </li>
              ))}
              {schedule.unscheduled.map((client) => (
                <li key={client.id} className="rp__stop rp__stop--late">
                  <span className="rp__time">—</span>
                  <span className={`rp__dot rp__dot--${client.priority.toLowerCase()}`} aria-hidden="true" />
                  <span className="rp__stop-text">
                    <strong>{client.name}</strong>
                    <span>Doesn&rsquo;t fit before 17:00, so it&rsquo;s reported, not booked</span>
                  </span>
                  <button type="button" className="rp__remove" onClick={() => removeClient(client.id)} aria-label={`Remove ${client.name}`}>
                    ×
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      <DayBar schedule={schedule} />
    </div>
  );
}

function DayBar({ schedule }: { schedule: ReturnType<typeof buildSchedule> }) {
  const dayStart = DEFAULT_DAY.startHour * 60;
  const span = (DEFAULT_DAY.endHour - DEFAULT_DAY.startHour) * 60;
  const pct = (m: number) => `${((m - dayStart) / span) * 100}%`;
  const width = (a: number, b: number) => `${((b - a) / span) * 100}%`;
  const lunchStart = DEFAULT_DAY.lunchStartHour * 60;
  const lunchEnd = DEFAULT_DAY.lunchEndHour * 60;

  return (
    <div className="rp-day" aria-hidden="true">
      <div className="rp-day__track">
        <span className="rp-day__lunch" style={{ left: pct(lunchStart), width: width(lunchStart, lunchEnd) }}>
          lunch
        </span>
        {schedule.appointments.map(({ client, start, end }, i) => {
          const prev = schedule.appointments[i - 1];
          const driveFrom = prev ? prev.end : null;
          const driveTo = driveFrom !== null ? Math.min(driveFrom + client.travelMinutesFromPrevious, start) : null;
          return (
            <span key={client.id}>
              {driveFrom !== null && driveTo !== null && driveTo > driveFrom && (
                <span className="rp-day__drive" style={{ left: pct(driveFrom), width: width(driveFrom, driveTo) }} />
              )}
              <span
                className={`rp-day__meet rp-day__meet--${client.priority.toLowerCase()}`}
                style={{ left: pct(start), width: width(start, end) }}
              >
                {client.id}
              </span>
            </span>
          );
        })}
      </div>
      <div className="rp-day__ticks">
        {Array.from({ length: DEFAULT_DAY.endHour - DEFAULT_DAY.startHour + 1 }, (_, i) => (
          <span key={i} style={{ left: `${(i / (DEFAULT_DAY.endHour - DEFAULT_DAY.startHour)) * 100}%` }}>
            {String(DEFAULT_DAY.startHour + i).padStart(2, '0')}
          </span>
        ))}
      </div>
      <div className="rp-day__legend">
        <span>
          <i className="rp-day__key rp-day__key--meet" /> Meeting
        </span>
        <span>
          <i className="rp-day__key rp-day__key--drive" /> Driving
        </span>
        <span>
          <i className="rp-day__key rp-day__key--lunch" /> Lunch
        </span>
      </div>
    </div>
  );
}
