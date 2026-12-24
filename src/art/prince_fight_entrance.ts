// THE PRINCE OF THE NEW FIGHT IN HIS ENTRANCE: the scene, its poses and its times are art/prince_scene.ts's, on his fight's body (art/prince_fight.ts): a fifth larger,
// in THE GREAT CLOAK lined with flame, from the first step of his waltz. It swings out with every turn and burns while it turns; it runs on round him as the
// clock stops him dead, and hangs, dark as wine, behind his bow. It stands away from his hands: they and the mask on the palm are the scene. ON THE LIT FLOOR its
// shadow is wide as a skirt for a moment, and then she stands there in it. Baked by tools/prince_fight_entrance_bake.ts; boss_cines/prince.gd while PRINCE_FIGHT is on.
import type { Px } from '../engine/px';
import { Solid7, paint7 } from './anew_solid';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import type { MobCanvas } from './new_mobs3';
import { build } from './prince_anew';
import { E_OFFER, E_WALTZ, grown, tellOf } from './prince_anew_entrance';
import { bonesAt, frameOf, smooth } from './prince_anew_moves';
import type { PaFrame, PaMove } from './prince_anew_moves';
import { EMBER7, PF_K, cloak } from './prince_fight';
import type { Cloak } from './prince_fight';
import * as S from './prince_scene';
import { stage } from './skin';
import type { PaintView } from './skin';
import { mul, norm, sub } from './skeleton';
import type { Bones, V3 } from './skeleton';

const VIEW = `turn${S.TURN}` as PaintView, CAN = { w: 440, h: 360, ax: 220, ay: 260 }, TAU = Math.PI * 2;
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** The cloak through the waltz (`t` of its round), and from the clock's stroke. */
export const cloakWaltz = (t: number): Cloak => { const q = 0.5 + 0.5 * Math.cos((t / S.ROUND) * TAU * 4 - 0.9); return { open: 0.52 + 0.14 * q, lag: -40, wind: [0, 0, 1 + 2 * q], wide: 80, long: 92, aside: 0.75, lie: 0 }; };
export const cloakOffer = (s: number): Cloak => {
  const a = cloakWaltz(0), run = smooth(0, 0.34, s), back = smooth(0.34, 0.95, s), bow = smooth(S.BOW, S.HELD, s) * (1 - smooth(S.DIP, S.LETGO + 0.2, s));
  return {
    open: mix(a.open, 0.12, back) + 0.1 * bow, lag: mix(mix(a.lag, 46, run), 0, back), wind: [mix(0, -26, back) - 16 * bow, mix(0, 4 + 5 * Math.sin(s * 2.4), back), a.wind[2] * (1 - back)],
    wide: mix(a.wide, 74, back), long: mix(92, 94, back), aside: mix(a.aside, 0.5, smooth(0.5, 1.2, s)), lie: 0,
  };
};
/** How hot it burns, 0 to 1. */
const hotWaltz = (t: number): number => 0.16 + 0.26 * (0.5 + 0.5 * Math.cos((t / S.ROUND) * TAU * 4 - 0.9)), hotOffer = (s: number): number => mix(hotWaltz(0), -0.1, smooth(0.1, 1.0, s)) + 0.35 * smooth(S.LETGO - 0.15, S.LETGO, s) * (1 - smooth(S.LETGO + 0.2, S.LONG, s));
const EM = new Map(EMBER7.map((c, i) => [(c[0] << 16) | (c[1] << 8) | c[2], i]));
/** THE BURNING CLOAK as his fight has it (godot/scripts/prince_fight_show.gd): from his shoulders outward, black at them, white gold at its hem, by how hot it is. */
const EMBER = [[11, 5, 15], [30, 7, 24], [66, 10, 32], [118, 15, 32], [172, 26, 30], [216, 50, 30], [244, 92, 38], [255, 143, 56], [255, 194, 102], [255, 227, 163], [255, 247, 219]];
function heated(px: Px, heat: number, yoke: readonly [number, number], k = 1): void {
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4, t = px.d[i + 3] ? EM.get((px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]) : undefined;
    if (t === undefined) continue;
    const far = Math.max(0, Math.min(1.15, (Math.hypot(x - yoke[0], (y - yoke[1]) * 1.06) / k - 14) / 84 + 0.1 * (hash(Math.floor(x / (8 * k)), Math.floor(y / (6 * k)), 5) - 0.5)));
    const c = EMBER[Math.max(0, Math.min(10, Math.floor(-1.2 + 8.2 * far + (t - 3) * 0.85 + (heat - 0.3) * 2.6 + 0.5)))];
    px.d[i] = c[0]; px.d[i + 1] = c[1]; px.d[i + 2] = c[2];
  }
}
function solid(f: PaFrame, told: Parameters<typeof build>[1], c: Cloak, k: number): Solid7 {
  const { b } = build(f, told), nm = b.partNames(), s = f.s, o = s.pelvis;
  // (the coat's skirts fly less under it, or they would come through it, as in his fight)
  const q = 1 - 0.34 * Math.min(1, c.open * 1.6);
  for (const g of b.tris) if (/^skirt/.test(nm[g.g])) (g as { p: unknown }).p = g.p.map((p): V3 => [o[0] + (p[0] - o[0]) * q, o[1] + (p[1] - o[1]) * q, p[2]]);
  cloak(b, s, c, 'sideL');
  for (const g of b.tris) (g as { p: unknown }).p = g.p.map((p) => mul(p, k));
  for (const g of b.dots) g.p = mul(g.p, k);
  for (const g of b.glows) { g.a = mul(g.a, k); g.b = mul(g.b, k); g.r *= k; }
  return b;
}
function pic(m: PaMove, i: number, say: Parameters<typeof tellOf>[0], c: Cloak, h: number): { px: Px; ax: number; ay: number } {
  const f = frameOf(m, i), st = stage(VIEW, CAN.ax, CAN.ay, CAN), px = paint7(solid(f, tellOf(say), c, PF_K), st, [], CAN.w, CAN.h, null).px;
  heated(px, h, st.at(mul(f.s.neck, PF_K)) as unknown as [number, number]);
  edge(px, ENEMY_RIM);
  return { px, ax: CAN.ax, ay: CAN.ay };
}
export const waltzFight = (i: number): { px: Px; ax: number; ay: number } => pic(E_WALTZ, i, S.waltzAt(i / 30).say, cloakWaltz(i / 30), hotWaltz(i / 30));
export const offerFight = (i: number): { px: Px; ax: number; ay: number } => pic(E_OFFER, i, S.offerAt(i / 30).say, cloakOffer(i / 30), hotOffer(i / 30));
/** Where the mask lies on his palm, dots from his feet; nothing when it is not there. */
export function palmFight(t: number): readonly [number, number] | null {
  if (!S.offerAt(t).say.gift) return null;
  const s = bonesAt(E_OFFER, t), fa = norm(sub(s.handL, s.elbowL));
  return stage(VIEW, 0, 0, { w: 4, h: 4 }).at(mul([s.handL[0] + fa[0] * 3, s.handL[1] + fa[1] * 3, s.handL[2] + fa[2] * 3 + 7], PF_K)) as readonly [number, number];
}
/** Him seen close, through the mask's eyes, `k` times as great (as prince_anew_entrance.ts greatAnew, the cloak on him). */
export function greatFight(pose: Partial<Bones>, k: number, can: MobCanvas, deg: number, t: number): Px {
  const m: PaMove = { name: 'esalute', fps: 30, n: 1, long: 1, pose: () => ({ ...grown(pose) }), x: () => ({ fog: 0 }) }, f: PaFrame = { ...frameOf(m, 0), t }, { b } = build(f, { fine: true });
  cloak(b, f.s, { open: 0.3, lag: 0, wind: [-30, 3 * Math.sin(t * 5), 0], wide: 82, long: 94, aside: 0.4, lie: 0 }, 'sideL');
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, k));
  b.glows.length = 0;
  const st = stage(`turn${deg}` as PaintView, can.ax, can.ay, can), px = paint7(b, st, [], can.w, can.h, null).px;
  heated(px, 0.45, st.at(mul(f.s.neck, k)) as unknown as [number, number], k / PF_K);
  edge(px, ENEMY_RIM);
  return px;
}
/** Him as the window's light sees him, turned `deg`: for his shadow. `c`: the cloak in it, or not. */
function shade(m: PaMove, i: number, say: Parameters<typeof tellOf>[0], deg: number, bare: boolean, c: Cloak | null): Px {
  const f = frameOf(m, i), { b } = build(f, tellOf(say)), cs = Math.cos((deg * Math.PI) / 180), sn = Math.sin((deg * Math.PI) / 180), can = S.SIDE;
  if (bare) { const no = new Set(b.partNames().map((n, j) => (n.startsWith('skirt') ? j : -1))), keep = b.tris.filter((q) => !no.has(q.g)); b.tris.length = 0; b.tris.push(...keep); }
  if (c) cloak(b, f.s, c, 'sideL');
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p): V3 => [(p[0] * cs - p[1] * sn) * 1.02, (p[0] * sn + p[1] * cs) * 1.02, p[2] * 1.02]);
  return paint7(b, stage('side' as PaintView, can.ax, can.ay, can), [], can.w, can.h, null).px;
}
/** THE FLOOR'S SHADOWS. Once in a round, for a moment, there is only his: and the cloak in it stands out as wide as a skirt; then it is hers. */
export function danceShadow(t: number): Px {
  const w = S.waltzAt(t), alone = smooth(0.42, 0.56, t) * (1 - smooth(0.86, 1.02, t)), skirt = smooth(0.34, 0.5, t) * (1 - smooth(0.94, 1.06, t)), deg = S.TURN - 45 + S.apart(w.yaw), i = Math.round(t * 30);
  const shapes = [{ px: shade(E_WALTZ, i, w.say, deg, true, skirt > 0.05 ? { ...cloakWaltz(t), open: 0.12 + 0.44 * skirt, aside: 0, wide: 100, long: 76 } : null), off: 0, a: 1 }];
  if (alone < 0.98) shapes.push({ px: S.hers(w.yaw, t / S.ROUND, 0, 17), off: 0, a: 1 - alone });
  return S.cast(shapes);
}
export const offerShade = (t: number, _offer: boolean, deg: number, _can: MobCanvas, bare: boolean): Px => shade(E_OFFER, Math.min(E_OFFER.n - 1, Math.round(t * 30)), S.offerAt(t).say, deg, bare, bare ? null : { ...cloakOffer(t), open: Math.min(0.42, cloakOffer(t).open), long: 78, aside: 0 });
