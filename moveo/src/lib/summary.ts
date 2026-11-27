import type { Measurement, Visit } from './db';
import { TESTS, type Side } from './tests';

export type SideMap = Partial<Record<Side, Measurement>>;

/** Per ogni test e lato tiene la misura più recente della visita. */
export function summarize(ms: Measurement[]): Map<string, SideMap> {
  const out = new Map<string, SideMap>();
  for (const m of ms) {
    const e = out.get(m.testId) ?? {};
    const cur = e[m.side];
    if (!cur || cur.createdAt < m.createdAt) e[m.side] = m;
    out.set(m.testId, e);
  }
  return new Map(TESTS.filter((t) => out.has(t.id)).map((t) => [t.id, out.get(t.id)!]));
}

/** Visita precedente (per data) rispetto a quella indicata. */
export function previousVisit(visits: Visit[], v: Visit): Visit | undefined {
  return visits
    .filter((x) => x.id !== v.id && (x.date < v.date || (x.date === v.date && x.createdAt < v.createdAt)))
    .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)))[0];
}

export const sortVisits = (vs: Visit[]) =>
  [...vs].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : b.date.localeCompare(a.date)));
