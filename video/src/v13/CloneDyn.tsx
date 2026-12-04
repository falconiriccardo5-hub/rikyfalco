/** Reel col clone HeyGen con inquadrature dinamiche: il clone passa da angolo, centro, schermo diviso e pieno schermo.
 *  Ogni scena dichiara il suo layout; il riquadro del clone si muove con un'animazione fluida al cambio scena. */
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, E, FONT, mix, prog, useT} from '../brand';
import {Grain, Show} from '../ui';
import {Transitions, Tr} from '../Transitions';
import {Data, Cue, W3} from './CloneReels';

export type Lay = 'corner' | 'split' | 'center' | 'full';
/** rettangolo del clone a schermo + inquadratura del sorgente (k = scala, fx/fy = punto del sorgente al centro del riquadro) */
type Box = {x: number; y: number; w: number; h: number; r: number; k: number; fx: number; fy: number; bw: number};
const BOX: Record<Lay, Box> = {
  corner: {x: 44, y: 1360, w: 320, h: 400, r: 30, k: 0.52, fx: 540, fy: 1250, bw: 6},
  split: {x: 0, y: 960, w: 1080, h: 960, r: 0, k: 1.12, fx: 540, fy: 1290, bw: 0},
  center: {x: 150, y: 400, w: 780, h: 1000, r: 44, k: 1.0, fx: 540, fy: 1235, bw: 8},
  full: {x: 0, y: 0, w: 1080, h: 1920, r: 0, k: 1.42, fx: 540, fy: 1245, bw: 0},
};
const lerpBox = (a: Box, b: Box, p: number): Box => {
  const o = {} as Box;
  (Object.keys(a) as (keyof Box)[]).forEach((k) => (o[k] = mix(a[k], b[k], p)));
  return o;
};

export type DynScene = {lay: Lay; S: React.FC<{a: number; b: number; layer: 'bg' | 'fg'}>};

const useLayout = (cues: Cue[], scenes: DynScene[]) => {
  const t = useT();
  let i = 0;
  while (i + 1 < cues.length && t >= cues[i + 1].t) i++;
  const cur = BOX[scenes[i].lay];
  const prev = BOX[scenes[Math.max(0, i - 1)].lay];
  const p = i === 0 ? prog(t, 0, 0.5, E.back) : prog(t, cues[i].t, cues[i].t + 0.55, E.inOut);
  const box = i === 0 ? cur : lerpBox(prev, cur, p);
  return {i, box, lay: scenes[i].lay, p};
};

/* ------------------------------------------------------------------ clone */
const CloneBox: React.FC<{src: string; box: Box; W: W3[]; label: boolean; intro: number}> = ({src, box, W, label, intro}) => {
  const t = useT();
  const f = useCurrentFrame();
  const talk = W.some(([a, b]) => t >= a - 0.05 && t <= b + 0.12);
  const {x, y, w, h, r, k, fx, fy, bw} = box;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${mix(0.6, 1, intro)})`, transformOrigin: '50% 100%'}}>
      {bw > 0.5 && <div style={{position: 'absolute', inset: -10, borderRadius: r + 8, background: C.blue, opacity: talk ? 0.3 + 0.12 * Math.sin(f * 0.6) : 0.1, filter: 'blur(10px)'}} />}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', border: bw > 0.5 ? `${bw}px solid ${C.blue}` : 'none', background: '#ddd', boxShadow: bw > 0.5 ? '0 18px 40px rgba(0,0,0,.45)' : 'none'}}>
        <OffthreadVideo src={staticFile(src)} muted style={{position: 'absolute', width: 1080 * k, height: 1920 * k, left: w / 2 - fx * k, top: h / 2 - fy * k, maxWidth: 'none'}} />
      </div>
      {label && (
        <div style={{position: 'absolute', left: 18, top: -30, padding: '8px 18px', borderRadius: 14, background: C.ink, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 1}}>COACH RIKY</div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ sottotitoli (posizione secondo il layout) */
const chunk = (W: W3[], end: number) => {
  const out: {t0: number; t1: number; w: W3[]}[] = [];
  let cur: W3[] = [];
  W.forEach((w, i) => {
    cur.push(w);
    const nx = W[i + 1];
    if (/[.?!…]$/.test(w[2]) || (/,$/.test(w[2]) && cur.length >= 3) || cur.length >= 4 || !nx || nx[0] - w[1] > 0.35) {
      out.push({t0: cur[0][0] - 0.08, t1: 0, w: cur});
      cur = [];
    }
  });
  out.forEach((c, i) => (c.t1 = out[i + 1] ? out[i + 1].t0 - 0.02 : end - 0.1));
  return out;
};
const Subs: React.FC<{W: W3[]; end: number; lay: Lay; keys: RegExp; hideAfter: number}> = ({W, end, lay, keys, hideAfter}) => {
  const t = useT();
  const CH = React.useMemo(() => chunk(W, end), [W, end]);
  if (t >= hideAfter) return null;
  const c = CH.find((x) => t >= x.t0 && t < x.t1);
  if (!c) return null;
  const p = prog(t, c.t0, c.t0 + 0.18, E.back);
  const pos: React.CSSProperties =
    lay === 'corner'
      ? {left: BOX.corner.x + BOX.corner.w + 34, right: 100, top: BOX.corner.y + 110, textAlign: 'left', transformOrigin: 'left center'}
      : lay === 'split'
        ? {left: 60, right: 60, top: 1660, textAlign: 'center'}
        : lay === 'center'
          ? {left: 60, right: 60, top: 1480, textAlign: 'center'}
          : {left: 60, right: 60, top: 1500, textAlign: 'center'};
  return (
    <div style={{position: 'absolute', ...pos, transform: `scale(${mix(0.85, 1, p)})`, opacity: Math.min(1, p * 2)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: lay === 'corner' ? 54 : 62, lineHeight: 1.12, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,.55), 0 0 16px rgba(0,0,0,.45)', letterSpacing: -0.5}}>
        {c.w.map(([a, , w], i) => {
          const on = t >= a - 0.03;
          const key = keys.test(w);
          return (
            <span key={i} style={{display: 'inline-block', margin: lay === 'corner' ? '0 14px 0 0' : '0 7px', opacity: on ? 1 : 0.35, background: on && key ? C.blue : 'transparent', borderRadius: 10, padding: key ? '0 8px' : 0}}>
              {w.replace(/[,.]$/, '')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const TT: Tr['type'][] = ['wipeR', 'iris', 'wipeL', 'stripes', 'wipeU', 'iris', 'wipeR', 'wipeL', 'stripes'];
const TCOL = [C.blue, C.ink, C.red, C.ink, C.blue, C.ink, C.blue, C.ink, C.blue];

export const DynShell: React.FC<{data: Data; cues: Cue[]; scenes: DynScene[]; src: string; audio: string; W: W3[]; keys: RegExp; subsUntil?: number}> = ({data, cues, scenes, src, audio, W, keys, subsUntil}) => {
  const END = data.dur;
  const t = useT();
  const {box, lay} = useLayout(cues, scenes);
  const trans: Tr[] = cues.slice(1).map((c, i) => ({t: c.t, type: TT[i % TT.length], color: TCOL[i % TCOL.length]}));
  const intro = prog(t, 0.05, 0.55, E.back);
  const shade = lay === 'corner' ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#F6F0E6', fontFamily: FONT}}>
      <style>{`
        @font-face{font-family:'Inter';font-weight:900;src:url(${staticFile('fonts/Inter-Black.otf')});}
        @font-face{font-family:'Inter';font-weight:800;src:url(${staticFile('fonts/Inter-ExtraBold.otf')});}
        @font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter-Bold.otf')});}
      `}</style>
      {/* scene: sfondo */}
      {cues.map((c, i) => {
        const {S, lay: l} = scenes[i];
        const b = cues[i + 1]?.t ?? END + 1;
        return (
          <Show key={i} from={c.t} to={b} punch={i === 0 ? 0 : 0.04}>
            {l === 'split' ? (
              <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 960, overflow: 'hidden'}}>
                <S a={c.t} b={b} layer="bg" />
              </div>
            ) : (
              <S a={c.t} b={b} layer="bg" />
            )}
          </Show>
        );
      })}
      {lay === 'center' && <AbsoluteFill style={{background: 'rgba(17,17,17,.35)'}} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1290, bottom: 0, opacity: shade, background: 'linear-gradient(180deg, rgba(17,17,17,0) 0%, rgba(17,17,17,.6) 30%, rgba(17,17,17,.75) 100%)'}} />
      <CloneBox src={src} box={box} W={W} label={lay === 'corner' || lay === 'center'} intro={intro} />
      {lay === 'split' && <div style={{position: 'absolute', left: 0, right: 0, top: 954, height: 12, background: C.blue, borderTop: `3px solid ${C.ink}`, borderBottom: `3px solid ${C.ink}`}} />}
      {lay !== 'corner' && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45))'}} />}
      {/* scene: elementi sopra il clone */}
      {cues.map((c, i) => {
        const {S} = scenes[i];
        const b = cues[i + 1]?.t ?? END + 1;
        return (
          <Show key={i} from={c.t} to={b} punch={0}>
            <S a={c.t} b={b} layer="fg" />
          </Show>
        );
      })}
      <Subs W={W} end={END} lay={lay} keys={keys} hideAfter={subsUntil ?? END + 1} />
      <Transitions list={trans} />
      <Grain />
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
