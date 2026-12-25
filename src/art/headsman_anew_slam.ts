// THE HEADSMAN PAINTED ANEW: WHAT HIS VAULT DOES TO THE YARD (godot/scripts/headsman_anew.gd lays it where vault_fx.gd lays today's; the same place, reach and
// times). The yard's own cobbles (headsman_cobbles.ts): as he gathers, the enemy's light comes up in their joints from the edge of the blow in to the line of
// the blade; as it comes down they are torn up out of earth and bedding either side of a trench, fly, and lie where they fall. Dust rolls out over it.
import { Px } from '../engine/px';
import { Flames, puff } from './headsman_anew_fx';
import { VAULT, broken, flying, joints } from './headsman_cobbles';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { stage } from './skin';
import type { V3 } from './skeleton';

export const SLAM_CANVAS = { w: 380, h: 330, ax: 190, ay: 216 };
/** Pictures: the mark by how near the blow is; the floor after it and what flies over it, so many a second. */
export const MARK_N = 9, FLOOR_N = 17, OVER_N = 16, SLAM_FPS = 20;
const REACH = 2.5 * TILE3, TAU = Math.PI * 2, { w: CW, h: CH, ax: CX, ay: CY } = SLAM_CANVAS;
const out = (t: number): number => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;

/** THE MARK, `k` from 0 as the haft is planted to 1 as the blade comes down. */
export const paintMark = (k: number): Px => joints(VAULT, k, CW, CH, CX, CY);
/** THE FLOOR, `t` seconds after the blow. */
export const paintFloor = (t: number): Px => broken(VAULT, t, CW, CH, CX, CY);
/** WHAT FLIES OVER IT, `t` seconds after the blow: dust rolled out low behind the shock, and the stones before it. */
export function paintOver(t: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, st = stage('front', ax, ay, { w, h }), px = new Px(w, h), k = Math.max(0, (t - 0.06) / 0.5);
  const D = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU + hash(i, 1, 441) * 0.4, r = REACH * (0.5 + 0.5 * hash(i, 2, 441)) * out(t / 0.45); return { p: [Math.cos(a) * r, Math.sin(a) * r, 3 + 9 * hash(i, 3, 441) * Math.min(1, t * 2.5)] as V3, i }; }).sort((p, q) => st.near(p.p) - st.near(q.p));
  if (t > 0.015 && k < 1) for (const { p, i } of D) { const [x, y] = st.at(p); puff(px, x, y, (3.5 + 5 * hash(i, 4, 441)) * (0.5 + 0.7 * out(t / 0.3)), Math.min(1, 0.12 + k * (0.8 + 0.5 * hash(i, 5, 441))), i); }
  const rocks = flying(VAULT, t, w, h, ax, ay);
  for (let i = 0; i < rocks.d.length; i += 4) if (rocks.d[i + 3]) { px.d[i] = rocks.d[i]; px.d[i + 1] = rocks.d[i + 1]; px.d[i + 2] = rocks.d[i + 2]; px.d[i + 3] = 255; }
  return px;
}
/** THE FIRE UP OUT OF THE SPLIT FLOOR, gone in a third of a second: torn tongues, the tallest in the middle. */
export function paintFire(t: number): Px {
  const { w, h, ax, ay } = SLAM_CANVAS, st = stage('front', ax, ay, { w, h }), px = new Px(w, h), f = new Flames(w, h), k = 1 - t / 0.29;
  if (k <= 0) return px;
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + hash(i, 1, 451), r = i < 5 ? 5 + 9 * hash(i, 2, 451) : REACH * (0.25 + 0.5 * hash(i, 2, 451)) * out(t / 0.1), [x, y] = st.at([Math.cos(a) * r, Math.sin(a) * r, 0]);
    const tall = (i < 5 ? 74 + 60 * hash(i, 3, 451) : 24 + 30 * hash(i, 3, 451)) * Math.min(1, 0.45 + t * 9) * (0.35 + 0.65 * k), lean = Math.cos(a) * 12 + (hash(i, 4, 451) - 0.5) * 16, lift = (1 - k) * 22;
    const pts = Array.from({ length: 6 }, (_, j): [number, number] => { const u = j / 5; return [x + lean * u * u + Math.sin(u * 5 + i * 2 + t * 22) * 4 * u, y - lift - tall * u]; });
    f.tongue(pts, (i < 5 ? 24 : 10) * (0.4 + 0.6 * k), 0.55 + 0.5 * k, i * 7 + Math.floor(t * 20), 0.2);
  }
  f.lay(px);
  return px;
}
