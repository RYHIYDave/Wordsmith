// THE WARDEN DRAWN ANEW, MEASURED (art/warden2_sculpt.ts): at each of his looks, whether anything of him goes through anything else,
// whether each foot and the maul stand on the floor and each fist is where it is told, by the solids themselves.
//   npx tsx tools/warden2_clear.ts
import { sculptWarden } from '../src/art/warden2_sculpt';
import { WD_LOOKS } from '../src/art/warden2_looks';
import { primDist, primLow } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

/** Points on or in a solid: enough of them that nothing the width of a finger is missed. */
function points(p: Prim): V3[] {
  const out: V3[] = [];
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  if (p.k === 'cone') for (let i = 0; i <= 6; i++) out.push(mix(p.a, p.b, i / 6));
  else if (p.k === 'tri') for (let i = 0; i <= 5; i++) for (let j = 0; i + j <= 5; j++) out.push(mix(mix(p.a, p.b, i / 5), p.c, j / 5));
  else for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) {
    if (p.k === 'ell' && i * i + j * j + k * k > 16) continue;
    out.push([0, 1, 2].map((n) => p.c[n] + (p.axes[0][n] * i + p.axes[1][n] * j + p.axes[2][n] * k) / 4) as unknown as V3);
  }
  return out.filter((q) => primDist(p, q) < 0.05 && q[2] >= 0);
}
const GROUPS: [string, RegExp, RegExp][] = [
  ['cape / legs', /^cape|^collar/, /^leg/],
  ['cape / trunk and arms', /^cape/, /^(fauld|breast|back|plack|arm|fore|elbow|mail|pl\d)/],
  ['maul / him', /^maul/, /^(leg|fauld|breast|plack|belt|helm|horn|pl\d|arm|fore|elbow|ring|key)/],
  ['haft / him', /^haft/, /^(leg|fauld|breast|plack|helm|horn|pl\d|arm|elbow|skull|jaw)/],
  ['keys / him', /^(ring|key)/, /^(leg|breast|fauld|helm|horn|pl\d|arm|elbow|fore|cuff)/],
  ['arms / head', /^(arm|fore|elbow|cuff|hand)/, /^(helm|horn|skull)/],
  ['horns / pauldrons', /^horn/, /^(pl\d|spike)/],
];
let bad = 0;
for (const [name, pose] of Object.entries(WD_LOOKS)) {
  const d = sculptWarden(pose, 0);
  const of = (r: RegExp): Prim[] => d.prims.filter((p) => r.test(p.piece) && !p.carve && p.tag !== 'top');
  const say: string[] = [];
  for (const [what, a, b] of GROUPS) {
    let worst = Infinity;
    let who = '';
    const B = of(b);
    for (const p of of(a)) for (const q of points(p)) for (const o of B) { const x = primDist(o, q); if (x < worst) { worst = x; who = `${p.piece}>${o.piece}`; } }
    if (worst < -0.4) bad++;
    say.push(`${what} ${worst.toFixed(1)}${worst < -0.4 ? ` THROUGH (${who})` : ''}`);
  }
  const low = (r: RegExp): string => { const l = Math.min(...of(r).map((p) => { const c = p.cuts?.length ? p.cuts : undefined; const q = { ...p, cuts: c?.filter((x) => x.n[2] !== -1) } as Prim; return primLow(q); })); return l.toFixed(1); };
  const J = d.joints;
  const miss = ([1, -1] as const).map((s) => Math.hypot(...J.arm[s].fist.map((v, i) => v - J.arm[s].want[i])).toFixed(1));
  console.log(`${name}: ${say.join('; ')}; lowest: foot L ${low(/^legLf/)}, R ${low(/^legRf/)}, maul ${low(/^maul(end)?$/)}; fists off by L ${miss[0]}, R ${miss[1]}; top ${Math.max(...of(/^horn/).map((p) => (p.k === 'cone' ? p.b[2] : 0))).toFixed(0)}`);
}
console.log(bad ? `WARDEN2 CLEAR: ${bad} THROUGH` : 'WARDEN2 CLEAR: OK, nothing through anything');
