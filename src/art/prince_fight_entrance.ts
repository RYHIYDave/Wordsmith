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
/** How hot it burns, 0 to 1: he waltzes on fire, hottest as he comes round; as the clock stops him it dies down to its deep red. */
const hotWaltz = (t: number): number => 0.62 + 0.38 * (0.5 + 0.5 * Math.cos((t / S.ROUND) * TAU * 4 - 0.9)), hotOffer = (s: number): number => mix(hotWaltz(0), 0, smooth(0.15, 1.3, s)) + 0.45 * smooth(S.LETGO - 0.15, S.LETGO, s) * (1 - smooth(S.LETGO + 0.2, S.LETGO + 0.7, s));
const EM = new Map(EMBER7.map((c, i) => [(c[0] << 16) | (c[1] << 8) | c[2], i]));
/** THE CLOAK as his fight has it, sum for sum (godot/scripts/prince_fight_show.gd EMBER and OWN): deep red over coals, wine in its folds; it burns as he dances. */
const EMBER = ['2a0a1c', '4e0c1e', '7c1220', 'ac1a1e', 'd8321e', 'f45c26', 'ff8436', 'ffac4a', 'ffd27e', 'fff0bf'].map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
let picture = 0;
function heated(px: Px, heat: number, yoke: readonly [number, number], k = 1): void {
  const hot = Math.max(0, heat), bare = (x: number, y: number): boolean => x < 0 || y < 0 || x >= px.w || y >= px.h || !px.d[(y * px.w + x) * 4 + 3], todo: number[] = [];
  const n1 = (a: number, b: number): number => hash(Math.floor(a), Math.floor(b), 17), soft = (a: number, b: number): number => { const i = Math.floor(a), j = Math.floor(b), u = smooth(0, 1, a - i), v = smooth(0, 1, b - j); return (n1(i, j) * (1 - u) + n1(i + 1, j) * u) * (1 - v) + (n1(i, j + 1) * (1 - u) + n1(i + 1, j + 1) * u) * v; };
  picture++;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const i = (y * px.w + x) * 4, tone = px.d[i + 3] ? EM.get((px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]) : undefined;
    if (tone === undefined) continue;
    const dx = (x - yoke[0]) / k, dy = (y - yoke[1]) / k, r = Math.hypot(dx, dy) / 2, far = Math.max(0, Math.min(1, (Math.hypot(dx, dy * 1.06) - 10) / 96)), ray = Math.atan2(dx, dy + 0.5) + 9;
    const live = soft(ray * 17, r / 8 + 90 - picture * 0.043) * 0.7 + 0.3 * soft(ray * 41, r / 3 + 90 - picture * 0.07), at = Math.round(2 * k), hem = far > 0.55 && bare(x, y + at), rim = far > 0.16 && (bare(x - at - 1, y) || bare(x + at + 1, y) || bare(x, y - at - 1));
    const t = Math.min(0.62 + tone * 0.58 + far * 0.35 + hot * (0.1 + 0.34 * tone) + (live > 0.73 - 0.09 * hot ? 0.6 : 0) + (hem ? 1.7 : rim ? 1.5 : 0), hem ? 6.4 : 5.45);
    todo.push(i, Math.max(0, Math.min(9, Math.floor(t + 0.5))));
  }
  for (let q = 0; q < todo.length; q += 2) { const c = EMBER[todo[q + 1]]; px.d[todo[q]] = c[0]; px.d[todo[q] + 1] = c[1]; px.d[todo[q] + 2] = c[2]; }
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
