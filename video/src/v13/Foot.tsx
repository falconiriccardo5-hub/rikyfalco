/** Piede illustrato per i reel su alluce valgo, piedi e caviglie (Gennaio 2027).
 *  FootTop: piede visto dall'alto (o dalla pianta) con alluce valgo regolabile, muscoli, mappa del carico, tripode.
 *  FootSide: piede e gamba di lato per "piede corto" e sollevamenti sui polpacci. */
import React from 'react';
import {C, OUT, mix} from '../brand';

const SKIN = '#F3D6BE';
const SKIN_D = '#E2B99A';

type TopProps = {
  x: number;
  y: number;
  s?: number;
  valgus?: number; // 0 alluce dritto · 1 alluce valgo marcato
  inflam?: number; // alone rosso sulla "cipolla"
  muscles?: number; // muscoli del piede in viola
  heatBad?: number; // carico concentrato sotto l'alluce
  tripod?: number; // tre appoggi + triangolo
  bones?: number; // linee delle ossa e angolo
  pulse?: number; // 0..1 battito per l'infiammazione
  sole?: boolean; // vista dalla pianta (colore leggermente più scuro)
};

/** capsula (dito) da base a punta */
const capsule = (bx: number, by: number, len: number, w: number) => `M ${bx - w / 2} ${by} L ${bx - w / 2} ${by - len + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${bx + w / 2} ${by - len + w / 2} L ${bx + w / 2} ${by} Z`;

export const FootTop: React.FC<TopProps> = ({x, y, s = 1, valgus = 0, inflam = 0, muscles = 0, heatBad = 0, tripod = 0, bones = 0, pulse = 0, sole}) => {
  const ang = 22 * valgus; // rotazione dell'alluce verso le altre dita
  const bump = 12 + 32 * valgus;
  const fill = sole ? SKIN_D : SKIN;
  // dita minori: [x base, lunghezza dalla base 330, larghezza]
  const toes: [number, number, number][] = [
    [198 + 8 * valgus, 172, 54],
    [251 + 5 * valgus, 152, 48],
    [298 + 2 * valgus, 128, 43],
    [337, 100, 37],
  ];
  const big = capsule(116, 350, 205, 86);
  const bigT = `rotate(${ang} 116 340)`;
  const body = (
    <>
      <ellipse cx={200} cy={770} rx={112} ry={118} />
      <path d="M 92 770 C 78 620 72 480 78 350 L 342 350 C 348 480 322 620 308 770 Z" />
      <ellipse cx={208} cy={352} rx={136} ry={62} />
      <circle cx={80 - 6 * valgus} cy={345} r={bump} />
      {toes.map(([bx, len, w], i) => (
        <path key={i} d={capsule(bx, 335, len, w)} />
      ))}
    </>
  );
  const pz = 0.6 + 0.4 * Math.sin(pulse * Math.PI * 2);
  const gaps = [173, 226, 276, 319];
  return (
    <g transform={`translate(${x},${y}) scale(${s}) translate(-208,-480)`}>
      <defs>
        <radialGradient id="fhot">
          <stop offset="0%" stopColor={C.red} stopOpacity={0.95} />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="fok">
          <stop offset="0%" stopColor={C.blue} stopOpacity={0.9} />
          <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="finf">
          <stop offset="0%" stopColor={C.red} stopOpacity={0.9} />
          <stop offset="100%" stopColor={C.red} stopOpacity={0} />
        </radialGradient>
        <clipPath id="fclip">
          {body}
          <path d={big} transform={bigT} />
        </clipPath>
      </defs>
      {/* contorno unico: forme spesse in nero, poi riempimento */}
      <g fill={C.ink} stroke={C.ink} strokeWidth={OUT * 2.4} strokeLinejoin="round">
        {body}
      </g>
      <g fill={fill}>{body}</g>
      {/* solchi tra le dita */}
      <g stroke={C.ink} strokeWidth={4} strokeLinecap="round">
        {gaps.slice(1).map((gx, i) => (
          <line key={i} x1={gx + 2 * valgus} y1={335 - toes[i + 1][1] + 40} x2={gx + 2 * valgus} y2={318} />
        ))}
      </g>
      {/* alluce, disegnato sopra: con l'alluce valgo si piega verso le altre dita */}
      <path d={big} transform={bigT} fill={fill} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <ellipse cx={208} cy={360} rx={128} ry={50} fill={fill} />
      <circle cx={80 - 6 * valgus} cy={345} r={bump - OUT * 0.6} fill={fill} />
      {/* unghie */}
      {!sole && (
        <g fill="#FBEDE2" stroke={C.ink} strokeWidth={3}>
          <rect x={96} y={160} width={40} height={34} rx={12} transform={bigT} />
          {toes.map(([bx, len, w], i) => (
            <rect key={i} x={bx - w * 0.28} y={335 - len + 10} width={w * 0.56} height={w * 0.44} rx={7} />
          ))}
        </g>
      )}
      <g clipPath="url(#fclip)">
        {muscles > 0 && (
          <g opacity={muscles}>
            <path d="M 98 730 C 80 610 84 480 100 360 C 118 370 128 390 130 410 C 128 510 132 630 150 730 Z" fill={C.blue} opacity={0.75} />
            <path d="M 160 710 C 150 610 156 480 176 395 L 270 395 C 280 480 270 610 250 710 Z" fill={C.blueL} opacity={0.75} />
            {[205, 245, 285].map((xx) => (
              <line key={xx} x1={xx} y1={395} x2={xx + 6} y2={318} stroke={C.blue} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
            ))}
          </g>
        )}
        {heatBad > 0 && (
          <g opacity={heatBad}>
            <circle cx={104} cy={362} r={105} fill="url(#fhot)" />
            <circle cx={200} cy={770} r={70} fill="url(#fhot)" opacity={0.35} />
          </g>
        )}
        {tripod > 0 && (
          <g opacity={tripod}>
            {[
              [200, 780],
              [116, 355],
              [318, 380],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={95} fill="url(#fok)" />
            ))}
          </g>
        )}
        {bones > 0 && (
          <g opacity={bones} stroke="#fff" strokeLinecap="round" fill="none">
            <line x1={150} y1={650} x2={106} y2={345} strokeWidth={26} />
            <line x1={116} y1={330} x2={116} y2={175} strokeWidth={22} transform={bigT} />
            {[205, 252, 298, 336].map((xx, i) => (
              <line key={i} x1={192 + i * 22} y1={650} x2={xx} y2={345} strokeWidth={16} opacity={0.7} />
            ))}
          </g>
        )}
      </g>
      {inflam > 0 && <circle cx={74 - 6 * valgus} cy={345} r={70 + 18 * pz} fill="url(#finf)" opacity={inflam * pz} />}
      {bones > 0.3 && valgus > 0.1 && (
        <g opacity={bones}>
          <line x1={116} y1={340} x2={116} y2={120} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
          <path d={`M 116 200 A 140 140 0 0 1 ${116 + 140 * Math.sin((ang * Math.PI) / 180)} ${340 - 140 * Math.cos((ang * Math.PI) / 180)}`} fill="none" stroke={C.red} strokeWidth={9} />
        </g>
      )}
      {tripod > 0.2 && (
        <g opacity={tripod}>
          <polygon points="200,780 116,355 318,380" fill="none" stroke={C.ink} strokeWidth={8} strokeDasharray="18 12" strokeLinejoin="round" />
          {[
            [200, 780],
            [116, 355],
            [318, 380],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={24} fill={C.blue} stroke={C.ink} strokeWidth={OUT} />
          ))}
        </g>
      )}
    </g>
  );
};

/** piede e gamba di lato, rivolti a destra. arch = arco attivo (piede corto), heel = tallone sollevato */
export const FootSide: React.FC<{x: number; y: number; s?: number; arch?: number; heel?: number; calf?: number; footGlow?: number}> = ({x, y, s = 1, arch = 0, heel = 0, calf = 0, footGlow = 0}) => {
  const th = (26 * heel * Math.PI) / 180; // il tallone sale ruotando attorno all'avampiede (300, 0)
  const rot = (p: [number, number]): [number, number] => {
    const dx = p[0] - 300;
    const dy = p[1];
    return [300 + dx * Math.cos(th) - dy * Math.sin(th), dx * Math.sin(th) + dy * Math.cos(th)];
  };
  const ank = rot([45, -150]);
  const legDx = ank[0] - 45;
  const legDy = ank[1] + 150;
  const archY = -(18 + 46 * arch);
  const foot = `M -10 0 C -40 0 -48 -40 -30 -70 L 20 -150 L 70 -150 C 90 -110 130 -80 190 -55 C 240 -36 300 -26 330 -8 C 340 0 330 6 318 6 L 250 6 C 200 ${archY} 80 ${archY} 30 4 Z`;
  const deg = (th * 180) / Math.PI;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={150} cy={14} rx={210} ry={16} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(${legDx},${legDy})`}>
        <path d="M 14 -150 C -6 -260 -30 -360 -10 -470 C 0 -540 40 -600 50 -680 L 150 -680 C 150 -600 130 -520 112 -440 C 96 -340 84 -240 78 -150 Z" fill={SKIN} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        {calf > 0 && <path d="M -6 -470 C -22 -400 -14 -320 10 -250 C 30 -320 34 -420 20 -490 Z" fill={C.blue} opacity={0.7 * calf} />}
        <path d="M 40 -680 L 160 -680 L 170 -760 L 30 -760 Z" fill="#1F7A7A" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      </g>
      <g transform={`rotate(${deg} 300 0)`}>
        <path d={foot} fill={SKIN} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        {footGlow > 0 && <path d={`M 40 0 C 90 ${archY + 8} 200 ${archY + 8} 245 0 C 200 -30 90 -30 40 0 Z`} fill={C.blue} opacity={0.75 * footGlow} />}
        <circle cx={48} cy={-120} r={14} fill={SKIN_D} stroke={C.ink} strokeWidth={4} />
      </g>
      <rect x={-140} y={6} width={560} height={14} rx={7} fill="#3A3D42" />
    </g>
  );
};

/** scarpa stretta vista dall'alto (sagoma) che si chiude sul piede */
export const ShoeOutline: React.FC<{x: number; y: number; s?: number; close?: number; wide?: number}> = ({x, y, s = 1, close = 1, wide = 0}) => {
  const w = mix(1, 1.35, wide);
  return (
    <g transform={`translate(${x},${y}) scale(${s * w},${s}) translate(-208,-480)`} opacity={close}>
      <path d="M 200 900 C 70 900 60 760 70 600 C 76 420 60 250 120 150 C 160 80 270 80 310 150 C 360 250 350 420 345 600 C 340 760 330 900 200 900 Z" fill="none" stroke={C.ink} strokeWidth={14} strokeDasharray="28 16" />
    </g>
  );
};

export const footPulse = (t: number) => (t * 1.2) % 1;
export {mix};
