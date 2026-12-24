// FLOOR 2'S CELL ROW, ITS TWO FIGURES ANEW (behind THINGS_ANEW; godot/scripts/cell_row.gd): THE DEAD IN IRONS and THE TURNKEY, made as the prison's
// dead are (dead_solid.ts, dead_bones.ts: the same bones, the same light), from all eight sides. Their moves have the old ones' names, numbers of pictures
// and moments to the picture (cell_row_figs.ts), so that nothing of the fight changes. Baked by tools/godot_bake_irons_anew.ts.
import { M, SIDES, Solid, WORLD, add, along, at, cross, hash, mix3, mul, norm, sub, turned, way } from './dead_solid';
import type { Fr, V3 } from './dead_solid';
import { HOW, LONG, STAND, build, solve } from './dead_bones';
import type { How, Places, Pose } from './dead_bones';
import { CLIPS, death, keyed, lin, out3, smooth } from './dead_moves';

/** The eight ways he may face, in the heroes' own order (art/sides.ts EIGHT_ORDER): four of them are the dead's own, four between. */
const H = Math.SQRT1_2;
export const EIGHT: number[] = [];
for (const f of [[H, H], [H, -H], [0, 1], [-H, H], [-1, 0], [-H, -H], [0, -1], [1, 0]] as const) {
  let i = SIDES.findIndex((s) => Math.hypot(s.f[0] - f[0], s.f[1] - f[1]) < 0.01);
  if (i < 0) { i = SIDES.length; (SIDES as { name: string; f: readonly [number, number]; l: readonly [number, number] }[]).push({ name: `side${i}`, f, l: [f[1], -f[0]] }); }
  EIGHT.push(i);
}
const A = LONG.ankle, wave = (p: number): number => Math.sin(p * Math.PI * 2), clamp = (v: number): number => Math.max(0, Math.min(1, v));
/** A CHAIN of iron through a line of points: links by turns broad and on edge, each a flat piece. */
function chain(o: Solid, ps: readonly V3[], size = 1): void {
  const L = [0];
  for (let i = 1; i < ps.length; i++) L.push(L[i - 1] + Math.hypot(...sub(ps[i], ps[i - 1])));
  const all = L[L.length - 1], step = 2.7 * size, n = Math.max(1, Math.round(all / step));
  const on = (d: number): V3 => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; return mix3(ps[i - 1], ps[i], clamp((d - L[i - 1]) / Math.max(0.01, L[i] - L[i - 1]))); };
  for (let i = 0; i < n; i++) {
    const a = on((i * all) / n), b = on(((i + 1) * all) / n), F = along(mix3(a, b, 0.5), sub(b, a), [0.3, 0.2, 1]);
    o.s = 600 + i; o.k = i % 2 ? 0.1 : -0.06; o.least = i % 2 ? 0.36 : 0.2;
    o.box(F, [0, 0, 0], i % 2 ? [0.7 * size, 1.5 * size, 1.75 * size] : [1.4 * size, 0.7 * size, 1.75 * size], M.Mail);
  }
  o.least = 0;
}
/** A line between two points that hangs `sag` low in its middle, never through the floor; `sway` to one side. */
const hang = (a: V3, b: V3, sag: number, sway: V3 = [0, 0, 0], n = 9): V3[] => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = 4 * k * (1 - k), p = add(add(mix3(a, b, k), [0, 0, -sag], s), sway, s); return [p[0], p[1], Math.max(1, p[2])]; });
const cuff = (o: Solid, F: Fr, z: number, r: number, s: number, high = 1.5): void => { o.s = s; o.k = 0.06; o.least = 0.3; o.shell(F, [[z - high, r, r], [z - high * 0.6, r + 0.5, r + 0.5], [z + high * 0.6, r + 0.5, r + 0.5], [z + high, r, r]], M.Rust, 0, 8); o.least = 0; };
/** HIS IRONS, on him: a collar, cuffs, a bar's length of chain between his fists, one from the collar to it, one between his feet, a broken length dragged. */
function irons(o: Solid, F: Places, sway: V3, drag: V3, taut = 0): void {
  o.part = 'irons';
  cuff(o, along(at(F.chest, [0.8, 0, 14.4]), sub(at(F.skull, [0, 0, 3]), at(F.chest, [0, 0, 13])), F.chest.x), 0, 4, 520, 1.8);
  for (const [q, z, n] of [[F.foreR, 8, 521], [F.foreL, 8, 522], [F.shinR, 9.4, 523], [F.shinL, 9.4, 524]] as const) cuff(o, q, z, 2.1, n);
  const R = at(F.foreR, [0, 0, 8]), L = at(F.foreL, [0, 0, 8]), far = Math.hypot(...sub(R, L)), neck = at(F.chest, [5, 0, 13]);
  const low = hang(R, L, Math.max(1, (15 - far) * 0.6) * (1 - taut), sway);
  chain(o, low);
  chain(o, hang(neck, low[5], 1.5, mul(sway, 0.6), 6), 0.85);
  const a = at(F.shinR, [0, 0, 9.4]), b = at(F.shinL, [0, 0, 9.4]);
  chain(o, hang(a, b, 6, [0, 0, 0], 8), 0.9);
  chain(o, [a, add(a, drag, 0.35), add(a, drag, 0.7), add(a, drag)].map((p, i): V3 => [p[0], p[1] - (i === 2 ? 1.6 : 0), i ? 0.9 : p[2]]), 0.9);
}
const LOOK = { who: 'skeleton', n: 2 } as const;
/** His fists chained before him. */
const BOUND: Pose = { ...STAND, has: 0, hips: [9, 2, -4], chest: [18, 3, -2], head: [-40, 8, 4], handR: [9, -4.6, 18], handL: [9.6, 5, 17.4], elbowR: [-0.7, -0.9, 0], elbowL: [-0.7, 0.9, 0] };
/** A shuffling step: how far each foot is, `go` a round of it carries him. */
const step = (q0: number, go: number, s: number, ahead: number, high: number): V3 => { const q = ((q0 % 1) + 1) % 1; if (q < s) return [ahead - go * q, 0, 0]; const k = (q - s) / (1 - s); return [ahead - go * s + go * s * smooth(k), 0, Math.sin(k * Math.PI) * high]; };
type Keys = Parameters<typeof keyed<Pose>>[1];
const BLOW: Keys = [
  [0, {}],
  [4, { hip: [1, 0, -4], hips: [18, 0, 0], chest: [30, 0, 0], head: [-38, 0, 0], handR: [10, -4, 14], handL: [10, 4, 14], jaw: 8 }],
  [9, { hip: [-5, 0, 0.6], hips: [-16, 0, -4], chest: [-28, 0, 0], head: [6, 0, 0], handR: [-3, -4, 58], handL: [-3, 4, 58], elbowR: [0.5, -1, 0.2], elbowL: [0.5, 1, 0.2], footL: [10, 5.4, A + 7], toeL: -20, jaw: 34, glow: 1.6 }],
  [10.6, { hip: [-5.6, 0, 1], chest: [-34, 0, 0], handR: [-8, -4, 57], handL: [-8, 4, 57], glow: 2 }, lin],
  [12, { hip: [11, 0, -9], hips: [36, 0, 0], chest: [42, 0, 0], head: [-54, 0, 0], handR: [26, -4, 13], handL: [26, 4, 13], elbowR: [-0.2, -1, 0.3], elbowL: [-0.2, 1, 0.3], footL: [18, 5.4, A], toeL: 0, footR: [-10, -5.6, A + 2.4], toeR: 54, jaw: 46 }, lin],
  [15, { chest: [46, 3, 0], handR: [25, -4, 11], handL: [25, 4, 11], jaw: 14, glow: 1 }],
  [21, { ...BOUND }, smooth],
];
const OUT: Keys = [
  [0, { hip: [-6, 0, -11], hips: [34, 6, 10], chest: [40, 8, 6], head: [-30, 14, 0], handR: [8, -4, 9], handL: [8, 5, 9], footL: [2, 6, A], footR: [-10, -5, A], jaw: 6, glow: 0.4 }],
  [7, { hip: [4, -3, -7], hips: [40, -8, -8], chest: [40, -10, -8], head: [-50, -12, 10], handR: [18, -6, 15], handL: [18, 4, 15], footL: [14, 6, A], footR: [-6, -6, A + 6], toeR: 30, glow: 1.6 }, out3],
  [14, { hip: [3, 3, -6], hips: [24, 8, 6], chest: [30, 8, 4], head: [-46, 14, -8], footL: [2, 6, A], footR: [12, -6, A], toeR: 0, handR: [13, -5, 20], handL: [13, 6, 20], jaw: 34 }],
  [24, { ...BOUND }, smooth],
];
const own = (P: Pose, more: Partial<How> = {}): How => HOW(P, { noArms: true, ...more });
/** THE DEAD IN IRONS at picture `f` of a move, from side `v` (of SIDES). */
export function ironsAt(move: string, f: number, v: number): Solid {
  let P: Pose = BOUND, sway: V3 = [0, 0, 0], drag: V3 = [-13, -3, 0], taut = 0;
  if (move === 'idle') {
    const p = f / 12, b = wave(p);
    P = { ...BOUND, hip: [0, 0.8 * b, -0.8 + 0.5 * wave(p * 2)], chest: [18 + 2 * b, 3 + 2 * b, -2], head: [-40 + 3 * wave(p - 0.15), 8 + 5 * b, 4], handR: [9, -4.6 + b, 18 + 0.6 * b], handL: [9.6, 5 + b, 17.4 + 0.6 * b], jaw: 12 + 4 * b };
    sway = [0, 1.6 * wave(p - 0.2), 0];
  } else if (move === 'walk') {
    // (2.2 tiles a second, a round of ten pictures at 24: 36 of his own lengths)
    const p = f / 10, L = step(p, 36, 0.52, 10, 4.5), R = step(p - 0.5, 36, 0.52, 9, 2), s = wave(p + 0.02), d = wave(p * 2 + 0.1);
    P = { ...BOUND, hip: [3, 1.6 * s, -3 + 1.1 * d], hips: [16, -5 * s, -9 * s], chest: [26 + 3 * d, 6 * s, 10 * s], head: [-44, -9 * wave(p - 0.12), 4], footL: [L[0], 4.6, A + L[2]], footR: [R[0], -4.8, A + R[2]], toeL: L[2] > 0.3 ? 34 : 0, toeR: R[2] > 0.3 ? 42 : 0, outR: -30, handR: [11 + 1.6 * s, -4.4, 18 + d], handL: [11.6 + 1.6 * s, 5, 17.6 + d], jaw: 16 + 6 * d };
    sway = [2 * wave(p * 2 + 0.3), 2.4 * wave(p - 0.2), 0]; drag = [-15 - (R[2] > 0.3 ? 3 : 0), -2 + 1.5 * s, 0];
  } else if (move === 'attack') { P = keyed(BOUND, BLOW)(f); taut = f > 8 && f < 16 ? 0.7 : 0; sway = f > 11 && f < 15 ? [3, 0, -2] : [0, 0, 0]; }
  else if (move === 'out') P = keyed(BOUND, OUT)(f);
  else if (move === 'reel') { P = { ...CLIPS.skeleton.reel.pose!(f), has: 0 }; const k = clamp(f / 9); P = { ...P, handR: mix3([4, -11, 34], BOUND.handR, k), handL: mix3([5, 9, 36], BOUND.handL, k) }; sway = [-4 * (1 - k), 2 * (1 - k), 3 * (1 - k)]; }
  else if (move === 'die') {
    const g = f * 1.5, o = death(BOUND, 'skeleton', 'burst').solid!(g, LOOK, v), t = g / 30;
    // (his irons fall as he comes apart, and lie where they fell: the collar rolls and rings down)
    const F = solve(BOUND, 'skeleton'), G = 420;
    o.part = 'irons';
    const down = (z: number, low: number): number => { const tl = Math.sqrt((2 * Math.max(0, z - low)) / G), v2 = Math.sqrt(2 * G * Math.max(0, z - low)) * 0.24, q = t - tl; return q < 0 ? z - (G * t * t) / 2 : q < (2 * v2) / G ? low + v2 * q - (G * q * q) / 2 : low; };
    const R = at(F.foreR, [0, 0, 8]), L = at(F.foreL, [0, 0, 8]), fall = (p: V3, i: number, out: number): V3 => { const k = out3(clamp(t / 0.6)); return [p[0] + out * k, p[1] * (1 + 0.6 * k) + Math.sin(i * 1.9) * 2.4 * k, down(p[2], 1)]; };
    chain(o, hang(R, L, 6, [0, 0, 0], 9).map((p, i) => fall(p, i, 5)));
    chain(o, hang(at(F.chest, [5, 0, 13]), [9, 0, 12], 1.5, [0, 0, 0], 6).map((p, i) => fall(p, i + 3, 1)), 0.85);
    chain(o, hang(at(F.shinR, [0, 0, 9.4]), at(F.shinL, [0, 0, 9.4]), 6, [0, 0, 0], 8).map((p, i) => fall(p, i, -2)), 0.9);
    const n = at(F.chest, [0.8, 0, 14.4]), z = down(n[2], 1.7), roll = clamp((t - 0.45) / 0.8), c: V3 = [n[0] + 14 * out3(roll), n[1] - 11 * out3(roll), z + (roll > 0 && roll < 1 ? 2.4 : 0)];
    cuff(o, turned({ ...WORLD, o: c }, [0, 0, 0], roll > 0 && roll < 1 ? 82 : 0, 0, 300 * roll), 0, 4, 520, 1.6);
    return o;
  }
  const F = solve(P, 'skeleton'), o = build(F, LOOK, own(P));
  irons(o, F, sway, drag, taut);
  return o;
}

// ---- the turnkey ----
const BIG = 1.2;
const TSTAND: Pose = { ...STAND, has: 1, hips: [5, 0, -10], chest: [11, 0, -6], head: [-20, 0, 12], handR: [2, -14.5, 21], handL: [4, 14, 21], footR: [-4, -7.4, A], footL: [5, 7, A], sword: norm([0.34, -0.2, -0.9]), edge: [1, 0, 0], outL: 22, outR: -26 };
const COSH: Keys = [
  [0, {}],
  [7, { hip: [1, 0, -5], hips: [18, 0, -26], chest: [28, 0, -24], head: [-36, 0, 40], handR: [-6, -14, 20], handL: [13, 10, 24], sword: norm([-0.6, -0.4, -0.5]), jaw: 8 }],
  [17, { hip: [-5, -1, 0], hips: [-12, 0, -28], chest: [-24, -2, -24], head: [2, 2, 42], handR: [-12, -9, 50], handL: [15, 9, 40], elbowR: [0.3, -1, 0.2], sword: norm([-0.66, -0.3, 0.6]), footL: [12, 6.6, A + 11], toeL: -24, jaw: 22, glow: 1.6 }],
  [22, { hip: [-5.8, -1, 0.6], chest: [-31, -3, -28], handR: [-15, -10, 50], sword: norm([-0.86, -0.3, 0.3]), footL: [15, 6.6, A + 14], glow: 2 }, lin],
  [24, { hip: [12, 0, -10], hips: [36, 0, 12], chest: [42, 2, 18], head: [-48, 0, -16], handR: [26, -6, 15], handL: [-14, 15, 34], elbowL: [0, 0.6, 1], sword: norm([0.86, 0.05, -0.42]), footL: [20, 6.4, A], toeL: 0, footR: [-10, -6.6, A + 2], toeR: 50, jaw: 44 }, lin],
  [27, { chest: [47, 3, 20], handR: [25.6, -6, 13.6], jaw: 12, glow: 1 }],
  [34, { hip: [6, 0, -7], hips: [22, 0, 0], chest: [28, 0, 0], handR: [20, -9, 17], handL: [4, 14, 24], footR: [-8, -7, A], toeR: 0 }],
  [43, { ...TSTAND }, smooth],
];
// (the irons off his hook at 8, whirled from 9, let go at 31.5, his left arm the one that throws)
const THROW: Keys = [
  [0, {}],
  [8, { hips: [8, 0, 14], chest: [14, 0, 20], head: [-30, 0, -10], handL: [-3, 9, 21], elbowL: [-0.6, 1, 0.3] }],
  [12, { hips: [0, 0, 6], chest: [-2, 0, 8], handL: [2, 16, 46], elbowL: [-0.2, 1, 0], jaw: 20 }],
  [22, { hips: [-4, 0, 16], chest: [-10, 0, 26], head: [-10, 0, -34], handL: [-2, 20, 50], glow: 1.6, footR: [6, -7, A], footL: [-3, 7, A] }],
  [28, { hip: [-4, 0, -2], hips: [-10, 0, 26], chest: [-18, 0, 40], head: [-6, 0, -60], handL: [-12, 18, 50], glow: 2 }],
  [31.5, { hip: [2, 0, -3], hips: [4, 0, 6], chest: [2, 0, 14], head: [-20, 0, -14], handL: [-5, 22, 54], footL: [13, 7, A + 5] }, lin],
  [35, { hip: [10, 0, -8], hips: [28, 0, -26], chest: [34, 0, -34], head: [-44, 0, 44], handL: [27, 3, 26], footL: [18, 7, A], footR: [-9, -7, A], toeR: 46, jaw: 44 }, lin],
  [41, { chest: [38, 0, -38], handL: [22, 2, 18], jaw: 12, glow: 1 }],
  [53, { ...TSTAND }, smooth],
];
const FALLS: Keys = [
  [0, { hip: [-6, 0, -3], hips: [-14, 4, 8], chest: [-24, 6, 16], head: [14, 18, 60], jaw: 46, handR: [4, -16, 34], handL: [6, 16, 38], glow: 2 }],
  [6, { hip: [-3, 0, -6], hips: [10, 0, 0], chest: [20, 0, 0], head: [-10, -8, 10], jaw: 20, handR: [8, -10, 20], handL: [10, 7, 24], glow: 1.4 }],
  [14, { hip: [0, 0, -13], hips: [18, 0, 0], chest: [34, 0, 0], head: [0, 6, 0], footR: [-16, -7, A], toeR: 66, footL: [-13, 7, A], toeL: 66, kneeR: [0.5, -0.2, -1], kneeL: [0.5, 0.2, -1], handR: [12, -10, 8], handL: [10, 6, 16], sword: norm([0.9, -0.3, -0.1]), glow: 1 }],
  [22, { hips: [10, 0, 0], chest: [12, 0, 0], head: [-30, 0, 0], handL: [8, 9, 20], jaw: 40, glow: 1.6 }],
  [30, { fall: [80, 8, 2, 0], hip: [0, 0, -8], hips: [2, 0, 0], chest: [2, 0, 0], head: [-14, 20, 40], handR: [10, -17, 38], handL: [12, 15, 44], footR: [-3, -7, 4], footL: [-2, 7, 3], toeR: 60, toeL: 60, kneeR: [1, 0, 0], kneeL: [1, 0, 0], sword: norm([0.5, -0.6, 0.6]), jaw: 10, glow: 0.8 }, lin],
  [32, { fall: [76, 6, 2, 0] }], [34, { fall: [80, 8, 2, 0], glow: 0 }], [48, {}],
];
/** THE TURNKEY at picture `f` of a move, from side `v`: a big dead man in a hood of hide and a cape of it, mail on his arms, an oxblood apron, boots; his cosh, his ring of keys. */
export function turnkeyAt(move: string, f: number, _v: number): Solid {
  let P: Pose = TSTAND, sway = 0, inHand = false, whirl = 0;
  if (move === 'idle') { const p = f / 24, b = wave(p); P = { ...TSTAND, hip: [0, b, -0.8 + 0.4 * wave(p * 2)], chest: [11 + 1.6 * b, 2 * b, -6], head: [-20 - 2 * b, 3 * wave(p - 0.2), 12], handR: [2, -14.5, 21 + 0.6 * b], handL: [4, 14, 21 + 0.5 * b] }; sway = b; }
  else if (move === 'walk') {
    const p = f / 8, go = 38, L = step(p, go, 0.56, 12, 5), R = step(p - 0.5, go, 0.56, 12, 5), s = wave(p + 0.02), d = wave(p * 2 + 0.12);
    P = { ...TSTAND, hip: [2, 2.2 * s, -1.8 + 1.1 * d], hips: [7, -5 * s, -9 * s], chest: [13 + 2 * d, 4 * s, 11 * s], head: [-21, -4 * s, 4], footL: [L[0], 6.6, A + L[2]], footR: [R[0], -6.8, A + R[2]], toeL: L[2] > 0.3 ? 26 : 0, toeR: R[2] > 0.3 ? 26 : 0, handR: [3 - 7 * s, -13.5, 21], handL: [4 + 8 * s, 13, 21] };
    sway = 1.6 * s;
  } else if (move === 'attack') P = keyed(TSTAND, COSH)(f);
  else if (move === 'irons') { P = keyed(TSTAND, THROW)(f); inHand = f >= 8 && f < 31.5; whirl = f >= 11 && f < 31.5 ? ((f - 11) / 30) * 2.6 : 0; }
  else if (move === 'reel') { const Q = CLIPS.skeleton.reel.pose!(f), k = clamp(f / 9); P = { ...TSTAND, hip: mix3(Q.hip, TSTAND.hip, k), hips: mix3(mul(Q.hips, 0.6), TSTAND.hips, k), chest: mix3(mul(Q.chest, 0.6), TSTAND.chest, k), head: mix3(mul(Q.head, 0.4), TSTAND.head, k), jaw: 30 * (1 - k) + 12 }; }
  else if (move === 'die') P = keyed(TSTAND, FALLS)(f);
  const F = solve(P, 'skeleton'), o = build(F, { who: 'skeleton', n: 0 }, own(P, { dead: move === 'die' && f > 34 }));
  const dead = move === 'die' && f > 33;
  // his boots, his mailed legs and arms
  for (const s of ['R', 'L'] as const) {
    const y = s === 'L' ? 1 : -1, th = F[`thigh${s}`], sh = F[`shin${s}`], ft = F[`foot${s}`], ar = F[`arm${s}`], fo = F[`fore${s}`];
    o.part = `leg${s}`; o.s = 530 + y; o.k = -0.02;
    o.rod([at(th, [0, 0, -1]), at(th, [0, 0, 6]), at(th, [0, 0, 11.6])], [4.4, 4, 3.2], M.Mail, 7);
    o.s = 534 + y; o.k = -0.04;
    o.rod([at(sh, [0, 0, -0.5]), at(sh, [0, 0, 4]), at(sh, [0, 0, 11.4])], [3.7, 3.7, 3], M.Oak, 7);
    o.s = 538 + y; o.k = 0.08;
    o.rod([at(sh, [0, 0, 0.2]), at(sh, [0, 0, 2.4])], [4.2, 4.2], M.Fur, 7);
    o.s = 542 + y; o.k = -0.02;
    o.box(ft, [2.6, 0, -0.7], [5, 2.7, 1.8], M.Oak, 0.8);
    o.part = `arm${s}`; o.s = 546 + y; o.k = 0;
    o.rod([at(ar, [0, 0, -0.6]), at(ar, [0, 0, 5]), at(ar, [0, 0, 10])], [4.8, 4.2, 3.3], M.Mail, 7);
    o.s = 550 + y; o.k = 0.05;
    o.rod([at(fo, [0, 0, 2]), at(fo, [0, 0, 7.6])], [2.9, 2.6], M.Oak, 7);
  }
  // his trunk: mail, a belt, the cape of hide in two layers over his shoulders
  const C = F.chest, V = F.pelvis;
  o.part = 'chest'; o.s = 560; o.k = -0.04;
  o.shell(C, [[-3, 6, 7], [3, 6.8, 8], [9, 6.8, 8.6], [13, 5, 7]], M.Mail, 0.25, 12);
  o.s = 561; o.k = 0.06;
  o.shell(along(at(V, [0, 0, 1.6]), sub(at(C, [0, 0, 2]), at(V, [0, 0, 0])), V.x), [[-1.4, 6.8, 7.8], [1.4, 6.8, 7.8]], M.Wood, 0.2, 12);
  const cape = (z0: number, z1: number, r0: number, r1: number, s: number, k: number): void => { o.s = s; o.k = k; const n = 14, ring = (z: number, rx: number, ry: number, rag: number): V3[] => Array.from({ length: n + 1 }, (_, j) => { const a = (j / n) * 6.2832; return at(C, [Math.cos(a) * rx, Math.sin(a) * ry, z - (j % 2 ? rag : 0) - Math.abs(Math.sin(a)) * 1.5]); }); o.cloth([ring(z1, r1 * 0.8, r1, 0), ring((z0 + z1) / 2, r0 * 0.86, r0 * 1.02, 0), ring(z0, r0 * 0.96, r0 * 1.1, 2.2)], M.Fur); };
  cape(4.6, 15, 11, 5, 562, -0.06); cape(9, 16, 9.8, 4.6, 563, 0.07);
  // his apron, before and behind, blown by his step
  o.part = 'pelvis';
  for (const q of [1, -1]) {
    o.s = 566 + q; o.k = q > 0 ? 0.04 : -0.08;
    const n = 4, rows = Array.from({ length: 5 }, (_, i) => Array.from({ length: n + 1 }, (_, j): V3 => { const w = (j / n - 0.5) * 2, k = i / 4, p = at(V, [q * (6.6 + 1.2 * k - Math.abs(w) * 1.6), w * (5 + 1.6 * k), 1.5]), z = p[2] - k * 17 - (i === 4 && j % 2 ? 1.8 : 0); return [p[0] + sway * k * 0.8 + q * k * 1.5, p[1] + sway * k, Math.max(0.6, z)]; }));
    if (P.fall[0] < 20) o.cloth(rows, M.Red); else o.cloth(Array.from({ length: 5 }, (_, i) => Array.from({ length: n + 1 }, (_, j): V3 => at(V, [q * 5.5, (j / n - 0.5) * 12, 1.5 - i * 4]))), M.Red);
  }
  // his hood: hide, close round the skull, its edge standing out over his brow
  const K = F.skull;
  o.part = 'skull'; o.s = 570; o.k = 0;
  o.ball(K, [-1.2, 0, 7.1], [8.1, 7.6, 7.7], M.Fur, 9, 7, (q) => q[0] > 2.4 && q[2] < 10.2 && Math.abs(q[1]) < 5.6);
  // (its seam, from brow to nape, sewn)
  o.s = 573; o.k = 0.12;
  o.rod([at(K, [4.6, 0, 11.6]), at(K, [0.6, 0, 14]), at(K, [-4.4, 0, 13.2]), at(K, [-8, 0, 9]), at(K, [-8.4, 0, 4])], [0.7, 0.9, 0.9, 0.9, 0.6], M.Fur, 4);
  o.s = 571; o.k = 0.1;
  o.rod(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return at(K, [3.5 + 1.5 * Math.sin(a), Math.cos(a) * 6.2, 2.6 + Math.sin(a) * 8.2]); }), [0.9, 1.1, 1.3, 1.5, 1.6, 1.5, 1.3, 1.1, 0.9], M.Fur, 5);
  o.s = 572; o.k = -0.08;
  o.rod([at(K, [-3, 0, 1]), at(C, [-2, 0, 15])], [6, 5.4], M.Fur, 9);
  // his cosh: a cudgel of ash, its head bound in iron and studded
  if (!dead || f < 60) {
    const W = F.arms; o.part = 'arms'; o.s = 575; o.k = 0;
    o.rod([at(W, [0, 0, -4]), at(W, [0, 0, 8]), at(W, [0, 0, 15])], [1.2, 1.4, 1.9], M.Wood, 6);
    o.s = 576; o.k = 0.04; o.least = 0.28;
    o.shell(W, [[14, 1.8, 1.8], [15, 3.3, 3.3], [20.6, 3.5, 3.5], [22, 2, 2], [22.4, 0.2, 0.2]], M.Mail, 0.15, 8);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; o.s = 577; o.k = 0.16; o.box(turned(W, [Math.cos(a) * 3.5, Math.sin(a) * 3.5, 17.8], 0, 0, a * 57.3), [0, 0, 0], [0.9, 0.8, 0.8], M.Tooth); }
    o.least = 0;
  }
  // the ring of keys on his right hip; the irons on their hook on his left, or in his hand, or whirling
  const hookR = at(V, [1, -8.4, -0.5]);
  o.part = 'keys'; o.s = 580; o.k = 0.1; o.least = 0.3;
  const kz = Math.max(3.4, hookR[2] - 4.4), kc: V3 = [hookR[0] + sway * 0.6, hookR[1], kz];
  o.rod(Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * 6.283; return add(kc, [Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2]); }), Array(10).fill(0.6), M.Rust, 4);
  for (const x of [-1.6, 0.4, 2.2]) { o.s++; o.box({ ...WORLD, o: [kc[0] + x, kc[1], Math.max(1, kz - 5.4)] }, [0, 0, 0], [0.5, 0.5, 2.6], M.Rust); o.box({ ...WORLD, o: [kc[0] + x + 0.9, kc[1], Math.max(0.6, kz - 7.4)] }, [0, 0, 0], [0.9, 0.4, 0.7], M.Rust); }
  o.least = 0;
  if (move !== 'irons' || f < 8) {
    const h = at(V, [0, 8.8, 0]); o.part = 'irons';
    for (const [d, s] of [[0, 1], [1.6, 0.9]] as const) chain(o, Array.from({ length: 8 }, (_, i): V3 => { const a = Math.PI * (i / 7) * 2 - Math.PI / 2 + Math.PI; return [h[0] + Math.cos(a) * 3.4 + d + sway * 0.4, h[1] + d * 0.4, Math.max(1, h[2] - 6 + Math.sin(a) * 6)]; }), s);
  } else if (inHand) {
    const g = at(F.foreL, [0, 0, 12]); o.part = 'irons';
    if (!whirl) chain(o, [g, add(g, [0, 1, -7]), add(g, [1, 0, -14])]);
    else {
      // (round over his head, faster and faster, the cuffs furthest out; the blur of where they were)
      const a = whirl * whirl * 6.283 * 0.62 + whirl * 4, c: V3 = add(g, [0, 0, 3]);
      const far = (b: number, r: number): V3 => add(c, [Math.cos(b) * r, Math.sin(b) * r, Math.sin(b * 1) * 1.4]);
      chain(o, [c, far(a - 0.25, 6), far(a - 0.1, 12), far(a, 18)], 1.05);
      for (const w of [-0.12, 0.16]) cuff(o, turned({ ...WORLD, o: far(a + w, 20) }, [0, 0, 0], 60, 0, a * 57), 0, 2.4, 585, 1.2);
      o.s = 590; o.k = 0.1;
      for (let i = 0; i < 5; i++) { const b0 = a - 0.4 - i * 0.2, b1 = b0 - 0.16; o.quad(far(b0, 21), far(b1, 21), far(b1, 18.6 + i * 0.4), far(b0, 18.6 + i * 0.4), M.Air); }
    }
  }
  return o.grow(BIG);
}
// ---- the irons off his hook ----
/** IN FLIGHT, `i` of 16 through a turn: the pair end over end round their chain's middle, as a bolas goes; (0, 0) under its middle. */
export function flying(i: number): Solid {
  const o = new Solid(), a = (i / 16) * Math.PI * 2, R = 24, z = 16, on = (b: number, r: number): V3 => [Math.cos(b) * r, Math.sin(b) * r, z];
  chain(o, Array.from({ length: 9 }, (_, j) => { const f = (j / 8) * 2 - 1, p = on(a, R * f), w = 3.4 * (1 - f * f); return add(p, [Math.sin(a) * w, -Math.cos(a) * w, 0]); }), 1.5);
  for (const s of [0, Math.PI]) cuff(o, turned({ ...WORLD, o: on(a + s, R + 5) }, [0, 0, 0], 24, 0, (a + s) * 57.3), 0, 5, 610 + s, 1.8);
  // (where they have just been: torn pieces of it, thinner the older)
  for (const s of [0, Math.PI]) for (let j = 0; j < 4; j++) { const b0 = a + s - 0.34 - j * 0.26, b1 = b0 - 0.19, t = 2.6 - j * 0.55; o.s = 620 + j; o.k = 0.1; o.quad(on(b0, R + 5 + t), on(b1, R + 5 + t * 0.7), on(b1, R + 5 - t * 0.7), on(b0, R + 5 - t), M.Air); }
  return o;
}
/** LYING where they fell. */
export function lying(): Solid {
  const o = new Solid();
  chain(o, Array.from({ length: 13 }, (_, j): V3 => { const f = j / 12; return [12 - 22 * f + Math.sin(f * Math.PI * 2) * 9, 17 - 36 * f, 1.4]; }), 1.5);
  cuff(o, turned({ ...WORLD, o: [15, 22, 2] }, [0, 0, 0], 8, 4, 30), 0, 5, 610, 1.8); cuff(o, turned({ ...WORLD, o: [-13, -24, 2] }, [0, 0, 0], -6, 5, 80), 0, 5, 611, 1.8);
  return o;
}
/** ON THE HERO'S ANKLES, `i` of 4 through his stride. */
export function onAnkles(i: number): Solid {
  const o = new Solid(), s = Math.sin((i / 4) * Math.PI * 2), a: V3 = [6.8 + 1.8 * s, 6.8 - 1.8 * s, 5], b: V3 = [-6.8 - 1.8 * s, -6.8 + 1.8 * s, 5];
  chain(o, hang(a, b, 6, [3 * s, -3 * s, 0], 9), 1.3);
  cuff(o, { ...WORLD, o: a }, 0, 4.4, 610, 2); cuff(o, { ...WORLD, o: b }, 0, 4.4, 611, 2);
  return o;
}
void cross; void hash; void way;
