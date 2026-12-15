import { expect, test } from 'vitest';
import { sampleCycle, solveArm } from '../../src/lib/arm';

test('the two links reach every commanded point, keeping the part between the jaws during transfer', () => {
  for (const reverse of [false,true]) {
    for (let i = 0; i <= 100; i++) {
      const t = i/100;
      const p = sampleCycle(t, reverse);
      const {upper,lower} = solveArm(p.x,p.y);
      const angles = [upper,lower].map(s=>Number(s.split('rotate(')[1].slice(0,-1))*Math.PI/180);
      expect(475+226*Math.cos(angles[0])+217*Math.cos(angles[1])).toBeCloseTo(p.x);
      expect(310+226*Math.sin(angles[0])+217*Math.sin(angles[1])).toBeCloseTo(p.y);
      if (t>=.24 && t<=.8) {
        expect(p.width).toBe(32);
        expect(p.partY).toBeCloseTo(p.y+86);
      }
      expect(p.partY).toBeLessThanOrEqual(351);
    }
  }
});
