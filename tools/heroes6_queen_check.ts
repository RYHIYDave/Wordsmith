// THE QUEEN, CHECKED BY NUMBER: npx tsx tools/heroes6_queen_check.ts
//   every picture of every move: a hand further than its arm, the scythe under the floor, the haft or the blade through her;
//   standing: how tall she is, and from each of her eight sides how much of the blade is seen (dots across, dots in all) and how far it stays from her head and crown.
import { CANVAS, SIDES } from '../src/art/heroes6/necromancer';
import { HAFT_Q, QREST, paintQueen, queenBladeLine, queenBones } from '../src/art/heroes6/necromancer_queen';
import { QUEEN_MOVES, queenPose } from '../src/art/heroes6/necromancer_queen_moves';
import { dot, len, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
const near = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), k = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))); return len(sub(p, [a[0] + ab[0] * k, a[1] + ab[1] * k, a[2] + ab[2] * k])); };
let bad = 0, all = 0;
for (const [name, m] of Object.entries(QUEEN_MOVES)) {
  const said: Record<string, number[]> = {}; let arm = 0, low = 0, deep = 0;
  for (let f = 0; f < m.n; f++) {
    const p = queenPose(name, f), h = queenBones(p);
    all++;
    if (p.shut > 0.3 || p.gone > 0.2) continue;
    if (h.short > 0.5) { (said['a hand beyond its arm'] ??= []).push(f); arm = Math.max(arm, h.short); }
    if (p.thrown) continue;
    const pts: V3[] = [...Array.from({ length: 21 }, (_, i): V3 => [h.butt[0] + (h.way[0] * HAFT_Q * i) / 20, h.butt[1] + (h.way[1] * HAFT_Q * i) / 20, h.butt[2] + (h.way[2] * HAFT_Q * i) / 20]), ...queenBladeLine(h.top, h.way, h.blade, p.grow)];
    let z = 9, d = 9;
    for (const q of pts) { z = Math.min(z, q[2]); for (const [a, b, R] of [[h.pelvis, h.waist, 4.6], [h.waist, h.neck, 3.4], [h.neck, h.head, 3.2], ...(p.sit > 0.1 ? [] : [[[h.pelvis[0] + p.sx * 0.5, h.pelvis[1] + p.sy * 0.5, 16], h.pelvis, 5]])] as [V3, V3, number][]) d = Math.min(d, near(q, a, b) - R); }
    if (z < -1.5) { (said['the scythe under the floor'] ??= []).push(f); low = Math.min(low, z); }
    if (d < -0.6) { (said['the scythe in her'] ??= []).push(f); deep = Math.min(deep, d); }
  }
  for (const [w, fs] of Object.entries(said)) { bad += fs.length; console.log(`${name}: ${w} (${(w[0] === 'a' ? arm : /floor/.test(w) ? low : deep).toFixed(1)}): pictures ${fs.join(' ')}`); }
}
const W = CANVAS.w;
for (const side of SIDES) {
  const p = paintQueen(QREST, side, { t: 0.1 }), n = p.drawn.names, blade: number[] = [], head: number[] = []; let top = 999, brow = 999, foot = 0;
  p.drawn.piece.forEach((g, k) => { const s = g >= 0 ? n[g] : ''; const y = Math.floor(k / W); if (/^(blade|edge)$/.test(s)) blade.push(k); if (/^(face|mask|hair|knot|crown|knuck|arch|end|stone)/.test(s)) { head.push(k); top = Math.min(top, y); } if (s === 'hair') brow = Math.min(brow, y); if (/^(gown|hem)$/.test(s)) foot = Math.max(foot, y); });
  const xs = blade.map((k) => k % W); let gap = 99;
  for (const a of blade) for (const b of head) gap = Math.min(gap, Math.hypot((a % W) - (b % W), Math.floor(a / W) - Math.floor(b / W)));
  console.log(`${side}: blade ${Math.max(...xs) - Math.min(...xs) + 1} across, ${blade.length} dots in all, ${gap.toFixed(1)} from her head and crown; gown to crown ${foot - top + 1}, gown to the top of her hair ${foot - brow + 1}`);
}
console.log(`QUEEN CHECK: ${all} pictures, ${bad} faults`);
