// HOW THE TINKERER'S GOLEMS FIGHT (drawn only, laid by a script on a floor; nothing of the game reads this): each of the three comes in, strikes in his own way, throws them
// back to her turrets and is off again. Thirty pictures a second. Everything is told in the room: x to the right, y away from us, z up; a foot that stands, stands on its spot.
import { P, at3, frame, WHEEL_R } from './tinkerer_machines';
import type { BoxerPose, F3, Foot, HoundPose, RollerPose, TurretPose } from './tinkerer_machines';
import { add, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180, clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), ease = (k: number): number => { const q = clamp(k); return q * q * (3 - 2 * q); };
type Key = readonly [number, ...number[]];
/** A flowing way through keys (picture, numbers): no swing past a key, no stop at one that is only passed. */
export function flow(keys: readonly Key[]): (f: number) => number[] {
  const n = keys.length, w = keys[0].length - 1, T = keys.map((k) => k[0]), M = Array.from({ length: w }, (_, c) => {
    const y = keys.map((k) => k[c + 1] as number), d = y.slice(1).map((v, i) => (v - y[i]) / (T[i + 1] - T[i]));
    return y.map((_v, i) => { if (!i || i === n - 1) return i ? d[n - 2] : d[0]; if (d[i - 1] * d[i] <= 0) return 0; const m = (d[i - 1] + d[i]) / 2; return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.abs(d[i - 1]), 3 * Math.abs(d[i])); });
  });
  return (f) => {
    if (f <= T[0]) return keys[0].slice(1); if (f >= T[n - 1]) return keys[n - 1].slice(1);
    let i = 0; while (f > T[i + 1]) i++;
    const h = T[i + 1] - T[i], s = (f - T[i]) / h, s2 = s * s, s3 = s2 * s;
    return M.map((m, c) => (2 * s3 - 3 * s2 + 1) * (keys[i][c + 1] as number) + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * (keys[i + 1][c + 1] as number) + (s3 - s2) * h * m[i + 1]);
  };
}
/** Where a foot stands: from this picture to that, there, pointing so. */
type Stand = readonly [number, number, number, number, number?];
/** A foot: on its spots, and through the air between them (up behind, over, toe up before it lands). */
function steps(stands: readonly Stand[], high = 12): (f: number, air?: number) => Foot {
  return (f, air = 0) => {
    let i = 0; while (i < stands.length - 1 && f >= stands[i + 1][0]) i++;
    const a = stands[i], b = stands[i + 1];
    if (f <= a[1] || !b) return { p: [a[2], a[3], 0], yaw: a[4] ?? 0, dip: 0 };
    const s = (f - a[1]) / (b[0] - a[1]), k = ease(s), ya = a[4] ?? 0, yb = b[4] ?? 0;
    return { p: [a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k, Math.sin(Math.min(1, s * 1.05) * Math.PI) * high + air], yaw: ya + (yb - ya) * k, dip: 58 * Math.sin(Math.min(1, s * 1.5) * Math.PI) * (s < 0.66 ? 1 : 0) - 16 * Math.sin(clamp((s - 0.6) / 0.4) * Math.PI) };
  };
}
/** Running steps from one picture to another at so much a picture: the stands of both feet (`every`: pictures a step, `on`: pictures a foot stands). */
function strides(f0: number, f1: number, x: (f: number) => number, y: (f: number) => number, every: number, on: number, lead: number, wide: number, first = 0, yaw = 0): [Stand[], Stand[]] {
  const out: [Stand[], Stand[]] = [[], []]; let i = first;
  for (let f = f0; f < f1; f += every, i++) { const m = f + on / 2, e = i % 2 ? -1 : 1; out[i % 2].push([f, f + on, x(m) + lead, y(m) + e * wide, yaw]); }
  return out;
}

// ------------------------------------------------------------------------------------------------ WHAT A FIGHT IS TOLD AS
export interface FoeAt { id: number; kind: string; face: number; list: number; pic: number; p: V3; turn: number; foot: boolean; lit: number; gone: number }
export interface TurretAt { kind: 'bombs' | 'bolts' | 'flames'; p: V3; pose: TurretPose }
export type Golem = { who: 'roller'; pose: RollerPose; at: V3 } | { who: 'boxer'; pose: BoxerPose; at: V3 } | { who: 'hound'; pose: HoundPose; at: V3 };
interface Throw { f: number; to: V3; n: number; high: number; spin: number; from?: V3 }
interface Foe { kind: string; from: readonly [number, number]; to: readonly [number, number]; walk: readonly [number, number]; face?: number; throws: Throw[]; held?: readonly [number, number]; off?: number }
export interface Shot { by: 'bombs' | 'bolts' | 'flames'; f: number; at: V3; n?: number }
export interface Blow { f: number; p: V3; way: number; great?: boolean }
export interface Fight { name: string; n: number; golem(f: number): Golem; foes: Foe[]; shots: Shot[]; blows: Blow[]; trail?: (f: number) => V3 | null; swings: (readonly [number, number, 'L' | 'R' | 'M'])[]; hold: readonly number[]; still: number; strip: readonly number[]; turrets?: Partial<Record<Shot['by'], V3>>; mouth?: (f: number) => { p: V3; way: V3 } }
export const TURRETS: Record<Shot['by'], V3> = { bombs: [-152, 46, 0], bolts: [-176, -44, 0], flames: [-112, 30, 0] };

export function foeAt(F: Fight, id: number, f: number): FoeAt | null {
  const o = F.foes[id], k = clamp((f - o.walk[0]) / (o.walk[1] - o.walk[0])), g: V3 = [o.from[0] + (o.to[0] - o.from[0]) * k, o.from[1] + (o.to[1] - o.from[1]) * k, 0], base = { id, kind: o.kind, face: o.face ?? 2, lit: 0, gone: 0 };
  if (o.held && f >= o.held[0] && f < o.held[1] && F.mouth) { const m = F.mouth(f), sx = m.way[0] * 1.155, sy = m.way[1] * 0.577 + m.way[2]; return { ...base, list: 3, pic: 4, p: m.p, turn: (Math.atan2(sy, sx) / D) - 90, foot: true, lit: f - o.held[0] < 2 ? 1 : 0 }; }
  let last: Throw | null = null, at = g, was = g; for (const t of o.throws) if (f >= t.f) { last = t; was = t.from ?? at; at = t.to; }
  if (!last) return { ...base, list: k < 1 ? 1 : 0, pic: Math.floor(f / 4 + id * 3) % 8, p: g, turn: 0, foot: false };
  const s = (f - last.f) / last.n, p0 = last.from ?? was;
  if (s < 1) return { ...base, list: 3, pic: Math.min(9, 5 + Math.floor(s * 6)), p: [p0[0] + (last.to[0] - p0[0]) * s, p0[1] + (last.to[1] - p0[1]) * s, p0[2] * (1 - s) + 4 * last.high * s * (1 - s)], turn: last.spin * s, foot: false, lit: f - last.f < 2 ? 1 : 0 };
  if (o.off && s >= 1) return null;
  const lie = f - last.f - last.n; if (lie > 34) return null;
  if (o.kind === 'marksman') return { ...base, list: 3, pic: 5, p: [last.to[0], last.to[1], -17], turn: last.spin > 0 ? 82 : -82, foot: false, gone: clamp((lie - 6) / 22) };
  return { ...base, list: 3, pic: Math.min(16, 10 + Math.floor(lie * 0.8)), p: last.to, turn: 0, foot: false, gone: clamp((lie - 6) / 22) };
}
/** The turrets: they turn to the foe nearest them, and kick as they fire. */
export function turretsAt(F: Fight, f: number): TurretAt[] {
  return (['bombs', 'bolts', 'flames'] as const).map((kind) => {
    const p = F.turrets?.[kind] ?? TURRETS[kind], mine = F.shots.filter((s) => s.by === kind), next = mine.find((s) => s.f + (s.n ?? 6) >= f) ?? mine[mine.length - 1], prev = mine.filter((s) => s.f + (s.n ?? 6) < f).pop(), aim = (s: Shot): number => { const a = Math.atan2(s.at[1] - p[1], s.at[0] - p[0]) / D; return clamp(a, -75, 40); };
    const a1 = next ? aim(next) : -20, a0 = prev ? aim(prev) : -24, yaw = next ? a0 + (a1 - a0) * ease((f - (next.f - 9)) / 6) : a0;
    let fire = 0, load = 1, lid = 0.03;
    for (const s of mine) {
      const d = f - s.f, n = s.n ?? 0;
      if (d >= -6 && d < 0) { fire = -0.16 * ease((d + 6) / 5); }
      if (d >= 0 && d < n + 13) { fire = d < 2 ? 0.75 + 0.25 * d : d <= n + 2 ? 1 - (n ? 0.1 * (d % 2) : 0) : (1 - (d - n - 2) / 11) * Math.cos((d - n - 2) * 0.72); lid = d < 1 ? 0.75 : d < 6 ? 0.95 : 0.03 + 0.92 * (1 - ease((d - 6) / 5)); load = d < 7 ? 0 : clamp((d - 7) / 6); }
    }
    return { kind, p, pose: { yaw, fire, lid, load, look: norm([Math.cos(yaw * D), Math.sin(yaw * D), 0]) } };
  });
}

const J = (s: string): string => s;
const A = J('archer'), M = J('marksman'), K = J('skeleton');
/** A place on a body's own measure: from its middle on the floor, the way it faces. */
const on = (c: V3, yaw: number, x: number, y: number, z: number): V3 => { const F = frame([c[0], c[1], 0], yaw); return at3(F.c, F.f, x, F.l, y, F.u, z); };

// ------------------------------------------------------------------------------------------------ THE ROLLER
const rollerFight: Fight = (() => {
  const Y = -14, way = flow([[0, -345, Y], [9, -255, Y], [33, -3, Y], [41, 72, Y], [46, 106, Y - 2], [50, 116, Y - 2], [53, 112, Y], [57, 107, Y], [61, 102, Y], [65, 97, Y], [69, 94, Y], [74, 78, Y], [79, 76, Y], [84, 84, Y - 2], [90, 128, Y - 4], [98, 210, Y - 8], [118, 420, Y - 16]]);
  const zed = flow([[0, WHEEL_R], [40, WHEEL_R], [42, WHEEL_R - 1], [46, 58], [50, 38], [52, 29], [54, 33], [57, 31], [61, 34], [65, 31], [69, 33], [72, 27], [74, 40], [77, 38], [79, 29], [84, 50], [88, WHEEL_R + 4], [90, WHEEL_R], [120, WHEEL_R]]);
  const open = flow([[0, 0], [42, 0], [46.5, 1], [79.5, 1], [84, 0], [120, 0]]), yaw = flow([[0, 0], [41, 0], [47, -152], [79, -152], [84, -20], [89, 0], [120, 0]]);
  // (his two fists: before him, to his left, up; the blows by turns, the third and the sixth from under and with all of him)
  const HITS: [number, number][] = [[53, -1], [57, 1], [61, -1], [65, 1], [69, -1], [74, 1]];
  const arm = (f: number, e: number): V3 => {
    let v: V3 = [10, e * 17, 36];
    for (const [h, side] of HITS) if (side === e) { const d = f - h, big = h === 61 || h === 74, out: V3 = big ? [47, e * 2, 56] : [50, e * 5, 38 + (h % 3) * 3], back: V3 = big ? [-14, e * 21, 18] : [-6, e * 21, 33]; if (d > -5 && d <= -1.5) v = lerp3(v, back, ease((d + 5) / 3.4)); else if (d > -1.5 && d <= 0) v = lerp3(back, out, (d + 1.5) / 1.5); else if (d > 0 && d < 4.5) v = lerp3(out, v, ease((d - (big ? 1.4 : 0.6)) / 3)); }
    return v;
  };
  const feetL = steps([[0, 50, 120, -20, -152], [52, 58, 119, -24, -140], [61, 66, 108, -24, -140], [69.5, 71.5, 100, -24, -140], [77, 80, 74, -26, -145], [90, 130, 80, -20, -140]], 9), feetR = steps([[0, 50, 124, -4, -160], [53, 54, 122, -2, -160], [57, 62, 112, -2, -165], [65, 72.5, 101, -1, -165], [79, 80.5, 92, -2, -160], [90, 130, 90, 0, -160]], 9);
  const golem = (f: number): Golem => {
    const [x, y] = way(f), [z] = zed(f), [o] = open(f), [yw] = yaw(f), c: V3 = [x, y, z], roll = ((x + 345) / WHEEL_R) / D;
    let twist = 0, dip = 10; for (const [h, e] of HITS) { const d = f - h; if (d > -5 && d < 4) { const k = d <= 0 ? -34 * (d < -1.5 ? ease((d + 5) / 3.4) : 1 - 2 * ((d + 1.5) / 1.5)) : 34 * (1 - ease(d / 4)); twist += -e * k * (h === 61 || h === 74 ? 1.15 : 0.7); if (h === 61 || h === 74) dip += d < -1 ? 14 * ease((d + 5) / 3) : -26 * (1 - ease(d / 4)); } }
    const air = z > 42 ? z - 40 : 0, FL = feetL(f), FR = feetR(f), up = (q: Foot, s: number): Foot => (air ? { p: [x + s * 5, q.p[1], Math.max(q.p[2], air + 4)], yaw: yw, dip: 45 } : q);
    return { who: 'roller', at: [x, y, 0], pose: { c, yaw: yw, roll, open: o, dip, twist, tilt: 0, fistL: on(c, yw, ...(arm(f, 1) as [number, number, number])).map((v, i) => (i === 2 ? v + z - 33 : v)) as unknown as V3, fistR: on(c, yw, ...(arm(f, -1) as [number, number, number])).map((v, i) => (i === 2 ? v + z - 33 : v)) as unknown as V3, footL: up(FL, 1), footR: up(FR, -1), look: o > 0.5 ? frame(c, yw, 4).f : undefined } };
  };
  return {
    name: 'roller', n: 122, golem, hold: [61, 74, 74, 74], still: 75, strip: [30, 45, 53, 57, 61, 75],
    foes: [
      { kind: A, from: [40, -6], to: [2, -6], walk: [0, 30], throws: [{ f: 33, to: [44, 92, 0], n: 24, high: 92, spin: -300 }] },
      { kind: K, from: [100, -26], to: [42, -26], walk: [0, 30], throws: [{ f: 37, to: [96, -92, 0], n: 22, high: 70, spin: -330 }] },
      { kind: M, from: [150, 22], to: [62, -10], walk: [0, 50], face: 0, throws: [{ f: 53, to: [58, -10, 0], n: 7, high: 5, spin: 14 }, { f: 61, from: [58, -10, 0], to: [-46, 10, 0], n: 18, high: 86, spin: 420 }, { f: 81, to: [-14, 84, 0], n: 18, high: 62, spin: 260 }] },
      { kind: A, from: [170, 62], to: [44, 16], walk: [2, 60], face: 0, throws: [{ f: 74, from: [44, 10, 0], to: [-62, -34, 0], n: 20, high: 112, spin: 500 }, { f: 95, to: [-24, -96, 0], n: 18, high: 60, spin: 240 }] },
      { kind: A, from: [-70, -128], to: [28, -32], walk: [26, 73], face: 0, throws: [{ f: 75, to: [-40, 14, 0], n: 18, high: 66, spin: 330 }] },
      { kind: K, from: [250, 6], to: [176, -8], walk: [40, 92], throws: [{ f: 95, to: [262, 70, 0], n: 24, high: 96, spin: -330 }] },
    ],
    shots: [{ by: 'bolts', f: 14, at: [40, -24, 0] }, { by: 'bombs', f: 69, at: [-46, 10, 0] }, { by: 'bolts', f: 74, at: [-18, 4, 66] }, { by: 'flames', f: 90, at: [-40, 14, 0], n: 16 }, { by: 'bolts', f: 94, at: [-62, -34, 0] }, { by: 'bombs', f: 108, at: [60, -10, 0] }],
    blows: [{ f: 33, p: [2, -8, 24], way: 0 }, { f: 37, p: [40, -20, 24], way: 0 }, ...HITS.map(([f], i) => ({ f, p: [f === 74 ? 42 : 58, Y + 2, f === 61 || f === 74 ? 50 : 38] as V3, way: 180, great: i === 2 || i === 5 })), { f: 95, p: [176, -10, 24], way: 0 }],
    swings: [[59.5, 63, 'R'], [72.5, 77, 'L']],
  };
})();

// ------------------------------------------------------------------------------------------------ THE BOXER
const boxerFight: Fight = (() => {
  const Y = -12, way = flow([[0, -330, Y], [5, -272, Y], [27, -34, Y], [30, -18, Y], [35, -8, Y], [38, 6, Y], [45, 48, 4], [48, 56, 6], [53, 70, 2], [58, 96, -10], [62, 102, -12], [70, 106, -14], [76, 98, -14], [80, 96, -14], [86, 74, -16], [89, 66, -16], [94, 74, -16], [102, 138, -18], [124, 390, -26]]);
  const zed = flow([[0, 38], [28, 37], [31, 33], [35, 34], [38, 27], [42, 56], [46, 40], [49, 31], [54, 30], [58, 23], [61, 44], [64, 62], [68, 48], [71, 31], [74, 38], [77, 34], [80, 38], [82, 29], [85, 44], [88, 34], [92, 32], [97, 38], [124, 38]]);
  const yaw = flow([[0, -22], [27, -22], [29.8, -66], [31, -62], [33, -2], [36, -10], [38, 40], [41, -60], [46, -250], [47.6, -290], [51, -384], [54, -392], [58, -420], [61, -384], [66, -392], [71, -400], [75, -510], [80, -525], [83.5, -566], [86.4, -492], [89, -500], [94, -392], [98, -372], [101, -430], [104, -392], [124, -382]]);
  const hips = flow([[0, -10], [29, -24], [33, -4], [38, 20], [42, -90], [47, -270], [51, -372], [54, -376], [58, -392], [62, -374], [70, -380], [75, -520], [82, -540], [86, -510], [90, -506], [95, -380], [124, -370]]);
  const dip = flow([[0, 50], [25, 48], [29.5, 28], [35, 20], [38, 34], [42, 6], [46, 14], [49, 24], [54, 30], [58, 48], [61, -8], [65, -24], [70, 14], [76, 16], [81, 28], [86.5, 22], [90, 20], [95, 44], [124, 52]]), roll = flow([[0, 0], [38, 0], [43, 14], [47, -12], [52, 0], [58, 10], [62, -8], [70, 0], [124, 0]]);
  // (his fists on his chest's own measure: before him, out to their own side, up from his waist)
  const FL = flow([[0, -10, 12, 4], [25, 0, 11, 13], [29, -2, 12, 14], [33, 12, 8, 15], [37, 14, 8, 16], [41, 16, 4, 18], [46, 10, 8, 14], [54, 14, 8, 14], [58, 20, 7, 14], [61, 4, 10, 6], [68, 12, 8, 16], [80, 17, 6, 18], [85, 14, 7, 18], [87, 2, 10, 14], [92, 14, 9, 12], [99.6, -2, 12, 13], [107, 10, 9, 10], [124, -10, 12, 4]]);
  const FR = flow([[0, 14, 9, 12], [25, 12, 9, 13], [30, 8, 9, 14], [31.8, -5, 12, 14], [37, 12, 8, 14], [38, 10, 7, 15], [42, 10, 12, 16], [45, 6, 28, 17], [47, 2, 46, 15], [48, 4, 42, 15], [51, 10, 9, 14], [55, 0, 12, 2], [58.4, -6, 11, -7], [60.6, 26, 0, 28], [64, 14, 1, 45], [69, 12, 6, 26], [76, 12, 6, 17], [82, -4, 12, 12], [85, -9, 13, 13], [92, 10, 8, 12], [107, 14, 8, 12], [124, 14, 9, 12]]);
  const wx = (f: number): number => way(f)[0], wy = (f: number): number => way(f)[1], [r1, r2] = strides(3, 26, wx, wy, 4, 2.4, 9, 3.4), [q1, q2] = strides(94, 124, wx, wy, 4, 2.4, 9, 3.4);
  const footL = steps([[0, 1, -330, Y + 4], ...r1, [27.5, 31, 2, Y + 6, 0], [32.5, 38.6, 14, Y + 5, 10], [47.5, 54, 62, 14, 0], [57, 60.2, 110, -5, 0], [71, 75, 100, -20, -160], [77.5, 82.5, 88, -20, -170], [88, 92, 54, -22, -180], ...q1, [140, 150, 500, -20]], 15);
  const footR = steps([[0, 1, -300, Y - 4], ...r2, [28.5, 32, -34, Y - 6, -20], [34, 38.4, -14, Y - 7, -20], [46, 52, 40, -4, -30], [55, 59.6, 82, -20, -40], [70, 73, 114, -6, -150], [75.5, 82.8, 108, -8, -160], [87, 91, 84, -10, -150], ...q2, [140, 150, 500, -28]], 15);
  // (the straight blows: the fist goes to whom it is meant for, out of the telescope and back)
  const JABS: readonly (readonly [number, number, V3])[] = [[30, 1, [40, -9, 48]], [33, -1, [46, -9, 48]], [86, -1, [22, -18, 47]], [101, 1, [192, -14, 47]]];
  const blow = (f: number, e: number, v: V3): V3 => { for (const [h, s, to] of JABS) if (s === e) { const d = f - h; if (d > -1.6 && d < 3.6) return lerp3(v, to, d <= 0 ? ((d + 1.6) / 1.6) ** 1.5 : 1 - ease((d - 1) / 2.6)); } return v; };
  const golem = (f: number): Golem => {
    const [x, y] = way(f), [z] = zed(f), [yw] = yaw(f), [hy] = hips(f), [dp] = dip(f), [ro] = roll(f), C: F3 = frame([x, y, z], yw, dp * 0.6, ro), h = (v: number[], e: number): V3 => P(C, v[0], e * v[1], v[2]);
    const air = Math.max(0, z - 41) * 0.8, a = footL(f), b = footR(f), up = (q: Foot, k: number): Foot => (air > 1 ? { ...q, p: [q.p[0], q.p[1], Math.max(q.p[2], air * k)], dip: Math.max(q.dip ?? 0, Math.min(55, air * 3)) } : q);
    const foe = f < 36 ? [40, -8] : f < 50 ? [86, 26] : f < 70 ? [128, -12] : f < 92 ? [26, -18] : [230, -12], look = norm(add(norm(sub([foe[0], foe[1], 40], [x, y, z + 28])), [0, -0.75, 0]));
    return { who: 'boxer', at: [x, y, 0], pose: { p: [x, y, z], yaw: yw, hips: hy, dip: dp, roll: ro, fistL: blow(f, 1, h(FL(f), 1)), fistR: blow(f, -1, h(FR(f), -1)), footL: up(a, 1), footR: up(b, f > 60 && f < 70 ? 1.5 : 0.75), look: dot(look, C.f) > 0 ? look : C.f } };
  };
  return {
    name: 'boxer', n: 126, golem, hold: [47, 47, 61, 61, 61, 86], still: 62, strip: [16, 30, 42, 46, 58, 62],
    foes: [
      { kind: A, from: [84, -8], to: [40, -8], walk: [0, 26], throws: [{ f: 30, to: [46, -8, 0], n: 4, high: 3, spin: -10 }, { f: 33, from: [46, -8, 0], to: [112, -84, 0], n: 20, high: 66, spin: -380 }] },
      { kind: M, from: [142, 34], to: [90, 26], walk: [0, 44], throws: [{ f: 47, to: [-44, 14, 0], n: 21, high: 104, spin: 480 }, { f: 69, to: [-10, 84, 0], n: 18, high: 64, spin: 260 }] },
      { kind: A, from: [190, -12], to: [124, -12], walk: [0, 56], throws: [{ f: 61, to: [150, 20, 0], n: 60, high: 560, spin: -700 }], off: 1 },
      { kind: K, from: [-24, -120], to: [22, -18], walk: [36, 84], face: 0, throws: [{ f: 86, to: [-58, -26, 0], n: 17, high: 62, spin: 420 }, { f: 104, to: [-24, -92, 0], n: 18, high: 56, spin: 240 }] },
      { kind: A, from: [260, 10], to: [192, -14], walk: [40, 98], throws: [{ f: 101, to: [270, 66, 0], n: 22, high: 90, spin: -360 }] },
    ],
    shots: [{ by: 'bolts', f: 12, at: [60, -8, 0] }, { by: 'bombs', f: 57, at: [-44, 14, 0] }, { by: 'bolts', f: 61, at: [-6, 18, 82] }, { by: 'flames', f: 88, at: [-40, 4, 0], n: 16 }, { by: 'bolts', f: 103, at: [-58, -26, 0] }, { by: 'bombs', f: 112, at: [40, 10, 0] }],
    blows: [{ f: 30, p: [42, -10, 48], way: 0 }, { f: 33, p: [46, -8, 48], way: 0 }, { f: 47, p: [88, 20, 50], way: 170, great: true }, { f: 61, p: [122, -12, 58], way: 90, great: true }, { f: 86, p: [22, -18, 46], way: 180, great: true }, { f: 101, p: [194, -14, 46], way: 0 }],
    swings: [[42, 49, 'R'], [58.6, 65, 'R'], [84.8, 88, 'R']],
  };
})();

// ------------------------------------------------------------------------------------------------ THE HOUND
const houndFight: Fight = (() => {
  const S1 = 27, E1 = 44, S2 = 76, E2 = 90, C1: V3 = [4, -10, 0], C2: V3 = [128, -16, 0];
  const way = flow([[0, -330, -10], [22, -42, -10], [25, -12, -10], [27, 18, -10], [44, 4, -24], [48, 10, -14], [52, 34, 0], [56, 64, 12], [59, 66, 14], [63, 60, 12], [67, 70, 4], [72, 110, -10], [76, 142, -16], [90, 128, -30], [94, 140, -24], [122, 480, -34]]);
  const zed = flow([[0, 38], [22, 38], [24, 34], [26, 32], [28, 33], [44, 38], [47, 28], [51, 58], [55, 40], [57, 31], [60, 30], [63, 48], [66, 38], [69, 34], [73, 38], [76, 31], [90, 38], [93, 30], [97, 38], [122, 38]]);
  // (the swing: once round and a quarter, slow into it, let go as he comes past us)
  const spin = (f: number, a: number, b: number): number => { const k = clamp((f - a - 1) / (b - a - 1)); return -450 * (k * k * (1.55 - 0.55 * k)); };
  const yaw = (f: number): number => (f < S1 ? flow([[0, 0], [20, 0], [27, -4]])(f)[0] : f <= E1 ? -4 + spin(f, S1, E1) : f < S2 ? flow([[E1, -454], [47, -430], [51, -346], [56, -340], [60, -352], [63, -346], [68, -384], [76, -366]])(f)[0] : f <= E2 ? -366 + spin(f, S2, E2) : flow([[E2, -816], [94, -760], [98, -724], [122, -722]])(f)[0]);
  const swing = (f: number): number => (f >= S1 && f <= E1 ? 1 : f >= S2 && f <= E2 ? 2 : 0);
  const mid = (f: number): V3 => { const s = swing(f); if (!s) { const [x, y] = way(f); return [x, y, zed(f)[0]]; } const C = s === 1 ? C1 : C2, r = 14, a = yaw(f) * D; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, zed(f)[0]]; };
  // (his gallop: gathered, then flung out: hind pair, fore pair, and twice in a stride no foot on the floor)
  const beat = (f: number): number => ((((f - 1) % 8) + 8) % 8) / 8;
  const running = (f: number): boolean => f < 22 || f > 97;
  const gait = (off: number, x: number, y: number): ((f: number) => Foot) => (f) => { const b = (beat(f) - off + 1) % 1, on0 = 0.27, [mx, my] = way(f), v = way(f + 0.5)[0] - way(f - 0.5)[0]; if (b < on0) { const back = b / on0; return { p: [mx + x + 15 - v * 8 * on0 * back, my + y, 0], yaw: 0, dip: 0 }; } const s = (b - on0) / (1 - on0), k = ease(s); return { p: [mx + x + 15 - v * 8 * on0 + (v * 8 * on0) * k, my + y, Math.sin(s * Math.PI) * 17], yaw: 0, dip: s < 0.6 ? 66 * Math.sin((s / 0.6) * Math.PI) : -14 * Math.sin(((s - 0.6) / 0.4) * Math.PI) }; };
  const run = { fl: gait(0.5, 4, 5), fr: gait(0.62, 6, -5), hl: gait(0.0, -38, 5), hr: gait(0.12, -36, -5) };
  const set = {
    fl: steps([[22, 23.5, 2, -4], [26, 27.5, 30, -4]], 10), fr: steps([[22, 24, 6, -16], [26.5, 27.5, 34, -17]], 10), hl: steps([[22, 25.5, -40, -4]], 10), hr: steps([[22, 26, -44, -16]], 10),
    fl2: steps([[44, 48.5, 14, -34, -90], [55.5, 61.5, 78, 20, -10], [66, 69, 84, 4, -20], [73, 76, 152, -8, -6]], 16), fr2: steps([[44, 48, -4, -36, -90], [56, 61, 80, 6, -10], [67, 70, 92, -4, -20], [74, 76, 154, -24, -6]], 16),
    hl2: steps([[44, 50, -6, 4, -20], [57, 64, 34, 16, -10], [70, 74, 78, 2, -10]], 16), hr2: steps([[44, 49.6, 14, 8, -20], [56.5, 63.6, 32, 2, -10], [71, 74.6, 82, -16, -10]], 16),
    fl3: steps([[90, 93, 138, -40, -90], [97, 99, 176, -20]], 14), fr3: steps([[90, 92.6, 120, -42, -90], [97.5, 99, 180, -32]], 14), hl3: steps([[90, 94.5, 118, -4, -20], [99, 101, 146, -18]], 14), hr3: steps([[90, 94, 138, 0, -20], [99, 101, 150, -30]], 14),
  };
  /** A foot in the swing: it is set down on the round his body goes, and set down again, by pairs across. */
  const round = (f: number, a: number, pair: number, r: number, l: number): Foot => { const C = f < 60 ? C1 : C2, per = 4, t = f - a + pair * 2, i = Math.floor(t / per), k = (t - i * per) / per, at = (n: number): Foot => { const w = yaw(clamp(a + n * per - pair * 2 + 1.2, a, a + 17)), F = frame(C, w); return { p: P(F, r, l, 0), yaw: w }; }; const p = at(i), q = at(i + 1), s = clamp((k - 0.45) / 0.55); return { p: add(lerp3(p.p, q.p, ease(s)), [0, 0, Math.sin(s * Math.PI) * 9]), yaw: (p.yaw ?? 0) + ((q.yaw ?? 0) - (p.yaw ?? 0)) * s, dip: 40 * Math.sin(s * Math.PI) }; };
  const gape = flow([[0, 24], [16, 24], [23, 84], [26, 88], [27, 7], [43.5, 7], [44.5, 64], [49, 40], [53, 90], [56, 92], [57, 7], [62, 7], [63, 74], [68, 34], [73, 88], [75.5, 90], [76, 7], [89.5, 7], [90.5, 70], [98, 26], [122, 24]]);
  const neckUp = flow([[0, 22], [20, 20], [24, 4], [27, -30], [31, 2], [44, 10], [50, 30], [55, -8], [57, -34], [59, -36], [62.5, 74], [66, 40], [72, 14], [76, -30], [80, 2], [90, 10], [98, 22], [122, 22]]);
  const dip0 = flow([[0, 0], [22, 0], [24, 10], [27, 22], [30, 4], [44, -4], [48, -14], [51, -16], [55, 20], [57, 30], [60, 26], [63, -26], [66, -8], [72, 0], [76, 22], [79, 4], [90, -4], [93, -10], [98, 0], [122, 0]]);
  const pose0 = (f: number): HoundPose => {
    const p = mid(f), yw = yaw(f), s = swing(f), go = running(f), b = beat(f), dp = dip0(f)[0] + (go ? 11 * Math.sin(b * 2 * Math.PI + 2.4) : 0), z = go ? p[2] + 3.5 * Math.sin(b * 4 * Math.PI + 1) : p[2], air = Math.max(0, z - 44) * 0.9;
    const a = s === 1 ? S1 : S2, up = (q: Foot, k: number): Foot => (air > 1 ? { ...q, p: [q.p[0], q.p[1], Math.max(q.p[2], air * k)], dip: Math.max(q.dip ?? 0, 40) } : q), T = f < 44 ? '' : f < 76 ? '2' : '3';
    const feet = s ? { fl: round(f, a, 0, 24, 8), fr: round(f, a, 1, 24, -8), hl: round(f, a, 1, -17, 9), hr: round(f, a, 0, -17, -9) } : go ? { fl: run.fl(f), fr: run.fr(f), hl: run.hl(f), hr: run.hr(f) } : { fl: up((set as never)['fl' + T] ? ((set as Record<string, (f: number) => Foot>)['fl' + T])(f) : run.fl(f), 1), fr: up((set as Record<string, (f: number) => Foot>)['fr' + T](f), 0.8), hl: up((set as Record<string, (f: number) => Foot>)['hl' + T](f), 0.7), hr: up((set as Record<string, (f: number) => Foot>)['hr' + T](f), 0.55) };
    const F = frame(p, yw);
    return { p: [p[0], p[1], z], yaw: yw, dip: dp, roll: s ? 13 : 0, rump: s ? 16 : 0, rumpDip: go ? 15 * Math.sin(b * 2 * Math.PI + 0.6) : 0, ...feet, neckYaw: s ? -20 : -20, neckUp: neckUp(f)[0], gape: gape(f)[0], look: s ? undefined : at3([0, 0, 0], F.f, 1, [0, 0, 1], -0.25) };
  };
  // (where one way of going gives over to the next, a foot steps from where it stood to where it is wanted: it is never simply somewhere else)
  const TURNS = [22, S1, E1 + 1, S2, E2 + 1, 98], pose = (f: number): HoundPose => {
    const q = pose0(f), T = TURNS.find((t) => f >= t && f < t + 4); if (T === undefined) return q;
    const was = pose0(T - 1), k = (f - T + 1) / 5, go = (a: Foot, b: Foot): Foot => { const far = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]); return far < 1.5 ? b : { p: add(lerp3(a.p, b.p, ease(k)), [0, 0, Math.sin(k * Math.PI) * Math.min(11, 3 + far * 0.3)]), yaw: b.yaw, dip: 40 * Math.sin(k * Math.PI) }; };
    return { ...q, fl: go(was.fl, q.fl), fr: go(was.fr, q.fr), hl: go(was.hl, q.hl), hr: go(was.hr, q.hr) };
  };
  const golem = (f: number): Golem => { const q = pose(f); return { who: 'hound', at: [q.p[0], q.p[1], 0], pose: q }; };
  return {
    name: 'hound', n: 124, turrets: { bolts: [-158, 88, 0] }, golem, hold: [44, 44, 44, 57, 90, 90], still: 36, strip: [12, 25, 31, 36, 41, 45],
    foes: [
      { kind: A, from: [96, -10], to: [52, -10], walk: [0, 27], held: [27, 44], throws: [{ f: 44, to: [-58, 4, 0], n: 18, high: 52, spin: 420 }, { f: 64, to: [-20, -92, 0], n: 18, high: 60, spin: 260 }] },
      { kind: K, from: [118, 44], to: [40, 36], walk: [0, 36], throws: [{ f: 34, to: [92, 96, 0], n: 20, high: 70, spin: -300 }] },
      { kind: M, from: [170, 22], to: [96, 10], walk: [0, 54], held: [57, 63], throws: [{ f: 63, to: [-50, -24, 0], n: 21, high: 120, spin: 560 }, { f: 85, to: [-14, 84, 0], n: 18, high: 60, spin: 240 }] },
      { kind: A, from: [250, -14], to: [178, -16], walk: [10, 75], held: [76, 90], throws: [{ f: 90, to: [-34, 12, 0], n: 21, high: 64, spin: 480 }] },
      { kind: A, from: [230, 80], to: [112, 62], walk: [0, 42], throws: [{ f: 41, to: [160, 110, 0], n: 20, high: 80, spin: -330 }] },
      { kind: K, from: [250, 26], to: [166, 24], walk: [20, 80], throws: [{ f: 83, to: [226, 84, 0], n: 20, high: 70, spin: -300 }] },
    ],
    shots: [{ by: 'bolts', f: 10, at: [60, -10, 0] }, { by: 'bombs', f: 29, at: [114, 60, 0] }, { by: 'bolts', f: 35, at: [50, 46, 62] }, { by: 'bombs', f: 52, at: [-58, 4, 0] }, { by: 'bolts', f: 84, at: [-50, -24, 0] }, { by: 'flames', f: 104, at: [-34, 12, 0], n: 14 }, { by: 'bombs', f: 114, at: [30, 10, 0] }],
    blows: [{ f: 27, p: [48, -10, 14], way: 0 }, { f: 34, p: [42, 34, 30], way: 60, great: true }, { f: 57, p: [98, 14, 14], way: 0 }, { f: 83, p: [168, 22, 30], way: 30, great: true }, { f: 76, p: [176, -16, 14], way: 0 }],
    swings: [],
  };
})();
export const FIGHTS: Record<string, Fight> = { roller: rollerFight, boxer: boxerFight, hound: houndFight };
void mul;
