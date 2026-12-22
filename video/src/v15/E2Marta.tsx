/**
 * "Marta, le sette di sera" · identità: SERA IN CASA. Si parte di notte e si arriva alla luce quando arriva la soluzione.
 * Camera a tuffo (zoom), non a carrello. Pensieri in corsivo.
 * sette di sera = la luna è un orologio · chi è Marta = tuffo nell'orologio · mollato a febbraio = le spunte finiscono, la pagina si strappa ·
 * sa come va a finire = domino · copertina = la rivista vola via · da lunedì = eco cancellata · borsa/pentola = due mondi, poi si allarga ·
 * tutto/niente = si apre la via di mezzo · corta = l'anello dell'ora si accorcia e si divide in tre · esercizi = tre fasce che si muovono come il gesto ·
 * piano B = la carta si gira · mente fresca = sorge il sole · rivista = il riflesso · chiudono = il cerchio sul 9.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile} from 'remotion';
import {gp} from '../v14/gs';
import {BIG, Big, Box, CamKey, Clone, Cut, Dots, Fonts, L, SHADOW, Say, Scene, Stage, THINK, TXT, V, Vis, bump, lerp, mix, useT} from './ed';
import dat from '../clone/n1_marta.json';

export const E2_DUR = Math.ceil(dat.dur * 30);
const P = 'ed/marta/', CL = P + 'clone.webm';
const LILA = '#B79BF2';
const S = {hook: 0, who: 1600, dom: 3200, copy: 4800, bag: 6400, pot: 7480, mid: 9600, ex: 11200, riky: 12800};
const at = (x: number) => ({x, y: 0});
const CAM: CamKey[] = [
  {t: 0, dur: 0, ...at(S.hook)},
  {t: 3.42, dur: 0.44, x: S.hook, y: -280, s: 5.2, ease: 'power3.in'},         // tuffo nella luna-orologio
  {t: 3.86, dur: 0.001, ...at(S.who), s: 0.72, ease: 'none'},
  {t: 3.87, dur: 0.6, ...at(S.who), ease: 'expo.out'},
  {t: 8.86, dur: 0.34, ...at(S.who), s: 0.3, r: -8, ease: 'power3.in'},
  {t: 9.2, dur: 0.001, ...at(S.dom), s: 1.25, ease: 'none'},
  {t: 9.21, dur: 0.5, ...at(S.dom), ease: 'expo.out'},
  {t: 11.72, dur: 0.001, ...at(S.copy), ease: 'none'},
  {t: 15.98, dur: 0.42, ...at(S.bag)},
  {t: 16.98, dur: 0.46, ...at(S.pot)},
  {t: 18.08, dur: 0.6, x: (S.bag + S.pot) / 2, y: 0, s: 0.5},                   // si allarga: li vede tutti e due
  {t: 20.3, dur: 0.001, ...at(S.mid), ease: 'none'},
  {t: 26.42, dur: 0.001, ...at(S.ex), ease: 'none'},
  {t: 29.06, dur: 0.001, ...at(S.riky), ease: 'none'},
];

/* 1 · orologio-luna */
const Clock: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => {
  const t = useT();
  const k = gp(t, -0.35, 1.0, 'power3.inOut');
  const h = lerp(-60, 210, k), m = lerp(-1080, 0, k) + (t > 0.7 ? Math.sin((t - 0.7) * 40) * Math.exp(-(t - 0.7) * 9) * 5 : 0);
  const beat = 1 + 0.02 * bump(t, 0.7, 0.07) + 0.012 * Math.max(0, Math.sin((t - 2.7) * 12)) * (t > 2.7 ? 1 : 0);
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs><radialGradient id="mk" cx="38%" cy="32%"><stop offset="0" stopColor="#fff" /><stop offset="0.72" stopColor="#F4EEFF" /><stop offset="1" stopColor="#D5C3FA" /></radialGradient></defs>
      <circle cx={cx} cy={cy} r={r * 1.42} fill="#A982FF" opacity={0.2} style={{filter: 'blur(60px)'}} />
      <g transform={`translate(${cx},${cy}) scale(${beat})`}>
        <circle r={r} fill="url(#mk)" />
        {Array.from({length: 12}, (_, i) => <line key={i} y1={-r * 0.9} y2={-r * (i % 3 ? 0.82 : 0.76)} stroke={i === 7 ? V.violet : '#2A1B52'} strokeWidth={i === 7 ? 20 : i % 3 ? 8 : 14} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        <line y1={30} y2={-r * 0.5} stroke={V.violet} strokeWidth={26} strokeLinecap="round" transform={`rotate(${h})`} />
        <line y1={40} y2={-r * 0.74} stroke="#1A0F38" strokeWidth={15} strokeLinecap="round" transform={`rotate(${m})`} />
        <circle r={20} fill="#1A0F38" />
      </g>
    </svg>
  );
};
const Hook: React.FC = () => {
  const t = useT();
  const sag = gp(t, 1.95, 0.5, 'power2.out');
  const q = gp(t, 2.7, 0.4, 'back.out(1.4)');
  const flick = t > 1.9 && t < 2.45 ? 0.3 * Math.abs(Math.sin(t * 47)) : 0;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(90% 55% at 50% 36%, #4A2C9C 0%, #23124F 55%, ${V.night} 100%)`}} />
      {[[120, 260], [950, 330], [90, 900], [1000, 960], [210, 520], [890, 620]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 9, height: 9, borderRadius: 9, background: '#fff', opacity: 0.35 + 0.35 * Math.sin(t * 3 + i * 2)}} />)}
      <L z={0.8}><Clock cx={540} cy={680} r={300} /></L>
      <AbsoluteFill style={{background: 'radial-gradient(60% 26% at 50% 100%, rgba(255,176,92,.55), rgba(255,150,60,0))'}} />
      <Cut src={P + 'cucina.webp'} x={322} y={745} w={560} float={0} origin="36% 88%" tr={`scale(${1 + sag * 0.02},${1 - sag * 0.045}) rotate(${sag * 1.2}deg)`} />
      <Cut src="ed/borsa/borsa.webp" x={lerp(-620, 6, q)} y={1335} w={400} float={0} tr={`rotate(${(1 - q) * -16}deg)`} />
      <Cut src={P + 'pentola.webp'} x={lerp(1240, 716, q)} y={1362} w={390} float={0} tr={`rotate(${(1 - q) * 14}deg)`} />
      <AbsoluteFill style={{background: '#0A0420', opacity: flick}} />
      <Vis a={-1} b={1.78}><Say y={225} size={96} x={20} w={1040} color="#fff" ws={[{w: 'Sono', at: -0.3}, {w: 'le', at: -0.3}, {w: 'sette', at: 0.62, pill: true}, {w: 'di', at: 0.94}, {w: 'sera', at: 1.04}]} /></Vis>
      <Vis a={1.76} b={2.74}><Big s="SEI STANCA" at={1.78} size={236} y={135} color="#FFFFFF" fade={0.25} letter={(i) => { const k = gp(t, 2.1 + ((i * 3) % 7) * 0.04, 0.4, 'power2.in'); return {transform: `rotate(${k * [5, -4, 7, 0, -6, 5, -7, 4, -5, 6][i]}deg) translateY(${k * [20, 8, 30, 0, 14, 26, 10, 32, 18, 24][i]}px)`}; }} /></Vis>
      <Vis a={2.72} b={3.9}><Big s="E ADESSO?" at={2.74} size={238} y={135} color="#FFFFFF" fade={0.25} style={{transform: `scale(${1 + Math.max(0, t - 2.9) * 0.05})`}} /></Vis>
    </>
  );
};

/* 2 · chi è, e cosa è successo l'anno scorso */
const TEAR = 7.72;
const CalPage: React.FC<{title: string; ticks: number; days: number; t0: number; step: number; sad?: boolean; ring?: number}> = ({title, ticks, days, t0, step, sad, ring = 0}) => {
  const t = useT();
  return (
    <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 44, overflow: 'hidden', boxShadow: SHADOW}}>
      <div style={{height: 150, background: V.violet, color: '#fff', fontFamily: BIG, fontSize: 104, lineHeight: '146px', textAlign: 'center', letterSpacing: 2}}>{title}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 10, padding: '26px 30px'}}>
        {Array.from({length: days}, (_, i) => {
          const on = i < ticks ? gp(t, t0 + i * step, 0.16, 'back.out(2.5)') : 0;
          return <div key={i} style={{height: 92, borderRadius: 20, background: on ? mix('#F1ECFB', '#E0D2FB', on) : sad ? '#F0EEF3' : '#F1ECFB', position: 'relative', fontFamily: TXT, fontWeight: 800, fontSize: 34, color: sad && !on ? '#C9C4D3' : '#8B7FA6', textAlign: 'center', lineHeight: '92px'}}>
            {on ? <svg width="100%" height="92" viewBox="0 0 100 92" style={{position: 'absolute', inset: 0, transform: `scale(${on})`}}><path d="M24 48 L44 67 L78 26" fill="none" stroke={V.violet} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}
            {i === 3 && ring > 0 ? <svg width="150" height="150" viewBox="0 0 100 100" style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -75, marginTop: -75, overflow: 'visible'}}><circle cx="50" cy="50" r="44" fill="none" stroke={V.violet} strokeWidth="9" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, ring)} /></svg> : null}
          </div>;
        })}
      </div>
    </div>
  );
};
const Who: React.FC = () => {
  const t = useT();
  const cal = gp(t, 5.42, 0.5, 'back.out(1.3)');
  const tr = gp(t, TEAR, 0.5, 'power2.in');
  const age = Math.round(lerp(0, 38, gp(t, 4.24, 0.44, 'power2.out')));
  const st = gp(t, 7.96, 0.22, 'back.out(2.2)');
  const day = gp(t, 5.98, 0.3, 'back.out(2)');
  const up = gp(t, 5.36, 0.5, 'expo.inOut');
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 30%, #fff, #EFE7FD)'}} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-up * 2300}px)`}}>
        <Big s="MARTA" at={3.92} size={385} y={200} color={V.violet} fade={0.14} />
        <Cut src={P + 'cucina.webp'} x={60} y={640} w={620} float={5} />
        <Box x={620} y={900} w={420} o={gp(t, 4.2, 0.12)}><div style={{fontFamily: BIG, fontSize: 400, lineHeight: 1.05, color: V.ink, textAlign: 'center'}}>{age}</div><div style={{fontFamily: TXT, fontWeight: 800, fontSize: 92, letterSpacing: -4, textAlign: 'center', marginTop: -18, opacity: gp(t, 4.64, 0.2), color: V.violet}}>anni</div></Box>
      </div>
      {t > 5.3 ? <>
        <Vis a={5.4} b={7.2}><Say y={235} size={92} ws={[{w: 'È', at: 5.48}, {w: 'il', at: 5.52}, {w: 'primo', at: 5.62}, {w: 'lunedì', at: 5.84, pill: true}, {w: 'di', at: 6.18, br: true}, {w: 'gennaio', at: 6.32, c: V.violet}]} /></Vis>
        <Vis a={7.16} b={9.4}><Say y={235} size={92} ws={[{w: 'e', at: 7.2}, {w: "l'anno", at: 7.24}, {w: 'scorso', at: 7.36}, {w: 'ha', at: 7.76, br: true}, {w: 'mollato', at: 7.86, pill: true, c: V.red}, {w: 'a', at: 8.14}, {w: 'febbraio', at: 8.24}]} /></Vis>
        <Box x={110} y={610} w={860} h={790} tr={`translateY(${(1 - cal) * 1500}px) rotate(${(1 - cal) * 9 - 1.5}deg)`}>
          <CalPage title="FEBBRAIO" ticks={3} days={28} t0={7.86} step={0.09} sad />
          <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', opacity: st > 0 ? 1 : 0, transform: `scale(${lerp(2.8, 1, Math.min(1, st))}) rotate(-9deg)`}}>
            <span style={{fontFamily: BIG, fontSize: 176, color: V.red, border: `14px solid ${V.red}`, borderRadius: 34, padding: '0 44px 8px', background: 'rgba(255,255,255,.9)', boxShadow: '20px 30px 60px rgba(120,10,30,.25)'}}>MOLLATO</span>
          </div>
          {tr < 1 ? <div style={{position: 'absolute', inset: 0, transformOrigin: '8% 0', transform: `perspective(1600px) rotateX(${tr * 28}deg) rotate(${tr * 34}deg) translate(${tr * -260}px,${tr * 1500}px)`}}>
            <CalPage title="GENNAIO" ticks={t > 7.1 ? 31 : 0} days={31} t0={7.12} step={0.013} ring={t < 7.12 ? day : 0} />
          </div> : null}
        </Box>
      </> : null}
    </>
  );
};

/* 3 · domino */
const Domino: React.FC = () => {
  const t = useT();
  const W = 168, H = 640, SP = 240, X0 = 62, F = 1490;
  const T0 = [9.52, 9.86, 10.2, 10.56];
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#EDE4FD 0%,#FBF9FF 60%,#E4D8FA 74.4%,#D7C7F6 100%)'}} />
      {['FEBBRAIO', 'VENERDÌ', 'MERCOLEDÌ', 'STASERA'].map((s, j) => {
        const i = 3 - j, last = i === 3;
        const big = last ? gp(t, T0[i], 0.78, 'power3.in') : 0; // l'ultima tessera cade addosso a chi guarda
        const a = last ? big * -10 : 47 * gp(t, T0[i], 0.52, 'power2.in');
        const hop = gp(t, 9.0 + i * 0.05, 0.4, 'back.out(1.6)');
        return (
          <div key={s} style={{position: 'absolute', zIndex: last && big > 0.02 ? 5 : undefined, left: X0 + i * SP, top: F - H, width: W, height: H, transformOrigin: last ? '50% 50%' : '100% 100%', transform: `translate(${big * -326}px,${(1 - hop) * 700 - big * 210}px) scale(${1 + big * 7.6}) rotate(${a}deg)`, borderRadius: 26, background: i === 0 ? V.violet : last ? V.ink : '#fff', boxShadow: `inset -14px 0 0 rgba(40,10,110,.14), ${lerp(26, 60, a / 90)}px 40px 60px rgba(30,10,80,.3)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={{writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontFamily: BIG, fontSize: 118, lineHeight: 1, letterSpacing: 3, color: i === 0 || last ? '#fff' : V.ink}}>{s}</span>
          </div>
        );
      })}
      <Vis a={9.0} b={10.3}><Say y={240} size={112} ws={[{w: 'Se', at: 9.2}, {w: 'salta', at: 9.28, c: V.red}, {w: 'stasera…', at: 9.52}]} /></Vis>
      <Vis a={10.26} b={11.42} style={{zIndex: 4}}><Say y={240} size={100} ws={[{w: 'sa', at: 10.32}, {w: 'già', at: 10.42}, {w: 'come', at: 10.58}, {w: 'va', at: 10.74, br: true}, {w: 'a', at: 10.92}, {w: 'finire', at: 11.02, pill: true, c: V.red}]} /></Vis>
    </>
  );
};

/* 4 · copertina, poi l'eco di "da lunedì" */
const Copy: React.FC = () => {
  const t = useT();
  const inn = gp(t, 11.72, 0.45, 'back.out(1.3)');
  const out = gp(t, 13.46, 0.4, 'power3.in');
  const x1 = gp(t, 12.0, 0.16, 'power2.out'), x2 = gp(t, 12.14, 0.16, 'power2.out');
  const wh = gp(t, 13.62, 0.3, 'power2.inOut');
  const cut = gp(t, 15.62, 0.3, 'power3.inOut');
  return (
    <>
      <AbsoluteFill style={{background: mix(V.violet, '#F6F1FF', wh)}} />
      <AbsoluteFill style={{background: V.ink, opacity: 1 - gp(t, 11.72, 0.3)}} />
      <Vis a={11.7} b={13.72}><Say y={250} x={10} w={1060} size={92} color="#fff" ws={[{w: 'Lei', at: 11.84}, {w: 'NON', at: 11.98, pill: true, c: V.red}, {w: 'vuole', at: 12.12}, {w: 'un', at: 12.34, br: true}, {w: 'fisico', at: 12.46}, {w: 'da', at: 12.88}, {w: 'copertina', at: 12.98}]} /></Vis>
      {out < 1 && t < 14 ? <Box x={190} y={570} w={700} h={960} tr={`translate(${out * 900}px,${(1 - inn) * 1500 - out * 500}px) rotate(${3 + (1 - inn) * -14 + out * 50}deg)`} style={{borderRadius: 18, background: 'linear-gradient(160deg,#FFE3EE,#FFC4B8 55%,#F39A9A)', boxShadow: '40px 56px 90px rgba(15,0,60,.5)', overflow: 'hidden'}}>
        <div style={{fontFamily: BIG, fontSize: 176, lineHeight: 1.1, textAlign: 'center', color: '#fff', letterSpacing: -2}}>PERFETTA</div>
        <svg width="700" height="960" viewBox="0 0 700 960" style={{position: 'absolute', inset: 0}}>
          <g fill="#C96A72"><circle cx="350" cy="355" r="98" /><path d="M350 430 c-70 0 -176 40 -196 130 l-34 400 h460 l-34 -400 c-20 -90 -126 -130 -196 -130z" /></g>
          <path d="M252 340 q98 -150 196 0 q10 -170 -98 -170 t-98 170" fill="#8E3F4C" />
        </svg>
        <div style={{position: 'absolute', left: 34, top: 600, fontFamily: BIG, fontSize: 92, lineHeight: 1.08, color: '#fff'}}>FISICO DA<br />COPERTINA</div>
        <div style={{position: 'absolute', left: 36, top: 812, fontFamily: TXT, fontWeight: 800, fontSize: 42, color: '#fff'}}>in 7 giorni, senza fare niente!</div>
        <svg width="700" height="960" viewBox="0 0 700 960" style={{position: 'absolute', inset: 0}}>
          <path d="M70 150 L630 820" stroke={V.red} strokeWidth={44} strokeLinecap="round" pathLength={1} strokeDasharray={1.01} strokeDashoffset={1.01 * (1 - x1)} opacity={x1 > 0 ? 1 : 0} />
          <path d="M630 150 L70 820" stroke={V.red} strokeWidth={44} strokeLinecap="round" pathLength={1} strokeDasharray={1.01} strokeDashoffset={1.01 * (1 - x2)} opacity={x2 > 0 ? 1 : 0} />
        </svg>
      </Box> : null}
      {t > 13.7 ? <>
        <Say y={235} size={84} x={10} w={1060} ws={[{w: 'Vuole', at: 13.86}, {w: 'smettere', at: 14.06, pill: true}, {w: 'di', at: 14.42}, {w: 'dirsi:', at: 14.58}]} />
        <L z={0.8}>{Array.from({length: 7}, (_, i) => {
          const p = gp(t, 14.92 + i * 0.085, 0.35, 'power3.out');
          return <div key={i} style={{position: 'absolute', left: i % 2 ? 24 : 78, top: 400 + i * 190, width: 1000, fontFamily: THINK, fontStyle: 'italic', fontSize: 184 - i * 4, lineHeight: 1, color: V.violet, whiteSpace: 'nowrap', opacity: p * (1 - i * 0.11) * (1 - cut * 0.75), transform: `translateX(${(1 - p) * 120}px)`}}>
            «da lunedì…»
          </div>;
        })}
          <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>{Array.from({length: 7}, (_, i) => <path key={i} d={`M${i % 2 ? 10 : 70} ${524 + i * 190} q 500 -36 960 8`} fill="none" stroke={V.ink} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1.01} strokeDashoffset={1.01 * (1 - gp(t, 15.56 + i * 0.03, 0.2, 'power2.out'))} opacity={t > 15.56 + i * 0.03 ? 1 : 0} />)}</svg>
        </L>
        <Cut src={P + 'sorriso.webp'} x={250} y={lerp(2000, 830, gp(t, 13.78, 0.5, 'expo.out'))} w={760} float={0} />
      </> : null}
    </>
  );
};

/* 5 · la borsa e la pentola */
const Bag: React.FC = () => {
  const t = useT();
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 55%, #8E63E6, #5426AF)'}} />
      <Big s="BORSA" at={16.4} size={400} y={350} color="#FFFFFF" fade={0.1} />
      <Vis a={15.9} b={20.5}><Say y={250} size={92} color="#fff" ws={[{w: 'Guarda', at: 16.16}, {w: 'la', at: 16.38}]} style={{opacity: 1 - gp(t, 18.1, 0.2)}} /></Vis>
      <Cut src="ed/borsa/borsa.webp" x={90} y={820} w={960} float={8} tr={`scale(${1 + 0.05 * bump(t, 16.6, 0.12)})`} />
    </>
  );
};
const Pot: React.FC = () => {
  const t = useT();
  const boil = Math.sin(t * 38) * 3;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 60%, #FFE7C9, #F5B777)'}} />
      <Big s="PENTOLA" at={17.4} size={312} y={420} color={V.ink} fade={0.1} />
      <Say y={250} size={92} ws={[{w: 'guarda', at: 17.14}, {w: 'la', at: 17.36}]} style={{opacity: 1 - gp(t, 18.1, 0.2)}} />
      <Cut src={P + 'pentola.webp'} x={90} y={870} w={960} float={0} tr={`rotate(${boil * 0.18}deg) translateY(${boil}px)`} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const q = (t * 0.55 + i / 6) % 1; return <div key={i} style={{position: 'absolute', left: 300 + (i * 97) % 420 + Math.sin(t * 2 + i) * 34, top: 960 - q * 620, width: 190 + q * 170, height: 190 + q * 170, borderRadius: 200, background: '#fff', opacity: 0.5 * Math.sin(q * Math.PI), filter: 'blur(34px)'}} />; })}
    </>
  );
};
/* sopra le due metà: la via d'uscita */
const Never: React.FC = () => {
  const t = useT();
  if (t < 18.05 || t >= 20.3) return null;
  const o = gp(t, 19.02, 0.5, 'expo.inOut');
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 540 - 540 * o, width: 1080 * o, top: 0, bottom: 0, background: 'radial-gradient(70% 46% at 50% 55%, #fff, #EDE3FE)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -540 + 540 * o, width: 1080, top: 0, bottom: 0}}>
          <Big s="MAI" at={19.12} size={520} y={300} color={V.violet} fade={0.16} />
          <Cut src={P + 'sorriso.webp'} x={160} y={810} w={800} float={4} />
          <Big s="FATTO" at={19.56} size={400} y={1330} color="#FFFFFF" fade={0.72} style={{filter: 'drop-shadow(0 12px 40px rgba(40,10,110,.6))'}} />
        </div>
      </div>
      <Vis a={18.2} b={20.5}><Say y={232} size={92} color={mix('#FFFFFF', V.ink, o)} ws={[{w: 'E', at: 18.38}, {w: 'fa', at: 18.44}, {w: 'una', at: 18.54}, {w: 'cosa', at: 18.66}, {w: 'che', at: 18.86}, ...(t > 18.9 ? [{w: 'non', at: 19.0}] : [])]} w={1040} x={20} /></Vis>
    </AbsoluteFill>
  );
};

/* 6 · né tutto né niente: la versione corta */
const Mid: React.FC = () => {
  const t = useT();
  const op = gp(t, 22.0, 0.55, 'expo.inOut');
  const cx = 540, cy = 930, R = 330;
  const f = lerp(1, 1 / 3, gp(t, 22.92, 0.6, 'power3.inOut'));
  const n = Math.round(lerp(60, 20, gp(t, 22.92, 0.6, 'power3.inOut')));
  const three = gp(t, 24.5, 0.35, 'power3.inOut');
  const C = 2 * Math.PI * R;
  const note = gp(t, 25.36, 0.38, 'back.out(1.5)');
  const lines = ['squat', 'spinta', 'tirata'];
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 48%, #fff, #EDE3FE)'}} />
      {t < 22.7 ? <>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-op * 1100}px)`}}>
          <Say y={245} size={92} ws={[{w: 'Non', at: 20.26, pill: true, c: V.red}, {w: 'sceglie', at: 20.48}, {w: 'tra', at: 20.94}]} />
          <Big s="TUTTO" at={21.08} size={455} y={350} color={V.violet} fade={0.5} stagger={0.012} style={{transform: `scale(${1 + 0.05 * bump(t, 21.3, 0.12)})`}} />
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${op * 1100}px)`}}>
          <Say y={968} size={92} ws={[{w: 'e', at: 21.36}]} />
          <Big s="NIENTE" at={21.46} size={400} y={1060} color="#B9AFC9" fade={0.02} stagger={0.02} />
        </div>
      </> : null}
      {t > 22.05 ? <>
        <Vis a={22.2} b={24.45}><Say y={235} size={92} ws={[{w: 'Fa', at: 22.38}, {w: 'la', at: 22.5}, {w: 'versione', at: 22.6}, {w: 'corta', at: 22.9, pill: true}]} /></Vis>
        <Vis a={24.4} b={26.6}><Say y={235} size={92} ws={[{w: 'tre', at: 24.52}, {w: 'esercizi', at: 24.62}, {w: 'scritti', at: 25.42, c: V.violet, br: true}, {w: 'prima', at: 25.74, pill: true}]} /></Vis>
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${gp(t, 22.06, 0.5, 'back.out(1.3)')}) translateY(${-note * 60}px)`, filter: 'drop-shadow(26px 38px 36px rgba(40,15,110,.28))'}}>
          <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#E2D6FA" strokeWidth={92} />
          {three <= 0 ? <circle cx={cx} cy={cy} r={R} fill="none" stroke={V.violet} strokeWidth={92} strokeDasharray={`${C * f} ${C}`} transform={`rotate(-90 ${cx} ${cy})`} />
            : [0, 1, 2].map((i) => <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke={[V.violet, '#8D62E3', '#B08EF0'][i]} strokeWidth={92 + 26 * bump(t, 24.62 + i * 0.17, 0.09)} strokeDasharray={`${C * (lerp(1 / 9, 1 / 3, three) - 0.018)} ${C}`} transform={`rotate(${-90 + i * lerp(40, 120, three)} ${cx} ${cy})`} />)}
        </svg>
        <div style={{position: 'absolute', left: 0, width: 1080, top: cy - 232 - note * 60, textAlign: 'center', opacity: gp(t, 22.2, 0.2)}}>
          <div style={{fontFamily: BIG, fontSize: 340, lineHeight: 1.05, color: V.ink}}>{t < 24.5 ? n : 3}</div>
          <div style={{fontFamily: TXT, fontWeight: 800, fontSize: 64, letterSpacing: -2, color: V.violet, marginTop: -26}}>{t < 24.5 ? 'minuti' : 'esercizi'}</div>
        </div>
        {note > 0 ? <Box x={230} y={1080} w={620} h={560} tr={`translateY(${(1 - note) * 1000}px) rotate(${-4 + (1 - note) * 20}deg)`} style={{background: 'linear-gradient(170deg,#FFF6C9,#FFE99A)', borderRadius: 14, boxShadow: '34px 48px 70px rgba(40,15,100,.34)', padding: '56px 60px'}}>
          <div style={{position: 'absolute', left: 230, top: -30, width: 170, height: 62, background: 'rgba(109,59,210,.55)', transform: 'rotate(3deg)'}} />
          {lines.map((l, i) => <div key={l} style={{fontFamily: THINK, fontStyle: 'italic', fontSize: 118, lineHeight: 1.26, color: '#2B1C57', clipPath: `inset(-10% ${100 - 100 * gp(t, 25.5 + i * 0.19, 0.24, 'power1.inOut')}% -20% -5%)`}}>{i + 1}. {l}</div>)}
        </Box> : null}
      </> : null}
    </>
  );
};

/* 7 · tre fasce, ognuna entra come si muove l'esercizio */
const Ex: React.FC = () => {
  const t = useT();
  const cl = gp(t, 28.78, 0.3, 'power3.in');
  const B = [
    {s: 'SQUAT', src: 'foto_squat.jpg', a: 26.44, big: 1010, small: 640, f: (p: number) => `translateY(${(1 - p) * -1920}px)`},
    {s: 'SPINTA', src: 'foto_spinta.jpg', a: 27.12, big: 930, small: 560, f: (p: number) => `translateX(${(1 - p) * -1100}px)`},
    {s: 'TIRATA', src: 'foto_tirata.jpg', a: 27.94, big: 940, small: 800, f: (p: number) => `translateX(${(1 - p) * 1100}px)`},
  ];
  // la fascia attiva è grande (si vede tutto il gesto), quelle già dette si stringono
  const k1 = gp(t, B[1].a, 0.4, 'expo.out'), k2 = gp(t, B[2].a, 0.4, 'expo.out');
  const H = [lerp(lerp(1920, 560, k1), 400, k2), lerp(1360, 400, k2), 1120];
  let acc = 0;
  return (
    <AbsoluteFill style={{background: V.night}}>
      {B.map((b, i) => {
        const p = gp(t, b.a, 0.36, 'expo.out'), h = H[i], y = acc; acc += h;
        const life = Math.max(0, t - b.a), g = Math.min(1, Math.max(0, (h - 400) / 720));
        const mv = i === 0 ? `translateY(${Math.sin(life * 4) * 18}px)` : `translateX(${(i === 1 ? 1 : -1) * Math.sin(life * 4) * 20}px)`;
        const top = Math.max(h - 2040, Math.min(-10, h / 2 - lerp(b.small, b.big, g)));
        return p > 0 ? (
          <div key={b.s} style={{position: 'absolute', left: 0, top: y + cl * (960 - (y + h / 2)), width: 1080, height: h, overflow: 'hidden', transform: `${b.f(p)} scaleY(${1 - cl})`}}>
            <Img src={staticFile(P + b.src)} style={{position: 'absolute', left: -40, top, width: 1160, transform: `${mv} scale(${1.03 + life * 0.012})`}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(180deg,rgba(15,4,40,0),rgba(15,4,40,.82))'}} />
            <Big s={b.s} at={b.a + 0.08} size={lerp(190, 300, g)} y={h - lerp(236, i === 0 && k1 < 1 ? lerp(720, 380, k1) : 380, g)} x={50} color="#FFFFFF" fade={0.5} style={{textAlign: 'left'}} />
            <div style={{position: 'absolute', right: 46, top: 44, width: 116, height: 116, borderRadius: 60, background: V.violet, color: '#fff', fontFamily: BIG, fontSize: 74, lineHeight: '110px', textAlign: 'center', transform: `scale(${gp(t, b.a + 0.12, 0.4, 'back.out(2)')})`}}>{i + 1}</div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: '#fff'}} />
          </div>
        ) : null;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 955, height: 10, background: LILA, opacity: cl, boxShadow: `0 0 60px ${LILA}`}} />
    </AbsoluteFill>
  );
};

/* 8 · il segreto, con Riccardo: dalla notte alla luce */
const PlanCard: React.FC<{l: string; t1: string; t2: string; x: number; t0: number; on?: boolean}> = ({l, t1, t2, x, t0, on}) => {
  const p = gp(useT(), t0, 0.42, 'back.out(1.6)');
  return (
    <Box x={x} y={545} w={440} h={400} o={p > 0 ? 1 : 0} tr={`translateY(${(1 - p) * 300}px) scale(${p}) rotate(${x < 400 ? -2.5 : 2.5}deg)`} style={{borderRadius: 44, background: on ? V.violet : '#fff', color: on ? '#fff' : V.ink, boxShadow: SHADOW, padding: '18px 36px'}}>
      <div style={{fontFamily: BIG, fontSize: 190, lineHeight: 1.1}}>{l}</div>
      <div style={{fontFamily: TXT, fontWeight: 800, fontSize: 46, letterSpacing: -1.8, lineHeight: 1.12, opacity: 0.95}}>{t1}<br />{t2}</div>
    </Box>
  );
};
const Riky: React.FC = () => {
  const t = useT();
  const d = gp(t, 31.62, 0.8, 'power2.inOut');                 // mente fresca: si fa giorno
  const vio = gp(t, 36.78, 0.36, 'power3.inOut');              // l'invito
  const flip = gp(t, 30.24, 0.42, 'power2.inOut');
  const card = gp(t, 29.86, 0.36, 'back.out(1.5)');
  const ink = mix(V.white, V.ink, d);
  const typed = 'RIPARTO'.slice(0, Math.max(0, Math.min(7, Math.floor((t - 38.7) / 0.062) + 1)));
  const sent = gp(t, 39.26, 0.36, 'back.out(1.3)');
  const bar = gp(t, 38.3, 0.36, 'back.out(1.4)') * (1 - gp(t, 40.06, 0.2, 'power2.in'));
  const cal = gp(t, 40.3, 0.4, 'back.out(1.3)');
  const cir = gp(t, 41.5, 0.34, 'power2.inOut');
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(100% 60% at 50% 55%, ${mix('#5A35B8', '#FFFFFF', d)} 0%, ${mix('#1E0F47', '#E9DDFD', d)} 78%)`}} />
      <div style={{position: 'absolute', left: 540 - 420, top: lerp(1700, 660, d), width: 840, height: 840, borderRadius: 500, background: 'radial-gradient(circle,#FFF3C4 0%,#FFD777 46%,rgba(255,215,119,0) 70%)', opacity: d * (1 - vio) * 0.95}} />
      {vio > 0 ? <div style={{position: 'absolute', inset: 0, background: `radial-gradient(90% 55% at 50% 60%, #9A72EC, ${V.violet})`, clipPath: `circle(${vio * 130}% at 50% 72%)`}} /> : null}
      <Vis a={29.0} b={30.06}><Say y={300} size={120} color="#fff" ws={[{w: 'Il', at: 29.18}]} /><Big s="SEGRETO?" at={29.3} size={284} y={420} color="#FFFFFF" fade={0.2} /></Vis>
      <Vis a={30.0} b={31.7}><Say y={235} size={88} color={ink} x={20} w={1040} ws={[{w: 'Il', at: 30.08}, {w: 'piano', at: 30.18}, {w: 'B', at: 30.34, pill: true}, {w: "l'aveva", at: 30.56}, {w: 'deciso', at: 30.84, br: true}, {w: 'prima', at: 31.18, c: LILA}]} /></Vis>
      <Vis a={31.66} b={32.76}><Say y={262} size={124} x={10} w={1060} color={ink} ws={[{w: 'a', at: 31.72}, {w: 'mente', at: 31.8}, {w: 'fresca', at: 31.94, c: V.violet}]} /></Vis>
      <Vis a={29.8} b={32.76}>
        <Box x={375} y={500} w={330} h={440} tr={`translateY(${(1 - card) * 900}px) perspective(1400px) rotateY(${flip * 180}deg) scale(${1 + 0.12 * Math.sin(flip * Math.PI)})`} style={{transformStyle: 'preserve-3d'}}>
          {['A', 'B'].map((l, i) => <div key={l} style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: i ? 'rotateY(180deg)' : undefined, borderRadius: 44, background: i ? V.violet : '#fff', color: i ? '#fff' : V.ink, boxShadow: '26px 40px 70px rgba(10,0,50,.45)', fontFamily: BIG, fontSize: 370, lineHeight: '420px', textAlign: 'center'}}>{l}</div>)}
        </Box>
      </Vis>
      <Vis a={32.72} b={35.0}>
        <Say y={235} size={88} x={20} w={1040} ws={[{w: 'È', at: 32.82}, {w: 'la', at: 32.9}, {w: 'prima', at: 32.98, pill: true}, {w: 'cosa', at: 33.2}, {w: 'che', at: 33.46}, {w: 'preparo', at: 33.62, br: true}, {w: 'con', at: 34.02}, {w: 'chi', at: 34.12}, {w: 'seguo', at: 34.26, c: V.violet}]} />
        <PlanCard l="A" t1="per quando" t2="va tutto bene" x={76} t0={33.1} /><PlanCard l="B" t1="per quando" t2="salta tutto" x={564} t0={33.56} on />
      </Vis>
      <Vis a={34.96} b={36.8}><div style={{position: 'absolute', left: 60, width: 960, top: 400, textAlign: 'center', fontFamily: THINK, fontStyle: 'italic', fontSize: 148, lineHeight: 1.08, color: V.ink, clipPath: `inset(-10% ${100 - 100 * gp(t, 35.05, 0.95, 'power1.inOut')}% -10% 0)`}}>È una storia<br />di fantasia</div></Vis>
      <Vis a={36.76} b={38.36}>
        <Say y={235} size={92} color="#fff" ws={[{w: 'Ma', at: 36.9}, {w: 'se', at: 37.2}, {w: 'ti', at: 37.3}, {w: 'ci', at: 37.42}, {w: 'sei', at: 37.56}]} />
        <Big s="RIVISTA" at={37.7} size={352} y={330} color="#FFFFFF" fade={0.9} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scaleY(-1)', transformOrigin: '50% 742px', opacity: 0.42, WebkitMaskImage: 'linear-gradient(0deg,transparent 60%,#000 70%)'}}><Big s="RIVISTA" at={37.82} size={352} y={330} color="#FFFFFF" fade={0.9} style={{transform: `skewX(${Math.sin(t * 7) * 2.5}deg)`}} /></div>
      </Vis>
      <Vis a={38.3} b={40.2}>
        <Say y={250} size={120} color="#fff" ws={[{w: 'Scrivimi', at: 38.42}]} />
        <Big s="RIPARTO" at={38.8} size={340} y={380} color="#FFFFFF" fade={0.35} />
        <Say y={800} size={96} color="#fff" ws={[{w: 'in', at: 39.18}, {w: 'DM', at: 39.3, pill: true, c: V.ink}]} />
      </Vis>
      <Vis a={40.1} b={99}>
        <Say y={225} size={86} color="#fff" x={20} w={1040} ws={[{w: 'Le', at: 40.24}, {w: 'iscrizioni', at: 40.34}, {w: 'chiudono', at: 40.9, pill: true, c: V.ink}]} />
        <Box x={300} y={370} w={480} h={540} tr={`translateY(${(1 - cal) * -1100}px) rotate(${-3 + (1 - cal) * 16}deg)`} style={{borderRadius: 48, background: '#fff', overflow: 'hidden', boxShadow: '34px 50px 90px rgba(15,0,60,.5)'}}>
          <div style={{height: 126, background: V.ink, color: '#fff', fontFamily: BIG, fontSize: 84, lineHeight: '122px', textAlign: 'center', letterSpacing: 3}}>GENNAIO</div>
          <div style={{fontFamily: BIG, fontSize: 370, lineHeight: '400px', textAlign: 'center', color: V.violet, transform: `scale(${1 + 0.1 * bump(t, 41.6, 0.1)})`}}>9</div>
          <svg width="480" height="540" style={{position: 'absolute', inset: 0}}><ellipse cx="240" cy="330" rx="178" ry="184" fill="none" stroke={V.red} strokeWidth={20} strokeLinecap="round" pathLength={1} strokeDasharray={1.02} strokeDashoffset={1.02 * (1 - cir)} transform="rotate(-60 240 330)" opacity={cir > 0 ? 1 : 0} /></svg>
        </Box>
      </Vis>
      <Clone src={CL} at={29.06} w={1080} x={10} shadow={lerp(0.5, 0.3, d)} />
      {/* messaggio privato */}
      <Box x={110} y={1610} w={860} h={150} o={bar > 0 ? 1 : 0} tr={`translateY(${(1 - bar) * 700}px)`} style={{borderRadius: 80, background: '#fff', boxShadow: '26px 40px 70px rgba(15,0,60,.45)', display: 'flex', alignItems: 'center', paddingLeft: 56}}>
        <span style={{fontFamily: TXT, fontWeight: 800, fontSize: 70, letterSpacing: -2, color: V.ink}}>{sent > 0 ? '' : typed}{sent > 0 ? <span style={{color: '#A79DBD', fontWeight: 700}}>Messaggio…</span> : <span style={{color: V.violet, opacity: Math.sin(t * 14) > 0 ? 1 : 0.2}}>|</span>}</span>
        <div style={{position: 'absolute', right: 20, top: 20, width: 110, height: 110, borderRadius: 60, background: V.violet, transform: `scale(${1 - 0.18 * bump(t, 39.24, 0.06)})`}}><svg width="110" height="110" viewBox="0 0 110 110"><path d="M30 56 L80 32 L64 82 L52 62 Z" fill="#fff" /></svg></div>
      </Box>
      {sent > 0 && t < 40.3 ? <Box x={470} y={lerp(1610, 1440, sent)} w={500} h={140} o={1 - gp(t, 40.06, 0.2)} tr={`scale(${lerp(0.7, 1, sent)})`} origin="100% 100%" style={{borderRadius: '70px 70px 18px 70px', background: V.ink, color: '#fff', fontFamily: TXT, fontWeight: 800, fontSize: 76, letterSpacing: -2, lineHeight: '132px', textAlign: 'center', boxShadow: '20px 34px 60px rgba(15,0,60,.45)'}}>RIPARTO</Box> : null}
      <Box x={0} y={1640} w={1080} o={gp(t, 41.2, 0.4)} style={{textAlign: 'center', fontFamily: TXT, fontWeight: 800, fontSize: 46, letterSpacing: -1, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,.6)'}}>@riccardofalconi_coach</Box>
    </>
  );
};

export const E2Marta: React.FC = () => (
  <AbsoluteFill style={{background: V.night}}>
    <Fonts />
    <Stage keys={CAM} shakes={[[7.98, 26], [10.04, 10], [10.38, 12], [10.72, 14], [11.1, 24], [22.0, 10], [25.6, 14], [26.72, 16], [27.4, 16], [28.2, 16], [40.6, 14]]} warps={[[30.45, 0]]} bg="#23124F">
      <Scene x={S.hook} y={0} from={0} to={3.88}><Hook /></Scene>
      <Scene x={S.who} y={0} from={3.84} to={9.21}><Who /></Scene>
      <Scene x={S.dom} y={0} from={9.18} to={11.73}><Domino /></Scene>
      <Scene x={S.copy} y={0} from={11.7} to={16.5}><Copy /></Scene>
      <Scene x={S.bag} y={0} from={15.9} to={20.3}><Bag /></Scene>
      <Scene x={S.pot} y={0} from={16.9} to={20.3}><Pot /></Scene>
      <Scene x={S.mid} y={0} from={20.28} to={26.43}><Mid /></Scene>
      <Scene x={S.ex} y={0} from={26.4} to={29.07}><Ex /></Scene>
      <Scene x={S.riky} y={0} from={29.04} to={99}><Riky /></Scene>
    </Stage>
    <Never />
    <Audio src={staticFile('clone/e2_marta_mix.wav')} />
  </AbsoluteFill>
);
