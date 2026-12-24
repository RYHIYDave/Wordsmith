// FLOOR 2'S CELL ROW, THE DEAD IN IRONS ANEW (behind THINGS_ANEW; godot/scripts/cell_row.gd), and the irons off the turnkey's hook, made as the prison's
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
