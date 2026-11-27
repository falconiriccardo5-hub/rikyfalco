import { useEffect, useState } from 'react';
import {
  ageOf, byIndex, clientName, deleteClient, fmtDate, get, put, today, uid,
  type Client, type Measurement, type Visit,
} from '../lib/db';
import { summarize, sortVisits, type SideMap } from '../lib/summary';
import { TESTS, asymmetry, type Side } from '../lib/tests';
import { useNav } from '../nav';
import { Empty, Header, fmtDeg } from '../ui';

export default function ClientDetail({ clientId }: { clientId: string }) {
  const nav = useNav();
  const [c, setC] = useState<Client | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [sums, setSums] = useState<Record<string, Map<string, SideMap>>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [tab, setTab] = useState<'visite' | 'andamento' | 'confronto'>('visite');
  const [cmpA, setCmpA] = useState('');
  const [cmpB, setCmpB] = useState('');

  useEffect(() => {
    (async () => {
      setC((await get<Client>('clients', clientId)) ?? null);
      const vs = sortVisits(await byIndex<Visit>('visits', 'clientId', clientId));
      setVisits(vs);
      const ms = await byIndex<Measurement>('measurements', 'clientId', clientId);
      const s: Record<string, Map<string, SideMap>> = {};
      const n: Record<string, number> = {};
      for (const v of vs) {
        const mv = ms.filter((m) => m.visitId === v.id);
        s[v.id] = summarize(mv);
        n[v.id] = mv.length;
      }
      setSums(s);
      setCounts(n);
      if (vs.length >= 2) {
        setCmpA(vs[1].id);
        setCmpB(vs[0].id);
      }
    })();
  }, [clientId]);

  if (!c) return <Header title="" />;

  async function newVisit() {
    const v: Visit = { id: uid(), clientId, date: today(), createdAt: Date.now() };
    await put('visits', v);
    nav.push({ name: 'visit', visitId: v.id });
  }

  async function remove() {
    if (!c) return;
    const name = clientName(c);
    const typed = prompt(`Eliminare ${name} con tutte le visite e le foto?\nScrivi il cognome per confermare.`);
    if (typed == null) return;
    if (typed.trim().toLowerCase() !== c.lastName.trim().toLowerCase()) {
      alert('Il cognome non corrisponde: nessuna eliminazione.');
      return;
    }
    await deleteClient(c.id);
    nav.back();
  }

  const age = ageOf(c.birthDate);
  const chrono = [...visits].reverse();
  const testsWithData = TESTS.filter((t) => visits.some((v) => sums[v.id]?.has(t.id)));

  return (
    <>
      <Header
        title={clientName(c)}
        right={<button className="link" onClick={() => nav.push({ name: 'clientForm', clientId })}>Modifica</button>}
      />
      <main className="page">
        <section className="card info">
          <div className="info-line">
            {age != null && <span>{age} anni</span>}
            {c.birthDate && <span>nato/a il {fmtDate(c.birthDate)}</span>}
            {c.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>}
            {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
          </div>
          {c.notes && <p className="notes">{c.notes}</p>}
        </section>

        <button className="btn primary block" onClick={newVisit}>+ Nuova visita</button>

        <div className="seg">
          {(['visite', 'andamento', 'confronto'] as const).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'visite' && (
          visits.length === 0 ? (
            <Empty>Nessuna visita. Tocca “Nuova visita” per iniziare i test.</Empty>
          ) : (
            <ul className="list">
              {visits.map((v) => (
                <li key={v.id}>
                  <button className="row" onClick={() => nav.push({ name: 'visit', visitId: v.id })}>
                    <span className="row-main">
                      <span className="row-title">Visita del {fmtDate(v.date)}</span>
                      <span className="row-sub">{counts[v.id] ?? 0} misure · {sums[v.id]?.size ?? 0} test</span>
                    </span>
                    <span className="chev">›</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === 'andamento' && (
          testsWithData.length === 0 ? (
            <Empty>Le misure delle visite compariranno qui nel tempo.</Empty>
          ) : (
            testsWithData.map((t) => {
              const series = chrono.filter((v) => sums[v.id]?.has(t.id));
              return (
                <section className="card" key={t.id}>
                  <h3>{t.joint} · {t.name} <span className="muted">norma {t.normal}°</span></h3>
                  <Trend
                    normal={t.normal}
                    points={series.map((v) => ({
                      label: fmtDate(v.date).slice(0, 5),
                      L: sums[v.id].get(t.id)!.L?.value,
                      R: sums[v.id].get(t.id)!.R?.value,
                    }))}
                  />
                  <table className="tbl">
                    <thead><tr><th>Data</th><th>Sx</th><th>Dx</th><th>Asim.</th></tr></thead>
                    <tbody>
                      {series.map((v) => {
                        const e = sums[v.id].get(t.id)!;
                        const a = asymmetry(e.L?.value, e.R?.value);
                        return (
                          <tr key={v.id}>
                            <td>{fmtDate(v.date)}</td>
                            <td>{fmtDeg(e.L?.value)}</td>
                            <td>{fmtDeg(e.R?.value)}</td>
                            <td>{a == null ? '—' : `${Math.round(a)}%`}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>
              );
            })
          )
        )}

        {tab === 'confronto' && (
          visits.length < 2 ? (
            <Empty>Servono almeno due visite per il confronto.</Empty>
          ) : (
            <>
              <div className="cmp-pick">
                <label>Da<select value={cmpA} onChange={(e) => setCmpA(e.target.value)}>
                  {visits.map((v) => <option key={v.id} value={v.id}>{fmtDate(v.date)}</option>)}
                </select></label>
                <label>A<select value={cmpB} onChange={(e) => setCmpB(e.target.value)}>
                  {visits.map((v) => <option key={v.id} value={v.id}>{fmtDate(v.date)}</option>)}
                </select></label>
              </div>
              <Compare a={sums[cmpA]} b={sums[cmpB]} />
            </>
          )
        )}

        <button className="btn danger block subtle" onClick={remove}>Elimina cliente</button>
      </main>
    </>
  );
}

function Compare({ a, b }: { a?: Map<string, SideMap>; b?: Map<string, SideMap> }) {
  if (!a || !b) return null;
  const tests = TESTS.filter((t) => a.has(t.id) || b.has(t.id));
  const cell = (s: Side, t: string) => {
    const x = a.get(t)?.[s]?.value;
    const y = b.get(t)?.[s]?.value;
    const d = x != null && y != null ? y - x : null;
    return (
      <td>
        {fmtDeg(x)} → {fmtDeg(y)}
        {d != null && <span className={`delta ${d > 0.5 ? 'up' : d < -0.5 ? 'down' : ''}`}> {d > 0 ? '+' : ''}{Math.round(d)}°</span>}
      </td>
    );
  };
  return (
    <table className="tbl cmp">
      <thead><tr><th>Test</th><th>Sx</th><th>Dx</th></tr></thead>
      <tbody>
        {tests.map((t) => (
          <tr key={t.id}>
            <td><strong>{t.joint}</strong><br />{t.name}</td>
            {cell('L', t.id)}
            {cell('R', t.id)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Piccolo grafico Sx/Dx nel tempo con la linea del valore normale. */
export function Trend({ points, normal }: { points: { label: string; L?: number; R?: number }[]; normal: number }) {
  const W = 320, H = 120, pl = 30, pr = 10, pt = 10, pb = 22;
  const vals = points.flatMap((p) => [p.L, p.R]).filter((v): v is number => v != null);
  const max = Math.max(normal, ...vals) * 1.1;
  const min = Math.min(0, ...vals);
  const x = (i: number) => (points.length === 1 ? (pl + W - pr) / 2 : pl + (i * (W - pl - pr)) / (points.length - 1));
  const y = (v: number) => pt + (1 - (v - min) / (max - min)) * (H - pt - pb);
  const line = (k: 'L' | 'R') =>
    points.map((p, i) => (p[k] == null ? null : `${x(i)},${y(p[k]!)}`)).filter(Boolean).join(' ');
  return (
    <svg className="trend" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Andamento nel tempo">
      <line x1={pl} x2={W - pr} y1={y(normal)} y2={y(normal)} className="t-norm" />
      <text x={pl - 4} y={y(normal) + 4} className="t-ax" textAnchor="end">{normal}</text>
      <text x={pl - 4} y={y(min) + 4} className="t-ax" textAnchor="end">{Math.round(min)}</text>
      {(['L', 'R'] as const).map((k) => (
        <g key={k} className={`t-${k}`}>
          <polyline points={line(k)} fill="none" />
          {points.map((p, i) => p[k] != null && <circle key={i} cx={x(i)} cy={y(p[k]!)} r={3.5} />)}
        </g>
      ))}
      {points.map((p, i) => (
        <text key={i} x={x(i)} y={H - 6} className="t-ax" textAnchor="middle">{p.label}</text>
      ))}
      <g className="t-legend">
        <circle cx={W - 80} cy={10} r={4} className="t-L-dot" /><text x={W - 72} y={14}>Sx</text>
        <circle cx={W - 42} cy={10} r={4} className="t-R-dot" /><text x={W - 34} y={14}>Dx</text>
      </g>
    </svg>
  );
}
