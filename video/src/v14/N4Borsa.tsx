/** Reel D — "La borsa vicino alla porta": l'allenamento si decide la sera prima. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, OUT, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, Handle} from '../v13/kit';
import {Paper} from '../v13/common';
import {DynShell, DynScene} from '../v13/CloneDyn';
import {wordsOf, finder, Data, Cue} from '../v13/CloneReels';
import {Person} from './Person';
import {gp, useTimeline} from './gs';
import {Bubble, Check, Fx, HomeBg, Prop, PropName, Slam, Svg} from './kit14';
import dat from '../clone/n4_borsa.json';
import cues from '../clone/n4_borsa_cues.json';

const D = dat as unknown as Data;
const W = wordsOf(D);
const f = finder(W);
const KEYS = /^(mattina|perso|sera|corsa|borsa|dopo|siedi|problema|decisione|stanca|prima|porta|orario|agenda|corta|convincerti|mandalo|vado)/i;

const Todo: React.FC<{i: number; at: number; prop: PropName; a: string; b: string}> = ({i, at, prop, a, b}) => {
  const t = useT();
  const p = gp(t, at - 0.12, 0.6, 'back.out(1.5)');
  const c = gp(t, at + 0.45, 0.35, 'power2.out');
  const top = 300 + i * 300;
  return (
    <>
      <div style={{position: 'absolute', left: 60, top, width: 950, height: 250, transform: `translateX(${(1 - p) * 1100}px)`, ...cardStyle('#fff', 12)}}>
        <div style={{position: 'absolute', left: 270, top: 58, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.02, color: C.ink, letterSpacing: -1}}>{a}<br /><span style={{color: C.blue}}>{b}</span></div>
        <div style={{position: 'absolute', right: 34, top: 66}}><Check on={c} size={108} /></div>
        <Prop name={prop} x={135} y={120} size={250} />
      </div>
      <Fx name="lines" t0={at + 0.5} x={920} y={top + 120} size={330} />
    </>
  );
};

const SC: DynScene[] = [
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    const no = f('perso');
    const m = useTimeline({s: 1}, (tl, o) => { tl.to(o, {s: 0, duration: 1.6, ease: 'power2.in'}, 0.2); }, t - a);
    if (layer === 'fg') return null;
    const dash = gp(t, no, 0.6, 'elastic.out(1,0.5)');
    return (
      <AbsoluteFill>
        <Svg>
          <HomeBg floor={1190} door={850} win={[90, 620]} dawn hook={[540, 600]} />
          <g transform="translate(540,790)" opacity={0.85 + 0.15 * Math.sin(t * 6)}>
            <path d="M -110 -20 Q -60 -130 0 -140 Q 60 -130 110 -20 M -150 -20 H 150 Q 170 -20 170 20 V 110 Q 170 140 140 140 H -140 Q -170 140 -170 110 V 20 Q -170 -20 -150 -20 Z" fill="none" stroke={C.red} strokeWidth={14} strokeDasharray="28 18" transform="scale(0.72)" />
          </g>
        </Svg>
        <div style={{position: 'absolute', left: 540, top: 805, transform: `translate(-50%,-50%) scale(${dash})`, fontFamily: FONT, fontWeight: 900, fontSize: 120, color: C.red}}>?</div>
        <Prop name="clock" x={200} y={260} size={340} rot={Math.sin(t * 60) * 9 * m.s} still />
        <Tag t0={-1} at={[205, 465]} text="7:00" bg={C.ink} fg="#fff" size={58} />
        <Slam t0={-1} x={690} y={190} size={58} strike={no}>ALLENAMENTO<br />DELLE 19</Slam>
        <Slam t0={no + 0.1} x={690} y={370} size={70} bg={C.red} rot={4}>GIÀ PERSO</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    const m = useTimeline({x: -250, r: 0}, (tl, o) => { tl.to(o, {x: 430, duration: 1.1, ease: 'power2.out'}, 0).to(o, {r: -8, duration: 0.3}, 0.9).to(o, {r: 6, x: 1300, duration: 0.8, ease: 'power3.in'}, f('dopo', a) + 0.05 - a); }, t - a);
    const run = t < a + 1.1 || t > f('dopo', a) + 0.05 ? Math.sin(t * 22) : 0;
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} door={900} win={[70, 170]} dawn /><g transform={`translate(${m.x},${905 - Math.abs(run) * 26}) rotate(${m.r + run * 3})`}><Person kind="girl" x={0} y={0} s={0.86} t={t} talk={t > f('pensi', a) && t < f('dopo', a)} brow={-0.6} mouth="open" look={t > f('borsa', a) ? -1 : 0.8} handL={[-150, -380 + run * 50]} handR={[150, -380 - run * 50]} /></g></Svg>
        <Prop name="bag" x={150} y={790} size={330} rot={t > f('borsa', a) ? Math.sin(t * 14) * 4 : 0} />
        <Fx name="puff" t0={a + 0.75} x={420} y={770} size={440} />
        <Fx name="puff" t0={f('dopo', a) + 0.3} x={600} y={770} size={440} />
        <Bubble t0={f('borsa', a)} x={650} y={215} w={720} size={62} tail={0.2}>«LA PRENDO DOPO»</Bubble>
      </AbsoluteFill>
    );
  }},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    const sat = f('siedi', a);
    const m = useTimeline({sit: 0, sq: 0}, (tl, o) => { tl.to(o, {sit: 1, duration: 0.5, ease: 'bounce.out'}, sat - 0.1 - a).to(o, {sq: 1, duration: 0.12, yoyo: true, repeat: 1}, sat + 0.1 - a); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg>
          <HomeBg floor={1190} win={[720, 270]} night plant={90} />
          <g transform={`translate(540,1200) scale(1,${1 - 0.04 * m.sq})`}>
            <rect x={-350} y={-400} width={700} height={330} rx={60} fill="#3F7F86" stroke={C.ink} strokeWidth={6} />
            <rect x={-390} y={-280} width={130} height={270} rx={50} fill="#4B939B" stroke={C.ink} strokeWidth={6} /><rect x={260} y={-280} width={130} height={270} rx={50} fill="#4B939B" stroke={C.ink} strokeWidth={6} />
            <rect x={-275} y={-190} width={550} height={130} rx={30} fill="#4B939B" stroke={C.ink} strokeWidth={6} />
          </g>
          <Person kind="girl" x={540} y={1240} s={0.98} t={t} sit={m.sit} mouth={t > sat ? 'flat' : 'sad'} brow={-0.8} lookY={0.6} tilt={8 * m.sit} handL={[-150, -250 + 60 * m.sit]} handR={[150, -250 + 60 * m.sit]} />
        </Svg>
        <Fx name="puff" t0={sat + 0.15} x={540} y={960} size={760} />
        <Slam t0={a + 0.05} x={330} y={190} size={84} bg={C.ink}>18:45</Slam>
        <Slam t0={sat} x={350} y={350} size={70} bg={C.red} rot={3}>E TI SIEDI…</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'center', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'bg') return <Paper>{null}</Paper>;
    const d = f('decisione', a);
    const lv = 1 - 0.88 * gp(t, d, 1.8, 'power1.inOut');
    return t < d - 0.1 ? (
      <Slam t0={a + 0.05} y={250} size={84}>NON È <span style={{color: C.blue}}>LA SERA</span></Slam>
    ) : (
      <>
        <Slam t0={d - 0.1} x={400} y={160} size={56} bg={C.ink}>DECIDI QUANDO SEI</Slam>
        <Slam t0={f('stanca', a) - 0.15} x={330} y={300} size={80} bg={C.red}>PIÙ STANCA</Slam>
        <svg width={330} height={170} viewBox="0 0 330 170" style={{position: 'absolute', left: 690, top: 215}}>
          <rect x={6} y={10} width={280} height={140} rx={26} fill="#fff" stroke={C.ink} strokeWidth={10} /><rect x={290} y={54} width={26} height={52} rx={8} fill={C.ink} />
          <rect x={24} y={28} width={244 * lv} height={104} rx={14} fill={lv < 0.35 ? C.red : C.blue} />
        </svg>
      </>
    );
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Fx name="lines" t0={a + 0.3} x={540} y={270} size={1000} />
      <Slam t0={a + 0.05} y={270} size={84} bg={C.blue}>SI DECIDE<br />LA SERA PRIMA</Slam>
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => layer === 'fg' ? null : (
    <Paper>
      <Slam t0={a + 0.05} y={160} size={84} bg={C.ink}>STASERA, 3 COSE</Slam>
      <Todo i={0} at={f('borsa', a)} prop="bag" a="BORSA" b="ALLA PORTA" />
      <Todo i={1} at={f('orario', a)} prop="diary" a="ORARIO" b="IN AGENDA" />
      <Todo i={2} at={f('versione', a)} prop="clock" a="VERSIONE" b="CORTA PRONTA" />
    </Paper>
  )},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    const g = f('prendere', a);
    const m = useTimeline({x: 200, up: 0, hop: 0}, (tl, o) => { tl.to(o, {x: 470, duration: 0.8, ease: 'power2.inOut'}, f('devi solo', a) - 0.5 - a).to(o, {up: 1, duration: 0.45, ease: 'back.out(2)'}, g - a).to(o, {hop: 1, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 3}, g + 0.4 - a); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} door={870} win={[60, 170]} night /></Svg>
        <Fx name="confetti" t0={g + 0.35} x={540} y={450} size={1080} />
        <Svg h={960}><g transform={`translate(0,${-26 * m.hop})`}><Person kind="girl" x={m.x} y={905} s={0.86} t={t} brow={0.4} look={0.9} lookY={0.3 * (1 - m.up)} handR={[150 + 20 * m.up, -270 - 200 * m.up]} /></g></Svg>
        <Prop name="bag" x={680 - 46 * m.up} y={790 - 200 * m.up - 26 * m.hop} size={330} rot={-6 * m.up} />
        <Slam t0={f('sette', a) - 0.1} x={190} y={90} size={64} bg={C.ink}>19:00</Slam>
        <Slam t0={f('convincerti', a) - 0.1} x={680} y={90} size={56} strike={f('devi solo', a) - 0.1}>CONVINCERTI</Slam>
        <Slam t0={g} x={560} y={225} size={66} bg={C.blue} rot={2}>PRENDI LA BORSA</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'center', S: ({a, layer}) => {
    const t = useT();
    const m = useTimeline({x: 0, y: 0, r: 0}, (tl, o) => { tl.to(o, {x: 40, y: -34, r: 8, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 5}, 0.6); }, t - a);
    if (layer === 'bg') return <Paper>{null}</Paper>;
    return (
      <>
        <Slam t0={a + 0.05} x={450} y={125} size={96} bg={C.blue}>MANDALO</Slam>
        <svg width={150} height={150} viewBox="0 0 64 64" style={{position: 'absolute', left: 800 + m.x, top: 80 + m.y, transform: `rotate(${m.r}deg) scale(${gp(t, a + 0.15, 0.6)})`}}><path d="M 6 30 L 58 8 L 44 56 L 30 38 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /><path d="M 30 38 L 58 8" stroke={C.ink} strokeWidth={4} /></svg>
        <Bubble t0={f('stasera', a) - 0.1} x={540} y={352} w={720} size={64} tail={0.5}>«STASERA VADO»</Bubble>
        <Tag t0={f('chi', a)} at={[540, 1450]} text="A CHI LO DICE SEMPRE" size={52} rot={2} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, borderTop: `${OUT - 6}px`}}><Handle t0={f('sempre', a)} top={1560} /></div>
      </>
    );
  }},
];
const Q = cues as Cue[];
export const N4Borsa: React.FC = () => <DynShell data={D} cues={Q} scenes={SC} src="clone/n4_borsa.mp4" audio="clone/n4_borsa_mix.wav" W={W} keys={KEYS} subsUntil={Q[Q.length - 1].t} />;
export const N4_DUR = Math.ceil((D.dur + 0.3) * 30);
