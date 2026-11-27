import { angleBetween, angleFromVertical, interiorAngle, sub, type Pt } from './geometry';

export type Side = 'L' | 'R';
export type Role = 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle' | 'heel' | 'toe' | 'otherHip';

/** Indici dei punti MediaPipe Pose (lato del paziente). */
const LM: Record<Side, Record<Role, number>> = {
  L: { shoulder: 11, elbow: 13, wrist: 15, hip: 23, knee: 25, ankle: 27, heel: 29, toe: 31, otherHip: 24 },
  R: { shoulder: 12, elbow: 14, wrist: 16, hip: 24, knee: 26, ankle: 28, heel: 30, toe: 32, otherHip: 23 },
};

export const landmarkIndex = (side: Side, role: Role) => LM[side][role];

export type Geometry =
  /** angolo al vertice (punti: a, vertice, c) */
  | { kind: 'joint'; roles: [Role, Role, Role]; value: (interior: number) => number }
  /** segmento rispetto alla verticale (punti: origine, estremo) */
  | { kind: 'vertical'; roles: [Role, Role]; dir: 'up' | 'down'; value: (fromVertical: number) => number }
  /** angolo tra due segmenti (punti: s1 origine, s1 estremo, s2 origine, s2 estremo) */
  | { kind: 'twoSeg'; roles: [Role, Role, Role, Role]; value: (between: number) => number };

export type Joint = 'Spalla' | 'Gomito' | 'Anca' | 'Ginocchio' | 'Caviglia';
export const JOINTS: Joint[] = ['Spalla', 'Gomito', 'Anca', 'Ginocchio', 'Caviglia'];

export interface TestDef {
  id: string;
  joint: Joint;
  name: string;
  /** valore di riferimento (ROM normale, AAOS) */
  normal: number;
  view: 'di lato' | 'di fronte';
  setup: string[];
  geometry: Geometry;
}

const flexFromInterior = (i: number) => 180 - i;

export const TESTS: TestDef[] = [
  {
    id: 'shoulder_er',
    joint: 'Spalla',
    name: 'Rotazione esterna (abd. 90°)',
    normal: 90,
    view: 'di lato',
    setup: [
      'Paziente supino, spalla abdotta a 90°, gomito flesso a 90°, avambraccio verticale (0°).',
      'Telefono in verticale e in bolla, all’altezza del gomito, che guarda lungo l’omero.',
      'Ruota la mano verso la testa: si misura l’avambraccio rispetto alla verticale.',
    ],
    geometry: { kind: 'vertical', roles: ['elbow', 'wrist'], dir: 'up', value: (v) => v },
  },
  {
    id: 'shoulder_ir',
    joint: 'Spalla',
    name: 'Rotazione interna (abd. 90°)',
    normal: 70,
    view: 'di lato',
    setup: [
      'Paziente supino, spalla abdotta a 90°, gomito flesso a 90°, avambraccio verticale (0°).',
      'Telefono in verticale e in bolla, all’altezza del gomito, che guarda lungo l’omero.',
      'Ruota la mano verso i piedi, senza che la spalla si sollevi dal lettino.',
    ],
    geometry: { kind: 'vertical', roles: ['elbow', 'wrist'], dir: 'up', value: (v) => v },
  },
  {
    id: 'shoulder_flex',
    joint: 'Spalla',
    name: 'Flessione',
    normal: 180,
    view: 'di lato',
    setup: [
      'Paziente in piedi, di profilo, braccio lungo il fianco e gomito esteso.',
      'Solleva il braccio in avanti e in alto il più possibile, senza inarcare la schiena.',
      'Si misura l’angolo tra tronco (anca–spalla) e braccio (spalla–gomito).',
    ],
    geometry: { kind: 'joint', roles: ['hip', 'shoulder', 'elbow'], value: (i) => i },
  },
  {
    id: 'shoulder_ext',
    joint: 'Spalla',
    name: 'Estensione',
    normal: 60,
    view: 'di lato',
    setup: [
      'Paziente in piedi, di profilo, gomito esteso.',
      'Porta il braccio indietro il più possibile senza flettere il tronco in avanti.',
    ],
    geometry: { kind: 'joint', roles: ['hip', 'shoulder', 'elbow'], value: (i) => i },
  },
  {
    id: 'shoulder_abd',
    joint: 'Spalla',
    name: 'Abduzione',
    normal: 180,
    view: 'di fronte',
    setup: [
      'Paziente in piedi, di fronte (o di schiena) al telefono, palmo in avanti.',
      'Solleva il braccio lateralmente fino in alto senza inclinare il tronco.',
    ],
    geometry: { kind: 'joint', roles: ['hip', 'shoulder', 'elbow'], value: (i) => i },
  },
  {
    id: 'elbow_flex',
    joint: 'Gomito',
    name: 'Flessione',
    normal: 150,
    view: 'di lato',
    setup: [
      'Paziente di profilo, braccio lungo il fianco, palmo in avanti.',
      'Fletti il gomito al massimo. 0° = gomito completamente esteso.',
    ],
    geometry: { kind: 'joint', roles: ['shoulder', 'elbow', 'wrist'], value: flexFromInterior },
  },
  {
    id: 'hip_flex',
    joint: 'Anca',
    name: 'Flessione',
    normal: 120,
    view: 'di lato',
    setup: [
      'Paziente supino, di profilo rispetto al telefono.',
      'Porta il ginocchio (flesso) verso il petto; l’altra gamba resta distesa sul lettino.',
      'Si misura la coscia (anca–ginocchio) rispetto al tronco (anca–spalla).',
    ],
    geometry: { kind: 'joint', roles: ['shoulder', 'hip', 'knee'], value: flexFromInterior },
  },
  {
    id: 'hip_ext',
    joint: 'Anca',
    name: 'Estensione',
    normal: 30,
    view: 'di lato',
    setup: [
      'Paziente prono, di profilo rispetto al telefono, ginocchio esteso.',
      'Solleva la gamba dal lettino senza ruotare il bacino.',
    ],
    geometry: { kind: 'joint', roles: ['shoulder', 'hip', 'knee'], value: flexFromInterior },
  },
  {
    id: 'hip_abd',
    joint: 'Anca',
    name: 'Abduzione',
    normal: 45,
    view: 'di fronte',
    setup: [
      'Paziente supino (o in piedi), telefono sopra/di fronte, bacino ben visibile.',
      'Allarga la gamba lateralmente con il ginocchio esteso, senza ruotare il bacino.',
      'Si misura la coscia rispetto alla linea delle due anche (0° = coscia perpendicolare).',
    ],
    geometry: { kind: 'joint', roles: ['otherHip', 'hip', 'knee'], value: (i) => i - 90 },
  },
  {
    id: 'hip_add',
    joint: 'Anca',
    name: 'Adduzione',
    normal: 30,
    view: 'di fronte',
    setup: [
      'Paziente supino, telefono di fronte, l’altra gamba leggermente abdotta per fare spazio.',
      'Porta la gamba verso l’interno, oltre la linea mediana.',
    ],
    geometry: { kind: 'joint', roles: ['otherHip', 'hip', 'knee'], value: (i) => 90 - i },
  },
  {
    id: 'hip_ir',
    joint: 'Anca',
    name: 'Rotazione interna',
    normal: 45,
    view: 'di fronte',
    setup: [
      'Paziente seduto sul bordo del lettino, anca e ginocchio a 90°, telefono di fronte.',
      'Porta il piede verso l’esterno (la tibia ruota l’anca internamente).',
      'Si misura la tibia (ginocchio–caviglia) rispetto alla verticale.',
    ],
    geometry: { kind: 'vertical', roles: ['knee', 'ankle'], dir: 'down', value: (v) => v },
  },
  {
    id: 'hip_er',
    joint: 'Anca',
    name: 'Rotazione esterna',
    normal: 45,
    view: 'di fronte',
    setup: [
      'Paziente seduto sul bordo del lettino, anca e ginocchio a 90°, telefono di fronte.',
      'Porta il piede verso l’interno (la tibia ruota l’anca esternamente).',
      'Si misura la tibia (ginocchio–caviglia) rispetto alla verticale.',
    ],
    geometry: { kind: 'vertical', roles: ['knee', 'ankle'], dir: 'down', value: (v) => v },
  },
  {
    id: 'knee_flex',
    joint: 'Ginocchio',
    name: 'Flessione',
    normal: 135,
    view: 'di lato',
    setup: [
      'Paziente prono o supino, di profilo rispetto al telefono.',
      'Fletti il ginocchio al massimo. 0° = ginocchio esteso.',
    ],
    geometry: { kind: 'joint', roles: ['hip', 'knee', 'ankle'], value: flexFromInterior },
  },
  {
    id: 'ankle_df',
    joint: 'Caviglia',
    name: 'Dorsiflessione',
    normal: 20,
    view: 'di lato',
    setup: [
      'Paziente seduto o supino, piede di profilo e ben visibile (anche tallone e punta).',
      'Porta la punta del piede verso la tibia.',
      'Si misura la tibia rispetto alla pianta (tallone–punta): 0° = piede a 90°.',
    ],
    geometry: { kind: 'twoSeg', roles: ['ankle', 'knee', 'heel', 'toe'], value: (b) => 90 - b },
  },
  {
    id: 'ankle_pf',
    joint: 'Caviglia',
    name: 'Plantiflessione',
    normal: 50,
    view: 'di lato',
    setup: [
      'Paziente seduto o supino, piede di profilo e ben visibile (anche tallone e punta).',
      'Spingi la punta del piede verso il basso.',
    ],
    geometry: { kind: 'twoSeg', roles: ['ankle', 'knee', 'heel', 'toe'], value: (b) => b - 90 },
  },
  {
    id: 'ankle_lunge',
    joint: 'Caviglia',
    name: 'Affondo in carico (knee to wall)',
    normal: 35,
    view: 'di lato',
    setup: [
      'Paziente in affondo frontale verso il muro, piede testato davanti, tallone a terra.',
      'Telefono di lato, in verticale e in bolla, all’altezza della caviglia.',
      'Porta il ginocchio avanti verso il muro senza staccare il tallone: si misura l’inclinazione della tibia.',
    ],
    geometry: { kind: 'vertical', roles: ['ankle', 'knee'], dir: 'up', value: (v) => v },
  },
];

export const testById = (id: string) => TESTS.find((t) => t.id === id);

/** Calcola il valore clinico (gradi) dai punti in pixel, nell'ordine dei ruoli. */
export function computeValue(t: TestDef, p: Pt[]): number {
  const g = t.geometry;
  if (g.kind === 'joint') return g.value(interiorAngle(p[0], p[1], p[2]));
  if (g.kind === 'vertical') return g.value(angleFromVertical(p[0], p[1], g.dir));
  return g.value(angleBetween(sub(p[1], p[0]), sub(p[3], p[2])));
}

export const sideLabel = (s: Side) => (s === 'L' ? 'Sinistro' : 'Destro');
export const sideShort = (s: Side) => (s === 'L' ? 'Sx' : 'Dx');

/** Asimmetria percentuale tra due lati rispetto al migliore. */
export function asymmetry(l?: number, r?: number): number | null {
  if (l == null || r == null) return null;
  const max = Math.max(Math.abs(l), Math.abs(r));
  if (max < 1) return 0;
  return (Math.abs(l - r) / max) * 100;
}
