// THE HERDERS OF THE WALKING HERD: grown people of this world and of no other, no skin to be seen: wound in strips of shed hide, plates of louse
// shell on shoulder and shin, a great ragged hat of dried leaves, goggles of horn; a long goad with a hook, a rope on everything. They stand
// slanted into the walk, as sailors do. (herd_folk_kit.ts says how all of them are made.) Measures: picture dots; he is as tall as a hero.
import { Solid7, along, ramp7, ring } from './anew_solid';
import type { Lay } from './anew_solid';
import { add, cross, dot, len, lerp3, mul, norm, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { limb } from './herd_folk_small';
import { chance, posed, shot } from './herd_folk_kit';
import type { Folk, Key } from './herd_folk_kit';

const D = Math.PI / 180;
const HIDE = ramp7('#17122e', '#2c2444', '#4a3f5e', '#75667a', '#a4938f', '#cfc0a4', '#f4e8c4');
const DEEP = ramp7('#160f2a', '#2c1b3a', '#4c2f48', '#724a50', '#9c6e5c', '#c89c74', '#eed0a0');
const LEAF = ramp7('#1c1031', '#3a2a44', '#64525a', '#978470', '#c6b690', '#e8dcb4', '#fffbe2');
/** Plates of shell, cold and light toward the sun. */
const PLATE = ramp7('#1e1a42', '#3c3c6a', '#686f98', '#9aa8c0', '#cbd8e2', '#ecf5f6', '#ffffff');
/** THREE HATS, three straws: weathered silver, gold, and rose, cut by the evening's grass (the last two are only other lists of colours for the first's pictures). */
export const STRAW = [
  ['#1c1031', '#3a2a44', '#64525a', '#978470', '#c6b690', '#e8dcb4', '#fffbe2'],
  ['#1c1030', '#44203a', '#7a4034', '#b47632', '#e2ac48', '#f6d47a', '#fff2bc'],
  ['#1c1030', '#402440', '#74464e', '#aa7868', '#d8a88a', '#f2d0b0', '#fff0de'],
] as const;
const ROPE = ramp7('#22163a', '#46304a', '#76584e', '#a88656', '#d2b270', '#f0dca0', '#fff8d8');
const BONE = ramp7('#241a3e', '#4a3a58', '#7c6a74', '#b09e8c', '#d8caa6', '#f4ebc8', '#fffdf0');
const WOOD = ramp7('#160e28', '#30203a', '#563a40', '#845c46', '#b08656', '#d8b478', '#f6e0aa');
const LENS = ramp7('#5a0c44', '#c0206a', '#ff4f8a', '#ff7a80', '#ffb070', '#fff0a0', '#ffffe0');

/** Where he is: hips; how far his back leans forward, how his shoulders turn (to his left +) and tip; head; feet [x, y, z, heel up]; the goad: his right
 * hand's place, which way it points (turned from ahead to his left, up), how far along it his left hand is (or its own place, `free` 1); the horn
 * at his mouth (`horn` 1). `roll`: all of him over about the ground's line across him; `hat` [off by, up, turned]; `hold` 0: the goad has left his hand. */
export interface HerderPose { hip: V3; lean: number; twist: number; tip: number; nod: number; look: number; fl: readonly number[]; fr: readonly number[]; hand: V3; az: number; el: number; grip: number; free: number; left: V3; horn: number; roll: number; hat: readonly number[]; blow: number; goad: readonly number[]; hold: number; /** how far along it his right hand has slid, toward its hook */ slip: number }
export const REST: HerderPose = { hip: [-1, 0, 36], lean: 9, twist: 14, tip: 0, nod: 4, look: -10, fl: [9, 6.5, 0, 0], fr: [-9, -6.5, 0, 0], hand: [22, -17, 48], az: 4, el: 81, grip: 0, free: 1, left: [6, 14, 40], horn: 0, roll: 0, hat: [0, 0, 0], blow: 0, goad: [0, 0, 0, 0, 0], hold: 1, slip: 0 };
export const GOAD = { back: 44, on: 62 };
/** (how far his hands are from where they should hold: for the check) */
export const slack = { worst: 0, where: '' };
let now = '';

export function herder(q: HerderPose): Solid7 {
  const b = new Solid7();
  // (each stuff its own answer: strips of hide matt and banded, shell wet and hard, leaf with a rib, bone smooth)
  const band = (n: number, sl: number) => (u: number, v: number): number => { const w = (((u * n + v * sl) % 1) + 1) % 1; return w < 0.2 ? -2 : 0; };
  const wrap = b.stuff({ ramp: HIDE, paint: band(3, 0.8), lift: 0.19, gain: 1.1 }), dark = b.stuff({ ramp: DEEP, paint: band(2.6, 0.8), lift: 0.17 }), strip = b.stuff({ ramp: HIDE, edge: true, lift: 0.13 }), strip2 = b.stuff({ ramp: DEEP, edge: true, lift: 0.1 });
  const shell = b.stuff({ ramp: PLATE, gloss: 0.88, shine: 1, edge: true, lift: 0.12, gain: 1.15 }), leaf = b.stuff({ ramp: LEAF, edge: true, lift: 0.05, gain: 1.1, paint: (_u, v) => (Math.abs(v - 0.5) < 0.08 ? -1 : 0) }), under = b.stuff({ ramp: LEAF, lift: -0.14 });
  const rope = b.stuff({ ramp: ROPE, bold: 1.8, lift: 0.04, paint: (u) => ((u * 26) % 1 < 0.4 ? -1 : 0) }), bone = b.stuff({ ramp: BONE, bold: 1.8, gloss: 0.94, shine: 1, lift: 0.05 }), wood = b.stuff({ ramp: WOOD, bold: 1.7, lift: 0.05 });
  const lens = b.stuff({ ramp: LENS, lift: 0.34 }), hollow = b.stuff({ ramp: DEEP, lift: -0.3 });
  const cw = Math.cos(q.roll * D), sw = Math.sin(q.roll * D);
  const W = (p: V3): V3 => [p[0] * cw + p[2] * sw, p[1], -p[0] * sw + p[2] * cw];
  const loft = (n: string, m: number, rs: readonly (readonly V3[])[], o: Lay = {}): void => b.loft(n, m, rs.map((r) => r.map(W)), o);
  const line = (n: string, m: number, ps: readonly V3[], r: readonly number[], k = 4, ref: V3 = [0, 0, 1]): void => limb(b, n, m, ps.map(W), r, k, ref);

  // THE TRUNK: its up (leaning, tipped), its front (turned)
  const up = norm([Math.sin(q.lean * D), Math.sin(q.tip * D), Math.cos(q.lean * D)]);
  const f0 = norm(sub([1, 0, 0], mul(up, up[0]))), l0 = cross(up, f0), ct = Math.cos(q.twist * D), st = Math.sin(q.twist * D);
  const F = add(mul(f0, ct), mul(l0, st)), L = add(mul(l0, ct), mul(f0, -st)), hf = add(mul([1, 0, 0], Math.cos(q.twist * 0.3 * D)), mul([0, 1, 0], Math.sin(q.twist * 0.3 * D))), hl: V3 = cross([0, 0, 1], hf);
  const on = (o: V3, f: number, l: number, u: number): V3 => add(add(add(o, mul(F, f)), mul(L, l)), mul(up, u));
  const waist = add(q.hip, mul(up, 7)), chest = add(q.hip, mul(up, 19)), neck = add(q.hip, mul(up, 31.5));
  const n8 = (c: V3, x: V3, y: V3): V3[] => ring(c, x, y, 8, undefined, 22.5);
  loft('hips', dark, [n8(add(q.hip, [0, 0, -4.5]), mul(hf, 5.4), mul(hl, 7)), n8(add(q.hip, [0, 0, 1]), mul(hf, 6.8), mul(hl, 8.8)), n8(waist, mul(F, 5.6), mul(L, 7.2))], { cap: [true, false] });
  loft('chest', wrap, [n8(waist, mul(F, 5.6), mul(L, 7.4)), n8(add(q.hip, mul(up, 13)), mul(F, 6.8), mul(L, 8.8)), n8(add(chest, mul(F, 0.6)), mul(F, 8.4), mul(L, 11.2)), n8(add(q.hip, mul(up, 26.5)), mul(F, 7.2), mul(L, 11.4)), n8(add(q.hip, mul(up, 30)), mul(F, 4.4), mul(L, 6))], { cap: [false, true] });
  // THE ROPE that is on everything: twice over his shoulder and across, a coil at his hip, the bone hook in it
  for (const k of [0, 1]) { const N = 14; const loop = Array.from({ length: N + 1 }, (_, i): V3 => { const a = (i / N) * 6.283, y = Math.cos(a), x = Math.sin(a); return on(q.hip, x * (9.0 + k * 0.5) + 0.5, -y * 10.6 * (y > 0 ? 0.9 : 0.86), 17 - k * 3.2 + y * -11.5); }); line(`sash${k}`, rope, loop, loop.map(() => 1.35), 5, F); }
  const coil = add(add(q.hip, mul(hl, 6.5)), [-11 - 4 * q.blow, 0, -7]);
  for (const k of [0, 1, 2]) { const c = Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * 6.283; return add(coil, add(mul(hf, Math.cos(a) * (6.2 - k * 1.3)), [0, 0, Math.sin(a) * (7 - k * 1.5)])).map((v, j) => v + (j === 1 ? k * 0.8 : 0)) as unknown as V3; }); line(`coil${k}`, rope, c, c.map(() => 1.2), 4, hl); }

  // THE LEGS: wound to the foot, a plate on the shin, the foot broad
  const leg = (e: number, t: readonly number[]): void => {
    const hip = add(q.hip, add(mul(hl, e * 5.2), [0, 0, -2])), ank: V3 = [t[0] - 1, t[1], t[2] + 4 + Math.abs(t[3]) * 0.09], r = reach(hip, ank, 18.6, 18.2, norm([1, e * 0.22, 0.05])), kn = r.mid, an = r.end, fw = norm([1, e * 0.16, 0]);
    loft(`thigh${e}`, dark, along([{ p: hip, x: 5.6, y: 5.2 }, { p: lerp3(hip, kn, 0.55), x: 5.2, y: 4.8 }, { p: kn, x: 3.9, y: 3.8 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    loft(`shin${e}`, wrap, along([{ p: kn, x: 4.0, y: 3.8 }, { p: lerp3(kn, an, 0.4), x: 4.4, y: 4.0, o: -0.5 }, { p: an, x: 2.8, y: 2.8 }], [1, 0, 0], 6, 30), { cap: [true, true] });
    const c = Math.cos(t[3] * D), s = Math.sin(t[3] * D), ft = (x: number, y: number, z: number): V3 => add(an, add(add(mul(fw, x * c + z * s), mul(cross([0, 0, 1], fw), y)), [0, 0, z * c - x * s]));
    loft(`foot${e}`, strip2, [[ft(-4, -2.4, -4), ft(-4, 2.4, -4), ft(-3, 1.8, 2), ft(-3, -1.8, 2)], [ft(3, -3.2, -4), ft(3, 3.2, -4), ft(2.4, 2.2, 1.2), ft(2.4, -2.2, 1.2)], [ft(9, -2.8, -4), ft(9, 2.8, -4), ft(8.4, 2, -1.6), ft(8.4, -2, -1.6)]], { cap: [true, true] });
    // (two slates of louse shell on the shin, one over the other)
    const ax = norm(sub(an, kn)), out = norm(sub([1, e * 0.25, 0], mul(ax, dot([1, e * 0.25, 0], ax)))), sd = cross(ax, out);
    for (const k of [1, 0]) { const row = (u: number, w: number, o: number): V3[] => [-1, -0.5, 0.5, 1].map((v) => add(add(add(kn, mul(ax, u)), mul(out, o - 2.6 * v * v)), mul(sd, v * w))); loft(`greave${e}${k}`, shell, [row(k * 6 - 3.4, 3.2, 5.0 - k * 0.5), row(k * 6 + 1.5, 4.8, 6.0 - k * 0.6), row(k * 6 + 6.4, 3.4, 6.0 - k * 0.8)], { open: true }); }
  };
  leg(1, q.fl); leg(-1, q.fr);
  // THE SKIRT: long torn strips of shed hide, no two of a length, blown back by the walk
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + 0.28, c = Math.cos(a), s = Math.sin(a), r0 = add(add(q.hip, [0, 0, 1.5]), add(mul(hf, c * 7.4), mul(hl, s * 9.4))), o = norm(add(mul(hf, c), mul(hl, s))), t = norm(cross([0, 0, 1], o)), long = 15 + 9 * chance(i, 3), w = 3.6 + 1.4 * chance(i, 5);
    const at = (u: number, v: number): V3 => add(add(add(r0, mul(o, 1 + u * (c > 0 ? 3.6 : 2.4))), [-(2.5 + q.blow * 9) * u * u - (c > 0.3 ? 0 : 1.5 * u), q.blow * 2 * Math.sin(i * 2 + q.blow * 6) * u, -long * u]), mul(t, v * w * (u > 0.9 ? 0.45 : 1 - 0.15 * u) + (u > 0.9 ? 1.2 * (chance(i, 7) - 0.5) : 0)));
    loft(`strip${i}`, i % 3 === 1 ? strip2 : strip, [0, 0.45, 0.82, 1].map((u) => [at(u, -1), at(u, 1)]), { open: true, dk: (k) => (k === 0 ? -0.05 : 0) });
  }
  loft('belt', dark, [n8(add(q.hip, [0, 0, 0.6]), mul(hf, 7.8), mul(hl, 9.9)), n8(add(q.hip, [0, 0, 4.6]), mul(hf, 7.2), mul(hl, 9.2))], {});

  // THE HEAD: wound round and round, a neck of its own; goggles of horn, short tubes with the light in them
  const hy = (q.look + q.twist * 0.35) * D, hp = (q.nod + q.lean * 0.25) * D, hF: V3 = [Math.cos(hy) * Math.cos(hp), Math.sin(hy) * Math.cos(hp), -Math.sin(hp)], hL: V3 = norm(cross([0, 0, 1], hF)), hU = cross(hF, hL), hd = add(add(neck, mul(up, 6.6)), mul(hF, 2.4));
  const h = (f: number, l: number, u: number): V3 => add(add(add(hd, mul(hF, f)), mul(hL, l)), mul(hU, u));
  line('neck', dark, [add(neck, mul(up, -3)), h(-1.4, 0, -3)], [4.0, 3.5], 7, F);
  loft('head', wrap, [[-7.0, 2.8, 2.6, 1.6], [-4.0, 4.8, 4.2, 0.9], [0, 6.3, 5.3, 0], [4, 5.9, 5.1, -0.2], [7, 3.6, 3.4, -0.4]].map(([u, x, y, o]) => ring(h(o, 0, u), mul(hF, x), mul(hL, y), 8, undefined, 22.5).map((p) => p)), { cap: [true, true] });
  // (a wound cloth over his mouth and round his throat, its end hanging)
  loft('scarf', strip2, [n8(h(0.2, 0, -7.2), mul(hF, 6.2), mul(hL, 6.4)), n8(h(0.8, 0, -3.6), mul(hF, 7.2), mul(hL, 6.1)), n8(h(0.8, 0, -1.0), mul(hF, 6.4), mul(hL, 5.6))], {});
  loft('strap', hollow, [n8(h(0.2, 0, 0.0), mul(hF, 6.8), mul(hL, 5.9)), n8(h(0.2, 0, 3.2), mul(hF, 6.8), mul(hL, 5.9))], {});
  for (const e of [-1, 1]) {
    const c0 = h(4.4, e * 2.9, 1.7), c1 = h(9.8, e * 3.3, 1.5);
    loft(`horn${e}`, bone, [ring(c0, mul(hL, 2.9), mul(hU, 2.9), 7), ring(c1, mul(hL, 2.6), mul(hU, 2.6), 7)], {});
    b.ball(`lens${e}`, lens, W(h(9.4, e * 3.3, 1.5)), mul(hF, 0.9), mul(hL, 2.0), mul(hU, 2.0), 3, 7);
    b.glows.push({ a: W(h(10, e * 3.2, 1.5)), b: W(h(10.4, e * 3.2, 1.4)), r: 4, k: 0.0 });
  }
  // THE HAT: dried leaves as broad as a hand's spread laid one over another round a flat crown, tips hanging, one torn, tied under a cord
  {
    const [off, hz, tu] = q.hat, lift = add(mul(hF, -off), [0, 0, hz]), ca = Math.cos((tu + 13) * D), sa = Math.sin((tu + 13) * D), HF = add(mul(hF, ca), mul(hU, sa)), HU = add(mul(hU, ca), mul(hF, -sa)), o = add(h(-3.0, 0, 7.4), lift);
    const at = (a: number, r: number, u: number, s = 0): V3 => add(add(add(o, mul(HF, Math.cos(a) * r - Math.sin(a) * s)), mul(hL, Math.sin(a) * r + Math.cos(a) * s)), mul(HU, u));
    for (const lay of [0, 1]) for (let i = 0; i < 8; i++) {
      const a = ((i + (lay ? 0.5 : 0)) / 8) * 6.283 + 0.18 * (chance(i, lay) - 0.5), front = Math.min(1, Math.max(0, Math.cos(a) * 1.15 + 0.45)), R = ((lay ? 17 : 22) + 6 * chance(i, lay + 3)) * (1 - 0.4 * front), z = lay ? 1.6 : 0, w = ((lay ? 6 : 8) + 1.4 * chance(i, 9)) * (1 - 0.2 * front), drop = (3 + 6 * chance(i, lay + 6)) * (1 - 0.85 * front), k = (Math.sin(i * 1.7 + q.blow * 9) * 0.5 + 0.5) * q.blow * 3;
      const row = (u: number, ww: number, zz: number): V3[] => [-1, 0, 1].map((v) => at(a, R * u, z + zz + (v === 0 ? 0.7 : 0), v * ww));
      loft(`leaf${lay}${i}`, leaf, [row(0.12, 1.8, 3.0), row(0.5, w, 1.8), row(0.8, w * 0.8, -0.8 + k * 0.4), row(1, 0.7, -drop + k)], { open: true, back: under, dk: (_a, j) => (j ? -0.05 : 0.05) + (i % 2 ? 0.07 : -0.07) });
    }
    loft('crown', leaf, [ring(at(0, 0, 1.6), mul(HF, 8.2), mul(hL, 7.8), 8), ring(at(0, 0, 5.6), mul(HF, 6.8), mul(hL, 6.4), 8), ring(at(0, 0, 6.6), mul(HF, 3.4), mul(hL, 3.4), 8)], { cap: [false, true] });
    loft('cord', rope, [ring(at(0, 0, 2.2), mul(HF, 8.7), mul(hL, 8.3), 10), ring(at(0, 0, 3.8), mul(HF, 8.2), mul(hL, 7.8), 10)], {});
  }

  // THE GOAD: his right hand holds it, his left further along it, or free; its hook of bone, a wedge of shell at its foot
  const gd: V3 = [Math.cos(q.el * D) * Math.cos(q.az * D), Math.cos(q.el * D) * Math.sin(q.az * D), Math.sin(q.el * D)];
  const lies: V3 = q.hold > 0.5 ? q.hand : [q.goad[0], q.goad[1], q.goad[2]], ld: V3 = q.hold > 0.5 ? gd : [Math.cos(q.goad[4] * D) * Math.cos(q.goad[3] * D), Math.cos(q.goad[4] * D) * Math.sin(q.goad[3] * D), Math.sin(q.goad[4] * D)];
  const G = (u: number): V3 => add(lies, mul(ld, u - q.slip)), gs = norm(cross(ld, [0.1, 1, 0.05])), hk = q.az > 60 || q.az < -60 ? mul(gs, -1) : gs;
  const shaft = (p: V3): V3 => (q.hold > 0.5 ? W(p) : p);
  limb(b, 'goad', wood, [G(-GOAD.back), G(-10), G(30), G(GOAD.on)].map(shaft), [1.5, 1.7, 1.6, 1.3], 5, [0.2, 1, 0.1]);
  for (const u of [8, 44, 52]) limb(b, `tie${u}`, rope, [G(u), G(u + 4)].map(shaft), [2.4, 2.4], 6, [0.2, 1, 0.1]);
  // (the hook: a rib, bent back on itself, its point toward him)
  limb(b, 'hook', bone, [G(GOAD.on - 6), add(G(GOAD.on + 3), mul(hk, 0.6)), add(G(GOAD.on + 9), mul(hk, 5)), add(G(GOAD.on + 8), mul(hk, 11.5)), add(G(GOAD.on + 1), mul(hk, 14.5)), add(G(GOAD.on - 6), mul(hk, 12.5))].map(shaft), [2.4, 2.5, 2.4, 2.1, 1.5, 0.4], 6, [0.2, 1, 0.1]);
  limb(b, 'spike', bone, [G(GOAD.on), G(GOAD.on + 13)].map(shaft), [1.8, 0.3], 5, [0.2, 1, 0.1]);
  limb(b, 'butt', bone, [G(-GOAD.back + 1), G(-GOAD.back - 5)].map(shaft), [2.3, 0.6], 5, [0.2, 1, 0.1]);

  // THE ARMS: wound; on each shoulder three slates of shell; mittens of strips closed round what they hold
  const arm = (e: number, to: V3, holds: V3 | null): void => {
    const sh = on(q.hip, 0.2, e * 11.6, 26), pole = norm(add(add(mul(L, e * 0.9), mul(up, -0.9)), mul(F, -0.35))), r = reach(sh, to, 14.6, 14.2, pole), el = r.mid, hn = r.end;
    if (len(sub(hn, to)) > slack.worst) { slack.worst = len(sub(hn, to)); slack.where = `${now} ${e}`; }
    loft(`up${e}`, dark, along([{ p: sh, x: 4.7, y: 4.5 }, { p: lerp3(sh, el, 0.5), x: 4.3, y: 4.0 }, { p: el, x: 3.4, y: 3.2 }], F, 6, 30), { cap: [true, true] });
    loft(`fore${e}`, wrap, along([{ p: el, x: 3.5, y: 3.3 }, { p: lerp3(el, hn, 0.35), x: 4.0, y: 3.7 }, { p: lerp3(el, hn, 0.95), x: 2.6, y: 2.4 }], F, 6, 30), { cap: [true, true] });
    const a = norm(sub(hn, el)), g = holds ?? norm(cross(a, L)), s = norm(cross(g, a));
    b.block(`hand${e}`, strip2, W(add(hn, mul(a, 0.6))), sub(W(mul(g, 3.0)), W([0, 0, 0])), sub(W(mul(a, 3.0)), W([0, 0, 0])), sub(W(mul(s, 2.8)), W([0, 0, 0])));
    const ax = norm(sub(el, sh)), out = norm(add(mul(L, e), mul(up, 0.75))), o = norm(sub(out, mul(ax, dot(out, ax)))), sd = cross(ax, o);
    for (const k of [2, 1, 0]) { const row = (u: number, w: number, z: number): V3[] => [-1, -0.45, 0.45, 1].map((v) => add(add(add(sh, mul(ax, u)), mul(o, z - 3.8 * v * v)), mul(sd, v * w))); loft(`pad${e}${k}`, shell, [row(k * 4.2 - 5.4, 5.2, 4.4 - k * 0.3), row(k * 4.2 - 1, 7.4 - k * 0.5, 6.6 - k * 0.5), row(k * 4.2 + 3.4, 6.0 - k * 0.6, 7.0 - k * 0.6)], { open: true, dk: () => (k === 1 ? -0.03 : 0.02) }); }
  };
  arm(-1, q.hold > 0.5 ? q.hand : [q.hip[0] + 4, -20, q.hip[2] + 8], q.hold > 0.5 ? gd : null);
  const lh: V3 = q.free > 0.5 ? q.left : add(q.hand, mul(gd, q.grip));
  arm(1, lh, q.free > 0.5 ? null : gd);
  // THE HORN of a great shell: its small end at his mouth, its bell high before him
  if (q.horn > 0.5) {
    const m = h(8.6, 0.4, -4), dir = norm(add(mul(hF, 1), mul(hU, -0.42))), k = (u: number, r: number, z: number): { p: V3; x: number; y: number } => ({ p: add(add(m, mul(dir, u)), mul(hU, z)), x: r, y: r });
    loft('conch', shell, along([k(0, 1.3, 0), k(6, 2.4, -2.4), k(13, 4.0, -2.6), k(19, 5.6, 1), k(23.5, 7.4, 6.6), k(25.5, 9.6, 11.4)], hL, 8, 22, (i, a) => (i > 2 ? 1 + 0.12 * Math.cos(a * 4 * D) : 1)), { back: hollow, dk: (i) => (i % 2 ? -0.07 : 0.03) });
  }
  return b;
}

const P = (o: Partial<HerderPose>): HerderPose => ({ ...REST, ...o });
/** A step of the walk, `k` 0 to 1: feet that stand go back under him as fast as he goes. */
function walk(k: number): HerderPose {
  const foot = (p: number, y: number): number[] => { const v = ((p % 1) + 1) % 1; if (v < 0.58) return [13 - 26 * (v / 0.58), y, 0, v > 0.45 ? (v - 0.45) * 220 : 0]; const u = (v - 0.58) / 0.42; return [-13 + 26 * (u * u * (3 - 2 * u)), y, 7.5 * Math.sin(u * Math.PI), 30 * (1 - u) - 14 * Math.sin(u * Math.PI)]; };
  const s = Math.sin(k * 6.283), c = Math.cos(k * 6.283);
  return P({ hip: [1, 0, 34.6 + 1.3 * Math.cos(k * 12.566)], lean: 17, twist: 10 * c, tip: 2 * s, nod: -2, look: -6 * c, fl: foot(k + 0.02, 5.6), fr: foot(k + 0.52, -5.6), hand: [7 - 4 * c, -13, 41 + s], az: 6, el: 34 + 2 * s, free: 1, left: [3 + 10 * -c * -1 * 0.8, 13, 41], blow: 0.45 + 0.2 * s });
}
// THE GOAD'S BLOW (54 dots a tile): a boatman's gaff: swung up over his head and behind it, brought down at the full stretch of both arms and a long
// step, the hook over; then HE HAULS: all his weight goes back and down, hands to his hip.
export const STRIKE = { hit: 6, frames: 14 };
const GOADING: readonly Key<HerderPose>[] = [
  [0, P({ hand: [2, -14, 46], az: 0, el: 34, free: 0, grip: 17 })],
  [4, P({ hip: [-9, 0, 31], lean: -15, twist: -46, tip: 0, nod: 8, look: 34, fl: [15, 6, 0, -12], fr: [-15, -8, 0, 0], hand: [-3, -21, 52], az: -8, el: 104, free: 0, grip: 9, blow: 0.2 }), 'out'],
  [5, P({ hip: [5, 0, 31], lean: 24, twist: 6, nod: 0, look: 4, fl: [24, 6, 1, 0], fr: [-15, -8, 0, 20], hand: [18, -17, 58], az: 3, el: 38, free: 0, grip: 13, blow: 0.9 }), 'in'],
  [6, P({ hip: [14, 0, 26], lean: 44, twist: 34, nod: -26, look: -20, fl: [32, 6, 0, 0], fr: [-16, -8, 0, 44], hand: [35, -4, 41], az: -1, el: -13, free: 0, grip: 12, blow: 1 }), 'line'],
  [7, P({ hip: [14, 0, 25.5], lean: 45, twist: 35, nod: -26, look: -20, fl: [32, 6, 0, 0], fr: [-16, -8, 0, 46], hand: [35, -4, 38], az: -1, el: -15, free: 0, grip: 12, blow: 0.7 }), 'line'],
  [10, P({ hip: [-12, 0, 24], lean: -28, twist: -34, nod: 16, look: 26, fl: [17, 7, 0, -22], fr: [-20, -9, 0, 0], hand: [-13, -14, 35], az: 3, el: -2, free: 0, grip: 6, blow: 0.6 }), 'in'],
  [12, P({ hip: [-10, 0, 27], lean: -16, twist: -24, nod: 10, look: 18, fl: [15, 7, 0, -10], fr: [-17, -8, 0, 0], hand: [-10, -14, 40], az: 3, el: 10, free: 0, grip: 14, blow: 0.2 })],
  [13, P({ hip: [-4, 0, 33], lean: 2, twist: -4, fl: [11, 6.5, 0, 0], fr: [-11, -7, 0, 0], hand: [-2, -14, 45], az: 2, el: 26, free: 0, grip: 18 })],
];
// THE CALL: the hook driven into the hide and his weight hung on it, the shell to his mouth, his whole back in the breath
const KNEEL: Partial<HerderPose> = { hip: [-4, 0, 23], fl: [13, 7, 0, 0], fr: [-17, -7, 0, 52], hand: [8, -18, 37], az: -8, el: -76, slip: 34 };
const CALLING: readonly Key<HerderPose>[] = [
  [0, P({ hand: [8, -15, 52], az: 0, el: 60 })],
  [2, P({ hip: [1, 0, 34], lean: 6, hand: [13, -15, 60], az: -4, el: -72, left: [7, 12, 38], slip: 6 }), 'out'],
  [4, P({ ...KNEEL, lean: 24, twist: -10, nod: 14, left: [10, 10, 34] }), 'in'],
  [7, P({ ...KNEEL, hip: [-7, 0, 23.5], lean: -14, twist: 6, nod: -20, look: 0, left: [9, 6, 53], horn: 1, blow: 0.3, hat: [3, 1, 14] }), 'out'],
  [8, P({ ...KNEEL, hip: [-2, 0, 24], lean: 12, twist: 4, nod: -32, look: 0, left: [21, 3, 50], horn: 1, blow: 0.8, hat: [4, 1, 24] }), 'in'],
  [11, P({ ...KNEEL, hip: [-1, 0, 24], lean: 16, twist: 4, nod: -34, look: 0, left: [22, 3, 49], horn: 1, blow: 1, hat: [4, 1, 24] })],
];
const SEAT: HerderPose = P({ hip: [-8, 0, 8.5], lean: 10, twist: 0, nod: 6, look: 0, fl: [16, 9, 0, 0], fr: [11, -9, 0, 0], hand: [9, -13, 27], az: 176, el: -24, free: 1, left: [10, 10, 27] });
const CLIPS: Record<string, readonly Key<HerderPose>[]> = {
  idle: [[0, REST], [2, P({ hip: [-1.4, 0, 35.2], lean: 11, blow: 0.12, left: [6, 14, 39] })], [4, REST]],
  goad: GOADING, call: CALLING,
  reel: [[0, P({ hip: [-6, 0, 33], lean: -20, twist: 24, tip: -8, nod: -14, fl: [12, 7, 0, -14], fr: [-14, -7, 0, 0], hand: [4, -20, 54], el: 60, left: [2, 24, 58], blow: 0.7, hat: [2, 1.5, 12] })]],
  sit: [[0, SEAT], [2, P({ ...SEAT, lean: 13, nod: 10, look: 14 })], [4, SEAT]],
  sleep: [[0, P({ ...SEAT, lean: 24, nod: 44, look: 6, hat: [-3, -1, -10] })], [2, P({ ...SEAT, lean: 27, nod: 47, look: 6, hat: [-3, -1, -10] })], [4, P({ ...SEAT, lean: 24, nod: 44, look: 6, hat: [-3, -1, -10] })]],
  // (up from the fire: a hand on the goad, a knee, his back last)
  rise: [[0, SEAT], [2, P({ hip: [-3, 0, 17], lean: 38, twist: 10, nod: -14, fl: [14, 7, 0, 0], fr: [-10, -8, 0, 40], hand: [21, -16, 42], az: 4, el: 76, left: [15, 9, 28], blow: 0.3 }), 'out'], [4, P({ hip: [0, 0, 32], lean: 24, blow: 0.3 })], [5, REST]],
  // HIS OWN ROPE brings him up short: arms and legs fly on, his middle does not; he comes down flat on his back
  yank: [
    [0, P({ hip: [4, 0, 33], lean: -10, twist: 0, nod: 24, fl: [22, 6, 9, -20], fr: [12, -6, 2, 0], hand: [20, -18, 60], el: 50, left: [24, 14, 58], blow: 1, hat: [-8, 4, -20] })],
    [2, P({ hip: [-14, 0, 27], lean: -58, twist: 8, nod: -30, fl: [20, 8, 28, -50], fr: [15, -9, 22, -40], hand: [8, -24, 52], left: [6, 24, 54], hold: 0, goad: [18, -24, 40, 20, 50], blow: 1, hat: [6, 12, 60] }), 'line'],
    [4, P({ hip: [-22, 0, 7], lean: -84, twist: 0, nod: -76, fl: [8, 10, 14, -60], fr: [4, -11, 9, -50], left: [-32, 24, 5], hold: 0, goad: [14, -26, 3, 24, 0], hat: [14, 1, 90], blow: 0.6 }), 'in'],
    [6, P({ hip: [-22, 0, 6.2], lean: -83, twist: 0, nod: -78, fl: [11, 11, 0, -40], fr: [2, -11, 0, 0], left: [-32, 26, 4], hold: 0, goad: [14, -26, 2.2, 24, 0], hat: [15, -3, 90], blow: 0 })],
  ],
  // THE FALL: his knees go, the goad out of his hand, he sits back and is laid out along the way he came, his hat beside him
  die: [
    [0, P({ hip: [-4, 0, 33], lean: -18, twist: 26, nod: -20, hand: [4, -20, 54], el: 62, left: [4, 22, 58], hat: [2, 3, 14], blow: 0.6 })],
    [2, P({ hip: [-7, 0, 23], lean: -6, twist: 12, nod: 20, fl: [9, 8, 0, 0], fr: [-14, -8, 0, 50], left: [4, 18, 30], hold: 0, goad: [16, -24, 20, 20, 30], hat: [8, 9, 40], blow: 0.8 }), 'in'],
    [4, P({ hip: [-10, 0, 10], lean: -34, twist: 0, nod: -6, fl: [15, 9, 0, 0], fr: [8, -9, 0, 0], left: [-10, 22, 14], hold: 0, goad: [18, -26, 6, 24, 6], hat: [22, 2, 110], blow: 0.6 }), 'in'],
    [6, P({ hip: [-12, 0, 6.5], lean: -80, twist: -6, nod: -78, fl: [20, 10, 0, -30], fr: [12, -11, 0, 0], left: [-22, 26, 4], hold: 0, goad: [18, -26, 2.4, 26, 0], hat: [15, -3, 90], blow: 0.2 }), 'in'],
    [7, P({ hip: [-12, 0, 6.2], lean: -83, twist: -6, nod: -80, fl: [21, 11, 0, -40], fr: [12, -11, 0, 0], left: [-22, 26, 4], hold: 0, goad: [18, -26, 2.2, 26, 0], hat: [15, -3, 90], blow: 0 })],
  ],
};
export const herderPose = (clip: string, f: number): HerderPose => {
  if (clip === 'walk') return walk(f / 8);
  const p = posed(CLIPS[clip], f);
  return { ...p, free: p.free > 0.5 ? 1 : 0, horn: p.horn > 0.9 ? 1 : 0, hold: p.hold > 0.99 ? 1 : 0 };
};
/** A rib driven into the hide with rope about it: what they tie themselves to. */
function stake(): Solid7 {
  const b = new Solid7(), bone = b.stuff({ ramp: BONE, gloss: 0.94, shine: 1, lift: 0.05 }), rope = b.stuff({ ramp: ROPE, bold: 1.6, lift: 0.04 });
  limb(b, 'rib', bone, [[-5, 0, -1], [-2, 0, 14], [3, 1, 28], [11, 2, 39]], [4.4, 3.8, 3.0, 1.0], 6, [0, 1, 0]);
  for (const [z, x, w] of [[8, -3.4, 5.6], [11, -2.8, 6.2], [14, -2, 5.4]]) { const c = Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 10) * 6.283; return [x + Math.cos(a) * w, Math.sin(a) * w, z + Math.sin(a * 2) * 0.8]; }); limb(b, `r${z}`, rope, c, c.map(() => 1.7), 5); }
  const e: V3[] = [[2, 4, 12], [8, 8, 5], [14, 9, 1.2], [21, 6, 1.0], [26, 9, 1.0]]; limb(b, 'end', rope, e, e.map(() => 1.4), 4);
  return b;
}
export const HERDER: Folk = {
  shade: [20, 13],
  clips: { idle: { frames: 4, fps: 4, loop: true, rim: true }, walk: { frames: 8, fps: 12, loop: true, rim: true }, goad: { frames: 14, fps: 15, rim: true }, call: { frames: 12, fps: 12, rim: true }, reel: { frames: 1, fps: 10, rim: true }, sit: { frames: 4, fps: 3, loop: true, rim: true }, sleep: { frames: 4, fps: 2, loop: true, rim: true }, rise: { frames: 6, fps: 11, rim: true }, yank: { frames: 7, fps: 15, rim: true }, die: { frames: 8, fps: 14 }, stake: { frames: 1, fps: 1, sides: [1] } },
  paint: (clip, f, side, rim) => clip === 'stake' ? shot(stake, side, 90, 80, 45, 55, false) : ((now = `${clip} ${f}`), shot(() => herder(herderPose(clip, f)), side, 280, 240, 140, 160, rim)),
};
