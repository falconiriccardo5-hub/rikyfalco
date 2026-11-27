import type { ReactNode } from 'react';
import { useNav } from './nav';

export function Header({ title, back = true, right }: { title: string; back?: boolean; right?: ReactNode }) {
  const nav = useNav();
  return (
    <header className="hdr">
      {back ? (
        <button className="icon-btn" onClick={nav.back} aria-label="Indietro">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      ) : (
        <span className="brand-dot" aria-hidden />
      )}
      <h1>{title}</h1>
      <div className="hdr-right">{right}</div>
    </header>
  );
}

export const fmtDeg = (v?: number | null) => (v == null || !Number.isFinite(v) ? '—' : `${Math.round(v)}°`);

/** Classe colore in base alla percentuale del valore normale. */
export function romClass(value: number | undefined, normal: number) {
  if (value == null) return '';
  const pct = value / normal;
  if (pct >= 0.9) return 'ok';
  if (pct >= 0.7) return 'warn';
  return 'bad';
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
