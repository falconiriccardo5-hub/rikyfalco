/**
 * "La borsa alla porta" nel nuovo stile di montaggio: ogni transizione è il concetto.
 * mattina→sera = cifre che rotolano e scende la notte · esci di corsa = frustata di camera · dopo = parola che si allunga ·
 * ti siedi = caduta e impatto · decisione = la parola precedente viene tagliata · stanca = batteria e lettere che cedono ·
 * la sera prima = riavvolgimento · porta = lo schermo si apre come una porta · agenda = pagina che gira · versione corta = il quadro si accorcia ·
 * convincerti = lettere che cadono · prendere la borsa = la borsa finisce nella sua mano.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile} from 'remotion';
import {gp} from '../v14/gs';
import {BIG, Big, CamKey, Clone, Cut, Dots, Fonts, Glass, L, Roll, Say, Scene, Stage, TXT, V, bump, lerp, mix, useT} from './ed';
import dat from '../clone/n4_borsa.json';

export const E1_DUR = Math.ceil(dat.dur * 30);
const P = 'ed/borsa/';
const CL = P + 'clone.webm';

/* posizioni delle scene sul foglio */
const S1 = {x: 0, y: 0}, S2 = {x: 2300, y: 0}, S3 = {x: 2300, y: 2700}, S5 = {x: -500, y: 2700}, S8 = {x: -500, y: 5400}, S9 = {x: 1900, y: 5400};
const CAM: CamKey[] = [
  {t: 0, dur: 0, ...S1},
  {t: 3.62, dur: 0.6, ...S2},
  {t: 6.9, dur: 0.62, ...S3},
  {t: 13.72, dur: 0.72, ...S5},
  {t: 17.5, dur: 0.05, ...S8, ease: 'none'}, // nascosta sotto le foto
  {t: 26.8, dur: 0.58, ...S9},
];

const Moon: React.FC<{x: number; y: number; r: number; c?: string}> = ({x, y, r, c = '#F6EFFF'}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle at 34% 30%, #fff, ${c} 60%, #CDB9F7)`, boxShadow: `0 0 ${r * 1.3}px rgba(190,160,255,.65)`}} />
);

/* 1 · 07:00 → 19:00 */
const Hook: React.FC = () => {
  const t = useT();
  const n = gp(t, 2.36, 0.85, 'power2.inOut');
  const ink = mix(V.ink, V.white, n);
  const st = gp(t, 1.66, 0.24, 'back.out(2.4)');
  const card = gp(t, 1.2, 0.42, 'back.out(1.5)');
  const drop = gp(t, 3.3, 0.45, 'power2.in');
  const shake = t > 1.72 ? Math.sin((t - 1.72) * 60) * Math.exp(-(t - 1.72) * 9) * 16 : 0;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 30%, ${mix('#FFF3D9', '#3B2180', n)} 0%, ${mix(V.paper, V.night, n)} 70%)`}} />
      <L z={0.7}>
        <div style={{position: 'absolute', left: lerp(690, 1180, n), top: lerp(300, 1250, n), width: 330, height: 330, borderRadius: 200, background: 'radial-gradient(circle at 35% 30%, #FFE9A8, #FFC53D 70%)', boxShadow: '0 0 160px rgba(255,190,60,.7)', opacity: 1 - gp(t, 3.05, 0.15), transform: `scale(${1 + 0.03 * Math.sin(t * 4)})`}} />
        <Moon x={lerp(-160, 880, n)} y={n < 1 ? lerp(1180, 1010, n) : 1010} r={92} />
      </L>
      <L z={0.9}><Roll vals={[[0, '07:00'], [2.42, '19:00']]} dur={0.8} size={462} y={392} color={ink} turns={1} fade={0.25} style={{transform: `scale(${1 + t * 0.012})`}} /></L>
      <Say y={258} size={82} color={ink} ws={t < 2.38 ? [{w: 'Alle', at: -0.3}, {w: '7', at: -0.3, c: V.violet}, {w: 'di', at: -0.3}, {w: 'mattina', at: -0.3}] : [{w: 'delle', at: 2.4}, {w: '7', at: 2.62, c: '#B79BF2'}, {w: 'di', at: 2.8}, {w: 'sera', at: 3.02, pill: true}]} />
      <Clone src={CL} at={-1} x={-20} />
      <div style={{position: 'absolute', left: 90, top: 1362, width: 880, height: 214, transform: `translate(${shake}px,${(1 - card) * 700 + drop * 900}px) rotate(${-2 * st + drop * 24}deg)`, opacity: Math.min(1, card * 3), background: '#fff', borderRadius: 40, boxShadow: '30px 44px 70px rgba(25,8,70,.38), inset 0 -8px 0 #EEE8FA', display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 36, boxSizing: 'border-box'}}>
        <div style={{width: 138, height: 138, borderRadius: 30, overflow: 'hidden', background: '#F1EBFD', flexShrink: 0}}>
          <div style={{height: 38, background: V.violet}} /><div style={{fontFamily: BIG, fontSize: 74, textAlign: 'center', lineHeight: '98px', color: V.ink}}>19</div>
        </div>
        <div style={{fontFamily: TXT, fontWeight: 800, fontSize: 74, letterSpacing: -3.4, color: V.ink, lineHeight: 1.02}}>Allenamento<div style={{fontWeight: 700, fontSize: 40, letterSpacing: -1, color: '#7B728F', marginTop: 8}}>oggi, ore 19:00</div></div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1527, textAlign: 'center', opacity: t > 1.64 ? 1 : 0, transform: `translateY(${drop * 900}px) scale(${lerp(3.2, 1, Math.min(1, st))}) translateX(150px) rotate(${-8 + drop * 20}deg)`, filter: st < 0.9 ? `blur(${(1 - st) * 16}px)` : undefined}}>
        <span style={{display: 'inline-block', fontFamily: BIG, fontSize: 128, lineHeight: 1.12, color: V.red, border: `12px solid ${V.red}`, borderRadius: 30, padding: '0 40px 10px', background: 'rgba(255,255,255,.9)', boxShadow: '20px 30px 60px rgba(120,10,30,.3)'}}>GIÀ PERSO</span>
      </div>
    </>
  );
};

/* 2 · di corsa, e la borsa resta lì */
const Run: React.FC = () => {
  const t = useT();
  const go = gp(t, 5.2, 0.5, 'power3.in');           // lei scappa via
  const inn = gp(t, 3.72, 0.7, 'expo.out');
  const push = gp(t, 5.42, 0.7, 'expo.inOut');        // la camera resta sulla borsa
  const st = gp(t, 6.44, 0.62, 'power2.out');
  return (
    <>
      <L z={0.75}>
        <div style={{opacity: 1 - push}}>
          <Big s="ESCI" at={3.98} size={430} y={212} w={1080} color={V.ink} style={{transform: `skewX(-9deg) translateX(${(t - 4) * -46}px)`}} />
          <Big s="DI CORSA" at={4.26} size={300} y={640} w={1080} color={V.violet} fade={0.12} style={{transform: `skewX(-9deg) translateX(${(t - 4) * 60 - 20}px)`}} />
        </div>
      </L>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const q = ((t * (2.6 + (i % 3) * 0.7) + i * 0.37) % 1);
        return <div key={i} style={{position: 'absolute', top: 560 + i * 150, left: 1180 - q * 1900, width: 340 + (i % 3) * 150, height: 9 + (i % 2) * 6, borderRadius: 9, background: `linear-gradient(90deg, ${V.violet}, rgba(109,59,210,0))`, opacity: 0.5 * (1 - push)}} />;
      })}
      {/* la borsa era in scena dall'inizio */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '250px 1370px', transform: `translate(${push * 285}px,${push * -170}px) scale(${1 + push * 0.95 + Math.max(0, t - 6) * 0.03})`}}>
        <Cut src={P + 'borsa.webp'} x={30} y={1180} w={440} float={0} />
      </div>
      <L z={1.25}>
        <Cut src={P + 'donna_corsa.webp'} x={lerp(-700, 215, inn) + go * 1500} y={430} w={790} float={0} tr={`translateY(${-Math.abs(Math.sin(t * 9.5)) * 26}px) rotate(${Math.sin(t * 9.5) * 1.6 + go * 7}deg) skewX(${-(1 - inn) * 12 - go * 14}deg)`} style={{filter: go > 0.02 ? `blur(${go * 16}px)` : undefined}} />
      </L>
      <div style={{opacity: gp(t, 5.55, 0.12)}}>
        <Say y={290} size={104} ws={[{w: '«la', at: 5.62}, {w: 'borsa', at: 5.8, c: V.violet}, {w: 'la', at: 6.0}, {w: 'prendo', at: 6.14}]} />
        <Big s="DOPOOOOO»" at={6.4} size={330} x={70} y={430} w={2600} stagger={0.045} color={V.ink} style={{textAlign: 'left', transformOrigin: '0 50%', transform: `scaleX(${lerp(0.86, 1.22, st)}) translateX(${-Math.max(0, t - 6.62) * 260}px)`}} />
      </div>
      <div style={{opacity: 1 - go}}>
        <Say y={1560} size={76} ws={[{w: 'e pensi…', at: 4.64, pill: true}]} />
      </div>
    </>
  );
};

/* 3 · casa, divano */
const LAND = 8.42;
const Sofa: React.FC = () => {
  const t = useT();
  const f = gp(t, LAND - 0.34, 0.34, 'power2.in');
  const q = t > LAND ? Math.exp(-(t - LAND) * 6.5) * Math.cos((t - LAND) * 21) : 0;
  return (
    <>
      <Say y={270} size={104} ws={[{w: 'Poi', at: 7.14}, {w: 'arrivi', at: 7.3}, {w: 'a', at: 7.56}, {w: 'casa', at: 7.68, c: V.violet}]} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gp(t, LAND, 0.25)}}>
        <ellipse cx={520} cy={1705} rx={lerp(120, 470, gp(t, 7.75, 0.66, 'power2.in'))} ry={lerp(14, 56, gp(t, 7.75, 0.66, 'power2.in'))} fill="#2A1460" opacity={0.42 * gp(t, 7.75, 0.6)} style={{filter: 'blur(14px)'}} />
        <path d="M150 1700 V1010 L540 660 L930 1010 V1700 M60 1090 L540 660 L1020 1090" fill="none" stroke={V.violet} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gp(t, 7.2, 0.7, 'power2.inOut')} />
      </svg>
      <Dots cx={540} cy={1420} at={LAND} dur={1.0} />
      <Big s="TI SIEDI" at={LAND - 0.02} size={330} y={400} stagger={0.012} color={V.violet} fade={0.12} from="down" style={{transformOrigin: '50% 100%', transform: `scale(${1 + q * 0.12},${1 - q * 0.34})`}} />
      <Cut src={P + 'donna_divano.webp'} x={18} y={760} w={1190} float={0} origin="43% 84%" tr={`translateY(${(1 - f) * -1900}px) scale(${1 + q * 0.1},${1 - q * 0.17})`} style={{opacity: f > 0 ? 1 : 0, filter: f < 1 && f > 0 ? 'blur(7px)' : undefined}} />
    </>
  );
};

/* 4 · il problema non è la sera */
const CUT = 11.0;
const Problem: React.FC = () => {
  const t = useT();
  const s = gp(t, CUT, 0.5, 'expo.inOut');
  const sl = gp(t, 10.5, 0.22, 'power3.inOut');
  const half = (top: boolean) => (
    <div style={{position: 'absolute', inset: 0, clipPath: s === 0 ? (top ? undefined : 'inset(100% 0 0 0)') : top ? 'polygon(0 0,100% 0,100% 33.5%,0 39.5%)' : 'polygon(0 39.5%,100% 33.5%,100% 100%,0 100%)', transform: `translate(${s * (top ? 260 : -260)}px,${s * (top ? -900 : 1100)}px) rotate(${s * (top ? 9 : -9)}deg)`, opacity: 1 - gp(t, CUT + 0.4, 0.1)}}>
      <Big s="SERA" at={10.02} size={540} y={420} color={V.ink} fade={0.14} />
    </div>
  );
  const tired = gp(t, 13.1, 0.55, 'power2.in');
  const lev = lerp(1, 0.07, gp(t, 12.2, 1.35, 'power1.inOut'));
  const lc = mix(V.violet, V.red, gp(t, 12.85, 0.35));
  const bat = gp(t, 11.98, 0.45, 'back.out(1.5)');
  const blink = t > 13.35 ? 0.55 + 0.45 * Math.cos((t - 13.35) * 26) : 1;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(90% 55% at 50% 45%, ${mix(V.paper, '#D5D1DD', tired)}, ${mix(V.paper, '#A9A3B8', tired)})`}} />
      {t < CUT + 0.55 ? <L z={0.85}>{half(true)}{half(false)}</L> : null}
      {t > 10.45 && t < CUT + 0.12 ? <div style={{position: 'absolute', left: -60, top: 690, width: 1200 * sl, height: 20, background: V.red, borderRadius: 10, transform: 'rotate(-6deg)', transformOrigin: '0 50%', boxShadow: '0 0 50px rgba(229,72,77,.7)'}} /> : null}
      {t < CUT + 0.1 ? <Say y={285} size={88} w={1040} x={20} ws={[{w: 'Il', at: 9.38}, {w: 'problema', at: 9.48}, {w: 'NON', at: 9.76, pill: true, c: V.red}, {w: 'è', at: 9.96}, {w: 'la', at: 10.08}]} style={{opacity: 1 - s}} /> : null}
      <div style={{transform: `translateY(${tired * 26}px)`}}>
        <Say y={250} size={92} ws={[{w: 'È', at: 11.08}, {w: 'una', at: 11.16}]} />
        <Big s="DECISIONE" at={11.24} size={268} y={330} stagger={0.03} color={V.violet} fade={0.18}
          letter={(i) => { const k = gp(t, 13.12 + ((i * 5) % 9) * 0.03, 0.5, 'bounce.out'); return {transform: `rotate(${k * [9, -7, 12, -10, 6, -13, 8, -6, 14][i]}deg) translateY(${k * [18, 34, 10, 40, 22, 30, 12, 38, 20][i]}px)`}; }} />
        <Say y={668} size={62} w={1040} x={20} ws={[{w: 'lasciata', at: 11.68}, {w: 'a', at: 12.06}, {w: 'quando', at: 12.34}, {w: 'sei', at: 12.9}, {w: 'più', at: 13.06}, {w: 'stanca', at: 13.2, pill: true, c: V.red}]} />
      </div>
      <Clone src={CL} at={9.12} w={1080} x={50} shadow={0.3} tr={`translateY(${tired * 14}px)`} />
      {/* batteria */}
      <div style={{position: 'absolute', left: 215, top: 1420, width: 620, height: 190, transform: `scale(${bat}) rotate(${-3 + tired * 6}deg)`, background: 'rgba(255,255,255,.96)', borderRadius: 48, padding: 20, boxSizing: 'border-box', boxShadow: '30px 44px 80px rgba(25,8,70,.4)'}}>
        <div style={{position: 'absolute', right: -34, top: 60, width: 34, height: 70, borderRadius: '0 18px 18px 0', background: 'rgba(255,255,255,.96)'}} />
        <div style={{width: `${lev * 100}%`, minWidth: 40, height: '100%', borderRadius: 30, background: lc, opacity: blink, boxShadow: 'inset 0 10px 0 rgba(255,255,255,.25)'}} />
        <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: BIG, fontSize: 112, lineHeight: '184px', color: lev > 0.55 ? '#fff' : V.ink}}>{Math.round(lev * 100)}%</div>
      </div>
    </>
  );
};

/* tacche delle ore: scorrono all'indietro mentre il tempo si riavvolge */
const Ruler: React.FC = () => (
  <div style={{position: 'absolute', left: 1080, top: 820, width: 1720, height: 300}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 140, height: 14, background: V.violet, opacity: 0.35}} />
    {['23:00', '03:00', '07:00', '11:00', '15:00'].map((h, i) => (
      <div key={h} style={{position: 'absolute', left: 60 + i * 340, top: 0, fontFamily: BIG, fontSize: 150, color: i % 2 ? V.ink : V.violet}}>{h}</div>
    ))}
  </div>
);
/* 5 · si decide la sera prima */
const FL = 15.34;
const Rewind: React.FC = () => {
  const t = useT();
  const k = gp(t, 14.55, 0.5, 'back.out(1.6)');
  const line = gp(t, 14.2, 0.5, 'power3.out');
  const pulse = 1 + 0.18 * Math.max(0, Math.sin((t - 14.7) * 12));
  return (
    <>
      <Ruler />
      <L z={0.8}><Moon c="#D9C8FF" x={850} y={440} r={lerp(20, 150, gp(t, 14.1, 0.6, 'back.out(1.5)'))} /></L>
      <Say y={330} size={104} align="left" x={80} ws={[{w: 'Si', at: 14.12}, {w: 'decide', at: 14.26}]} />
      <Big s="LA SERA" at={14.54} size={330} y={470} x={62} style={{textAlign: 'left'}} color={V.ink} fade={0.16} />
      <Big s="PRIMA" at={14.88} size={396} y={820} x={62} style={{textAlign: 'left'}} color={V.violet} fade={0.3} />
      <div style={{position: 'absolute', left: 90, top: 1470, width: 900 * line, height: 12, borderRadius: 8, background: '#D9CDF5'}} />
      <div style={{position: 'absolute', left: 130, top: 1410, opacity: k}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 132, height: 132, borderRadius: 80, background: V.violet, transform: `scale(${k * pulse})`, boxShadow: '0 20px 50px rgba(109,59,210,.5)'}} />
        <div style={{position: 'absolute', left: -60, top: 158, width: 260, textAlign: 'center', fontFamily: TXT, fontWeight: 800, fontSize: 50, letterSpacing: -2, color: V.violet}}>stasera</div>
      </div>
      <div style={{position: 'absolute', left: 800, top: 1436, opacity: line}}>
        <div style={{width: 80, height: 80, borderRadius: 50, background: '#fff', border: '12px solid #C9B8F0', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: -110, top: 132, width: 300, textAlign: 'center', fontFamily: TXT, fontWeight: 800, fontSize: 50, letterSpacing: -2, color: '#8E84A5'}}>domani</div>
      </div>
      {/* riavvolgimento */}
      <div style={{position: 'absolute', left: 0, top: 240, width: 1080, textAlign: 'center', fontFamily: BIG, fontSize: 1, opacity: bump(t, 14.0, 0.16)}}>
        <svg width="300" height="170" viewBox="0 0 300 170"><path d="M150 10 L30 85 L150 160 Z M280 10 L160 85 L280 160 Z" fill={V.violet} /></svg>
      </div>
    </>
  );
};

/* 6-7 · stasera tre cose: porta, pagina, quadro che si accorcia, riepilogo */
const Photo: React.FC<{src: string; t0: number; ox: number; oy: number; z0?: number; z1?: number}> = ({src, t0, ox, oy, z0 = 1.06, z1 = 1.24}) => {
  const t = useT();
  const p = Math.max(0, Math.min(1, (t - t0) / 2.2));
  return <Img src={staticFile(P + src)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', transformOrigin: `${ox}% ${oy}%`, transform: `scale(${lerp(z0, z1, gp(p, 0, 1, 'power2.out'))})`}} />;
};
const DOOR = 16.98, PAGE = 18.62, SHORT = 20.22, RECAP = 21.72;
const Three: React.FC = () => {
  const t = useT();
  if (t < FL || t > 23.1) return null;
  const fl = gp(t, FL, 0.42, 'power3.in');
  const door = gp(t, DOOR, 0.62, 'power2.inOut');
  const page = gp(t, PAGE, 0.6, 'power2.inOut');
  const inn = gp(t, SHORT, 0.42, 'expo.inOut');
  const trim = gp(t, 20.9, 0.36, 'back.out(1.3)');
  const rec = gp(t, RECAP, 0.42, 'expo.inOut');
  const up = gp(t, 22.42, 0.5, 'expo.inOut');
  const card = (i: number) => ({left: 90, top: 300 + i * 420, width: 900, height: 380});
  const c3 = card(2);
  // foto 3: tutto schermo → quadro corto → scheda
  const f3 = {left: lerp(lerp(0, 60, trim), c3.left, rec), width: lerp(lerp(1080, 960, trim), c3.width, rec), top: lerp(lerp(0, 430, trim), c3.top, rec), height: lerp(lerp(1920, 1000, trim), c3.height, rec), r: lerp(lerp(0, 56, trim), 44, rec)};
  const items: [string, string, string][] = [['foto_porta.jpg', 'Borsa alla porta', '50% 74%'], ['foto_agenda.jpg', 'Orario in agenda', '50% 60%'], ['foto_corta.jpg', 'Versione corta', '50% 24%']];
  return (
    <AbsoluteFill style={{transform: `translateY(${-up * 1990}px)`, clipPath: fl < 1 ? `circle(${40 + fl * 1900}px at 196px 1476px)` : undefined, overflow: 'hidden', background: V.violet, perspective: 1900}}>
      {/* foto 3 e riepilogo */}
      {t > SHORT - 0.05 ? (
        <>
          <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 40%, #8250E6, ${V.violet} 70%)`}} />
          {[0, 1].map((i) => {
            const p = gp(t, RECAP + 0.08 + i * 0.07, 0.4, 'back.out(1.2)');
            return p > 0 ? <div key={i} style={{position: 'absolute', ...card(i), borderRadius: 44, overflow: 'hidden', transform: `translateX(${(1 - p) * (i ? 1100 : -1100)}px)`, boxShadow: '30px 44px 70px rgba(20,5,60,.45)'}}><Img src={staticFile(P + items[i][0])} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: items[i][2]}} /></div> : null;
          })}
          <div style={{position: 'absolute', left: f3.left, top: f3.top, width: f3.width, height: f3.height, borderRadius: f3.r, overflow: 'hidden', transform: `scale(${lerp(1.25, 1, inn)})`, boxShadow: '30px 44px 80px rgba(20,5,60,.5)'}}>
            <Img src={staticFile(P + 'foto_corta.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', transform: `scale(${1.04 + (t - SHORT) * 0.03})`}} />
          </div>
          {/* barra della durata che si accorcia */}
          <div style={{position: 'absolute', left: 110, top: 1500, width: 860, height: 70, borderRadius: 40, background: 'rgba(255,255,255,.22)', opacity: gp(t, 20.75, 0.2) * (1 - rec)}}>
            <div style={{width: `${lerp(100, 36, gp(t, 20.95, 0.45, 'back.inOut(1.4)'))}%`, height: '100%', borderRadius: 40, background: '#fff'}} />
          </div>
          {items.map(([, s], i) => {
            const p = gp(t, RECAP + 0.22 + i * 0.09, 0.3, 'back.out(1.8)');
            const c = card(i);
            return <div key={s} style={{position: 'absolute', left: c.left + 30, top: c.top + c.height - 128, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', borderRadius: 60, padding: '10px 36px 12px 12px', opacity: Math.min(1, p * 2), transform: `scale(${p})`, transformOrigin: '0 100%', fontFamily: TXT, fontWeight: 800, fontSize: 56, letterSpacing: -2.4, color: V.ink}}>
              <svg width="78" height="78" viewBox="0 0 78 78"><circle cx="39" cy="39" r="39" fill={V.violet} /><path d="M21 40 L34 53 L58 27" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{s}</div>;
          })}
        </>
      ) : null}
      {t > SHORT + 0.1 && t < RECAP + 0.1 ? <div style={{opacity: 1 - rec}}><Glass n="3" y={lerp(560, 236, trim)} at={20.36} size={64} ws={[{w: 'Versione', at: 20.54}, {w: 'corta', at: 20.9}, {w: 'già scelta', at: 21.24}]} /></div> : null}
      {/* foto 2 */}
      {t > PAGE - 0.05 && t < SHORT + 0.45 ? (
        <AbsoluteFill style={{clipPath: `inset(${inn * 50}% 0 ${inn * 50}% 0)`, filter: `brightness(${1 + inn * 0.8})`}}>
          <Photo src="foto_agenda.jpg" t0={PAGE} ox={42} oy={56} z1={1.42} />
          <AbsoluteFill style={{background: `rgba(12,4,34,${0.45 * (1 - page)})`}} />
          <Glass n="2" y={330} at={18.82} ws={[{w: 'Orario', at: 18.96}, {w: 'scritto', at: 19.22}, {w: 'in agenda', at: 19.56}]} />
        </AbsoluteFill>
      ) : null}
      {/* foto 1, che gira come una pagina */}
      {t > DOOR - 0.05 && page < 1 ? (
        <AbsoluteFill style={{transformOrigin: '0 50%', transform: `rotateY(${-page * 112}deg)`, backfaceVisibility: 'hidden', boxShadow: page > 0 ? '60px 0 120px rgba(0,0,0,.5)' : undefined}}>
          <Photo src="foto_porta.jpg" t0={DOOR} ox={42} oy={70} z1={1.3} />
          <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(255,255,255,${page * 0.25}), rgba(10,2,30,${page * 0.55}))`}} />
          <Glass n="1" y={330} at={17.18} ws={[{w: 'Borsa', at: 17.26}, {w: 'vicino', at: 17.54}, {w: 'alla porta', at: 17.84}]} size={62} />
        </AbsoluteFill>
      ) : null}
      {/* lo schermo viola è una porta */}
      {door < 1 ? (
        <AbsoluteFill style={{transformOrigin: '0 50%', transform: `rotateY(${-door * 100}deg)`, backfaceVisibility: 'hidden', background: `linear-gradient(90deg, ${mix('#8250E6', '#3A1C80', door)}, ${mix(V.violet, '#24104F', door)})`}}>
          <div style={{position: 'absolute', inset: '150px 90px 150px', borderRadius: 26, border: '6px solid rgba(255,255,255,.16)', opacity: gp(t, 16.3, 0.3)}} />
          <div style={{position: 'absolute', right: 120, top: 1010, width: 84, height: 84, borderRadius: 60, background: 'radial-gradient(circle at 35% 30%, #FFF3D0, #E3B24C 70%)', boxShadow: '12px 18px 30px rgba(20,5,60,.5)', transform: `scale(${gp(t, 16.5, 0.4, 'back.out(2)')}) rotate(${door * 120}deg)`}} />
          <Say y={300} size={120} color="#fff" ws={[{w: 'Stasera', at: 15.68}, {w: 'fai', at: 16.04}]} />
          <div style={{position: 'absolute', left: 0, top: 440, width: 1080, textAlign: 'center', fontFamily: BIG, fontSize: 900, lineHeight: 1.12, color: '#fff', textShadow: '40px 60px 90px rgba(20,5,60,.45)', transform: `scale(${gp(t, 16.2, 0.42, 'back.out(1.9)')}) rotate(${(1 - gp(t, 16.2, 0.42, 'power3.out')) * -24}deg)`}}>3</div>
          <Say y={1440} size={150} color="#fff" ws={[{w: 'cose', at: 16.44}]} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* 8 · domani non devi convincerti */
const FALL = 24.92, BAG = 25.5;
const EW = 900, ES = EW / 1098, BS = (ES * 404) / 904;                 // la borsa scontornata coincide con quella nella mano
const EX = 120, EY = 420;
const HX = EX + 40 * ES - 31 * BS, HY = EY + 1042 * ES - 328 * BS;
const Tomorrow: React.FC = () => {
  const t = useT();
  const out = gp(t, 25.05, 0.35, 'power3.in');
  const b = gp(t, BAG - 0.28, 0.28, 'power2.in');
  const q = t > BAG ? Math.exp(-(t - BAG) * 7) * Math.cos((t - BAG) * 22) : 0;
  const m = gp(t, 26.02, 0.34, 'expo.inOut');                         // dalla scena alla mano
  const rev = gp(t, 26.22, 0.4, 'power2.out');
  const w0 = 860, w = lerp(w0, 1064 * BS, m), x = lerp(120, HX, m), y = lerp(620, HY, m);
  const walk = Math.max(0, t - 26.4);
  return (
    <>
      <div style={{transform: `translateY(${-out * 1700}px)`}}>
        <Say y={262} size={100} ws={[{w: 'Domani', at: 22.4}, {w: 'alle', at: 22.78}]} />
        <Roll vals={[[0, '07:00'], [22.8, '19:00']]} dur={0.7} size={462} y={400} color={V.violet} fade={0.3} />
        <Say y={1010} size={110} ws={[{w: 'NON', at: 23.82, pill: true, c: V.red}, {w: 'devi', at: 24.12}]} />
      </div>
      <Big s="CONVINCERTI" at={24.32} size={222} y={1170} stagger={0.022} fade={0.4}
        letter={(i) => {
          const d = Math.max(0, t - FALL - ((i * 7) % 11) * 0.022);
          return d > 0 ? {transform: `translate(${(((i * 5) % 7) - 3) * 60 * d}px,${-260 * d + 3600 * d * d}px) rotate(${(((i * 3) % 5) - 2) * 190 * d}deg)`} : {};
        }} />
      <Dots cx={540} cy={1240} at={BAG} dur={0.95} />
      <div style={{opacity: 1 - gp(t, 26.12, 0.16)}}>
        <Say y={300} size={98} w={1000} x={40} ws={[{w: 'Devi', at: 25.44}, {w: 'solo', at: 25.6, c: V.violet}, {w: 'prendere', at: 25.78}]} />
      </div>
      {t > 26.1 ? <L z={0.85}><Big s="LA BORSA" at={26.16} size={290} y={222} color={V.violet} fade={0.25} stagger={0.016} /></L> : null}
      <div style={{position: 'absolute', inset: 0, transform: `translate(${walk * 170}px,${-Math.abs(Math.sin(walk * 7)) * 14}px)`}}>
        {rev > 0 ? <div style={{position: 'absolute', inset: '-400px -900px', clipPath: rev < 1 ? `circle(${rev * 1500}px at ${900 + EX + 200}px ${400 + EY + 930}px)` : undefined}}><Cut src={P + 'donna_esce.webp'} x={900 + EX} y={400 + EY} w={EW} float={0} /></div> : null}
        {b > 0 && rev < 1 ? <Cut src={P + 'borsa.webp'} x={x} y={y - (1 - b) * 1700} w={w} float={0} origin="46% 88%" tr={`scale(${1 + q * 0.12},${1 - q * 0.18})`} /> : null}
      </div>
    </>
  );
};

/* 9 · mandalo a chi dice sempre… */
const Send: React.FC = () => {
  const t = useT();
  const b = gp(t, 27.96, 0.42, 'back.out(1.6)');
  const typed = 'stasera vado 🙃';
  const n = Math.floor(gp(t, 28.62, 0.72, 'none') * [...typed].length);
  const pl = gp(t, 27.1, 0.9, 'power2.inOut');
  const tap = bump(t, 29.55, 0.1);
  const sh = gp(t, 29.2, 0.4, 'back.out(1.8)');
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(90% 55% at 50% 38%, #EFE7FF, ${V.paper} 75%)`}} />
      <L z={0.85}><Big s="MANDALO" at={27.06} size={282} y={236} color={V.violet} fade={0.18} stagger={0.03} /></L>
      <Say y={618} size={78} ws={[{w: 'a', at: 27.54}, {w: 'chi', at: 27.6}, {w: 'dice', at: 27.84}, {w: 'sempre:', at: 28.12}]} />
      <Clone src={CL} at={26.9} w={1120} x={30} />
      <svg width="210" height="190" viewBox="0 0 210 190" style={{position: 'absolute', left: lerp(-240, 1150, pl), top: 760 - Math.sin(pl * Math.PI) * 330, transform: `rotate(${lerp(-24, 22, pl)}deg)`, filter: 'drop-shadow(26px 40px 26px rgba(40,16,100,.35))'}}>
        <path d="M6 92 L204 6 L132 184 L96 118 Z" fill="#fff" /><path d="M204 6 L96 118 L132 184 Z" fill="#CDB9F7" /><path d="M6 92 L204 6 L96 118 Z" fill="#8B5CF0" />
      </svg>
      <div style={{position: 'absolute', left: 90, top: 1416, width: 'fit-content', minWidth: 330, transformOrigin: '10% 100%', transform: `scale(${b}) rotate(${-2 + Math.sin(t * 2) * 0.8}deg)`}}>
        <div style={{background: '#fff', borderRadius: '60px 60px 60px 14px', padding: '34px 48px 40px', fontFamily: TXT, fontWeight: 800, fontSize: 86, letterSpacing: -4, color: V.ink, boxShadow: '30px 46px 80px rgba(25,8,70,.42)', height: 104, boxSizing: 'content-box', lineHeight: '104px', whiteSpace: 'nowrap'}}>
          {t < 28.62 ? <span>{[0, 1, 2].map((i) => <span key={i} style={{display: 'inline-block', width: 30, height: 30, borderRadius: 20, marginRight: 18, background: V.violet, opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 11 - i * 0.9)), transform: `translateY(${-Math.max(0, Math.sin(t * 11 - i * 0.9)) * 16}px)`}} />)}</span> : [...typed].slice(0, n).join('')}
        </div>
      </div>
      <div style={{position: 'absolute', left: 806, top: 1569, width: 164, height: 164, borderRadius: 100, background: V.violet, transform: `scale(${sh * (1 - tap * 0.16)})`, boxShadow: '20px 34px 60px rgba(60,20,150,.5), inset 0 4px 0 rgba(255,255,255,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="92" height="92" viewBox="0 0 92 92"><path d="M8 40 L84 8 L54 84 L42 52 Z" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" /><path d="M84 8 L42 52" stroke="#fff" strokeWidth="8" /></svg>
      </div>
      {t > 29.55 ? <div style={{position: 'absolute', left: 888 - 82, top: 1651 - 82, width: 164, height: 164, borderRadius: 100, border: `8px solid ${V.violet}`, boxSizing: 'border-box', transform: `scale(${1 + gp(t, 29.55, 0.7) * 0.9})`, opacity: 1 - gp(t, 29.55, 0.7)}} /> : null}
    </>
  );
};

export const E1Borsa: React.FC = () => {
  const t = useT();
  const dark = (t > 2.6 && t < 3.9) || (t > FL + 0.2 && t < 22.6);
  return (
    <AbsoluteFill style={{background: V.paper}}>
      <Fonts />
      <Stage keys={CAM} shakes={[[1.68, 26], [LAND, 40], [CUT, 22], [BAG, 26]]} warps={[[9.03, 240]]}>
        <Scene {...S1} from={0} to={4.3}><Hook /></Scene>
        <Scene {...S2} from={3.6} to={7.6}><Run /></Scene>
        <Scene {...S3} from={6.85} to={9.14}><Sofa /></Scene>
        <Scene {...S3} from={9.14} to={14.5}><Problem /></Scene>
        <Scene {...S5} from={13.7} to={16}><Rewind /></Scene>
        <Scene {...S8} from={22} to={27.4}><Tomorrow /></Scene>
        <Scene {...S9} from={26.7} to={99}><Send /></Scene>
      </Stage>
      <Three />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 176, textAlign: 'center', fontFamily: TXT, fontWeight: 700, fontSize: 30, letterSpacing: -0.4, color: dark ? '#fff' : V.ink, opacity: 0.55}}>@riccardofalconi_coach</div>
      <Audio src={staticFile('clone/ed_borsa_mix.wav')} />
    </AbsoluteFill>
  );
};
