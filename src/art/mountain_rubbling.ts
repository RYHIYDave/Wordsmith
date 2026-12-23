// THE RUBBLING PAINTED AGAIN (floors 6 and 8; behind MOUNTAIN_SMALL_ANEW, off). WHAT IT IS stays (rubbling2_sculpt.ts, his yes of 11 Dec): a
// fist-sized stone mite built of the quarry's chips, its spark under a lid hinged at the back, two shards for mandibles, six splinter legs;
// it lies as a pile until it is woken; it bites at 0.42 s, 0.408 tiles on; it bursts into its chips.
// WHAT WAS WRONG: a small crab of the ground's own colour. NOW: CUT STONE. A heap of square blocks and splinters laid askew, blazing on top
// and blue on their sides, black cracks between that open and shut as it runs, three splinters standing up out of its back; its legs are
// wedges, thick at the hip, and short, so that the heap is what is seen. Where it bites, the grindstone's sparks.
import { WORLD, turned } from './dead_solid';
import { Body, TILE, X, add, clamp, hash, keyed, lerp, mul, smooth } from './mountain_solid';
import type { Clip, Fr, M, Pose, V3 } from './mountain_solid';

const REST: Pose = { x: 0, h: 9, pitch: 3, roll: 0, twist: 0, gape: 0.1, lid: 0.06, spark: 0.55, eyes: 1, lift: 0, reach: 0, ph: 0, run: 0, pile: 0, burst: -1, sparks: -1 };
/** Its blocks: middle, half-lengths, how they lie (pitch, roll, twist), what of, how tapered. */
interface Block { c: V3; r: V3; a: V3; m: M; t: number; k?: number }
const BLOCKS: readonly Block[] = [
  { c: [-6.5, 0.6, 1.2], r: [5.8, 7.4, 4.4], a: [-9, 4, 9], m: X.stone, t: 0.86 },
  { c: [0.6, 6.8, 0.4], r: [6, 3.3, 4.2], a: [4, 16, -8], m: X.stone, t: 0.8, k: -0.03 },
  { c: [0.2, -6.9, 0.8], r: [6.4, 3.4, 4.4], a: [3, -14, 7], m: X.ochre, t: 0.8 },
  { c: [-10.8, -4.6, 0], r: [2.6, 3, 3.2], a: [-24, -10, 30], m: X.slate, t: 0.7 },
  { c: [-6.4, 3.4, 8], r: [2.9, 2.7, 5.4], a: [-26, 12, 28], m: X.stone, t: 0.42, k: 0.03 },
  { c: [-5, -3.8, 7], r: [3.1, 2.4, 4.4], a: [-14, -20, -18], m: X.shard, t: 0.36 },
  { c: [-11.4, 2.6, 4.4], r: [2.2, 2, 3.8], a: [-46, 10, 10], m: X.ochre, t: 0.3 },
  { c: [6, 0, -3], r: [5.4, 5.6, 1.9], a: [-4, 0, 3], m: X.slate, t: 0.9 },
];
const LID: Block = { c: [6.4, 0, 1.4], r: [7, 6.6, 2.7], a: [0, 0, -4], m: X.stone, t: 0.78, k: 0.05 };
const HINGE: V3 = [-1.2, 0, 4.2];
const HIPS: readonly V3[] = [[6, 5.6, -1.4], [0, 7.6, -1.4], [-6.4, 6.4, -1.4], [6, -5.6, -1.4], [0, -7.6, -1.4], [-6.4, -6.4, -1.4]];
const FEET: readonly V3[] = [[12.4, 9.6, 0], [0.6, 14.2, 0], [-11.6, 11, 0], [12.4, -9.6, 0], [0.6, -14.2, 0], [-11.6, -11, 0]];
const STRIDE = 2 * TILE * (1 / 3) * 0.5;

/** Where a chip of it is when it is no longer whole: flung (`t` seconds since it burst), or lying in its pile. */
function flung(F: Fr, i: number, half: V3, t: number, a0: V3): Fr {
  const a = hash(i, 1, 41) * Math.PI * 2, out = 34 + 46 * hash(i, 2, 41), up = 62 + 70 * hash(i, 3, 41), g = 330;
  const low = Math.min(...half) * 0.9 + 0.3, dir: V3 = [Math.cos(a) * 0.8 - 0.35 + a0[0], Math.sin(a) + a0[1], 0];
  // (up, down; one short hop; then it lies)
  const land = (up + Math.sqrt(up * up + 2 * g * Math.max(0, F.o[2] - low))) / g, hop = 0.13;
  const t1 = Math.min(t, land + hop), z = t < land ? F.o[2] + up * t - (g * t * t) / 2 : t < land + hop ? low + 5 * Math.sin((Math.PI * (t - land)) / hop) : low;
  const o = add([F.o[0], F.o[1], Math.max(low, z)], dir, out * (t1 < land ? t1 : land + (t1 - land) * 0.4));
  const turn = Math.min(t1, land) * (420 + 500 * hash(i, 4, 41)), k = clamp(t / land);
  // (it comes to lie on its broadest side)
  const flat = half[2] > half[0] * 1.2 ? 90 : 0;
  return { ...turned(WORLD, [0, 0, 0], lerp(turn, flat, k >= 1 ? 1 : k * k), (1 - k) * turn * 0.4 + 4, hash(i, 5, 41) * 360), o };
}
const PILED: readonly V3[] = [[-4.5, 0.5, 3.6], [2, 6, 3], [2.4, -5.6, 3], [-9.6, -4, 2.4], [-3, 1.6, 8.8], [-7.6, 5.2, 2.4], [-10.6, 1.4, 2.6], [5.6, 0.4, 1.8]];
const PILED_A: readonly V3[] = [[-14, 9, 24], [12, 20, -34], [16, -18, 40], [10, -20, 60], [78, 8, 50], [84, 0, -40], [70, 20, 100], [0, 4, 20]];
const LID_PILED: V3 = [4.4, 0, 6], LID_PILED_A: V3 = [12, 8, 34];
const between = (A: Fr, B: Fr, k: number): Fr => {
  if (k <= 0) return A; if (k >= 1) return B;
  const v = (p: V3, q: V3): V3 => add(mul(p, 1 - k), q, k), n = (p: V3): V3 => mul(p, 1 / Math.max(0.2, Math.hypot(...p)));
  return { o: v(A.o, B.o), x: n(v(A.x, B.x)), y: n(v(A.y, B.y)), z: n(v(A.z, B.z)) };
};

function build(P: Pose): Body {
  const o = new Body(), spread = 1 + P.gape * 0.34;
  const F = turned(WORLD, [P.x, 0, P.h], P.pitch, P.roll, P.twist), burst = P.burst >= 0, whole = !burst;
  const place = (b: Block, i: number): Fr => {
    const A = turned(F, [b.c[0] * spread, b.c[1] * spread, b.c[2] * (1 + P.gape * 0.22)], b.a[0] + P.gape * 9 * (hash(i, 7) - 0.5), b.a[1], b.a[2]);
    if (burst) return flung(A, i, b.r, P.burst, [0, 0, 0]);
    const k = smooth(P.pile * 1.5 - 0.5 * hash(i, 8));
    return P.pile > 0 ? between(A, { ...turned(WORLD, [0, 0, 0], PILED_A[i][0], PILED_A[i][1], PILED_A[i][2]), o: add(PILED[i], [0, 0, 7 * Math.sin(Math.PI * k) * (P.pile < 1 ? 1 : 0)]) }, k) : A;
  };
  // THE BLACK in its cracks, and its spark in it
  if (whole && P.pile < 0.75) {
    const s = 1 - smooth(P.pile / 0.75);
    o.next(); o.ball(F, [-0.5, 0, 0.6], [9 * s, 7.4 * s, 4.2 * s], X.void, 9, 5);
    if (P.spark > 0.05) { o.next(0.1 * P.spark); o.ball(F, [5.4, 0, 1], [3.6 * s, 3.6 * s, 2.3 * s], X.ember, 7, 4); }
  }
  if (whole && P.spark > 0.05) {
    const at = add(F.o, add(add(mul(F.x, 6), F.z, 2.4), F.y, 0));
    o.fires.push({ p: at, r: 11 + 7 * P.lid, k: P.spark * (0.35 + 0.65 * P.lid), mute: true });
    o.shines.push({ p: at, r: 3 + 5 * P.lid * P.spark, color: '#ff6a5c', a: clamp(0.12 + 0.4 * P.spark * P.lid) });
  }
  BLOCKS.forEach((b, i) => { o.next(b.k ?? 0); o.box(place(b, i), [0, 0, 0], b.r, b.m, b.t); });
  // THE LID, hinged at its back: the broadest stone of all; its lip chipped to teeth
  {
    const h = turned(F, HINGE, -P.lid * 62, 0, 0);
    let L = turned(h, LID.c, LID.a[0], LID.a[1], LID.a[2]);
    if (burst) L = flung(L, 11, LID.r, P.burst, [0, 0, 0]);
    else if (P.pile > 0) L = between(L, { ...turned(WORLD, [0, 0, 0], ...LID_PILED_A), o: add(LID_PILED, [0, 0, 9 * Math.sin(Math.PI * smooth(P.pile))]) }, smooth(P.pile));
    o.next(LID.k); o.box(L, [0, 0, 0], LID.r, LID.m, LID.t);
    o.next(0.02); o.box(L, [-1.6, -1, LID.r[2] + 0.9], [3, 3.6, 1], X.ochre, 0.7);
    for (const y of [-4.4, 0, 4.4]) { o.next(0.06); o.box(turned(L, [6.4, y, -2.4], 180, 0, 0), [0, 0, 0], [1.5, 1.7, 2], X.stone, 0.1); }
  }
  // ITS EYES, two points of the same fire in the black under the lid
  if (whole && P.eyes > 0.3 && P.pile < 0.6) for (const y of [-1, 1]) {
    const p = add(add(add(F.o, F.x, 13.2), F.y, y * 3), F.z, 0.6);
    o.mark(p, X.eye, P.eyes > 1.1 ? 4 : 2, 2, 1, 3.2);
    o.shines.push({ p, r: 2, color: '#ff4f8a', a: 0.4 });
  }
  // ITS MANDIBLES
  for (const y of [-1, 1]) {
    const i = 12 + y, a: V3 = [8.6, y * 6, -2.6], open = P.lid * 5;
    o.next(0.08);
    if (burst || P.pile > 0.5) { const f = burst ? flung({ ...F, o: add(add(add(F.o, F.x, a[0]), F.y, a[1]), F.z, a[2]) }, i, [4, 1.3, 1.2], P.burst, [0.5, 0, 0]) : { ...turned(WORLD, [0, 0, 0], 0, 0, y * 60), o: [8, y * 8, 1.2] as V3 }; o.box(f, [0, 0, 0], [3.8, 1.3, 1.2], X.slate, 0.4); }
    else { const at = (p: V3): V3 => add(add(add(F.o, F.x, p[0]), F.y, p[1]), F.z, p[2]); o.rod([at(a), at([13.4, y * (6.4 + open), -2.6]), at([17.6, y * (1.4 + open), -3])], [1.9, 1.7, 0.3], X.slate, 4); }
  }
  // ITS LEGS: wedges of stone, thick at the hip
  HIPS.forEach((hp, i) => {
    const sd = i < 3 ? 1 : -1;
    o.next(i % 2 ? -0.03 : 0.03);
    const hip = add(add(add(F.o, F.x, hp[0]), F.y, hp[1]), F.z, hp[2]);
    if (burst || P.pile > 0.6) {
      const f = burst ? flung({ ...F, o: hip }, 20 + i, [5, 1.7, 1.5], P.burst, [0, sd * 0.4, 0]) : { ...turned(WORLD, [0, 0, 0], 0, 10, 40 + i * 57), o: [FEET[i][0] * 0.62, FEET[i][1] * 0.62, 1.5] as V3 };
      o.box(f, [0, 0, 0], [4.8, 1.6, 1.5], i % 3 ? X.stone : X.slate, 0.55);
      return;
    }
    const on = i % 2 === (i < 3 ? 0 : 1) ? 0 : 0.5, q = (((P.ph + on) % 1) + 1) % 1;
    let ft: V3 = [FEET[i][0] + P.x * (i % 3 === 0 ? P.reach : 0), FEET[i][1], 0];
    if (P.run > 0) { const m = q < 0.5 ? lerp(0.5, -0.5, q * 2) : lerp(-0.5, 0.5, smooth(q * 2 - 1)); ft = [ft[0] + m * STRIDE * P.run, ft[1], q < 0.5 ? 0 : 5.5 * Math.sin((q * 2 - 1) * Math.PI) * P.run]; }
    const fore = i % 3 === 0 ? 1 : 0.35;
    ft = add(ft, [P.x * (1 - (i % 3 === 0 ? P.reach : 0)), 0, 0]);
    ft = [ft[0], ft[1], ft[2] + P.lift * (i % 3 === 0 ? 1 : 0) + Math.max(0, P.lift - 6) * 0.9 * (fore < 1 ? 1 : 0)];
    const mid = add(mul(add(hip, ft), 0.5), [0, sd * 2.2, 4.4 + 0.12 * P.lift]);
    o.rod([hip, mid], [2.5, 2.1], i % 3 === 1 ? X.ochre : X.stone, 4);
    o.next(-0.02);
    o.rod([add(mid, [0, 0, 0.6]), ft], [2.2, 0.5], i % 3 === 1 ? X.slate : X.stone, 4);
  });
  // THE GRINDSTONE'S SPARKS where its jaws meet the stone: thrown fans of short dashes, each its own way, falling
  if (P.sparks >= 0 && P.sparks < 1) for (let i = 0; i < 22; i++) {
    const t = P.sparks * 0.2, a = (hash(i, 1, 5) - 0.5) * 3.4, v = 90 + 170 * hash(i, 2, 5), up = 40 + 150 * hash(i, 3, 5);
    if (hash(i, 4, 5) < P.sparks * 0.9) continue;
    for (let j = 0; j < 3; j++) { const u = Math.max(0, t - j * 0.006), p: V3 = [P.x + 13 + Math.cos(a) * v * u, Math.sin(a) * v * u, 3 + up * u - 420 * u * u]; if (p[2] > 0) o.mark(p, X.eye, j === 0 ? 6 : 5 - j - (P.sparks > 0.5 ? 1 : 0), 1, 1, 99); }
  }
  if (P.sparks >= 0 && P.sparks < 0.5) o.shines.push({ p: [P.x + 13, 0, 4], r: 13, color: '#ffb050', a: 0.6, always: true });
  if (burst && P.burst > 0.5) o.rimless = true;
  return o;
}

const AHEAD = 0.408 * TILE;
const idle = (f: number): Pose => { const a = (f / 8) * Math.PI * 2; return { ...REST, h: 9 + Math.sin(a) * 0.5, gape: 0.1 + 0.16 * Math.max(0, Math.sin(a)), lid: 0.06 + 0.16 * Math.max(0, Math.sin(a * 2 - 1)), roll: Math.sin(a) * 2, spark: 0.5 + 0.3 * Math.max(0, Math.sin(a * 2 - 1)) }; };
const walk = (f: number): Pose => { const p = f / 8, a = p * Math.PI * 2; return { ...REST, run: 1, ph: p, h: 8.6 + Math.abs(Math.sin(a)) * 1.9, pitch: 6 + 5 * Math.cos(a * 2), roll: Math.sin(a) * 6, twist: Math.sin(a + 0.6) * 5, gape: 0.1 + 0.75 * Math.abs(Math.sin(a)), lid: 0.05 + 0.22 * Math.abs(Math.sin(a)), spark: 0.75 }; };
// (THE BITE: down on its back legs, the whole heap opening like a trap, held shaking; a leap with everything forward; SHUT, blocks jarred
// together, on the game's 12.6th picture; a skid back)
const bite = keyed(idle(0), [
  [0, {}], [3, { h: 6.6, pitch: 10, gape: 0.05, x: -1 }, 'out'], [7, { x: -6, h: 12.5, pitch: -34, lid: 1.15, gape: 0.9, spark: 1.5, eyes: 1.3, lift: 9 }, 'out'], [10, { x: -7, pitch: -38, lid: 1.25, h: 12 }, 'lin'],
  [11.4, { x: 5, h: 17, pitch: -8, lift: 12, lid: 1.2 }, 'in'], [12.6, { x: AHEAD + 1, h: 6.4, pitch: 20, lid: 0, gape: 0, lift: 0, spark: 1, eyes: 1 }, 'lin'], [14, { x: AHEAD + 1.5, h: 6 }], [16, { x: AHEAD - 1, h: 8.4, pitch: 8, gape: 0.7 }, 'out'],
  [19, { x: AHEAD / 2, h: 12, lift: 4, pitch: -4, gape: 0.3 }], [22, { x: 0, h: 7.4, lift: 0, pitch: 6, gape: 0.6 }, 'in'], [25, { ...idle(0) }],
]);
const reel = keyed(idle(0), [[0, {}], [1, { x: -5, h: 12, pitch: -26, roll: 16, lid: 0.7, gape: 1.4, spark: 1.4, lift: 6 }, 'snap'], [3, { x: -7, h: 10.5, roll: 10, gape: 1.1 }], [5.5, { x: -4, h: 7, pitch: 6, lift: 0, gape: 0.2, roll: -4, lid: 0.1 }, 'in'], [9, { ...idle(0) }]]);
const die = (f: number): Pose => { const t = f / 20; return t < 0.12 ? { ...idle(0), h: 9 + t * 34, gape: 0.4 + t * 14, lid: 0.3 + t * 6, spark: 1.7, eyes: 1.4, pitch: -10 } : { ...idle(0), h: 13, gape: 2, lid: 1, pitch: -10, burst: t - 0.1, spark: 0 }; };
const emerge = keyed({ ...idle(0), pile: 1, spark: 0, eyes: 0, lid: 0, h: 5 }, [[0, {}], [3, { spark: 0.5 }], [5, { pile: 0.93 }], [7, { pile: 1 }], [15, { pile: 0, h: 13, spark: 1.4, eyes: 1.3, gape: 1.1, lid: 0.6, pitch: -14 }, 'in'], [18, { h: 7, gape: 0.1, lid: 0, pitch: 5 }, 'in'], [22, { ...idle(0) }]]);
// (THROWN: over on its back, its legs in the air, rowing; a heave, and it is up)
function down(f: number): Body {
  const q = keyed({ ...idle(0), over: 0, hop: 0, row: 0 }, [[0, {}], [2, { over: 70, hop: 11, gape: 1.3, lid: 0.7 }, 'out'], [6, { over: 176, hop: 0, gape: 0.4, lid: 0.3, row: 1 }, 'in'], [19, { over: 184 }], [21, { over: 168, row: 0.6 }], [25, { over: 40, hop: 13, row: 0, gape: 1 }, 'out'], [28, { over: 0, hop: 0, gape: 0.2, h: 7, lid: 0 }, 'in'], [31, { ...idle(0), over: 0, hop: 0, row: 0 }]])(f);
  const o = build({ ...q, run: q.row, ph: f / 5, lift: 0 });
  // (the whole of it turned over about its own middle, set down on what is lowest)
  const T = turned(WORLD, [0, 0, 0], 0, q.over, 0), m: V3 = [q.x, 0, q.h], R = (p: V3): V3 => { const d = add(p, m, -1); return add(m, add(add(mul(T.x, d[0]), T.y, d[1]), T.z, d[2])); };
  let low = 1e9;
  for (const t of o.tris) { t.p = t.p.map(R) as [V3, V3, V3]; const n = add(add(mul(T.x, t.n[0]), T.y, t.n[1]), T.z, t.n[2]); t.n = n; for (const p of t.p) low = Math.min(low, p[2]); }
  const up: V3 = [0, 0, q.hop - low];
  for (const t of o.tris) t.p = t.p.map((p) => add(p, up)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.fires, ...o.shines]) e.p = add(R(e.p), up);
  return o;
}
const of = (g: (f: number) => Pose) => (f: number): Body => build(g(f));
export const RUBBLING: Record<string, Clip> = {
  idle: { frames: 8, fps: 8, draw: of(idle) }, walk: { frames: 8, fps: 24, draw: of(walk) },
  attack: { frames: 25, fps: 30, draw: (f) => build({ ...bite(f), sparks: f >= 13 && f < 19 ? (f - 13) / 6 : -1 }), hold: (f) => (f >= 8 && f < 13 ? 1 : f >= 13 && f < 17 ? 1 : 2) },
  die: { frames: 17, fps: 20, draw: of(die) }, reel: { frames: 9, fps: 30, draw: of(reel) }, emerge: { frames: 22, fps: 30, draw: of(emerge), hold: (f) => (f < 8 ? 2 : 1) },
  down: { frames: 32, fps: 30, draw: down, hold: (f) => (f < 6 || f > 20 ? 1 : 3) },
};
