/** Reel A — "Sono le sette di sera": la storia di Marta (storia di fantasia). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, KeywordCTA, Handle} from '../v13/kit';
import {Paper} from '../v13/common';
import {DynShell, DynScene} from '../v13/CloneDyn';
import {wordsOf, finder, Data, Cue} from '../v13/CloneReels';
import {Person} from './Person';
import {gp, useTimeline} from './gs';
import {Bubble, Db, Fx, HomeBg, Prop, Slam, Squatter, Svg} from './kit14';
import dat from '../clone/n1_marta.json';
import cues from '../clone/n1_marta_cues.json';

const D = dat as unknown as Data;
const W = wordsOf(D);
const f = finder(W);
const KEYS = /^(sette|sera|stanca|marta|gennaio|febbraio|salta|copertina|lunedì|borsa|pentola|niente|corta|venti|tre|squat|spinta|tirata|segreto|piano|b|prima|riparto|nove)/i;

const Cal: React.FC<{t0: number; onAt: number}> = ({t0, onAt}) => {
  const t = useT();
  const on = gp(t, onAt, 0.6, 'elastic.out(1,0.45)');
  return (
    <div style={{position: 'absolute', left: 500, top: 210, width: 520, transform: `scale(${gp(t, t0, 0.5)}) rotate(2deg)`, ...cardStyle('#fff', 10), overflow: 'hidden', fontFamily: FONT, fontWeight: 900}}>
      <div style={{background: C.blue, color: '#fff', fontSize: 46, textAlign: 'center', padding: '10px 0'}}>GENNAIO</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, padding: 16, fontSize: 30, textAlign: 'center', color: C.ink}}>
        {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => <div key={'h' + i} style={{color: '#888', fontSize: 24}}>{d}</div>)}
        {Array.from({length: 35}).map((_, i) => {
          const n = i - 3;
          const hit = n === 4;
          return <div key={i} style={{height: 56, lineHeight: '56px', borderRadius: 14, background: hit && on > 0 ? C.blue : 'transparent', color: hit && on > 0 ? '#fff' : C.ink, transform: hit ? `scale(${1 + 0.35 * on})` : undefined}}>{n > 0 && n < 32 ? n : ''}</div>;
        })}
      </div>
    </div>
  );
};
/** le sere che saltano una dopo l'altra */
const Domino: React.FC<{a: number; top: number}> = ({a, top}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, display: 'flex', justifyContent: 'center', gap: 18, fontFamily: FONT, fontWeight: 900}}>
      {['LUN', 'MER', 'VEN', 'FEBBRAIO'].map((d, i) => {
        const on = gp(t, a + 0.25 + i * 0.1, 0.5);
        const x = gp(t, a + 0.95 + i * 0.32, 0.55, 'bounce.out');
        return (
          <div key={d} style={{...cardStyle(x > 0.4 ? C.red : '#fff', 8), color: x > 0.4 ? '#fff' : C.ink, padding: '14px 20px', fontSize: 40, whiteSpace: 'nowrap', transform: `scale(${on}) rotate(${x * (i % 2 ? 7 : -7)}deg) translateY(${x * 16}px)`}}>{x > 0.4 ? '✕ ' : ''}{d}</div>
        );
      })}
    </div>
  );
};
const Move: React.FC<{i: number; name: string; at: number; from: number}> = ({i, name, at, from}) => {
  const t = useT();
  const p = gp(t, from + i * 0.12, 0.6);
  const on = gp(t, at, 0.5, 'elastic.out(1,0.5)');
  const k = t > at ? 0.5 - 0.5 * Math.cos((t - at) * 3.6) : 0;
  const y = 575;
  if (t < from) return null;
  return (
    <div style={{position: 'absolute', left: 36 + i * 342, top: 560, width: 324, height: 620, transform: `translateY(${(1 - p) * 500}px) scale(${1 + 0.04 * on})`, ...cardStyle('#fff', 10), overflow: 'hidden'}}>
      <svg width={312} height={608} viewBox="0 0 312 608">
        <rect width={312} height={y - 40} fill={on > 0 ? '#EEE9FB' : '#F6EEDF'} />
        <rect y={y - 40} width={312} height={100} fill="#A9ADB3" />
        {i === 2 && <path d={`M 156 96 L ${156 - 58} ${y - (660 - 190 * k) * 0.56} M 156 96 L ${156 + 58} ${y - (660 - 190 * k) * 0.56}`} stroke={C.blue} strokeWidth={9} />}
        {i === 0 && <Squatter kind="mum" x={156} y={y} s={0.56} t={t} sq={k} />}
        {i === 1 && <Person kind="mum" x={156} y={y} s={0.56} t={t} handL={[-122, -480 - 165 * k]} handR={[122, -480 - 165 * k]} />}
        {i === 1 && <g transform={`translate(156,${y}) scale(0.56)`}>{[-1, 1].map((d) => <Db key={d} x={d * 122} y={-480 - 165 * k} />)}</g>}
        {i === 2 && <Person kind="mum" x={156} y={y} s={0.56} t={t} handL={[-104, -660 + 190 * k]} handR={[104, -660 + 190 * k]} />}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, background: on > 0 ? C.blue : C.ink, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 46, textAlign: 'center', padding: '10px 0 12px'}}>{on > 0 ? name : i + 1}</div>
    </div>
  );
};
const Plan: React.FC<{y: number; at: number; k: string; txt: string; col: string}> = ({y, at, k, txt, col}) => {
  const t = useT();
  const p = gp(t, at, 0.55);
  return (
    <div style={{position: 'absolute', left: 30, top: y, display: 'flex', alignItems: 'center', gap: 20, transform: `translateX(${(1 - p) * 500}px)`, opacity: Math.min(1, p)}}>
      <div style={{width: 104, height: 104, borderRadius: 52, background: col, border: `6px solid ${C.ink}`, color: '#fff', fontSize: 66, textAlign: 'center', lineHeight: '92px'}}>{k}</div>
      <div style={{fontSize: 42, lineHeight: 1.05, whiteSpace: 'pre-line'}}>{txt}</div>
    </div>
  );
};

const SC: DynScene[] = [
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    const m = useTimeline({shake: 0, bag: 0}, (tl, o) => {
      tl.to(o, {shake: 1, duration: 0.05}, 0).to(o, {shake: 0, duration: 1.3, ease: 'power2.in'}, 0.4).to(o, {bag: 1, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 3}, f('adesso') - 0.1);
    }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg><HomeBg floor={1190} door={850} win={[420, 250]} night /><Person kind="mum" x={400} y={1230} s={1.0} t={t} mouth={t > f('stanca') ? 'sad' : 'flat'} brow={-0.7} look={t > f('adesso') ? 1 : 0} lookY={0.5} tilt={t > f('stanca') ? -5 : 0} handL={[-112, -255]} handR={[112, -255]} /></Svg>
        <Prop name="bag" x={850} y={1110 - 40 * m.bag} size={400} rot={-6 * m.bag} />
        <Prop name="clock" x={210} y={300} size={340} rot={Math.sin(t * 60) * 9 * m.shake} still />
        <Tag t0={-1} at={[210, 505]} text="19:00" bg={C.ink} fg="#fff" size={58} />
        <Tag t0={f('stanca')} at={[800, 180]} text="SEI STANCA" bg="#fff" size={56} rot={3} />
        <Slam t0={f('adesso')} x={765} y={330} size={80} bg={C.blue}>E ADESSO?</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} plant={60} /><Person kind="mum" x={260} y={900} s={0.86} t={t} mouth={t > f('mollato') ? 'sad' : 'smile'} brow={t > f('mollato') ? -0.8 : 0} look={0.8} handR={t > f('lunedì') ? [175, -560] : undefined} /></Svg>
        <Cal t0={a + 0.1} onAt={f('lunedì', a)} />
        <Slam t0={f('trentotto')} x={300} y={95} size={54} bg={C.blue}>MARTA, 38 ANNI</Slam>
        <Slam t0={f('mollato')} x={610} y={800} size={41} bg={C.red}>L'ANNO SCORSO: STOP A FEBBRAIO</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Tag t0={a + 0.1} at={[540, 220]} text="SE SALTA STASERA…" bg={C.ink} fg="#fff" size={62} />
      <Domino a={a} top={330} />
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const no = f('copertina', a);
    const stop = f('smettere', a);
    const m = useTimeline({y: 0, r: 0}, (tl, o) => { tl.to(o, {y: 2200, r: 40, duration: 0.8, ease: 'back.in(1.4)'}, stop - 0.45 - a); }, t - a);
    const notes: [number, number, number][] = [[230, 330, -8], [560, 250, 5], [880, 330, 9], [200, 620, 6], [470, 560, -5], [215, 900, -4]];
    return (
      <Paper>
        <Svg><rect y={1190} width={1080} height={800} fill="#A9ADB3" /><Person kind="mum" x={760} y={1230} s={1.0} t={t} mouth={t > stop ? 'flat' : 'smug'} brow={t > stop ? 0.5 : 0} look={-1} lookY={t > stop ? -0.5 : 0} handL={t > no && t < stop ? [-200, -560] : undefined} /></Svg>
        <div style={{position: 'absolute', left: 90, top: 210, width: 400, height: 580, transform: `translateY(${m.y}px) rotate(${-4 + m.r}deg) scale(${gp(t, a + 0.05, 0.5)})`, ...cardStyle('#EEE9FB', 12), overflow: 'hidden', fontFamily: FONT, fontWeight: 900}}>
          <div style={{fontSize: 62, textAlign: 'center', color: C.blue, paddingTop: 12}}>COPERTINA</div>
          <svg width={388} height={470} viewBox="0 0 300 380"><circle cx={150} cy={60} r={42} fill="#A7ABB3" stroke={C.ink} strokeWidth={5} /><path d="M 66 130 Q 150 98 234 130 L 262 250 L 214 250 L 202 210 L 208 380 H 92 L 98 210 L 86 250 L 38 250 Z" fill="#A7ABB3" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /></svg>
          {t > no && <svg width={388} height={568} style={{position: 'absolute', left: 0, top: 0, transform: `scale(${gp(t, no, 0.5, 'elastic.out(1,0.5)')})`}}><path d="M 60 120 L 330 480 M 330 120 L 60 480" stroke={C.red} strokeWidth={34} strokeLinecap="round" /></svg>}
        </div>
        {notes.map(([x, y, r], i) => {
          const p = gp(t, f('dirsi', a) + 0.1 + i * 0.13, 0.5, 'back.out(2.2)');
          return p > 0 && <div key={i} style={{position: 'absolute', left: x - 140, top: y - 105, width: 280, height: 210, background: i % 2 ? '#FFE58A' : '#D9CBF8', border: `6px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.ink}`, transform: `scale(${p}) rotate(${r}deg)`, fontFamily: FONT, fontWeight: 900, fontSize: 52, lineHeight: 1.05, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>DA<br />LUNEDÌ</div>;
        })}
      </Paper>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    const pot = f('pentola', a);
    const q = f('cosa', a);
    const m = useTimeline({look: 0, tilt: 0, bag: 0, pot: 0}, (tl, o) => {
      tl.to(o, {look: -1, tilt: -6, duration: 0.3, ease: 'power3.out'}, 0.15).to(o, {bag: 1, duration: 0.18, yoyo: true, repeat: 1}, 0.4)
        .to(o, {look: 1, tilt: 6, duration: 0.35, ease: 'power3.inOut'}, pot - 0.35 - a).to(o, {pot: 1, duration: 0.18, yoyo: true, repeat: 1}, pot - a)
        .to(o, {look: 0, tilt: 0, duration: 0.4, ease: 'back.out(2)'}, q - 0.2 - a);
    }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}>
          <HomeBg floor={860} win={[770, 150]} night />
          <rect x={760} y={640} width={330} height={260} fill="#DCD3C2" stroke={C.ink} strokeWidth={6} /><rect x={740} y={610} width={350} height={36} fill="#8A5A33" stroke={C.ink} strokeWidth={6} /><path d="M 920 650 V 895 M 890 760 h 14 M 936 760 h 14" stroke={C.ink} strokeWidth={6} />
          <Person kind="mum" x={510} y={905} s={0.86} t={t} look={m.look} tilt={m.tilt} mouth={t > q ? 'smile' : 'flat'} brow={t > q ? 0.5 : -0.5} />
          <Person kind="kid" x={680} y={915} s={0.5} t={t} talk={t > pot && t < pot + 0.8} mouth="open" look={-1} lookY={-1} />
        </Svg>
        <Fx name="steam" t0={a} x={905} y={395} size={330} />
        <Prop name="pot" x={905} y={545} size={280} scale={1 + 0.12 * m.pot} />
        <Prop name="bag" x={170} y={790 - 50 * m.bag} size={330} rot={-8 * m.bag} />
        <Bubble t0={pot + 0.05} t1={q + 0.3} x={790} y={250} w={400} size={48} tail={0.25}>«HO FAME!»</Bubble>
        <Slam t0={q} x={510} y={110} size={60} bg={C.blue}>UNA COSA MAI FATTA</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'center', S: ({a, layer}) => layer === 'bg' ? <Paper>{null}</Paper> : (
    <>
      <Slam t0={a + 0.05} x={310} y={250} size={96} strike={f('tutto', a) + 0.15}>TUTTO</Slam>
      <Slam t0={a + 0.2} x={760} y={250} size={96} rot={3} strike={f('niente', a) + 0.15}>NIENTE</Slam>
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const three = f('tre', a);
    return (
      <Paper>
        <Slam t0={a + 0.05} y={150} size={82} bg={C.blue}>LA VERSIONE CORTA</Slam>
        <Prop name="clock" x={250} y={375} size={270} scale={gp(t, f('venti', a) - 0.15, 0.6, 'elastic.out(1,0.5)')} rot={Math.sin(t * 9) * 3} />
        <Slam t0={f('venti', a)} x={530} y={375} size={80}>20 MIN</Slam>
        <Slam t0={f('scritti', a)} x={860} y={375} size={46} rot={4} bg={C.ink}>SCRITTI<br />PRIMA ✓</Slam>
        <Move i={0} name="SQUAT" at={f('squat', a)} from={three} />
        <Move i={1} name="SPINTA" at={f('spinta', a)} from={three} />
        <Move i={2} name="TIRATA" at={f('tirata', a)} from={three} />
      </Paper>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const pb = f('piano', a);
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} plant={1010} /><Person kind="mum" x={210} y={905} s={0.86} t={t} brow={0.4} look={0.9} handR={t > pb ? [185, -520] : undefined} /></Svg>
        <div style={{position: 'absolute', left: 440, top: 190, width: 580, height: 520, transform: `scale(${gp(t, a + 0.05, 0.5)}) rotate(1.5deg)`, ...cardStyle('#fff', 12), overflow: 'hidden', fontFamily: FONT, fontWeight: 900, color: C.ink}}>
          <div style={{background: C.ink, color: '#fff', fontSize: 44, padding: '14px 30px'}}>LUNEDÌ SERA</div>
          <Plan y={115} at={a + 0.35} k="A" txt={'Allenamento\ncompleto'} col={C.ink} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 250, borderTop: `5px dashed ${C.grey}`}} />
          <Plan y={285} at={pb} k="B" txt={'20 minuti, a casa\n3 esercizi'} col={C.blue} />
          <div style={{position: 'absolute', left: 30, top: 415, fontSize: 32, color: C.blue, opacity: gp(t, f('deciso', a), 0.3, 'none')}}>deciso domenica, a mente fresca</div>
        </div>
        <Fx name="lines" t0={pb + 0.05} x={522} y={530} size={420} />
        <Slam t0={a + 0.1} x={300} y={100} size={60} bg={C.blue}>IL SEGRETO?</Slam>
        <Slam t0={f('deciso', a)} x={640} y={800} size={52} bg={C.blue} rot={2}>DECISO PRIMA</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Slam t0={a + 0.1} y={230} size={72} bg={C.blue}>PIANO A + PIANO B</Slam>
      <Tag t0={f('preparo', a)} at={[540, 370]} text="LA PRIMA COSA CHE PREPARO" size={48} rot={2} />
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    const k = f('riparto', a);
    const m = useTimeline({x: -500, hop: 0}, (tl, o) => { tl.to(o, {x: 0, duration: 0.9, ease: 'power3.out'}, 0.05).to(o, {hop: 1, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 5}, k - a); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg><HomeBg floor={1190} door={870} /><g transform={`translate(${m.x},${-30 * m.hop})`}><Person kind="mum" x={430} y={1230} s={0.8} t={t} brow={0.3} handR={[150, -250]} /></g></Svg>
        <Prop name="bag" x={430 + 125 + m.x} y={1090 - 30 * m.hop} size={250} />
        <Tag t0={a + 0.05} at={[540, 85]} text="STORIA DI FANTASIA" bg={C.ink} fg="#fff" size={34} rot={0} />
        <Fx name="confetti" t0={k + 0.05} x={540} y={340} size={1080} />
        <KeywordCTA t0={f('scrivimi', a) - 0.1} word="RIPARTO" />
        <Slam t0={f('iscrizioni', a)} y={620} size={52} rot={2}>ISCRIZIONI FINO AL <span style={{color: C.blue}}>9 GENNAIO</span></Slam>
        <div style={{position: 'absolute', left: 350, right: 20, top: 1530}}><Handle t0={f('privato', a)} top={0} /></div>
      </AbsoluteFill>
    );
  }},
];
const Q = cues as Cue[];
export const N1Marta: React.FC = () => <DynShell data={D} cues={Q} scenes={SC} src="clone/n1_marta.mp4" audio="clone/n1_marta_mix.wav" W={W} keys={KEYS} subsUntil={f('scrivimi') - 0.05} />;
export const N1_DUR = Math.ceil((D.dur + 0.3) * 30);
