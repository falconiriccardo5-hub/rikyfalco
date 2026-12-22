/** Personaggi 2D visti di fronte (stesso tratto dei reel: contorni neri, testa grande):
 *  la ragazza allenata, la mamma (Marta), la figlia (Sofia) e il cugino "so tutto io".
 *  Origine = pavimento, al centro dei piedi. Altezza adulto ~700 unità. */
import React from 'react';
import {C, OUT} from '../brand';
import {ik2, Pt} from '../v13/Girl';

export type Kind = 'girl' | 'mum' | 'kid' | 'cousin';
export type Mouth = 'smile' | 'sad' | 'open' | 'flat' | 'smug';
export type PersonProps = {
  kind: Kind;
  x: number;
  y: number;
  s?: number;
  t?: number; // secondi, per respiro, battito di ciglia e parlato
  sq?: number; // 0..1 squat
  valgus?: number; // 0..1 ginocchia in dentro
  handL?: Pt; // mano a sinistra dello schermo (coordinate locali)
  handR?: Pt;
  mouth?: Mouth;
  brow?: number; // -1 preoccupato .. 1 sicuro
  look?: number; // -1..1 sguardo
  lookY?: number;
  tilt?: number; // gradi testa
  talk?: boolean;
  sit?: number; // 0..1 seduto
  hold?: React.ReactNode; // oggetto nella mano destra
  sweat?: number;
};

const SKIN = '#F6D7BE';
const LOOK = {
  girl: {hair: '#17171A', top: '#F07A63', topD: '#D9624C', bottom: '#1F6F74', leg: SKIN, shoe: '#FFFFFF', head: 1},
  mum: {hair: '#6B4226', top: '#D9A32B', topD: '#B98616', bottom: '#4C6E9E', leg: '#4C6E9E', shoe: '#F1EFEA', head: 1},
  kid: {hair: '#8A5A33', top: '#F5F3EE', topD: '#E07A66', bottom: '#F07A63', leg: '#F07A63', shoe: '#6D3BD2', head: 1.18},
  cousin: {hair: '#26211E', top: '#2E7D5B', topD: '#1F5C42', bottom: '#2E7D5B', leg: '#2E7D5B', shoe: '#FFFFFF', head: 1.02},
} as const;

const Limb: React.FC<{pts: Pt[]; w: number; col: string}> = ({pts, w, col}) => {
  const d = 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  return (
    <g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const Person: React.FC<PersonProps> = ({kind, x, y, s = 1, t = 0, sq = 0, valgus = 0, handL, handR, mouth = 'smile', brow = 0, look = 0, lookY = 0, tilt = 0, talk, sit = 0, hold, sweat = 0}) => {
  const L = LOOK[kind];
  const breathe = Math.sin(t * 2.2) * 3;
  const drop = sq * 112 + sit * 130;
  const hipY = -290 + drop;
  const shY = -475 + drop * 0.92 + breathe;
  const headY = -590 + drop * 0.9 + breathe;
  const footX = lerp(52, 92, sq);
  const knee = (side: 1 | -1): Pt => {
    const out = footX * lerp(1.0, 1.6, sq) * (1 - sq * valgus) + sq * valgus * 14;
    return [side * lerp(out, 92, sit), lerp(lerp(-158, -128, sq), hipY + 40, sit)];
  };
  const hipX = lerp(46, 58, sq);
  const sh = (side: 1 | -1): Pt => [side * 82, shY + 22];
  const restL: Pt = [-122, shY + 215];
  const restR: Pt = [122, shY + 215];
  const hl = handL ?? restL;
  const hr = handR ?? restR;
  const el = ik2(sh(-1), hl, 112, 112, -1);
  const er = ik2(sh(1), hr, 112, 112, 1);
  const blink = (t * 0.9 + (kind === 'kid' ? 0.4 : 0)) % 3.1 < 0.12;
  const mo = talk ? 8 + 12 * Math.abs(Math.sin(t * 11)) : 0;
  const armCol = kind === 'girl' || kind === 'kid' ? SKIN : L.top;
  const R = 88 * L.head;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={20} fill="rgba(0,0,0,.16)" />
      {/* capelli dietro */}
      {(kind === 'girl' || kind === 'mum') && (
        <g transform={`translate(${R * 0.55},${headY - R * 0.55}) rotate(${Math.sin(t * 2.6) * 5})`}>
          <path d="M 0 0 C 80 -30 130 30 104 120 C 96 160 70 180 58 196 C 66 130 40 70 0 40 Z" fill={L.hair} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        </g>
      )}
      {/* gambe */}
      {([-1, 1] as const).map((side) => {
        const hip: Pt = [side * hipX * 0.8, hipY];
        const k = knee(side);
        const foot: Pt = [side * footX, -34];
        return (
          <g key={side}>
            <Limb pts={[hip, k, foot]} w={kind === 'kid' ? 44 : 50} col={L.leg} />
            {kind === 'girl' && <Limb pts={[hip, [lerp(hip[0], k[0], 0.55), lerp(hip[1], k[1], 0.55)]]} w={62} col={L.bottom} />}
            <path d={`M ${foot[0] - 36} ${foot[1] + 34} Q ${foot[0] - 34} ${foot[1] - 20} ${foot[0]} ${foot[1] - 20} Q ${foot[0] + 34} ${foot[1] - 20} ${foot[0] + 36} ${foot[1] + 34} Z`} fill={L.shoe} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
          </g>
        );
      })}
      <rect x={-22} y={shY - 46} width={44} height={60} fill={SKIN} stroke={C.ink} strokeWidth={OUT} />
      {/* bacino */}
      <path d={`M ${-hipX - 22} ${hipY - 34} L ${hipX + 22} ${hipY - 34} L ${hipX + 14} ${hipY + 34} Q 0 ${hipY + 52} ${-hipX - 14} ${hipY + 34} Z`} fill={L.bottom} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* busto */}
      <path d={`M -88 ${shY + 8} Q 0 ${shY - 30} 88 ${shY + 8} L ${hipX + 20} ${hipY - 20} Q 0 ${hipY - 2} ${-hipX - 20} ${hipY - 20} Z`} fill={L.top} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {kind === 'mum' && <path d={`M -30 ${shY - 8} L 0 ${shY + 62} L 30 ${shY - 8} Q 0 ${shY + 6} -30 ${shY - 8} Z`} fill="#1F6F74" stroke={C.ink} strokeWidth={4} />}
      {kind === 'mum' && <line x1={0} y1={shY + 62} x2={0} y2={hipY - 14} stroke={C.ink} strokeWidth={4} />}
      {kind === 'kid' && (
        <g>
          <path d={`M -46 ${shY + 70} L 46 ${shY + 70} L ${hipX + 18} ${hipY - 18} Q 0 ${hipY} ${-hipX - 18} ${hipY - 18} Z`} fill={L.bottom} stroke={C.ink} strokeWidth={5} />
          <path d={`M -46 ${shY + 70} L -66 ${shY + 8} M 46 ${shY + 70} L 66 ${shY + 8}`} stroke={L.bottom} strokeWidth={20} />
        </g>
      )}
      {kind === 'cousin' && (
        <g>
          <line x1={0} y1={shY} x2={0} y2={hipY - 12} stroke="#fff" strokeWidth={8} />
          <path d={`M -70 ${shY + 24} L ${-hipX - 4} ${hipY - 40} M 70 ${shY + 24} L ${hipX + 4} ${hipY - 40}`} stroke="#fff" strokeWidth={12} />
        </g>
      )}
      {/* braccia */}
      <Limb pts={[sh(-1), el, hl]} w={kind === 'kid' ? 32 : 36} col={armCol} />
      <Limb pts={[sh(1), er, hr]} w={kind === 'kid' ? 32 : 36} col={armCol} />
      <circle cx={hl[0]} cy={hl[1]} r={21} fill={SKIN} stroke={C.ink} strokeWidth={5} />
      {hold && <g transform={`translate(${hr[0]},${hr[1]})`}>{hold}</g>}
      <circle cx={hr[0]} cy={hr[1]} r={21} fill={SKIN} stroke={C.ink} strokeWidth={5} />
      {kind === 'girl' && <rect x={hl[0] - 18} y={hl[1] - 34} width={36} height={14} rx={6} fill={C.blue} stroke={C.ink} strokeWidth={3} />}
      {/* testa */}
      <g transform={`rotate(${tilt} 0 ${headY + R})`}>
        <circle cx={0} cy={headY} r={R} fill={SKIN} stroke={C.ink} strokeWidth={OUT} />
        {[-1, 1].map((d) => (
          <circle key={d} cx={d * (R - 4)} cy={headY + 12} r={17} fill={SKIN} stroke={C.ink} strokeWidth={4} />
        ))}
        {/* capelli davanti */}
        {kind === 'girl' && <path d={`M ${-R} ${headY + 6} C ${-R - 6} ${headY - R * 1.25} ${R + 6} ${headY - R * 1.25} ${R} ${headY + 6} C ${R * 0.7} ${headY - R * 0.5} ${R * 0.1} ${headY - R * 0.35} ${-R * 0.35} ${headY - R * 0.6} C ${-R * 0.55} ${headY - R * 0.25} ${-R * 0.8} ${headY - R * 0.2} ${-R} ${headY + 6} M ${-R + 4} ${headY} q -10 50 8 70 M ${R - 4} ${headY} q 10 50 -8 70`} fill={L.hair} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />}
        {kind === 'girl' && <circle cx={R * 0.62} cy={headY - R * 0.78} r={19} fill={C.blue} stroke={C.ink} strokeWidth={4} />}
        {kind === 'mum' && <path d={`M ${-R - 4} ${headY + 40} C ${-R - 20} ${headY - R * 1.3} ${R + 14} ${headY - R * 1.35} ${R + 2} ${headY + 10} C ${R * 0.6} ${headY - R * 0.6} ${-R * 0.2} ${headY - R * 0.25} ${-R * 0.55} ${headY - R * 0.62} C ${-R * 0.6} ${headY - R * 0.2} ${-R * 0.95} ${headY - R * 0.05} ${-R - 4} ${headY + 40} Z`} fill={L.hair} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />}
        {kind === 'kid' && (
          <g>
            <path d={`M ${-R - 2} ${headY + 34} C ${-R - 14} ${headY - R * 1.28} ${R + 14} ${headY - R * 1.28} ${R + 2} ${headY + 34} C ${R * 0.75} ${headY - R * 0.55} ${-R * 0.75} ${headY - R * 0.55} ${-R - 2} ${headY + 34} Z`} fill={L.hair} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
            <rect x={R * 0.32} y={headY - R * 0.82} width={46} height={16} rx={8} fill={C.blue} stroke={C.ink} strokeWidth={4} transform={`rotate(24 ${R * 0.55} ${headY - R * 0.75})`} />
          </g>
        )}
        {kind === 'cousin' && (
          <g>
            <path d={`M ${-R} ${headY - 8} C ${-R} ${headY - R * 1.2} ${-R * 0.5} ${headY - R * 1.05} ${-R * 0.35} ${headY - R * 1.45} C ${-R * 0.1} ${headY - R * 1.1} ${R * 0.2} ${headY - R * 1.2} ${R * 0.3} ${headY - R * 1.5} C ${R * 0.45} ${headY - R * 1.05} ${R} ${headY - R * 1.1} ${R} ${headY - 8} C ${R * 0.6} ${headY - R * 0.55} ${-R * 0.6} ${headY - R * 0.55} ${-R} ${headY - 8} Z`} fill={L.hair} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
            <path d={`M ${-R + 2} ${headY - R * 0.42} Q 0 ${headY - R * 0.72} ${R - 2} ${headY - R * 0.42} L ${R - 8} ${headY - R * 0.18} Q 0 ${headY - R * 0.46} ${-R + 8} ${headY - R * 0.18} Z`} fill="#F59E0B" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {/* occhi */}
        {[-1, 1].map((d) => (
          <g key={d}>
            {blink ? (
              <path d={`M ${d * 34 - 14} ${headY + 6} q 14 10 28 0`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            ) : (
              <g>
                <ellipse cx={d * 34 + look * 7} cy={headY + 6 + lookY * 7} rx={11} ry={15} fill={C.ink} />
                <circle cx={d * 34 + look * 7 + 4} cy={headY + 1 + lookY * 7} r={4} fill="#fff" />
              </g>
            )}
            <line x1={d * 16} y1={headY - 24 + brow * 9} x2={d * 54} y2={headY - 24 - brow * 9 + (kind === 'cousin' && d > 0 ? -10 : 0)} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
        {(kind === 'kid' || kind === 'girl' || kind === 'mum') && [-1, 1].map((d) => <circle key={d} cx={d * 56} cy={headY + 34} r={12} fill="#F4A58F" opacity={0.55} />)}
        {mo > 0 ? (
          <ellipse cx={0} cy={headY + 48} rx={15} ry={mo * 0.8} fill="#7A2E2E" stroke={C.ink} strokeWidth={5} />
        ) : mouth === 'open' ? (
          <ellipse cx={0} cy={headY + 48} rx={14} ry={17} fill="#7A2E2E" stroke={C.ink} strokeWidth={5} />
        ) : (
          <path
            d={mouth === 'smile' ? `M -26 ${headY + 40} q 26 28 52 0` : mouth === 'sad' ? `M -24 ${headY + 56} q 24 -22 48 0` : mouth === 'smug' ? `M -24 ${headY + 46} q 30 18 52 -10` : `M -20 ${headY + 48} h 40`}
            fill="none"
            stroke={C.ink}
            strokeWidth={6}
            strokeLinecap="round"
          />
        )}
        {kind === 'cousin' && <path d={`M -18 ${headY + 70} q 18 10 36 0`} fill="none" stroke={C.ink} strokeWidth={8} opacity={0.35} strokeLinecap="round" />}
        {sweat > 0 && <path d={`M ${R - 6} ${headY - 30 + ((t * 70) % 40)} q 16 24 0 32 q -16 -8 0 -32`} fill="#7CC4F0" stroke={C.ink} strokeWidth={4} opacity={sweat} />}
      </g>
    </g>
  );
};
