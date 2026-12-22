/** Reel C — "Il cugino so tutto io": sudore e dolori non misurano i progressi (storia di fantasia). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, Handle} from '../v13/kit';
import {Paper} from '../v13/common';
import {DynShell, DynScene} from '../v13/CloneDyn';
import {wordsOf, finder, Data, Cue} from '../v13/CloneReels';
import {Person} from './Person';
import {gp, useTimeline} from './gs';
import {Bubble, CommentBar, Fx, HomeBg, Prop, Slam, Svg} from './kit14';
import dat from '../clone/n3_cugino.json';
import cues from '../clone/n3_cugino_cues.json';

const D = dat as unknown as Data;
const W = wordsOf(D);
const f = finder(W);
const KEYS = /^(sudi|vale|cugino|mesi|marta|bene|asso|dolori|raffreddarti|caldo|vestiti|migliorando|carichi|ripetizioni|tecnica|diario|chili|discorso|commenti)/i;

/** tavola apparecchiata, davanti ai personaggi */
const Table: React.FC<{y: number}> = ({y}) => (
  <g transform={`translate(0,${y})`}>
    <path d="M 20 0 H 1060 L 1090 300 H -10 Z" fill="#fff" stroke={C.ink} strokeWidth={6} />
    <path d="M 14 60 Q 60 100 106 60 T 198 60 T 290 60 T 382 60 T 474 60 T 566 60 T 658 60 T 750 60 T 842 60 T 934 60 T 1026 60 T 1066 60" fill="none" stroke={C.blueL} strokeWidth={8} />
    {[210, 540, 860].map((x) => (
      <g key={x} transform={`translate(${x},-6)`}>
        <ellipse cx={0} cy={0} rx={92} ry={20} fill="#F1EFEA" stroke={C.ink} strokeWidth={5} />
        <path d="M -52 -6 Q -40 -44 0 -42 Q 44 -44 54 -6 Z" fill="#E9A23B" stroke={C.ink} strokeWidth={5} />
        <path d="M -40 -20 q 14 -12 26 0 t 26 0 t 26 0" fill="none" stroke="#C4472F" strokeWidth={9} strokeLinecap="round" />
      </g>
    ))}
    {[370, 705].map((x) => <path key={x} d={`M ${x - 24} -74 H ${x + 24} L ${x + 17} 4 H ${x - 17} Z`} fill="#BFE0F2" stroke={C.ink} strokeWidth={5} />)}
  </g>
);
const Chip: React.FC<{at: number; y: number; n: number; txt: string}> = ({at, y, n, txt}) => {
  const t = useT();
  const p = gp(t, at - 0.08, 0.6, 'back.out(1.6)');
  return (
    <div style={{position: 'absolute', left: 430, top: y, width: 590, display: 'flex', alignItems: 'center', gap: 24, transform: `translateX(${(1 - p) * 700}px)`, ...cardStyle('#fff', 10), padding: '26px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.ink}}>
      <div style={{width: 92, height: 92, borderRadius: 46, background: C.blue, border: `6px solid ${C.ink}`, color: '#fff', textAlign: 'center', lineHeight: '80px', fontSize: 58, flexShrink: 0}}>{n}</div>
      {txt}
    </div>
  );
};

const SC: DynScene[] = [
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    const m = useTimeline({h: 0}, (tl, o) => { tl.to(o, {h: 1, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: 9}, 0); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg>
          <HomeBg floor={1190} win={[60, 330]} />
          <Person kind="mum" x={190} y={1330} s={0.95} t={t} mouth="flat" look={0.8} />
          <Person kind="kid" x={890} y={1240} s={0.72} t={t} mouth="open" look={-0.9} />
          <Person kind="cousin" x={540} y={1330} s={1.05} t={t} talk={t < 2.8} brow={1} handR={[170, -560 - 60 * m.h]} handL={[-150, -330]} />
          <Table y={1130} />
        </Svg>
        <Bubble t0={-1} t1={f('non vale') - 0.05} x={560} y={400} w={820} size={76} tail={0.5}>«TE LO DICO IO:<br />SE NON SUDI…»</Bubble>
        <Bubble t0={f('non vale') - 0.05} x={560} y={400} w={860} size={96} tail={0.5} bg={C.red}>«…NON VALE!»</Bubble>
      </AbsoluteFill>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const n = f('mesi', a);
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} /><Person kind="cousin" x={260} y={905} s={0.88} t={t} mouth="smug" brow={1} tilt={Math.sin(t * 3) * 3} handL={[-150, -330]} handR={[150, -330]} /></Svg>
        <div style={{position: 'absolute', left: 500, top: 190, width: 520, transform: `scale(${gp(t, a + 0.1, 0.5)}) rotate(2deg)`, ...cardStyle('#fff', 12), overflow: 'hidden', fontFamily: FONT, fontWeight: 900, color: C.ink}}>
          <div style={{background: C.ink, color: '#fff', fontSize: 44, padding: '14px 28px'}}>IL CURRICULUM</div>
          <div style={{padding: '20px 28px', fontSize: 38, color: '#777'}}>Palestra</div>
          <div style={{padding: '0 28px', fontSize: 130, lineHeight: 1, color: C.blue, letterSpacing: -4, transform: `scale(${gp(t, f('due', a), 0.7, 'elastic.out(1,0.45)')})`, transformOrigin: '0 50%'}}>2 MESI</div>
          <div style={{padding: '18px 28px 30px', fontSize: 44, opacity: gp(t, f('tanto', a), 0.3, 'none')}}>Tanto tempo fa</div>
        </div>
        <Fx name="lines" t0={n} x={740} y={440} size={620} />
        <Slam t0={f('tuo', a)} x={260} y={100} size={62} bg={C.blue}>TUO CUGINO</Slam>
      </AbsoluteFill>
    );
  }},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const bel = f('crede', a);
    return (
      <AbsoluteFill>
        <Svg>
          <HomeBg floor={1190} />
          <g opacity={0.95}><Person kind="cousin" x={860} y={1190} s={0.78} t={t} talk={t < bel} brow={1} look={-1} handL={[-190, -520]} /></g>
          <Person kind="kid" x={620} y={1200} s={0.58} t={t} look={-0.8} mouth="open" />
          <Person kind="mum" x={310} y={1240} s={1.08} t={t} mouth={t > bel ? 'sad' : 'flat'} brow={-0.8} lookY={1} tilt={t > bel ? 6 : 0} handL={[-46, -330]} handR={[50, -350]} />
        </Svg>
        <Slam t0={f('davanti', a)} x={770} y={390} size={50} bg={C.ink}>DAVANTI A TUTTI</Slam>
        <Bubble t0={f('marta', a)} x={450} y={345} w={800} size={64} tail={0.33}>«NON HO SUDATO…<br />NON È SERVITO?»</Bubble>
      </AbsoluteFill>
    );
  }},
  {lay: 'full', S: ({a, layer}) => layer === 'bg' ? null : (
    <>
      <Tag t0={f('allenamento', a) - 0.5} at={[540, 220]} text="ALLENAMENTO FATTO BENE" bg={C.blue} fg="#fff" size={56} />
      <Slam t0={f('buttare', a)} y={370} size={64} bg={C.red} rot={3}>NON BUTTARLO VIA</Slam>
    </>
  )},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    const as = f('asso', a);
    const m = useTimeline({y: 460, r: -160, s: 0}, (tl, o) => { tl.to(o, {y: 0, r: 8, s: 1, duration: 0.7, ease: 'back.out(1.5)'}, as - 0.3 - a); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}><HomeBg floor={860} plant={60} /><Person kind="cousin" x={330} y={905} s={0.88} t={t} talk={t > f('dolori', a) - 0.3} mouth="smug" brow={1} look={0.6} handR={[190, -500]} /></Svg>
        <div style={{position: 'absolute', left: 590, top: 420, width: 270, height: 380, transform: `translateY(${m.y}px) rotate(${m.r}deg) scale(${m.s})`, ...cardStyle('#fff', 12), borderRadius: 26, fontFamily: FONT, fontWeight: 900, color: C.ink}}>
          <div style={{position: 'absolute', left: 22, top: 8, fontSize: 80}}>A</div>
          <svg width={150} height={150} viewBox="0 0 100 100" style={{position: 'absolute', left: 54, top: 115}}><path d="M 50 6 C 60 34 94 44 90 68 C 87 86 64 86 56 72 L 64 94 H 36 L 44 72 C 36 86 13 86 10 68 C 6 44 40 34 50 6 Z" fill={C.ink} /></svg>
        </div>
        <Slam t0={as} x={770} y={870} size={46} bg={C.ink}>L'ALTRO ASSO</Slam>
        <Bubble t0={f('dolori', a) - 0.2} x={580} y={225} w={780} size={58} tail={0.22}>«E I DOLORI<br />DEL GIORNO DOPO?»</Bubble>
      </AbsoluteFill>
    );
  }},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    const w = f('dipende', a);
    return (
      <Paper>
        <Slam t0={a + 0.1} y={150} size={74} bg={C.blue}>IL SUDORE RAFFREDDA</Slam>
        <Prop name="thermo" x={250} y={690} size={720} scale={gp(t, a + 0.15, 0.7)} />
        {['CALDO', 'VESTITI', 'TE'].map((x, i) => <Chip key={x} at={f(['caldo', 'vestiti', 'te'][i], w + 0.1)} y={400 + i * 220} n={i + 1} txt={x} />)}
        <Tag t0={w} at={[725, 320]} text="DIPENDE DA:" bg={C.ink} fg="#fff" size={46} />
      </Paper>
    );
  }},
  {lay: 'center', S: ({a, layer}) => layer === 'bg' ? <Paper>{null}</Paper> : (
    <>
      <Slam t0={f('dolori', a) - 0.1} x={270} y={240} size={74}>DOLORI</Slam>
      <Slam t0={f('non dicono', a)} x={535} y={240} size={100} bg={C.red} rot={0}>≠</Slam>
      <Slam t0={f('migliorando', a) - 0.2} x={815} y={240} size={64} bg={C.blue} rot={3}>PROGRESSI</Slam>
    </>
  )},
  {lay: 'corner', S: ({a, layer}) => {
    const t = useT();
    if (layer === 'fg') return null;
    return (
      <Paper>
        <Slam t0={a + 0.05} y={160} size={84} bg={C.ink}>GUARDA 3 COSE</Slam>
        <Prop name="dumbbell" x={225} y={720} size={430} scale={gp(t, a + 0.2, 0.7, 'elastic.out(1,0.5)')} />
        <Chip at={f('carichi', a)} y={370} n={1} txt="CARICHI" />
        <Chip at={f('ripetizioni', a)} y={620} n={2} txt="RIPETIZIONI" />
        <Chip at={f('tecnica', a)} y={870} n={3} txt="TECNICA" />
      </Paper>
    );
  }},
  {lay: 'split', S: ({a, layer}) => {
    const t = useT();
    const kg = f('due chili', a);
    const ch = f('cambia', a);
    const m = useTimeline({look: -0.7, tilt: 0, n: 10}, (tl, o) => { tl.to(o, {n: 12, duration: 0.7, ease: 'power2.out'}, kg - a).to(o, {look: 1, tilt: 10, duration: 0.45, ease: 'back.out(1.6)'}, ch - 0.3 - a); }, t - a);
    if (layer === 'fg') return null;
    return (
      <AbsoluteFill>
        <Svg h={960}>
          <HomeBg floor={860} />
          <Person kind="mum" x={170} y={905} s={0.84} t={t} mouth={t > kg ? 'smile' : 'flat'} brow={0.3} look={0.8} />
          <Person kind="cousin" x={930} y={905} s={0.84} t={t} mouth={t > ch ? 'flat' : 'sad'} brow={t > ch ? 0 : -0.8} look={m.look} tilt={m.tilt} handL={t > ch ? [-40, -330] : undefined} hold={null} />
          {t > ch && <rect x={858} y={575} width={56} height={92} rx={10} fill={C.ink} stroke="#fff" strokeWidth={4} transform="rotate(-10 886 620)" />}
        </Svg>
        <Fx name="confetti" t0={kg + 0.4} x={545} y={430} size={1000} />
        <div style={{position: 'absolute', left: 315, top: 250, width: 460, transform: `scale(${gp(t, f('apre', a) - 0.1, 0.6)}) rotate(-1.5deg)`, ...cardStyle('#fff', 12), overflow: 'hidden', fontFamily: FONT, fontWeight: 900, color: C.ink}}>
          <div style={{background: C.blue, color: '#fff', fontSize: 42, padding: '12px 26px'}}>DIARIO · SQUAT</div>
          <div style={{display: 'flex', justifyContent: 'space-between', padding: '20px 26px', fontSize: 40, color: '#888'}}><span>3 settimane fa</span><span>10 kg</span></div>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 26px 22px', fontSize: 48}}><span>Oggi</span><span style={{color: C.blue, fontSize: 84}}>{Math.round(m.n)} kg</span></div>
        </div>
        <Prop name="diary" x={540} y={780} size={260} scale={gp(t, a + 0.1, 0.6, 'elastic.out(1,0.5)')} />
        <Slam t0={kg + 0.1} x={230} y={110} size={72} bg={C.blue}>+2 KG</Slam>
        <Bubble t0={ch} x={770} y={215} w={560} size={42} tail={0.75}>«…CHE BELLA GIORNATA, EH?»</Bubble>
        <Tag t0={a + 0.2} at={[540, 920]} text="STORIA DI FANTASIA" bg={C.ink} fg="#fff" size={26} rot={0} />
      </AbsoluteFill>
    );
  }},
  {lay: 'center', S: ({a, layer}) => layer === 'bg' ? <Paper>{null}</Paper> : (
    <>
      <Slam t0={a + 0.05} y={230} size={78} bg={C.blue}>E IL TUO CUGINO<br />COSA DICE?</Slam>
      <CommentBar t0={f('scrivilo', a) - 0.1} top={1440} text="«Te lo dico io: …»" />
      <Handle t0={f('commenti', a)} top={1590} />
    </>
  )},
];
const Q = cues as Cue[];
export const N3Cugino: React.FC = () => <DynShell data={D} cues={Q} scenes={SC} src="clone/n3_cugino.mp4" audio="clone/n3_cugino_mix.wav" W={W} keys={KEYS} subsUntil={f('scrivilo') - 0.1} />;
export const N3_DUR = Math.ceil((D.dur + 0.3) * 30);
