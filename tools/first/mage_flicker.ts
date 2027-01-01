// DOES ANY PLANE OF HER BLINK? npx tsx tools/first/mage_flicker.ts [MOVE ...]: for each move and side: dots that are one colour, then another, then the first again (of a hundred of hers), one picture at a time and as `paintMove` lays them.
import * as BONES from '../../src/art/first/mage_bones';
import type { MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import { paintMage, paintMove } from '../../src/art/first/mage';
import type { MagePainted } from '../../src/art/first/mage';
const moves = process.argv.slice(2).length ? process.argv.slice(2) : ['STAND', 'RUN'];
const blinks = (P: MagePainted[], loops: boolean): number => {
  let n = 0, all = 0;
  for (let i = loops ? 0 : 1; i < P.length - (loops ? 0 : 1); i++) {
    const a = P[(i + P.length - 1) % P.length].px.d, b = P[i].px.d, c = P[(i + 1) % P.length].px.d;
    for (let k = 0; k < b.length; k += 4) { if (b[k + 3] < 255) continue; all++; const eq = (p: ArrayLike<number>, q: ArrayLike<number>): boolean => p[k] === q[k] && p[k + 1] === q[k + 1] && p[k + 2] === q[k + 2]; if (a[k + 3] === 255 && c[k + 3] === 255 && eq(a, c) && !eq(a, b)) n++; }
  }
  return (100 * n) / all;
};
for (const m of moves) {
  const mv = (BONES as unknown as Record<string, MageMove>)[m], F = filmOf(mv);
  console.log(m, F.length, 'pictures:', (['sw', 'ne', 'e'] as SideName[]).map((s) => `${s} ${blinks(F.map((f) => paintMage(f, s)), !!mv.loops).toFixed(2)} -> ${blinks(paintMove(F, s, !!mv.loops), !!mv.loops).toFixed(2)}`).join('   '));
}
