import { useEffect, useRef, useState } from 'react';
import { PoseLandmarker } from '@mediapipe/tasks-vision';
import { clientName, fmtDate, get, put, uid, type Client, type Measurement, type Visit } from '../lib/db';
import { canvasToFile, composeCard, drawMeasurement, drawSkeleton, photoName, unitFor } from '../lib/draw';
import { shareFile } from '../lib/share';
import { OneEuro, type Pt } from '../lib/geometry';
import { useLevel } from '../lib/level';
import { getLandmarker } from '../lib/pose';
import { computeValue, defaultPoints, landmarkIndices, sideLabel, testById, type Side } from '../lib/tests';
import { useNav } from '../nav';

const MIN_VIS = 0.55;

export default function Camera({ visitId, testId, side }: { visitId: string; testId: string; side: Side }) {
  const nav = useNav();
  const test = testById(testId)!;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const peakRef = useRef<HTMLSpanElement>(null);
  const state = useRef({ points: null as Pt[] | null, value: NaN, peak: NaN, visible: false });
  const [status, setStatus] = useState('Avvio fotocamera…');
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [swap, setSwap] = useState(false);
  const [timer, setTimer] = useState(0);
  const [count, setCount] = useState(0);
  const [warn, setWarn] = useState(false);
  const level = useLevel(test.camera);
  const [who, setWho] = useState({ client: '', date: '' });
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    (async () => {
      const v = await get<Visit>('visits', visitId);
      const c = v && (await get<Client>('clients', v.clientId));
      if (v && c) setWho({ client: clientName(c), date: fmtDate(v.date) });
    })();
  }, [visitId]);

  // fotocamera
  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    let lock: { release: () => Promise<void> } | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
        });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        const v = videoRef.current!;
        v.srcObject = stream;
        await v.play();
        setStatus('Carico il modello…');
        await getLandmarker();
        setStatus('');
        lock = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof lock> } }).wakeLock
          ?.request('screen')
          .catch(() => null) ?? null;
      } catch (e) {
        setStatus(
          (e as Error).name === 'NotAllowedError'
            ? 'Accesso alla fotocamera negato. Consentilo in Impostazioni › Safari › Fotocamera (o nelle impostazioni dell’app).'
            : `Fotocamera non disponibile: ${(e as Error).message}`,
        );
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      lock?.release().catch(() => {});
    };
  }, [facing]);

  // ciclo di rilevamento e disegno
  useEffect(() => {
    let raf = 0;
    let lastTime = -1;
    let lm: PoseLandmarker | null = null;
    let filters: OneEuro[] = [];
    let lastUi = 0;
    let lastWarn = false;
    getLandmarker().then((l) => (lm = l)).catch(() => {});
    const effSide: Side = swap ? (side === 'L' ? 'R' : 'L') : side;
    const idx = test.geometry.roles.map((r) => landmarkIndices(effSide, r));

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const v = videoRef.current;
      const c = canvasRef.current;
      if (!v || !c || v.readyState < 2 || !v.videoWidth) return;
      if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
        c.width = v.videoWidth;
        c.height = v.videoHeight;
      }
      const ctx = c.getContext('2d')!;
      ctx.drawImage(v, 0, 0, c.width, c.height);
      if (!lm || v.currentTime === lastTime) {
        if (state.current.points) drawMeasurement(ctx, test, state.current.points, state.current.value, unitFor(c.width, c.height));
        return;
      }
      lastTime = v.currentTime;
      const now = performance.now();
      const res = lm.detectForVideo(v, now);
      const pose = res.landmarks[0];
      if (!pose) {
        state.current.points = null;
        filters.forEach((f) => f.reset());
        if (valueRef.current) valueRef.current.textContent = '—';
        if (!lastWarn) setWarn((lastWarn = true));
        return;
      }
      if (filters.length !== pose.length * 2) filters = pose.map(() => [new OneEuro(), new OneEuro()]).flat();
      const W = c.width, H = c.height;
      const pts = pose.map((p, i) => ({ x: filters[i * 2].filter(p.x * W, now), y: filters[i * 2 + 1].filter(p.y * H, now) }));
      const visible = idx.every((g) => g.every((i) => (pose[i].visibility ?? 1) >= MIN_VIS));
      const p = idx.map((g) => ({ x: g.reduce((a, i) => a + pts[i].x, 0) / g.length, y: g.reduce((a, i) => a + pts[i].y, 0) / g.length }));
      const value = computeValue(test, p);
      const s = state.current;
      s.points = p;
      s.value = value;
      s.visible = visible;
      if (visible && Number.isFinite(value) && !(value <= s.peak)) s.peak = value;
      const unit = unitFor(W, H);
      drawSkeleton(ctx, pts, PoseLandmarker.POSE_CONNECTIONS, unit);
      drawMeasurement(ctx, test, p, value, unit);
      if (now - lastUi > 100) {
        lastUi = now;
        if (valueRef.current) valueRef.current.textContent = Number.isFinite(value) ? `${Math.round(value)}°` : '—';
        if (peakRef.current) peakRef.current.textContent = Number.isFinite(s.peak) ? `${Math.round(s.peak)}°` : '—';
        if (lastWarn === visible) setWarn((lastWarn = !visible));
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [test, side, swap]);

  async function capture() {
    const v = videoRef.current;
    const s = state.current;
    if (!v || !v.videoWidth) return;
    // se la persona non è riconosciuta la foto si salva lo stesso: i punti si posizionano a mano
    const points = s.points ? s.points.map((p) => ({ ...p })) : defaultPoints(test, v.videoWidth, v.videoHeight);
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    const photo = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.9));
    const visit = await get<Visit>('visits', visitId);
    const m: Measurement = {
      id: uid(),
      visitId,
      clientId: visit!.clientId,
      testId,
      side,
      value: computeValue(test, points),
      peak: Number.isFinite(s.peak) ? s.peak : undefined,
      points,
      photo,
      width: c.width,
      height: c.height,
      createdAt: Date.now(),
    };
    await put('measurements', m);
    nav.replace({ name: 'review', measurementId: m.id });
  }

  /** Foto con linee, gradi e dati da salvare nel rullino (Condividi → Salva immagine). */
  function photoToCameraRoll() {
    const v = videoRef.current;
    const s = state.current;
    if (!v || !v.videoWidth) return;
    if (!s.points) {
      alert('Paziente non riconosciuto: usa “Salva nella visita” e posiziona i punti a mano sulla foto, poi “Salva in Foto”.');
      return;
    }
    const card = composeCard(v, v.videoWidth, v.videoHeight, s.points, {
      client: who.client,
      date: who.date,
      test,
      sideLabel: sideLabel(side),
      value: s.value,
      peak: Number.isFinite(s.peak) ? s.peak : undefined,
    });
    setFlash(true);
    setTimeout(() => setFlash(false), 180);
    shareFile(canvasToFile(card, photoName(who.client, test, sideLabel(side))));
  }

  function shoot() {
    if (count) return;
    if (!timer) return void capture();
    let n = timer;
    setCount(n);
    const id = setInterval(() => {
      n -= 1;
      setCount(n);
      if (n <= 0) {
        clearInterval(id);
        capture();
      }
    }, 1000);
  }

  const levelOk = level && level.roll < 2 && level.pitch < 3;
  const levelText = test.camera === 'top' ? 'Orizzontale' : 'In bolla';

  return (
    <div className="cam">
      <video ref={videoRef} playsInline muted className="cam-video" />
      <canvas ref={canvasRef} className="cam-canvas" />

      <div className="cam-top">
        <button className="cam-btn" onClick={nav.back} aria-label="Chiudi">✕</button>
        <div className="cam-title">
          <strong>{test.name}</strong>
          <span>{test.position || test.joint} · {sideLabel(side)}</span>
        </div>
        <button className="cam-btn" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))} aria-label="Cambia fotocamera">⟲</button>
      </div>

      {level && (
        <div className={`level ${levelOk ? 'ok' : ''}`}>
          <div className="bubble-box">
            <span className="bubble" style={{ transform: `translate(${level.bx * 14}px, ${level.by * 14}px)` }} />
          </div>
          <span>{levelOk ? levelText : `incl. ${level.roll.toFixed(1)}° · ${level.pitch.toFixed(1)}°`}</span>
        </div>
      )}

      {status && <div className="cam-status">{status}</div>}
      {!status && warn && <div className="cam-warn">Punti del {test.joint.toLowerCase()} non ben visibili: avvicina o centra il paziente</div>}
      {count > 0 && <div className="countdown">{count}</div>}
      {flash && <div className="flash" />}

      <div className="cam-bottom">
        <div className="readout">
          <div><span className="ro-label">Ora</span><span ref={valueRef} className="ro-val">—</span></div>
          <div>
            <span className="ro-label">Max</span><span ref={peakRef} className="ro-val small">—</span>
            <button className="mini" onClick={() => { state.current.peak = NaN; if (peakRef.current) peakRef.current.textContent = '—'; }}>azzera</button>
          </div>
        </div>
        <div className="cam-controls">
          <div className="cam-side">
            <button className={`cam-pill ${swap ? 'on' : ''}`} onClick={() => setSwap((x) => !x)} title="Se le linee sono sull'arto sbagliato">⇄ lato</button>
            <button className="cam-pill" onClick={() => setTimer((t) => (t === 0 ? 3 : t === 3 ? 5 : 0))}>⏱ {timer ? `${timer}s` : 'off'}</button>
          </div>
          <div className="cam-shot">
            <button className="shutter" onClick={shoot} aria-label="Salva nella visita" />
            <span>Salva nella visita</span>
          </div>
          <div className="cam-shot">
            <button className="roll-btn" onClick={photoToCameraRoll} aria-label="Salva in Foto">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
            </button>
            <span>Salva in Foto</span>
          </div>
        </div>
      </div>
    </div>
  );
}
