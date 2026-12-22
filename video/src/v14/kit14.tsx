/** Mattoni comuni dei reel "storytelling" (gennaio 2027): oggetti resi in Blender, effetti in C++, movimenti con le curve di GSAP. */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, OUT, useT} from '../brand';
import {cardStyle} from '../ui';
import {Person, PersonProps} from './Person';
import {gp} from './gs';

export type PropName = 'bag' | 'pot' | 'clock' | 'dumbbell' | 'thermo' | 'diary';
/** oggetto 3D (tools/blender/props.py): ciclo di 24 fotogrammi, x/y = centro */
export const Prop: React.FC<{name: PropName; x: number; y: number; size?: number; rot?: number; scale?: number; op?: number; still?: boolean}> = ({name, x, y, size = 300, rot = 0, scale = 1, op = 1, still}) => {
  const f = useCurrentFrame();
  const n = still ? 0 : Math.floor(f * 0.4) % 24;
  return <Img src={staticFile(`props/${name}/${String(n).padStart(2, '0')}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `rotate(${rot}deg) scale(${scale})`, opacity: op}} />;
};
const FXN = {steam: 45, confetti: 40, lines: 14, puff: 18} as const;
/** effetto particellare (tools/cpp/fx.cpp) */
export const Fx: React.FC<{name: keyof typeof FXN; t0: number; x: number; y: number; size?: number}> = ({name, t0, x, y, size = 540}) => {
  const t = useT();
  const k = Math.floor((t - t0) * 30 + 0.01);
  if (k < 0 || (name !== 'steam' && k >= FXN[name])) return null;
  return <Img src={staticFile(`fx/${name}/${String(k % FXN[name]).padStart(2, '0')}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size}} />;
};

export const Svg: React.FC<{h?: number; children: React.ReactNode}> = ({h = 1920, children}) => (
  <svg width={1080} height={h} viewBox={`0 0 1080 ${h}`} style={{position: 'absolute', left: 0, top: 0}}>
    {children}
  </svg>
);

/** casa: parete crema, zoccolo in legno, pavimento grigio; finestra, porta e appendino a richiesta */
export const HomeBg: React.FC<{floor: number; win?: [number, number]; night?: boolean; dawn?: boolean; door?: number; hook?: [number, number]; plant?: number}> = ({floor, win, night, dawn, door, hook, plant}) => (
  <g>
    <rect width={1080} height={floor} fill="#F6EEDF" />
    <rect y={floor - 26} width={1080} height={26} fill="#B98A5E" stroke={C.ink} strokeWidth={4} />
    <rect y={floor} width={1080} height={1920} fill="#A9ADB3" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={0} x2={1080} y1={floor + 70 + i * 120} y2={floor + 70 + i * 120} stroke="#8E9299" strokeWidth={4} />)}
    {win && (
      <g transform={`translate(${win[0]},${win[1]})`}>
        <rect width={250} height={280} fill={night ? '#26305E' : dawn ? '#F7C99B' : '#BFE0F2'} stroke="#8A5A33" strokeWidth={16} />
        {night ? <path d="M 170 60 a 42 42 0 1 0 30 70 a 34 34 0 1 1 -30 -70" fill="#FFE9A8" /> : <circle cx={175} cy={80} r={32} fill="#FFD45E" />}
        {night && [[60, 60], [90, 150], [200, 200], [50, 210]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={4} fill="#fff" />)}
        {!night && <path d="M 8 272 V 215 Q 60 160 120 210 Q 180 170 242 220 V 272 Z" fill="#7FB07A" />}
        <path d="M 125 0 V 280 M 0 140 H 250" stroke="#8A5A33" strokeWidth={10} />
        <rect x={-20} y={280} width={290} height={20} fill="#B98A5E" stroke={C.ink} strokeWidth={4} />
      </g>
    )}
    {door !== undefined && (
      <g transform={`translate(${door},${floor})`}>
        <rect x={-150} y={-720} width={300} height={720} fill="#8A5A33" stroke={C.ink} strokeWidth={OUT} />
        <rect x={-124} y={-694} width={248} height={694} fill="#C99A6B" stroke={C.ink} strokeWidth={5} />
        <rect x={-90} y={-650} width={180} height={250} rx={8} fill="none" stroke="#8A5A33" strokeWidth={8} />
        <rect x={-90} y={-350} width={180} height={280} rx={8} fill="none" stroke="#8A5A33" strokeWidth={8} />
        <circle cx={-96} cy={-370} r={15} fill="#E8C15A" stroke={C.ink} strokeWidth={5} />
      </g>
    )}
    {hook && (
      <g transform={`translate(${hook[0]},${hook[1]})`}>
        <rect x={-110} y={-22} width={220} height={44} rx={10} fill="#B98A5E" stroke={C.ink} strokeWidth={5} />
        {[-60, 0, 60].map((x) => <path key={x} d={`M ${x} 10 v 26 q 0 16 18 12`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />)}
      </g>
    )}
    {plant !== undefined && (
      <g transform={`translate(${plant},${floor})`}>
        {[-40, -15, 15, 40].map((a) => <path key={a} d="M 0 -80 Q -34 -170 0 -260 Q 34 -170 0 -80" fill="#4F9A5F" stroke={C.ink} strokeWidth={5} transform={`rotate(${a} 0 -80)`} />)}
        <path d="M -52 -96 H 52 L 38 0 H -38 Z" fill="#D9825B" stroke={C.ink} strokeWidth={OUT} />
      </g>
    )}
  </g>
);

/** fumetto con la codina verso chi parla */
export const Bubble: React.FC<{t0: number; t1?: number; x: number; y: number; w?: number; size?: number; tail?: number; children: React.ReactNode; bg?: string}> = ({t0, t1 = 1e9, x, y, w = 460, size = 46, tail = 0.5, children, bg = '#fff'}) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const p = gp(t, t0, 0.7, 'elastic.out(1,0.55)');
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-100%) scale(${p})`, transformOrigin: `${tail * 100}% 100%`}}>
      <div style={{...cardStyle(bg, 8), borderRadius: 40, padding: '18px 26px 22px', fontFamily: FONT, fontWeight: 900, fontSize: size, color: bg === '#fff' ? C.ink : '#fff', textAlign: 'center', lineHeight: 1.05}}>{children}</div>
      <svg width={60} height={52} style={{position: 'absolute', left: tail * w - 30, bottom: -44}}>
        <path d="M 6 0 L 30 46 L 54 0" fill={bg} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <rect x={9} y={-6} width={42} height={9} fill={bg} />
      </svg>
    </div>
  );
};

/** cartello che piomba in scena (curva elastica) */
export const Slam: React.FC<{t0: number; x?: number; y: number; size?: number; bg?: string; rot?: number; children: React.ReactNode; strike?: number}> = ({t0, x = 540, y, size = 84, bg = '#fff', rot = -3, children, strike}) => {
  const t = useT();
  if (t < t0) return null;
  const p = gp(t, t0, 0.75, 'elastic.out(1,0.5)');
  const s = strike === undefined ? 0 : gp(t, strike, 0.3, 'power3.out');
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${rot}deg)`, whiteSpace: 'nowrap'}}>
      <div style={{...cardStyle(bg, 12), padding: '12px 36px 16px', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, letterSpacing: -1, textAlign: 'center', color: bg === '#fff' ? C.ink : '#fff'}}>{children}</div>
      {s > 0 && <div style={{position: 'absolute', left: '-4%', top: '46%', width: `${108 * s}%`, height: 16, background: C.red, border: `4px solid ${C.ink}`, borderRadius: 8, transform: 'rotate(-5deg)'}} />}
    </div>
  );
};

/** casella con spunta che entra in sequenza */
export const Check: React.FC<{on: number; size?: number}> = ({on, size = 74}) => (
  <svg width={size} height={size} viewBox="0 0 74 74">
    <rect x={5} y={5} width={64} height={64} rx={16} fill={on > 0.02 ? C.blue : '#fff'} stroke={C.ink} strokeWidth={6} />
    <path d="M 20 38 L 33 52 L 56 24" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - on} opacity={on > 0.02 ? 1 : 0} />
  </svg>
);

/** barra dei commenti */
export const CommentBar: React.FC<{t0: number; top: number; text: string}> = ({t0, top, text}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, transform: `scale(${gp(t, t0, 0.5)})`, ...cardStyle('#fff', 10), borderRadius: 999, padding: '20px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#777', display: 'flex', gap: 18, alignItems: 'center'}}>
      <svg width={48} height={48} viewBox="0 0 48 48"><path d="M 6 8 H 42 V 34 H 22 L 12 43 V 34 H 6 Z" fill={C.blue} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /></svg>
      {text}{Math.floor(t * 2) % 2 === 0 ? '|' : ''}
    </div>
  );
};

/** squat di fronte: 0..1 profondità e cedimento delle ginocchia, che arriva in risalita */
export const repV = (t: number, t0: number, per: number, amt = 0) => {
  if (t < t0) return {sq: 0, v: 0};
  const u = ((t - t0) % per) / per;
  return {sq: 0.5 - 0.5 * Math.cos(2 * Math.PI * u), v: amt * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.25) / 0.6))))};
};
/** Person che fa squat con le mani davanti al petto */
export const Squatter: React.FC<PersonProps> = ({sq = 0, ...p}) => {
  const d = sq * 103;
  return <Person sq={sq} handL={[-34, -372 + d]} handR={[34, -372 + d]} {...p} />;
};
/** ginocchio e piede (coordinate locali di Person), per frecce e linee */
export const joints = (side: 1 | -1, sq: number, v: number) => {
  const foot = 52 + 40 * sq;
  return {knee: [side * (foot * (1 + 0.6 * sq) * (1 - sq * v) + sq * v * 14), -158 + 30 * sq] as [number, number], foot: [side * foot, -10] as [number, number]};
};
/** manubrio 2D visto di lato, per le mani */
export const Db: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-40} y={-7} width={80} height={14} fill="#C9CED6" stroke={C.ink} strokeWidth={5} />
    {[-1, 1].map((d) => <rect key={d} x={d * 46 - 15} y={-26} width={30} height={52} rx={8} fill={C.blue} stroke={C.ink} strokeWidth={6} />)}
  </g>
);
