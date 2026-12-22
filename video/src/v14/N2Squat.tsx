/** Reel B — "Le ginocchia si cercano": squat visto di fronte. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, StepCard, Handle} from '../v13/kit';
import {Paper} from '../v13/common';
import {Wall} from '../v13/Broll';
import {FootTop} from '../v13/Foot';
import {DynShell, DynScene} from '../v13/CloneDyn';
import {wordsOf, finder, Data, Cue} from '../v13/CloneReels';
import {gp, useTimeline} from './gs';
import {Fx, Prop, Slam, Squatter, Svg, joints, repV} from './kit14';
import dat from '../clone/n2_squat.json';
import cues from '../clone/n2_squat_cues.json';

const D = dat as unknown as Data;
const W = wordsOf(D);
const f = finder(W);
const KEYS = /^(squat|ginocchia|ultima|stanche|scappano|sbagliato|caricare|causa|piedi|tallone|alluce|mignolo|direzione|punte|carico|controlli|filmati|fronte|l'ultima|dolore|fermati|salvalo|gambe)/i;

/** ragazza di fronte con le guide sulle ginocchia: rosse se cedono, viola se seguono le punte */
const Front: React.FC<{x: number; y: number; s: number; sq: number; v: number; t: number; good?: boolean; sweat?: number; guides?: boolean}> = ({x, y, s, sq, v, t, good, sweat = 0, guides = true}) => (
  <g>
    <Squatter kind="girl" x={x} y={y} s={s} t={t} sq={sq} valgus={v} mouth={good ? 'smile' : v > 0.3 ? 'sad' : 'flat'} brow={v > 0.3 ? -0.8 : 0} sweat={sweat} />
    {guides && (
      <g transform={`translate(${x},${y}) scale(${s})`}>
        {([-1, 1] as const).map((d) => {
          const {knee, foot} = joints(d, sq, v);
          const col = good ? C.blue : C.red;
          const op = good ? Math.min(1, sq * 2) : Math.min(1, v * sq * 2.4);
          return (
            <g key={d} opacity={op}>
              <line x1={knee[0]} y1={knee[1]} x2={foot[0]} y2={foot[1]} stroke={col} strokeWidth={11} strokeDasharray="20 12" />
              <circle cx={knee[0]} cy={knee[1]} r={25} fill={col} stroke={C.ink} strokeWidth={6} />
              {good
                ? <path d={`M ${foot[0]} 14 l ${d * 44} 40 m 0 0 l ${d * -6} -26 m ${d * 6} 26 l ${d * -28} -2`} stroke={C.blue} strokeWidth={13} fill="none" strokeLinecap="round" />
                : <path d={`M ${d * 190} ${knee[1]} H ${d * 95} m ${d * 30} -26 l ${d * -30} 26 l ${d * 30} 26`} stroke={C.red} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </g>
    )}
  </g>
);

const SC: DynScene[] = [
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const r = repV(t + 1.1, a, 1.95, 1);
    return (
      <AbsoluteFill>
        <Svg><rect y={1700} width={1080} height={220} fill="#3A3D42" /><Wall floor={1190} /><Front x={540} y={1235} s={1.22} t={t} {...r} /></Svg>
        <Slam t0={-1} y={150} size={74} bg={C.ink}>RISALI DALLO SQUAT…</Slam>
        <Slam t0={f('ginocchia')} y={290} size={66} bg={C.red} rot={2}>LE GINOCCHIA SI CERCANO?</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'split', S: ({a, b, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const per = (b - a) / 3;
    const n = Math.min(2, Math.floor((t - a) / per));
    const r = repV(t, a, per, [0.45, 0.75, 1][n]);
    const k = gp(t, a + n * per, 0.5, 'elastic.out(1.2,0.45)');
    return (
      <AbsoluteFill>
        <Svg h={960}><Wall floor={860} window={false} /><Front x={360} y={915} s={1.0} t={t} {...r} sweat={1} /></Svg>
        <Slam t0={a + 0.1} x={330} y={90} size={62} bg={C.ink}>ULTIMA SERIE</Slam>
        <div style={{position: 'absolute', left: 700, top: 250, width: 290, transform: `scale(${0.7 + 0.3 * k})`, ...cardStyle(n === 2 ? C.red : '#fff', 12), textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: n === 2 ? '#fff' : C.ink, paddingBottom: 18}}>
          <div style={{fontSize: 220, lineHeight: 1, letterSpacing: -10}}>{8 + n}</div>
          <div style={{fontSize: 38}}>RIPETIZIONI</div>
        </div>
        <Slam t0={f('scappano', a)} x={810} y={730} size={48} bg={C.red}>SCAPPANO<br />SEMPRE DI PIÙ</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'center', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'bg') return <Paper>{null}</Paper>;
    const ca = f('causa', a);
    const m = useTimeline({y: -500}, (tl, o) => { tl.to(o, {y: 0, duration: 0.8, ease: 'bounce.out'}, f('caricare', a) - 0.35 - a); }, t - a);
    if (t < ca) return (
      <>
        <Slam t0={a + 0.1} y={150} size={70} bg={C.red}>MOVIMENTO SBAGLIATO</Slam>
        <Prop name="dumbbell" x={300} y={315 + m.y} size={250} />
        <Slam t0={f('caricare', a)} x={630} y={310} size={74}>+ CARICO?</Slam>
      </>
    );
    return <Slam t0={ca} y={250} size={66} bg={C.ink}>LA CAUSA CAMBIA<br /><span style={{color: C.blueL}}>DA PERSONA A PERSONA</span></Slam>;
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Fx name="lines" t0={a + 0.3} x={540} y={270} size={1000} />
      <Slam t0={a + 0.1} y={270} size={84} bg={C.blue}>GUARDA PRIMA<br />I PIEDI</Slam>
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const tri = gp(t, f('tallone', a), 1.2, 'power2.inOut');
    return (
      <Paper>
        <StepCard n={1} title="Piede appoggiato" sub="tre punti a terra" t0={a + 0.05} top={90} />
        <Svg><g transform={`translate(0,${(1 - gp(t, a + 0.1, 0.7)) * 300})`}><FootTop x={540} y={770} s={0.98} tripod={tri} sole /></g></Svg>
        <Slam t0={f('tallone', a)} x={860} y={1140} size={50} bg={C.blue}>TALLONE</Slam>
        <Slam t0={f('alluce', a)} x={190} y={560} size={50} bg={C.blue}>ALLUCE</Slam>
        <Slam t0={f('mignolo', a)} x={890} y={640} size={50} bg={C.blue} rot={3}>MIGNOLO</Slam>
      </Paper>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const r = repV(t, a + 0.25, 2.1, 0);
    return (
      <AbsoluteFill>
        <Svg h={960}><Wall floor={840} window={false} /><Front x={540} y={880} s={0.86} t={t} {...r} good /></Svg>
        <StepCard n={2} title="Ginocchia in linea" sub="nella direzione delle punte" t0={a + 0.05} top={36} />
        <Tag t0={f('direzione', a)} at={[200, 420]} text="STESSA" bg={C.blue} fg="#fff" size={48} />
        <Tag t0={f('direzione', a) + 0.15} at={[890, 420]} text="DIREZIONE" bg={C.blue} fg="#fff" size={48} rot={2} />
      </AbsoluteFill>
    );
  }},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const r = repV(t, a + 0.2, 1.45, 0);
    const y = 1235 - (372 - r.sq * 103) * 1.05;
    return (
      <AbsoluteFill>
        <Svg><rect y={1700} width={1080} height={220} fill="#3A3D42" /><Wall floor={1190} window={false} /><Front x={540} y={1235} s={1.05} t={t} {...r} good /></Svg>
        <Prop name="dumbbell" x={540} y={y} size={210} still />
        <StepCard n={3} title="Un carico che controlli" sub="fino all'ultima ripetizione" t0={a + 0.05} top={90} />
        {[8, 9, 10].map((n, i) => {
          const p = gp(t, f('controlli', a) + i * 0.38, 0.5, 'elastic.out(1,0.5)');
          return p > 0 && <div key={n} style={{position: 'absolute', left: 820, top: 400 + i * 190, width: 200, whiteSpace: 'nowrap', transform: `scale(${p})`, ...cardStyle(C.blue, 8), textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff', padding: '16px 0'}}>{n} ✓</div>;
        })}
      </AbsoluteFill>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const r = repV(t, a + 0.1, 1.5, 0);
    const last = f('guarda', a);
    return (
      <Paper>
        <div style={{position: 'absolute', left: 90, top: 110, width: 430, height: 790, borderRadius: 50, background: C.ink, padding: 15, transform: `scale(${gp(t, a + 0.05, 0.5)}) rotate(-2deg)`, boxShadow: `12px 12px 0 ${C.blue}`}}>
          <div style={{width: '100%', height: '100%', borderRadius: 36, overflow: 'hidden', position: 'relative'}}>
            <svg width={400} height={760} viewBox="0 0 400 760"><rect width={400} height={760} fill="#F6EEDF" /><rect y={640} width={400} height={120} fill="#8F949B" /><Front x={200} y={690} s={0.74} t={t} {...r} good /></svg>
            <div style={{position: 'absolute', left: 20, top: 20, background: C.red, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 30, borderRadius: 10, padding: '4px 14px', opacity: Math.floor(t * 2) % 2 ? 0.55 : 1}}>● REC</div>
          </div>
        </div>
        <Slam t0={a + 0.15} x={790} y={170} size={58} bg={C.ink}>FILMATI<br />DI FRONTE</Slam>
        <div style={{position: 'absolute', left: 600, top: 330, width: 400, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14}}>
          {Array.from({length: 9}).map((_, i) => {
            const on = i === 8 ? gp(t, last, 0.6, 'elastic.out(1,0.45)') : 0;
            return <div key={i} style={{height: 100, ...cardStyle(on > 0 ? C.blue : '#fff', 5), opacity: t > last && i < 8 ? 0.35 : 1, transform: `scale(${gp(t, a + 0.3 + i * 0.05, 0.4) * (1 + 0.25 * on)})`, fontFamily: FONT, fontWeight: 900, fontSize: 46, textAlign: 'center', lineHeight: '88px', color: on > 0 ? '#fff' : C.ink}}>{i + 2}</div>;
          })}
        </div>
        <Slam t0={last} x={790} y={800} size={52} bg={C.blue}>SOLO L'ULTIMA</Slam>
      </Paper>
    );
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Slam t0={f('dolore', a) - 0.15} y={220} size={76} bg={C.red}>DOLORE? FERMATI</Slam>
      <Tag t0={f('fallo', a)} at={[540, 370]} text="E FALLO VEDERE" size={58} rot={2} />
    </>
  )},
  {lay: 'center', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'bg') return <Paper>{null}</Paper>;
    const fill = gp(t, a + 0.35, 0.4, 'power2.out');
    return (
      <>
        <Fx name="confetti" t0={a + 0.45} x={540} y={250} size={1080} />
        <Slam t0={a} x={600} y={175} size={120} bg={C.blue}>SALVALO</Slam>
        <svg width={150} height={190} viewBox="0 0 150 190" style={{position: 'absolute', left: 90, top: 85, transform: `scale(${gp(t, a + 0.1, 0.7, 'elastic.out(1,0.45)')})`}}>
          <clipPath id="bmk"><rect x={0} y={190 - 190 * fill} width={150} height={190} /></clipPath>
          <path d="M 20 12 H 130 V 176 L 75 128 L 20 176 Z" fill="#fff" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
          <path d="M 20 12 H 130 V 176 L 75 128 L 20 176 Z" fill={C.blue} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" clipPath="url(#bmk)" />
        </svg>
        <Tag t0={f('giorno', a)} at={[540, 330]} text="PER IL GIORNO GAMBE" size={54} rot={2} />
        <Handle t0={a + 0.5} top={1500} />
      </>
    );
  }},
];
const Q = cues as Cue[];
export const N2Squat: React.FC = () => <DynShell data={D} cues={Q} scenes={SC} src="clone/n2_squat.mp4" audio="clone/n2_squat_mix.wav" W={W} keys={KEYS} subsUntil={Q[Q.length - 1].t} />;
export const N2_DUR = Math.ceil((D.dur + 0.3) * 30);
