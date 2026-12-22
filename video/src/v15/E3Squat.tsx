/**
 * "Le ginocchia si cercano" · identità: LABORATORIO. Carta millimetrata, linee laser agganciate alle ginocchia vere (misurate sul clip),
 * camera solo in verticale: scende e risale come uno squat.
 * si cercano = la parola si chiude come le ginocchia · ogni ripetizione = tre fotogrammi che restano, sempre più stretti ·
 * impari il movimento sbagliato = fotocopie · caricare = il peso schiaccia le copie · causa = rullo che gira · guarda i piedi = la camera cade ai piedi ·
 * tre appoggi = tre onde e il triangolo · direzione = frecce dalle punte · controlli = la livella torna in bolla · filmati = il telefono · fermati = tutto si ferma · salvalo = il segnalibro.
 */
import React, {useContext} from 'react';
import {AbsoluteFill, Audio, Img, staticFile} from 'remotion';
import {gp} from '../v14/gs';
import {BIG, Big, Box, CamKey, Clone, Cut, Dots, Fonts, SHADOW, Say, Scene, Stage, TXT, V, Vis, bump, camAt, lerp, mix, useT} from './ed';
import dat from '../clone/n2_squat.json';

export const E3_DUR = Math.ceil(dat.dur * 30);
const P = 'ed/squat/', CL = P + 'clone.webm';
const Y = {hook: 0, reps: -2160, copy: -4320, cause: -6480, feet: -3000, foot: -840, knees: -3400, load: -5600, film: -3440, stop: -1280, save: 880};
const CAM: CamKey[] = [
  {t: 0, dur: 0, x: 0, y: Y.hook},
  {t: 2.62, dur: 0.5, x: 0, y: Y.reps},
  {t: 7.2, dur: 0.5, x: 0, y: Y.copy},
  {t: 10.98, dur: 0.5, x: 0, y: Y.cause},
  {t: 13.98, dur: 0.6, x: 0, y: Y.feet, ease: 'power4.inOut'},   // cade ai piedi
  {t: 14.98, dur: 0.46, x: 0, y: Y.foot},
  {t: 18.62, dur: 0.5, x: 0, y: Y.knees},                           // risale alle ginocchia
  {t: 21.54, dur: 0.5, x: 0, y: Y.load},
  {t: 24.86, dur: 0.5, x: 0, y: Y.film},
  {t: 27.0, dur: 0.44, x: 0, y: Y.stop},
  {t: 29.76, dur: 0.5, x: 0, y: Y.save},
];
const f = (n: number) => String(Math.max(0, Math.min(99, Math.round(n)))).padStart(3, '0');
type K = [number, number, number, number]; // fotogramma, ginocchio sx, ginocchio dx, altezza (spazio 1080×1890)
const KNO: K[] = [[8, 280, 802, 1378], [26, 297, 798, 1368], [36, 329, 751, 1357], [44, 356, 720, 1347], [52, 377, 679, 1336], [62, 443, 643, 1336], [74, 470, 593, 1325], [94, 483, 567, 1315]];
const KOK: K[] = [[20, 405, 675, 1304], [34, 360, 724, 1304], [40, 333, 751, 1325], [46, 303, 779, 1325], [52, 289, 796, 1346], [60, 284, 802, 1357], [70, 280, 802, 1367], [84, 276, 804, 1367]];
const knee = (tab: K[], n: number) => {
  let i = 0; while (i < tab.length - 2 && n > tab[i + 1][0]) i++;
  const a = tab[i], b = tab[i + 1], p = Math.max(0, Math.min(1, (n - a[0]) / (b[0] - a[0])));
  return {l: lerp(a[1], b[1], p), r: lerp(a[2], b[2], p), y: lerp(a[3], b[3], p)};
};
const noF = (p: number) => 8 + p * 86, okF = (p: number) => 22 + p * 62;
const TOE = {l: 322, r: 764, y: 1690};

/** la ragazza vera nello squat: k 'ok' o 'no', n = fotogramma. I figli disegnano nello spazio 1080×1890 del clip */
const Sq: React.FC<{k: 'ok' | 'no'; n: number; x: number; y: number; w: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({k, n, x, y, w, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.75, ...style}}>
    <div style={{position: 'absolute', left: '20%', right: '20%', top: '87%', height: '5%', borderRadius: '50%', background: 'rgba(45,20,110,.30)', filter: 'blur(22px)'}} />
    <Img src={staticFile(`${P}${k}_f/${f(n)}.webp`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    <svg viewBox="0 0 1080 1890" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>{children}</svg>
  </div>
);
const glow = (c: string) => ({filter: `drop-shadow(0 0 14px ${c})`});
/** linee rosse: dove dovrebbe stare il ginocchio e di quanto è scappato */
const Wrong: React.FC<{n: number; o?: number; sw?: number}> = ({n, o = 1, sw = 1}) => {
  const k = knee(KNO, n);
  return (
    <g opacity={o} style={glow(V.red)}>
      {([['l', 1], ['r', -1]] as const).map(([s, d]) => {
        const kx = k[s], tx = TOE[s], off = (kx - tx) * d;
        return (
          <g key={s}>
            <line x1={tx} y1={TOE.y} x2={tx} y2={k.y - 170} stroke={V.red} strokeWidth={7 * sw} strokeDasharray="20 16" opacity={0.75} />
            {off > 46 ? <path d={`M${tx} ${k.y} H${kx - d * 40} m${-d * 26} -26 l${d * 26} 26 l${-d * 26} 26`} fill="none" stroke={V.red} strokeWidth={14 * sw} strokeLinecap="round" strokeLinejoin="round" /> : null}
            <circle cx={kx} cy={k.y} r={30} fill="#fff" stroke={V.red} strokeWidth={13 * sw} />
          </g>
        );
      })}
    </g>
  );
};

const Grid: React.FC = () => {
  const t = useT();
  const c = camAt(CAM, t);
  const o = ((-c.y % 360) + 360) % 360;
  const g = (s: number, col: string, w: number) => `linear-gradient(${col} ${w}px, transparent ${w}px) 0 0/${s}px ${s}px, linear-gradient(90deg, ${col} ${w}px, transparent ${w}px) 0 0/${s}px ${s}px`;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#F8F5FF,#EFE8FD)'}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: -360, height: 2640, transform: `translateY(${o}px)`, background: `${g(180, 'rgba(109,59,210,.20)', 3)}, ${g(36, 'rgba(109,59,210,.085)', 2)}`}} />
    </AbsoluteFill>
  );
};
/** targhetta tecnica */
const Lab: React.FC<{x: number; y: number; at: number; s: string; c?: string; size?: number; left?: boolean}> = ({x, y, at, s, c = V.violet, size = 58, left}) => {
  const p = gp(useT(), at, 0.32, 'back.out(1.8)');
  return p > 0 ? <div style={{position: 'absolute', left: x, top: y, transform: `translate(${left ? -100 : 0}%,-50%) scale(${p})`, transformOrigin: left ? '100% 50%' : '0 50%', background: c, color: '#fff', fontFamily: TXT, fontWeight: 900, fontSize: size, letterSpacing: -1.5, lineHeight: 1, padding: '18px 26px 22px', borderRadius: 14, whiteSpace: 'nowrap', boxShadow: '16px 26px 44px rgba(30,10,90,.32)'}}>{s}</div> : null;
};

/* 1 · hook: risale, e le ginocchia si chiudono come la parola */
const Hook: React.FC = () => {
  const t = useT();
  const p = gp(t, -0.1, 2.35, 'sine.inOut'), n = noF(p);
  const z = gp(t, 1.45, 0.75, 'expo.inOut');
  const c = gp(t, 1.96, 0.42, 'power3.in'), hit = bump(t, 2.4, 0.06);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1880px', transform: `scale(${1 + z * 0.05})`}}>
        <Sq k="no" n={n} x={20} y={300} w={920 + 100}><Wrong n={n} o={gp(t, 0.5, 0.5)} /></Sq>
      </div>
      <Vis a={-1} b={1.52}>
        <Big s="RISALI" at={-0.6} size={370} y={lerp(200, 130, gp(t, 0, 1.4, 'power1.out'))} color={V.violet} fade={0.12} />
        <Say y={555} size={88} ws={[{w: 'dallo', at: 0.64}, {w: 'squat', at: 0.84}]} style={{textShadow: '0 0 30px #fff'}} />
      </Vis>
      <Vis a={1.48} b={2.95}>
        <div style={{position: 'absolute', inset: 0, height: 620, background: 'linear-gradient(180deg,#F8F5FF 78%,rgba(248,245,255,0))'}} />
        <Say y={150} size={100} ws={[{w: 'e', at: 1.5}, {w: 'le', at: 1.54}, {w: 'ginocchia', at: 1.62, c: V.red}]} />
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-(1 - c) * 720 - hit * 6}px) scaleX(${1 - hit * 0.08})`, opacity: gp(t, 2.06, 0.1)}}><Big s="SI CER" at={1.8} size={204} x={16} w={516} y={262} color={V.red} fade={0.4} style={{textAlign: 'right'}} /></div>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - c) * 720 + hit * 6}px) scaleX(${1 - hit * 0.08})`, opacity: gp(t, 2.06, 0.1)}}><Big s="CANO?" at={1.8} size={204} x={536} w={530} y={262} color={V.red} fade={0.4} style={{textAlign: 'left'}} /></div>
      </Vis>
    </>
  );
};

/* 2 · tre ripetizioni che restano sul foglio, sempre più strette */
const REP = [{a: 3.0, m: 0.42, n: '8'}, {a: 4.2, m: 0.68, n: '9'}, {a: 5.44, m: 1, n: '10'}];
const Reps: React.FC = () => {
  const t = useT();
  const W = 650, X = (i: number) => 180 + i * 360 - W / 2;
  const line = gp(t, 6.0, 0.5, 'power2.inOut');
  return (
    <>
      <Vis a={2.7} b={4.0}><Big s="ULTIMA SERIE" at={2.96} size={200} y={225} color={V.ink} fade={0.2} /></Vis>
      <Vis a={3.96} b={5.18}><Say y={250} size={120} ws={[{w: 'gambe', at: 4.04}, {w: 'stanche', at: 4.28, pill: true, c: V.red}]} style={{transform: `translateX(${t > 4.4 ? Math.sin(t * 70) * 5 : 0}px)`}} /></Vis>
      <Vis a={5.12} b={7.9}><Say y={222} size={88} x={20} w={1040} ws={[{w: 'e', at: 5.22}, {w: 'a', at: 5.24}, {w: 'ogni', at: 5.3}, {w: 'ripetizione', at: 5.44}, {w: 'scappano', at: 6.02, c: V.red, br: true}, {w: 'di', at: 6.58}, {w: 'più', at: 6.86, pill: true, c: V.red}]} /></Vis>
      {REP.map((r, i) => {
        const p = gp(t, r.a + 0.1, 0.95, 'power2.inOut') * r.m, on = gp(t, r.a, 0.3, 'power3.out');
        const shake = t > 4.28 ? Math.sin(t * 61 + i) * 2.4 : 0;
        const n = noF(p), k = knee(KNO, n);
        return on > 0 ? (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: on, transform: `translate(${shake}px,${(1 - on) * 160}px)`}}>
            <div style={{position: 'absolute', left: i * 360 + 12, top: 480, width: 336, height: 1290, borderRadius: 34, background: i === 2 ? 'rgba(229,72,77,.13)' : 'rgba(255,255,255,.72)', border: `5px solid ${i === 2 ? V.red : 'rgba(109,59,210,.35)'}`, boxSizing: 'border-box'}} />
            <Sq k="no" n={n} x={X(i)} y={570} w={W}>
              <g style={glow(V.red)} opacity={gp(t, r.a + 0.5, 0.3)}><line x1={k.l} x2={k.r} y1={k.y} y2={k.y} stroke={V.red} strokeWidth={16} /><circle cx={k.l} cy={k.y} r={26} fill="#fff" stroke={V.red} strokeWidth={13} /><circle cx={k.r} cy={k.y} r={26} fill="#fff" stroke={V.red} strokeWidth={13} /></g>
            </Sq>
            <div style={{position: 'absolute', left: i * 360, width: 360, top: 485, textAlign: 'center', fontFamily: BIG, fontSize: 150, lineHeight: 1.2, color: i === 2 ? V.red : V.violet, transform: `scale(${1 + 0.3 * bump(t, r.a + 0.1, 0.1)})`}}>{r.n}</div>
          </div>
        ) : null;
      })}
      {line > 0 ? <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, ...glow(V.red)}}><path d="M58 1330 L900 1382 M58 1500 L900 1430" fill="none" stroke={V.red} strokeWidth={9} strokeDasharray="1" pathLength={1} strokeDashoffset={1 - line} opacity={0} /></svg> : null}
    </>
  );
};

/* 3 · fotocopie dell'errore, poi il peso ci cade sopra */
const DROP = 10.42;
const Copies: React.FC = () => {
  const t = useT();
  const lv = t < 7.86 ? 1 : t < 8.2 ? 2 : t < 8.58 ? 3 : 4;
  const T = [7.5, 7.86, 8.2, 8.58][lv - 1];
  const sw = gp(t, T, 0.3, 'power1.inOut');
  const sq = t > DROP ? 1 - gp(t, DROP, 0.12, 'power2.out') * 0.52 + 0.06 * Math.exp(-(t - DROP) * 7) * Math.cos((t - DROP) * 30) : 1;
  const A = {x: 60, y: 560, w: 960, h: 1220}, cw = A.w / lv, ch = A.h / lv;
  const fall = gp(t, 9.98, DROP - 9.98, 'power2.in');
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `540px ${A.y + A.h}px`, transform: `scale(${1 + (1 - sq) * 0.16},${sq})`}}>
        {Array.from({length: lv * lv}, (_, i) => {
          const cx = i % lv, cy = Math.floor(i / lv), rot = lv > 1 ? ((i * 37) % 7 - 3) * 0.5 : -1;
          return (
            <div key={`${lv}-${i}`} style={{position: 'absolute', left: A.x + cx * cw + 8, top: A.y + cy * ch + 8, width: cw - 16, height: ch - 16, background: '#fff', borderRadius: 26 / lv + 6, overflow: 'hidden', boxShadow: `${20 / lv + 6}px ${30 / lv + 8}px ${50 / lv + 14}px rgba(30,10,90,.24)`, transform: `rotate(${rot}deg)`}}>
              <Img src={staticFile(`${P}no_f/094.webp`)} style={{position: 'absolute', left: '50%', top: '-13%', height: '122%', transform: 'translateX(-50%)', filter: lv > 1 ? `grayscale(${0.25 * lv}) contrast(1.1)` : undefined}} />
              <div style={{position: 'absolute', right: '5%', top: '3%', color: V.red, fontFamily: BIG, fontSize: 150 / lv, lineHeight: 1}}>✕</div>
            </div>
          );
        })}
      </div>
      {t < 9.0 && sw < 1 ? <div style={{position: 'absolute', left: 0, width: 1080, top: A.y - 60 + sw * (A.h + 60), height: 110, background: 'linear-gradient(180deg,rgba(160,255,214,0),rgba(170,255,220,.9) 60%,#fff 78%,rgba(160,255,214,0))', filter: 'blur(3px)', boxShadow: '0 0 90px rgba(120,255,200,.9)'}} /> : null}
      <Vis a={7.3} b={9.26}><Say y={210} size={88} x={20} w={1040} ws={[{w: 'Così', at: 7.52}, {w: 'impari', at: 7.8, c: V.violet}, {w: 'il', at: 8.08}, {w: 'movimento', at: 8.16, br: true}, {w: 'sbagliato', at: 8.36, pill: true, c: V.red}]} /></Vis>
      <Vis a={9.22} b={11.5}>
        <Say y={210} size={88} ws={[{w: 'proprio', at: 9.32}, {w: 'quando', at: 9.56}, {w: 'vuoi', at: 9.84}]} />
        <Big s="CARICARE" at={10.04} size={270} y={300} color={V.ink} fade={0.35} style={{transform: `translateY(${bump(t, DROP + 0.04, 0.08) * 22}px)`}} />
      </Vis>
      {fall > 0 ? <Cut src={P + 'manubrio.webp'} x={70} y={lerp(-700, 795, fall)} w={1060} float={0} tr={`rotate(${(1 - fall) * -14}deg)`} /> : null}
    </>
  );
};

/* 4 · la causa cambia: un rullo che gira */
const WORDS = ['CAVIGLIA', 'FORZA', 'TECNICA', 'FATICA', 'CARICO'];
const Cause: React.FC = () => {
  const t = useT();
  const pos = gp(t, 11.5, 1.6, 'power2.out') * 13, h = 210;
  const sp = Math.max(0, 1 - (t - 11.5) / 1.4);
  const inn = gp(t, 11.2, 0.45, 'back.out(1.3)');
  return (
    <>
      <Vis a={11.1} b={14.6}><Say y={228} size={92} x={20} w={1040} ws={[{w: 'La', at: 11.26}, {w: 'causa', at: 11.38, pill: true}, {w: 'cambia', at: 11.64}, {w: 'da', at: 12.02, br: true}, {w: 'persona', at: 12.12, c: V.violet}, {w: 'a', at: 12.58}, {w: 'persona', at: 12.82, c: V.violet}]} /></Vis>
      <Box x={120} y={500} w={840} h={420} tr={`scale(${inn})`} style={{borderRadius: 50, background: V.ink, overflow: 'hidden', boxShadow: '34px 48px 80px rgba(30,10,90,.4)', border: `14px solid ${V.violet}`}}>
        {[-1, 0, 1, 2].map((k) => {
          const i = Math.floor(pos) + k, y = (i - pos) * h + 91;
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: h, textAlign: 'center', fontFamily: BIG, fontSize: 176, lineHeight: `${h}px`, color: '#fff', filter: sp > 0.1 ? `blur(${sp * 7}px)` : undefined}}>{WORDS[((i % 5) + 5) % 5]}</div>;
        })}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,rgba(17,17,17,.96),rgba(17,17,17,0) 30%,rgba(17,17,17,0) 70%,rgba(17,17,17,.96))'}} />
      </Box>
      <Clone src={CL} at={11.1} w={1080} x={10} />
    </>
  );
};

/* 5 · la camera cade ai piedi */
const Feet: React.FC = () => {
  const t = useT();
  const L = 14.5, q = t > L ? Math.exp(-(t - L) * 7) * Math.cos((t - L) * 24) : 0;
  return (
    <>
      <Say y={240} size={100} ws={[{w: 'guarda', at: 14.1}, {w: 'prima', at: 14.38}, {w: 'i', at: 14.54}]} />
      <Big s="PIEDI" at={14.5} size={520} y={350} color={V.violet} fade={0.14} from="down" style={{transformOrigin: '50% 100%', transform: `scaleY(${1 - q * 0.16})`}} />
      <div style={{position: 'absolute', left: 0, top: 900, width: 1080, height: 1020, overflow: 'hidden', maskImage: 'linear-gradient(180deg,transparent,#000 26%)', WebkitMaskImage: 'linear-gradient(180deg,transparent,#000 26%)'}}>
        <Img src={staticFile(P + 'su.webp')} style={{position: 'absolute', left: -342, top: -2074, width: 2275, maxWidth: 'none'}} />
      </div>
    </>
  );
};

/* 6 · primo: tre appoggi */
const Foot: React.FC = () => {
  const t = useT();
  const X = 262, Y0 = 530, S = 0.66, pt = (x: number, y: number) => [X + x * S, Y0 + y * S] as const;
  const H = pt(345, 1590), A = pt(160, 545), M = pt(596, 640);
  const tri = gp(t, 18.14, 0.4, 'power2.inOut');
  const inn = gp(t, 15.1, 0.5, 'expo.out');
  const PT = [{p: H, a: 16.72}, {p: A, a: 17.5}, {p: M, a: 18.08}];
  return (
    <>
      <Vis a={15.05} b={18.95}><Say y={215} size={92} x={20} w={1040} ws={[{w: '1', at: 15.24, pill: true}, {w: 'Piede', at: 15.86}, {w: 'appoggiato', at: 16.12}, {w: 'su', at: 16.54}, {w: 'tre', at: 16.6, c: V.violet, br: true}, {w: 'punti', at: 16.7, c: V.violet}]} /></Vis>
      <div style={{transform: `translateY(${(1 - inn) * 900}px)`}}><Img src={staticFile(P + 'piede.webp')} style={{position: 'absolute', left: X, top: Y0, width: 900 * S}} /></div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, ...glow(V.violet)}}>
        <path d={`M${H.join(' ')} L${A.join(' ')} L${M.join(' ')} Z`} fill={V.violet} fillOpacity={0.24 * tri} stroke={V.violet} strokeWidth={14} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} opacity={tri > 0 ? 1 : 0} />
        {PT.map(({p, a}, i) => {
          const k = gp(t, a, 0.36, 'back.out(2)'), w = Math.max(0, Math.min(1, (t - a) / 0.8));
          return k > 0 ? <g key={i}>{[0, 0.25].map((d) => { const v = Math.max(0, Math.min(1, w * 1.25 - d)); return v > 0 ? <circle key={d} cx={p[0]} cy={p[1]} r={40 + v * 210} fill="none" stroke={V.violet} strokeWidth={14 * (1 - v)} opacity={1 - v} /> : null; })}
            <circle cx={p[0]} cy={p[1]} r={54 * k} fill={V.violet} stroke="#fff" strokeWidth={12} /></g> : null;
        })}
      </svg>
      <Lab x={H[0] + 90} y={H[1]} at={16.74} s="TALLONE" /><Lab x={A[0] - 84} y={A[1]} at={17.52} s="ALLUCE" left size={52} /><Lab x={M[0] + 80} y={M[1]} at={18.1} s="MIGNOLO" size={52} />
    </>
  );
};

/* 7 · secondo: ginocchia verso le punte */
const Knees: React.FC = () => {
  const t = useT();
  const p = gp(t, 18.95, 1.15, 'power2.inOut') * (1 - gp(t, 20.62, 0.9, 'power2.inOut') * 0.42), n = okF(p), k = knee(KOK, n);
  const l = gp(t, 19.8, 0.4, 'power2.out'), ar = gp(t, 20.44, 0.42, 'power3.out');
  return (
    <>
      <Vis a={18.7} b={21.9}><Say y={215} size={92} x={20} w={1040} ws={[{w: '2', at: 18.9, pill: true}, {w: 'Ginocchia', at: 19.78, c: V.violet}, {w: 'nella', at: 20.24}, {w: 'direzione', at: 20.4, br: true}, {w: 'delle', at: 20.78}, {w: 'punte', at: 21.0, pill: true}]} /></Vis>
      <Sq k="ok" n={n} x={20} y={120} w={1040}>
        <g style={glow(V.violet)}>
          {([['l', -1], ['r', 1]] as const).map(([s, d]) => (
            <g key={s} opacity={l}>
              <line x1={k[s]} y1={k.y} x2={lerp(k[s], TOE[s] + d * 4, l)} y2={lerp(k.y, TOE.y, l)} stroke={V.violet} strokeWidth={13} strokeDasharray="26 14" />
              <circle cx={k[s]} cy={k.y} r={32} fill="#fff" stroke={V.violet} strokeWidth={14} />
              {ar > 0 ? <g><line x1={TOE[s]} y1={TOE.y} x2={TOE[s] + d * 120 * ar} y2={TOE.y + 116 * ar} stroke={V.violet} strokeWidth={26} strokeLinecap="round" /><path d={`M${TOE[s] + d * 120 * ar - d * 62} ${TOE.y + 116 * ar + 4} l${d * 70} 4 l-2 -72`} fill="none" stroke={V.violet} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" /></g> : null}
            </g>
          ))}
        </g>
      </Sq>
    </>
  );
};

/* 8 · terzo: la livella torna in bolla */
const Load: React.FC = () => {
  const t = useT();
  const e = Math.max(0, t - 21.9), a = 13 * Math.exp(-e * 1.55) * Math.cos(e * 7.2) * gp(t, 21.8, 0.2, 'none');
  const fall = gp(t, 21.7, 0.34, 'power2.in');
  return (
    <>
      <Vis a={21.7} b={23.62}><Say y={210} size={92} ws={[{w: '3', at: 21.86, pill: true}, {w: 'Un', at: 22.56}, {w: 'carico', at: 22.64}, {w: 'che', at: 22.94}]} /><Big s="CONTROLLI" at={23.08} size={262} y={315} color={V.violet} fade={0.2} /></Vis>
      <Vis a={23.58} b={25.3}><Say y={235} size={104} ws={[{w: 'fino', at: 23.6}, {w: "all'ultima", at: 23.72, pill: true}, {w: 'ripetizione', at: 24.1, br: true}]} /></Vis>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1290px', transform: `rotate(${a}deg)`}}>
        <Cut src={P + 'manubrio.webp'} x={150 + a * 9} y={lerp(-600, 778, fall)} w={900} float={0} />
        <Box x={90} y={1168} w={900} h={190} style={{borderRadius: 40, background: 'linear-gradient(180deg,#8B5EE6,#5A2CB8)', boxShadow: '30px 46px 70px rgba(30,10,90,.4), inset 0 8px 0 rgba(255,255,255,.3)'}}>
          <div style={{position: 'absolute', left: 250, top: 42, width: 400, height: 106, borderRadius: 60, background: 'linear-gradient(180deg,#D9FF8A,#A6E23A)', boxShadow: 'inset 0 10px 22px rgba(40,70,0,.45)'}}>
            <div style={{position: 'absolute', left: 146, width: 6, top: 0, bottom: 0, background: '#223'}} /><div style={{position: 'absolute', left: 248, width: 6, top: 0, bottom: 0, background: '#223'}} />
            <div style={{position: 'absolute', left: Math.max(8, Math.min(300, 156 - a * 15)), top: 12, width: 88, height: 74, borderRadius: 50, background: 'radial-gradient(circle at 35% 28%,#fff,rgba(255,255,255,.55) 55%,rgba(255,255,255,.25))', border: '4px solid rgba(255,255,255,.9)', boxSizing: 'border-box'}} />
          </div>
        </Box>
      </div>
      <div style={{position: 'absolute', left: 60, width: 960, top: 1500, display: 'flex', justifyContent: 'space-between'}}>
        {Array.from({length: 10}, (_, i) => { const a0 = 23.0 + i * 0.16, k = gp(t, a0, 0.22, 'back.out(2.4)'); return <div key={i} style={{width: 84, height: 116, borderRadius: 24, background: k > 0 ? mix('#DCCFF7', i === 9 ? V.ink : V.violet, k) : '#DCCFF7', transform: `scale(${1 + 0.28 * bump(t, a0 + 0.08, 0.07) + (i === 9 ? k * 0.12 : 0)})`, color: '#fff', fontFamily: BIG, fontSize: 66, lineHeight: '110px', textAlign: 'center'}}>{i + 1}</div>; })}
      </div>
    </>
  );
};

/* 9 · filmati di fronte, guarda solo l'ultima */
const Film: React.FC = () => {
  const t = useT();
  const inn = gp(t, 25.06, 0.5, 'back.out(1.2)');
  const sk = gp(t, 26.24, 0.42, 'power3.inOut');
  const cyc = sk < 1 ? Math.abs(Math.sin((t - 25.1) * lerp(2.6, 9, sk))) : 0.5 + 0.5 * Math.cos((t - 26.66) * 3);
  const n = okF(cyc), last = gp(t, 26.62, 0.3, 'back.out(1.8)');
  return (
    <>
      <Vis a={24.95} b={26.2}><Say y={225} size={110} ws={[{w: 'Filmati', at: 25.22}, {w: 'di', at: 25.54}, {w: 'fronte', at: 25.66, pill: true}]} /></Vis>
      <Vis a={26.16} b={27.5}><Say y={225} size={100} x={10} w={1060} ws={[{w: 'e', at: 26.2}, {w: 'guarda', at: 26.24}, {w: 'solo', at: 26.52}, {w: "l'ultima", at: 26.66, pill: true}]} /></Vis>
      <Box x={190} y={420} w={700} h={1330} tr={`translateY(${(1 - inn) * 1500}px) rotate(${(1 - inn) * 8 - 1.2}deg)`} style={{borderRadius: 96, background: V.ink, padding: 22, boxShadow: '44px 60px 100px rgba(30,10,90,.45)'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 76, overflow: 'hidden', background: 'linear-gradient(180deg,#FBF9FF,#DDD0F8)'}}>
          <Sq k="ok" n={n} x={-92} y={-230} w={840}>{last > 0 ? <g opacity={last} style={glow(V.violet)}>{(['l', 'r'] as const).map((s) => { const k = knee(KOK, n); return <g key={s}><line x1={k[s]} y1={k.y} x2={TOE[s]} y2={TOE.y} stroke={V.violet} strokeWidth={14} strokeDasharray="26 14" /><circle cx={k[s]} cy={k.y} r={32} fill="#fff" stroke={V.violet} strokeWidth={15} /></g>; })}</g> : null}</Sq>
          <div style={{position: 'absolute', left: 44, top: 44, display: 'flex', alignItems: 'center', gap: 16, fontFamily: TXT, fontWeight: 900, fontSize: 46, color: V.ink}}><div style={{width: 40, height: 40, borderRadius: 30, background: V.red, opacity: Math.sin(t * 9) > -0.3 ? 1 : 0.2}} />REC</div>
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 46, height: 104, borderRadius: 26, background: 'rgba(17,17,17,.86)', overflow: 'hidden', display: 'flex', gap: 6, padding: 8, boxSizing: 'border-box'}}>
            {Array.from({length: 8}, (_, i) => <div key={i} style={{flex: 1, borderRadius: 12, background: i === 7 ? mix('#5B5270', V.violet, last) : '#5B5270', transform: `scale(${i === 7 ? 1 + last * 0.06 : 1})`}} />)}
            <div style={{position: 'absolute', left: `${lerp(4, 93, sk)}%`, top: 0, bottom: 0, width: 12, borderRadius: 6, background: '#fff', boxShadow: '0 0 20px #fff'}} />
          </div>
        </div>
      </Box>
    </>
  );
};

/* 10 · fermati: si ferma tutto */
const Stop: React.FC = () => {
  const t = useT();
  const st = gp(t, 28.6, 0.24, 'back.out(1.9)');
  const pulse = t > 27.9 && t < 28.6 ? 0.5 + 0.5 * Math.sin((t - 27.9) * 18) : 0;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(90% 55% at 50% 45%, rgba(229,72,77,0) 30%, rgba(229,72,77,${0.34 * pulse + 0.2 * st}))`}} />
      <Vis a={27.0} b={28.6} out={0.05}><Say y={235} size={104} ws={[{w: 'Se', at: 27.4}, {w: 'senti', at: 27.66}]} /><Big s="DOLORE" at={27.92} size={380} y={350} color={V.red} fade={0.2} style={{transform: `translateX(${Math.sin(t * 66) * 9 * (t > 27.95 ? 1 : 0)}px)`}} /></Vis>
      {st > 0 && t < 30.2 ? <>
        <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, transformOrigin: '540px 530px', transform: `scale(${lerp(2.6, 1, Math.min(1, st))})`, filter: 'drop-shadow(26px 40px 40px rgba(110,10,20,.36))'}}>
          <path d={`M${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `${540 + 318 * Math.cos((i + 0.5) * Math.PI / 4)} ${530 + 318 * Math.sin((i + 0.5) * Math.PI / 4)}`).join('L')}Z`} fill={V.red} stroke="#fff" strokeWidth={22} strokeLinejoin="round" />
          <text x="540" y="592" textAnchor="middle" fontFamily="Anton" fontSize="168" fill="#fff">FERMATI</text>
        </svg>
      </> : null}
      <Clone src={CL} at={27.06} w={1080} x={10} />
      {t > 29.0 ? <div style={{position: 'absolute', left: 0, width: 1080, top: 1500, textAlign: 'center', transform: `scale(${gp(t, 29.12, 0.3, 'back.out(1.6)')})`}}><span style={{display: 'inline-block', background: '#fff', borderRadius: 40, padding: '20px 44px 26px', fontFamily: TXT, fontWeight: 900, fontSize: 66, letterSpacing: -2.4, lineHeight: 1.1, color: V.ink, boxShadow: SHADOW}}>e fallo vedere<br /><span style={{fontSize: 46, color: V.violet, letterSpacing: -1}}>medico o fisioterapista</span></span></div> : null}
    </>
  );
};

/* 11 · salvalo */
const Save: React.FC = () => {
  const t = useT();
  const inn = gp(t, 29.95, 0.4, 'back.out(1.6)'), fill = gp(t, 30.42, 0.26, 'power2.out'), k = bump(t, 30.44, 0.08);
  return (
    <>
      <Big s="SALVALO" at={30.06} size={330} y={150} color={V.violet} fade={0.14} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, transformOrigin: '540px 720px', transform: `scale(${inn * (1 + k * 0.22)})`, filter: 'drop-shadow(24px 36px 36px rgba(30,10,90,.34))'}}>
        <defs><clipPath id="bk"><path d="M430 560 h220 q24 0 24 24 v316 l-134 -104 l-134 104 v-316 q0 -24 24 -24z" /></clipPath></defs>
        <path d="M430 560 h220 q24 0 24 24 v316 l-134 -104 l-134 104 v-316 q0 -24 24 -24z" fill="#fff" stroke={V.ink} strokeWidth={26} strokeLinejoin="round" />
        <rect x="400" y={lerp(920, 550, fill)} width="290" height="380" fill={V.ink} clipPath="url(#bk)" />
      </svg>
      <Clone src={CL} at={29.9} w={1080} x={10} />
      {t > 30.3 ? <div style={{position: 'absolute', left: 90, width: 900, top: 1490, height: 236, background: '#fff', borderRadius: 52, boxShadow: SHADOW, transform: `scale(${gp(t, 30.36, 0.3, 'back.out(1.5)')})`}}>
        <Say x={0} w={900} y={26} size={84} ws={[{w: 'per', at: 30.42}, {w: 'il', at: 30.54}, {w: 'giorno', at: 30.64}, {w: 'gambe', at: 30.82, pill: true}]} />
        <div style={{position: 'absolute', left: 0, width: 900, top: 148, textAlign: 'center', fontFamily: TXT, fontWeight: 800, fontSize: 46, letterSpacing: -1, color: V.violet, opacity: gp(t, 31.1, 0.3)}}>@riccardofalconi_coach</div>
      </div> : null}
    </>
  );
};

export const E3Squat: React.FC = () => (
  <AbsoluteFill style={{background: '#F4EFFE'}}>
    <Fonts />
    <Stage keys={CAM} shakes={[[2.4, 14], [DROP, 34], [14.52, 26], [16.74, 9], [17.52, 9], [18.1, 9], [22.04, 20], [28.62, 26], [30.44, 8]]} bg="transparent">
      <Grid />
      <Scene x={0} y={Y.hook} from={0} to={3.15}><Hook /></Scene>
      <Scene x={0} y={Y.reps} from={2.6} to={7.72}><Reps /></Scene>
      <Scene x={0} y={Y.copy} from={7.18} to={11.5}><Copies /></Scene>
      <Scene x={0} y={Y.cause} from={10.95} to={14.6}><Cause /></Scene>
      <Scene x={0} y={Y.feet} from={13.95} to={15.46}><Feet /></Scene>
      <Scene x={0} y={Y.foot} from={14.95} to={19.14}><Foot /></Scene>
      <Scene x={0} y={Y.knees} from={18.6} to={22.06}><Knees /></Scene>
      <Scene x={0} y={Y.load} from={21.5} to={25.38}><Load /></Scene>
      <Scene x={0} y={Y.film} from={24.84} to={27.46}><Film /></Scene>
      <Scene x={0} y={Y.stop} from={26.98} to={30.28}><Stop /></Scene>
      <Scene x={0} y={Y.save} from={29.74} to={99}><Save /></Scene>
    </Stage>
    <Dots cx={540} cy={1250} at={DROP} /><Dots cx={540} cy={1500} at={14.52} dur={0.8} />
    <Audio src={staticFile('clone/e3_squat_mix.wav')} />
  </AbsoluteFill>
);
