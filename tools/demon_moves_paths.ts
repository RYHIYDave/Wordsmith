// THE WAY HIS TALONS GO, AS NUMBERS, for the sheets the attack kit lays along them (art/attacks-anew-2 tools/swing_paths.ts: the same form, the same room), and what the bake's table says of each list.
//   npx tsx tools/demon_moves_paths.ts      -> godot/assets/heroes/demon_moves_swings.json, and <scratch>/lists.json if a folder is given
import { writeFileSync } from 'node:fs';
import { DEMON_MOVES_ANEW, shownAs } from '../src/art/demon_moves_anew';
import { WARLOCK_MOVES_ANEW } from '../src/art/demon_moves_anew_warlock';
import { UNITS_PER_TILE } from '../src/art/moves3';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { stage, viewOf } from '../src/art/skin';
import { tipsAt } from './demon_moves_check';
const SIDES: MoreSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'], SUB = 8, r1 = (v: number): number => Math.round(v * 10) / 10;
const clips: Record<string, unknown[]> = {}, told: Record<string, unknown> = {}, st = stage('front', 0, 0);
for (const [id, m] of Object.entries(DEMON_MOVES_ANEW)) {
  const claws = id.startsWith('tap1') ? ['L'] : id.startsWith('tap2') ? ['R'] : id.startsWith('tap3') || id === 'hold' ? ['L', 'R'] : [];
  const at: [number, number] = id === 'hold' ? [23, 25] : [13, id.startsWith('tap2') ? 16 : 15];
  // (three of each claw's four talons, as his rakes have them)
  for (const c of claws as ('L' | 'R')[]) for (const [k, half] of [[0, 4.6], [1, 3.4], [3, 4.2]] as const) {
    const p: number[] = [];
    for (let i = -SUB; i <= (at[1] - at[0]) * SUB; i++) {
      const tip = tipsAt(m, (at[0] + i / SUB) / m.fps)[c][k], ro = [tip[0] * 0.75, tip[1] * 0.75, tip[2] + (40 - tip[2]) * 0.25];
      p.push(...ro.map(r1), ...tip.map(r1), 0, 0, 40);
    }
    (clips[id] ??= []).push({ n: m.n, sub: SUB, at, hit: m.lands, kind: 2, m: 0, half, reach: 3.5 * UNITS_PER_TILE, claw: c, p });
  }
  // (where the middle of the striking claw's talons is on the picture of the blow, from the point under his foot, in its dots)
  const tip: Record<string, number[]> = {};
  if (claws.length) for (const s of SIDES) {
    const A = (MORE_TURN[s] * Math.PI) / 180, q = tipsAt(m, (m.lands as number) / m.fps);
    tip[s] = (claws as ('L' | 'R')[]).flatMap((c) => { const v = [0, 1, 2].map((j) => q[c].reduce((a, e) => a + e[j], 0) / 4), x = st.at([v[0] * Math.cos(A) - v[1] * Math.sin(A), v[0] * Math.sin(A) + v[1] * Math.cos(A), v[2]]); return x.map(Math.round); });
  }
  told[id] = { n: m.n, fps: m.fps, loop: m.loops, hit: m.lands, next: m.next, name: m.name, tip, shown: Array.from({ length: m.n }, (_, i) => shownAs(id, i)) };
}
for (const [id, m] of Object.entries(WARLOCK_MOVES_ANEW)) told[`w_${id}`] = { n: m.n, fps: 30, loop: m.loops, name: m.name };
writeFileSync('godot/assets/heroes/demon_moves_swings.json', JSON.stringify({ tile: UNITS_PER_TILE, cam: viewOf('front').rows.map((r) => r.map((v) => Number(v.toFixed(5)))), spin: SIDES.map((s) => MORE_TURN[s]), clips }));
if (process.argv[2]) writeFileSync(`${process.argv[2]}/lists.json`, JSON.stringify(told));
console.log(Object.keys(told).length, 'lists');
