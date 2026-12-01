/** Reel Gennaio 2027 · "Riesci a staccare l'alluce?" — video reale di Riccardo (separatori + elastico),
 *  voce clonata fuori campo, testi animati, frecce sugli alluci, sottotitoli e CTA ANALISI. */
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {C, E, FONT, OUT, mix, prog, useT} from '../brand';
import {cardStyle, Grain, Show} from '../ui';
import {Transitions, Tr} from '../Transitions';
import {Tag, KeywordCTA, Handle, Sparkles} from './kit';
import {BigSign} from './common';
import {FootTop, footPulse} from './Foot';
import {wordsOf, finder, Data, Cue, W3} from './CloneReels';
import dat from '../clone/g2_alluce_test.json';
import cues from '../clone/g2_alluce_test_cues.json';

const D = dat as Data;
const Q = cues as Cue[];
const W = wordsOf(D);
const f = finder(W);
const END = D.dur;
const RAW = 16.5; // durata del girato
/* il girato viene usato due volte: riparte al cambio scena della frase 5 (coperto dalla transizione) */
/* il girato riparte due volte, ai cambi scena delle frasi 4 e 7 (coperti dalle transizioni) */
const PASS = [0, Q[3].t, Q[6].t, END + 0.6];

/* zoom del girato per ogni frase (centro sugli alluci) */
const ZOOM = [1.0, 1.12, 1.25, 1.35, 1.18, 1.08, 1.0, 1.0];
const CX = 500;
const CY = 1020;
const zAt = (t: number) => {
  let i = 0;
  while (i + 1 < Q.length && t >= Q[i + 1].t) i++;
  const z0 = i > 0 ? ZOOM[i - 1] : ZOOM[0];
  return mix(z0, ZOOM[i] ?? 1, prog(t, Q[i].t, Q[i].t + 0.6, E.inOut));
};
const toScreen = (p: [number, number], z: number): [number, number] => [CX + (p[0] - CX) * z, CY + (p[1] - CY) * z];

const Footage: React.FC = () => {
  const t = useT();
  const z = zAt(t);
  return (
    <AbsoluteFill style={{background: '#0b0b0b'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${CX}px ${CY}px`}}>
        {PASS.slice(0, -1).map((p0, i) => {
          const from = i === 0 ? 0 : Math.round(p0 * 30) + 6;
          const to = i === PASS.length - 2 ? Math.round(PASS[i + 1] * 30) : Math.round(PASS[i + 1] * 30) + 6;
          const rate = Math.min(1, RAW / ((to - from) / 30 + 0.3));
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <OffthreadVideo src={staticFile('clone/g2_alluce_test_raw.mp4')} muted playbackRate={rate} style={{width: 1080, height: 1920}} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {/* velo scuro in alto per i testi */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.25) 38%, rgba(0,0,0,0) 50%)'}} />
    </AbsoluteFill>
  );
};

/* sottotitoli karaoke al centro, sopra i piedi */
const KEY = /^(alluce|l'alluce|alluci|dita|muscolo|separatori|elastico|piede|secondi|piano|cervello|comando|osso|controllo|ANALISI|test)/i;
const chunk = (Ws: W3[]) => {
  const out: {t0: number; t1: number; w: W3[]}[] = [];
  let cur: W3[] = [];
  Ws.forEach((w, i) => {
    cur.push(w);
    const nx = Ws[i + 1];
    if (/[.?!]$/.test(w[2]) || (/,$/.test(w[2]) && cur.length >= 3) || cur.length >= 4 || !nx || nx[0] - w[1] > 0.35) {
      out.push({t0: cur[0][0] - 0.08, t1: 0, w: cur});
      cur = [];
    }
  });
  out.forEach((c, i) => (c.t1 = out[i + 1] ? out[i + 1].t0 - 0.02 : END));
  return out;
};
const CH = chunk(W);
const Subs: React.FC<{hideAfter: number}> = ({hideAfter}) => {
  const t = useT();
  if (t >= hideAfter) return null;
  const c = CH.find((x) => t >= x.t0 && t < x.t1);
  if (!c) return null;
  const p = prog(t, c.t0, c.t0 + 0.18, E.back);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 640, display: 'flex', justifyContent: 'center', transform: `scale(${mix(0.85, 1, p)})`, opacity: Math.min(1, p * 2)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.12, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,.6), 0 0 18px rgba(0,0,0,.6)', textAlign: 'center', letterSpacing: -0.5}}>
        {c.w.map(([a, , w], i) => {
          const on = t >= a - 0.03;
          const key = KEY.test(w);
          return (
            <span key={i} style={{display: 'inline-block', margin: '0 8px', opacity: on ? 1 : 0.35, background: on && key ? C.blue : 'transparent', borderRadius: 10, padding: key ? '0 8px' : 0}}>
              {w.replace(/[,.]$/, '')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* frecce che indicano dove va l'alluce: dalle altre dita verso l'altro piede */
const ToeArrows: React.FC<{t0: number}> = ({t0}) => {
  const t = useT();
  if (t < t0) return null;
  const z = zAt(t);
  const p = prog(t, t0, t0 + 0.35, E.back);
  const k = 0.5 + 0.5 * Math.sin((t - t0) * 4.2);
  const L = toScreen([330, 930], z);
  const R = toScreen([680, 930], z);
  const arrow = (x: number, y: number, dir: 1 | -1) => {
    const len = 120 * p;
    const x2 = x + dir * (len + 18 * k);
    return (
      <g>
        <line x1={x} y1={y} x2={x2} y2={y} stroke={C.ink} strokeWidth={26} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x2} y2={y} stroke={C.blue} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${x2 + dir * 26} ${y} L ${x2 - dir * 14} ${y - 30} L ${x2 - dir * 14} ${y + 30} Z`} fill={C.blue} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {arrow(L[0] - 150, L[1], 1)}
      {arrow(R[0] + 150, R[1], -1)}
    </svg>
  );
};

/* anello "tieni 2 secondi" */
const Hold: React.FC<{t0: number; x: number; y: number}> = ({t0, x, y}) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, t0 + 0.3, E.back);
  const u = Math.min(1, (t - t0) / 2);
  const r = 70;
  return (
    <div style={{position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, transform: `scale(${p})`}}>
      <svg width={220} height={220}>
        <circle cx={110} cy={110} r={r + 18} fill="#fff" stroke={C.ink} strokeWidth={OUT} />
        <circle cx={110} cy={110} r={r} fill="none" stroke={C.grey} strokeWidth={20} />
        <circle cx={110} cy={110} r={r} fill="none" stroke={C.blue} strokeWidth={20} strokeDasharray={`${2 * Math.PI * r * u} 999`} transform="rotate(-90 110 110)" strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: C.ink}}>2"</div>
    </div>
  );
};

/* riquadro con il piede illustrato (alluce valgo e muscolo che non lavora) */
const Inset: React.FC<{t0: number; mus: number}> = ({t0, mus}) => {
  const t = useT();
  const p = prog(t, t0, t0 + 0.35, E.back);
  return (
    <div style={{position: 'absolute', left: 650, top: 200, width: 360, height: 400, transform: `scale(${p}) rotate(2deg)`, ...cardStyle('#F6F0E6', 10), overflow: 'hidden'}}>
      <svg width={360} height={400} viewBox="0 0 360 400">
        <FootTop x={180} y={210} s={0.39} valgus={1} muscles={mus} inflam={0.4} pulse={footPulse(t)} />
      </svg>
    </div>
  );
};

const Steps: React.FC<{items: {txt: string; at: number}[]}> = ({items}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', left: 50, top: 250, display: 'flex', flexDirection: 'column', gap: 18}}>
      {items.map((c, i) => {
        const p = prog(t, c.at - 0.1, c.at + 0.25, E.back);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, transform: `translateX(${(1 - p) * -260}px)`, opacity: p}}>
            <div style={{width: 74, height: 74, borderRadius: 37, background: C.blue, border: `${OUT}px solid ${C.ink}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 40}}>{i + 1}</div>
            <div style={{...cardStyle('#fff', 7), padding: '10px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 42, color: C.ink}}>{c.txt}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ scene, una per frase */
type Sc = React.FC<{a: number; b: number}>;
const S: Sc[] = [
  ({a}) => (
    <>
      <BigSign t0={a + 0.05} top={130} size={74} bg={C.blue}>
        RIESCI A STACCARE
        <br />
        L'ALLUCE?
      </BigSign>
      <Tag t0={f('test', a)} at={[540, 470]} text="FAI IL TEST 👣" bg="#fff" size={46} rot={2} />
    </>
  ),
  ({a}) => {
    const t = useT();
    const musAt = f('muscolo', a);
    return (
      <>
        <Inset t0={a + 0.1} mus={prog(t, musAt, musAt + 0.4) * (0.35 + 0.25 * Math.sin(t * 9))} />
        <Tag t0={a + 0.2} at={[330, 300]} text="ALLUCE VALGO" bg={C.red} fg="#fff" size={46} />
        <Tag t0={f('tira', a)} at={[320, 410]} text="TIRA VERSO LE DITA" bg="#fff" size={36} rot={1} />
        <Tag t0={musAt} at={[320, 510]} text="MUSCOLO «SPENTO»" bg={C.ink} fg="#fff" size={38} />
      </>
    );
  },
  ({a}) => {
    const t = useT();
    const z = zAt(t);
    const sep = toScreen([215, 1080], z);
    const band = toScreen([470, 1040], z);
    const sAt = f('separatori', a);
    const eAt = f('elastico', a);
    const lead = (from: [number, number], to: [number, number], t0: number) => {
      const p = prog(t, t0, t0 + 0.35);
      if (t < t0) return null;
      const x = mix(from[0], to[0], p);
      const y = mix(from[1], to[1], p);
      return (
        <g>
          <line x1={from[0]} y1={from[1]} x2={x} y2={y} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          <circle cx={x} cy={y} r={16 * p} fill={C.blue} stroke="#fff" strokeWidth={5} />
        </g>
      );
    };
    return (
      <>
        <BigSign t0={a + 0.05} top={150} size={56} bg="#fff">COSA TI SERVE</BigSign>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {lead([250, 470], sep, sAt)}
          {lead([800, 560], band, eAt)}
        </svg>
        <Tag t0={sAt} at={[250, 440]} text="SEPARATORI" bg={C.blue} fg="#fff" size={44} />
        <Tag t0={eAt} at={[800, 540]} text="ELASTICO" bg="#fff" size={44} rot={2} />
      </>
    );
  },
  ({a}) => (
    <>
      <Steps items={[{txt: 'Separatori + elastico', at: a + 0.1}, {txt: "Verso l'altro piede", at: f('allontana', a)}, {txt: 'Tieni 2" e torna piano', at: f('tieni', a)}]} />
      <ToeArrows t0={f('allontana', a) + 0.2} />
      <Hold t0={f('tieni', a)} x={900} y={520} />
    </>
  ),
  ({a}) => (
    <>
      <Tag t0={a + 0.1} at={[540, 230]} text="ALL'INIZIO SI MUOVE POCO" bg="#fff" size={46} />
      <Tag t0={f('normale', a)} at={[540, 340]} text="È NORMALE" icon="ok" bg="#fff" size={46} rot={2} />
      <Tag t0={f('cervello', a)} t1={f('pratica', a) - 0.05} at={[540, 470]} text="🧠 IL CERVELLO RITROVA IL COMANDO" bg={C.blue} fg="#fff" size={36} />
      <Tag t0={f('pratica', a)} at={[540, 470]} text="CON LA PRATICA: PIÙ CONTROLLO ↑" bg={C.blue} fg="#fff" size={38} />
    </>
  ),
  ({a}) => (
    <>
      <Tag t0={a + 0.05} at={[540, 260]} text="NON RADDRIZZA L'OSSO" icon="no" bg="#fff" size={50} />
      <Tag t0={f('allena', a)} at={[540, 400]} text="ALLENA IL CONTROLLO DEL PIEDE" icon="ok" bg={C.blue} fg="#fff" size={40} rot={2} />
      <Tag t0={f('parto', a)} at={[540, 530]} text="IL MIO PUNTO DI PARTENZA" bg={C.ink} fg="#fff" size={40} />
    </>
  ),
  ({a}) => (
    <>
      <BigSign t0={a + 0.05} top={170} size={96} bg={C.blue}>💾 SALVALO</BigSign>
      <Tag t0={f('provalo', a)} at={[540, 440]} text="PROVALO STASERA A PIEDI NUDI 👣" bg="#fff" size={42} rot={2} />
    </>
  ),
  ({a}) => {
    const t = useT();
    const w = f('scrivimi', a);
    const dim = prog(t, a, a + 0.5);
    return (
      <>
        <AbsoluteFill style={{background: `rgba(255,255,255,${0.9 * dim})`}} />
        <KeywordCTA t0={w - 0.1} word="ANALISI" />
        <Handle t0={w + 0.6} top={700} />
        <Sparkles t0={w} x={540} y={420} n={14} />
        <Tag t0={a + 0.1} t1={w - 0.1} at={[540, 300]} text="DA DOVE PARTIRE TU?" bg={C.ink} fg="#fff" size={50} />
        <Tag t0={f('dolore', a)} at={[540, 950]} text="⚠️ DOLORE FORTE O DEFORMITÀ?" bg={C.red} fg="#fff" size={40} />
        <Tag t0={f('medico', a) - 0.3} at={[540, 1060]} text="PRIMA FATTI VALUTARE DAL MEDICO" bg="#fff" size={36} rot={1} />
      </>
    );
  },
];

const TT: Tr['type'][] = ['wipeR', 'iris', 'wipeL', 'stripes', 'wipeU', 'iris', 'wipeR', 'wipeL', 'stripes'];
const TCOL = [C.blue, C.ink, C.red, C.ink, C.blue, C.ink, C.blue, C.ink, C.blue];

export const AlluceTest: React.FC = () => {
  const trans: Tr[] = Q.slice(1).map((c, i) => ({t: c.t, type: TT[i % TT.length], color: TCOL[i % TCOL.length]}));
  return (
    <AbsoluteFill style={{background: '#0b0b0b', fontFamily: FONT}}>
      <style>{`
        @font-face{font-family:'Inter';font-weight:900;src:url(${staticFile('fonts/Inter-Black.otf')});}
        @font-face{font-family:'Inter';font-weight:800;src:url(${staticFile('fonts/Inter-ExtraBold.otf')});}
        @font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/Inter-Bold.otf')});}
      `}</style>
      <Footage />
      {Q.map((c, i) => {
        const Scn = S[i];
        const b = Q[i + 1]?.t ?? END + 1;
        return (
          <Show key={i} from={c.t} to={b} punch={0}>
            <Scn a={c.t} b={b} />
          </Show>
        );
      })}
      <Subs hideAfter={Q[Q.length - 1].t} />
      <Transitions list={trans} />
      <Grain />
      <Audio src={staticFile('clone/g2_alluce_test_mix.wav')} />
    </AbsoluteFill>
  );
};
export const ALLUCE_TEST_DUR = Math.ceil((END + 0.6) * 30);
