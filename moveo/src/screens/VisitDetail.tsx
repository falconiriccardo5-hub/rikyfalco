import { useEffect, useMemo, useState } from 'react';
import {
  byIndex, clientName, deleteVisit, fmtDate, get, put,
  type Client, type Measurement, type Visit,
} from '../lib/db';
import { renderAnnotated } from '../lib/draw';
import { previousVisit, summarize, type SideMap } from '../lib/summary';
import { JOINTS, asymmetry, testById, type Side } from '../lib/tests';
import { shareFile } from '../lib/share';
import { useNav } from '../nav';
import { Empty, Header, fmtDeg, romClass } from '../ui';

export default function VisitDetail({ visitId }: { visitId: string }) {
  const nav = useNav();
  const [v, setV] = useState<Visit | null>(null);
  const [c, setC] = useState<Client | null>(null);
  const [ms, setMs] = useState<Measurement[]>([]);
  const [prev, setPrev] = useState<{ visit: Visit; sum: Map<string, SideMap> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    (async () => {
      const vv = await get<Visit>('visits', visitId);
      if (!vv) return;
      setV(vv);
      setC((await get<Client>('clients', vv.clientId)) ?? null);
      setMs(await byIndex<Measurement>('measurements', 'visitId', visitId));
      const all = await byIndex<Visit>('visits', 'clientId', vv.clientId);
      const p = previousVisit(all, vv);
      if (p) setPrev({ visit: p, sum: summarize(await byIndex<Measurement>('measurements', 'visitId', p.id)) });
    })();
  }, [visitId]);

  const sum = useMemo(() => summarize(ms), [ms]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    let alive = true;
    (async () => {
      const t: Record<string, string> = {};
      for (const e of sum.values())
        for (const m of Object.values(e)) {
          if (!m) continue;
          const c = await renderAnnotated(m.photo, testById(m.testId)!, m.points, m.value, 640);
          t[m.id] = c.toDataURL('image/jpeg', 0.8);
        }
      if (alive) setThumbs(t);
    })();
    return () => {
      alive = false;
    };
  }, [sum]);

  if (!v || !c) return <Header title="" />;

  const save = (patch: Partial<Visit>) => {
    const nv = { ...v, ...patch };
    setV(nv);
    put('visits', nv);
  };

  async function pdf() {
    if (!v || !c) return;
    setBusy(true);
    try {
      const { buildReport } = await import('../lib/pdf');
      setFile(await buildReport(c, v, ms, prev));
    } catch (e) {
      alert(`Impossibile creare il PDF: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!v || !confirm('Eliminare questa visita con tutte le sue misure e foto?')) return;
    await deleteVisit(v.id);
    nav.back();
  }

  const cell = (testId: string, s: Side, m?: Measurement) => {
    const t = testById(testId)!;
    if (!m)
      return (
        <button className="side-cell empty-cell" onClick={() => nav.push({ name: 'pick', visitId, testId, side: s })}>
          <span className="side-tag">{s === 'L' ? 'Sx' : 'Dx'}</span>
          <span className="add">+ misura</span>
        </button>
      );
    const p = prev?.sum.get(testId)?.[s]?.value;
    const d = p != null ? m.value - p : null;
    return (
      <button className="side-cell" onClick={() => nav.push({ name: 'review', measurementId: m.id })}>
        <img src={thumbs[m.id]} alt="" />
        <span className="side-tag">{s === 'L' ? 'Sx' : 'Dx'}</span>
        <span className={`val ${romClass(m.value, t.normal)}`}>{fmtDeg(m.value)}</span>
        {d != null && <span className={`delta ${d > 0.5 ? 'up' : d < -0.5 ? 'down' : ''}`}>{d > 0 ? '+' : ''}{Math.round(d)}° vs prec.</span>}
      </button>
    );
  };

  return (
    <>
      <Header title={`Visita · ${clientName(c)}`} />
      <main className="page">
        <section className="card form compact">
          <label>Data<input type="date" value={v.date} onChange={(e) => e.target.value && save({ date: e.target.value })} /></label>
          <label>Note della visita<textarea rows={2} value={v.notes ?? ''} onChange={(e) => save({ notes: e.target.value })} placeholder="Dolore, sensazioni, osservazioni…" /></label>
          {prev && <p className="muted small">Confronto con la visita del {fmtDate(prev.visit.date)}</p>}
        </section>

        <div className="actions">
          <button className="btn primary" onClick={() => nav.push({ name: 'pick', visitId })}>+ Nuovo test</button>
          <button className="btn" disabled={busy || sum.size === 0} onClick={pdf}>{busy ? 'Creo il PDF…' : 'Report PDF'}</button>
        </div>

        {sum.size === 0 && <Empty>Nessun test eseguito. Tocca “Nuovo test”, scegli articolazione e lato e avvia la fotocamera.</Empty>}

        {JOINTS.map((j) => {
          const entries = [...sum.entries()].filter(([id]) => testById(id)?.joint === j);
          if (!entries.length) return null;
          return (
            <section key={j}>
              <h2 className="group">{j}</h2>
              {entries.map(([id, e]) => {
                const t = testById(id)!;
                const a = asymmetry(e.L?.value, e.R?.value);
                return (
                  <div className="card test-card" key={id}>
                    <div className="test-head">
                      <strong>{t.name}</strong>
                      <span className="muted">norma {t.normal}°{a != null && <> · asimmetria <b className={a > 15 ? 'bad-t' : a > 10 ? 'warn-t' : ''}>{Math.round(a)}%</b></>}</span>
                    </div>
                    <div className="sides">
                      {cell(id, 'L', e.L)}
                      {cell(id, 'R', e.R)}
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}

        <button className="btn danger block subtle" onClick={remove}>Elimina visita</button>
      </main>
      {file && (
        <div className="sheet-bg" onClick={() => setFile(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <strong>Report pronto</strong>
            <p className="muted small">{file.name}</p>
            <button className="btn primary block" onClick={() => shareFile(file)}>Condividi / Salva PDF</button>
            <button className="btn block subtle" onClick={() => setFile(null)}>Chiudi</button>
          </div>
        </div>
      )}
    </>
  );
}
