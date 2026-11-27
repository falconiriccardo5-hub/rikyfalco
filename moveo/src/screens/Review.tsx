import { useEffect, useRef, useState } from 'react';
import { clientName, del, fmtDate, get, put, type Client, type Measurement, type Visit } from '../lib/db';
import { canvasToFile, composeCard, drawMeasurement, photoName, unitFor } from '../lib/draw';
import type { Pt } from '../lib/geometry';
import { computeValue, sideLabel, testById } from '../lib/tests';
import { shareFile } from '../lib/share';
import { useNav } from '../nav';
import { Header, fmtDeg, romClass } from '../ui';

export default function Review({ measurementId }: { measurementId: string }) {
  const nav = useNav();
  const [m, setM] = useState<Measurement | null>(null);
  const [points, setPoints] = useState<Pt[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const bmpRef = useRef<ImageBitmap | null>(null);
  const [who, setWho] = useState({ client: '', date: '' });
  const drag = useRef<{ i: number; sx: number; sy: number; px: number; py: number } | null>(null);

  useEffect(() => {
    (async () => {
      const x = await get<Measurement>('measurements', measurementId);
      if (!x) return;
      bmpRef.current = await createImageBitmap(x.photo);
      setM(x);
      setPoints(x.points);
      const v = await get<Visit>('visits', x.visitId);
      const c = await get<Client>('clients', x.clientId);
      if (v && c) setWho({ client: clientName(c), date: fmtDate(v.date) });
    })();
    return () => bmpRef.current?.close();
  }, [measurementId]);

  const test = m ? testById(m.testId) : undefined;
  const value = test && points.length ? computeValue(test, points) : NaN;

  useEffect(() => {
    const c = canvasRef.current;
    const bmp = bmpRef.current;
    if (!c || !bmp || !test) return;
    c.width = bmp.width;
    c.height = bmp.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(bmp, 0, 0);
    drawMeasurement(ctx, test, points, value, unitFor(c.width, c.height));
    if (active != null) {
      const p = points[active];
      ctx.beginPath();
      ctx.arc(p.x, p.y, unitFor(c.width, c.height) * 5, 0, Math.PI * 2);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = unitFor(c.width, c.height) * 0.6;
      ctx.stroke();
      const l = loupeRef.current;
      if (l) {
        const lc = l.getContext('2d')!;
        const zoom = 3;
        const half = l.width / zoom / 2;
        lc.clearRect(0, 0, l.width, l.height);
        lc.drawImage(c, p.x - half, p.y - half, half * 2, half * 2, 0, 0, l.width, l.height);
        lc.strokeStyle = '#facc15';
        lc.lineWidth = 2;
        lc.beginPath();
        lc.moveTo(l.width / 2, 0); lc.lineTo(l.width / 2, l.height);
        lc.moveTo(0, l.height / 2); lc.lineTo(l.width, l.height / 2);
        lc.stroke();
      }
    }
  }, [points, active, test, value]);

  if (!m || !test) return <Header title="" />;

  const toCanvas = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height, scale: c.width / r.width };
  };

  const onDown = (e: React.PointerEvent) => {
    const q = toCanvas(e);
    let best = -1, bd = Infinity;
    points.forEach((p, i) => {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < bd) { bd = d; best = i; }
    });
    if (best < 0 || bd > 48 * q.scale) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { i: best, sx: q.x, sy: q.y, px: points[best].x, py: points[best].y };
    setActive(best);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const q = toCanvas(e);
    // movimento rallentato (½) per posizionare il punto con precisione
    const np = { x: d.px + (q.x - d.sx) * 0.5, y: d.py + (q.y - d.sy) * 0.5 };
    setPoints((ps) => ps.map((p, i) => (i === d.i ? np : p)));
    setDirty(true);
  };
  const onUp = () => {
    drag.current = null;
    setActive(null);
  };

  async function save() {
    if (!m) return;
    await put('measurements', { ...m, points, value });
    nav.back();
  }
  async function retake() {
    if (!m) return;
    await del('measurements', m.id);
    nav.replace({ name: 'camera', visitId: m.visitId, testId: m.testId, side: m.side });
  }
  async function remove() {
    if (!m || !confirm('Eliminare questa misura?')) return;
    await del('measurements', m.id);
    nav.back();
  }
  function share() {
    if (!m || !test || !bmpRef.current) return;
    const card = composeCard(bmpRef.current, bmpRef.current.width, bmpRef.current.height, points, {
      client: who.client,
      date: who.date,
      test,
      sideLabel: sideLabel(m.side),
      value,
      peak: m.peak,
    });
    shareFile(canvasToFile(card, photoName(who.client, test, sideLabel(m.side))));
  }

  return (
    <>
      <Header title={`${test.joint} · ${test.name}`} right={<button className="link" onClick={share}>Salva in Foto</button>} />
      <main className="page review">
        <div className="review-head">
          <div>
            <span className="muted">{sideLabel(m.side)}</span>
            <span className={`big-val ${romClass(value, test.normal)}`}>{fmtDeg(value)}</span>
          </div>
          <div className="muted small right">
            norma {test.normal}° ({Math.round((value / test.normal) * 100)}%)<br />
            {m.peak != null && <>max dal vivo {fmtDeg(m.peak)}</>}
          </div>
        </div>
        <div className="photo-wrap">
          <canvas
            ref={canvasRef}
            className="photo"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
          {active != null && <canvas ref={loupeRef} width={180} height={180} className="loupe" />}
        </div>
        <p className="muted small">Trascina i pallini bianchi per correggere i punti: il movimento è rallentato e la lente ingrandisce la zona. {dirty && 'Punti modificati.'}</p>
        <label className="form">
          Nota
          <input value={m.note ?? ''} onChange={(e) => setM({ ...m, note: e.target.value })} placeholder="es. dolore a fine corsa" />
        </label>
        <button className="btn primary block" onClick={save}>Salva misura</button>
        <button className="btn block" onClick={share}>Salva in Foto / Condividi (con dati)</button>
        <div className="actions">
          <button className="btn" onClick={retake}>Rifai</button>
          <button className="btn danger" onClick={remove}>Elimina</button>
        </div>
      </main>
    </>
  );
}
