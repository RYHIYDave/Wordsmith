// WHAT HIS FIGHT WITH ONE GREAT ARM HAS ABOUT IT, IN THE ONE SKIN (godot/scripts/flesh_onearm_fx.gd, off): the hand that walks, the very hand that was on his arm; it struck down; the hand that
// reaches out of a body as it swells; the rib as large as it is in his fist: flying, standing, broken.
//   npx tsx tools/flesh_onearm_props.ts [sheet [fallen]]     -> godot/assets/fx/oneprops.png (one byte a dot), oneprops_ink.png, oneprops.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its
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
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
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
