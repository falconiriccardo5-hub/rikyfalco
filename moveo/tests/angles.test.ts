import { describe, expect, it } from 'vitest';
import { angleFromVertical, interiorAngle, OneEuro } from '../src/lib/geometry';
import { asymmetry, computeValue, testById, TESTS, landmarkIndex } from '../src/lib/tests';

const t = (id: string) => testById(id)!;

describe('geometria', () => {
  it('angolo interno', () => {
    expect(interiorAngle({ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(90);
    expect(interiorAngle({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 })).toBeCloseTo(180);
  });
  it('angolo rispetto alla verticale (y verso il basso)', () => {
    expect(angleFromVertical({ x: 0, y: 0 }, { x: 0, y: -10 }, 'up')).toBeCloseTo(0);
    expect(angleFromVertical({ x: 0, y: 0 }, { x: 10, y: -10 }, 'up')).toBeCloseTo(45);
    expect(angleFromVertical({ x: 0, y: 0 }, { x: -10, y: 10 }, 'down')).toBeCloseTo(45);
  });
  it('il filtro converge su un valore fermo', () => {
    const f = new OneEuro();
    let v = 0;
    for (let i = 0; i < 60; i++) v = f.filter(100, i * 33);
    expect(v).toBeCloseTo(100);
  });
});

describe('test clinici', () => {
  it('gomito: braccio teso = 0°, a 90° = 90°', () => {
    const sh = { x: 0, y: 0 }, el = { x: 0, y: 100 };
    expect(computeValue(t('elbow_flex'), [sh, el, { x: 0, y: 200 }])).toBeCloseTo(0);
    expect(computeValue(t('elbow_flex'), [sh, el, { x: 100, y: 100 }])).toBeCloseTo(90);
  });
  it('spalla flessione: braccio in alto = 180°', () => {
    const hip = { x: 0, y: 300 }, sh = { x: 0, y: 0 };
    expect(computeValue(t('shoulder_flex'), [hip, sh, { x: 0, y: -100 }])).toBeCloseTo(180);
    expect(computeValue(t('shoulder_flex'), [hip, sh, { x: 100, y: 0 }])).toBeCloseTo(90);
  });
  it('rotazione esterna spalla: avambraccio inclinato di 60° dalla verticale', () => {
    const el = { x: 0, y: 0 };
    const wr = { x: Math.sin(Math.PI / 3) * 100, y: -Math.cos(Math.PI / 3) * 100 };
    expect(computeValue(t('shoulder_er'), [el, wr])).toBeCloseTo(60);
  });
  it('abduzione anca: coscia perpendicolare alle anche = 0°, aperta di 30° = 30°', () => {
    const other = { x: -100, y: 0 }, hip = { x: 0, y: 0 };
    expect(computeValue(t('hip_abd'), [other, hip, { x: 0, y: 200 }])).toBeCloseTo(0);
    const k = { x: Math.sin(Math.PI / 6) * 200, y: Math.cos(Math.PI / 6) * 200 };
    expect(computeValue(t('hip_abd'), [other, hip, k])).toBeCloseTo(30);
  });
  it('caviglia: piede a 90° = 0°, punta su di 15° = 15° di dorsiflessione', () => {
    const ankle = { x: 0, y: 0 }, knee = { x: 0, y: -300 }, heel = { x: -20, y: 30 };
    expect(computeValue(t('ankle_df'), [ankle, knee, heel, { x: 180, y: 30 }])).toBeCloseTo(0);
    const a = (15 * Math.PI) / 180;
    const toe = { x: heel.x + Math.cos(a) * 200, y: heel.y - Math.sin(a) * 200 };
    expect(computeValue(t('ankle_df'), [ankle, knee, heel, toe])).toBeCloseTo(15);
    expect(computeValue(t('ankle_pf'), [ankle, knee, heel, toe])).toBeCloseTo(-15);
  });
  it('ogni test usa punti esistenti del modello', () => {
    for (const x of TESTS) for (const r of x.geometry.roles) {
      expect(landmarkIndex('L', r)).toBeGreaterThanOrEqual(11);
      expect(landmarkIndex('R', r)).toBeLessThanOrEqual(32);
    }
  });
  it('asimmetria', () => {
    expect(asymmetry(90, 72)).toBeCloseTo(20);
    expect(asymmetry(undefined, 72)).toBeNull();
  });
});
