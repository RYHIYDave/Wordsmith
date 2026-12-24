// THE PRINCE'S ENTRANCE WITH THE FIGURE PAINTED ANEW: the same scene, the same poses at the same times (art/prince_scene.ts), worn by the new body, his
// coat's cloth stepped through them. Baked by tools/prince_anew_entrance_bake.ts; played by godot/scripts/boss_cines/prince.gd while PRINCE_ANEW is on.
import type { Px } from '../engine/px';
import { Solid7, paint7, ramp7 } from './anew_solid';
import type { RGB } from './anew_solid';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import type { MobCanvas } from './new_mobs3';
import { PRINCE_REST } from './prince';
import { GOLD7, build, maskSolid, paintPa } from './prince_anew';
import type { Told } from './prince_anew';
import { PA_BODY, bonesAt, clothOf, frameOf, smooth } from './prince_anew_moves';
import type { PaFrame, PaMove } from './prince_anew_moves';
import type { Say } from './prince_entrance';
import * as S from './prince_scene';
import { stage } from './skin';
import type { PaintView } from './skin';
import { cross, dot, mul, norm, sub } from './skeleton';
import type { Bones, V3 } from './skeleton';

type P = Partial<Bones>;
/** How much greater he is than the body the scene was drawn on. */
const K = PA_BODY.tall / 66;
const LONG_OF = ['px', 'py', 'pz', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'lfx', 'lfy', 'lfz', 'rfx', 'rfy', 'rfz'] as const;
/** A pose of the old body on the new one: every length grown, every angle as it was. */
export function grown(p: P): P {
  const q = { ...PRINCE_REST, ...p } as unknown as Record<string, number>;
  for (const k of LONG_OF) q[k] = (q[k] ?? 0) * K;
  return q as unknown as P;
}
const ROUND = Math.round(S.ROUND * 30), OFFER = Math.round(S.LONG * 30);
export const E_WALTZ: PaMove = { name: 'ewaltz', fps: 30, n: ROUND, long: S.ROUND, loop: true, pose: (t) => grown(S.waltzAt(t).pose), x: () => ({ fog: 0.8 }) };
/** (from the clock's stroke; before it he is still in the waltz) */
export const E_OFFER: PaMove = { name: 'eoffer', fps: 30, n: OFFER, long: S.LONG, pose: (t) => grown(S.offerAt(t).pose), before: (t) => grown(S.waltzAt(t).pose), x: () => ({ fog: 0.8 }) };
export const tellOf = (say: Say): Told => ({ bare: true, palm: say.left?.[0] ?? null, rpalm: say.right?.[0] ?? null, gift: say.gift ?? null, giftBig: 0.8 * smooth(S.PALM_FROM - 0.06, S.PALM_FROM + 0.16, 0) + 0.86 });
const VIEW = `turn${S.TURN}` as PaintView;
export function waltzPic(i: number): { px: Px; ax: number; ay: number } { return paintPa(frameOf(E_WALTZ, i), VIEW, tellOf(S.waltzAt(i / 30).say), null); }
export function offerPic(i: number): { px: Px; ax: number; ay: number } { return paintPa(frameOf(E_OFFER, i), VIEW, tellOf(S.offerAt(i / 30).say), null); }

/** Where the mask lies on his palm, dots from his feet across and down; nothing when it is not there. */
export function palmAnew(t: number): readonly [number, number] | null {
  const say = S.offerAt(t).say;
  if (!say.gift) return null;
  const s = bonesAt(E_OFFER, t), st = stage(VIEW, 0, 0, { w: 4, h: 4 }), fa = norm(sub(s.handL, s.elbowL));
  return st.at([s.handL[0] + fa[0] * 3, s.handL[1] + fa[1] * 3, s.handL[2] + fa[2] * 3 + 7]) as readonly [number, number];
}

/** Him seen close, through the mask's eyes, `k` times as great and drawn as finely: every piece of him made greater. */
export function greatAnew(pose: P, k: number, can: MobCanvas, deg: number, t: number): Px {
  const m: PaMove = { name: 'esalute', fps: 30, n: 1, long: 1, pose: () => ({ ...grown(pose), ...{} }), x: () => ({ fog: 0 }) };
  const f: PaFrame = { ...frameOf(m, 0), t };
  const { b } = build(f, { fine: true }), big = (p: V3): V3 => mul(p, k), st = stage(`turn${deg}` as PaintView, can.ax, can.ay, can);
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map(big);
  b.glows.length = 0;
  const px = paint7(b, st, [], can.w, can.h, null).px;
  edge(px, ENEMY_RIM);
  return px;
}
/** THE MASK IN THE AIR, great (as prince_mask.ts greatMask, with the new face): `tall` dots from brow to chin; turned `yaw` about its upright, `pitch` over
 * its brow, `roll` in the picture (degrees); `half`: only that side of it, broken. */
export function greatMaskAnew(w: number, h: number, tall: number, yaw: number, pitch: number, roll: number, half: 'L' | 'R' | null = null): Px {
  const can = { w, h, ax: Math.round(w / 2), ay: Math.round(h / 2) }, st = stage('front', can.ax, can.ay, can), b = new Solid7(), k = tall / 14;
  const [x0, y0] = st.at([0, 0, 0]), rx = norm([st.at([1, 0, 0])[0] - x0, st.at([0, 1, 0])[0] - x0, 0]), tw = norm([st.at([1, 0, 0])[1] - y0, st.at([0, 1, 0])[1] - y0, 0]);
  const E = norm([tw[0] * 0.866, tw[1] * 0.866, 0.5]), U = norm(cross(E, rx));
  const s = (d: number): number => Math.sin((d * Math.PI) / 180), c = (d: number): number => Math.cos((d * Math.PI) / 180);
  const turn = (x: number, y: number, d: number): V3 => {
    const x1 = x * c(yaw) + d * s(yaw), d1 = -x * s(yaw) + d * c(yaw), y2 = y * c(pitch) - d1 * s(pitch), d2 = y * s(pitch) + d1 * c(pitch), X = x1 * c(roll) - y2 * s(roll), Y = x1 * s(roll) + y2 * c(roll);
    return [rx[0] * X + U[0] * Y + E[0] * d2, rx[1] * X + U[1] * Y + E[1] * d2, rx[2] * X + U[2] * Y + E[2] * d2];
  };
  const f = turn(0, 0, 1), l = turn(1, 0, 0), u = turn(0, 1, 0), flat = (q: string): readonly RGB[] => ramp7(...Array(7).fill(q));
  const gold = b.stuff({ ramp: GOLD7, gain: 1.4, lift: 0.1 }), black = b.stuff({ ramp: flat('#0b0614') }), dull = b.stuff({ ramp: flat('#120a1c') }), inside = b.stuff({ ramp: ramp7('#07040c', '#0c0714', '#150d20', '#20142e', '#2e1e40', '#40295a', '#523872'), gain: 1.2, lift: 0.02 });
  maskSolid(b, 'mask', { gold, black, dull, inside }, mul(f, -2.6 * k), f, l, u, k, 0, 0, tall > 60 ? 56 : 30, tall > 60 ? 44 : 24);
  if (half) {
    const o = mul(f, -2.6 * k), keep = b.tris.filter((q) => { const m = sub(mul([q.p[0][0] + q.p[1][0] + q.p[2][0], q.p[0][1] + q.p[1][1] + q.p[2][1], q.p[0][2] + q.p[1][2] + q.p[2][2]], 1 / 3), o), y = dot(m, l) / k, z = dot(m, u) / k, jag = 0.5 * Math.sin(z * 1.7) + 0.35 * Math.sin(z * 4.1); return half === 'L' ? y < jag : y > jag; });
    b.tris.length = 0; b.tris.push(...keep);
  }
  return paint7(b, st, [], w, h, null).px;
}
/** Him as the window's light sees him, turned `deg` on the floor: for his shadow. `bare`: his coat left out of it. */
export function shadeAnew(t: number, offer: boolean, deg: number, can: MobCanvas, bare: boolean): Px {
  const m = offer ? E_OFFER : E_WALTZ, f = frameOf(m, Math.min(m.n - 1, Math.round(t * 30) % (offer ? 1e9 : m.n))), { b } = build(f, tellOf((offer ? S.offerAt(t) : S.waltzAt(t)).say));
  if (bare) { const no = new Set(b.partNames().map((n, i) => (n.startsWith('skirt') ? i : -1))); const keep = b.tris.filter((q) => !no.has(q.g)); b.tris.length = 0; b.tris.push(...keep); }
  const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
  // (as long on the floor as the shadow drawn for today's figure, a little more)
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p): V3 => [(p[0] * c - p[1] * s) * 0.9, (p[0] * s + p[1] * c) * 0.9, p[2] * 0.9]);
  return paint7(b, stage('side' as PaintView, can.ax, can.ay, can), [], can.w, can.h, null).px;
}
void clothOf;
