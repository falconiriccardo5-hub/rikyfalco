import { heading, sub, type Pt } from './geometry';
import type { TestDef } from './tests';

export const COLORS = {
  line: '#22d3ee',
  arc: '#facc15',
  ref: 'rgba(255,255,255,0.85)',
  point: '#ffffff',
  skeleton: 'rgba(255,255,255,0.35)',
};

function arc(ctx: CanvasRenderingContext2D, c: Pt, u: Pt, v: Pt, r: number) {
  const a1 = heading(u);
  let d = heading(v) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  ctx.beginPath();
  ctx.moveTo(c.x, c.y);
  ctx.arc(c.x, c.y, r, a1, a1 + d, d < 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(250,204,21,0.22)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(c.x, c.y, r, a1, a1 + d, d < 0);
  ctx.strokeStyle = COLORS.arc;
  ctx.stroke();
  return a1 + d / 2;
}

function seg(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, color: string, dashed = false) {
  ctx.save();
  if (dashed) ctx.setLineDash([ctx.lineWidth * 2.5, ctx.lineWidth * 2]);
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function dot(ctx: CanvasRenderingContext2D, p: Pt, r: number) {
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.point;
  ctx.fill();
  ctx.lineWidth = r * 0.45;
  ctx.strokeStyle = COLORS.line;
  ctx.stroke();
}

export function label(ctx: CanvasRenderingContext2D, text: string, at: Pt, size: number) {
  ctx.save();
  ctx.font = `700 ${size}px -apple-system, system-ui, sans-serif`;
  const w = ctx.measureText(text).width;
  const pad = size * 0.3;
  const x = Math.max(pad, Math.min(ctx.canvas.width - w - pad, at.x - w / 2));
  const y = Math.max(size + pad, Math.min(ctx.canvas.height - pad, at.y + size / 2.8));
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  ctx.beginPath();
  ctx.roundRect(x - pad, y - size - pad * 0.2, w + pad * 2, size + pad * 1.4, size * 0.3);
  ctx.fill();
  ctx.fillStyle = COLORS.arc;
  ctx.fillText(text, x, y);
  ctx.restore();
}

const len = (v: Pt) => Math.hypot(v.x, v.y);

/** Disegna linee, arco e gradi della misura. `unit` = spessore base in pixel. */
export function drawMeasurement(
  ctx: CanvasRenderingContext2D,
  test: TestDef,
  p: Pt[],
  value: number,
  unit: number,
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = unit;
  const g = test.geometry;
  let vertex: Pt;
  let mid: number;
  let r: number;
  if (g.kind === 'joint') {
    vertex = p[1];
    seg(ctx, p[0], p[1], COLORS.line);
    seg(ctx, p[1], p[2], COLORS.line);
    const u = sub(p[0], p[1]);
    const v = sub(p[2], p[1]);
    r = Math.min(len(u), len(v)) * 0.35;
    ctx.lineWidth = unit * 0.7;
    mid = arc(ctx, vertex, u, v, r);
  } else if (g.kind === 'vertical') {
    vertex = p[0];
    const v = sub(p[1], p[0]);
    const L = len(v);
    const ref = { x: 0, y: g.dir === 'up' ? -L : L };
    seg(ctx, p[0], { x: p[0].x + ref.x, y: p[0].y + ref.y }, COLORS.ref, true);
    seg(ctx, p[0], p[1], COLORS.line);
    r = L * 0.4;
    ctx.lineWidth = unit * 0.7;
    mid = arc(ctx, vertex, ref, v, r);
  } else if (g.kind === 'axis') {
    // asse del corpo (spalle → bacino) e sua parallela passante per il ginocchio
    vertex = p[2];
    const ax = sub(p[1], p[0]);
    const v = sub(p[3], p[2]);
    const L = len(v);
    const k = L / (len(ax) || 1);
    seg(ctx, p[0], p[1], COLORS.ref, true);
    seg(ctx, p[2], { x: p[2].x + ax.x * k, y: p[2].y + ax.y * k }, COLORS.ref, true);
    seg(ctx, p[2], p[3], COLORS.line);
    r = L * 0.4;
    ctx.lineWidth = unit * 0.7;
    mid = arc(ctx, vertex, ax, v, r);
  } else {
    vertex = p[0];
    const s1 = sub(p[1], p[0]);
    const s2 = sub(p[3], p[2]);
    seg(ctx, p[0], p[1], COLORS.line);
    seg(ctx, p[2], p[3], COLORS.line);
    const k = len(s1) * 0.6 / (len(s2) || 1);
    seg(ctx, p[0], { x: p[0].x + s2.x * k, y: p[0].y + s2.y * k }, COLORS.ref, true);
    r = len(s1) * 0.3;
    ctx.lineWidth = unit * 0.7;
    mid = arc(ctx, vertex, s1, s2, r);
  }
  for (const q of p) dot(ctx, q, unit * 1.3);
  const d = r + unit * 9;
  if (Number.isFinite(value)) {
    label(ctx, `${Math.round(value)}°`, { x: vertex.x + Math.cos(mid) * d, y: vertex.y + Math.sin(mid) * d }, unit * 9);
  }
  ctx.restore();
}

/** Spessore base in proporzione alla dimensione dell'immagine. */
export const unitFor = (w: number, h: number) => Math.max(2, Math.min(w, h) / 140);

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  pts: Pt[],
  connections: { start: number; end: number }[],
  unit: number,
) {
  ctx.save();
  ctx.lineWidth = unit * 0.5;
  ctx.strokeStyle = COLORS.skeleton;
  ctx.beginPath();
  for (const c of connections) {
    if (c.start < 11 || c.end < 11) continue; // niente volto
    const a = pts[c.start];
    const b = pts[c.end];
    if (!a || !b) continue;
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }
  ctx.stroke();
  ctx.restore();
}

/** Foto + disegno della misura su un canvas nuovo (per PDF e condivisione). */
export async function renderAnnotated(
  photo: Blob,
  test: TestDef,
  points: Pt[],
  value: number,
  maxSide = 1400,
): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(photo);
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  drawMeasurement(ctx, test, points.map((q) => ({ x: q.x * s, y: q.y * s })), value, unitFor(c.width, c.height));
  return c;
}

export interface CardInfo {
  client: string;
  date: string;
  test: TestDef;
  sideLabel: string;
  value: number;
  peak?: number;
}

/** Giudizio sintetico rispetto al valore normale. */
export function romStatus(value: number, normal: number): { text: string; color: string } {
  const p = value / normal;
  if (p >= 0.9) return { text: 'Nella norma', color: '#4ade80' };
  if (p >= 0.7) return { text: 'Lievemente limitata', color: '#fbbf24' };
  return { text: 'Limitata', color: '#f87171' };
}

/**
 * Foto pronta da salvare: immagine con linee e gradi + fascia con i dati del test.
 * Tutto sincrono, così si può condividere subito dentro il tocco dell'utente (requisito di iOS).
 */
export function composeCard(
  source: CanvasImageSource,
  sw: number,
  sh: number,
  points: Pt[],
  info: CardInfo,
  maxSide = 1600,
): HTMLCanvasElement {
  const s = Math.min(1, maxSide / Math.max(sw, sh));
  const w = Math.round(sw * s);
  const h = Math.round(sh * s);
  const band = Math.round(Math.max(w * 0.3, 170));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h + band;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(source, 0, 0, w, h);
  drawMeasurement(ctx, info.test, points.map((q) => ({ x: q.x * s, y: q.y * s })), info.value, unitFor(w, h));

  // fascia dati
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, h, w, band);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(0, h, w, Math.max(3, band * 0.025));
  const pad = band * 0.1;
  const f = (px: number, weight = 600) => `${weight} ${Math.round(px)}px -apple-system, system-ui, sans-serif`;
  const st = Number.isFinite(info.value) ? romStatus(info.value, info.test.normal) : { text: '', color: '#fff' };

  // valore grande a destra
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.font = f(band * 0.42, 800);
  ctx.fillStyle = st.color;
  ctx.fillText(Number.isFinite(info.value) ? `${Math.round(info.value)}°` : '—', w - pad, h + band * 0.52);
  ctx.font = f(band * 0.1, 500);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  const pct = Number.isFinite(info.value) ? ` (${Math.round((info.value / info.test.normal) * 100)}%)` : '';
  ctx.fillText(`norma ${info.test.normal}°${pct}`, w - pad, h + band * 0.68);
  if (info.peak != null && Number.isFinite(info.peak)) ctx.fillText(`max ${Math.round(info.peak)}°`, w - pad, h + band * 0.82);

  // testi a sinistra
  ctx.textAlign = 'left';
  const maxW = w * 0.6;
  ctx.fillStyle = '#ffffff';
  ctx.font = f(band * 0.13, 700);
  ctx.fillText(`${info.test.joint} · ${info.test.name}`, pad, h + band * 0.24, maxW);
  ctx.font = f(band * 0.105, 500);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`Lato ${info.sideLabel.toLowerCase()}`, pad, h + band * 0.4, maxW);
  ctx.font = f(band * 0.12, 700);
  ctx.fillStyle = st.color;
  ctx.fillText(st.text, pad, h + band * 0.58, maxW);
  ctx.font = f(band * 0.095, 500);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillText(`${info.client} · ${info.date}`, pad, h + band * 0.76, maxW);
  ctx.font = f(band * 0.075, 600);
  ctx.fillStyle = 'rgba(34,211,238,0.8)';
  ctx.fillText('Moveo', pad, h + band * 0.91);
  return c;
}

/** Canvas → File JPEG in modo sincrono. */
export function canvasToFile(c: HTMLCanvasElement, name: string): File {
  const data = c.toDataURL('image/jpeg', 0.9);
  const bin = atob(data.split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: 'image/jpeg' });
}

export const photoName = (client: string, test: TestDef, side: string) =>
  `Moveo_${client}_${test.joint}_${test.name}_${side}.jpg`.replace(/[^\wÀ-ÿ.-]+/g, '_');
