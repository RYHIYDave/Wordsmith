// THE FLESHMANCER OF THE NEW FIGHT IN HIS ENTRANCE, "YOUR BONES WILL SERVE": the same scene, the same moments (art/fleshmancer_bones.ts `himNow`, art/
// fleshmancer_anew_entrance.ts), on the body of his fight's first act (art/fleshmancer_fight_moves.ts): dark, a third larger, his staff the fight's, THE BORROWED ARM on
// his left shoulder from the first picture. It is that arm that does it: it hangs, its knuckles near the floor, while he looks down at his dead; it comes up open and
// the three are dragged up under it; it closes; and it tears wide, and he after it. Baked by tools/fleshmancer_fight_entrance_bake.ts.
import { along1 } from './along_keys';
import { clamp, turn } from './fleshmancer_anew';
import { FA_ENTRANCE, skullOver } from './fleshmancer_anew_entrance';
import { stoodAt } from './fleshmancer_anew_moves';
import type { FaMove } from './fleshmancer_anew_moves';
import { GRIP, QUIET, RISE, STOOD, TEAR, TORN, himNow } from './fleshmancer_bones';
import { BIG, HELD } from './fleshmancer_fight_moves';
import type { Arm, FightMove } from './fleshmancer_fight_moves';
import { lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const UP: V3 = [0, 0, 1], sm = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const mixA = (a: Arm, b: Arm, k: number): Arm => ({ w: lerp3(a.w, b.w, k), d: norm(lerp3(a.d, b.d, k)), n: norm(lerp3(a.n, b.n, k)), c: a.c + (b.c - a.c) * k, fat: a.fat + (b.fat - a.fat) * k, p: norm(lerp3(a.p, b.p, k)) });
const spun = (a: Arm, deg: number): Arm => ({ ...a, w: turn(a.w, UP, deg), d: turn(a.d, UP, deg), n: turn(a.n, UP, deg), p: turn(a.p, UP, deg) });
const hung = (t: number, deg: number): Arm => { const a = (t / 2.4) * Math.PI * 2; return spun({ ...HELD, w: [HELD.w[0] + 1.2 * Math.sin(a + 1), HELD.w[1], HELD.w[2] + Math.sin(a)], c: HELD.c + 0.1 * Math.sin(a + 0.6) }, deg); };
/** The great arm where the scene has his own hand: as far out as it is long; open, its palm up under them; shut; flung wide. */
function armAt(t: number): Arm {
  const { s, spin } = stoodAt(FA_ENTRANCE.scene, t), deg = himNow(Math.min(t, QUIET - 0.1)).deg || spin, out = mul(sub(s.handL, s.shoulderL), 1.62), l = Math.hypot(...out), w = mul(out, Math.min(1, 63 / l));
  const flung = sm((t - TEAR) / (TORN - TEAR)), shut = sm((t - GRIP) / 0.1) * (1 - 0.85 * sm((t - TORN) / 0.2)), way = norm(w);
  const lift: Arm = { w, d: norm(lerp3(norm([way[0], way[1], 0.5]), [way[0], way[1], 0.9], flung)), n: turn(norm(lerp3([0.15, 0.35, -1], [0.3, 0.8, -0.35], flung)), UP, deg), c: 0.06 + 0.94 * shut, fat: 1 + 0.16 * sm((t - RISE) / 0.6) * (1 - sm((t - TORN - 0.3) / 0.5)), p: turn([-0.3, 1, -0.5], UP, deg) };
  const k = along1([0, RISE - 0.02, RISE + 0.75, QUIET - 0.35, STOOD - 0.02], [0, 0, 1, 1, 0], t);
  return mixA(hung(t, deg), lift, clamp(k));
}
const bare = (m: FaMove): FaMove => ({ ...m, stood: m.stood ? (t) => { const g = m.stood!(t); return { ...g, x: { ...g.x, palm: 0 } }; } : undefined });
const still = himNow(0).deg;
export const FF_ENTRANCE: Readonly<Record<'idle' | 'scene' | 'lowerR' | 'lowerL', FightMove>> = {
  idle: { ...bare(FA_ENTRANCE.idle), long: 2.4, fps: 10, n: 24, stood: (t) => { const g = FA_ENTRANCE.idle.stood!(t % 1.2); return { ...g, x: { ...g.x, palm: 0 } }; }, arm: (t) => hung(t, still) },
  scene: { ...bare(FA_ENTRANCE.scene), arm: armAt },
  lowerR: { ...FA_ENTRANCE.lowerR, arm: (t) => hung(t, 0) }, lowerL: { ...FA_ENTRANCE.lowerL, arm: (t) => hung(t, -135) },
};
export const skullOf = (t: number, project: (p: V3) => readonly [number, number]): readonly [number, number] => skullOver(t, (p) => project(mul(p, BIG)));
