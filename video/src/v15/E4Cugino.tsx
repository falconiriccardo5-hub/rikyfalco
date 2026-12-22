/**
 * "Tuo cugino dice" · identità: FUMETTO. Viola pieno, retino a puntini, nuvolette, timbri, contorni neri.
 * Niente viaggi di camera: si cambia vignetta (tagli storti con il bordo bianco), e l'inquadratura si inclina sulle battute.
 * sudi = la parola gocciola · due mesi = la tessera · tanto tempo fa = la foto ingiallisce · davanti a tutti = le nuvolette si moltiplicano ·
 * buttare via = il foglio si accartoccia (e si riapre su "fatto bene") · un altro asso = la carta si gira e riempie lo schermo ·
 * raffreddarti = il termometro scende e l'aria si raffredda · da soli = la parola resta sola · cambia discorso = le lettere girano come un tabellone.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile} from 'remotion';
import {gp} from '../v14/gs';
import {BIG, Big, Box, CamKey, Clone, Cut, Fonts, Say, Stage, THINK, TXT, V, Vis, bump, lerp, mix, useT} from './ed';
import dat from '../clone/n3_cugino.json';

export const E4_DUR = Math.ceil(dat.dur * 30);
const C = 'ed/cugino/', CL = C + 'clone.webm', DEEP = '#2B1266', PALE = '#EFE7FF';
const CAM: CamKey[] = [
  {t: 0, dur: 0, x: 0, y: 0, s: 1.05, r: -1.6},
  {t: 1.2, dur: 0.3, x: 0, y: 0, s: 1.08, r: 1.8, ease: 'back.out(2)'},
  {t: 2.26, dur: 0.14, x: 0, y: 0, s: 1.14, r: -2.6},
  {t: 2.98, dur: 0.3, x: 0, y: 0, s: 1, r: 0},
  {t: 7.2, dur: 0.3, x: 0, y: 0, s: 1.07, r: 2},
  {t: 8.5, dur: 0.3, x: 0, y: 0, s: 1.05, r: -1.6},
  {t: 9.42, dur: 0.3, x: 0, y: 0, s: 1, r: 0},
  {t: 12.62, dur: 0.4, x: 0, y: 0, s: 1.05, r: 1.4},
  {t: 14.5, dur: 0.4, x: 0, y: 0, s: 1, r: 0},
  {t: 24.7, dur: 0.3, x: 0, y: 0, s: 1.03, r: 0},
  {t: 28.2, dur: 0.3, x: 0, y: 0, s: 1, r: 0},
  {t: 32.5, dur: 0.3, x: 0, y: 0, s: 1.06, r: -1.8},
  {t: 34.18, dur: 0.3, x: 0, y: 0, s: 1, r: 0},
];
const INK = '#120A24';

/** vignetta: entra con un taglio storto dal bordo bianco */
type Kind = 'dx' | 'sx' | 'su' | 'botto';
const clipOf = (k: Kind, p: number, cx = 540, cy = 960) => {
  if (p >= 1) return undefined;
  const q = p * 1560 - 240, y = p * 2420 - 250;
  if (k === 'dx') return `polygon(0 0, ${q + 240}px 0, ${q - 240}px 1920px, 0 1920px)`;
  if (k === 'sx') return `polygon(1080px 0, ${1080 - q + 240}px 0, ${1080 - q - 240}px 1920px, 1080px 1920px)`;
  if (k === 'su') return `polygon(0 1920px, 0 ${1920 - y + 240}px, 1080px ${1920 - y - 240}px, 1080px 1920px)`;
  const R = p * 2100;
  return `polygon(${Array.from({length: 28}, (_, i) => { const a = i / 28 * Math.PI * 2, r = R * (i % 2 ? 0.66 : 1); return `${cx + Math.cos(a) * r}px ${cy + Math.sin(a) * r}px`; }).join(',')})`;
};
const Panel: React.FC<{from: number; to: number; k?: Kind; bg: string; dots?: string; cx?: number; cy?: number; children: React.ReactNode}> = ({from, to, k = 'dx', bg, dots, cx, cy, children}) => {
  const t = useT();
  if (t < from || t >= to) return null;
  const p = from <= 0 ? 1 : gp(t, from + 0.04, 0.34, 'power2.inOut'), q = from <= 0 ? 1 : gp(t, from, 0.32, 'power2.inOut');
  return (
    <>
      {q < 1 || p < 1 ? <AbsoluteFill style={{background: '#fff', clipPath: clipOf(k, Math.max(q, 0.0001), cx, cy)}} /> : null}
      <AbsoluteFill style={{clipPath: clipOf(k, p, cx, cy)}}>
        <div style={{position: 'absolute', inset: -90, background: bg}} />
        {dots ? <div style={{position: 'absolute', inset: -90, backgroundImage: `radial-gradient(circle, ${dots} 0 30%, transparent 32%)`, backgroundSize: '46px 46px', backgroundPosition: `${t * 14}px ${t * 9}px`, WebkitMaskImage: 'linear-gradient(200deg,#000 4%,transparent 46%,transparent 62%,#000 118%)', maskImage: 'linear-gradient(200deg,#000 4%,transparent 46%,transparent 62%,#000 118%)'}} /> : null}
        {children}
      </AbsoluteFill>
    </>
  );
};

/** nuvoletta da fumetto: la coda punta a (tx,ty), rispetto al suo angolo in alto a sinistra */
const Bubble: React.FC<{x: number; y: number; w: number; h: number; at: number; tx: number; ty: number; rot?: number; s?: string; size?: number; color?: string; fill?: string; out?: number; children?: React.ReactNode}> = ({x, y, w, h, at, tx, ty, rot = 0, s, size = 130, color = INK, fill = '#fff', out, children}) => {
  const t = useT();
  const p = gp(t, at, 0.3, 'back.out(2.4)') * (out ? 1 - gp(t, out, 0.14, 'power2.in') : 1);
  if (p <= 0) return null;
  const bx = Math.max(90, Math.min(w - 90, tx)), up = ty < 0, by = up ? 14 : h - 14;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transformOrigin: `${tx}px ${ty}px`, transform: `scale(${p}) rotate(${rot}deg)`, filter: 'drop-shadow(16px 22px 0 rgba(18,10,36,.32))'}}>
      <svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}>
        <rect x={0} y={0} width={w} height={h} rx={Math.min(h * 0.42, 110)} fill={fill} stroke={INK} strokeWidth={13} />
        <path d={`M${bx - 48} ${by} L${tx} ${ty} L${bx + 48} ${by}`} fill={fill} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        <rect x={bx - 56} y={up ? 7 : h - 40} width={112} height={33} fill={fill} />
      </svg>
      {s ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: size, lineHeight: 1.02, textAlign: 'center', color, whiteSpace: 'pre'}}>{s}</div> : null}
      {children}
    </div>
  );
};
/** timbro */
const Stamp: React.FC<{x: number; y: number; s: string; at: number; size?: number; rot?: number; c?: string}> = ({x, y, s, at, size = 210, rot = -9, c = V.red}) => {
  const p = gp(useT(), at, 0.13, 'power3.in');
  return p > 0 ? <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.7, 1, p)})`, opacity: Math.min(1, p * 1.6), fontFamily: BIG, fontSize: size, lineHeight: 1, color: c, border: `${size * 0.075}px solid ${c}`, borderRadius: size * 0.16, padding: `${size * 0.1}px ${size * 0.2}px ${size * 0.17}px`, background: 'rgba(255,255,255,.93)', whiteSpace: 'nowrap', boxShadow: '18px 26px 0 rgba(18,10,36,.28)'}}>{s}</div> : null;
};

/* 1 · te lo dico io */
const Hook: React.FC = () => {
  const t = useT();
  const wag = Math.sin(t * 15) * (bump(t, 0.5, 0.3) + bump(t, 1.6, 0.35) + bump(t, 2.4, 0.2)) * 2.4;
  return (
    <>
      <Cut src={C + 'dito.webp'} x={100} y={520} w={930} float={5} origin="45% 90%" tr={`rotate(${wag}deg)`} />
      <Bubble x={100} y={175} w={880} h={290} at={-0.5} out={1.1} tx={500} ty={400} rot={-2} s="TE LO DICO IO!" size={152} color={V.violet} />
      <Bubble x={90} y={175} w={900} h={290} at={1.22} tx={490} ty={400} rot={2}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontFamily: BIG, fontSize: 162, lineHeight: 1, color: INK}}><span>SE NON</span><span style={{color: V.violet, transform: `scale(${1 + 0.18 * bump(t, 1.7, 0.12)})`}}>SUDI</span></div>
        <svg width={900} height={300} style={{position: 'absolute', overflow: 'visible'}}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = 1.62 + i * 0.11, d = t - a; if (d < 0) return null; const y = 222 + 1500 * d * d, r = Math.min(1, d * 7) * (20 + (i * 7) % 12); return <path key={i} d={`M${560 + (i * 131) % 270} ${y - r * 1.9} q${r * 1.25} ${r * 1.6} 0 ${r * 2.7} q${-r * 1.25} ${-r * 1.1} 0 ${-r * 2.7}`} fill="#9FD8FF" stroke={INK} strokeWidth={7} />; })}
        </svg>
      </Bubble>
      <Stamp x={540} y={1210} s="NON VALE!" at={2.2} size={200} />
    </>
  );
};

/* 2 · la tessera: due mesi, tanto tempo fa */
const Card2: React.FC = () => {
  const t = useT();
  const old = gp(t, 5.9, 0.55, 'power2.inOut');
  const inn = gp(t, 4.3, 0.4, 'back.out(1.5)');
  const cous = 1 - gp(t, 4.24, 0.24, 'power2.in');
  return (
    <>
      <Vis a={3.0} b={4.34}><Say y={230} size={112} ws={[{w: 'Lo', at: 3.1}, {w: 'dice', at: 3.26}, {w: 'tuo', at: 3.42}]} /><Big s="CUGINO" at={3.6} size={370} y={345} color={V.violet} fade={0.3} /></Vis>
      {cous > 0 ? <Cut src={C + 'dito.webp'} x={190} y={lerp(1500, 790, gp(t, 3.4, 0.4, 'back.out(1.4)') * cous)} w={800} float={4} /> : null}
      <Vis a={4.3} b={5.9}><Say y={250} size={100} ws={[{w: 'che', at: 4.36}, {w: 'ha', at: 4.42}, {w: 'fatto', at: 4.48}, {w: 'palestra', at: 4.66, pill: true}]} /></Vis>
      <Vis a={5.84} b={7.4}><div style={{position: 'absolute', left: 0, width: 1080, top: 240, textAlign: 'center', fontFamily: THINK, fontStyle: 'italic', fontSize: 138, color: '#5B4630', opacity: gp(t, 5.92, 0.3)}}>tanto tempo fa…</div></Vis>
      {inn > 0 ? <div style={{position: 'absolute', left: 80, top: 560, width: 920, height: 1000, transform: `translateX(${(1 - inn) * 1200}px) rotate(${lerp(-4, 5, old) + (1 - inn) * 16}deg) scale(${1 - old * 0.14})`, filter: `sepia(${old * 0.95}) brightness(${1 - old * 0.12}) contrast(${1 - old * 0.14})`, borderRadius: 60, background: '#fff', border: `13px solid ${INK}`, boxSizing: 'border-box', overflow: 'hidden', boxShadow: '26px 36px 0 rgba(18,10,36,.3)'}}>
        <div style={{height: 160, background: V.violet, color: '#fff', fontFamily: BIG, fontSize: 104, lineHeight: '150px', textAlign: 'center'}}>TESSERA PALESTRA</div>
        <div style={{position: 'absolute', left: 50, top: 210, width: 360, height: 470, borderRadius: 34, overflow: 'hidden', background: '#CDB8F6', border: `9px solid ${INK}`, boxSizing: 'border-box'}}><Img src={staticFile(C + 'dito.webp')} style={{position: 'absolute', left: -190, top: 14, width: 1000, maxWidth: 'none'}} /></div>
        <div style={{position: 'absolute', left: 450, top: 214, fontFamily: TXT, fontWeight: 800, fontSize: 46, color: '#7D7396', lineHeight: 1.35}}>Nome<br /><span style={{color: INK, fontWeight: 900, fontSize: 66}}>Il cugino</span></div>
        <div style={{position: 'absolute', left: 450, top: 408, fontFamily: TXT, fontWeight: 800, fontSize: 46, color: '#7D7396'}}>Esperienza</div>
        <div style={{position: 'absolute', left: 442, top: 440, fontFamily: BIG, fontSize: 160, lineHeight: 1.35, color: V.red, transformOrigin: '0 60%', transform: `scale(${lerp(2.2, 1, gp(t, 5.0, 0.16, 'power3.in'))})`, opacity: gp(t, 5.0, 0.08), whiteSpace: 'nowrap'}}>2 MESI</div>
        <div style={{position: 'absolute', left: 50, right: 50, top: 760, display: 'flex', gap: 14}}>{Array.from({length: 12}, (_, i) => <div key={i} style={{flex: 1, height: 130, borderRadius: 14, border: `7px solid ${INK}`, background: i < 2 && t > 5.06 + i * 0.12 ? V.violet : '#fff'}} />)}</div>
      </div> : null}
      {old > 0 ? <AbsoluteFill style={{background: `radial-gradient(70% 55% at 50% 52%, transparent 40%, rgba(74,48,18,${0.5 * old}))`, opacity: 0.85 + 0.15 * Math.sin(t * 47)}} /> : null}
    </>
  );
};

/* 3 · davanti a tutti, e Marta ci crede */
const EVERY = [[60, 520, 470, 1.0, -5], [560, 660, 460, 1.0, 4], [50, 870, 420, 0.9, 3], [610, 1010, 420, 0.9, -4], [120, 1210, 460, 1, -3], [590, 1350, 440, 0.95, 5], [60, 1560, 440, 0.95, 4], [560, 1690, 460, 1, -3]] as const;
const All: React.FC = () => {
  const t = useT();
  return (
    <>
      <Say y={215} size={104} color="#fff" x={20} w={1040} ws={[{w: 'Ma', at: 7.24}, {w: 'lo', at: 7.3}, {w: 'dice', at: 7.38}, {w: 'davanti', at: 7.52, br: true}, {w: 'a', at: 7.82}, {w: 'tutti', at: 7.94, pill: true}]} />
      {EVERY.map(([x, y, w, k, r], i) => <Bubble key={i} x={x} y={y} w={w} h={190} at={7.38 + i * 0.12} tx={i % 2 ? w - 60 : 60} ty={255} rot={r} s={i % 3 === 1 ? 'NON VALE!' : i % 3 === 2 ? 'EH SÌ!' : 'SE NON SUDI…'} size={(i % 3 === 0 ? 78 : 104) * k} color={i % 3 === 1 ? V.red : INK} />)}
    </>
  );
};
const Believe: React.FC = () => {
  const t = useT();
  return (
    <>
      <Say y={215} size={112} ws={[{w: 'e', at: 8.5}, {w: 'Marta', at: 8.6, c: V.violet}]} />
      <Big s="CI CREDE" at={8.9} size={296} y={340} color={V.ink} fade={0.24} />
      <Cut src={C + 'marta.webp'} x={130} y={lerp(1500, 700, gp(t, 8.52, 0.34, 'back.out(1.2)'))} w={840} float={4} />
    </>
  );
};

/* 4 · buttare via un allenamento fatto bene */
const Bin: React.FC = () => {
  const t = useT();
  const cr = gp(t, 10.28, 0.34, 'power2.inOut') * (1 - gp(t, 11.06, 0.34, 'back.out(1.3)'));
  const N = 22;
  const poly = cr > 0.02 ? `polygon(${Array.from({length: N}, (_, i) => {
    const a = i / N * Math.PI * 2, sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    const ball = 0.74 + 0.16 * Math.sin(i * 5.3 + Math.floor(t * 12)), r = lerp(sq, ball, cr);
    return `${50 + Math.cos(a) * r * 50}% ${50 + Math.sin(a) * r * 50}%`;
  }).join(',')})` : undefined;
  const dang = cr * Math.sin(t * 13) * 8;
  return (
    <>
      <Vis a={9.4} b={11.06}><Say y={215} size={104} x={20} w={1040} ws={[{w: 'E', at: 9.5}, {w: 'rischia', at: 9.96, c: V.red}, {w: 'di', at: 10.2}, {w: 'buttare', at: 10.3, br: true, pill: true, c: V.red}, {w: 'via', at: 10.62}]} /></Vis>
      <Vis a={11.02} b={13.0}><Say y={230} size={104} ws={[{w: 'un', at: 11.04}, {w: 'allenamento', at: 11.1}]} /></Vis>
      <svg width={1080} height={1920} style={{position: 'absolute', transform: `translateY(${(1 - gp(t, 9.9, 0.3, 'back.out(1.6)')) * 700 + gp(t, 11.06, 0.3, 'power2.in') * 760}px)`}}>
        <path d="M330 1380 L750 1380 L700 1840 L380 1840 Z" fill={V.violet} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
        {[430, 540, 650].map((x) => <line key={x} x1={x} y1={1450} x2={540 + (x - 540) * 0.8} y2={1780} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
        <rect x={296} y={1330} width={488} height={64} rx={26} fill="#fff" stroke={INK} strokeWidth={14} />
      </svg>
      <div style={{position: 'absolute', left: 190, top: 480, width: 700, height: 940, transform: `translateY(${cr * 90}px) rotate(${dang - 2}deg) scale(${lerp(1, 0.44, cr)})`, filter: 'drop-shadow(22px 30px 0 rgba(18,10,36,.28))'}}>
        <div style={{position: 'absolute', inset: 0, background: cr > 0.1 ? 'repeating-conic-gradient(from 20deg at 46% 54%, #fff 0 17deg, #DCD3EE 17deg 31deg, #F6F2FF 31deg 52deg)' : '#fff', clipPath: poly, border: cr > 0.02 ? undefined : `12px solid ${INK}`, borderRadius: cr > 0.02 ? 0 : 34, boxSizing: 'border-box'}}>
          <div style={{opacity: 1 - cr * 0.8, padding: '46px 54px'}}>
            <div style={{fontFamily: BIG, fontSize: 96, lineHeight: 1.1, color: V.violet, whiteSpace: 'nowrap'}}>ALLENAMENTO</div>
            {['Squat', 'Spinta', 'Tirata'].map((s, i) => { const k = gp(t, 9.56 + i * 0.1, 0.2, 'back.out(2)'); return <div key={s} style={{display: 'flex', alignItems: 'center', gap: 34, marginTop: 52, fontFamily: TXT, fontWeight: 900, fontSize: 82, letterSpacing: -3, color: INK}}><div style={{width: 104, height: 104, borderRadius: 26, border: `10px solid ${INK}`, background: k > 0.5 ? V.violet : '#fff', boxSizing: 'border-box'}}><svg viewBox="0 0 80 80" style={{transform: `scale(${k})`}}><path d="M16 42 L34 60 L66 20" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></svg></div>{s}</div>; })}
          </div>
        </div>
      </div>
      <Stamp x={540} y={1360} s="FATTO BENE" at={11.46} size={190} rot={-7} c={V.violet} />
    </>
  );
};

/* 5 · un altro asso: la carta si gira e diventa lo schermo */
const Ace: React.FC = () => {
  const t = useT();
  const Y0 = 430, cx = 305, cy = 567 + Y0;
  const f1 = gp(t, 13.9, 0.26, 'power2.inOut'), g = gp(t, 14.5, 0.48, 'power3.inOut');
  const ang = f1 * 180 + g * 180, front = Math.cos((ang * Math.PI) / 180);
  const w = lerp(134, 1180, g), h = lerp(202, 2060, g), x = lerp(cx, 540, g), y = lerp(cy, 960, g);
  const show = f1 > 0;
  const suit = (s: number) => <svg width={s} height={s} viewBox="0 0 100 100"><path d="M50 6 C62 30 92 42 92 64 C92 82 70 86 58 72 L66 96 L34 96 L42 72 C30 86 8 82 8 64 C8 42 38 30 50 6Z" fill={V.violet} /></svg>;
  return (
    <>
      <Vis a={12.6} b={14.7}><Say y={190} size={96} color="#fff" x={20} w={1040} ws={[{w: 'Il', at: 12.72}, {w: 'cugino', at: 12.9}, {w: 'però', at: 13.16}, {w: 'ha', at: 13.38, br: true}, {w: 'un', at: 13.8}, {w: 'altro', at: 13.9}, {w: 'asso', at: 14.04, pill: true, c: V.ink}]} /></Vis>
      <Cut src={C + 'asso.webp'} x={0} y={Y0} w={1080} float={0} tr={`translateX(${(1 - gp(t, 12.66, 0.4, 'back.out(1.2)')) * -900}px)`} />
      {show ? <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${lerp(1.5, 0, g)}deg) scaleX(${Math.max(0.03, Math.abs(front))})`, background: '#fff', borderRadius: lerp(12, 70, g), boxShadow: '0 20px 90px rgba(18,10,36,.45)', overflow: 'hidden'}}>
        {(ang >= 90 && ang < 270) ? <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: BIG, fontSize: h * 0.5, lineHeight: 0.95, color: V.violet}}>A{suit(h * 0.26)}</div> : null}
        {ang >= 270 ? <div style={{position: 'absolute', inset: 0, background: PALE, boxShadow: `inset 0 0 0 ${lerp(6, 40, g)}px #fff`}} /> : null}
      </div> : null}
      {t > 14.94 ? <>
        <div style={{position: 'absolute', left: 74, top: 110, fontFamily: BIG, fontSize: 170, lineHeight: 0.95, color: V.violet, textAlign: 'center', opacity: gp(t, 14.96, 0.16)}}>A<br />{suit(104)}</div>
        <div style={{position: 'absolute', right: 74, bottom: 110, fontFamily: BIG, fontSize: 170, lineHeight: 0.95, color: V.violet, textAlign: 'center', transform: 'rotate(180deg)', opacity: gp(t, 14.96, 0.16)}}>A<br />{suit(104)}</div>
        <Say y={560} size={124} ws={[{w: 'E', at: 15.04}, {w: 'i', at: 15.2}]} />
        <Big s="DOLORI" at={15.28} size={390} y={650} color={V.red} fade={0.3} letter={(i) => ({transform: `rotate(${Math.sin(t * 38 + i * 2) * 2.2}deg)`})} />
        <Say y={1120} size={118} ws={[{w: 'del', at: 15.54}, {w: 'giorno', at: 15.68}, {w: 'dopo?', at: 15.84, pill: true}]} />
      </> : null}
    </>
  );
};

/* 6 · il sudore serve a raffreddarti; dipende da tre cose */
const Badge: React.FC<{x: number; y: number; at: number; s: string; rot: number; c: string; children: React.ReactNode}> = ({x, y, at, s, rot, c, children}) => {
  const p = gp(useT(), at, 0.34, 'back.out(2.2)');
  return p > 0 ? <div style={{position: 'absolute', left: x, top: y, width: 320, transform: `scale(${p}) rotate(${rot + (1 - p) * 50}deg)`, filter: 'drop-shadow(14px 20px 0 rgba(18,10,36,.3))'}}>
    <div style={{height: 320, borderRadius: 170, background: c, border: '16px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
    <div style={{margin: '-52px auto 0', position: 'relative', width: 'fit-content', background: INK, color: '#fff', fontFamily: BIG, fontSize: 82, lineHeight: 1, padding: '10px 26px 18px', borderRadius: 20}}>{s}</div>
  </div> : null;
};
const Cool: React.FC = () => {
  const t = useT();
  const c = gp(t, 17.95, 0.75, 'power2.inOut');
  const lv = 1 - c * 0.76;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 30%, #FFD9A8, #F2A15C)', opacity: 1 - c}} />
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 30%, #EAF7FF, #A9D8F6)', opacity: c * (1 - gp(t, 18.86, 0.3))}} />
      <Vis a={16.6} b={18.95}>
        <Say y={200} size={96} ws={[{w: 'Il', at: 16.8}, {w: 'sudore', at: 17.0, pill: true}, {w: 'serve', at: 17.24}, {w: 'soprattutto', at: 17.44, br: true}, {w: 'a', at: 17.86}]} />
        <Big s="RAFFREDDARTI" at={18.02} size={182} y={430} color={V.violet} fade={0.35} />
        <svg width={1080} height={1920} style={{position: 'absolute', transform: `scale(${gp(t, 16.95, 0.35, 'back.out(1.5)')})`, transformOrigin: '540px 850px'}}>
          <rect x={150} y={780} width={800} height={120} rx={60} fill="#fff" stroke={INK} strokeWidth={14} />
          <circle cx={190} cy={840} r={104} fill={mix('#E5484D', '#3FA7E8', c)} stroke={INK} strokeWidth={14} />
          <rect x={200} y={808} width={lerp(60, 716, lv)} height={64} rx={32} fill={mix('#E5484D', '#3FA7E8', c)} />
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={370 + i * 100} y1={786} x2={370 + i * 100} y2={i % 2 ? 816 : 836} stroke={INK} strokeWidth={9} />)}
        </svg>
      </Vis>
      <Vis a={18.86} b={22.0}>
        <Big s="DIPENDE" at={18.92} size={330} y={150} color="#FFFFFF" fade={0.45} />
        <Badge x={36} y={600} at={19.36} s="CALDO" rot={-7} c="#FFC93C"><svg width={210} height={210} viewBox="0 0 100 100" style={{transform: `rotate(${t * 40}deg)`}}>{Array.from({length: 8}, (_, i) => <line key={i} x1={50} y1={6} x2={50} y2={20} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 45} 50 50)`} />)}<circle cx={50} cy={50} r={20} fill="#fff" stroke={INK} strokeWidth={6} /></svg></Badge>
        <Badge x={380} y={520} at={20.16} s="VESTITI" rot={3} c="#CDB8F6"><svg width={210} height={210} viewBox="0 0 100 100"><path d="M34 14 L12 28 L20 46 L30 41 L30 86 L70 86 L70 41 L80 46 L88 28 L66 14 C60 24 40 24 34 14Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg></Badge>
        <Badge x={724} y={600} at={21.02} s="DA TE" rot={8} c="#7FD6C2"><svg width={210} height={210} viewBox="0 0 100 100"><circle cx={50} cy={34} r={18} fill="#fff" stroke={INK} strokeWidth={6} /><path d="M16 90 C16 62 34 58 50 58 C66 58 84 62 84 90Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg></Badge>
      </Vis>
      <Clone src={CL} at={16.7} w={1080} x={10} />
    </>
  );
};

/* 7 · i dolori, da soli, non dicono */
const Alone: React.FC = () => {
  const t = useT();
  const inn = gp(t, 23.0, 0.35, 'back.out(1.4)');
  const a = (Math.sin(t * 5.1) * 0.55 + Math.sin(t * 8.7 + 1) * 0.38 + Math.sin(t * 21) * 0.07) * 74;
  const pt = (d: number, r: number) => `${540 + Math.sin((d * Math.PI) / 180) * r} ${1330 - Math.cos((d * Math.PI) / 180) * r}`;
  return (
    <>
      <Vis a={21.5} b={22.46} out={0.06}><Say y={560} size={124} ws={[{w: 'E', at: 21.68}, {w: 'i', at: 21.78}]} /><Big s="DOLORI" at={21.84} size={390} y={650} color={V.red} fade={0.3} /></Vis>
      <Vis a={22.4} b={23.1}><Say y={900} size={74} ws={[{w: 'da', at: 22.44}, {w: 'soli', at: 22.56}]} /></Vis>
      {inn > 0 ? <>
        <Say y={225} size={100} x={10} w={1060} ws={[{w: 'non', at: 23.14, pill: true, c: V.red}, {w: 'dicono', at: 23.24}, {w: 'se', at: 23.56}, {w: 'stai', at: 23.7}]} />
        <Big s="MIGLIORANDO" at={23.8} size={200} y={375} color={V.violet} fade={0.3} />
        <svg width={1080} height={1920} style={{position: 'absolute', transformOrigin: '540px 1330px', transform: `scale(${inn})`, filter: 'drop-shadow(20px 28px 0 rgba(18,10,36,.22))'}}>
          <path d={`M${pt(-86, 470)} A470 470 0 0 1 ${pt(86, 470)} L${pt(86, 250)} A250 250 0 0 0 ${pt(-86, 250)} Z`} fill="#fff" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
          {[-86, -28.7, 28.7].map((d, i) => <path key={i} d={`M${pt(d + 3, 446)} A446 446 0 0 1 ${pt(d + 54.3, 446)} L${pt(d + 54.3, 274)} A274 274 0 0 0 ${pt(d + 3, 274)} Z`} fill={['#D9CCF5', '#B79AEE', V.violet][i]} />)}
          <g transform={`rotate(${a} 540 1330)`}><path d="M520 1330 L540 900 L560 1330Z" fill={INK} /></g>
          <circle cx={540} cy={1330} r={62} fill={INK} /><text x={540} y={1364} textAnchor="middle" fontFamily="Anton" fontSize={92} fill="#fff">?</text>
        </svg>
      </> : null}
    </>
  );
};

/* 8 · tre cose: tre vignette */
const Three: React.FC = () => {
  const t = useT();
  const rows = [{at: 25.46, s: 'CARICHI', c: '#CDB8F6', y: 470}, {at: 26.54, s: 'RIPETIZIONI', c: '#FFC93C', y: 950}, {at: 27.5, s: 'TECNICA', c: '#7FD6C2', y: 1430}];
  const n = Math.min(10, 8 + Math.floor(Math.max(0, t - 26.62) / 0.2));
  return (
    <>
      <Say y={150} size={96} color="#fff" ws={[{w: 'Guarda', at: 24.78}]} />
      <Big s="TRE COSE" at={25.06} size={236} y={225} color="#FFFFFF" fade={0.55} />
      {rows.map((r, i) => {
        const p = gp(t, r.at - 0.06, 0.32, 'back.out(1.3)');
        if (p <= 0) return null;
        const sl = i % 2 ? 26 : -26;
        return (
          <div key={r.s} style={{position: 'absolute', left: -20, top: r.y, width: 1120, height: 450, transform: `translateX(${(1 - p) * 1200 * (i % 2 ? 1 : -1)}px)`, filter: 'drop-shadow(0 18px 0 rgba(18,10,36,.3))'}}>
            <div style={{position: 'absolute', inset: 0, background: '#fff', clipPath: `polygon(0 ${26 + sl}px, 100% ${26 - sl}px, 100% ${424 - sl}px, 0 ${424 + sl}px)`}} />
            <div style={{position: 'absolute', inset: 0, background: r.c, clipPath: `polygon(0 ${44 + sl}px, 100% ${44 - sl}px, 100% ${406 - sl}px, 0 ${406 + sl}px)`}}>
              <div style={{position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.5) 0 28%, transparent 30%)', backgroundSize: '40px 40px'}} />
              {i === 0 ? <Img src={staticFile('ed/squat/manubrio.webp')} style={{position: 'absolute', left: 610, top: 110, width: 480, transform: `rotate(${-7 + 10 * bump(t, r.at + 0.2, 0.1)}deg)`}} /> : null}
              {i === 1 ? <div style={{position: 'absolute', left: 726, top: 62, width: 300, textAlign: 'center', fontFamily: BIG, fontSize: 270, lineHeight: 1.2, color: INK, transform: `scale(${1 + 0.18 * Math.max(0, 1 - ((Math.max(0, t - 26.62) % 0.2) / 0.1)) * (n < 10 ? 1 : 0)})`}}>{n}</div> : null}
              {i === 2 ? <Img src={staticFile('ed/squat/ok_f/084.webp')} style={{position: 'absolute', left: 580, top: -240, width: 420}} /> : null}
              <div style={{position: 'absolute', left: 64, top: i === 1 ? 138 : 122, fontFamily: BIG, fontSize: i === 1 ? 150 : 176, lineHeight: 1.1, color: INK}}>{r.s}</div>
            </div>
            <div style={{position: 'absolute', left: 60, top: 14, width: 96, height: 96, borderRadius: 60, background: V.violet, border: '9px solid #fff', color: '#fff', fontFamily: BIG, fontSize: 60, lineHeight: '90px', textAlign: 'center', boxSizing: 'content-box'}}>{i + 1}</div>
          </div>
        );
      })}
    </>
  );
};

/* 9 · il diario */
const Diary: React.FC = () => {
  const t = useT();
  const z = gp(t, 29.7, 0.45, 'power3.inOut'), s = 1.04 + (t - 28.2) * 0.012 + z * 0.42;
  const bars = gp(t, 31.0, 0.4, 'back.out(1.3)');
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '524px 1012px', transform: `translateY(${z * 120}px) scale(${s})`}}><Img src={staticFile(C + 'diario.jpg')} style={{position: 'absolute', left: -20, top: -30, width: 1120, maxWidth: 'none'}} /></div>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(43,18,102,.96) 20%,rgba(43,18,102,.95) 32.5%,transparent 43%)'}} />
      <Vis a={28.3} b={29.86}><Say y={215} size={112} color="#fff" ws={[{w: 'Marta', at: 28.36}, {w: 'apre', at: 28.76}, {w: 'il', at: 28.96, br: true}, {w: 'diario', at: 29.06, pill: true}]} /></Vis>
      <Vis a={29.84} b={33}><Big s="+2 CHILI" at={29.9} size={320} y={150} color="#FFFFFF" fade={0.6} /><Say y={505} size={78} color="#fff" x={10} w={1060} ws={[{w: 'in', at: 30.52}, {w: 'più', at: 30.84}, {w: 'di', at: 30.98}, {w: 'tre', at: 31.12}, {w: 'settimane', at: 31.36}, {w: 'fa', at: 31.74}]} /></Vis>
      {bars > 0 ? <div style={{position: 'absolute', left: 60, top: 1330, width: 960, height: 400, background: '#fff', border: `13px solid ${INK}`, borderRadius: 54, boxSizing: 'border-box', transform: `translateY(${(1 - bars) * 700}px)`, boxShadow: '20px 28px 0 rgba(18,10,36,.4)', padding: '38px 44px', fontFamily: TXT, fontWeight: 900, fontSize: 48, letterSpacing: -1.5, color: INK}}>
        {[{l: '3 settimane fa', v: 8, c: '#CDB8F6', a: 31.12}, {l: 'Oggi', v: 10, c: V.violet, a: 31.5}].map((b) => { const p = gp(t, b.a, 0.4, 'power3.out'); return <div key={b.l} style={{height: 150}}><div>{b.l}</div><div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 8}}><div style={{height: 70, width: 60 + (b.v / 10) * 560 * p, borderRadius: 20, background: b.c}} /><span style={{fontFamily: BIG, fontWeight: 400, fontSize: 72, lineHeight: 1, letterSpacing: 0, opacity: p, whiteSpace: 'nowrap'}}>{b.v} kg</span></div></div>; })}
      </div> : null}
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1762, textAlign: 'center', fontFamily: THINK, fontStyle: 'italic', fontSize: 50, color: '#fff', textShadow: '0 3px 18px #000', opacity: gp(t, 31.3, 0.3)}}>storia di fantasia</div>
    </>
  );
};

/* 10 · cambia discorso */
const Flap: React.FC<{s: string; at: number; y: number; size: number}> = ({s, at, y, size}) => {
  const t = useT();
  const AB = 'QWERTYUIOPASDFGHLZXCVBNM';
  return <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', gap: 9}}>{[...s].map((c, i) => {
    const end = at + 0.16 + i * 0.05, k = Math.floor((t - at) / 0.055), on = t >= at - 0.05, fin = t >= end;
    const ph = fin ? 1 : ((t - at) % 0.055) / 0.055;
    return <div key={i} style={{width: size * 0.58, height: size * 1.16, borderRadius: 16, background: fin ? INK : '#33205E', color: '#fff', fontFamily: BIG, fontSize: size, lineHeight: `${size * 1.12}px`, textAlign: 'center', position: 'relative', overflow: 'hidden', opacity: on ? 1 : 0, transform: `scaleY(${fin ? 1 + 0.08 * bump(t, end, 0.04) : 0.7 + 0.3 * ph})`}}>{fin ? c : AB[Math.abs(k * 7 + i * 5) % AB.length]}<div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 5, background: 'rgba(0,0,0,.5)'}} /></div>;
  })}</div>;
};
const Away: React.FC = () => {
  const t = useT();
  const go = gp(t, 32.5, 1.75, 'none');
  return (
    <>
      <Vis a={32.5} b={34.6}><Say y={165} size={100} ws={[{w: 'Il', at: 32.56}, {w: 'cugino', at: 32.74}]} /></Vis>
      <Flap s="CAMBIA" at={33.02} y={300} size={214} />
      <Flap s="DISCORSO" at={33.3} y={570} size={192} />
      <Cut src={C + 'cambia.webp'} x={lerp(-60, 420, go)} y={830 + Math.abs(Math.sin(t * 8)) * -22} w={640} float={0} tr={`rotate(${Math.sin(t * 8) * 1.8}deg)`} />
      <Bubble x={30} y={880} w={lerp(400, 400, go)} h={210} at={33.44} tx={470} ty={170} rot={-3} s={'Bella giornata,\neh?'} size={62} />
    </>
  );
};

/* 11 · e il tuo cugino cosa dice? */
const End: React.FC = () => {
  const t = useT();
  const bar = gp(t, 35.6, 0.36, 'back.out(1.4)');
  const msg = 'mio cugino dice che…', n = Math.max(0, Math.min(msg.length, Math.floor((t - 35.8) / 0.05)));
  return (
    <>
      <Vis a={34.2} b={35.68}><Say y={200} size={112} color="#fff" ws={[{w: 'E', at: 34.3}, {w: 'il', at: 34.42}, {w: 'tuo', at: 34.5}, {w: 'cugino', at: 34.58, pill: true, c: V.ink}]} /><Big s="COSA DICE?" at={34.9} size={232} y={360} color="#FFFFFF" fade={0.5} /></Vis>
      <Vis a={35.62} b={99}><Say y={210} size={120} color="#fff" ws={[{w: 'Scrivilo', at: 35.68}, {w: 'nei', at: 36.0}]} /><Big s="COMMENTI" at={36.12} size={256} y={370} color="#FFFFFF" fade={0.5} /></Vis>
      <Clone src={CL} at={34.28} w={1080} x={10} />
      <Bubble x={60} y={760} w={420} h={210} at={36.5} tx={120} ty={270} rot={-4} s="“SE NON SUDI…”" size={62} color={V.red} />
      <Bubble x={600} y={790} w={420} h={190} at={36.75} tx={330} ty={255} rot={4} s="“MAI DI SERA!”" size={62} color={V.violet} />
      {bar > 0 ? <div style={{position: 'absolute', left: 60, width: 960, top: 1530, height: 140, borderRadius: 80, background: '#fff', border: `12px solid ${INK}`, boxSizing: 'border-box', transform: `translateY(${(1 - bar) * 500}px)`, display: 'flex', alignItems: 'center', padding: '0 24px 0 44px', fontFamily: TXT, fontWeight: 800, fontSize: 56, letterSpacing: -1.8, color: n ? INK : '#9A90B3', boxShadow: '14px 20px 0 rgba(18,10,36,.35)'}}><span style={{flex: 1, whiteSpace: 'nowrap'}}>{n ? msg.slice(0, n) : 'Commenta…'}{Math.floor(t * 3) % 2 ? <span style={{color: V.violet}}>|</span> : null}</span><div style={{width: 84, height: 84, borderRadius: 50, background: V.violet, transform: `scale(${1 + 0.24 * bump(t, 36.95, 0.08)})`}}><svg viewBox="0 0 84 84"><path d="M42 62 V24 M26 40 L42 23 L58 40" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg></div></div> : null}
      <Box x={0} y={1706} w={1080} o={gp(t, 36.6, 0.4)} style={{textAlign: 'center', fontFamily: TXT, fontWeight: 800, fontSize: 46, letterSpacing: -1, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,.7)'}}>@riccardofalconi_coach</Box>
    </>
  );
};

export const E4Cugino: React.FC = () => (
  <AbsoluteFill style={{background: V.violet}}>
    <Fonts />
    <Stage keys={CAM} shakes={[[2.33, 34], [5.16, 18], [8.98, 14], [10.5, 10], [11.59, 26], [14.96, 18], [25.6, 14], [26.68, 14], [27.64, 14], [29.98, 14]]} bg={V.violet}>
      <Panel from={0} to={3.4} bg={V.violet} dots="rgba(255,255,255,.34)"><Hook /></Panel>
      <Panel from={2.98} to={7.6} k="dx" bg={PALE} dots="rgba(109,59,210,.26)"><Card2 /></Panel>
      <Panel from={7.14} to={8.9} k="botto" bg={DEEP} dots="rgba(255,255,255,.22)"><All /></Panel>
      <Panel from={8.42} to={9.86} k="sx" bg={PALE} dots="rgba(109,59,210,.26)"><Believe /></Panel>
      <Panel from={9.42} to={13.06} k="su" bg="#CDB8F6" dots="rgba(255,255,255,.5)"><Bin /></Panel>
      <Panel from={12.6} to={17.0} k="dx" bg={V.violet} dots="rgba(255,255,255,.34)"><Ace /></Panel>
      <Panel from={16.54} to={21.94} k="su" bg={V.violet} dots="rgba(255,255,255,.34)"><Cool /></Panel>
      <Panel from={21.46} to={25.06} k="sx" bg={PALE}><Alone /></Panel>
      <Panel from={24.62} to={28.62} k="botto" bg={V.violet} dots="rgba(255,255,255,.34)"><Three /></Panel>
      <Panel from={28.18} to={32.9} k="dx" bg={DEEP}><Diary /></Panel>
      <Panel from={32.42} to={34.6} k="sx" bg="#CDB8F6" dots="rgba(255,255,255,.5)"><Away /></Panel>
      <Panel from={34.12} to={99} k="su" bg={V.violet} dots="rgba(255,255,255,.34)"><End /></Panel>
    </Stage>
    <Audio src={staticFile('clone/e4_cugino_mix.wav')} />
  </AbsoluteFill>
);
