// THE EMBER LIZARDS OF THE OASIS TOWN (small and low, fast): as long as the hero is tall and no higher than his ankle. A slab of black
// crust on four splayed legs, broad in the head and the hips, pinched at the neck and the loins, a row of broken plates down its spine and
// out along its tail. DARK, it is a crack in the paving. THE WARNING: the cracks in it light from the tail to the jaw (`lit`).
import { ENEMY_RIM } from './mkit';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, bend, crack, dot3, hash, lerp, reach } from './desert_kit';
import type { Canvas } from './desert_kit';
import { COAL, EMBER, FIRE, SOOT, fire, sized, thicken, wayOf } from './town_kit';
import type { Tongue } from './town_kit';

export const LZ_CANVAS: Canvas = { w: 300, h: 220, ax: 150, ay: 130 };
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
  /** All of it moved forward. */
  go: number;
}
/** FLAT ON THE STONES, one forefoot ahead, its tail lying in its curve. */
export const LZ_STAND: LzPose = {
  sway: 4.6, at: 0.12, bent: 0, whip: 8, fore: 0, hind: 0, tail: 0, nod: 4, gape: 0, lit: 0.16,
  feet: [[22, 13, 1], [13, -13.5, 1], [-5, 14, 1], [-14, -14, 1]], breath: 0, t: 0, go: 0,
};
/** THE BITE: thrown up and forward off its hind feet with its whole back arched, forelegs wide in the air, its tail whipped up over it. */
export const LZ_BITE: LzPose = {
  sway: 1.6, at: 0.3, bent: 8, whip: -44, fore: 21, hind: 4, tail: 34, nod: -10, gape: 1, lit: 1,
  feet: [[26, 20, 21], [22, -21, 16], [-15, 14, 1], [-20, -13, 1]], breath: 50, t: 0.1, go: 4,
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
/** The middle of its jaws, and of its chest. */
export const lzJaws = (Q: LzPose): V3 => { const h = headOf(Q); return mul(add(h.c, mul(h.f, 7)), BIG); };
export const lzChest = (Q: LzPose): V3 => mul(spine(Q)(0.16).p, BIG);

export function lizard(yaw: number, pose: Partial<LzPose> = {}, C: Canvas = LZ_CANVAS): Drawn {
  const Q = { ...LZ_STAND, ...pose };
  const g = new Fig(yaw);
  g.whole = sized(BIG);
  const S = spine(Q);
  const M = 40;
  const ribs = Array.from({ length: M + 1 }, (_, i) => S(i / M));
  const H = headOf(Q);
  /** How hot it is so far along it (0 the jaw, 1 the tail's end). */
  const hot = (k: number): number => Math.max(0, Math.min(1, (k - 1 + Q.lit * 1.25) * 5));
  const glow = (k: number, near: number, tone: number): string | null => {
    const h = hot(k);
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
  const plate = g.sc.mat({ ramp: ['#1a0f1c', '#33222f', '#584150', '#86686e', '#b8968c'], crease: 0.2 });
  const maw = g.sc.mat({ ramp: EMBER, crease: 0, paint: (h: Hit) => FIRE[Q.lit > 0.8 ? Math.min(5, 3 + Math.floor(h.tone / 2)) : 1] });
  const fang = g.sc.mat({ ramp: ['#8a5a48', '#c89a78', '#f2dcb0', '#fff6da', '#ffffff'], crease: 0 });
  const eye = g.sc.mat({ ramp: EMBER, crease: 0, paint: () => FIRE[Q.lit > 0.6 ? 5 : 3] });
  const claw = g.sc.mat({ ramp: COAL });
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
    const tall = (i % 2 ? 3.9 : 2.7) * (1.1 - k * 0.6) * (0.8 + hash(i, 1, 3) * 0.5);
    const b = add(r.p, [0, 0, up - 0.4]);
    g.tri(plate, 'sp' + (i % 3), add(b, mul(r.w, 1.7)), add(b, mul(r.w, -1.5)), add(add(b, mul(r.w, -2.8)), [0, 0, tall]), 0.75, 0.2);
    if (k < 0.46 && i % 2) for (const s of [1, -1]) {
      const c = add(r.p, add(mul(l, s * w * 0.62), [0, 0, up * 0.62]));
      g.tri(plate, 'sq' + s + (i % 3), add(c, mul(r.w, 1.5)), add(c, mul(r.w, -1.3)), add(c, add(mul(r.w, -2.4), add(mul(l, s * 1.6), [0, 0, 1.9]))), 0.6, 0.2);
    }
  }
  // ITS HEAD: a broad wedge, broken plates flared at the back of the jaw, a jaw as long as its skull
  const h = (f: number, l: number, u: number): V3 => add(H.c, add(mul(H.f, f), add(mul(H.l, l), mul(H.u, u))));
  g.ellOn(skull, 'head', h(-1, 0, 1.1), mul(H.f, 7.6), mul(H.l, 7.2), mul(H.u, 3.1), 1);
  g.ellOn(skull, 'head', h(6, 0, 0.9), mul(H.f, 6.4), mul(H.l, 4.8), mul(H.u, 2.2), 1);
  for (const s of [1, -1]) {
    g.cone(skull, 'head', h(4.5, s * 3.2, 2.8), h(-2.5, s * 4.8, 3.9), 1.0, 1.5, 0.8);
    g.ellOn(eye, 'eye' + s, h(3.2, s * 4.6, 2.6), mul(H.f, 1.8), mul(H.l, 0.8), mul(H.u, 0.75), 0.02);
    for (const [f, o, z] of [[-3.5, 4.6, 0.6], [-5.5, 3.4, 2.2]] as const) g.tri(plate, 'cheek' + s + f, h(f + 2, s * o, z), h(f - 1.4, s * (o - 0.6), z), h(f - 3.6, s * (o + 2.9), z + 0.8), 0.8, 0.2);
  }
  const j = Q.gape * 44 * D;
  const jf = norm(add(mul(H.f, Math.cos(j)), mul(H.u, -Math.sin(j))));
  const ju = norm(add(mul(H.u, Math.cos(j)), mul(H.f, Math.sin(j))));
  const J = (f: number, l: number, u: number): V3 => add(h(-2.6, 0, -0.7), add(mul(jf, f), add(mul(H.l, l), mul(ju, u))));
  g.ellOn(skull, 'jaw', J(5.6, 0, -0.9), mul(jf, 8.4), mul(H.l, 5.4), mul(ju, 1.4), 0.6);
  if (Q.gape > 0.15) {
    g.ellOn(maw, 'maw', add(h(3.4, 0, -0.6), mul(jf, 0.6)), mul(norm(add(H.f, jf)), 6), mul(H.l, 3.9), mul(norm(add(H.u, ju)), 0.7 + Q.gape * 2.2), 0.1);
    for (const s of [1, -1]) for (const [f, o, l] of [[9.6, 1.6, 2.8], [6.6, 2.9, 1.9], [3.8, 3.6, 1.7]] as const) {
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
    const to = reach(root, add(ft, [Q.go * (ft[2] > 3 ? 1 : 0), 0, 0]), 14.4);
    const mid = bend(root, to, 7.4, 7.6, [fore ? -0.5 : 0.4, s * 0.5, 1.3]);
    g.cone(leg, 'leg' + i, root, mid, fore ? 2.5 : 3.0, 1.9, 1);
    g.cone(leg, 'leg' + i, mid, to, 1.9, 1.5, 0.6);
    for (let n = -2; n <= 2; n++) {
      const a = (fore ? 0.35 * s : 0.5 * s) + n * 0.45;
      g.cone(claw, 'claw' + i, to, add(to, [Math.cos(a) * 4.2, Math.sin(a) * 4.2, to[2] > 3 ? 1 + Math.abs(n) * 0.2 : -0.4]), 0.95, 0.35, 0.2);
    }
  });
  thicken(g, BIG);
  const d = draw(g.sc, 'front', C.ax, C.ay, C, undefined, ENEMY_RIM);
  if (Q.lit > 0.7) {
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
