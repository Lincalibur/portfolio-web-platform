/*
 * TypeScript port of ClientMeetMatic's routing and scheduling logic:
 *   - src/router.py   order_clients()
 *   - src/main.py     build_schedule() / _push_past_conflicts()
 * https://github.com/Lincalibur/ClientMeetMatic
 *
 * The only substitution: the real tool asks the Google Maps Distance Matrix API for
 * driving times. Here `travelMinutes` is injected, and the demo uses straight-line
 * distance on a map canvas instead.
 */

export const PRIORITY_TIERS = ['High', 'Medium', 'Low'] as const;
export type Priority = (typeof PRIORITY_TIERS)[number];

export interface Point {
  x: number;
  y: number;
}

export interface Client extends Point {
  id: string;
  name: string;
  priority: Priority;
  durationMinutes: number;
}

export interface OrderedClient extends Client {
  travelMinutesFromPrevious: number;
}

export type TravelFn = (from: Point, to: Point) => number;

/** router.py: priority tier first, then nearest remaining client within the tier. */
export function orderClients(clients: Client[], origin: Point, travelMinutes: TravelFn): OrderedClient[] {
  const ordered: OrderedClient[] = [];
  let current: Point = origin;

  for (const tier of PRIORITY_TIERS) {
    const remaining = clients.filter((c) => c.priority === tier);
    while (remaining.length > 0) {
      const legs = remaining.map((c) => travelMinutes(current, c));
      let nearest = 0;
      for (let i = 1; i < legs.length; i++) if (legs[i] < legs[nearest]) nearest = i;

      const [client] = remaining.splice(nearest, 1);
      ordered.push({ ...client, travelMinutesFromPrevious: legs[nearest] });
      current = client;
    }
  }
  return ordered;
}

export interface DayConfig {
  startHour: number;
  endHour: number;
  lunchStartHour: number;
  lunchEndHour: number;
}

export const DEFAULT_DAY: DayConfig = { startHour: 9, endHour: 17, lunchStartHour: 12, lunchEndHour: 13 };

export interface Appointment {
  client: OrderedClient;
  /** Minutes since midnight. */
  start: number;
  end: number;
}

export interface Schedule {
  appointments: Appointment[];
  unscheduled: OrderedClient[];
}

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) => aStart < bEnd && aEnd > bStart;

/** main.py _push_past_conflicts (lunch only — there is no Outlook calendar in the browser). */
function pushPastLunch(start: number, duration: number, lunchStart: number, lunchEnd: number): number {
  return overlaps(start, start + duration, lunchStart, lunchEnd) ? lunchEnd : start;
}

/**
 * main.py build_schedule: meetings run back-to-back, separated by the previous meeting's
 * duration plus travel time; anything that would end after the working day is returned as
 * unscheduled rather than booked late. As in the original, the first meeting starts at
 * the start of the day.
 */
export function buildSchedule(ordered: OrderedClient[], day: DayConfig = DEFAULT_DAY): Schedule {
  const dayEnd = day.endHour * 60;
  const lunchStart = day.lunchStartHour * 60;
  const lunchEnd = day.lunchEndHour * 60;

  const appointments: Appointment[] = [];
  const unscheduled: OrderedClient[] = [];
  let current = day.startHour * 60;
  let previousDuration = 0;

  ordered.forEach((client, i) => {
    const duration = client.durationMinutes;
    if (i > 0) current += previousDuration + client.travelMinutesFromPrevious;
    current = pushPastLunch(current, duration, lunchStart, lunchEnd);
    previousDuration = duration;

    if (current + duration > dayEnd) {
      unscheduled.push(client);
      return;
    }
    appointments.push({ client, start: current, end: current + duration });
  });

  return { appointments, unscheduled };
}

/** Total driving minutes for visiting `stops` in the given order, starting at `origin`. */
export function totalTravel(origin: Point, stops: Point[], travelMinutes: TravelFn): number {
  let total = 0;
  let current = origin;
  for (const s of stops) {
    total += travelMinutes(current, s);
    current = s;
  }
  return total;
}

export function formatClock(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
