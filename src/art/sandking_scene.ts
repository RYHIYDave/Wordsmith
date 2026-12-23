// THE KING OF THE OPEN DUNES' ENTRANCE: THE OLD BATTLEFIELD THAT WALKS (godot/scripts/boss_cines/sandking.gd plays it, tools/sandking_scene.ts
// bakes it). An army lies in the bowl (sandking_field.ts); his own spears, banner and stone stand among it. Then they lift their heads with no
// wind, go once round the hero, and go down; the sand runs after them; one claw comes up against the evening sun, and then all of him.
//   Each set is so many pictures from one side of the game's eye. `ground`: sand alone, laid under everybody; `things`: what stands.
import { BASE, BURIED, lagged, lump, pit, spray, track } from './sandking_moves';
import { SK_STAND, patch, skClaw, skWorld, speck } from './sandking';
import type { Ink, SkPose } from './sandking';
import { drifted } from './sandking_field';
import { hash } from './kit';
import type { MoreSide } from './sides_more';
import type { Stage } from './skin';
import type { V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
const cl01 = (v: number): number => Math.max(0, Math.min(1, v));
const sm = (v: number): number => cl01(v) ** 2 * (3 - 2 * cl01(v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const SAND = ['#5A4460', '#8C5F68', '#C48F5A', '#E0B26C', '#f0cc8c'];
const TILE = 39.191835884530846;
const deep = (z: number): V3[] => SK_STAND.feet.map((q): V3 => [q[0], q[1], z]);

export interface Set { name: string; n: number; side: MoreSide; can: { w: number; h: number; ax: number; ay: number }; him: true | false | RegExp; layer: 'things' | 'ground' | 'all'; pose: (i: number) => SkPose }
/** What of his back stands out of the sand before he is seen (the wheel lies too deep). */
const CROWN = /^(spear[A-E]|pole|rag|stone)$/;

// ---------------------------------------------------------------------------------------------
// THE ROUND: how he goes. The hero at the middle, he `ROUND` tiles off; world angles, degrees (x down the picture to the right, y to the left)
export const ROUND = 4.0, FROM = 245, TO = 275, WAYS = 64;
/** The turn of his way for every length of 100 he goes (his painter's left is the world's right). */
const BEND = -(100 / (ROUND * TILE)) / D;

/** THE SWELL he pushes: a steep face before, its long back behind, the ground after it sunk and soft and gone in two lengths; `k` how much. */
const swell = (k: number, run: number, bend = BEND) => (X: number, Y: number): number => {
  const R = 100 / (bend * D || 1e-6);
  // (its way bent: how far along the arc a place lies, and how far to its side)
  const a = Math.atan2(X * Math.sign(R), (R - Y) * Math.sign(R)), x = R * a, y = (Math.abs(R) - Math.hypot(X, R - Y)) * Math.sign(R);
  if (Math.abs(a) > 2.6) return 0;
  const n1 = lump((x + run) / 26, y / 22, 5) - 0.5, n2 = lump((x + run) / 9 + 30, y / 8, 6) - 0.5;
  const face = 62 - (y / 62) ** 2 * 34 + 9 * n1, broad = Math.exp(-((y / (50 + 0.1 * Math.max(0, 40 - x))) ** 4));
  const back = x < face ? sm((face - x) / 17) * Math.exp(-((Math.max(0, face - 16 - x) / 78) ** 1.6)) : 0;
  let z = 35 * broad * back * (1 + 0.34 * n1 + 0.12 * n2);
  const old = sm((-34 - x) / 40) * sm((x + 330) / 230);
  z += old * (-8.5 * Math.exp(-((y / (30 + 6 * n1)) ** 2)) + (3.4 + 5 * n1) * Math.exp(-(((Math.abs(y) - 50 - 16 * n1) / 15) ** 2)) + 2.6 * n2 * Math.exp(-((y / 60) ** 2)));
  return z * k;
};
/** Grains: running down the face of it, and in from the lips behind. */
const running = (k: number, run: number, turn: number) => (p: Ink, st: Stage, g: (x: number, y: number) => number): void => {
  const c = Math.cos(turn), s = Math.sin(turn);
  for (let i = 0; i < 250 * k; i++) {
    const y = (hash(i, 1, 31) - 0.5) * 118, u = (hash(i, 2, 31) + run / 90 * (0.6 + hash(i, 3, 31))) % 1;
    const x = 58 - (y / 62) ** 2 * 34 - 16 + 36 * u + 8 * (hash(i, 4, 31) - 0.5), X = x * c - y * s, Y = x * s + y * c, big = hash(i, 5, 31);
    speck(p, st, [X, Y, g(X, Y) + 1 + 3 * Math.sin(u * 3.1)], SAND[big > 0.86 ? 1 : big > 0.5 ? 3 : 4], big > 0.93 ? 4 : 2);
  }
};
const going = (yaw: number, k: number, run: number, P: Partial<SkPose> = {}): SkPose => {
  const w = swell(k, run), c = Math.cos(yaw * D), s = Math.sin(yaw * D);
  return {
    ...BASE, feet: deep(-300), alive: false, pour: 0, x: 34 * c, y: 34 * s, yaw, z: mix(-50, -40, k), pitch: -2 + 5 * k, roll: 15 * k, limp: mix(1, 0.1, k), t: run / 210,
    ground: (x, y) => w(x * c + y * s, -x * s + y * c), heap: [{ c: [-70 * c + 20 * s, -70 * s - 20 * c, 0], r: 285 }], sand: running(k, run, yaw * D), ...P,
  };
};
const yawOf = (world: number): number => -world;
const CAN = { w: 760, h: 560, ax: 380, ay: 320 };

/** They stand as the rest stand; then the banner lifts, the poles shiver, the ground rises under them (LIFT pictures). */
export const LIFT = 16;
const FEET = drifted([[34 - 22, -30, 20, 7], [34 + 22, -22, 18, 6], [34 - 8, 30, 20, 7], [34 + 20, 36, 26, 8], [34 - 34, 34, 17, 5], [34 - 34, -34, 18, 6]]);
const lifting = (i: number): SkPose => {
  const u = i / (LIFT - 1), k = sm((u - 0.42) / 0.58), shiver = sm((u - 0.18) / 0.2) * (1 - 0.6 * k), j = (n: number): number => (hash(i, n, 93) - 0.5) * 2 * shiver;
  const P = going(yawOf(FROM + 90), k * 0.86, i * 3 * k, { limp: 1 - 0.95 * sm(u / 0.5), roll: 13 * k + 1.6 * j(1), pitch: -2 + 5 * k - 5 * sm((u - 0.3) / 0.2) * (1 - k) + j(2), z: -50 + 9 * k, t: 0.4 + u * 1.5 });
  // (at first the drifts at their feet, as every other thing there has)
  const g = P.ground!, a = yawOf(FROM + 90) * D, c = Math.cos(a), s = Math.sin(a), stay = 1 - sm(k * 1.6);
  return { ...P, ground: (x, y) => g(x, y) + (stay > 0 ? stay * FEET(x * c + y * s, -x * s + y * c) : 0) };
};
/** Going round: the k-th of its ways (world angle he goes along: k of WAYS). */
const round = (i: number): SkPose => going(yawOf((i * 360) / WAYS), 1, i * 23, { t: i * 0.21 });
/** Down, all together, nose first; the last spear's tip last. */
export const DOWN = 13;
export const LAST_WAY = TO + 62;
const downing = (i: number): SkPose => {
  const u = i / (DOWN - 1), k = 1 - sm(u / 0.75), a = yawOf(LAST_WAY);
  return going(a, k, 900 + i * 14 * k, { z: mix(-40, -176, sm(u) * 0.35 + u * 0.65), pitch: 3 + 15 * sm(u * 1.4), roll: 15 * k, limp: 0.1 + 0.8 * u, t: 3 + u, heap: k > 0.03 ? [{ c: [-70 * Math.cos(a * D), -70 * Math.sin(a * D), 0], r: 285 }] : [] });
};

/** THE FUNNEL where they went down: it deepens, its rim eats outward, the sand going round and in. */
export const FUNNEL = 18;
const bowl = (k: number, t: number) => (x: number, y: number): number => {
  const d = Math.hypot(x, y), a = Math.atan2(y, x), r = 40 + 86 * k + 26 * (lump(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9, 7) - 0.5);
  if (d > r * 1.5) return 0;
  // (no rings and no spokes: lumps of it, long the way they slide, round and in)
  const u = (a * 1.0 + 1.5 * Math.log(1 + d / 22) + t * 1.3) * 26, v = d + t * 60;
  const step = (8 * (lump(u / 13 + 60, v / 10 + 9, 7) - 0.5) + 5 * (lump(u / 5 + 90, v / 5 + 9, 9) - 0.5)) * sm(d / 22) * sm((r - d) / 16);
  return (d < r ? -47 * k * (1 - d / r) ** 0.9 - 9 * k * Math.exp(-((d / 13) ** 2)) + step * k : 0) + (7 * k + 3 * k * lump(a * 4 + 20, d / 20, 8)) * Math.exp(-(((d - r) / 13) ** 2));
};
const swirl = (k: number, t: number) => (p: Ink, st: Stage, g: (x: number, y: number) => number): void => {
  // (its throat, dark)
  for (let i = 0; i < 150 * k; i++) { const q = hash(i, 8, 43), r = 17 * k * Math.sqrt(q), b = hash(i, 9, 43) * TAU + t * 2, x = Math.cos(b) * r, y = Math.sin(b) * r; speck(p, st, [x, y, g(x, y) + 0.8], SAND[q < 0.5 ? 0 : 1], 4); }
  for (let i = 0; i < 330; i++) {
    const life = (hash(i, 1, 41) + t * (0.7 + 0.9 * hash(i, 2, 41))) % 1, r = (18 + 112 * k) * (1 - life) ** 0.8 + 6, a = hash(i, 3, 41) * TAU + 2.6 * life + 0.7, big = hash(i, 4, 41);
    for (let q = 0; q < 3; q++) { const b = a - q * 2.6 / (r + 8), x = Math.cos(b) * (r + q * 1.2), y = Math.sin(b) * (r + q * 1.2); speck(p, st, [x, y, g(x, y) + 1.2], SAND[big > 0.8 ? 1 : big > 0.4 ? 3 : 4], big > 0.95 && !q ? 4 : 2); }
  }
};
const funnel = (i: number): SkPose => {
  const k = sm(Math.min(1, (i + 1) / 12)), t = i / 20;
  return { ...BASE, feet: deep(-900), z: -900, alive: false, pour: 0, ground: bowl(k, t), heap: [{ c: [0, 0, 0], r: 205 }], sand: swirl(k, t) };
};

// ---------------------------------------------------------------------------------------------
// THE CLAW. The pit at the origin; his body under it, behind its middle
const AT = { x: -66, y: -92 };
const SHEET = (a: V3, b: V3, drop0: number, seed: number, t: number, g: (x: number, y: number) => number) => (p: Ink, st: Stage): void => {
  const drop = Math.min(drop0, Math.min(a[2], b[2]) - g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + 2);
  if (drop < 8) return;
  const n = Math.max(6, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 3));
  patch(p, st, Array.from({ length: 13 }, (_, i) => Array.from({ length: n + 1 }, (_2, j): V3 => { const k = j / n, q = i / 12; return [a[0] + (b[0] - a[0]) * k + 3 * Math.sin(k * 9 + seed), a[1] + (b[1] - a[1]) * k + 3 * Math.cos(k * 7 + seed), a[2] + (b[2] - a[2]) * k - drop * q ** 1.2]; })), (s, q, nl) => {
    const x = Math.floor(s * n * 1.5), fall = Math.floor(q * 9 - t * 22 + hash(x, 3, seed) * 5), run = hash(x, 7, seed);
    if (hash(x, fall, seed) < q * 0.86 - 0.12 || run < 0.1 + 0.2 * q) return null;
    const v = 0.4 + nl * 0.25 + 0.5 * hash(x, 9, seed) - 0.34 * q;
    return SAND[v > 0.8 ? 4 : v > 0.55 ? 3 : v > 0.3 ? 2 : 1];
  });
};
/** From every edge of the claw and its arm, sand coming down. */
const offClaw = (P: SkPose, much: number, t: number) => (p: Ink, st: Stage, g: (x: number, y: number) => number): void => {
  const at = (r: number): V3 => skClaw(P, 'crusher', r), w = skWorld(P, P.crusher.wrist);
  const spread = P.crusher.open * 0.52;
  for (const s of [1, -1]) for (const [q0, q1, d, n] of [[0.2, 0.42, 96, 1], [0.46, 0.66, 120, 2], [0.72, 0.95, 132, 3]] as const) {
    const J = (q: number): V3 => { const m = at(60 + 124 * q); return [m[0], m[1] + s * (24 + 150 * q * Math.sin(spread)) * (1 - 0.18 * q), m[2] - 40 * q * (1 - Math.cos(spread))]; };
    SHEET(J(q0), J(q1), d * much, 50 + n + (s > 0 ? 9 : 0), t, g)(p, st);
  }
  // (off the palm's two ends and the thorns of the arm, not before the arm itself)
  for (const q of [1, -1]) {
    SHEET([w[0] + 18, w[1] + q * 34, w[2] + 52], [w[0] + 22, w[1] + q * 60, w[2] + 74], 150 * much, 71 + q, t, g)(p, st);
    SHEET([w[0] + 20, w[1] + q * 26, w[2] - 14], [w[0] + 20, w[1] + q * 48, w[2] - 8], 80 * much, 75 + q, t, g)(p, st);
  }
};
export const RISE = 9, HOLD = 8, CLAW = RISE + HOLD;
const armUp = { elbow: [96, 98, 60] as V3, wrist: [76, 92, 128] as V3, way: [0.02, -0.02, 1] as V3, part: [0.05, 1, 0.06] as V3 };
const clawAt = track([
  { f: 0, p: { ...AT, z: -190, pitch: 0, feet: deep(-300), hot: 1.5, under: 0.5, pour: 0, crusher: { ...armUp, open: 0 }, tail: BURIED } },
  { f: 3, e: 'out', p: { z: -26, crusher: { open: 0.1 } } },
  { f: 6, e: 'out', p: { z: 24, crusher: { open: 0.8 } } },
  { f: RISE, e: 'out', p: { z: 17, crusher: { open: 1.2 } } },
  { f: CLAW, e: 'lin', p: { z: 16, crusher: { open: 1.12 } } },
]);
/** The sand over him heaved up, broken where the arm comes through. */
const dome = (k: number) => (x: number, y: number): number => {
  const n = lump(x / 24 + 9, y / 24 + 9, 12) - 0.5, hole = Math.hypot(x, y);
  // (and heaped up round the root of the arm, higher before it: it comes up out of the sand, not off the top of it)
  const along = Math.max(0, Math.min(1, (6 - y) / 52)), root = Math.hypot(x - 52 + 8 * along, y - 6 + 52 * along), m = lump(x / 13 + 9, y / 13 + 9, 18) - 0.5;
  const heap = 66 * k * Math.exp(-((Math.hypot(x + 50, y + 62) / 128) ** 3)) * (1 + 0.42 * n);
  return Math.max(heap - 34 * k * Math.exp(-((hole / 50) ** 2)), 96 * k * Math.exp(-((root / 60) ** 2.4)) * (1 + 0.34 * m));
};
const claw = (i: number): SkPose => {
  const P = { ...clawAt(i), arm: 2, back: 1, t: i / 20 }, k = sm(i / 5), ground = dome(k);
  return { ...P, ground, heap: [{ c: [-34, -40, 0], r: 250 }], sand: offClaw(P, i < 4 ? 0.7 : 1, i / 20),
    spray: [spray(i * 1.5, 1, { c: [0, 0, 6], r: 60, up: 250, front: 60, lean: 0.34, grains: 520, seed: 15, wall: 0.7, life: 0.62 }), spray(i * 1.5, 1, { c: [-120, 0, 4], r: 70, up: 210, front: 1, lean: 0, grains: 0, seed: 17, slabs: 11, life: 0.02 }), spray(i * 1.5, 4, { c: [0, 0, 4], r: 84, up: 90, front: 30, lean: 0.6, grains: 200, seed: 16, life: 0.5 })] };
};

// ---------------------------------------------------------------------------------------------
// ALL OF HIM: out of the heap behind his claw; his legs take hold; his tail unrolls over everything; the claw is set down

export const WHOLE = 46, SET = 41, NAMED = 22;
const wide = { elbow: [104, 122, 24] as V3, wrist: [122, 156, 34] as V3, way: [0.52, 0.8, 0.24] as V3, part: [-0.3, -0.14, 0.95] as V3 };
const spearOut = { elbow: [100, -122, 24] as V3, wrist: [114, -160, 32] as V3, way: [0.56, -0.74, 0.3] as V3, part: [0.3, 0.3, 0.9] as V3, open: 1.2 };
const wholeAt = track([
  { f: 0, p: { ...AT, z: 16, pitch: -8, hot: 1.5, under: 0.9, pour: 1, tail: BURIED, crusher: { ...armUp, open: 1.12 }, spear: { elbow: [110, -70, 4], wrist: [150, -52, 0], way: [1, 0.1, 0], open: 0 } } },
  { f: 3, e: 'in', p: { z: 34, pitch: -26 } },
  { f: 8, e: 'out', p: { z: 82, pitch: -34, crusher: { ...armUp, wrist: [96, 118, 116], way: [0.2, 0.5, 0.84], open: 1.3 }, spear: { ...spearOut, way: [0.3, -0.5, 0.8] }, tail: [206, 198, 190, 178, 162, 144, 124] } },
  { f: 15, p: { z: 58, pitch: -16, crusher: { ...wide, open: 1.25 }, spear: spearOut, tail: [160, 142, 118, 92, 66, 40, 10], tailYaw: 22 } },
  { f: 21, e: 'out', p: { z: 62, pitch: -15, tail: [132, 108, 78, 46, 18, -16, -64], tailYaw: 26, under: 0.6 } },
  { f: 25, p: { tail: [138, 114, 82, 46, 12, -26, -74], hot: 1.7 } },
  { f: 34, p: { z: 60, pitch: -14, tail: [136, 112, 80, 46, 14, -22, -70], hot: 1.4 } },
  { f: 38, p: { z: 64, pitch: -20, crusher: { elbow: [92, 116, 60], wrist: [104, 132, 104], way: [0.55, 0.12, 0.82], part: [-0.5, 0.75, 0.3], open: 1.2 }, spear: { ...SK_STAND.spear, wrist: [140, -146, 6] }, under: 0.3 } },
  { f: SET - 1, e: 'in', p: { z: 40, pitch: 6, crusher: { elbow: [114, 108, 16], wrist: [148, 138, 2], way: [0.99, -0.12, -0.1], part: [0.1, 0.94, 0.3], open: 0.7 }, tail: [128, 104, 74, 42, 10, -28, -68], tailYaw: 8, pour: 0.6 } },
  { f: SET + 1, e: 'lin', p: { z: 38, pitch: 3 } },
  { f: WHOLE - 1, p: { ...SK_STAND, ...AT, t: 0, bend: [0, 0, 0, 0, 0, 0, 0], under: 0, crusher: SK_STAND.crusher, spear: SK_STAND.spear } },
]);
const feetAt = (P: SkPose, f: number): V3[] => SK_STAND.feet.map((r, i): V3 => {
  const home: V3 = [AT.x + r[0], AT.y + r[1], 0], air = skWorld(P, [r[0] * 1.05 + 9 * Math.sin(f * 0.95 + i * 2.1), r[1] * 0.96, -52 + 10 * Math.cos(f * 0.95 + i * 2.1)]);
  // (one after another they come over the edge and take hold)
  const k = sm((f - 7 - i * 1.1) / 5);
  return [mix(air[0], home[0], k), mix(air[1], home[1], k), Math.max(k > 0.99 ? 0 : -400, mix(air[2], 0, k) + 34 * k * (1 - k))];
});
const whole = (i: number): SkPose => {
  const f = i, P0 = lagged(wholeAt, f, f < 9 ? 0 : 0.35), P = { ...P0, feet: feetAt(P0, f), t: i / 20, arm: mix(2, 1, sm((f - 2) / 12)) };
  const gone = sm((f - 30) / 13), fall = 1 - sm(f / 5), hole0 = pit(AT.x + 20, AT.y + 20, 128, 26, 17, sm(f / 4) * (1 - gone)), hole = (x: number, y: number): number => { const z = hole0(x + 26 * (lump(x / 34 + 9, y / 34 + 9, 14) - 0.5), y + 26 * (lump(x / 34 + 40, y / 34 + 9, 15) - 0.5)); return z * (z > 0 ? 0.35 + 1.1 * lump(x / 21 + 9, y / 21 + 9, 16) : 1); }, was = dome(fall);
  const W = (q: V3): V3 => skWorld(P, q), much = sm(f / 6) * (1 - sm((f - 26) / 14));
  const hit = skClaw({ ...P, ...{ feet: P.feet } }, 'crusher', 146);
  return { ...P, ground: (x, y) => hole(x, y) + (fall > 0.01 ? was(x, y) : 0), heap: gone < 0.98 || f < 6 ? [{ c: [AT.x + 20, AT.y + 20, 0], r: 250 }] : [],
    sand: much < 0.05 ? undefined : (p, st, g) => { let n = 80; for (const s of [1, -1]) for (const [a, b, d] of [[[56, s * 30, 6], [22, s * 60, 4], 66], [[14, s * 62, 6], [-36, s * 58, 6], 70], [[112, s * 150, 34], [130, s * 192, 58], 90]] as [V3, V3, number][]) SHEET(W(a), W(b), d * much, n++, i / 20, g)(p, st); },
    spray: [
      spray(f * 1.5, 1, { c: [AT.x + 24, AT.y + 24, 4], r: 128, up: 230, front: 58, lean: 0.34, grains: 560, seed: 25, wall: 1, life: 0.6 }),
      spray(f * 1.5, 1, { c: [AT.x - 120, AT.y, 4], r: 110, up: 220, front: 1, lean: 0, grains: 0, seed: 26, slabs: 14, life: 0.02 }),
      spray(f * 1.5, 12, { c: [AT.x - 90, AT.y - 40, 0], r: 40, up: 110, front: 70, lean: 0.6, grains: 90, seed: 27, slabs: 4, life: 0.45 }),
      spray(f * 1.5, SET * 1.5, { c: [hit[0], hit[1], 0], r: 62, up: 120, front: 52, lean: 0.9, grains: 300, seed: 28, slabs: 10, life: 0.5 }),
    ] };
};
const BIG = { w: 1040, h: 820, ax: 500, ay: 560 };

export const SK_SCENE: ReadonlyArray<Set> = [
  // (as he is seen from afar, before anything: his own things among the rest)
  { name: 'still', n: 1, side: 'front', can: CAN, him: CROWN, layer: 'things', pose: lifting },
  { name: 'stillG', n: 1, side: 'front', can: CAN, him: false, layer: 'ground', pose: lifting },
  { name: 'lift', n: LIFT, side: 'front', can: CAN, him: CROWN, layer: 'things', pose: lifting },
  { name: 'liftG', n: LIFT, side: 'front', can: CAN, him: false, layer: 'ground', pose: lifting },
  { name: 'round', n: WAYS, side: 'front', can: CAN, him: CROWN, layer: 'things', pose: round },
  { name: 'roundG', n: WAYS, side: 'front', can: CAN, him: false, layer: 'ground', pose: round },
  { name: 'down', n: DOWN, side: 'front', can: CAN, him: CROWN, layer: 'things', pose: downing },
  { name: 'downG', n: DOWN, side: 'front', can: CAN, him: false, layer: 'ground', pose: downing },
  { name: 'funnel', n: FUNNEL, side: 'front', can: CAN, him: false, layer: 'ground', pose: funnel },
  { name: 'claw', n: CLAW, side: 'toward', can: BIG, him: /^crusher/, layer: 'all', pose: claw },
  { name: 'whole', n: WHOLE, side: 'toward', can: BIG, him: true, layer: 'all', pose: whole },
];
