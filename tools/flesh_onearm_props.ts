// WHAT HIS FIGHT WITH ONE GREAT ARM HAS ABOUT IT, IN THE ONE SKIN (godot/scripts/flesh_onearm_fx.gd, off): the hand that walks, the very hand that was on his arm; it struck down; the hand that
// reaches out of a body as it swells; the rib as large as it is in his fist: flying, standing, broken.
//   npx tsx tools/flesh_onearm_props.ts [sheet [fallen|three|staff]]     -> godot/assets/fx/oneprops.png (one byte a dot), oneprops_ink.png, oneprops.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its
//     point, from its point], ...]}: a film of the same name as one of the fight's own (fleshfight.json) stands in its place. `sheet`: a picture of them to look at, there, and nothing else
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { asFlesh, handNow } from '../src/art/fleshmancer_hand';
import { fleshLimb, fleshOf } from '../src/art/fleshmancer_flesh';
import { boneOf, greatRib, paintProp, stitch, wrap } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { ROBED_PALETTE, paintRobed } from '../src/art/fleshmancer_dead_anew';
import { HOW, LONG, STAND, bend, build, reach, solve } from '../src/art/dead_bones';
import type { Places, Pose } from '../src/art/dead_bones';
import { along, at as on, paint, turned } from '../src/art/dead_solid';
import type { Fr } from '../src/art/dead_solid';
import type { Solid7 } from '../src/art/anew_solid';
import { FA_BODY, Flames, fireOn, skullSolid } from '../src/art/fleshmancer_anew';
import { boned } from '../src/art/fleshmancer_anew_moves';
import type { Pose as FaPose } from '../src/art/fleshmancer_anew_moves';
import { RIBBED } from '../src/art/fleshmancer_hand';
import { rootTwo } from '../src/art/fleshmancer_onearm';
import { ONE_MOVES, momentOf } from '../src/art/fleshmancer_onearm_moves';
import { along as tubeAlong, ramp7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { add, cross, lerp3, mul, norm, reach as bent, solve as stood, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
type Pic = { px: Px; ax: number; ay: number };
const films: Record<string, Pic[]> = {};
const C = { w: 420, h: 380, ax: 210, ay: 270 };
const prop = (side: keyof typeof EIGHT_VIEW, make: (b: Solid7, m: PropStuffs) => void, k = BIG): Pic => ({ px: paintProp(C, EIGHT_VIEW[side], (b, m) => { asFlesh(b); make(b, m); }, true, k).px, ax: C.ax, ay: C.ay });
const smooth = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };
const at = (p: V3, ...a: (V3 | number)[]): V3 => { let q = p; for (let i = 0; i < a.length; i += 2) q = add(q, mul(a[i] as V3, a[i + 1] as number)); return q; };

/** THE HAND THAT WALKS, his own of a moment ago: on its finger ends, the rest of its arm behind it like a neck cut short: a broken bone, the seam it was sewn on by, a strip of the robe. `ph`: its
 *  step; `up`: reared, its two foremost fingers over it. */
function walks(b: Solid7, m: PropStuffs, ph: number, up = 0): void {
  const B = 26, z = 27 + 9 * up + 1.4 * Math.cos(2 * ph), w: V3 = [-12 - 4 * up, 1.5 * Math.sin(ph), z + 3 - 8 * up], d = norm([1, 0, -0.12 + 0.85 * up]), n = norm([0.12 - 0.85 * up, 0.12 * Math.sin(ph), 1]);
  const tips = [0, 1, 2, 3].map((i): V3 => {
    const v = (1.5 - i) / 1.5, a = ph + i * 1.9, lift = Math.max(0, Math.cos(a)) * 7, fore = up * (i === 1 || i === 2 ? 1 : 0.15);
    return [w[0] + 41 - 9 * Math.abs(v) + 10 * Math.sin(a) - 5 * fore, -v * 30, lift + 48 * fore];
  });
  tips.push([w[0] + 8 + 8 * Math.sin(ph + 2.2), -34, Math.max(0, Math.cos(ph + 2.2)) * 7]);
  handNow(b, 'ghand', { w, d, n, big: B, side: 1, how: { tips }, spread: 1.1 });
  const e = [w, at(w, d, -6, [0, 0, 1], 3.5), at(w, d, -11.5, [0, 0, 1], 10), at(w, d, -14, [0, 0, 1], 17.5)];
  const P = fleshLimb(b, 'stump', e, [7.6, 8.6, 8.8, 7.2], [1, 0, 0.2], 9, 8, { cuts: [], whose: [1], shut: true, veins: false });
  boneOf(b, 'ulna', m.bone, P[5], at(e[3], norm(sub(e[3], e[2])), 9), 2.8, 2.1);
  boneOf(b, 'radius', m.bone, at(P[5], [0, 1, 0], 3), at(e[3], norm(sub(e[3], e[2])), 5, [0, 1, 0], 4), 2.2, 1.5);
  wrap(b, 'strip', m.robe, P as V3[], 3, 9.8, [0, 1, 0], 2.6);
  const F = fleshOf(b), v = norm(sub(P[6], P[4])), s: V3 = [0, 1, 0], u = norm(cross(s, v));
  for (let k = 0; k < 6; k++) { const g = (k / 6) * Math.PI * 2 + 0.3, o = norm(at(mul(u, Math.cos(g)), s, Math.sin(g))); stitch(b, F.thread, at(P[6], o, 8.6), v, o, 3.4, 0.6); }
  // (what is left of the robe's strip trails after it)
  for (let i = 0; i < 3; i++) { const q = (i - 1) * 4, k = 9 + 5 * hash(i, 3, 1), y = 2.2 * Math.sin(ph + i * 2); b.loft(`rag${i}`, m.robe, [[at(e[3], s, q - 1.6), at(e[3], s, q + 1.6)], [at(e[3], s, q * 1.2 - 1.4 + y * 0.5, d, -k * 0.6, [0, 0, 1], -3 - i), at(e[3], s, q * 1.2 + 1.4 + y * 0.5, d, -k * 0.6, [0, 0, 1], -4 - i)], [at(e[3], s, q * 1.5 + y, d, -k * 1.3, [0, 0, 1], -9 - 2 * i), at(e[3], s, q * 1.5 + 0.6 + y, d, -k * 1.3, [0, 0, 1], -9.6 - 2 * i)]], { open: true }); }
}
SIDES.forEach((side, si) => {
  films[`run${si}`] = Array.from({ length: 8 }, (_, k) => prop(side, (b, m) => walks(b, m, (k / 8) * Math.PI * 2)));
  films[`claw${si}`] = [0.15, 0.5, 0.85, 1.0, 1.02, 0.0, 0.0, 0.12].map((up, k) => prop(side, (b, m) => walks(b, m, 1.2 + k * 0.1, up)));
});
// (struck down under his own: on its back, its fingers drawn in by and by)
films.crushed = [0, 1, 2].map((k) => prop('front', (b, m) => {
  handNow(b, 'ghand', { w: [-14, -8, 9 - 1.5 * k], d: [1, 0.35, -0.02], n: [0.05, 0.1, -1], big: 26, side: 1, how: [0.15, 0.32, 0.5][k], each: [0.1 + 0.2 * k, 0.4, 0.2 + 0.1 * k, 0.6], spread: 1.7, thumb: 0.1 + 0.15 * k });
  const e: V3[] = [[-14, -8, 9 - 1.5 * k], [-23, -11, 8], [-33, -14, 7], [-41, -17, 6]], P = fleshLimb(b, 'stump', e, [7.6, 8.8, 9, 7], [0, 0, 1], 9, 8, { cuts: [], whose: [1], shut: true, veins: false });
  boneOf(b, 'ulna', m.bone, P[5], [-52, -21, 6], 2.8, 2.1); wrap(b, 'strip', m.robe, P as V3[], 3, 9.6, [0, 1, 0], 2.6);
}));
// (a piece of flesh thrown off)
films.lump = [0, 1, 2, 3].map((i) => prop('front', (b) => { fleshLimb(b, 'stumpl', [[-5, 0, 4], [0, 1, 6], [6, -1, 4]], [2, 4.4 + (i % 2), 2], [0, 0, 1], i * 3, 6, { cuts: [], whose: [i % 4], shut: true, veins: false }); }));
// --- a body as it swells: got up by itself, his hand out of its back
for (let i = 0; i < 3; i++) films[`swell${i}`] = Array.from({ length: 12 }, (_, k) => {
  const u = k / 11, body = paintRobed(i, 0.85 + 1.15 * smooth(u * 1.3)).px, g = smooth((u - 0.4) / 0.5), sh = u * 40, d = new Uint8ClampedArray(C.w * C.h * 4);
  const hand = g > 0.02 ? prop('front', (b) => { const w: V3 = [0, Math.sin(sh) * 1.5, 8 + 24 * g]; fleshLimb(b, 'great', [[2, 0, -8], [0, 1, 2 + 8 * g], w], [7, 8, 5.6], [1, 0, 0], 3, 8, { cuts: [], whose: [3, 1], veins: false }); handNow(b, 'ghand', { w, d: [0.1, 0.1, 1], n: [-0.8, 0.8, 0], big: 15, side: 1, how: 0.75 - 0.65 * g, spread: 1.25 }); }) : null;
  const put = (p: Pic, dx: number): void => { for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const s = (y * p.px.w + x) * 4, X = x - p.ax + C.ax + dx, Y = y - p.ay + C.ay; if (p.px.d[s + 3] && X >= 0 && Y >= 0 && X < C.w && Y < C.h) d.set(p.px.d.subarray(s, s + 4), (Y * C.w + X) * 4); } };
  if (hand) put(hand, 7);
  put({ px: body, ax: 100, ay: 150 }, Math.round(Math.sin(sh) * 1.2));
  return { px: { w: C.w, h: C.h, d } as unknown as Px, ax: C.ax, ay: C.ay };
});
// --- the rib, as large as in his fist (art/fleshmancer_onearm.ts `bone`): flying, thirty-two ways round; standing; broken
films.spear = Array.from({ length: 32 }, (_, k) => { const a = (k / 32) * Math.PI * 2, u: V3 = [Math.cos(a), Math.sin(a), 0], P = (x: number, z: number): V3 => [u[0] * x, u[1] * x, z]; return prop('front', (b, m) => { greatRib(b, 'r', m.bone, [P(-44, 22), P(-23, 36), P(10, 39), P(50, 25)], 4.6, [0, 0, 1]); }); });
films.planted = [prop('front', (b, m) => { greatRib(b, 'r', m.bone, [[-46, -20, 52], [-42, -18, 66], [-22, -9, 56], [-4, -2, 26], [4, 2, -8]], 4.8, [0, 1, 0], 14, 0.4); })];
// (snapped: its foot stands on, slanting, its end in splinters; what was above it lies on the stones before it, well clear of it: laid behind, the two of them were a T)
films.broken = [prop('front', (b, m) => {
  greatRib(b, 'r', m.bone, [[-26, -13, 32], [-15, -8, 21], [-4, -2, 7], [4, 2, -8]], 4.8, [0, 1, 0], 6, 0.8);
  boneOf(b, 's0', m.bone, [-22, -11, 27], [-37, -18, 49], 3.4, 0.3); boneOf(b, 's1', m.bone, [-22, -8, 28], [-31, -11, 41], 2.6, 0.3); boneOf(b, 's4', m.bone, [-24, -15, 28], [-32, -21, 37], 2.4, 0.3);
  greatRib(b, 'q', m.bone, [[44, 50, 4], [56, 30, 10], [56, 6, 11], [46, -14, 4]], 4.4, [0, 0, 1], 8, 0.5);
  boneOf(b, 's2', m.bone, [47, -8, 5], [37, -31, 3], 3, 0.3); boneOf(b, 's3', m.bone, [48, -9, 6], [45, -25, 6], 2.2, 0.3);
})];
// --- THE DEAD OF HIS RING, FALLEN: six ways to lie, each from the eight ways one may have faced, none like another; no line round them and no fire in their sockets: they are dead now. `fallen0` on his
//     back, `1` on his face, `2` curled up on his side, `3` sits, and tips over, `4` a heap, his skull rolled off, `5` his legs one way and the rest of him the other. Forward (+x) is the middle of the ring.
/** One lying: where his hips, his chest and his skull are and which way each looks and points; his fists and ankles; which way elbow and knee stand out; which way his feet point. */
interface Down { hips: Fr; chest: Fr; skull: Fr; jaw: number; hands: [V3, V3]; feet: [V3, V3]; elbows: [V3, V3]; knees: [V3, V3]; toes: [V3, V3]; soles?: [V3, V3] }
const lies = (L: Down): Places => {
  const out = { pelvis: L.hips, chest: L.chest, skull: L.skull, jaw: turned(L.skull, [1.6, 0, 2.6], L.jaw, 0, 0) } as Places;
  (['R', 'L'] as const).forEach((s, i) => {
    const y = i ? 1 : -1, top = on(L.chest, [0, y * 7.4, 12.4]), fist = reach(top, L.hands[i], LONG.armUp + LONG.armFore - 0.1), el = bend(top, fist, LONG.armUp, LONG.armFore, L.elbows[i]);
    out[`arm${s}`] = along(top, sub(el, top), [0, 0, 1]); out[`fore${s}`] = along(el, sub(fist, el), [0, 0, 1]);
    const hip = on(L.hips, [0, y * LONG.hipOut, -0.6]), foot = reach(hip, L.feet[i], LONG.thigh + LONG.shin - 0.05), kn = bend(hip, foot, LONG.thigh, LONG.shin, L.knees[i]);
    out[`thigh${s}`] = along(hip, sub(kn, hip), [0, 0, 1]); out[`shin${s}`] = along(kn, sub(foot, kn), [0, 0, 1]);
    // (a foot's own way is its x, its sole down its z)
    const f = norm(L.toes[i]), z = norm(L.soles ? L.soles[i] : [0, 0, 1]), u = norm(sub(z, mul(f, z[0] * f[0] + z[1] * f[1] + z[2] * f[2])));
    out[`foot${s}`] = { o: foot, x: f, y: norm(cross(u, f)), z: u };
  });
  out.arms = out.foreR; out.shield = out.foreL;
  return out;
};
const G = (o: V3, z: V3, x: V3): Fr => along(o, z, x);
const over = (F: Fr, z: V3, x: V3, dz = 0): Fr => G(add(on(F, [0, 0, 3.6]), [0, 0, dz]), z, x);
const head = (C: Fr, z: V3, x: V3, high: number): Fr => { const o = on(C, [0.8, 0, 14.6]), F = G(o, z, x), c = on(F, [-0.9, 0, 7.6]); return { ...F, o: [o[0], o[1], o[2] + high - c[2]] }; };
const back = (): Places => { const P = G([3, 0, 3.6], [-1, 0.06, 0.02], [0, 0.2, 1]), C = over(P, [-1, -0.14, 0], [0, -0.12, 1], 1.3); return lies({ hips: P, chest: C, skull: head(C, [-0.97, 0.1, 0.06], [0.1, 0.72, 0.6], 6.1), jaw: 46, hands: [[-3, -25, 1.6], [-29, 18, 1.6]], elbows: [[-1, 0, 0.1], [0.4, 1, 0.1]], feet: [[25, -9, 2.2], [13, 11, 2.2]], knees: [[0, -0.6, 1], [0.1, 0.5, 1]], toes: [[0.5, -0.75, 0.5], [0.9, 0.45, 0]] }); };
const face = (): Places => { const P = G([-5, 0, 4.4], [1, 0.05, 0], [0, 0.1, -1]), C = over(P, [0.99, -0.16, 0], [0, 0.05, -1], 0.7); return lies({ hips: P, chest: C, skull: head(C, [0.95, -0.25, 0.04], [0.22, -0.86, -0.36], 6), jaw: 30, hands: [[27, -17, 1.6], [-8, 17, 1.6]], elbows: [[0.2, -1, 0.2], [0.3, 1, 0.5]], feet: [[-28, -6, 2.6], [-19, 13, 2.6]], knees: [[0, -0.4, 0.4], [0.7, 1, 0.1]], toes: [[-0.7, -0.6, -0.3], [-0.6, 0.75, -0.2]], soles: [[-0.6, 0, -0.8], [-0.5, 0.2, -0.8]] }); };
const side = (): Places => { const P = G([-9, -3, 5], [0.86, -0.5, 0], [0.5, 0.86, 0.1]), C = over(P, [0.97, 0.2, 0], [-0.2, 0.97, 0.12], 2.4); return lies({ hips: P, chest: C, skull: head(C, [0.72, 0.68, 0], [-0.62, 0.7, 0.3], 6), jaw: 12, hands: [[19, 12, 1.6], [12, 16, 1.6]], elbows: [[0.4, 1, 0], [-0.6, 0.4, 0.3]], feet: [[-17, 13, 2], [-13, 16, 4.4]], knees: [[1, 0.6, 0], [1, 0.7, 0.35]], toes: [[-0.5, 0.86, 0], [-0.3, 0.95, 0]], soles: [[0.5, 0.3, 0.6], [0.5, 0.3, 0.6]] }); };
/** `u`: 0 he sits, 1 he lies beside where he sat. */
const sat = (u: number): Places => {
  const w = (a: V3, b: V3): V3 => lerp3(a, b, u), P = G(w([-3, 0, 3.8], [-3, 1, 4.2]), norm(w([-0.3, 0, 1], [-0.55, 0.75, 0.25])), norm(w([1, 0, 0.3], [0.62, 0.3, 0.7]))), C = over(P, norm(w([0.34, 0.12, 0.95], [-0.62, 0.86, -0.02])), norm(w([0.94, 0, -0.3], [0.5, 0.35, 0.8])), 1.2 * u);
  return lies({ hips: P, chest: C, skull: u < 0.05 ? G(on(C, [0.8, 0, 14.6]), [0.8, 0.2, 0.55], [0.5, 0.1, -0.85]) : head(C, norm(w([0.75, 0.3, 0.6], [-0.35, 0.93, 0.05])), norm(w([0.5, 0.1, -0.8], [0.86, 0.28, 0.42])), on(C, [0, 0, 22])[2] * (1 - u) + 6 * u), jaw: 20 + 22 * u,
    hands: [w([3, -15, 1.6], [12, 12, 1.6]), w([-5, 17, 1.6], [-26, 22, 1.6])], elbows: [w([-0.6, -0.8, 0.4], [0.7, 0.2, 0.5]), w([-0.6, 0.8, 0.4], [-1, 0.2, 0.1])], feet: [[20, -9, 2.4], [17, 9, 2.4]], knees: [[0, -0.4, 1], [0, 0.5, 1]], toes: [[0.35, -0.5, 0.8], [0.35, 0.55, 0.75]] });
};
/** `u`: how far his skull has rolled from him, 0 to 1. */
const heap = (u: number): Places => {
  const F = {} as Places, lay = (a: number, z = 0.05, x: V3 = [0, 0, 1]): readonly [V3, V3] => [[Math.cos(a), Math.sin(a), z], x], put = (n: keyof Places, o: V3, [z, x]: readonly [V3, V3]): void => { F[n] = along(o, z, x); };
  put('pelvis', [-5, -1, 4], lay(2.7, 0.5)); put('chest', [-7, 5, 6.2], lay(-0.35, 0.16, [-0.3, -0.6, 0.7]));
  put('thighR', [-12, -9, 2], lay(0.35)); put('shinR', [6, -12, 2], lay(1.35, 0.12)); put('thighL', [10, 8, 2.2], lay(2.85, 0.42)); put('shinL', [-16, 4, 2], lay(-1.2));
  put('armR', [2, -10, 5.4], lay(0.9, 0.1)); put('foreR', [13, 3, 1.8], lay(-0.3)); put('armL', [-12, 13, 2], lay(0.2)); put('foreL', [-3, 15, 1.8], lay(-0.5, 0.1));
  F.footR = { ...turned({ o: [-19, -9, 2.2], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0, 0, 0], 0, 50, 200) }; F.footL = { ...turned({ o: [13, 13, 2.2], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0, 0, 0], 0, -50, 60) };
  const r = 13 + 17 * u, a = -0.75, c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 6.1 + 7 * (1 - u) ** 2], S = turned({ o: [0, 0, 0], x: [Math.cos(a), Math.sin(a), 0], y: [-Math.sin(a), Math.cos(a), 0], z: [0, 0, 1] }, [0, 0, 0], 300 * u - 270, 0, 0), k = on(S, [-0.9, 0, 7.6]);
  F.skull = { ...S, o: sub(c, k) }; F.jaw = turned({ o: [15, -5, 3.4], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, [0, 0, 0], -20, 0, 130); F.arms = F.foreR; F.shield = F.foreL;
  return F;
};
const twist = (): Places => { const P = G([0, 4, 4.8], [-0.72, -0.69, 0.05], [0.62, -0.68, 0.35]), C = over(P, [-0.93, -0.36, 0], [0.05, -0.2, 1], 0.9); return lies({ hips: P, chest: C, skull: head(C, [-0.86, -0.5, 0.05], [0.42, -0.62, 0.62], 6.1), jaw: 38, hands: [[-12, -30, 1.6], [-22, 16, 1.6]], elbows: [[0.7, -0.6, 0.1], [-0.4, 1, 0.1]], feet: [[21, 13, 2.2], [8, 25, 3.4]], knees: [[0.9, -0.5, 0.2], [1, 0.4, 0.4]], toes: [[0.35, 0.93, 0], [-0.3, 0.95, 0]], soles: [[0.75, -0.3, 0.5], [0.75, 0.1, 0.6]] }); };
/** Between the way he stood in the ring and the way he lies: `k` 0 to 1. */
const STOOD = solve({ ...STAND, has: 0, hip: [0, 0, -1], hips: [6, 0, 0], chest: [16, 0, 0], head: [-26, 0, 0], jaw: 30, handR: [5, -19, 27], handL: [5, 19, 27], footR: [2, -5, 2.4], footL: [-2, 5, 2.4] } as Pose, 'skeleton');
const falls = (to: Places, k: number): Places => Object.fromEntries(Object.entries(to).map(([n, b]) => {
  const a = STOOD[n as keyof Places], u = n === 'skull' || n === 'jaw' || n === 'chest' ? k : k * 0.92, m = (p: V3, q: V3): V3 => lerp3(p, q, u);
  // (over by his feet, in a bow, not straight down through himself)
  return [n, { ...along(m(a.o, b.o), m(a.z, b.z), m(a.x, b.x)), o: add(m(a.o, b.o), [0, 0, 5 * Math.sin(Math.PI * u)]) }];
})) as Places;
/** `down`: he lies, and his shade with him, on the side away from the light (dead_solid.ts LIGHT). */
const corpse = (F: Places, si: number, down: boolean): Pic => {
  const a = (si * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), R = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]], n = (si % 3) as 0 | 1 | 2;
  const o = build(F, { who: 'skeleton', n }, { ...HOW({ ...STAND, has: 0, glow: 0 } as Pose), flat: 1, dead: true });
  for (const t of o.tris) { t.p = t.p.map((v) => R(v as V3)) as never; t.n = R(t.n as V3) as never; }
  for (const m of o.marks) m.p = R(m.p as V3) as never;
  o.lamps = [];
  const p = paint(o, 0, false), W = 220, H = 180, d = new Uint8ClampedArray(W * H * 4);
  if (down) for (const t of o.tris) {
    const q = t.p.map((v): [number, number] => { const z = Math.max(0, v[2]), x = (v[0] + v[1]) * Math.SQRT1_2 + 0.853 * z, y = (v[0] - v[1]) * Math.SQRT1_2 - 0.676 * z; return [x * 1.1547 + 110, y * 0.57735 + 120.5]; });
    for (let y = Math.floor(Math.min(q[0][1], q[1][1], q[2][1])); y <= Math.max(q[0][1], q[1][1], q[2][1]); y++) for (let x = Math.floor(Math.min(q[0][0], q[1][0], q[2][0])); x <= Math.max(q[0][0], q[1][0], q[2][0]); x++) {
      const e = [0, 1, 2].map((i) => { const a = q[i], b = q[(i + 1) % 3]; return (b[0] - a[0]) * (y + 0.5 - a[1]) - (b[1] - a[1]) * (x + 0.5 - a[0]); });
      if ((e.every((v) => v >= -0.4) || e.every((v) => v <= 0.4)) && x >= 0 && y >= 0 && x < W && y < H) d.set([18, 10, 40, 120], (y * W + x) * 4);
    }
  }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = p.d[y * p.w + x], X = x + p.x + 110, Y = y + p.y + 120; if (k && X >= 0 && Y >= 0 && X < W && Y < H) d.set(ROBED_PALETTE[k], (Y * W + X) * 4); }
  return { px: { w: W, h: H, d } as unknown as Px, ax: 110, ay: 120 };
};
const WAYS: (() => Places[])[] = [back, face, side].map((f) => (): Places[] => { const L = f(); return [falls(L, 0.3), falls(L, 0.7), L]; });
WAYS.push(() => [falls(sat(0), 0.5), sat(0), sat(0.4), sat(0.8), sat(1)], () => { const L = heap(0); return [falls(L, 0.35), falls(L, 0.75), L, heap(0.35), heap(0.7), heap(1)]; }, () => { const L = twist(); return [falls(L, 0.3), falls(L, 0.7), L]; });
WAYS.forEach((w, i) => { const L = w(); for (let si = 0; si < 8; si++) films[`fallen${i}${si}`] = L.map((F, k) => corpse(F, si, k >= [2, 2, 2, 1, 2, 2][i])); });

/** One that lies or falls: its shade with it, on a canvas of its own; no dark line round it (art/anew_solid.ts `parted`). */
const D_ = { w: 620, h: 400, ax: 380, ay: 250 };
const laid = (side: keyof typeof EIGHT_VIEW, make: (b: Solid7, m: PropStuffs) => void, rim = true): Pic => {
  let b0: Solid7 | null = null; const p = paintProp(D_, EIGHT_VIEW[side], (b, m) => { b0 = b; b.parted = true; asFlesh(b); make(b, m); }, rim, BIG).px, sh = shade(b0!, stage(EIGHT_VIEW[side], D_.ax, D_.ay, D_).at as never, D_, BIG);
  for (let k = 0; k < D_.w * D_.h; k++) if (!p.d[k * 4 + 3] && sh[k * 4 + 3]) p.d.set([18, 10, 40, 120], k * 4);
  return { px: p, ax: D_.ax, ay: D_.ay };
};
// --- ACT THREE: THE ARM THAT IS CUT OFF (art/fleshmancer_onearm_moves.ts CUT; seen from in front only, on the floor of that move): it goes over beside him, comes down with all its weight, the hand grabs at
//     the stones, once; then the flesh of it is gone, and it is bones and rope again
const ROPE_OF = (b: Solid7): number => b.stuff({ ramp: ramp7('#1c0a22', '#2e1232', '#4a2640', '#75495a', '#9c6c68', '#c08c80', '#e2b8a2'), gain: 1.35, lift: 0.04, edge: true, whole: 3 });
const T0 = ((): { s: V3; w: V3; d: V3; n: V3; p: V3 } => { const q = momentOf(ONE_MOVES.cut0, 0.15, 'toward'), k = stood(FA_BODY, boned(q.pose as FaPose) as never); return { s: rootTwo(k), w: q.arm.w, d: q.arm.d, n: q.arm.n, p: q.arm.p }; })();
/** When each of its pictures is shown, seconds from the cut (godot/scripts/flesh_onearm_staff.gd OFFARM). */
const OFFARM = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.44, 0.52, 0.6, 0.7, 0.8, 0.95, 1.1, 1.2, 1.28, 1.36, 1.44, 1.52, 1.6];
const through1 = (K: readonly (readonly [number, number])[], t: number): number => { let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; if (i >= K.length - 1 || t <= K[0][0]) return t <= K[0][0] ? K[0][1] : K[K.length - 1][1]; const u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * u * u * (3 - 2 * u); };
/** Two strands of rope laid round a line of bones. */
function roped(b: Solid7, name: string, st: number, P: readonly V3[], r: number, th: number, far = 1): void {
  const L: number[] = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(...sub(P[i], P[i - 1]))); const all = L[L.length - 1] * far, N = Math.max(8, Math.round(all / 3.2));
  const on3 = (x: number): [V3, V3] => { let i = 0; while (i < P.length - 2 && x > L[i + 1]) i++; return [lerp3(P[i], P[i + 1], Math.min(1, (x - L[i]) / (L[i + 1] - L[i]))), norm(sub(P[i + 1], P[i]))]; };
  for (const ph of [0, Math.PI]) b.loft(`${name}${ph ? 1 : 0}`, st, tubeAlong(Array.from({ length: N + 1 }, (_, i) => { const x = (all * i) / N, [c, t] = on3(x), u = norm(cross([0, 0, 1], t), [0, 1, 0]), v = cross(t, u), a = x / 6.5 + ph, q = at(c, u, Math.cos(a) * r, v, Math.sin(a) * r); return { p: [q[0], q[1], Math.max(th, q[2])] as V3, x: th * (0.85 + 0.3 * hash(i, ph ? 2 : 1, 5)), y: th }; }), [0, 0, 1], 6), { cap: [true, true] });
}
films.offarm = OFFARM.map((t) => laid('toward', (b, m) => {
  const f = Math.min(1, t / 0.28) ** 1.9, up = t > 0.28 ? 7 * Math.max(0, Math.sin(Math.min(1, (t - 0.28) / 0.13) * Math.PI)) : 0, fat = through1([[0.95, 1], [1.2, 0.72], [1.5, 0.12], [1.58, 0]], t);
  const sh = lerp3(T0.s, [-12, -50, 11 * (0.35 + 0.65 * fat)], f), grab = through1([[0.3, 0.05], [0.42, 0.12], [0.62, 0.92], [0.8, 0.95], [1.02, 0.45], [1.3, 0.38]], t), w = add(lerp3(T0.w, [58, -102, 10], f), [-10 * smooth((t - 0.44) / 0.2), 3 * smooth((t - 0.44) / 0.2), up + 6 * Math.min(1, grab) * f]);
  const k = bent(sh, w, 42, 77, norm(lerp3(T0.p, [-0.1, -1, 0.12], Math.min(1, f * 1.4)))), e: V3 = [k.mid[0], k.mid[1], Math.max(10 * (0.4 + 0.6 * fat), k.mid[2])], W = k.end, d = norm(lerp3(T0.d, [0.72, -0.68, -0.06 - 0.25 * grab], f)), n = norm(lerp3(T0.n, [0.05, 0, 1], f));
  if (fat > 0.16) {
    const r = (q: number): number => q * (0.22 + 0.78 * fat), mid = (a: V3, c: V3, u: number, z: number): V3 => add(lerp3(a, c, u), [0, 0, z * fat]);
    fleshLimb(b, 'two', [sh, mid(sh, e, 0.5, 2), e, mid(e, W, 0.42, 1), W], [r(12), r(15), r(9.5), r(14.5), r(7.4)], [0.2, 0, 1], 4, 18, { elbow: 0.5, whose: [3, 1, 2, 0], ribs: RIBBED });
    // (where it sat on him: torn, its bone looks out of it, the thread hangs)
    const o = norm(sub(sh, e)); boneOf(b, 'torn', m.bone, at(sh, o, -6), at(sh, o, 9), 3.4, 1.7); const F = fleshOf(b), u = norm(cross(o, [0, 0, 1])), v = cross(o, u); for (let i = 0; i < 7; i++) { const g = (i / 7) * 6.283, q = at(sh, u, Math.cos(g) * r(11), v, Math.sin(g) * r(11), o, 2); stitch(b, F.thread, q, norm(at(o, u, Math.cos(g) * 0.7, v, Math.sin(g) * 0.7)), norm(at(mul(u, Math.cos(g)), v, Math.sin(g))), 6 + 4 * hash(i, 2, 8), 0.8); }
  }
  if (fat < 0.8) { boneOf(b, 'hum', m.bone, sh, e, 3, 1.8); boneOf(b, 'ulna', m.bone, at(e, [0, 1, 0], 2), at(W, [0, 1, 0], 2), 2.5, 1.8); boneOf(b, 'radius', m.bone, at(e, [0, 1, 0], -3), at(W, [0, 1, 0], -2), 2.1, 1.6); roped(b, 'rope', ROPE_OF(b), [sh, e, W], 4.6, 1.9, 0.94); }
  if (fat > 0.34) handNow(b, 'twoh', { w: W, d, n, big: 27 * (0.7 + 0.3 * fat), side: -1, how: Math.min(1, grab), thumb: 0.1 + 0.6 * grab, spread: 1.35 - 0.3 * grab, skins: [1, 0, 3] });
  else { const s = norm(cross([0, 0, 1], d)); for (let i = 0; i < 5; i++) { const g = (i - 1.7) * 0.42, v = norm(at(mul(d, Math.cos(g)), s, Math.sin(g))), a = at(W, v, 7, s, (i - 2) * 1.6), c = at(a, v, 15 + 2 * hash(i, 3, 3)), z = at(c, v, 11, s, 5 * (hash(i, 1, 7) - 0.5)); const low = (p: V3, h: number): V3 => [p[0], p[1], h]; boneOf(b, `fa${i}`, m.bone, low(a, 3), low(c, 6), 1.7, 1.6); boneOf(b, `fb${i}`, m.bone, low(c, 6), low(z, 1.6), 1.35, 1.6); } }
}));
// --- HIS ROBE, the last of him in it gone: it goes down over nothing, and lies (art/fleshmancer_onearm_moves.ts ENDS.gone)
films.robeheap = [[31, 17], [22, 23], [13, 29], [7.5, 32], [5.5, 33]].map(([H, R], k) => laid('toward', (b, m) => {
  const robe = b.stuff({ ramp: ramp7('#15091e', '#2a0f28', '#451532', '#651c36', '#86293c', '#a53f46', '#c4625a'), gain: 1.4, lift: 0.04, edge: true, whole: 5 }), hood = b.stuff({ ramp: ramp7('#0b081e', '#170f2e', '#26163e', '#391d48', '#502852', '#6c375a', '#8e4c66'), gain: 1.4, lift: 0.03, edge: true, whole: 5 }), N = 22, c: V3 = [4, -5, 0];
  const row = (r: number, z: number, a: number, sd: number): V3[] => Array.from({ length: N }, (_, j) => { const g = (j / N) * Math.PI * 2, q = r * (1 + a * [1, -0.5, -1, 0.4][j % 4] + 0.22 * (hash(j, sd, 4) - 0.5)); return add(c, [Math.cos(g) * q, Math.sin(g) * q * 1.12, Math.max(0.3, z * (1 + 0.5 * a * [1, 0, -1, 0][j % 4]) + 1.2 * hash(j, sd, 2))]); });
  b.loft('robe', robe, [row(R, 0.3, 0.16, 1), row(R * 0.86, H * 0.2, 0.15, 2), row(R * 0.62, H * 0.5, 0.17, 3), row(R * 0.36, H * 0.82, 0.18, 4), row(R * 0.1, H, 0.1, 5)], { cap: [false, true], dk: (_i, j) => (j % 4 === 2 ? -0.12 : j % 4 === 1 ? -0.04 : 0.03) });
  for (let j = 0; j < N; j += 2) { const g = (j / N) * Math.PI * 2, v: V3 = [Math.cos(g), Math.sin(g) * 1.12, 0], p = at(c, v, R * 0.97, [0, 0, 1], 1.4); boneOf(b, `hem${j}`, m.bone, p, at(p, v, 5.5 + 2 * hash(j, 9, 4), [Math.sin(g), -Math.cos(g), 0], 3 * (hash(j, 4, 4) - 0.5)), 0.95, 1.6); }
  // (his hood on top of it, and nothing in it)
  const h: V3 = at(c, [1, 0.25, 0], R * 0.42, [0, 0, 1], H * 0.62), w = 7.5, tip = norm([0.8, 0.2, -0.25 - 0.1 * k]), rg = (x: number, r: number, z: number): V3[] => Array.from({ length: 10 }, (_, j) => { const g = (j / 10) * Math.PI * 2, s = norm(cross([0, 0, 1], tip)), u = cross(tip, s); return at(h, tip, x, s, Math.cos(g) * r, u, Math.sin(g) * r * z); });
  b.loft('hood', hood, [rg(-9, 1.5, 0.8), rg(-5, w * 0.85, 0.8), rg(0, w, 0.85), rg(4, w * 0.9, 0.85)], { cap: [true, false], dk: (_i, j) => (j % 3 ? 0 : -0.08) }); b.loft('hole', m.black, [rg(3.4, w * 0.84, 0.8), rg(3.5, 0.2, 0.8)], { cap: [false, true] });
}));
// --- THE GREAT HAND, THE LAST OF HIM: out of breath on its ends, over on its back, and open
films.handends = [0, 1, 2, 3, 4, 5].map((k) => laid('front', (b, m) => {
  const roll = [0, 0.5, 1.25, 1.7, 2.05, 2.05][k], n: V3 = norm([0.08, Math.sin(roll), Math.cos(roll)]), z = [15, 17, 14, 11, 9, 8.5][k], w: V3 = [-14, -8, z], how = [0.32, 0.5, 0.6, 0.42, 0.2, 0.06][k];
  handNow(b, 'ghand', { w, d: [1, 0.35, [-0.3, -0.12, 0, 0, -0.02, -0.02][k]], n, big: 26, side: 1, how, each: k > 2 ? [how, how + 0.08, how * 0.7, how + 0.14] : undefined, spread: [1.1, 1, 1, 1.2, 1.45, 1.6][k], thumb: how * 0.8 });
  const e: V3[] = [w, [-23, -11, z - 1], [-33, -14, Math.max(7, z - 3)], [-41, -17, 6.5]], P = fleshLimb(b, 'stump', e, [7.6, 8.8, 9, 7], [0, 0, 1], 9, 8, { cuts: [], whose: [1], shut: true, veins: false });
  boneOf(b, 'ulna', m.bone, P[5], [-52, -21, 6], 2.8, 2.1); wrap(b, 'strip', m.robe, P as V3[], 3, 9.6, [0, 1, 0], 2.6);
}));
// --- THE FIRE OF HIS SKULL, twice what it was (`flame0`, `1`, `2`: blown to the left, upright, to the right), and as it draws breath (`flamebig`); its foot is the crown of the skull
const fire = (heat: number, n: number, k: number, lean: number): Pic => { const W = 150, H = 170, px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as unknown as Px, fl = new Flames(W, H); fireOn(fl, 75, 146, 17 + 12 * heat, 15 + 3.4 * heat, 8, (k / n) * Math.PI * 2, 0.94 + 0.035 * heat, lean, Math.abs(lean) * 0.25, 2); fl.lay(px); return { px, ax: 75, ay: 140 }; };
for (const [i, lean] of [-22, 0, 22].entries()) films[`flame${i}`] = Array.from({ length: 8 }, (_, k) => fire(3.4, 8, k, lean));
films.flamebig = Array.from({ length: 8 }, (_, k) => fire(5.6, 8, k, 0));
// --- WHAT THE STREAM LEAVES BURNING ON THE FLOOR: `burn0` high, `burn1` broad, `burn2` as it dies down; the foot of each its own place
for (const [i, [tall, wide, n]] of ([[34, 17, 4], [24, 25, 6], [11, 14, 4]] as const).entries()) films[`burn${i}`] = Array.from({ length: 8 }, (_, k) => { const W = 90, H = 100, px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as unknown as Px, fl = new Flames(W, H); fireOn(fl, 45, 82, tall, wide, n, (k / 8) * Math.PI * 2 + i * 2.1, i === 2 ? 0.86 : 0.98, 0, 0, 4 + i); fl.lay(px); return { px, ax: 45, ay: 80 }; });
//     and the ground itself on fire, a tile of it: a dozen tongues, none as tall as the next, embers between them: `patch0` high, `patch1` half gone, `patch2` the last of it; three of each
for (const [lo, tall] of [27, 17, 9].entries()) for (let v = 0; v < 3; v++) films[`patch${lo}${v}`] = Array.from({ length: 8 }, (_, k) => {
  const W = 170, H = 130, px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as unknown as Px, fl = new Flames(W, H), ph = (k / 8) * Math.PI * 2, N = [9, 8, 5][lo], lead = [1, 5, 3][v], hot = [0.95, 0.86, 0.74][lo];
  // (its bed: what burns lies low and joined, ragged at its edge; the tongues stand up out of it)
  for (let j = 0; j < [7, 6, 3][lo]; j++) { const g = j * 2.4 + v * 0.8, r = Math.sqrt((j + 0.3) / 7) * 0.8, x = 85 + Math.cos(g) * r * 34, y = 95 + Math.sin(g) * r * 14, L = [17, 13, 8][lo] * (0.7 + 0.6 * hash(j, v, 1)), b = Math.sin(ph + j * 1.9); fl.tongue([-1, -0.5, 0, 0.5, 1].map((u) => [x + L * u, y - 1.5 - 1.6 * (1 - u * u) + 0.9 * b * u] as [number, number]), [9, 7, 4.5][lo] * (0.8 + 0.4 * hash(j, v, 2)), hot * 0.82, 640 + j + v * 9 + ((k + j) % 8) * 17, 0.42); }
  for (let j = 0; j < N; j++) { const g = j * 2.4 + v * 1.7, r = Math.sqrt((j + 0.4) / N), x = 85 + Math.cos(g) * r * [36, 31, 24][lo], y = 95 + Math.sin(g) * r * [15, 13, 10][lo], q = hash(j, v, 3), big = j === lead ? 2.0 : j === (lead + 3) % 7 ? 1.35 : 0.45 + 0.6 * q, T = tall * big * (0.84 + 0.26 * Math.sin(ph * (1 + (j % 2)) + j * 1.7)), sw = Math.sin(ph + j * 2.1) * T * 0.24, w = [15, 11, 7][lo] * (0.7 + 0.5 * big);
    fl.tongue([0, 1, 2, 3, 4, 5].map((i) => { const u = i / 5; return [x + sw * u * u + Math.sin(u * 5 + ph + j) * 2.6 * u, y + 2 - T * u] as [number, number]; }), w, hot * 1.03 - 0.08 * r, 500 + j + v * 20 + ((k * 3 + j) % 8) * 31, 0.1); }
  fl.lay(px); return { px, ax: 85, ay: 95 };
});
// (a candle's flame as the skull draws breath: long, thin, toward it; its foot the wick)
for (const [i, S] of [-1, 1].entries()) films[`wick${i}`] = [0, 1, 2, 3].map((k) => { const W = 60, H = 50, px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as unknown as Px, fl = new Flames(W, H), L = [17, 21, 15, 19][k]; fl.tongue([0, 1, 2, 3, 4].map((j) => { const u = j / 4; return [30 + S * L * u ** 1.15, 40 - 7.5 * Math.sin(u * 2.1) - 1.4 * Math.sin(u * 7 + k * 1.6) * u] as [number, number]; }), 5.6, 1.05, 300 + k, 0.2); fl.lay(px); return { px, ax: 30, ay: 40 }; });
// --- THE SKULLS OF HIS DEAD, OUT OF THE PAVING, BURNING: as large as his own twice over. `hangs`: over the hole they came out of, their fire upward; `flies`: sixteen ways, jaws snapping, their fire torn off
//     behind them in tongues and rags; `bursts`: on the stones, in fire and pieces. The place of each is the middle of the skull (of the burst: the floor)
const SKC = { w: 320, h: 320, ax: 160, ay: 160 }, V0 = stage(EIGHT_VIEW.front, 0, 0), seenAt = (p: V3): [number, number] => { const q = V0.at(mul(p, BIG)); return [q[0], q[1]]; };
const skullPx = (f: V3, jaw: number, heat: number): Px => { const g = norm(f), l = norm(cross([0, 0, 1], g)), u = cross(g, l), K = 1.95; return paintProp(SKC, EIGHT_VIEW.front, (b, m) => {
  // (as the game's own small skeletons have it: a round pale head, bone all round two holes that stand apart, a notch for the nose, a row of teeth, the jaw by itself. Lit by its own fire: its shade side is bone too, never dark.)
  const bone = b.stuff({ ramp: ramp7('#4c3856', '#7a6068', '#a98a7a', '#d2b694', '#efdfbe', '#fffaea', '#fffaea'), gain: 1.25, lift: 0.1, edge: true, whole: 4 }), P = (x: number, y: number, z: number): V3 => at([0, 0, 0], g, x * K, l, y * K, u, z * K);
  // THE HEAD: round, longer behind than before
  const R = (z: number, fr: number, bk: number, w: number, n = 12): V3[] => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * Math.PI * 2, c = Math.cos(a); return P(c > 0 ? c * fr : c * bk, Math.sin(a) * w, z); });
  b.loft('cran', bone, [R(-3.4, 4.7, 4.6, 4.9), R(-1.6, 5.7, 6.4, 6.0), R(0.8, 6.1, 7.3, 6.7), R(3.4, 5.9, 7.1, 6.5), R(5.6, 4.5, 5.6, 5.1), R(7.0, 2.4, 3.1, 2.8), R(7.5, 0.4, 0.5, 0.4)], { cap: [true, true] });
  // THE FACE: from the brow to the teeth, a little narrower the lower it is, the cheekbones out
  const FACE = [[4.4, 4.6, 4.0], [2.2, 6.15, 5.6], [0.6, 6.6, 5.9], [-1.6, 6.7, 5.7], [-3.4, 7.0, 5.0], [-5.0, 7.0, 3.7], [-6.2, 6.7, 3.3]] as const, OUT = [[0, 0], [0.5, 0.2], [0.93, 1.5], [1, 4.6]] as const;
  b.loft('face', bone, FACE.map(([z, x, w]) => [3, 2, 1, 0, -1, -2, -3].map((i) => { const [y, back] = OUT[Math.abs(i)]; return P(x - back, Math.sign(i) * y * w, z); })), { cap: [true, true] });
  // (where the face is at a height and so far to the side: its holes lie on it, not before it)
  const skin = (y: number, z: number): number => { let i = 0; while (i < FACE.length - 2 && FACE[i + 1][0] > z) i++; const [z0, x0, w0] = FACE[i], [z1, x1, w1] = FACE[i + 1], t = (z - z0) / (z1 - z0), x = x0 + (x1 - x0) * t, q = Math.min(1, Math.abs(y) / (w0 + (w1 - w0) * t)); let j = 0; while (j < 2 && OUT[j + 1][0] < q) j++; return x - OUT[j][1] - ((OUT[j + 1][1] - OUT[j][1]) * (q - OUT[j][0])) / (OUT[j + 1][0] - OUT[j][0]); };
  // THE SOCKETS: round, wide, black; a light the size of a coin in the middle of each
  for (const s of [1, -1]) {
    const on = (y: number, z: number, out: number): V3 => P(skin(y, z) + out, s * y, z);
    const ring = (r: number, out: number, k: number): V3[] => Array.from({ length: k }, (_, i) => { const t = (i / k) * Math.PI * 2; return on(3.05 + r * Math.cos(t), -0.75 + r * 1.08 * Math.sin(t), out); });
    const S0 = ring(2.25, 0.16, 16), S1 = ring(1.1, 0.16, 16); for (let i = 0; i < 16; i++) b.quad(`socket${s}`, m.black, S1[i], S0[i], S0[(i + 1) % 16], S1[(i + 1) % 16]);
    for (let i = 0; i < 16; i++) b.tri(`socket${s}`, m.black, on(3.05, -0.75, 0.16), S1[i], S1[(i + 1) % 16]); const E0 = ring(0.95, 0.3, 8), c1 = on(3.05, -0.75, 0.3); if (heat > 0.05) for (let i = 0; i < 8; i++) b.quad(`light${s}${i}`, m.fire, c1, E0[i], E0[(i + 1) % 8], c1, 0, -1, [5, 0, 4, 0]);
  }
  b.tri('nose', m.black, P(7.35, 0, -2.0), P(7.5, 1.0, -4.0), P(7.5, -1.0, -4.0));
  // THE TEETH: a row above and a row below, black between them
  for (let i = 0; i < 6; i++) b.block(`up${i}`, bone, P(6.75 - Math.abs(i - 2.5) * 0.4, (i - 2.5) * 1.12, -6.6), mul(g, 0.5 * K), mul(l, 0.42 * K), mul(u, 0.75 * K), 0.1);
  // THE JAW on its hinges
  const open = -jaw * 38 * (Math.PI / 180), hx = 0.4, hz = -3.6, J = (x: number, y: number, z: number): V3 => P(hx + (x - hx) * Math.cos(open) - (z - hz) * Math.sin(open), y, hz + (x - hx) * Math.sin(open) + (z - hz) * Math.cos(open));
  b.quad('throat', m.black, P(5.6, 2.9, -6.3), P(5.6, -2.9, -6.3), J(5.4, -2.7, -8.2), J(5.4, 2.7, -8.2));
  for (const s of [1, -1]) b.loft(`hinge${s}`, bone, [[0.1, 5.1, -2.6, 1.2], [0.4, 4.8, -5.4, 1.2], [1.6, 4.2, -8.0, 1.1], [5.2, 2.8, -8.9, 1.0]].map(([x, y, z, r], i) => { const o = i ? J(x, s * y, z) : P(x, s * y, z); return Array.from({ length: 6 }, (_, k) => { const t = (k / 6) * Math.PI * 2; return at(o, i > 2 ? u : g, r * K * Math.cos(t), l, 0.7 * r * K * Math.sin(t)); }); }), { cap: [true, true] });
  b.loft('chin', bone, [[2.9, 5.2], [1.2, 6.7], [-1.2, 6.7], [-2.9, 5.2]].map(([y, x]) => Array.from({ length: 6 }, (_, k) => { const t = (k / 6) * Math.PI * 2, o = J(x, y, -8.9); return at(o, g, 0.9 * K * Math.cos(t), u, 1.05 * K * Math.sin(t)); })), { cap: [true, true] });
  for (let i = 0; i < 5; i++) b.block(`low${i}`, bone, J(6.2 - Math.abs(i - 2) * 0.45, (i - 2) * 1.12, -7.9), mul(g, 0.45 * K), mul(l, 0.42 * K), mul(u, 0.6 * K), 0.1);
}, true, BIG).px; }, skullClean = (f: V3, jaw: number, heat: number): Px => unlined(skullPx(f, jaw, heat));
/** NO DARK LINE ROUND IT: where the bone ends it is bone, its own deep tone, and the one dot of light lies on it (the nearly black dots that touch what is not bone). */
const unlined = (p: Px): Px => {
  const { w, h, d } = p, v = new Uint32Array(d.buffer, d.byteOffset, w * h), was = v.slice(), L = (c: number): number => 0.3 * (c & 255) + 0.59 * ((c >> 8) & 255) + 0.11 * ((c >> 16) & 255), rim = (c: number): boolean => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; return r > 120 && g < 0.55 * r && b > g; };
  const out = (k: number): boolean => !(was[k] >>> 24) || rim(was[k]);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const k = y * w + x; if (out(k) || L(was[k]) >= 44) continue; if (![1, -1, w, -w].some((q) => out(k + q))) continue;
    // (as deep as the bone beside it is lit: two tones of its own ramp)
    let best = 0; for (const q of [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w, 2, -2, 2 * w, -2 * w]) if (!out(k + q)) best = Math.max(best, L(was[k + q])); v[k] = best > 150 ? 0xff5f718f : 0xff52486a; }
  return p;
};
const overlay = (a: Px, b: Px): Px => { for (let k = 0; k < a.w * a.h; k++) if (b.d[k * 4 + 3]) a.d.set(b.d.subarray(k * 4, k * 4 + 4), k * 4); return a; };
const blank = (w: number, h: number): Px => ({ w, h, d: new Uint8ClampedArray(w * h * 4) }) as unknown as Px;
for (let a = 0; a < 16; a++) {
  const g = (a / 16) * Math.PI * 2, f: V3 = [Math.cos(g), Math.sin(g), 0];
  films[`hangs${a}`] = [0, 1, 2, 3].map((k) => { const p = blank(SKC.w, SKC.h), fl = new Flames(SKC.w, SKC.h); fireOn(fl, SKC.ax, SKC.ay + 6, 76, 54, 8, (k / 4) * Math.PI * 2, 1.02, 0, 0, 3); fl.lay(p); return { px: overlay(p, skullClean([f[0], f[1], -0.12], [0.15, 0.3, 0.5, 0.3][k], 1.6)), ax: SKC.ax, ay: SKC.ay }; });
  const [bx, by] = seenAt(mul(f, -1)), L = Math.hypot(bx, by), d: [number, number] = [bx / L, by / L], n: [number, number] = [-d[1], d[0]];
  films[`flies${a}`] = [0, 1, 2, 3, 4, 5].map((k) => {
    const p = blank(SKC.w, SKC.h), fl = new Flames(SKC.w, SKC.h), ph = (k / 6) * Math.PI * 2;
    // (five tongues off the back of it, none of a length, each swaying by itself; and three rags that have torn off and are left behind)
    for (let j = 0; j < 5; j++) { const o = (j - 2) * 9.5, len = [54, 74, 92, 70, 50][j] * (0.84 + 0.2 * Math.sin(ph + j * 2.3)), pts: [number, number][] = []; for (let i = 0; i <= 6; i++) { const u = i / 6, w = o * (1 - 0.45 * u) + Math.sin(u * 4.4 - ph + j * 1.7) * 6.5 * u; pts.push([SKC.ax + d[0] * (4 + len * u) + n[0] * w, SKC.ay + d[1] * (4 + len * u) + n[1] * w - 12 * u * u]); } fl.tongue(pts, 24 - Math.abs(j - 2) * 3, 1.04, 40 + j + ((k * 7) % 6) * 13, 0.16); }
    for (let j = 0; j < 3; j++) { const u0 = ((k / 6 + j * 0.37) % 1), far = 70 + 40 * u0, o = [-11, 9, 1][j] * (1 + u0 * 0.6), l2 = 19 * (1 - 0.55 * u0), pts: [number, number][] = [0, 1, 2, 3].map((i) => [SKC.ax + d[0] * (far + (l2 * i) / 3) + n[0] * (o + i), SKC.ay + d[1] * (far + (l2 * i) / 3) + n[1] * (o + i) - 10 * u0]); if (u0 < 0.86) fl.tongue(pts, 10 * (1 - 0.65 * u0), 0.94 - 0.3 * u0, 90 + j * 5 + k, 0.3); }
    fl.lay(p);
    return { px: overlay(p, skullClean([f[0], f[1], -0.22], [0.95, 1.3, 0.8, 0.1, 0.05, 0.5][k], 1.8)), ax: SKC.ax, ay: SKC.ay };
  });
}
films.bursts = [0, 1, 2, 3, 4, 5].map((k) => {
  const p = blank(SKC.w, SKC.h), fl = new Flames(SKC.w, SKC.h), u = (k + 1) / 6, R = 58 * (1 - (1 - u) ** 2.2);
  for (let j = 0; j < 13; j++) { const g = (j / 13) * Math.PI * 2 + 0.7 * hash(j, 2, 2), r = R * (0.6 + 0.6 * hash(j, 5, 1)), r0 = r * (0.1 + 0.75 * u), up = (26 + 22 * hash(j, 1, 3)) * Math.sin(Math.min(1, u * 1.1) * Math.PI) * (0.4 + 0.6 * Math.abs(Math.cos(g * 1.5))), pts: [number, number][] = []; for (let i = 0; i <= 5; i++) { const q = i / 5, x = r0 + (r - r0) * q; pts.push([SKC.ax + Math.cos(g) * x, SKC.ay + Math.sin(g) * x * 0.5 - up * q ** 1.4]); } if (u < 0.99 && hash(j, 9, 9) > u * 0.75 - 0.25) fl.tongue(pts, (15 - 10 * u) * (0.7 + 0.6 * hash(j, 3, 3)), 1.08 - 0.5 * u, 200 + j + k * 17, 0.2); }
  fl.lay(p);
  const bits = paintProp(SKC, EIGHT_VIEW.front, (b, m) => { for (let j = 0; j < 7; j++) { const g = j * 0.9 + 0.4, r = 34 * u * (0.6 + 0.7 * hash(j, 6, 6)), z = 26 * Math.sin(Math.min(1, u * 1.05) * Math.PI) * (0.5 + hash(j, 7, 7)), c: V3 = [Math.cos(g) * r, Math.sin(g) * r, 3 + z], w = norm([Math.cos(g + u * 5 + j), Math.sin(g + u * 4), 0.6 * Math.cos(u * 6 + j)]); boneOf(b, `bit${j}`, m.bone, at(c, w, -3.4 - 2 * hash(j, 1, 1)), at(c, w, 3.4 + 2 * hash(j, 2, 1)), 2.6, 0.5); } }, true, BIG).px; unlined(bits);
  return { px: k > 4 ? bits : overlay(p, bits), ax: SKC.ax, ay: SKC.ay };
});
// --- THE RIBS THAT BREAK OUT OF THE PAVING, LEAN OVER AND CLAP SHUT, like a trap: eight ways one may close (`jaw0` along +x, then an eighth on each time, to the left); the place of each is its foot. No
//     higher than a hero and a third at any moment, and slim: whoever is between them is seen over them and between them. `jawsh`: its shade, a picture of its own that lies on the floor. 0, 1 coming up; 2 up;
//     3, 4 leant back; 5 closing; 6 shut; 7 it stands; 8, 9, 10 it crumbles from its tip down
const RIB_: readonly (readonly [number, number])[] = [[0, -5], [-5, 12.5], [-5.5, 28.5], [3, 42.5], [19, 51], [37, 51]], JAW: readonly (readonly [number, number])[] = [[0.3, 0], [0.64, -4], [1, -12], [1, -16], [1, -18], [1, -5], [1, 8], [1, 5], [0.76, 5], [0.5, 5], [0.24, 5]];
const JC = { w: 420, h: 420, ax: 210, ay: 270 };
const ribAt = (b: Solid7, m: PropStuffs, dir: number, k: number): void => {
  const [much, lean] = JAW[k], g = (dir / 8) * Math.PI * 2, n: V3 = [Math.cos(g), Math.sin(g), 0], ref: V3 = [-n[1], n[0], 0], th = (lean * Math.PI) / 180, P = (x: number, z: number): V3 => { const X = x * Math.cos(th) + z * Math.sin(th), Z = z * Math.cos(th) - x * Math.sin(th); return [n[0] * X, n[1] * X, Z]; };
  const curve = (u: number): [number, number] => { const q = u * (RIB_.length - 1), i = Math.min(RIB_.length - 2, Math.floor(q)), v = q - i, a = RIB_[Math.max(0, i - 1)], c = RIB_[i], d = RIB_[i + 1], e = RIB_[Math.min(RIB_.length - 1, i + 2)]; return [0, 1].map((j) => 0.5 * (2 * c[j] + (d[j] - a[j]) * v + (2 * a[j] - 5 * c[j] + 4 * d[j] - e[j]) * v * v + (3 * c[j] - a[j] - 3 * d[j] + e[j]) * v ** 3)) as [number, number]; };
  const part = (u0: number, u1: number, N = 9): V3[] => { const s = curve(u0); return Array.from({ length: N }, (_, i) => { const [x, z] = curve(u0 + ((u1 - u0) * i) / (N - 1)); return P(x - (k < 2 ? s[0] : 0), z - (k < 2 ? s[1] + 5 : 0)); }); };
  if (k < 2) greatRib(b, 'r', m.bone, part(1 - much, 1), 4.7 * (0.5 + 0.5 * much), ref, 16, 0.12);
  else if (k < 8) greatRib(b, 'r', m.bone, part(0, 1), 4.7, ref, 20, 0.1);
  else {
    // (what is left of it stands, splintered; what has come off it is on its way down, in pieces)
    const [x, z] = curve(much), c = P(x, z), down = (k - 8) / 2; greatRib(b, 'r', m.bone, part(0, much), 4.7, ref, 12, 0.72);
    for (let j = 0; j < 3; j++) boneOf(b, `s${j}`, m.bone, at(c, [0, 0, 1], -2), at(c, [0, 0, 1], 5 + 5 * hash(j, dir, 2), n, 5 * (hash(j, 1, dir) - 0.4), ref, 5 * (hash(j, 2, dir) - 0.5)), 2.1, 0.25);
    for (let j = 0; j < 4 + 2 * (k - 8); j++) { const u = Math.min(1, much + 0.12 + 0.13 * j), [px, pz] = curve(u), q = P(px, pz), fall = (0.35 + 0.65 * down) * (0.5 + 0.5 * hash(j, k, 4)), o: V3 = [q[0] + 9 * (hash(j, 3, dir) - 0.5), q[1] + 9 * (hash(j, 4, dir) - 0.5), Math.max(2.2, pz * (1 - fall) - 4 * down)], w = norm([hash(j, k, 7) - 0.5, hash(j, k, 8) - 0.5, (hash(j, k, 9) - 0.5) * (1 - down)]); boneOf(b, `p${j}`, m.bone, at(o, w, -4.2), at(o, w, 4.2), 3.1 * (1 - 0.5 * u), 0.7); }
  }
};
for (let dir = 0; dir < 8; dir++) {
  films[`jaw${dir}`] = JAW.map((_, k) => ({ px: unlined(paintProp(JC, EIGHT_VIEW.front, (b, m) => { ribAt(b, m, dir, k); }, true, BIG).px), ax: JC.ax, ay: JC.ay }));
  films[`jawsh${dir}`] = JAW.map((_, k) => { let b0: Solid7 | null = null; paintProp(JC, EIGHT_VIEW.front, (b, m) => { b0 = b; ribAt(b, m, dir, k); }, false, BIG); const sh = shade(b0!, stage(EIGHT_VIEW.front, JC.ax, JC.ay, JC).at as never, JC, BIG), p = blank(JC.w, JC.h); for (let q = 0; q < JC.w * JC.h; q++) if (sh[q * 4 + 3]) p.d.set([18, 10, 40, 120], q * 4); return { px: p, ax: JC.ax, ay: JC.ay }; });
}

if (process.argv[3] === 'staff') {
  const cell = (L: Pic[], cols: number, W: number, H: number, ax: number, ay: number): { w: number; h: number; d: Buffer } => { const rows = Math.ceil(L.length / cols), d = Buffer.alloc(W * cols * H * rows * 4); for (let i = 0; i < W * cols * H * rows; i++) d.set([74, 62, 118, 255], i * 4); L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - ax + x, Y = p.ay - ay + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) { const a = p.px.d[s + 3] / 255, e = ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4; for (let c = 0; c < 3; c++) d[e + c] = d[e + c] * (1 - a) + p.px.d[s + c] * a; } } }); return { w: W * cols, h: H * rows, d }; };
  const A = cell([...[0, 2, 4, 6, 8, 10, 12, 14].map((a) => films[`flies${a}`][1]), ...[0, 2, 4, 6, 8, 10, 12, 14].map((a) => films[`flies${a}`][3]), ...films.flies6, ...[2, 6].map((a) => films[`hangs${a}`][1]), ...films.bursts, films.burn0[2], films.burn1[2], ...[0, 1, 2].map((v) => films[`patch0${v}`][1]), ...[0, 1, 2].map((v) => films[`patch1${v}`][1]), films.patch20[1], films.wick0[1]], 8, 210, 170, 105, 90); writeFileSync(`${process.argv[2]}_a.png`, encodePng(A.w, A.h, A.d));
  const B = cell([...films.jaw0, ...films.jaw2, ...[1, 3, 4, 5, 6, 7].flatMap((d) => [films[`jaw${d}`][3], films[`jaw${d}`][6]])], 11, 170, 190, 85, 150); writeFileSync(`${process.argv[2]}_b.png`, encodePng(B.w, B.h, B.d)); process.exit(0);
}

if (process.argv[3] === 'three') {
  const L: Pic[] = [...films.offarm, ...films.robeheap, ...films.handends, ...films.flame0.slice(0, 2), ...films.flame1.slice(0, 3), ...films.flame2.slice(0, 2), ...films.flamebig.slice(0, 3)], cols = 6, W = 380, H = 230, rows = Math.ceil(L.length / cols), d = Buffer.alloc(W * cols * H * rows * 4);
  for (let i = 0; i < W * cols * H * rows; i++) d.set([70, 60, 118, 255], i * 4);
  L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - 215 + x, Y = p.ay - 130 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) d.set(p.px.d.subarray(s, s + 4), ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4); } });
  writeFileSync(process.argv[2], encodePng(W * cols, H * rows, d)); process.exit(0);
}

if (process.argv[3] === 'fallen') {
  // (a picture of them to look at: a line a way to lie, all eight turns of its last picture; then each one's fall)
  const W = 120, H = 84, L: (Pic | null)[] = []; for (let i = 0; i < 6; i++) for (let si = 0; si < 8; si++) L.push(films[`fallen${i}${si}`].at(-1)!); for (let i = 0; i < 6; i++) for (let k = 0; k < 8; k++) L.push(films[`fallen${i}1`][k] ?? null);
  const rows = L.length / 8, d = Buffer.alloc(W * 8 * H * rows * 4);
  for (let i = 0; i < W * 8 * H * rows; i++) d.set([70, 60, 118, 255], i * 4);
  L.forEach((p, i) => { if (p) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - W / 2 + x, Y = p.ay - H + 26 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) { const a = p.px.d[s + 3] / 255, e = ((Math.floor(i / 8) * H + y) * W * 8 + (i % 8) * W + x) * 4; for (let c = 0; c < 3; c++) d[e + c] = d[e + c] * (1 - a) + p.px.d[s + c] * a; } } });
  writeFileSync(process.argv[2], encodePng(W * 8, H * rows, d)); process.exit(0);
}
if (process.argv[2]) {
  // (a picture of them, to look at: from every side one step and the hand reared; and the rest)
  const L: Pic[] = [...SIDES.map((_, i) => films[`run${i}`][i % 8]), ...SIDES.map((_, i) => films[`claw${i}`][3]), ...films.crushed, ...[3, 6, 8, 11].map((k) => films.swell1[k]), films.lump[1], ...films.run0, ...[0, 4, 8, 12, 20].map((k) => films.spear[k]), films.planted[0], films.broken[0]];
  const W = 210, H = 210, cols = 8, rows = Math.ceil(L.length / cols), d = Buffer.alloc(W * cols * H * rows * 4);
  for (let i = 0; i < W * cols * H * rows; i++) d.set([70, 60, 118, 255], i * 4);
  L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - W / 2 + x, Y = p.ay - H + 50 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) d.set(p.px.d.subarray(s, s + 4), ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4); } });
  writeFileSync(process.argv[2], encodePng(W * cols, H * rows, d)); process.exit(0);
}
const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const order = all.map((_, i) => i).sort((a, b) => all[b].h - all[a].h), W = 2048, pics: number[][] = []; let x = 0, y = 0, row = 0;
for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
const H = y + row, sheet = new Uint8Array(W * H), D = 'godot/assets/fx/';
for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } }
writeFileSync(`${D}oneprops.png`, encodeGrey(W, H, sheet));
const ink = new Uint8Array(1024);
INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
writeFileSync(`${D}oneprops_ink.png`, encodePng(256, 1, Buffer.from(ink))); writeFileSync(`${D}oneprops.json`, JSON.stringify({ films: out, pics }));
console.log(`${all.length} pictures, ${cols.length} colours, ${W} by ${H}: ${((W * H) / 1e6).toFixed(2)} MB held`);
