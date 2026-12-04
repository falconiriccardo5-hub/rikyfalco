/** Reel "Fai squat con 50 chili… e allo specchio sei sempre uguale" — clone HeyGen con inquadrature dinamiche.
 *  Personaggio: l'impiegato (riferimento 03), che si allena due sere dopo il lavoro. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E, FONT, OUT, mix, prog, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, Sparkles, Handle, repH} from './kit';
import {Paper, BigSign} from './common';
import {Man, ManPose, barSquatPose, airSquatPose, standPose, Wall, SvgFull, WallClock} from './Broll';
import {DynShell, DynScene} from './CloneDyn';
import {wordsOf, finder, Data, Cue} from './CloneReels';
import dat from '../clone/s50_squat.json';
import cues from '../clone/s50_squat_cues.json';

const D = dat as Data;
const W = wordsOf(D);
const f = finder(W);
const KEYS = /^(squat|chili|specchio|uguale|mesi|sere|lavoro|differenza|sera|otto|fatica|oggi|profondità|controllo|spalle|forza|confrontando|fisico|video|serie|partito|movimento|impossibile|commenti)/i;

/* ------------------------------------------------------------------ elementi */
const ManAt: React.FC<{pose: ManPose; x: number; y: number; s: number; flip?: boolean}> = ({pose, x, y, s, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <Man {...pose} />
  </g>
);
/** stanza con pavimento: in coordinate a schermo intero (floor = y del pavimento) */
const Room: React.FC<{floor?: number; children?: React.ReactNode; clock?: number; window?: boolean}> = ({floor = 1180, children, clock, window = true}) => (
  <AbsoluteFill>
    <SvgFull>
      <Wall floor={floor} window={window} />
      {clock !== undefined && <WallClock x={900} y={260} h={clock} />}
      {children}
    </SvgFull>
  </AbsoluteFill>
);
/** contatore di ripetizioni */
const Reps: React.FC<{t0: number; n: number; per: number; x: number; y: number; hardFrom?: number; label?: string}> = ({t0, n, per, x, y, hardFrom = 99, label = 'RIP.'}) => {
  const t = useT();
  if (t < t0) return null;
  const k = Math.min(n, 1 + Math.floor((t - t0) / per));
  const hard = k >= hardFrom;
  const p = prog(t, t0, t0 + 0.3, E.back);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, ...cardStyle(hard ? C.red : '#fff', 8), padding: '6px 26px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: hard ? '#fff' : C.ink}}>
      <div style={{fontSize: 96, lineHeight: 1, letterSpacing: -3}}>{k}</div>
      <div style={{fontSize: 26, letterSpacing: 1}}>{label}</div>
    </div>
  );
};
/** fumetto del pensiero */
const Thought: React.FC<{t0: number; x: number; y: number; text: string; w?: number}> = ({t0, x, y, text, w = 520}) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.4, E.back);
  if (t < t0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-50%) scale(${p})`}}>
      <div style={{...cardStyle('#fff', 10), borderRadius: 60, padding: '24px 34px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.ink, textAlign: 'center', lineHeight: 1.05}}>{text}</div>
      <div style={{position: 'absolute', left: 70, bottom: -46, width: 34, height: 34, borderRadius: 17, background: '#fff', border: `${OUT}px solid ${C.ink}`}} />
      <div style={{position: 'absolute', left: 40, bottom: -84, width: 20, height: 20, borderRadius: 10, background: '#fff', border: `${OUT - 1}px solid ${C.ink}`}} />
    </div>
  );
};
/** calendario: 12 settimane × 2 sere spuntate una dopo l'altra */
const Calendar: React.FC<{t0: number; top: number}> = ({t0, top}) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.4, E.back);
  const done = Math.floor(Math.max(0, t - t0 - 0.3) / 0.12);
  const days = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top, transform: `scale(${p})`, ...cardStyle('#fff', 10), padding: '18px 22px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontWeight: 900, fontSize: 34, marginBottom: 10}}>
        <span>3 MESI</span>
        <span style={{color: C.blue}}>2 SERE A SETTIMANA</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 7}}>
        {days.map((d, i) => (
          <div key={'h' + i} style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#888'}}>{d}</div>
        ))}
        {Array.from({length: 12 * 7}).map((_, i) => {
          const wk = Math.floor(i / 7);
          const d = i % 7;
          const train = d === 1 || d === 3;
          const idx = wk * 2 + (d === 3 ? 1 : 0);
          const on = train && idx < done;
          return (
            <div key={i} style={{height: 30, borderRadius: 7, background: on ? C.blue : train ? '#EEE9FB' : '#F3F1EC', border: `2px solid ${on ? C.ink : '#ddd'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 20}}>{on ? '✓' : ''}</div>
          );
        })}
      </div>
    </div>
  );
};
/** telefono con dentro una scena */
const Phone: React.FC<{x: number; y: number; w: number; h: number; t0: number; children: React.ReactNode; rot?: number}> = ({x, y, w, h, t0, children, rot = 0}) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.4, E.back);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p}) rotate(${rot}deg)`, borderRadius: 46, background: C.ink, padding: 14, boxShadow: `10px 10px 0 ${C.blue}`}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 34, overflow: 'hidden', background: '#F6F0E6'}}>{children}</div>
    </div>
  );
};
/** sagoma "fisico da social": generica, senza persone reali */
const Influencer: React.FC<{s?: number}> = ({s = 1}) => (
  <svg width={300 * s} height={520 * s} viewBox="0 0 300 520">
    <circle cx={150} cy={70} r={46} fill="#8A8F98" stroke={C.ink} strokeWidth={OUT} />
    <path d="M 60 140 Q 150 110 240 140 L 270 250 Q 230 260 215 230 L 205 330 L 95 330 L 85 230 Q 70 260 30 250 Z" fill="#8A8F98" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M 100 330 L 92 500 L 140 500 L 150 360 L 160 500 L 208 500 L 200 330 Z" fill="#6B7079" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M 115 175 Q 150 195 185 175 M 120 215 l 60 0 M 122 250 l 56 0 M 124 285 l 52 0" stroke={C.ink} strokeWidth={4} fill="none" opacity={0.5} />
  </svg>
);

/* ------------------------------------------------------------------ scene */
const sq = (t: number, t0: number, per = 2.2) => repH(t, t0, per, 0, 1);
const SC: DynScene[] = [
  // 0 · hook: squat con 50 chili (angolo)
  {
    lay: 'corner',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      return (
        <AbsoluteFill>
          <Room floor={1180} clock={7.5}>
            <ManAt pose={barSquatPose(t, sq(t, a + 0.2), {barLabel: '50', smile: 0.5})} x={330} y={300} s={1.0} />
          </Room>
          <BigSign t0={a + 0.1} top={110} size={110} bg={C.blue}>50 KG</BigSign>
        </AbsoluteFill>
      );
    },
  },
  // 1 · specchio: "sono sempre uguale" (schermo diviso)
  {
    lay: 'split',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const thinkAt = f('pensi', a);
      return (
        <AbsoluteFill style={{height: 960}}>
          <svg width={1080} height={960} viewBox="0 0 1080 960" style={{position: 'absolute'}}>
            <rect width={1080} height={820} fill="#F6F0E6" />
            <rect y={740} width={1080} height={80} fill="#B98A5E" />
            <rect y={820} width={1080} height={140} fill="#3A3D42" />
            {/* specchio */}
            <rect x={560} y={70} width={380} height={760} rx={30} fill="#DDEBF2" stroke="#8A5A33" strokeWidth={16} />
            <path d="M 600 120 L 700 120 L 600 260 Z" fill="#fff" opacity={0.5} />
            <g clipPath="url(#mir)">
              <clipPath id="mir"><rect x={568} y={78} width={364} height={744} rx={24} /></clipPath>
              <ManAt pose={standPose(t, {smile: -0.4})} x={950} y={180} s={0.74} flip />
            </g>
            <ManAt pose={standPose(t, {smile: -0.4})} x={260} y={180} s={0.74} />
          </svg>
          <Thought t0={thinkAt} x={290} y={110} text="«SONO SEMPRE UGUALE»" w={480} />
        </AbsoluteFill>
      );
    },
  },
  // 2 · "ti è mai successo?" (pieno schermo)
  {
    lay: 'full',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'bg') return null;
      const p = prog(t, a + 0.15, a + 0.5, E.back);
      return (
        <div style={{position: 'absolute', left: 0, right: 0, top: 220, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${p}) rotate(-4deg)`, ...cardStyle('#fff', 12), padding: '14px 40px', fontFamily: FONT, fontWeight: 900, fontSize: 72, color: C.ink}}>
            TI È MAI SUCCESSO? <span style={{color: C.blue}}>🤔</span>
          </div>
        </div>
      );
    },
  },
  // 3 · tre mesi, due sere dopo il lavoro (angolo)
  {
    lay: 'corner',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const eveAt = f('sere', a);
      return (
        <Paper>
          <Calendar t0={a + 0.1} top={130} />
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <ManAt pose={standPose(t, {smile: 0.6})} x={600} y={740} s={0.62} />
          </svg>
          <Tag t0={eveAt} at={[330, 880]} text="DOPO IL LAVORO" bg={C.ink} fg="#fff" size={44} />
          <Tag t0={eveAt + 0.3} at={[330, 1000]} text="ORE 19:00" bg="#fff" size={46} rot={3} />
        </Paper>
      );
    },
  },
  // 4 · è normale voler vedere una differenza (centro)
  {
    lay: 'center',
    S: ({a, layer}) => {
      if (layer === 'bg') return <Paper>{null}</Paper>;
      return (
        <>
          <BigSign t0={a + 0.1} top={130} size={64} bg={C.blue}>VUOI VEDERE UNA DIFFERENZA</BigSign>
          <Tag t0={f('normale', a)} at={[540, 300]} text="È NORMALE" icon="ok" bg="#fff" size={50} rot={2} />
        </>
      );
    },
  },
  // 5 · la prima sera: 8 squat a corpo libero, le ultime due faticose (schermo diviso)
  {
    lay: 'split',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const repAt = f('otto', a);
      const per = 0.62;
      const k = Math.max(0, (t - repAt) / per);
      const hard = k >= 6 ? 1 : 0;
      return (
        <AbsoluteFill style={{height: 960}}>
          <svg width={1080} height={960} viewBox="0 0 1080 960" style={{position: 'absolute'}}>
            <rect width={1080} height={820} fill="#F6F0E6" />
            <rect y={740} width={1080} height={80} fill="#B98A5E" />
            <rect y={820} width={1080} height={140} fill="#3A3D42" />
            <ManAt pose={airSquatPose(t, t < repAt ? 0 : repH(t, repAt, per * (hard ? 1.6 : 1), 0, hard ? 0.75 : 1), {sweat: hard, puff: hard, smile: hard ? -0.6 : 0.3})} x={250} y={185} s={0.72} />
          </svg>
          <BigSign t0={a + 0.05} top={30} size={64} bg={C.ink}>SERA 1</BigSign>
          <Reps t0={repAt} n={8} per={per} x={830} y={420} hardFrom={7} />
          <Tag t0={f('fatica', a)} at={[830, 640]} text="CHE FATICA…" bg={C.red} fg="#fff" size={44} />
          <Tag t0={repAt} at={[830, 210]} text="CORPO LIBERO" bg="#fff" size={36} />
        </AbsoluteFill>
      );
    },
  },
  // 6 · oggi ne fai ancora otto. cosa è cambiato? (pieno schermo)
  {
    lay: 'full',
    S: ({a, layer}) => {
      if (layer === 'bg') return null;
      return (
        <>
          <Tag t0={a + 0.15} at={[540, 230]} text="OGGI: ANCORA 8" bg={C.blue} fg="#fff" size={60} />
          <Tag t0={f('cosa è cambiato', a)} at={[540, 380]} text="COSA È CAMBIATO?" bg="#fff" size={56} rot={2} />
        </>
      );
    },
  },
  // 7 · stessa profondità, controllo, 50 chili sulle spalle (angolo): sera 1 vs oggi
  {
    lay: 'corner',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const k = sq(t, a + 0.3, 2.4);
      const depthAt = f('profondità', a);
      const kgAt = f('cinquanta', a);
      return (
        <AbsoluteFill>
          <Room floor={1180} window={false}>
            <ManAt pose={airSquatPose(t, k, {smile: 0.2})} x={110} y={300} s={0.78} />
            <ManAt pose={barSquatPose(t, k, {barLabel: '50', smile: 0.6})} x={600} y={300} s={0.78} />
            {t > depthAt && <line x1={40} y1={300 + 0.78 * 715} x2={1040} y2={300 + 0.78 * 715} stroke={C.blue} strokeWidth={8} strokeDasharray="22 14" opacity={prog(t, depthAt, depthAt + 0.3)} />}
          </Room>
          <Tag t0={a + 0.1} at={[260, 150]} text="SERA 1 · 0 KG" bg="#fff" size={40} />
          <Tag t0={a + 0.3} at={[800, 150]} text="OGGI · 50 KG" bg={C.blue} fg="#fff" size={40} rot={2} />
          <Tag t0={depthAt} at={[540, 1110]} text="STESSA PROFONDITÀ" bg={C.ink} fg="#fff" size={40} />
          <Tag t0={f('controllo', a)} at={[800, 270]} text="CON CONTROLLO ✓" bg="#fff" size={34} />
          <Tag t0={kgAt} at={[800, 360]} text="50 KG SULLE SPALLE" bg="#fff" size={34} rot={-2} />
        </AbsoluteFill>
      );
    },
  },
  // 8 · hai guadagnato forza (centro)
  {
    lay: 'center',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'bg') return <Paper>{null}</Paper>;
      const p = prog(t, a + 0.2, a + 1.2, E.out);
      return (
        <>
          <BigSign t0={a + 0.1} top={120} size={90} bg={C.blue}>FORZA ↑</BigSign>
          <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center'}}>
            <div style={{...cardStyle('#fff', 8), padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink}}>
              0 → <span style={{color: C.blue}}>{Math.round(50 * p)} KG</span>
            </div>
          </div>
        </>
      );
    },
  },
  // 9 · il confronto con chi segui da mesi (schermo diviso)
  {
    lay: 'split',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const cmpAt = f('confrontando', a);
      return (
        <AbsoluteFill style={{height: 960, background: '#F6F0E6'}}>
          <BigSign t0={a + 0.05} top={40} size={54} bg="#fff">PERCHÉ TI SEMBRA TUTTO UGUALE?</BigSign>
          <svg width={1080} height={960} viewBox="0 0 1080 960" style={{position: 'absolute'}}>
            <rect y={820} width={1080} height={140} fill="#3A3D42" />
            <ManAt pose={standPose(t, {smile: -0.3})} x={90} y={180} s={0.72} />
          </svg>
          <Phone x={560} y={200} w={400} h={700} t0={cmpAt} rot={4}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 16, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: '#666'}}>@profilo_che_segui</div>
            <div style={{position: 'absolute', left: 50, top: 80}}>
              <Influencer s={0.95} />
            </div>
            <div style={{position: 'absolute', left: 20, bottom: 20, fontFamily: FONT, fontWeight: 900, fontSize: 30}}>♥ 12.4k</div>
          </Phone>
          <Tag t0={cmpAt + 0.4} at={[540, 470]} text="IL CONFRONTO ✕" bg={C.red} fg="#fff" size={44} rot={-4} />
          <Tag t0={f('mesi', a)} at={[760, 900]} text="CHI SEGUI DA MESI" bg={C.ink} fg="#fff" size={36} />
        </AbsoluteFill>
      );
    },
  },
  // 10 · al check: rivedere il video della prima serie (angolo)
  {
    lay: 'corner',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'fg') return null;
      const k = sq(t, a + 0.3, 1.6);
      const startAt = f('partito', a);
      const todayAt = f('quanta fatica', a);
      return (
        <Paper>
          <BigSign t0={a + 0.1} top={90} size={60} bg={C.blue}>AL CHECK</BigSign>
          <Phone x={70} y={270} w={440} h={760} t0={f('video', a)} rot={-3}>
            <svg width={412} height={732} viewBox="0 0 412 732">
              <rect y={560} width={412} height={172} fill="#3A3D42" />
              <ManAt pose={airSquatPose(t, k * 0.8, {sweat: 1, puff: 0.6, smile: -0.5})} x={70} y={-60} s={0.68} />
            </svg>
            <div style={{position: 'absolute', left: 16, top: 16, background: C.red, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 24, borderRadius: 8, padding: '4px 10px'}}>● SERA 1</div>
            <div style={{position: 'absolute', left: 16, right: 16, bottom: 16, height: 8, borderRadius: 4, background: 'rgba(0,0,0,.2)'}}>
              <div style={{width: `${Math.min(100, ((t - a) / 8) * 100)}%`, height: '100%', borderRadius: 4, background: C.blue}} />
            </div>
          </Phone>
          <Phone x={570} y={330} w={440} h={760} t0={todayAt} rot={3}>
            <svg width={412} height={732} viewBox="0 0 412 732">
              <rect y={560} width={412} height={172} fill="#3A3D42" />
              <ManAt pose={barSquatPose(t, k, {barLabel: '50', smile: 0.6})} x={70} y={-60} s={0.68} />
            </svg>
            <div style={{position: 'absolute', left: 16, top: 16, background: C.blue, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 24, borderRadius: 8, padding: '4px 10px'}}>● OGGI</div>
          </Phone>
          <Tag t0={startAt} at={[290, 1130]} text="DA DOVE SEI PARTITO" bg={C.ink} fg="#fff" size={36} />
        </Paper>
      );
    },
  },
  // 11 · CTA: raccontamelo nei commenti (centro)
  {
    lay: 'center',
    S: ({a, layer}) => {
      const t = useT();
      if (layer === 'bg') return <Paper>{null}</Paper>;
      const cAt = f('commenti', a);
      const p = prog(t, cAt - 0.2, cAt + 0.2, E.back);
      const caret = Math.floor(t * 2) % 2 === 0;
      return (
        <>
          <BigSign t0={a + 0.1} top={110} size={52} bg="#fff">COSA OGGI RIESCI A FARE<br />CHE PRIMA SEMBRAVA IMPOSSIBILE?</BigSign>
          <div style={{position: 'absolute', left: 90, right: 90, top: 1440, transform: `scale(${p})`, ...cardStyle('#fff', 10), borderRadius: 999, padding: '20px 34px', display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#888'}}>
            <span style={{fontSize: 46}}>💬</span> Raccontamelo nei commenti{caret ? '|' : ''}
          </div>
          <Sparkles t0={cAt} x={540} y={1480} n={12} />
          <Handle t0={cAt + 0.5} top={1600} />
        </>
      );
    },
  },
];

export const Squat50: React.FC = () => <DynShell data={D} cues={cues as Cue[]} scenes={SC} src="clone/s50_squat.mp4" audio="clone/s50_squat_mix.wav" W={W} keys={KEYS} subsUntil={(cues as Cue[])[11].t} />;
export const SQUAT50_DUR = Math.ceil((D.dur + 0.3) * 30);
export {mix};
