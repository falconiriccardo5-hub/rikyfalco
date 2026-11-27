export interface Pt {
  x: number;
  y: number;
}

const DEG = 180 / Math.PI;

/** Angolo (0–180°) tra due vettori. */
export function angleBetween(u: Pt, v: Pt): number {
  const nu = Math.hypot(u.x, u.y);
  const nv = Math.hypot(v.x, v.y);
  if (nu === 0 || nv === 0) return NaN;
  const cos = (u.x * v.x + u.y * v.y) / (nu * nv);
  return Math.acos(Math.max(-1, Math.min(1, cos))) * DEG;
}

export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });

/** Angolo interno al vertice b del triangolo a-b-c. */
export function interiorAngle(a: Pt, b: Pt, c: Pt): number {
  return angleBetween(sub(a, b), sub(c, b));
}

/** Angolo del segmento from→to rispetto alla verticale (in coordinate immagine, y verso il basso). */
export function angleFromVertical(from: Pt, to: Pt, dir: 'up' | 'down'): number {
  return angleBetween(sub(to, from), { x: 0, y: dir === 'up' ? -1 : 1 });
}

/** Direzione (radianti, convenzione canvas) di un vettore. */
export const heading = (v: Pt) => Math.atan2(v.y, v.x);

/**
 * Filtro "One Euro" (Casiez et al. 2012): leviga il tremolio quando il punto è fermo
 * ma segue subito il movimento veloce, senza ritardo percepibile.
 */
export class OneEuro {
  private xPrev: number | null = null;
  private dxPrev = 0;
  private tPrev = 0;
  constructor(
    private minCutoff = 1.2,
    private beta = 0.02,
    private dCutoff = 1,
  ) {}
  private alpha(cutoff: number, dt: number) {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }
  reset() {
    this.xPrev = null;
  }
  filter(x: number, tMs: number): number {
    if (this.xPrev === null) {
      this.xPrev = x;
      this.tPrev = tMs;
      return x;
    }
    const dt = Math.max(1e-3, (tMs - this.tPrev) / 1000);
    this.tPrev = tMs;
    const dx = (x - this.xPrev) / dt;
    const aD = this.alpha(this.dCutoff, dt);
    const dxHat = aD * dx + (1 - aD) * this.dxPrev;
    this.dxPrev = dxHat;
    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const a = this.alpha(cutoff, dt);
    const xHat = a * x + (1 - a) * this.xPrev;
    this.xPrev = xHat;
    return xHat;
  }
}
