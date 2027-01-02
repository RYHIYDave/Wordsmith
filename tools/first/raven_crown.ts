// HER CROWN FROM EVERY SIDE: npx tsx tools/first/raven_crown.ts: as the eye sees it, where each of her seven bones points (degrees up from the right of the picture) and how long it is, and the narrowest gap between two of them.
import { crestAt, SIDES, VIEW } from '../../src/art/first/raven';
import { REST, solve } from '../../src/art/first/raven_bones';
import { viewOf } from '../../src/art/skin';
const bones = crestAt(solve(REST));
for (const side of SIDES as unknown as string[]) {
  const R = viewOf(VIEW[side] as never).rows, dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const e = bones.map((b) => { const d = [0, 1, 2].map((k) => b[3][k] - b[0][k]), x = dot(R[0], d), y = -dot(R[1], d); return { deg: (Math.atan2(y, x) * 180) / Math.PI, long: Math.hypot(x, y) }; }), by = [...e].sort((a, b) => a.deg - b.deg);
  console.log(side.padEnd(7), e.map((b) => `${Math.round(b.deg)}/${Math.round(b.long)}`).join('  '), ' narrowest', Math.round(Math.min(...by.slice(1).map((b, i) => b.deg - by[i].deg))));
}
