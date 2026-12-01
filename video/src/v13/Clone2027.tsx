/** Reel di Gennaio 2027 col clone HeyGen di Riccardo (stile dei reel col clone del mese 2):
 *  G1 · Alluce valgo: il piede ha dei muscoli. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E, FONT, OUT, mix, prog, useT} from '../brand';
import {cardStyle} from '../ui';
import {Tag, StepCard, Sparkles, KeywordCTA, Handle, repH} from './kit';
import {Paper, BigSign} from './common';
import {ChipList, Gym} from './Info';
import {FootTop, FootSide, ShoeOutline, footPulse} from './Foot';
import {CloneShell, wordsOf, finder, Data, Cue, Sc} from './CloneReels';
import g1 from '../clone/g1_alluce.json';
import q1 from '../clone/g1_alluce_cues.json';

/* ------------------------------------------------------------------ sfondi */
const Cream: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#F6F0E6', backgroundImage: 'radial-gradient(rgba(17,17,17,0.07) 2.5px, transparent 3px)', backgroundSize: '54px 54px'}}>{children}</AbsoluteFill>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
    {children}
  </svg>
);
/** coordinate a schermo di un punto del piede (sistema locale di FootTop) */
const fp = (X: number, Y: number, s: number, lx: number, ly: number): [number, number] => [X + (lx - 208) * s, Y + (ly - 480) * s];

/** contatore di anni che sale */
const Years: React.FC<{t0: number; from: number; to: number; x: number; y: number}> = ({t0, from, to, x, y}) => {
  const t = useT();
  if (t < t0) return null;
  const p = prog(t, t0, t0 + 0.3, E.back);
  const yr = Math.min(to, from + Math.floor((t - t0) / 0.45));
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, ...cardStyle('#fff', 8), padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.ink, letterSpacing: -2}}>
      {yr}
      <div style={{fontSize: 28, color: C.red, letterSpacing: 0, textAlign: 'center', marginTop: -6}}>UN PO' PEGGIO</div>
    </div>
  );
};

/** cuscinetto in gel attorno alla "cipolla" */
const Pad: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => (
  <g opacity={p} transform={`translate(${x},${y}) scale(${s * mix(1.6, 1, p)})`}>
    <circle r={70} fill="rgba(183,155,242,0.45)" stroke={C.ink} strokeWidth={6} />
    <circle r={34} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="8 8" />
  </g>
);

/* ------------------------------------------------------------------ G1 · alluce valgo */
const W1 = wordsOf(g1 as Data, [
  [['la', 'luce', 'gonfio'], ["l'alluce", 'è', 'gonfio']],
  [['la', 'luce'], ["l'alluce"]],
  [['fatte'], ['fatti']],
]);
const f1 = finder(W1);

const FX = 540;
const FY = 690;
const FS = 0.95;

const G1S: Sc[] = [
  // 0 · hook: alluce valgo, scarpe più larghe… ma il piede ha dei muscoli
  ({a}) => {
    const t = useT();
    const inn = prog(t, a, a + 0.5, E.back);
    const shoeAt = f1('scarpe più larghe', a);
    const musAt = f1('ha dei muscoli', a);
    const mus = prog(t, musAt, musAt + 0.6);
    return (
      <Cream>
        <BigSign t0={a + 0.05} top={90} size={86} bg={C.blue}>ALLUCE VALGO?</BigSign>
        <Svg>
          <g transform={`translate(${FX},${FY}) scale(${inn}) translate(${-FX},${-FY})`}>
            <FootTop x={FX} y={FY} s={FS} valgus={1} inflam={0.6 * (1 - mus)} pulse={footPulse(t)} muscles={mus} />
          </g>
          <ShoeOutline x={FX} y={FY} s={FS} wide={1} close={prog(t, shoeAt, shoeAt + 0.4) * (1 - mus)} />
        </Svg>
        <Tag t0={shoeAt} t1={musAt} at={[540, 1170]} text="SCARPE PIÙ LARGHE" icon="no" size={46} />
        <Tag t0={musAt} at={[780, 430]} to={fp(FX, FY, FS, 115, 560)} text="HA DEI MUSCOLI" bg={C.blue} fg="#fff" size={44} rot={3} />
        <Tag t0={f1('nessuno', a)} at={[540, 1170]} text="MAI ALLENATI" bg={C.red} fg="#fff" size={52} />
      </Cream>
    );
  },
  // 1 · scarpe comode, cuscinetti, la sera gonfio, ogni anno peggio
  ({a, b}) => {
    const t = useT();
    const padAt = f1('cuscinetti', a);
    const nightAt = f1('sera', a);
    const yearAt = f1('ogni anno', a);
    const v = mix(0.65, 1, prog(t, yearAt, b, E.lin));
    const bump = fp(FX, FY, FS, 74, 345);
    return (
      <Cream>
        <Svg>
          <FootTop x={FX} y={FY} s={FS} valgus={v} inflam={prog(t, nightAt, nightAt + 0.5)} pulse={footPulse(t)} />
          <Pad x={bump[0]} y={bump[1]} s={FS} p={prog(t, padAt, padAt + 0.35, E.back)} />
        </Svg>
        <Tag t0={a + 0.1} at={[300, 180]} text="SCARPE COMODE" icon="no" size={44} />
        <Tag t0={padAt} at={[760, 270]} text="CUSCINETTI" icon="no" size={44} rot={3} />
        <Tag t0={nightAt} at={[290, 1170]} text="LA SERA: GONFIO" bg={C.red} fg="#fff" size={44} />
        <Years t0={yearAt} from={2024} to={2027} x={800} y={1130} />
      </Cream>
    );
  },
  // 2 · onestà: gli esercizi non raddrizzano l'osso → medico
  ({a}) => {
    const t = useT();
    const medAt = f1('deformità', a);
    return (
      <Paper>
        <BigSign t0={a + 0.05} top={90} size={64}>TE LO DICO CON ONESTÀ</BigSign>
        <Svg>
          <FootTop x={FX} y={FY + 20} s={0.85} valgus={1} bones={prog(t, a + 0.2, a + 0.8)} />
        </Svg>
        <Tag t0={f1('non raddrizzano', a) - 0.2} at={[540, 1110]} text="NON RADDRIZZA L'OSSO" icon="no" size={46} />
        <Tag t0={medAt} at={[540, 1220]} text="DEFORMITÀ IMPORTANTE → MEDICO" bg={C.ink} fg="#fff" size={38} rot={1} />
      </Paper>
    );
  },
  // 3 · il piede ha muscoli, deboli, chiusi in una scarpa
  ({a}) => {
    const t = useT();
    const musAt = f1('muscoli', a);
    const weakAt = f1('deboli', a);
    const shoeAt = f1('chiusi', a);
    const weak = prog(t, weakAt, weakAt + 0.4);
    const mus = prog(t, musAt, musAt + 0.5) * mix(1, 0.45 + 0.25 * Math.sin(t * 9), weak);
    return (
      <Cream>
        <Tag t0={a + 0.1} at={[540, 150]} text="NON SOLO OSSO" bg="#fff" size={52} />
        <Svg>
          <FootTop x={FX} y={FY + 20} s={0.9} valgus={0.8} muscles={mus} />
          <ShoeOutline x={FX} y={FY + 20} s={0.9} close={prog(t, shoeAt, shoeAt + 0.5)} />
        </Svg>
        <Tag t0={musAt} at={[800, 470]} to={fp(FX, FY + 20, 0.9, 120, 560)} text="SOSTENGONO E GUIDANO" bg={C.blue} fg="#fff" size={36} rot={3} />
        <Tag t0={weakAt} at={[280, 1120]} text="DEBOLI" bg={C.red} fg="#fff" size={56} />
        <Tag t0={shoeAt} at={[740, 1180]} text="CHIUSI IN UNA SCARPA" bg={C.ink} fg="#fff" size={36} rot={2} />
      </Cream>
    );
  },
  // 4 · il carico finisce sulla parte che fa male
  ({a}) => {
    const t = useT();
    const hotAt = f1('carico', a);
    const X = 540;
    const Y = 700;
    const S = 0.95;
    return (
      <Cream>
        <BigSign t0={a + 0.05} top={90} size={60} bg={C.ink}>QUANDO LAVORANO POCO…</BigSign>
        <Svg>
          <FootTop x={X} y={Y} s={S} valgus={1} sole heatBad={prog(t, hotAt, hotAt + 0.6)} />
        </Svg>
        <Tag t0={hotAt + 0.3} at={[820, 430]} to={fp(X, Y, S, 104, 362)} text="TUTTO IL CARICO QUI" bg={C.red} fg="#fff" size={40} rot={3} />
        <Tag t0={f1('fa male', a)} at={[540, 1190]} text="PROPRIO DOVE FA MALE" bg="#fff" size={46} />
      </Cream>
    );
  },
  // 5 · 1: risvegliare i muscoli del piede, a piedi nudi
  ({a}) => {
    const t = useT();
    const s1 = f1('1', a + 1.5);
    const arch = repH(t, s1 + 0.3, 2.2, 0, 1);
    return (
      <Cream>
        <Tag t0={a + 0.1} t1={s1 - 0.05} at={[540, 300]} text="PARTIAMO DA 3 COSE" bg={C.blue} fg="#fff" size={58} />
        <StepCard n="1" title="Muscoli del piede" sub="a piedi nudi" t0={s1} />
        <Svg>
          <g opacity={prog(t, s1, s1 + 0.4)}>
            <FootSide x={360} y={1180} s={1.05} arch={arch} footGlow={arch} />
          </g>
        </Svg>
        <Tag t0={s1 + 0.6} at={[790, 560]} text="PIEDE CORTO" bg={C.blue} fg="#fff" size={48} rot={3} />
        <Tag t0={f1('nudi', a)} at={[790, 680]} text="DITA RILASSATE" bg="#fff" size={38} rot={-2} />
      </Cream>
    );
  },
  // 6 · 2: caviglia e polpaccio (la ragazza fa i sollevamenti sui polpacci)
  ({a, b}) => {
    const t = useT();
    const up = repH(t, a + 0.4, 1.6, 0, 1);
    return (
      <Gym a={a} b={b} girl={{heelUp: up, quads: 0.3 * up, smile: 0.6}}>
        <StepCard n="2" title="Caviglia e polpaccio" sub="sollevamenti sui polpacci" t0={a + 0.05} />
        <Tag t0={f1('caviglia', a)} at={[810, 560]} text="CAVIGLIA STABILE" bg={C.blue} fg="#fff" size={40} rot={3} />
        <Tag t0={f1('polpaccio', a)} at={[810, 680]} text="POLPACCI FORTI" bg="#fff" size={40} rot={-2} />
      </Gym>
    );
  },
  // 7 · 3: distribuire il peso quando cammini, fai squat o affondi
  ({a}) => {
    const t = useT();
    const X = 330;
    const Y = 760;
    const S = 0.72;
    return (
      <Cream>
        <StepCard n="3" title="Distribuire il peso" sub="tre punti d'appoggio" t0={a + 0.05} />
        <Svg>
          <FootTop x={X} y={Y} s={S} valgus={0.7} sole tripod={prog(t, f1('distribuire', a), f1('distribuire', a) + 0.6)} />
        </Svg>
        <Tag t0={f1('cammini', a)} at={[810, 560]} text="CAMMINI" icon="ok" size={46} />
        <Tag t0={f1('squat', a)} at={[810, 720]} text="SQUAT" icon="ok" size={46} />
        <Tag t0={f1('affondi', a)} at={[810, 880]} text="AFFONDI" icon="ok" size={46} />
      </Cream>
    );
  },
  // 8 · obiettivo realistico
  ({a}) => (
    <Paper>
      <BigSign t0={a + 0.05} top={110} size={64} bg={C.blue}>OBIETTIVO REALISTICO</BigSign>
      <ChipList top={420} items={[{txt: 'Piede più forte', at: f1('piede più forte', a)}, {txt: 'Meno fastidio', at: f1('meno fastidio', a)}, {txt: 'Ti alleni senza pensarci', at: f1('tornare', a)}]} />
    </Paper>
  ),
  // 9 · CTA
  ({a}) => {
    const w = f1('scrivimi', a);
    return (
      <Paper>
        <KeywordCTA t0={w - 0.1} word="ANALISI" />
        <Handle t0={w + 0.6} top={700} />
        <Sparkles t0={w} x={540} y={420} n={14} />
        <Tag t0={f1('partiamo', a)} at={[540, 1020]} text="PARTIAMO DA COME CAMMINI 👣" bg={C.ink} fg="#fff" size={40} />
      </Paper>
    );
  },
];

export const CloneG1: React.FC = () => <CloneShell data={g1 as Data} cues={q1 as Cue[]} scenes={G1S} src="clone/g1_alluce.mp4" audio="clone/g1_alluce_mix.wav" W={W1} />;
export const CLONE27_DUR = {g1: Math.ceil((g1 as Data).dur * 30)};
export {OUT};
