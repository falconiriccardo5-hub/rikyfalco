import { angleBetween, angleFromVertical, interiorAngle, sub, type Pt } from './geometry';

export type Side = 'L' | 'R';
export type Role =
  | 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle' | 'heel' | 'toe' | 'otherHip'
  | 'midShoulder' | 'midHip';

/** Indici dei punti MediaPipe Pose (lato del paziente); due indici = punto medio. */
const LM: Record<Side, Record<Role, number[]>> = {
  L: { shoulder: [11], elbow: [13], wrist: [15], hip: [23], knee: [25], ankle: [27], heel: [29], toe: [31], otherHip: [24], midShoulder: [11, 12], midHip: [23, 24] },
  R: { shoulder: [12], elbow: [14], wrist: [16], hip: [24], knee: [26], ankle: [28], heel: [30], toe: [32], otherHip: [23], midShoulder: [11, 12], midHip: [23, 24] },
};

export const landmarkIndices = (side: Side, role: Role) => LM[side][role];

export type Geometry =
  /** angolo al vertice (punti: a, vertice, c) */
  | { kind: 'joint'; roles: [Role, Role, Role]; value: (interior: number) => number }
  /** segmento rispetto alla verticale (punti: origine, estremo) */
  | { kind: 'vertical'; roles: [Role, Role]; dir: 'up' | 'down'; value: (fromVertical: number) => number }
  /** angolo tra due segmenti (punti: s1 origine, s1 estremo, s2 origine, s2 estremo) */
  | { kind: 'twoSeg'; roles: [Role, Role, Role, Role]; value: (between: number) => number }
  /** segmento rispetto all'asse del corpo (punti: asse da, asse a, origine, estremo) */
  | { kind: 'axis'; roles: [Role, Role, Role, Role]; value: (between: number) => number };

export type Joint = 'Spalla' | 'Gomito' | 'Anca' | 'Ginocchio' | 'Caviglia';
export const JOINTS: Joint[] = ['Spalla', 'Gomito', 'Anca', 'Ginocchio', 'Caviglia'];
export const GROUPS = ['Rotazioni spalla', 'Rotazioni anca', 'Altri test'] as const;
export type Group = (typeof GROUPS)[number];

export interface TestDef {
  id: string;
  joint: Joint;
  group: Group;
  name: string;
  /** posizione del paziente */
  position: string;
  /** valore di riferimento */
  normal: number;
  view: string;
  /** come tenere il telefono: in verticale (livella) o orizzontale guardando in giù */
  camera: 'vertical' | 'top';
  setup: string[];
  geometry: Geometry;
}

const flexFromInterior = (i: number) => 180 - i;
const id = (v: number) => v;

const SH_90 = (dir: 'ER' | 'IR'): TestDef => ({
  id: dir === 'ER' ? 'shoulder_er' : 'shoulder_ir',
  joint: 'Spalla',
  group: 'Rotazioni spalla',
  name: dir === 'ER' ? 'Rotazione esterna a 90°' : 'Rotazione interna a 90°',
  position: 'Supino a terra',
  normal: dir === 'ER' ? 90 : 70,
  view: 'a terra, di lato, allineato all’omero',
  camera: 'vertical',
  setup: [
    'Paziente supino a terra, spalla abdotta a 90°, gomito flesso a 90°, avambraccio verticale verso il soffitto (= 0°).',
    'Telefono appoggiato a terra (o su un supporto basso) all’altezza del gomito, in verticale e in bolla, che guarda lungo il braccio verso la spalla.',
    dir === 'ER'
      ? 'Il paziente ruota la mano verso la testa, verso il pavimento: si misura l’avambraccio (gomito–polso) rispetto alla verticale.'
      : 'Il paziente ruota la mano verso i piedi, senza sollevare la spalla da terra: si misura l’avambraccio (gomito–polso) rispetto alla verticale.',
  ],
  geometry: { kind: 'vertical', roles: ['elbow', 'wrist'], dir: 'up', value: id },
});

const SH_0 = (dir: 'ER' | 'IR'): TestDef => ({
  id: dir === 'ER' ? 'shoulder_er0' : 'shoulder_ir0',
  joint: 'Spalla',
  group: 'Rotazioni spalla',
  name: dir === 'ER' ? 'Rotazione esterna gomito al fianco' : 'Rotazione interna gomito al fianco',
  position: 'Supino a terra',
  normal: dir === 'ER' ? 60 : 70,
  view: 'a terra, dalla testa (o dai piedi) del paziente',
  camera: 'vertical',
  setup: [
    'Paziente supino a terra, gomito appoggiato al fianco (braccio lungo il corpo), gomito flesso a 90°, avambraccio verticale verso il soffitto (= 0°).',
    'Telefono a terra dietro la testa (o oltre i piedi) del paziente, in verticale e in bolla, che guarda lungo il corpo: gomito e polso ben visibili.',
    dir === 'ER'
      ? 'Il paziente apre la mano verso l’esterno, verso il pavimento, tenendo il gomito attaccato al fianco: si misura l’avambraccio rispetto alla verticale.'
      : 'Il paziente porta la mano verso la pancia tenendo il gomito al fianco: si misura l’avambraccio rispetto alla verticale.',
  ],
  geometry: { kind: 'vertical', roles: ['elbow', 'wrist'], dir: 'up', value: id },
});

const HIP = (dir: 'IR' | 'ER', pos: 'seated' | 'supine' | 'prone'): TestDef => {
  const ir = dir === 'IR';
  const base = {
    id: `hip_${dir.toLowerCase()}${pos === 'seated' ? '' : '_' + pos}`,
    joint: 'Anca' as Joint,
    group: 'Rotazioni anca' as Group,
    name: ir ? 'Rotazione interna' : 'Rotazione esterna',
    normal: ir ? 40 : 45,
  };
  if (pos === 'seated')
    return {
      ...base,
      name: `${base.name} da seduto`,
      position: 'Seduto',
      view: 'di fronte al paziente',
      camera: 'vertical',
      setup: [
        'Paziente seduto (su lettino, panca o rialzo) con anca e ginocchio a 90°, tibia verticale (= 0°), coscia ferma.',
        'Telefono di fronte al paziente, all’altezza del ginocchio, in verticale e in bolla.',
        ir
          ? 'Il paziente porta il piede verso l’esterno: si misura la tibia (ginocchio–caviglia) rispetto alla verticale.'
          : 'Il paziente porta il piede verso l’interno: si misura la tibia (ginocchio–caviglia) rispetto alla verticale.',
      ],
      geometry: { kind: 'vertical', roles: ['knee', 'ankle'], dir: 'down', value: id },
    };
  if (pos === 'prone')
    return {
      ...base,
      name: `${base.name} da prono`,
      position: 'Prono a terra',
      view: 'a terra, dai piedi del paziente',
      camera: 'vertical',
      setup: [
        'Paziente prono a terra, bacino appoggiato, ginocchio flesso a 90°, tibia verticale verso il soffitto (= 0°).',
        'Telefono a terra oltre i piedi del paziente, in verticale e in bolla, che guarda lungo la coscia: ginocchio e caviglia ben visibili.',
        ir
          ? 'Il paziente lascia cadere il piede verso l’esterno, senza sollevare il bacino: si misura la tibia rispetto alla verticale.'
          : 'Il paziente porta il piede verso l’interno (oltre l’altra gamba), senza sollevare il bacino: si misura la tibia rispetto alla verticale.',
      ],
      geometry: { kind: 'vertical', roles: ['knee', 'ankle'], dir: 'up', value: id },
    };
  return {
    ...base,
    name: `${base.name} da supino`,
    position: 'Supino a terra',
    view: 'dall’alto, sopra il paziente',
    camera: 'top',
    setup: [
      'Paziente supino a terra, anca e ginocchio a 90° (coscia verticale, tibia parallela al pavimento e al corpo = 0°).',
      'Telefono tenuto orizzontale sopra il paziente, guardando verso il basso: spalle, bacino, ginocchio e caviglia nell’inquadratura.',
      ir
        ? 'Il paziente porta il piede verso l’esterno tenendo la coscia verticale: si misura la tibia rispetto all’asse del corpo (spalle–bacino).'
        : 'Il paziente porta il piede verso l’interno tenendo la coscia verticale: si misura la tibia rispetto all’asse del corpo (spalle–bacino).',
    ],
    geometry: { kind: 'axis', roles: ['midShoulder', 'midHip', 'knee', 'ankle'], value: id },
  };
};

export const TESTS: TestDef[] = [
  SH_90('ER'),
  SH_90('IR'),
  SH_0('ER'),
  SH_0('IR'),
  HIP('IR', 'seated'),
  HIP('ER', 'seated'),
  HIP('IR', 'supine'),
  HIP('ER', 'supine'),
  HIP('IR', 'prone'),
  HIP('ER', 'prone'),
  {
    id: 'shoulder_flex',
    joint: 'Spalla',
    name: 'Flessione',
    normal: 180,
    view: 'di lato',
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
    setup: [
      'Paziente supino, telefono di fronte, l’altra gamba leggermente abdotta per fare spazio.',
      'Porta la gamba verso l’interno, oltre la linea mediana.',
    ],
    geometry: { kind: 'joint', roles: ['otherHip', 'hip', 'knee'], value: (i) => 90 - i },
  },
  {
    id: 'knee_flex',
    joint: 'Ginocchio',
    name: 'Flessione',
    normal: 135,
    view: 'di lato',
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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
    position: '',
    camera: 'vertical',
    group: 'Altri test',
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

/** Punti di partenza quando la persona non viene riconosciuta: si spostano a mano sulla foto. */
export function defaultPoints(t: TestDef, w: number, h: number): Pt[] {
  const cx = w / 2, cy = h / 2, u = Math.min(w, h) * 0.18;
  const g = t.geometry;
  if (g.kind === 'joint') return [{ x: cx - u, y: cy + u }, { x: cx, y: cy }, { x: cx + u, y: cy - u * 0.2 }];
  if (g.kind === 'vertical') return g.dir === 'up' ? [{ x: cx, y: cy + u }, { x: cx + u * 0.6, y: cy - u }] : [{ x: cx, y: cy - u }, { x: cx + u * 0.6, y: cy + u }];
  if (g.kind === 'axis') return [{ x: cx - u * 1.5, y: cy - u * 2 }, { x: cx - u * 1.5, y: cy }, { x: cx + u * 0.5, y: cy - u * 0.5 }, { x: cx + u, y: cy + u }];
  return [{ x: cx, y: cy }, { x: cx, y: cy - u * 2 }, { x: cx - u * 0.3, y: cy + u * 0.3 }, { x: cx + u * 1.2, y: cy + u * 0.3 }];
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
