// THE DEMON'S NEW MOVES, looked through without painting: how low his talons go (none under the floor he stands on), how far his feet slide while they stand, how fast.
//   npx tsx tools/demon_moves_check.ts [move ...]
import { DEMON_MOVES_ANEW } from '../src/art/demon_moves_anew';
import { solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WOLF_B, claws } from '../src/dev/demon_new';
import type { Built, Kit } from '../src/dev/demon_new';
import { Sculpt } from '../src/dev/sculpt';
import { shadowMoving, shadowPose } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';

/** His talons' tips at a moment: [his left's four, his right's] (none where the claw is flat on the floor). */
export function tipsAt(m: ShadowMove, t: number): { L: V3[]; R: V3[]; s: ReturnType<typeof solve> } {
  const pose = shadowPose(m, t), { more } = shadowMoving(m, t, pose), sc = new Sculpt(), s = solve(WOLF_B, pose);
  const k: Kit = { sc, s, far: () => false, tail: 0, paws: false, palm: more.palm, grip: more.grip }, mat = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'] });
  const out: Built = { floor: [], flames: [], smoke: [], jaw: s.head };
  claws(k, mat, mat, 1.15, out);
  // (a claw planted flat on the floor has no tips of its own told: they lie before its wrist, dug in)
  const flat = (h: V3): V3[] => [9, 3, -3, -9].map((y) => [h[0] + 21, h[1] + y, Math.max(0, h[2] - 7)] as V3);
  return { L: out.tips?.find((c) => c.side === 1)?.at ?? flat(s.handL), R: out.tips?.find((c) => c.side === -1)?.at ?? flat(s.handR), s };
}
if (process.argv[1].endsWith('demon_moves_check.ts')) {
  const only = process.argv.slice(2);
  let bad = 0;
  for (const [name, m] of Object.entries(DEMON_MOVES_ANEW)) {
    if (only.length && !only.includes(name)) continue;
    const low: string[] = [], stretched: string[] = [];
    for (let i = 0; i <= (m.n - 1) * 2; i++) {
      const f = i / 2, t = f / m.fps, { L, R, s } = tipsAt(m, t), fl = m.sunk(t);
      if (m.paws?.(t)) continue;
      const z = Math.min(...[...L, ...R].map((p) => p[2]));
      if (z < -1.5 && (fl === 0 || z < fl - 3 && f % 1 === 0 && fl < 60)) low.push(`${f}:${z.toFixed(0)}`);
      const head = s.head[2] - 14;
      if (fl === 0 && head < 0) stretched.push(`${f}:head ${head.toFixed(0)}`);
    }
    bad += low.length + stretched.length;
    const st = m.motion.keys.map((k) => solve(WOLF_B, shadowPose(m, k.at)));
    const head = st.map((s) => s.head[2]);
    console.log(`${name.padEnd(9)} ${m.n} pictures at ${m.fps}, head ${Math.min(...head).toFixed(0)} to ${Math.max(...head).toFixed(0)}${low.length ? `  UNDER THE FLOOR ${low.join(' ')}` : ''}${stretched.length ? `  ${stretched.join(' ')}` : ''}`);
  }
  for (const w of ['chest', 'eyes']) { const m = DEMON_MOVES_ANEW[w === 'chest' ? 'big_2' : 'big_3'], s = solve(WOLF_B, shadowPose(m, 0)); console.log(w, 'head at', s.head.map((v) => v.toFixed(0)).join(','), 'sunk', m.sunk(0)); }
  console.log(`CHECK DONE ${bad} wrong`);
}
