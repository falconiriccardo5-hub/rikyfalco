import { useEffect, useState } from 'react';

type PermissionFn = () => Promise<'granted' | 'denied'>;

/** Su iOS l'accesso alla livella va chiesto con un tocco dell'utente. */
export async function requestMotion(): Promise<void> {
  const D = (window as unknown as { DeviceMotionEvent?: { requestPermission?: PermissionFn } }).DeviceMotionEvent;
  if (D?.requestPermission) {
    try {
      await D.requestPermission();
    } catch {
      /* ignorato: la livella semplicemente non comparirà */
    }
  }
}

export interface Level {
  /** inclinazione laterale del telefono (gradi, 0 = verticale perfetto) */
  roll: number;
  /** inclinazione avanti/indietro (gradi, 0 = fotocamera orizzontale) */
  pitch: number;
  /** spostamento della bolla −1…1 */
  bx: number;
  by: number;
}

/** Livella per telefono tenuto in verticale (ritratto). */
export function useLevel(): Level | null {
  const [lvl, setLvl] = useState<Level | null>(null);
  useEffect(() => {
    let sx = 0, sy = 0, sz = 0, init = false, last = 0;
    const on = (e: DeviceMotionEvent) => {
      const g = e.accelerationIncludingGravity;
      if (!g || g.x == null || g.y == null || g.z == null) return;
      const k = init ? 0.15 : 1;
      init = true;
      sx += (g.x - sx) * k;
      sy += (g.y - sy) * k;
      sz += (g.z - sz) * k;
      const now = performance.now();
      if (now - last < 80) return;
      last = now;
      const roll = (Math.atan2(Math.abs(sx), Math.abs(sy)) * 180) / Math.PI;
      const pitch = (Math.atan2(Math.abs(sz), Math.hypot(sx, sy)) * 180) / Math.PI;
      const n = Math.hypot(sx, sy, sz) || 1;
      setLvl({ roll, pitch, bx: Math.max(-1, Math.min(1, (sx / n) * 6)), by: Math.max(-1, Math.min(1, (sz / n) * 6)) });
    };
    window.addEventListener('devicemotion', on);
    return () => window.removeEventListener('devicemotion', on);
  }, []);
  return lvl;
}
