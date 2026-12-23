// THE EMBER LIZARDS OF THE OASIS TOWN (small and low, fast): as long as the hero is tall and no higher than his ankle. A slab of black
// crust on four splayed legs, broad in the head and the hips, pinched at the neck and the loins, a row of broken plates down its spine and
// out along its tail. DARK, it is a crack in the paving. THE WARNING: the cracks in it light from the tail to the jaw (`lit`).
import { ENEMY_RIM } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, bend, crack, dot3, clamp01, easeOut, hash, keyed, lerp, linear, reach, seg, stride } from './desert_kit';
import type { Canvas, Clip } from './desert_kit';
import { COAL, EMBER, FIRE, SOOT, fire, sized, thicken, wayOf } from './town_kit';
import type { Tongue } from './town_kit';

export const LZ_CANVAS: Canvas = { w: 340, h: 270, ax: 170, ay: 150 };
export interface LzPose {
  /** Its spine's S: how wide, where in it (turns), and what it is bent by along all of it (degrees; + to its left), the tail's own. */
  sway: number;
  at: number;
  bent: number;
  whip: number;
  /** Its forequarters off the floor, its haunches, its tail's end (its own lengths); its head thrown up (degrees). */
  fore: number;
  hind: number;
  tail: number;
  nod: number;
  gape: number;
  /** How far the light has come up it: 0 dark, 1 to the jaw. */
  lit: number;
  /** Its feet: fore left, fore right, hind left, hind right. */
  feet: readonly [V3, V3, V3, V3];
  /** Fire along the floor from its jaws, how far. */
  breath: number;
  t: number;
  /** All of it moved forward; turned about its hips (degrees to its left), off the floor, over onto its back (degrees). */
  go: number;
  spin: number;
  up: number;
  over: number;
  /** Dead: its fire going out (1 out). */
  out: number;
}
/** FLAT ON THE STONES, one forefoot ahead, its tail lying in its curve. */
export const LZ_STAND: LzPose = {
  sway: 4.6, at: 0.12, bent: 0, whip: 8, fore: 0, hind: 0, tail: 0, nod: 4, gape: 0, lit: 0.16,
  feet: [[19, 16.5, 1], [12, -17, 1], [-6, 17, 1], [-13, -17, 1]], breath: 0, t: 0, go: 0, spin: 0, up: 0, over: 0, out: 0,
};
/** THE BITE: thrown up and forward off its hind feet with its whole back arched, forelegs wide in the air, its tail whipped up over it. */
export const LZ_BITE: LzPose = {
  sway: 1.6, at: 0.3, bent: 8, whip: -44, fore: 21, hind: 4, tail: 34, nod: -10, gape: 1, lit: 1,
  feet: [[26, 20, 21], [22, -21, 16], [-15, 14, 1], [-20, -13, 1]], breath: 50, t: 0.1, go: 4, spin: 0, up: 0, over: 0, out: 0,
};
/** (it was built a size smaller than it lies) */
const BIG = 1.28;
/** Its spine: from the nape (0) back to the tail's end (1): where, and which way it runs forward there. */
const LONG = 60;
function spine(Q: LzPose): (k: number) => { p: V3; w: V3 } {
  const P = (k: number): V3 => {
    const x = 17 - k * LONG;
    const body = Math.min(1, k / 0.46);
    const tl = Math.max(0, (k - 0.46) / 0.54);
    const y = Math.sin((k * 1.15 + Q.at) * Math.PI * 2) * Q.sway * (0.5 + k * 1.1) + Math.sin(Q.bent * D) * (0.4 - k) * 14 + Math.sin(Q.whip * D) * tl * tl * 24;
    const arch = Math.sin(body * Math.PI) * Q.fore * 0.12;
    const z = 4.6 - tl * 2.6 + lerp(Q.fore, Q.hind, body) + arch + (tl > 0 ? -Q.hind * tl + Q.tail * tl ** 1.5 : 0);
    return [x + Q.go + tl * tl * (1 - Math.cos(Q.whip * D)) * 10, y, Math.max(1.6, z)];
  };
  return (k) => ({ p: P(k), w: norm(sub(P(k - 0.02), P(k + 0.02))) });
}
const WIDE = [[0, 5.0], [0.1, 6.2], [0.2, 8.0], [0.32, 7.4], [0.44, 6.6], [0.52, 4.8], [0.64, 3.6], [0.78, 2.5], [0.9, 1.5], [1, 0.6]] as const;
const wideAt = (k: number): number => { for (let i = 1; i < WIDE.length; i++) if (k <= WIDE[i][0]) return lerp(WIDE[i - 1][1], WIDE[i][1], (k - WIDE[i - 1][0]) / (WIDE[i][0] - WIDE[i - 1][0])); return 0.5; };
function headOf(Q: LzPose): { c: V3; f: V3; l: V3; u: V3 } {
  const s = spine(Q)(0);
  const l = norm([-s.w[1], s.w[0], 0]);
  const a = -Q.nod * D;
  const f0 = norm([s.w[0], s.w[1], 0]);
  const f = norm(add(mul(f0, Math.cos(a)), [0, 0, Math.sin(a)]));
  return { c: add(s.p, mul(f, 7)), f, l, u: norm(add(mul(f0, -Math.sin(a)), [0, 0, Math.cos(a)])) };
}
const wholly = (Q: LzPose): ReturnType<typeof seg> => seg([0, 0, 5], 0, Q.over, Q.spin, [0, 0, Q.up], sized(BIG));
/** The middle of its jaws, its tail's end, and its chest; its feet. */
export const lzTail = (Q: LzPose): V3 => wholly(Q).to(spine(Q)(0.97).p);
export const lzFeet = (Q: LzPose): V3[] => Q.feet.map((f) => wholly(Q).to(f));
export const lzJaws = (Q: LzPose): V3 => { const h = headOf(Q); return wholly(Q).to(add(h.c, mul(h.f, 7))); };
export const lzChest = (Q: LzPose): V3 => wholly(Q).to(spine(Q)(0.16).p);

export function lizard(yaw: number, pose: Partial<LzPose> = {}, C: Canvas = LZ_CANVAS): Drawn {
  const Q = { ...LZ_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = wholly(Q);
  const S = spine(Q);
  const M = 40;
  const ribs = Array.from({ length: M + 1 }, (_, i) => S(i / M));
  const H = headOf(Q);
  /** How hot it is so far along it (0 the jaw, 1 the tail's end). */
  const hot = (k: number): number => Math.max(0, Math.min(1, (k - 1 + Q.lit * 1.25) * 5)) * (Q.out > 0 ? Math.max(0, Math.min(1, (1 - k - Q.out * 1.35 + 0.35) * 4)) : 1);
  // (AT REST ONE EMBER LIVES IN IT, at the tail's end, breathing, so that the eye finds it among the others; it goes out with it)
  const lives = (k: number): number => (k > 0.76 && Q.out < 0.05 ? 0.85 + 0.15 * Math.sin(Q.t * 5) : 0);
  const glow = (k: number, near: number, tone: number): string | null => {
    const h = Math.max(hot(k), lives(k));
    if (k > 0.86 && lives(k) > 0) return FIRE[tone > 2 ? 4 : tone > 0 ? 3 : 2];
    const w = 0.42 + h * 0.36;
    if (near > w) return h > 0.5 && near < w + 0.3 ? EMBER[0] : null;
    return h > 0.6 ? FIRE[near < w * 0.45 ? 4 : 2] : h > 0.1 ? EMBER[1] : tone > 2 ? COAL[2] : COAL[1];
  };
  const crust = g.sc.mat({
    ramp: SOOT, crease: 0.36,
    paint: (h: Hit) => {
      const p = g.own(h);
      let b = 0;
      let bd = 1e9;
      for (let i = 0; i <= M; i++) { const v = sub(p, ribs[i].p); const d = dot3(v, v); if (d < bd) { bd = d; b = i; } }
      const r = ribs[b];
      const l: V3 = norm([-r.w[1], r.w[0], 0]);
      const v = sub(p, r.p);
      return glow(b / M, crack([(b / M) * LONG + dot3(v, r.w), dot3(v, l), (p[2] - r.p[2]) * 0.6], b > 22 ? 5.2 : 7.4), h.tone);
    },
  });
  const skull = g.sc.mat({ ramp: SOOT, crease: 0.36, paint: (h: Hit) => { const v = sub(g.own(h), H.c); return glow(-0.02, crack([dot3(v, H.f) + 40, dot3(v, H.l), dot3(v, H.u) * 0.6], 8), h.tone); } });
  const leg = g.sc.mat({ ramp: SOOT, crease: 0.36, paint: (h: Hit) => { const p = g.own(h); return glow(p[0] > Q.go ? 0.18 : 0.44, crack(p, 6) + 0.2, h.tone); } });
  const plate = g.sc.mat({ ramp: ['#1a0f1c', '#3a2630', '#644a52', '#98766e', '#d0a890'], crease: 0.2 });
  const maw = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => (Q.out > 0.75 ? COAL[Q.out > 0.95 ? 0 : 2] : FIRE[Q.lit > 0.8 ? Math.min(5, 3 + Math.floor(h.tone / 2)) : 1]) });
  const fang = g.sc.mat({ ramp: ['#8a5a48', '#c89a78', '#f2dcb0', '#fff6da', '#ffffff'], crease: 0 });
  const eye = g.sc.mat({ ramp: EMBER, crease: 0, paint: () => (Q.out > 0.9 ? COAL[0] : FIRE[Q.lit > 0.6 ? 5 : 3]) });
  const claw = g.sc.mat({ ramp: COAL });
  // THE COAL AT ITS TAIL'S END, alive as long as it is
  const coal = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => (Q.out >= 0.05 ? COAL[1] : FIRE[Math.min(5, 2 + Math.round(h.tone * 0.7 + (Math.sin(Q.t * 5) > 0.3 ? 0.6 : 0)))]) });
  g.ell(coal, 'coal', add(S(0.965).p, [0, 0, 1.4]), [4.4, 3.8, 3.6], 0.4);
  // ITS TRUNK AND TAIL, a flat slab all along
  for (let i = 0; i < M; i += 1) {
    const k = i / M;
    const r = ribs[i];
    const l = norm([-r.w[1], r.w[0], 0] as V3);
    const w = wideAt(k);
    g.ellOn(crust, 'trunk', r.p, mul(r.w, 2.6), mul(l, w), [0, 0, Math.max(0.8, w * 0.52)], 0.9);
  }
  // THE PLATES DOWN ITS SPINE: broken, leaning back, each its own size; two rows smaller beside them over its trunk
  for (let i = 1; i < 19; i++) {
    const k = i / 19.5;
    const r = S(k);
    const w = wideAt(k);
    const l = norm([-r.w[1], r.w[0], 0] as V3);
    const up = w * 0.5;
    const tall = (i % 2 ? 7.4 : 4.6) * (1.12 - k * 0.72) * (0.75 + hash(i, 1, 3) * 0.6);
    const b = add(r.p, [0, 0, up - 0.4]);
    g.tri(plate, 'sp' + (i % 3), add(b, mul(r.w, 2.2)), add(b, mul(r.w, -1.7)), add(add(b, add(mul(r.w, -2.6 + hash(i, 3, 3) * 2.2), mul(l, (hash(i, 2, 3) - 0.5) * 3.4))), [0, 0, tall]), 1.05, 0.2);
    if (k < 0.46 && i % 2) for (const s of [1, -1]) {
      const c = add(r.p, add(mul(l, s * w * 0.62), [0, 0, up * 0.62]));
      g.tri(plate, 'sq' + s + (i % 3), add(c, mul(r.w, 1.5)), add(c, mul(r.w, -1.3)), add(c, add(mul(r.w, -2.4), add(mul(l, s * 1.6), [0, 0, 1.9]))), 0.6, 0.2);
    }
  }
  // ITS HEAD: a broad wedge, broken plates flared at the back of the jaw, a jaw as long as its skull
  const h = (f: number, l: number, u: number): V3 => add(H.c, add(mul(H.f, f), add(mul(H.l, l), mul(H.u, u))));
  g.ellOn(skull, 'head', h(-1, 0, 1.1), mul(H.f, 7.6), mul(H.l, 7.2), mul(H.u, 3.1), 1);
  g.ellOn(skull, 'head', h(4, 0, 0.9), mul(H.f, 5.2), mul(H.l, 5.4), mul(H.u, 2.2), 1);
  for (const s of [1, -1]) {
    g.cone(skull, 'head', h(3.6, s * 3.6, 2.8), h(-2.5, s * 4.8, 3.9), 1.0, 1.5, 0.8);
    g.ellOn(eye, 'eye' + s, h(2.4, s * 4.9, 2.6), mul(H.f, 1.8), mul(H.l, 0.8), mul(H.u, 0.75), 0.02);
    for (const [f, o, z] of [[-3.5, 4.6, 0.6], [-5.5, 3.4, 2.2]] as const) g.tri(plate, 'cheek' + s + f, h(f + 2, s * o, z), h(f - 1.4, s * (o - 0.6), z), h(f - 3.6, s * (o + 2.9), z + 0.8), 0.8, 0.2);
  }
  const j = Q.gape * 44 * D;
  const jf = norm(add(mul(H.f, Math.cos(j)), mul(H.u, -Math.sin(j))));
  const ju = norm(add(mul(H.u, Math.cos(j)), mul(H.f, Math.sin(j))));
  const J = (f: number, l: number, u: number): V3 => add(h(-2.6, 0, -0.7), add(mul(jf, f), add(mul(H.l, l), mul(ju, u))));
  g.ellOn(skull, 'jaw', J(4.4, 0, -0.9), mul(jf, 7), mul(H.l, 5.8), mul(ju, 1.4), 0.6);
  if (Q.gape > 0.15) {
    g.ellOn(maw, 'maw', add(h(3.4, 0, -0.6), mul(jf, 0.6)), mul(norm(add(H.f, jf)), 6), mul(H.l, 3.9), mul(norm(add(H.u, ju)), 0.7 + Q.gape * 2.2), 0.1);
    for (const s of [1, -1]) for (const [f, o, l] of [[7.6, 1.9, 3.1], [5.2, 3.3, 2.1], [2.8, 4.2, 1.8]] as const) {
      g.cone(fang, 'f' + s, h(f, s * o, -0.4), h(f + 0.2, s * o, -0.4 - l), 0.8, 0.2, 0.05);
      g.cone(fang, 'g' + s, J(f + 1.6, s * o * 0.95, 0), J(f + 1.6, s * o * 0.95, l * 0.9), 0.75, 0.2, 0.05);
    }
  }
  // ITS LEGS: out sideways, the elbows high, five spread claws
  Q.feet.forEach((ft, i) => {
    const s = i % 2 ? -1 : 1;
    const fore = i < 2;
    const r = S(fore ? 0.17 : 0.43);
    const l = norm([-r.w[1], r.w[0], 0] as V3);
    const root = add(r.p, add(mul(l, s * 4.6), [0, 0, 0.4]));
    const to = reach(root, add(ft, [Q.go * (ft[2] > 3 ? 1 : 0), 0, 0]), 17);
    const mid = bend(root, to, 8.6, 8.8, [fore ? -0.3 : 0.25, s * 0.9, 1.5]);
    g.cone(leg, 'leg' + i, root, mid, fore ? 2.5 : 3.0, 1.9, 1);
    g.cone(leg, 'leg' + i, mid, to, 1.9, 1.5, 0.6);
    for (let n = -2; n <= 2; n++) {
      const a = (fore ? 0.35 * s : 0.5 * s) + n * 0.45;
      g.cone(claw, 'claw' + i, to, add(to, [Math.cos(a) * 4.2, Math.sin(a) * 4.2, to[2] > 3 ? 1 + Math.abs(n) * 0.2 : -0.4]), 0.95, 0.35, 0.2);
    }
  });
  thicken(g, BIG);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  if (Q.lit > 0.7 && Q.out < 0.3) {
    // (it burns out of its back a little, where it is hottest)
    const back: Tongue[] = [];
    for (let i = 0; i < 8; i++) { const k = 0.05 + i * 0.12; const p = add(S(k).p, [0, 0, wideAt(k) * 0.45]); back.push({ at: p, way: wayOf(d, g, p, [-7 + (i % 3) * 2, (hash(i, 2, 8) - 0.5) * 6, 5 + (i % 3) * 2]), w: 1.9, seed: i + 40 }); }
    fire(d, g, back, Q.t, { near: 0.5, heat: 0.75 });
  }
  if (Q.breath > 0) {
    // A SHORT TONGUE OF FIRE ALONG THE FLOOR: out of its jaws, down, and torn wide over the stones
    const m = h(6, 0, -2.6);
    const f0 = norm([H.f[0], H.f[1], 0] as V3);
    const l0: V3 = [-f0[1], f0[0], 0];
    const B = Q.breath;
    const all: Tongue[] = [-1, 0, 1].map((i) => ({ at: m, way: wayOf(d, g, m, add(mul(f0, B * (0.72 - Math.abs(i) * 0.14)), add(mul(l0, i * 6), [0, 0, 1.5 - m[2]]))), w: 6.4 - Math.abs(i), seed: 60 + i, bend: 0.03 }));
    for (let i = 0; i < 9; i++) {
      const o = (i - 4) * 2.6;
      const p = add([m[0], m[1], 2], add(mul(f0, B * (0.34 + hash(i, 1, 9) * 0.3)), mul(l0, o)));
      const k = 0.35 + hash(i, 2, 9) * 0.4;
      all.push({ at: p, way: wayOf(d, g, p, add(mul(f0, B * k), add(mul(l0, o * 0.9), [0, 0, 3 + hash(i, 3, 9) * 9]))), w: 4 + hash(i, 4, 9) * 3, seed: 64 + i, bend: 0.1 });
    }
    fire(d, g, all, Q.t, { near: 2 });
  }
  return d;
}

// ------------------------------------------------------------------------------------------------ ITS MOVES
type Feet = LzPose['feet'];
const F0 = LZ_STAND.feet;
/** FLAT ON THE STONES, 40 frames: its sides going in and out, the tail's end stirring; now and then its head comes round. */
const lies = (f: number): LzPose => { const a = (f / 40) * TAU; return { ...LZ_STAND, whip: 8 + Math.sin(a) * 9, sway: 4.6 + Math.sin(a) * 0.4, nod: 4 + Math.sin(a * 2) * 3, bent: Math.sin(a) * 9, lit: 0.13 + Math.sin(a * 2) * 0.05, t: f / 30 }; };
/** ITS RUN, 10 frames a round: an S that runs back along it, a leg reaching at each bend, its belly on the stones. */
export const LZ_PACE = 5.2 * 39.19 / 30;
const runs = (f: number): LzPose => {
  const p = f / 10;
  const go = (LZ_PACE * 10) / BIG;
  const paw = (i: number, ph: number): V3 => { const [d, u] = stride(p + ph, 0.22, go, 4.5, 9); const r = F0[i]; return [(i < 2 ? 15 : -10) + d * 0.9, r[1], 1 + u]; };
  return { ...LZ_STAND, sway: 6.6, at: 0.12 + p, bent: Math.sin(p * TAU) * 16, whip: Math.sin(p * TAU + 2) * 30, nod: 0, lit: 0.2, feet: [paw(0, 0.5), paw(1, 0), paw(2, 0.02), paw(3, 0.52)], t: p / 3, fore: 1.2, hind: 1 };
};
/** THE BITE, 62 frames. THE WARNING is the fuse: from 2 to 23 (0.7 s) the light runs from its tail's end to its jaws, and as it comes the
 *  body draws back and down over its hind feet, trembling. 24, 25: it is on him, all four feet off the stones; the fire goes on out of it
 *  along the floor to 40; then it drops, and goes dark from the jaws back. */
export const LZ_HIT = 25;
const LUNGE = 30;
const LOWF: Feet = [[20, 18, 1], [13, -18.5, 1], [-6, 17, 1], [-13, -17, 1]];
const bite = keyed<LzPose>({ ...LZ_STAND, lit: 0 }, [
  [0, {}], [2, {}], [14, { go: -7, hind: 6, fore: -1, nod: -8, sway: 7, whip: 30, tail: 10, gape: 0.1, feet: LOWF }], [21, { go: -10, hind: 8.5, fore: -1.4, nod: -13, sway: 9.5, whip: 44, tail: 17, gape: 0.35 }], [23, { go: -11, gape: 0.5, sway: 10 }],
  [24, { ...LZ_BITE, go: 0, up: 5, breath: 0, gape: 0.8, tail: 20, whip: 0, feet: [[24, 19, 16], [20, -20, 13], [-24, 14, 3], [-29, -13, 3]] }, linear],
  [25, { ...LZ_BITE, go: 2, up: 7, breath: 34 }, linear],
  [28, { up: 4, breath: 56, fore: 18, feet: [[22, 18, 12], [15, -18, 8], [-6, 17, 1], [-13, -17, 1]] }],
  [31, { up: 0, fore: 12, hind: 1, breath: 58, tail: 22, whip: -20, feet: [[22, 18, 1], [15, -18, 1], [-6, 17, 1], [-13, -17, 1]] }],
  [38, { fore: 9, breath: 50, tail: 12, whip: -6, gape: 0.9 }], [42, { fore: 3, breath: 0, gape: 0.7, tail: 4 }, easeOut], [62, { ...LZ_STAND, lit: 0 }],
]);
const biting = (f: number): LzPose => {
  const q = bite(f);
  const lit = f <= 2 ? 0.1 : f < 23 ? 0.12 + 0.88 * ((f - 2) / 21) : f < 42 ? 1 : 1 - 0.87 * clamp01((f - 42) / 18);
  const shake = f > 8 && f < 24 ? Math.sin(f * 2.7) * 0.5 : 0;
  return { ...q, lit, bent: q.bent + shake * 5, t: f / 30, breath: f > 42 ? 0 : q.breath };
};
const lunge = (f: number): readonly [number, number] => [LUNGE * BIG * clamp01((f - 23) / 3), 0];
/** THE WHIP, 34 frames: wound one way over its forefeet, then all the way round the other, its tail a beat behind, at shin height. 14. */
const whips = (f: number): LzPose => {
  const q = keyed<LzPose>({ ...LZ_STAND, lit: 0.2 }, [[0, {}], [9, { spin: -46, bent: -34, whip: -74, sway: 7, tail: 6, up: 0, lit: 0.45, nod: -6 }], [11, { spin: -52, bent: -40, whip: -82 }], [12, { spin: 14, up: 5, bent: 10, whip: -70, tail: 9 }, linear], [13, { spin: 108, up: 7, whip: -30, bent: 30 }, linear], [14, { spin: 194, up: 6, whip: 16, bent: 30, tail: 8, gape: 0.5 }, linear], [18, { spin: 318, up: 5, whip: 70, bent: 26 }], [22, { spin: 360, up: 0, whip: 34, bent: 8, tail: 2, gape: 0 }, easeOut], [34, { ...LZ_STAND, spin: 360, lit: 0.13 }]])(f);
  // (while it winds, its feet stay where they are and the body turns over them)
  const c = Math.cos(q.spin * D);
  const s = Math.sin(q.spin * D);
  return { ...q, t: f / 30, feet: f > 11 ? q.feet : (F0.map((p): V3 => [p[0] * c + p[1] * s, p[1] * c - p[0] * s, p[2]]) as unknown as Feet) };
};
const HURTL = keyed<LzPose>(LZ_STAND, [[0, {}], [1, { up: 6, over: 0 }, linear], [2, { up: 13, over: 38, bent: 50, whip: -60, gape: 1, lit: 0.6, tail: 12, fore: 6 }, linear], [6, { up: 0, over: 0, bent: -20, whip: 40, fore: 0, tail: 2 }], [11, { ...LZ_STAND }]]);
/** ITS DEATH, 40 frames: thrown over onto its back, the legs scrabbling; the light goes out of it from the tail to the jaws, for good. */
const dies = (f: number): LzPose => {
  const q = keyed<LzPose>(LZ_STAND, [[0, {}], [3, { up: 13, over: 80, bent: 46, whip: -70, gape: 1, tail: 16, fore: 6 }, linear], [8, { up: 5.5, over: 180, bent: -20, whip: 50, fore: 0, tail: 0 }], [11, { up: 7.5, bent: 14 }], [14, { up: 5.5 }], [40, { bent: 24, whip: 78, gape: 0.6, sway: 6 }]])(f);
  const k = clamp01((f - 8) / 18);
  const run = Math.max(0, 1 - f / 24);
  return { ...q, lit: f < 8 ? 1 : 1.2, out: k, t: f / 30, feet: F0.map((p, i): V3 => [p[0] * (0.8 + 0.2 * run) + Math.sin(f * 1.5 + i * 2) * 6 * run, p[1] * (0.9 - k * 0.45), 1 - k * 4]) as unknown as Feet };
};
export const LZ_CLIPS: Record<string, Clip<LzPose>> = {
  stand: { frames: 40, loop: true, pose: lies }, walk: { frames: 10, loop: true, carry: (f) => [f * LZ_PACE, 0], pose: runs },
  attack: { frames: 63, hit: LZ_HIT, carry: lunge, pose: biting }, hurt: { frames: 12, pose: HURTL }, die: { frames: 41, pose: dies },
};
export const LZ_MORE: Record<string, Clip<LzPose>> = { whip: { frames: 35, hit: 14, pose: whips } };
