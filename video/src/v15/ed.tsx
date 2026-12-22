/**
 * Motore di montaggio "concetti in movimento" (stile dal 22/12/2026).
 * Un unico foglio bianco su cui viaggia la camera; ogni passaggio nasce dalla parola detta.
 * Camera con curve GSAP + sfocatura di movimento, deformazione "gelatina", parole Anton che sfumano, elementi con ombra lunga.
 */
import React, {createContext, useContext, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {gp} from '../v14/gs';

export const V = {violet: '#6D3BD2', night: '#170C33', ink: '#111111', paper: '#FCFBFE', soft: '#E3D8FB', red: '#E5484D', white: '#FFFFFF'};
export const BIG = "'Anton', 'Inter', sans-serif";
export const TXT = "'Inter', 'Helvetica Neue', Arial, sans-serif";
export const THINK = "'Playfair', Georgia, serif"; // pensieri a voce bassa
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const mix = (a: string, b: string, p: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], Math.max(0, Math.min(1, p))))).join(',')})`;
};
/** impulso 0→1→0 centrato in c */
export const bump = (t: number, c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));

export const Fonts: React.FC = () => (
  <style>{`
    @font-face{font-family:'Anton';font-weight:400;src:url(${staticFile('fonts/Anton.woff2')}) format('woff2');}
    @font-face{font-family:'Playfair';font-weight:400;font-style:italic;src:url(${staticFile('fonts/Playfair-400i.woff2')}) format('woff2');}
    @font-face{font-family:'Inter';font-weight:900;src:url(${staticFile('fonts/Inter-Black.otf')});}
    @font-face{font-family:'Inter';font-weight:800;src:url(${staticFile('fonts/Inter-ExtraBold.otf')});}
    @font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter-Bold.otf')});}
  `}</style>
);

/* ---------- camera ---------- */
export type CamKey = {t: number; dur: number; x: number; y: number; ease?: string; s?: number; r?: number}; // s = zoom, r = gradi
export const camAt = (keys: CamKey[], t: number) => {
  let {x, y, s = 1, r = 0} = keys[0];
  for (const k of keys.slice(1)) {
    const p = gp(t, k.t, k.dur, k.ease ?? 'expo.inOut');
    x = lerp(x, k.x, p); y = lerp(y, k.y, p); s = lerp(s, k.s ?? 1, p); r = lerp(r, k.r ?? 0, p);
  }
  return {x, y, s, r};
};
type Ctx = {cam: {x: number; y: number}; dx: number; dy: number};
const SceneCtx = createContext<Ctx>({cam: {x: 0, y: 0}, dx: 0, dy: 0});

/** palco: applica camera, scossa, sfocatura direzionale e deformazione a tutto ciò che contiene */
export const Stage: React.FC<{keys: CamKey[]; shakes?: [number, number][]; warps?: [number, number][]; bg?: string; children: React.ReactNode}> = ({keys, shakes = [], warps = [], bg = V.paper, children}) => {
  const t = useT();
  const c = camAt(keys, t), q = camAt(keys, t - 1 / 30);
  let sx = 0, sy = 0, env = 0; // env: un filo di zoom mentre trema, così i bordi non si scoprono
  for (const [t0, a] of shakes) if (t >= t0 && t < t0 + 0.6) {
    const d = Math.exp(-(t - t0) * 8) * a; env = Math.max(env, d);
    sx += Math.sin((t - t0) * 71) * d; sy += Math.cos((t - t0) * 93) * d;
  }
  const cam = {x: c.x + sx, y: c.y + sy};
  const bx = Math.min(70, Math.abs(c.x - q.x) * 0.24), by = Math.min(70, Math.abs(c.y - q.y) * 0.24);
  const zb = Math.min(16, Math.abs(c.s / q.s - 1) * 34);
  const blur = bx + by > 1.2;
  const w = warps.reduce((m, [t0, a]) => Math.max(m, bump(t, t0, 0.09) * a), 0);
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id="edmb" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} edgeMode="duplicate" /></filter>
        <filter id="edwarp" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="turbulence" baseFrequency="0.0022 0.0042" numOctaves={1} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={w} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: blur ? 'url(#edmb)' : undefined, background: bg}}>
        <AbsoluteFill style={{filter: w > 16 ? 'url(#edwarp)' : undefined}}>
          <AbsoluteFill style={{transform: c.s !== 1 || c.r !== 0 || env > 0.3 ? `scale(${c.s * (1 + env / 480)}) rotate(${c.r}deg)` : undefined, filter: zb > 1 ? `blur(${zb}px)` : undefined}}>
            <SceneCtx.Provider value={{cam, dx: 0, dy: 0}}>{children}</SceneCtx.Provider>
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** scena appoggiata in un punto (x,y) del foglio, montata solo tra from e to */
export const Scene: React.FC<{x: number; y: number; from: number; to: number; bg?: string; children: React.ReactNode}> = ({x, y, from, to, bg, children}) => {
  const t = useT();
  const {cam} = useContext(SceneCtx);
  if (t < from || t >= to) return null;
  const dx = x - cam.x, dy = y - cam.y;
  return (
    <SceneCtx.Provider value={{cam, dx, dy}}>
      <div style={{position: 'absolute', width: 1080, height: 1920, left: 0, top: 0, transform: `translate(${dx}px,${dy}px)`, background: bg}}>{children}</div>
    </SceneCtx.Provider>
  );
};

/** livello con profondità: z>1 vicino (scorre più veloce), z<1 lontano */
export const L: React.FC<{z?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({z = 1, style, children}) => {
  const {dx, dy} = useContext(SceneCtx);
  return <div style={{position: 'absolute', inset: 0, transform: `translate(${dx * (z - 1)}px,${dy * (z - 1)}px)`, ...style}}>{children}</div>;
};

/* ---------- parole ---------- */
const clip = (color: string, to = 0.06, a = 52): React.CSSProperties => {
  const m = color.startsWith('#') ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(',') : color.replace(/rgb\(|\)/g, '');
  return {backgroundImage: `linear-gradient(180deg, rgba(${m},1) ${a}%, rgba(${m},${to}) 97%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
};
/** parola gigante che sfuma verso il basso; entra lettera per lettera */
export const Big: React.FC<{
  s: string; at: number; size: number; x?: number; y: number; w?: number; color?: string; stagger?: number; fade?: number;
  letter?: (i: number, n: number) => React.CSSProperties; style?: React.CSSProperties; from?: 'up' | 'down';
}> = ({s, at, size, x = 0, y, w = 1080, color = V.ink, stagger = 0.022, fade = 0.06, letter, style, from = 'up'}) => {
  const t = useT();
  const ls = [...s];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: BIG, fontSize: size, lineHeight: 1.18, letterSpacing: -size * 0.012, ...style}}>
      {ls.map((c, i) => {
        const p = gp(t, at + i * stagger, 0.42, 'back.out(1.5)');
        const o = gp(t, at + i * stagger, 0.16, 'power1.out');
        const e = letter?.(i, ls.length) ?? {};
        return (
          <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', ...clip(color, fade), opacity: o, ...e,
            transform: `translateY(${(1 - p) * size * 0.35 * (from === 'up' ? 1 : -1)}px) ${e.transform ?? ''}`, filter: o < 1 ? `blur(${(1 - o) * 14}px)` : undefined}}>{c}</span>
        );
      })}
    </div>
  );
};

export type Wd = {w: string; at: number; c?: string; pill?: boolean; br?: boolean};
/** frase che si compone parola per parola, sui tempi della voce */
export const Say: React.FC<{ws: Wd[]; y: number; size?: number; color?: string; x?: number; w?: number; align?: 'center' | 'left'; style?: React.CSSProperties}> = ({ws, y, size = 84, color = V.ink, x = 60, w = 960, align = 'center', style}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: TXT, fontWeight: 800, fontSize: size, lineHeight: 1.16, letterSpacing: -size * 0.045, color, ...style}}>
      {ws.map((q, i) => {
        const p = gp(t, q.at - 0.06, 0.34, 'power3.out');
        return (
          <React.Fragment key={i}>
            {q.br ? <br /> : null}
            <span style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 34}px) scale(${lerp(0.9, 1, p)})`, filter: p < 0.98 ? `blur(${(1 - p) * 9}px)` : undefined, color: q.pill ? '#fff' : q.c, marginRight: size * 0.24,
              ...(q.pill ? {background: q.c ?? V.violet, borderRadius: size * 0.24, padding: `${size * 0.02}px ${size * 0.26}px ${size * 0.05}px`, boxShadow: `${size * 0.1}px ${size * 0.26}px ${size * 0.5}px rgba(40,16,100,.28), inset 0 2px 0 rgba(255,255,255,.35)`} : null)}}>{q.w}</span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** cifre da tabellone che rotolano: vals = [[secondo, '07:00'], ...] */
export const Roll: React.FC<{vals: [number, string][]; dur?: number; size: number; y: number; color: string; turns?: number; dir?: 1 | -1; style?: React.CSSProperties; fade?: number}> = ({vals, dur = 0.75, size, y, color, turns = 1, dir = 1, style, fade = 0.1}) => {
  const t = useT();
  const h = size * 1.18;
  const v = t - 1 / 30;
  const col = (i: number, tt: number) => {
    let pos = Number(vals[0][1][i]);
    for (const [t0, s] of vals.slice(1)) {
      const d = Number(s[i]);
      const base = ((pos % 10) + 10) % 10;
      const step = dir === 1 ? ((d - base + 10) % 10) + 10 * turns : -(((base - d + 10) % 10) + 10 * turns);
      pos += step * gp(tt, t0 + i * 0.05, dur, 'power3.inOut');
    }
    return pos;
  };
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 1080, display: 'flex', justifyContent: 'center', fontFamily: BIG, fontSize: size, lineHeight: `${h}px`, ...style}}>
      {[...vals[0][1]].map((ch, i) => {
        if (ch === ':') return <span key={i} style={{...clip(color, fade), width: size * 0.24, textAlign: 'center'}}>:</span>;
        const pos = col(i, t), sp = Math.abs(pos - col(i, v));
        const b = Math.floor(pos), f = pos - b;
        return (
          <div key={i} style={{width: size * 0.465, height: h, overflow: 'hidden', position: 'relative', WebkitMaskImage: sp > 0.02 ? 'linear-gradient(180deg,transparent 0,#000 16%,#000 84%,transparent 100%)' : undefined}}>
            {[0, 1].map((k) => (
              <div key={k} style={{position: 'absolute', left: 0, right: 0, top: (k - f) * h, height: h, textAlign: 'center', ...clip(color, fade), filter: sp > 0.05 ? `blur(${Math.min(12, sp * 16)}px)` : undefined}}>{(((b + k) % 10) + 10) % 10}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- elementi ---------- */
/** elemento scontornato (l'ombra lunga è già nell'immagine), con respiro continuo */
export const Cut: React.FC<{src: string; x: number; y: number; w: number; tr?: string; origin?: string; float?: number; style?: React.CSSProperties}> = ({src, x, y, w, tr = '', origin = '50% 80%', float = 6, style}) => {
  const t = useT();
  return <Img src={staticFile(src)} style={{position: 'absolute', left: x, top: y, width: w, maxWidth: 'none', transformOrigin: origin, transform: `translateY(${Math.sin(t * 2.1) * float}px) ${tr}`, ...style}} />;
};
/** clone scontornato, sempre sincronizzato con la voce (il tempo del video è quello del reel) */
export const Clone: React.FC<{src: string; w?: number; x?: number; at: number; shadow?: number; tr?: string; bottom?: number}> = ({src, w = 1230, x = -75, at, shadow = 0.32, tr = '', bottom = -64}) => {
  const t = useT();
  const p = gp(t, at, 0.5, 'expo.out'); // niente rimbalzo: il bordo sotto non deve mai vedersi
  return (
    <div style={{position: 'absolute', left: x, bottom, width: w, height: w * 0.865, transformOrigin: '50% 100%', transform: `translateY(${(1 - p) * 1150}px) scale(${1 + 0.012 * Math.sin(t * 0.9)}) ${tr}`, filter: `drop-shadow(46px 60px 46px rgba(30,12,80,${shadow}))`}}>
      <OffthreadVideo src={staticFile(src)} transparent muted style={{width: '100%', height: '100%'}} />
    </div>
  );
};

/** onda di puntini che parte da un punto (impatto, clic, battito) */
export const Dots: React.FC<{cx: number; cy: number; at: number; dur?: number; color?: string; r?: number; reach?: number; gap?: number}> = ({cx, cy, at, dur = 1.1, color = V.violet, r = 13, reach = 1500, gap = 36}) => {
  const t = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const p = (t - at) / dur;
  const on = p > 0 && p < 1;
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.clearRect(0, 0, 1080, 1920);
    if (!on) return;
    const R = gp(p, 0, 1, 'power2.out') * reach, a0 = (1 - p) ** 1.1;
    c.fillStyle = color;
    c.beginPath();
    for (let y = gap / 2; y < 1920; y += gap) for (let x = gap / 2; x < 1080; x += gap) {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) + 1e-3;
      const e = Math.exp(-(((d - R) / 240) ** 2)) * a0;
      if (e < 0.04) continue;
      const k = 1 + (e * 34) / d;
      const X = cx + dx * k, Y = cy + dy * k, q = r * e;
      c.moveTo(X + q, Y); c.arc(X, Y, q, 0, Math.PI * 2);
    }
    c.fill();
  });
  return on ? <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}} /> : null;
};

/** etichetta di vetro sopra le foto, con numero */
export const Glass: React.FC<{n: string; ws: Wd[]; y: number; at: number; size?: number}> = ({n, ws, y, at, size = 68}) => {
  const t = useT();
  const p = gp(t, at, 0.5, 'back.out(1.6)');
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 1080, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 44px 22px 24px', borderRadius: 90, background: 'rgba(20,8,46,.42)', backdropFilter: 'blur(22px) saturate(1.3)', border: '3px solid rgba(255,255,255,.65)', boxShadow: '0 30px 70px rgba(10,0,40,.45), inset 0 3px 0 rgba(255,255,255,.35)', transform: `scale(${p})`}}>
        <div style={{width: 108, height: 108, borderRadius: 60, background: V.violet, color: '#fff', fontFamily: BIG, fontSize: 68, lineHeight: '104px', textAlign: 'center', transform: `rotate(${(1 - p) * -160}deg)`}}>{n}</div>
        <Say ws={ws} y={0} size={size} color="#fff" align="left" style={{position: 'relative', left: 0, width: 'auto', textShadow: '0 4px 18px rgba(0,0,0,.35)'}} />
      </div>
    </div>
  );
};

/** visibile solo tra a e b, con uscita rapida (il testo della frase prima non resta mai sotto quello nuovo) */
export const Vis: React.FC<{a: number; b: number; out?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({a, b, out = 0.14, children, style}) => {
  const t = useT();
  if (t < a || t >= b) return null;
  const q = gp(t, b - out, out, 'power2.in');
  return <div style={{position: 'absolute', inset: 0, opacity: 1 - q, transform: q > 0 ? `translateY(${-q * 40}px)` : undefined, ...style}}>{children}</div>;
};
/** blocco assoluto */
export const Box: React.FC<{x: number; y: number; w: number; h?: number; tr?: string; o?: number; origin?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, tr, o = 1, origin, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: tr, transformOrigin: origin, opacity: o, boxSizing: 'border-box', ...style}}>{children}</div>
);
export const SHADOW = '30px 44px 80px rgba(25,8,70,.36), inset 0 -8px 0 rgba(120,90,200,.10)';
