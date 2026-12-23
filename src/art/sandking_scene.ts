// HIS ENTRANCE (docs/audit/2026-12-23/desert-boss/entrance-poses.png): THE OLD BATTLEFIELD. The five stills of it, painted here and laid in
// the running game by check_sandking.gd (--sk=poses). Nothing of the game reads this yet.
//   1 the spears, the banner and the stone standing in the bowl among what an army left; 2 they wander, a low swell of sand before them,
//   in a half circle round the hero; 3 they are gone under, and the grains run to one point; 4 one claw, broad side on, against the light;
//   5 all of him, what he carries on his back.
import { SK_STAND, curve, patch, skWorld, speck, tubeGrid } from './sandking';
import type { Hide, Ink, Paint, SkPose } from './sandking';
import { rippleAt } from './sandking_moves';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { MoreSide } from './sides_more';
import type { Stage } from './skin';
import type { V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl01(v) ** 2 * (3 - 2 * cl01(v));
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const SAND: Ramp = ['#5A4460', '#8C5F68', '#C48F5A', '#E0B26C', '#f0cc8c'];
const IRON: Ramp = ['#17141e', '#2e2a38', '#565264', '#8a8694', '#c8c4cc'];
const RUST: Ramp = ['#2a1c22', '#4a3230', '#7a5644', '#a87e5c', '#d0a878'];
const BONE: Ramp = ['#4a3a4e', '#8a7480', '#c4aea0', '#e6d6bc', '#fbf2da'];
const RAG: Ramp = ['#3c0a18', '#6a1020', '#a01c28', '#cc3830', '#ea6a48'];
const tone = (nl: number): number => (nl > 0.92 ? 4 : nl > 0.56 ? 3 : nl > 0.2 ? 2 : nl > -0.22 ? 1 : 0);
const worn = (a: Ramp, b: Ramp, seed: number): Hide => (s, t, nl) => { const h = hash(Math.floor(s * 14), Math.floor(t * 14), seed); return (h < 0.3 ? b : a)[tone(nl + (h > 0.9 ? -0.3 : 0))]; };

// ---------------------------------------------------------------------------------------------
// WHAT THE ARMY LEFT: shields, helms, blades and ribs, half in the sand. They stay where they lie when the banner goes.

/** A round shield standing out of the sand, leaning `lean` degrees back, turned `yaw`. */
const shield = (at: V3, r: number, yaw: number, lean: number, seed: number) => (put: Paint, st: Stage): void => {
  const u: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], n0: V3 = [-u[1], u[0], 0], k = Math.sin(lean * D), v: V3 = [n0[0] * k, n0[1] * k, Math.cos(lean * D)];
  const n: V3 = [n0[0] * v[2], n0[1] * v[2], -k];
  put('shield', at, (p) => {
    const dome = (q: number, a: number): V3 => add(at, add(add(mul(u, Math.cos(a) * r * q), mul(v, Math.sin(a) * r * q)), mul(n, 9 * (1 - q * q) + (q < 0.26 ? 7 * (1 - (q / 0.26) ** 2) : 0))));
    patch(p, st, Array.from({ length: 12 }, (_, i) => Array.from({ length: 29 }, (_2, j) => dome(i / 11, (j / 28) * TAU))), (s, t, nl) => {
      if (t > 0.88 || t < 0.25) return IRON[tone(nl)];
      if (hash(Math.floor(s * 9), 1, seed) > 0.84 && t > 0.55) return null; // (staves gone)
      return (Math.floor(s * 4) % 2 ? RAG : RUST)[Math.max(0, tone(nl) - (hash(Math.floor(s * 40), Math.floor(t * 9), seed) < 0.3 ? 1 : 0))];
    }, true);
  });
};
/** A helm, its eye slit dark. */
const helm = (at: V3, yaw: number, seed: number) => (put: Paint, st: Stage): void => {
  put('helm', at, (p) => patch(p, st, Array.from({ length: 11 }, (_, i) => Array.from({ length: 21 }, (_2, j): V3 => {
    const a = (j / 20) * TAU, e = (i / 10) * 1.5, r = 13 * Math.cos(e) ** 0.8;
    return add(at, [Math.cos(a + yaw * D) * r * 1.12, Math.sin(a + yaw * D) * r, 4 + 21 * Math.sin(e)]);
  })), (s, t, nl) => (Math.abs(t - 0.34) < 0.07 && (s < 0.2 || s > 0.8) ? '#0b0714' : Math.abs(s - 0.0) < 0.03 || s > 0.97 ? IRON[4] : worn(IRON, RUST, seed)(s, t, nl)), true));
};
/** A sword driven in, its cross and grip up. */
const sword = (at: V3, lean: V3) => (put: Paint, st: Stage): void => {
  const l = Math.hypot(...lean), up = mul(lean, 1 / l), side: V3 = [up[1] === 0 && up[0] === 0 ? 1 : -up[1], up[0], 0], sl = Math.hypot(...side), sd = mul(side, 1 / sl);
  put('sword', at, (p) => {
    patch(p, st, tubeGrid([add(at, mul(up, -10)), add(at, mul(up, 44))], sd, () => [4, 1.4], undefined, 8), worn(IRON, RUST, 5), true);
    patch(p, st, tubeGrid([add(at, add(mul(up, 45), mul(sd, -12))), add(at, add(mul(up, 45), mul(sd, 12)))], up, () => [2.2, 2.2], undefined, 7), worn(IRON, IRON, 6), true);
    patch(p, st, tubeGrid([add(at, mul(up, 46)), add(at, mul(up, 62))], sd, () => [2.2, 2.2], undefined, 7), worn(RUST, RAG, 7), true);
  });
};
/** The ribs of a horse, standing out of the sand in two rows. */
const ribs = (at: V3, yaw: number, n: number) => (put: Paint, st: Stage): void => {
  const f: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], l: V3 = [-f[1], f[0], 0];
  for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const k = 1 - Math.abs(i - (n - 1) / 2) / n, h = (hash(i, s, 9) < 0.2 ? 18 : 40) * (0.6 + 0.6 * k), b = add(at, mul(f, i * 12));
    put('rib', b, (p) => patch(p, st, tubeGrid(curve([add(b, add(mul(l, s * 22 * k), [0, 0, -4])), add(b, add(mul(l, s * 25 * k), [0, 0, h * 0.55])), add(b, add(mul(l, s * 11 * k), [0, 0, h]))], 5), f, (t) => [3 * (1 - 0.6 * t), 2.4 * (1 - 0.6 * t)], undefined, 7), worn(BONE, BONE, i), true));
  }
};
const heapAt = (H: [number, number, number, number][]) => (x: number, y: number): number => H.reduce((m, [a, b, r, h]) => m + h * Math.exp(-(((x - a) ** 2 + (y - b) ** 2) / (r * r))), 0);

/** What was left, round the middle: each on a little drift of its own (`sort` for the order, seen from the side `front`). */
const LEFT: [number, number, number, number][] = [[150, -70, 26, 7], [-190, 60, 24, 7], [90, 190, 24, 6], [-120, -150, 40, 7], [215, 60, 20, 5], [10, -210, 22, 6], [235, 170, 22, 5]];
const lies = (put: Paint, st: Stage): void => {
  shield([150, -70, 6], 27, 20, 24, 3)(put, st);
  shield([10, -210, 2], 24, 100, -30, 8)(put, st);
  helm([215, 60, 2], 40, 4)(put, st);
  helm([-190, 60, 3], 200, 9)(put, st);
  sword([90, 190, 0], [0.3, 0.2, 1])(put, st);
  ribs([-150, -150, 0], 25, 6)(put, st);
  sword([235, 170, 0], [-0.2, 0.3, 1])(put, st);
};
export const relics: SkPose = { ...SK_STAND, feet: SK_STAND.feet.map((q): V3 => [q[0], q[1], -300]), z: -400, alive: false, pour: 0, ground: heapAt(LEFT), heap: LEFT.map(([x, y, r]) => ({ c: [x, y, 0] as V3, r: r * 2 })), extra: lies };

// ---------------------------------------------------------------------------------------------
// THE FIVE

const BURIED: Partial<SkPose> = { feet: SK_STAND.feet.map((q): V3 => [q[0], q[1], -300]), alive: false, pour: 0, pitch: -2 };
const FEET1: [number, number, number, number][] = [[20, 36, 30, 8], [-8, 30, 22, 7], [22, -22, 20, 6], [-20, -30, 20, 6], [-34, 34, 18, 5], [44, 40, 26, 7]];
/** 1: they stand, and the banner hangs. */
const field: SkPose = { ...SK_STAND, ...BURIED, x: 40, z: -50, limp: 1, t: 0.4, ground: heapAt(FEET1), heap: FEET1.map(([x, y, q]) => ({ c: [x, y, 0] as V3, r: q * 2 })) };

/** The way they wander: a ring of `R` round the hero (the origin), from `A0` to `A1` degrees; the furrow they leave behind. */
const R = 188, A0 = -150, A1 = 32;
const furrow = (x: number, y: number): number => {
  const r = Math.hypot(x, y) - R - 5 * Math.sin(Math.atan2(y, x) * 5);
  const a = Math.atan2(y, x) / D, k = (a - A0) / (A1 - A0);
  if (k < 0 || k > 1) return 0;
  const w = 26 + 8 * Math.sin(a * 0.21), old = 0.45 + 0.55 * k, ends = sm(k / 0.1) * sm((1 - k) / 0.06);
  return old * ends * (9.5 * Math.exp(-(((Math.abs(r) - w) / 10) ** 2)) - 8 * Math.exp(-((r / (w * 0.6)) ** 2)) + 3 * Math.exp(-(((Math.abs(r) - w - 24) / 9) ** 2)));
};
const go = { x: R * Math.cos(A1 * D), y: R * Math.sin(A1 * D), yaw: A1 + 90, turn: 100 / R / D, high: 0.42 };
const swell = rippleAt(go, 300);
const wander: SkPose = {
  ...SK_STAND, ...BURIED, x: go.x + 46 * Math.cos(go.yaw * D), y: go.y + 46 * Math.sin(go.yaw * D), yaw: go.yaw, z: -46, limp: 0.55, t: 1.1,
  ground: (x, y) => { const s = swell(x, y); return Math.abs(s) > 1.5 ? s : furrow(x, y); }, heap: [{ c: [0, 0, 0], r: 330 }],
};

/** 3: gone under: the sand closing over the last spear's tip, the grains running to one point. */
const cone3 = (x: number, y: number): number => { const d = Math.hypot(x, y); return d > 190 ? 0 : -15 * Math.exp(-((d / 34) ** 2)) + 7 * Math.exp(-(((d - 58) / 16) ** 2)) + 3.6 * Math.max(0, 1 - d / 190) * Math.sin(d * 0.2 + 2.2 * Math.atan2(y, x)); };
const streams = (p: Ink, st: Stage, ground: (x: number, y: number) => number): void => {
  for (let i = 0; i < 210; i++) {
    const a = hash(i, 1, 3) * TAU, r0 = 30 + 200 * hash(i, 2, 3) ** 0.8, long = 10 + 34 * hash(i, 3, 3) * (r0 / 200);
    for (let k = 0; k < long; k += 1.6) {
      const r = r0 + k, b = a + 34 / (r + 30) + 0.0016 * r;
      if (hash(i, Math.floor(k / 5), 4) < 0.2) continue;
      const x = Math.cos(b) * r, y = Math.sin(b) * r;
      speck(p, st, [x, y, ground(x, y) + 1.5], SAND[k < 5 ? 4 : hash(i, 5, 3) > 0.5 ? 4 : 1], 2);
    }
  }
};
const gone: SkPose = { ...SK_STAND, ...BURIED, x: 74, y: 62, z: -141, pitch: 2, limp: 0.9, t: 2, ground: cone3, heap: [{ c: [0, 0, 0], r: 200 }], sand: streams };

/** SAND RUNNING OFF HIM IN SHEETS: from along a-b, down `drop`: whole at its head, in rags at its foot. */
const sheet = (a: V3, b: V3, drop: number, seed: number) => (p: Ink, st: Stage): void => {
  const n = Math.max(6, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 3));
  patch(p, st, Array.from({ length: 13 }, (_, i) => Array.from({ length: n + 1 }, (_2, j): V3 => {
    const k = j / n, t = i / 12;
    return [a[0] + (b[0] - a[0]) * k + 3 * Math.sin(k * 9 + seed), a[1] + (b[1] - a[1]) * k + 3 * Math.cos(k * 7 + seed), a[2] + (b[2] - a[2]) * k - drop * t ** 1.2];
  })), (s, t, nl) => {
    const x = Math.floor(s * n * 1.5), thin = hash(x, Math.floor(t * 9 + hash(x, 3, seed) * 5), seed), run = hash(x, 7, seed);
    if (thin < t * 0.8 - 0.12 || run < 0.1 + 0.2 * t) return null;
    const v = 0.35 + nl * 0.25 + 0.5 * hash(x, 9, seed) - 0.3 * t;
    return SAND[v > 0.8 ? 4 : v > 0.55 ? 3 : v > 0.3 ? 2 : 1];
  });
};
const pitAt = (r: number, up: number, down: number) => (x: number, y: number): number => { const d = Math.hypot(x, y); return d < r ? up - (up + down) * (1 - d / r) ** 0.8 : up * Math.exp(-(((d - r) / 24) ** 2)); };

/** 4: one claw: straight up out of the giving sand, its broad side to us, open, the light behind it. */
const claw: SkPose = {
  ...SK_STAND, x: -58, y: -84, z: -70, pitch: 0, pour: 1, back: 1, under: 0.5, hot: 1.5, t: 0.3,
  crusher: { elbow: [66, 96, 38], wrist: [70, 84, 96], way: [-0.05, -0.1, 1], part: [0.05, 1, 0.1], open: 1.15 },
  ground: pitAt(92, 15, 26), heap: [{ c: [0, 0, 0], r: 180 }],
  spray: [{ c: [0, 0, 4], r: 84, up: 92, front: 34, lean: 0.45, grains: 520, seed: 15, t: 0.22, life: 0.75, slabs: 12 }],
  sand: (p, st) => { for (const [a, b, d, s] of SHEETS4) sheet(a, b, d, s)(p, st); },
};
const SHEETS4: [V3, V3, number, number][] = [
  [[18, -34, 62], [18, 30, 74], 74, 3], [[20, -44, 118], [20, -20, 96], 96, 5], [[20, 44, 126], [20, 22, 100], 104, 7], [[14, -52, 178], [14, -46, 146], 120, 9], [[14, 62, 176], [14, 50, 140], 110, 11], [[16, 74, 206], [14, 90, 236], 130, 13], [[16, -74, 206], [14, -92, 230], 126, 15], [[24, -20, 92], [24, 24, 96], 84, 17],
];

/** 5: all of him: his fore part up, his claws thrown wide, his tail unrolled over everything. */
const whole: SkPose = {
  ...SK_STAND, x: -10, z: 60, pitch: -16, roll: 0, tail: [166, 142, 104, 54, 6, -34, -72], tailYaw: 40, bend: [0, 4, 8, 10, 10, 8, 6], hot: 1.5, under: 0.7, pour: 1, limp: 0, t: 0.55,
  feet: SK_STAND.feet.map((q, i): V3 => (i < 2 ? [q[0] + 34, q[1] * 1.04, 30] : [q[0], q[1], 0])),
  crusher: { elbow: [104, 122, 24], wrist: [122, 156, 34], way: [0.52, 0.8, 0.24], part: [-0.3, -0.14, 0.95], open: 1.25 },
  spear: { elbow: [100, -122, 24], wrist: [114, -160, 32], way: [0.56, -0.74, 0.3], part: [0.3, 0.3, 0.9], open: 1.2 },
  ground: pitAt(150, 14, 10), heap: [{ c: [0, 0, 0], r: 250 }],
  spray: [{ c: [0, 0, 2], r: 156, up: 70, front: 26, lean: 0.8, grains: 420, seed: 25, t: 0.3, life: 0.7, slabs: 14 }],
};
{
  const W = (q: V3): V3 => skWorld(whole, q);
  const S: [V3, V3, number, number][] = [];
  for (const s of [1, -1]) { S.push([W([52, s * 30, 6]), W([20, s * 60, 4]), 66, 31 + s], [W([10, s * 62, 6]), W([-34, s * 58, 6]), 62, 35 + s], [W([112, s * 150, 34]), W([128, s * 190, 60]), 84, 39 + s]); }
  whole.sand = (p, st) => { for (const [a, b, d, n] of S) sheet(a, b, d, n)(p, st); };
}

/** What of his back stands out of the sand before he is seen (the wheel lies too deep). */
const CROWN = /^(spear[A-E]|pole|rag|stone)$/;
export const SK_SCENE: ReadonlyArray<{ name: string; side: MoreSide; pose: SkPose; him: true | RegExp | false }> = [
  { name: 'relics', side: 'front', pose: relics, him: false },
  { name: 'field', side: 'front', pose: field, him: CROWN },
  { name: 'wander', side: 'front', pose: wander, him: CROWN },
  { name: 'gone', side: 'front', pose: gone, him: /^spearB$/ },
  { name: 'claw', side: 'toward', pose: claw, him: /^crusher/ },
  { name: 'whole', side: 'toward', pose: whole, him: true },
];
