// THE ASSASSIN'S MOVES: keys on the heroes' bones, thirty pictures a second unless a list says otherwise. x is the way he faces, y his left, z up.
// STILL, THEN SUDDEN: between two moves nothing of him stirs but the hem; in a move he is there before his cloak is.
import { UNITS_PER_TILE } from '../moves3';
import { bonesAt, dot, heading, lerp3, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { AS_BODY, hang } from './assassin';
import type { Around, Blade, Sheetful } from './assassin';

export const FR = 1 / 30;
export const TILE = UNITS_PER_TILE;
type P = Partial<Bones>;
const D = Math.PI / 180, B = AS_BODY;
const toes = (deg: number): number => B.ball * Math.sin(deg * D) + B.ankle * Math.cos(deg * D) - B.ankle;
/** Left foot, right foot: where it stands, up, on its toes so far, turned, its knee. */
const L = (x: number, y = 0, z = 0, p = 0, turn = 8, knee = 6): P => ({ lfx: x, lfy: y, lfz: z + (p > 0 ? toes(p) : 0), lfp: p, lft: turn, lk: knee });
const R = (x: number, y = 0, z = 0, p = 0, turn = -30, knee = -16): P => ({ rfx: x, rfy: y, rfz: z + (p > 0 ? toes(p) : 0), rfp: p, rft: turn, rk: knee });
/** Right hand, left hand, from its own shoulder as the chest is turned: forward, to his left, up; then the way its blade points; then the elbow. */
const rh = (x: number, y: number, z: number, az: number, el: number, re = 0): P => ({ rhIn: 0, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re });
const lh = (x: number, y: number, z: number, az: number, el: number, le = 0): P => ({ lhIn: 0, lhx: x, lhy: y, lhz: z, pAz: az, pEl: el, le });
/** ... from his shoulder, but by the way he faces, however the chest is turned. */
const rf = (x: number, y: number, z: number, az: number, el: number, re = 0): P => ({ rhIn: 1, rhx: x, rhy: y, rhz: z, wAz: az, wEl: el, re });
const lf = (x: number, y: number, z: number, az: number, el: number, le = 0): P => ({ lhIn: 1, lhx: x, lhy: y, lhz: z, pAz: az, pEl: el, le });
const at = (f: number, ...p: P[]): Key3 => ({ at: f * FR, pose: Object.assign({}, ...p) as P });

/** HIS HOLD: elbows in at his ribs, both fists before his belt, the left a finger higher; each blade down out of the bottom of the fist and BACK along the under side of the forearm (so far past
 * straight down: `BACK`), as a fighter holds a knife point down; never two sticks beside his shins. */
const IN_R = -4, IN_L = 28, BACK = 23, D_R = -90 - BACK, D_L = -88 - BACK;
/** ... by the way he faces, for the moves that end in it. */
const HELD: P = { ...rf(10.7, -2.1, -11.6, 0, D_R, IN_R), ...lf(7, 1.7, -9.8, 0, D_L, IN_L) };
/** HE STANDS: on one line, his weight behind, elbows at his ribs, both fists before his belt and the blades down and back out of them; the head laid over like a bird's. */
export const REST: Bones = {
  ...standing(B),
  ...L(8.5, -1.8, 0, 22, 2, 2), ...R(-5, 1.0, 0, 0, -52, -34),
  px: -2.5, pz: -1.8, yaw: -18, twist: -8, pitch: -4, bend: 7, side: 3, faceTurn: 0, faceUp: 5, faceTilt: 13,
  ...rh(11.32, 2.55, -10.90, 0, D_R, IN_R), ...lh(6.22, 4.37, -9.50, 0, D_L, IN_L),
} as Bones;
/** IN TOWN: the cloak shut before him, nothing in his hands, his arms folded under it. */
export const TOWN: Bones = { ...REST, ...L(1.5, -1.0, 0, 0, 10, 8), ...R(-1.5, 1.0, 0, 0, -14, -10), px: 0, pz: -0.4, yaw: 0, twist: 0, bend: 2, ...rh(4.5, 3, -15, 60, 0, 16), ...lh(4.5, -3, -16, -60, 0, 16), faceTilt: 14 } as Bones;

const FIELDS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lhx', 'lhy', 'lhz', 'rhx', 'rhy', 'rhz', 'le', 're', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'pAz', 'pEl', 'out', 'pt'] as const;
/** One curve through every key, never past one (as warrior_up_moves.ts smoothKeys, for his own body and both his hands). */
export function smooth(keys: readonly Key3[], rest: Bones, round = false): Key3[] {
  const Q = keys.map((k) => {
    const q = { ...rest, ...k.pose } as Bones, s = solve(B, q as Posed), a = sub(s.handR, s.shoulderR), c = sub(s.handL, s.shoulderL);
    return { ...q, rhIn: 1 as const, rhx: a[0], rhy: a[1], rhz: a[2], lhIn: 1 as const, lhx: c[0], lhy: c[1], lhz: c[2] } as Bones & Record<string, number>;
  });
  const T = keys.map((k) => k.at), n = Q.length, tan: Record<string, number[]> = {};
  for (const f of FIELDS) {
    const y = Q.map((p) => p[f] as number), d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
    const ends = round ? (d[0] * d[n - 2] <= 0 ? 0 : (d[0] + d[n - 2]) / 2) : 0;
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? ends : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const u = 3 / Math.sqrt(r); m[i] = u * a * d[i]; m[i + 1] = u * b * d[i]; }
    }
    tan[f] = m;
  }
  const end = T[n - 1], N = Math.round(end * 120);
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = (i / N) * end;
    let j = 0;
    while (j < n - 2 && t >= T[j + 1]) j++;
    const h = T[j + 1] - T[j], u = (t - T[j]) / h, u2 = u * u, u3 = u2 * u, q = { ...Q[j] } as Bones & Record<string, number>;
    for (const f of FIELDS) q[f] = (2 * u3 - 3 * u2 + 1) * (Q[j][f] as number) + (u3 - 2 * u2 + u) * h * tan[f][j] + (-2 * u3 + 3 * u2) * (Q[j + 1][f] as number) + (u3 - u2) * h * tan[f][j + 1];
    return { at: t, pose: q, ease: 'lin' } as Key3;
  });
}

export interface AsMove {
  name: string;
  /** Pictures, and how many a second. */
  frames: number;
  fps: number;
  loop?: boolean;
  /** The picture in which the blow lands. */
  hit?: number;
  keys: Key3[];
  rest: Bones;
  town?: boolean;
  /** How far the game has carried him (dots) at a moment, for his cloak. */
  gone?: (t: number) => number;
  air?: (t: number) => V3;
  /** How freely his cloak may fall over him (his fall: 1). */
  free?: (t: number) => number;
  /** How hard the air holds his cloak. */
  drag?: number;
  /** It ends as he stands: his cloak too, by its last picture. */
  home?: boolean;
  /** When his blades cut the air: which of them, from which picture to which. */
  swept?: readonly (readonly ['r' | 'l', number, number])[];
  /** What is besides him at a moment. */
  with?: (t: number, s: Skeleton, q: Bones) => Partial<Around>;
  /** The move he comes out of (its cloak as it hangs). */
  after?: { move: AsMove; t: number };
}
/** FITTED: by how much a key's hands are moved, so that on the way from the hold and back to it no blade touches him (tools/heroes6_assassin_check.ts). */
type Fit = readonly (readonly [number, Partial<Record<keyof Bones, number>>])[];
export const FIT: Record<string, Fit> = {
  tap2: [[1, { rhx: -0.6, rhz: 1.0 }]],
  hold: [[1, { rhy: 0.6, lhy: -4.6, lhz: -3.6, pEl: -14 }]],
  hold_end: [[6, { rhx: -0.5, rhy: -1.6, rhz: 1.2, re: -10.3, wEl: 0.9 }]],
  big_in: [[1, { rhx: 2.1, rhy: -4.8, rhz: 2, lhy: 2.6, pEl: 1.7 }]],
  struck_f: [[3, { rhx: 2.2, rhy: -3.5, rhz: -1.8, wEl: 7.4 }]],
  stand_toss: [[1, { rhx: 0.4, rhy: -1.5, rhz: 0.2, re: -1.2, wEl: -1.2 }], [5, { rhx: 1.2, rhy: -0.4, wEl: 1.2 }]],
  tap1: [[1, { lhx: 2.9, lhy: 0.3, lhz: 1.6, pEl: 4.7 }], [2, { lhy: -4.4 }]],
  fall: [[2, { rhx: -0.3, rhy: -0.4 }]],
  struck_b: [[3, { rhx: 1.9, rhy: -3.7, rhz: -0.8, wEl: 10.5, lhy: 0.4 }]],
};
export const RAW: Record<string, { keys: readonly Key3[]; rest: Bones; round?: boolean }> = {};
export const fitted = (keys: readonly Key3[], fit: Fit, rest: Bones): Key3[] => keys.map((k, i) => {
  const p = { ...k.pose } as Record<string, number>, was = rest as unknown as Record<string, number>;
  for (const [j, by] of fit) if (j === i) for (const [f, v] of Object.entries(by)) p[f] = (p[f] ?? was[f]) + (v as number);
  return { ...k, pose: p as P };
});
const move = (name: string, frames: number, keys: Key3[], more: Partial<AsMove> = {}): AsMove => {
  const rest = more.town ? TOWN : REST;
  RAW[name] = { keys, rest, round: more.loop };
  return { name, frames, fps: 30, rest, ...more, keys: smooth(fitted(keys, FIT[name] ?? [], rest), rest, more.loop) };
};
const K = new Map<string, { s: Skeleton; q: Posed }>();
export function posed(m: AsMove, t: number): { s: Skeleton; q: Posed } {
  const key = `${m.name}|${Math.round(t * 480)}`;
  let r = K.get(key);
  if (!r) { const q = bonesAt(m.keys, m.rest, t); r = { q, s: solve(B, q) }; K.set(key, r); }
  return r;
}
const CLOTH = new Map<AsMove, Sheetful[]>();
/** The whole of a picture: bones, cloak, and what is besides. */
export function frameOf(m: AsMove, i: number): { s: Skeleton; q: Posed; around: Around } {
  let c = CLOTH.get(m);
  if (!c) {
    const a = m.after;
    CLOTH.set(m, (c = hang((t) => posed(m, Math.min(t, (m.frames - (m.loop ? 0 : 1)) / m.fps)), m.frames, m.fps, { gone: m.gone, air: m.air, loop: m.loop, shut: m.town ? 1 : 0, free: m.free, drag: m.drag, from: a ? () => posed(a.move, a.t) : undefined })));
  }
  const t = i / m.fps, p = posed(m, t);
  const back = m.home ? Math.min(1, Math.max(0, (i - (m.frames - 8)) / 7)) : 0;
  if (back > 0) {
    // (laid back where it hangs when he stands, little by little)
    const e = back * back * (3 - 2 * back), rest = frameOf(STAND, 0).around.cloth;
    // (out of the roll he is on one knee yet: it settles as it would hang from him THERE, not up where he will stand)
    const low: V3 = m.name === 'roll' ? sub(p.s.neck, posed(STAND, 0).s.neck) : [0, 0, 0];
    c[i] = c[i].map((row, a) => row.map((q, b): V3 => [0, 1, 2].map((k) => { const to = k === 2 ? Math.max(0.6, rest[a][b][k] + low[k]) : rest[a][b][k] + low[k]; return q[k] + (to - q[k]) * e; }) as unknown as V3));
  }
  const swept = (m.swept ?? []).filter(([, a, b]) => i >= a && i <= b).map(([hand, a]) => Array.from({ length: 40 }, (_, k): readonly [V3, V3] => {
    const f = Math.max(a - 1.2, i - k * 0.05), { s, q } = posed(m, f / m.fps), g = hand === 'r' ? heading(q.wAz, q.wEl) : heading(q.pAz, q.pEl), h = hand === 'r' ? s.handR : s.handL;
    return [[h[0] + g[0] * 3, h[1] + g[1] * 3, h[2] + g[2] * 3], [h[0] + g[0] * 21, h[1] + g[1] * 21, h[2] + g[2] * 21]];
  }));
  return { ...p, around: { cloth: c[i], ...(swept.length ? { swept } : {}), ...(m.town ? { empty: [true, true] as const, within: true } : {}), ...m.with?.(t, p.s, p.q) } };
}

// ---------------------------------------------------------------------------------------------
// AT REST. Two seconds; his ribs rise by half a dot, the hem goes by itself.
export const STAND = move('stand', 24, [at(0, {}), at(30, { pz: -2.0, bend: 4.6 }), at(60, {})], { fps: 12, loop: true });

// THE TAP: THREE STABS, the quickest hands in the game. After each he is as still as before.
// ONE, FROM ABOVE: the right arm goes up behind his ear, all of him tips after it, and it comes down in front of a full stride.
const tap1 = move('tap1', 15, [
  at(0, {}),
  at(2, { ...L(10, -1.4, 5, -4, 4, 6), ...R(-8, 1.2, 0, 20, -46, -28), px: -5, pz: -5, yaw: -62, twist: -32, pitch: -9, bend: -10, faceTilt: 4 }, rf(-9, -6, 12, 40, 52, 0), lf(12, 0, -5, 0, D_L, IN_L)),
  at(3, { ...L(13, -1.3, 5, -6, 3, 6), ...R(-8, 1.2, 0, 28, -40, -24), px: -4, pz: -5, yaw: -64, twist: -35, pitch: -8, bend: -11, faceTilt: 2 }, rf(-9, -6, 13, 40, 56, 0), lf(12, 1, -5, 0, D_L, IN_L)),
  // (over his head, not through it)
  at(3.5, { ...L(19, -1.2, 4, -4, 2, 6), ...R(-9, 1.1, 0, 44, -24, -14), px: 6, pz: -7, yaw: -22, twist: -10, pitch: 8, bend: 4, faceTilt: 0 }, rf(4, -5, 19, 14, 26, 0), lf(0, 8, -5, -10, -132, 0)),
  // THE BLOW
  at(4, { ...L(25, -1, 0, 0, 2, 6), ...R(-10, 1, 0, 56, -10, -6), px: 15, pz: -10, yaw: 34, twist: 26, pitch: 24, bend: 22, faceTilt: 0, faceUp: 4 }, rf(19, 4, -5, 4, -30, 0), lf(-13, 8, -4, -20, -150, 0)),
  at(6, { ...L(25, -1, 0, 0, 2, 6), ...R(-10, 1, 0, 58, -8, -6), px: 16.5, pz: -12, yaw: 42, twist: 30, pitch: 26, bend: 25, faceTilt: 0, faceUp: 4 }, rf(18, 6, -8, 8, -40, 0), lf(-14, 7, -2, -15, -156, 0)),
  at(9, { ...L(20, -1.2, 2, 0, 3, 6), ...R(-8, 1.1, 0, 26, -32, -18), px: 6, pz: -5, yaw: -4, twist: 4, pitch: 8, bend: 10, faceTilt: 6 }, rf(13, -2, -13.6, 0, D_R, 40), lf(12, 2.6, -12, 0, D_L, 40)),
  at(12, {}), at(14, {}),
], { hit: 4, home: true, swept: [['r', 4, 5]] });
// TWO, ACROSS: he drops under it and comes round out of the hips, the left blade flat, from his right shoulder out to his left; the right foot passes.
const tap2 = move('tap2', 15, [
  // (the same ways said otherwise round, so that the blades go up from here by the short way)
  at(0, { pAz: -180, pEl: -180 - D_L }),
  at(2, { ...L(6, -1.5, 0, 0, -10, -8), ...R(2, 0.5, 5, 0, -30, -16), px: 0, pz: -10, yaw: -70, twist: -36, pitch: 8, bend: 14, side: 8, faceTilt: 0 }, lf(2, -13, 4, -142, 16, -40), rf(-6, -8, -10, 30, -130, 0)),
  at(3, { ...L(6, -1.5, 0, 0, -4, -4), ...R(7, 0.4, 5, 0, -24, -12), px: 2, pz: -11, yaw: -72, twist: -38, pitch: 9, bend: 14, side: 8, faceTilt: 0 }, lf(1, -13, 4, -146, 18, -40), rf(-6, -9, -9, 30, -134, 0)),
  // THE BLOW
  at(4, { ...L(0, -1.5, 0, 50, 20, 10), ...R(23, 0.5, 0, 0, 8, 2), px: 15, pz: -12, yaw: 28, twist: 30, pitch: 14, bend: 12, side: -6, faceTilt: 0 }, lf(18, 4, 0, 12, 2, -30), rf(-12, -9, -4, 20, -150, 0)),
  at(5.6, { ...L(0, -1.5, 0, 52, 26, 14), ...R(23, 0.5, 0, 0, 10, 2), px: 16, pz: -12.5, yaw: 52, twist: 36, pitch: 10, bend: 10, side: -8, faceTilt: 0 }, lf(8, 17, 2, 72, 4, -20), rf(-9, -11, -4, 40, -150, 0)),
  at(7, { ...L(0, -1.5, 0, 52, 28, 14), ...R(23, 0.5, 0, 0, 10, 2), px: 15, pz: -12, yaw: 58, twist: 38, pitch: 8, bend: 9, side: -8, faceTilt: 4 }, lf(2, 19, 3, 96, 0, -10), rf(-8, -11, -5, 40, -146, 0)),
  at(9.4, { ...L(4, -1.5, 3, 0, 8, 8), ...R(9, 0.8, 0, 0, -20, -12), px: 5, pz: -5, yaw: 6, twist: 8, pitch: 3, bend: 8, faceTilt: 10 }, lf(12, 2.6, -12, 0, D_L, 40), rf(13, -2, -13.6, 0, D_R, 40)),
  at(12, {}), at(14, {}),
], { hit: 4, home: true, swept: [['l', 4, 6]] });
// THREE, BOTH: off the floor with both arms flung back, the cloak wide open behind him, and down on both points, crossed.
const tap3 = move('tap3', 18, [
  at(0, { wAz: -180, wEl: -180 - D_R, pAz: 180, pEl: -180 - D_L }),
  at(2, { ...L(5, -1.5, 0.8, 0, 4, 8), ...R(-6, 1.2, 0.8, 30, -30, -18), px: -1, pz: -13, yaw: -6, twist: 0, pitch: 18, bend: 20, faceTilt: 0, faceUp: 6 }, rf(-9, -7, -8, -160, -34, 0), lf(-9, 7, -8, 160, -34, 0)),
  at(4, { ...L(9, -1, 14, 30, 4, 12), ...R(-9, 0.8, 9, 60, -10, -8), px: 9, pz: 9, yaw: 0, twist: 0, pitch: 4, bend: -20, faceTilt: 0, faceUp: 0 }, rf(-3, -11, 15, -50, 46, 0), lf(-3, 11, 15, 50, 46, 0)),
  at(5, { ...L(19, -1, 9, 0, 4, 12), ...R(-8, 0.8, 10, 66, -8, -6), px: 15, pz: 4, yaw: 2, twist: 0, pitch: 16, bend: -18, faceTilt: 0, faceUp: 0 }, rf(-2, -10, 16, -40, 50, 0), lf(-2, 10, 16, 40, 50, 0)),
  at(6, { ...L(27, -1, 0, 0, 4, 10), ...R(-8, 1, 0, 60, -8, -6), px: 19, pz: -13, yaw: 0, twist: 0, pitch: 24, bend: 26, faceTilt: 0, faceUp: 8 }, rf(16, 7, -4, 22, -22, 0), lf(17, -7, -2, -22, -20, 0)),
  at(8, { ...L(27, -1, 0, 0, 4, 10), ...R(-8, 1, 0, 62, -8, -6), px: 20, pz: -15.5, yaw: 0, twist: 0, pitch: 25, bend: 29, faceTilt: 0, faceUp: 8 }, rf(14, 9, -6, 26, -28, 0), lf(15, -9, -4, -26, -26, 0)),
  at(12, { ...L(17, -1.2, 2.4, 0, 4, 8), ...R(-7, 1.1, 0, 26, -34, -20), px: 6, pz: -6, yaw: -14, twist: -2, pitch: 6, bend: 10, faceTilt: 8 }, rf(13, -2, -13.6, 0, D_R, 40), lf(12, 2.6, -12, 0, D_L, 40)),
  at(15, {}), at(17, {}),
], { hit: 6, home: true, swept: [['r', 6, 7], ['l', 6, 7]] });


// ---------------------------------------------------------------------------------------------
// HIS RUN: low, all lean and no bounce; the arms keep still, the cloak lies out behind him. 4.6 tiles a second.
const RUN_T = 16 * FR, RUN_V = 4.6 * TILE;
function stride(T: number, v: number, stand: number, rise: number, n: number, body: (u: number) => P, wide = 0.6): Key3[] {
  const foot = (u: number): { x: number; z: number; p: number } => {
    u = ((u % 1) + 1) % 1;
    const far = (v * T * stand) / 2;
    if (u < stand) { const k = u / stand; return { x: far - 2 * far * k, z: 0, p: k > 0.62 ? ((k - 0.62) / 0.38) * 48 : k < 0.12 ? -10 * (1 - k / 0.12) : 0 }; }
    const k = (u - stand) / (1 - stand), e = k * k * (3 - 2 * k);
    return { x: -far + 2 * far * e, z: Math.sin(Math.PI * k ** 0.8) * rise, p: k < 0.6 ? 48 + 14 * Math.sin(k * 5) : 48 - 58 * ((k - 0.6) / 0.4) };
  };
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, l = foot(u), r = foot(u + 0.5);
    return { at: u * T, pose: { ...body(u), ...L(l.x, -B.stance * wide, l.z, Math.max(0, l.p), 4, 4), ...R(r.x, B.stance * wide, r.z, Math.max(0, r.p), -4, -4), ...(l.p < 0 ? { lfp: l.p } : {}), ...(r.p < 0 ? { rfp: r.p } : {}) } } as Key3;
  });
}
const sin1 = (u: number): number => Math.sin(u * Math.PI * 2), cos1 = (u: number): number => Math.cos(u * Math.PI * 2);
const run = move('run', 16, stride(RUN_T, RUN_V, 0.31, 9, 24, (u) => ({
  px: 3, pz: -5.4 + 1.5 * Math.cos((u - 0.42) * Math.PI * 4), yaw: 8 * cos1(u) , twist: -14 * cos1(u), pitch: 20, bend: 14, faceTurn: 0, faceUp: -2, faceTilt: 0,
  ...rf(13.7 - cos1(u) * 0.6, -1.8, -13.5, 0, -130, 8), ...lf(14 + cos1(u) * 0.6, 2.7, -13.1, 0, -130, 36),
})), { loop: true, gone: (t) => t * RUN_V, air: () => [0, 0, 80] });
// IN TOWN: the cloak shut, a black column that comes along; only the feet and the hem.
const WALK_T = 18 * FR, WALK_V = 4.6 * TILE;
const townStand = move('town_stand', 20, [at(0, {}), at(25, { pz: -0.8, bend: 2.6 }), at(50, {})], { fps: 12, loop: true, town: true });
const townWalk = move('town_walk', 18, stride(WALK_T, WALK_V, 0.3, 6, 24, (u) => ({ px: 1, pz: -4.2 + 0.9 * Math.cos((u - 0.4) * Math.PI * 4), yaw: 5 * cos1(u), twist: -5 * cos1(u), pitch: 8, bend: 6, faceTilt: 6, faceUp: -2 }), 0.7), { loop: true, town: true, gone: (t) => t * WALK_V });

// ---------------------------------------------------------------------------------------------
// THREE SMALL HABITS, twelve pictures a second.
/** Like a bird: the head goes over to the other side, all at once, and back. */
const tilt = move('stand_tilt', 24, [at(0, {}), at(10, {}), at(13, { faceTilt: -22, faceTurn: 8, yaw: -13 }), at(38, { faceTilt: -24, faceTurn: 8, yaw: -13 }), at(41, { faceTilt: 20 }), at(60, {})], { fps: 12, home: true });
/** Over the shoulder, without a foot moving. */
const look = move('stand_look', 24, [at(0, {}), at(6, { ...HELD, faceTurn: 70, faceTilt: 0, twist: 6 }), at(26, { ...HELD, faceTurn: 72, faceTilt: 10, twist: 8 }), at(31, { ...HELD, faceTurn: -70, faceTilt: 0, twist: -26 }), at(48, { ...HELD, faceTurn: -72, faceTilt: -10, twist: -28 }), at(56, { ...HELD, faceTurn: 0 }), at(60, {})], { fps: 12, home: true });
/** The right dagger tossed up, twice over, and caught without a look. */
const toss = move('stand_toss', 24, [at(0, {}), at(5, { ...rh(12, 5, -11.4, 0, D_R, IN_R), pz: -2.4 }), at(9, { ...rh(12.5, 4, -1, 0, -80, IN_R), faceUp: 0 }), at(16, { ...rh(12.5, 4, -4, 0, -80, IN_R) }), at(40, { ...rh(12.5, 4, -3, 0, -80, IN_R) }), at(44, { ...rh(12, 5, -9, 0, D_R, IN_R) }), at(52, {}), at(60, {})], {
  fps: 12, home: true,
  with: (t, s) => {
    const a = 9 * FR, b = 40 * FR;
    if (t < a - 1e-6 || t > b + 1e-6) return {};
    const k = (t - a) / (b - a), turn = -80 * D - k * Math.PI * 4;
    return { empty: [false, true], open: [false, false], loose: [{ at: [s.handR[0] + 1, s.handR[1], s.handR[2] + 4 + 4 * 34 * k * (1 - k)], way: [Math.cos(turn), 0, Math.sin(turn)] }] };
  },
});

// ---------------------------------------------------------------------------------------------
// HOLD: THE LAST ONE. He folds up into his own cloak and is not there; then he stands behind them, one hand on the shoulder.
const hold = move('hold', 7, [
  at(0, {}),
  at(1.5, { ...L(6, -1.4, 0, 20, 30, 24), ...R(-5, 1, 0, 24, -10, -4), yaw: 40, twist: 34, pz: -9, pitch: 10, bend: 16, faceTilt: 0 }, rh(9, 9, -3, 60, -60, 0), lh(8, -9, -4, -80, -50, 0)),
  at(4, { ...L(4, -1.4, 0, 30, 150, 150), ...R(-4, 1, 0, 30, 130, 130), yaw: 190, twist: 40, pz: -15, pitch: 6, bend: 24, faceTurn: 190, faceTilt: 0, faceUp: -20 }, rh(7, 9, -5, 230, -60, 0), lh(7, -9, -5, 110, -60, 0)),
  at(6, { ...L(3, -1.4, 0, 30, 330, 330), ...R(-3, 1, 0, 30, 310, 310), yaw: 350, twist: 20, pz: -20, pitch: 10, bend: 34, faceTurn: 350, faceTilt: 0, faceUp: -30 }, rh(6, 9, -7, 380, -70, 0), lh(6, -9, -7, 280, -70, 0)),
], { with: (t) => ({ gone: Math.max(0, (t / FR - 1.6) / 4.2), ...(t > 2.5 * FR ? { empty: [true, true] as const, within: true } : {}) }) });
/** (his left hand on the shoulder of one as tall as he, an arm's length before him) */
const SHOULDER: P = { lhIn: 2, lhx: 29, lhy: 5, lhz: 40, pAz: 100, pEl: -50, le: -10 };
const holdEnd = move('hold_end', 22, [
  at(0, { ...L(7, -1, 0, 0, 4, 4), ...R(-7, 1, 0, 24, -40, -24), px: -3, pz: -10, yaw: -50, twist: -34, pitch: 6, bend: 10, faceTilt: 0 }, SHOULDER, rf(-12, -7, -2, -170, -10, 0)),
  at(3, { ...L(8, -1, 0, 0, 4, 4), ...R(-8, 1, 0, 30, -40, -24), px: -1, pz: -4, yaw: -62, twist: -40, pitch: -4, bend: -6, faceTilt: 0, faceUp: 0 }, SHOULDER, rf(-14, -9, 3, 178, -4, 0)),
  // THE BLOW: under the ribs from behind, the whole hip in it, up on the back toes
  at(4, { ...L(9, -1, 0, 0, 4, 4), ...R(-8, 1, 0, 54, -8, -4), px: 6, pz: -3, yaw: 30, twist: 26, pitch: 10, bend: 8, faceTilt: 0, faceUp: 0 }, SHOULDER, rf(13, 3, -14, 4, 14, 0)),
  // (and there he stays, and puts his head round their shoulder)
  at(6, { ...L(9, -1, 0, 0, 4, 4), ...R(-8, 1, 0, 58, -8, -4), px: 7.5, pz: -2, yaw: 34, twist: 28, pitch: 12, bend: 10, side: 5, faceTilt: 24, faceTurn: -46 }, SHOULDER, rf(13.5, 4, -12, 4, 20, 0)),
  at(11, { ...L(9, -1, 0, 0, 4, 4), ...R(-8, 1, 0, 58, -8, -4), px: 7.5, pz: -2.4, yaw: 34, twist: 28, pitch: 12, bend: 11, side: 6, faceTilt: 30, faceTurn: -52 }, SHOULDER, rf(13.5, 4, -12, 4, 20, 0)),
  // (torn out, wide)
  at(13, { ...L(9, -1, 0, 0, 0, 0), ...R(-9, 1, 0, 16, -50, -30), px: -3, pz: -5, yaw: -56, twist: -38, pitch: -6, bend: -8, faceTilt: 6 }, lf(9, 5, -10, 0, D_L, 30), rf(-9, -15, 3, -120, 10, 0)),
  at(16, { ...L(8, -1, 0, 0, 2, 2), ...R(-8, 1, 0, 8, -50, -30), px: -3, pz: -4.6, yaw: -46, twist: -26, pitch: -4, bend: -2, faceTilt: 12 }, rf(9, -3, -9, -160, -58, 60), lf(5, 5.5, -9, 0, D_L, 30)),
  at(20, { wAz: -180, wEl: -180 - D_R }), at(21, { wAz: -180, wEl: -180 - D_R }),
], { hit: 4, home: true, swept: [['r', 4, 5], ['r', 12, 14]], with: (t) => (t < 1.6 * FR ? { gone: 0.75 - t / FR * 0.45 } : {}) });

// ---------------------------------------------------------------------------------------------
// THE LAST ONE GOES ON: FROM ONE TO THE NEXT, a tenth of a second each. Four ways through somebody, no two alike to the eye: low and across, round, over, and up from under. Each is six
// pictures of which the game has the last three (he is in the shade before that, his cloak already behind him): out of the shade; THE CUT, the jade open behind him; and past them.
const THROUGH = 5 * FR, HASTE = 9.5 * TILE;
const through = (name: string, keys: Key3[], more: Partial<AsMove> = {}): AsMove => move(name, 6, keys, { hit: 4, gone: (t) => HASTE * Math.min(t, THROUGH), drag: 9, with: (t) => (t < 3.5 * FR ? { gone: 0.34 } : {}), ...more });
/** ONE, LOW AND ACROSS: past them in one long stride, the right blade drawn through and out behind him, the left before his breast. */
const stepLow = through('step_low', [
  at(0, { ...L(12, -1.4, 3, 0, 4, 6), ...R(-9, 1.2, 0, 40, -20, -12), px: 2, pz: -11, yaw: 36, twist: 30, pitch: 22, bend: 14, faceTilt: 0, faceUp: 2 }, rf(9, 13, -3, -30, -8, 0), lf(9, -4, -7, -60, -44, 20)),
  at(3, { ...L(19, -1.4, 3, 0, 4, 6), ...R(-9, 1.2, 0, 46, -14, -8), px: 8, pz: -13, yaw: 30, twist: 26, pitch: 24, bend: 16, faceTilt: 0, faceUp: 2 }, rf(14, 9, -4, -62, -6, 0), lf(9, -4, -7, -60, -44, 20)),
  at(4, { ...L(27, -1.2, 0, 0, 4, 6), ...R(-14, 1.2, 0, 56, -10, -6), px: 15, pz: -17, yaw: -34, twist: -30, pitch: 26, bend: 14, side: -6, faceTilt: 0, faceUp: 6 }, rf(3, -21, 0, -158, 4, 0), lf(12, -1, -6, -70, -30, 24)),
  at(5, { ...L(27, -1.2, 0, 0, 4, 6), ...R(-15, 1.2, 0, 60, -10, -6), px: 16.5, pz: -18, yaw: -56, twist: -40, pitch: 24, bend: 12, side: -8, faceTilt: 0, faceUp: 6 }, rf(-10, -19, 3, -184, 12, 0), lf(12, -1, -6, -70, -30, 24)),
], { swept: [['r', 4, 5]], air: () => [0, 350, 300] });
/** TWO, ROUND: he goes by them turning, his back to where he goes, and the left blade comes round last. */
const stepRound = through('step_round', [
  at(0, { ...L(5, -1.4, 0, 30, 30, 30), ...R(-4, 1.2, 0, 30, 10, 10), px: 0, pz: -8, yaw: 60, twist: 30, pitch: 8, bend: 10, faceTurn: 0, faceTilt: 0 }, rh(9, 5, -6, 60, -30, 0), lh(12, 9, -4, 10, -20, 0)),
  at(3, { ...L(5, -3.4, 0, 40, 130, 130), ...R(-5, 3.2, 0, 20, 110, 110), px: 2, pz: -9, yaw: 158, twist: 34, pitch: 9, bend: 10, faceTurn: 158, faceTilt: 0 }, rh(3, -14, 1, 80, -14, 0), lh(14, 1, 0, 90, -6, 0)),
  at(4, { ...L(-9, -4.2, 0, 54, 236, 236), ...R(9, 3.8, 0, 0, 214, 214), px: 2, pz: -13, yaw: 250, twist: 40, pitch: 10, bend: 8, faceTurn: 236, faceTilt: 0 }, rh(-4, -17, 3, 160, -10, 0), lh(12, 14, 2, 334, 2, 0)),
  at(5, { ...L(-12, -2.6, 0, 58, 326, 326), ...R(15, 2.2, 0, 0, 340, 340), px: 5, pz: -15, yaw: 322, twist: 30, pitch: 14, bend: 10, faceTurn: 340, faceTilt: 0, faceUp: 2 }, rh(-5, -14, -1, 210, -16, 0), lh(1, 20, 3, 436, 6, 0)),
], { swept: [['l', 4, 5]], air: () => [0, 350, 300] });
/** THREE, OVER THEM: off the ground with his knees drawn up, both points straight down under him; and down on one knee. */
const stepOver = through('step_over', [
  at(0, { ...L(6, -1.2, 10, 40, 4, 10), ...R(-6, 1.0, 6, 60, -6, -6), px: 2, pz: 8, yaw: 0, twist: 0, pitch: 6, bend: -10, faceTilt: 0, faceUp: 0 }, rf(4, -8, 15, 0, 58, 0), lf(4, 8, 15, 0, 58, 0)),
  at(3, { ...L(11, -2.2, 27, 34, 8, 16), ...R(-7, 2.0, 24, 74, -8, -14), px: 4, pz: 21, yaw: 0, twist: 0, pitch: 22, bend: 10, faceTilt: 0, faceUp: -8 }, rf(8, -7, 13, -20, 62, 0), lf(8, 7, 13, 20, 62, 0)),
  at(4, { ...L(14, -2.6, 20, 20, 8, 18), ...R(-6, 2.4, 20, 78, -8, -16), px: 6, pz: 15, yaw: 0, twist: 0, pitch: 36, bend: 34, faceTilt: 0, faceUp: -20 }, rf(15, -4, -11, 0, -84, 0), lf(15, 4, -11, 0, -84, 0)),
  at(5, { ...L(13, -2.4, 0, 0, 8, 12), ...R(-10, 2.0, 0, 62, -10, -12), px: 3, pz: -19, yaw: 0, twist: 0, pitch: 32, bend: 26, faceTilt: 0, faceUp: 4 }, rf(-5, -16, -5, -150, -20, 0), lf(-5, 16, -5, 150, -20, 0)),
], { drag: 20, air: () => [300, 700, -200] });
/** FOUR, UP FROM UNDER: out of a crouch and past them, the right blade going up through them and on over his head, all of him drawn out after it. */
const stepUp = through('step_up', [
  at(0, { ...L(6, -1.4, 0, 20, 8, 8), ...R(-7, 1.2, 0, 30, -30, -20), px: 0, pz: -18, yaw: -46, twist: -30, pitch: 26, bend: 24, faceTilt: 0 }, rf(-4, -12, -8, -30, -10, 0), lf(12, -1, -1, -70, -10, 24)),
  at(3, { ...L(10, -1.4, 0, 10, 8, 8), ...R(-9, 1.2, 0, 44, -24, -14), px: 4, pz: -17, yaw: -24, twist: -16, pitch: 22, bend: 20, faceTilt: 0 }, rf(8, -9, -14, 0, -20, 0), lf(12, -1, -1, -70, -10, 24)),
  at(4, { ...L(15, -1.4, 0, 0, 6, 6), ...R(-9, 1.2, 0, 62, -10, -8), px: 9, pz: -3, yaw: 20, twist: 18, pitch: 2, bend: -8, faceTilt: 0, faceUp: 8 }, rf(16, -1, 10, 4, 44, 0), lf(-6, 11, -10, 60, -60, 0)),
  at(5, { ...L(15, -1.4, 0, 24, 6, 6), ...R(-8, 1.2, 0, 70, -10, -8), px: 10, pz: 3, yaw: 34, twist: 26, pitch: -8, bend: -20, faceTilt: 0, faceUp: 10 }, rf(5, 1, 21, 12, 84, 0), lf(-13, 9, -6, 110, -40, 0)),
], { swept: [['r', 4, 5]], air: () => [0, 420, 380] });
/** AND IT IS OVER: he comes up out of the last one with his back to them, both arms go down and out once, and the blades are clean. */
const FLICK_AT = 6;
const flick = move('flick', 20, [
  at(0, { ...L(27, -1.2, 0, 0, 4, 6), ...R(-15, 1.2, 0, 60, -10, -6), px: 16.5, pz: -18, yaw: -56, twist: -40, pitch: 24, bend: 12, side: -8, faceTilt: 0, faceUp: 6 }, rf(-13, -17, 3, -156, 8, 0), lf(12, -1, -6, -70, -30, 24)),
  at(3, { ...L(12, -1.4, 0, 0, 4, 5), ...R(-7, 1.1, 0, 20, -30, -20), px: 2, pz: -4, yaw: -16, twist: -8, pitch: 4, bend: 8, faceTilt: 4, faceUp: 0 }, rf(10.5, 5, -3, 60, -36, 10), lf(8, -5, -9.5, -60, -44, 10)),
  at(4.6, { ...L(8, -1.4, 0, 0, 4, 5), ...R(-4, 1.1, 0, 0, -34, -22), px: 0, pz: -0.4, yaw: -10, twist: -4, pitch: -2, bend: 0, faceTilt: 6, faceUp: 2 }, rf(11.5, 8, -2.6, 62, -18, 10), lf(8, -8, -9, -62, -26, 10)),
  // (THE FLICK)
  at(FLICK_AT, { ...L(8, -1.4, 0, 0, 4, 5), ...R(-4, 1.1, 0, 0, -34, -22), px: 0.5, pz: -2.2, yaw: -10, twist: -4, pitch: 2, bend: 6, faceTilt: 8, faceUp: 2 }, rf(5, -16, -12, -70, -34, 0), lf(5, 16, -12, 70, -34, 0)),
  at(12, { ...L(8, -1.4, 0, 0, 4, 5), ...R(-4, 1.1, 0, 0, -34, -22), px: 0, pz: -1.6, yaw: -10, twist: -4, pitch: 1, bend: 4, faceTilt: 18, faceUp: 2 }, rf(4, -15.4, -13, -70, -38, 0), lf(4, 15.4, -13, 70, -38, 0)),
  at(17, {}), at(19, {}),
], { hit: FLICK_AT, home: true, swept: [['r', FLICK_AT, FLICK_AT + 1], ['l', FLICK_AT, FLICK_AT + 1]], after: { move: stepLow, t: THROUGH } });

// ---------------------------------------------------------------------------------------------
// THE ROLL: a cat's. Hands first, long and flat, over one shoulder and on his feet. Nine pictures of way, three to come up.
/** HIS ARMS IN THE ROLL, by his chest's own ways, right and left: the hand from its shoulder, the elbow's swing, the blade's way (round to his left, up): back along the forearm. */
export const FOLD: { r: number[]; l: number[] } = { r: [9.2, -1.4, 0.2, 6, 189, -64], l: [7.1, -1.9, 0.8, -9, 206, -80] };
export function rollKeys(): Key3[] {
  const keys: Key3[] = [], hipH = B.ankle + B.shank + B.thigh, N = 24, END = 12;
  const lerp = (t: number, ...p: [number, number][]): number => { for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const k = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]), e = k * k * (3 - 2 * k) * 0.5 + k * 0.5; return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * e; } return p[p.length - 1][1]; };
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * END;
    const th = lerp(f, [0, 0], [1.6, 82], [3, 132], [5, 215], [7, 300], [8.6, 366], [10, 374], [12, 360]);
    const z = lerp(f, [0, hipH - 1.6], [1.6, 21], [3, 26.5], [4.4, 20.5], [6, 8.5], [7.2, 9], [8.6, 13], [10, 21], [12, hipH - 1.6]);
    const bend = lerp(f, [0, 4], [1.6, -8], [3, 44], [5, 66], [7, 58], [8.6, 34], [12, 4]);
    const px = lerp(f, [0, -1], [1.6, 4], [5, 2], [8.6, -2], [12, -1]);
    // (his feet from his hips, as his hips are turned: forward and down; and as he has them on the floor at both ends)
    const leg = (fw: number, dn: number): [number, number] => { const a = th * D; return [px + fw * Math.cos(a) - dn * Math.sin(a), z - fw * Math.sin(a) - dn * Math.cos(a)]; };
    const fold = lerp(f, [0, 0], [1.6, 0.1], [3, 0.45], [5, 1], [7, 0.95], [8.2, 0.7], [9, 0.6]);
    const l0 = leg(1 + 13 * fold, 26 - 16 * fold), r0 = leg(-1 + 12 * fold, 28 - 15 * fold);
    const air = lerp(f, [0, 0], [1.2, 1], [7.6, 1], [8.8, 0], [12, 0]);
    const mix = (a: number, b: number): number => a + (b - a) * air;
    const foot = (p: [number, number], x: number): [number, number] => [mix(x, p[0]), Math.max(0, mix(0, p[1] - B.ankle))];
    const lft = foot(l0, 5.5 + 3 * (f > 7 ? 1 - (f - 7) / 5 : 0)), rgt = foot(r0, -6);
    const end = lerp(f, [0, 1], [1, 0], [8.6, 0], [12, 1]);
    keys.push({ at: f * FR, pose: {
      px, pz: z - hipH, pitch: th, bend, yaw: -16 * end, twist: -6 * end + 26 * (1 - end), side: 10 * (1 - end), faceTurn: 0, faceUp: -(th + 30 * (1 - end) + 3), faceTilt: 16 * end,
      lfx: lft[0], lfy: -1.6, lfz: lft[1], rfx: rgt[0], rfy: 1.2, rfz: rgt[1], lfp: air * (th + 50 * (1 - fold)) - (f > 7 ? air * 360 : 0) * 1, rfp: air * (th + 50 * (1 - fold)) - (f > 7 ? air * 360 : 0) * 1, lft: 4, rft: -8 - 40 * end,
      lk: 4, rk: -8 - 22 * end, lkUp: -Math.min(200, th) * air, rkUp: -Math.min(200, th) * air,
  ...rh(FOLD.r[0], FOLD.r[1], FOLD.r[2], 0, 0, FOLD.r[3]), ...lh(FOLD.l[0], FOLD.l[1], FOLD.l[2], 0, 0, FOLD.l[3]),
    } as P });
  }
  // (out of it on one knee, his face up and both blades before him; there he is for a blink; and up into his stance)
  const full = (p: P): Bones & Record<string, number> => ({ ...REST, ...p, pitch: 360 + (p.pitch ?? REST.pitch), faceUp: (p.faceUp ?? REST.faceUp) - 360 }) as Bones & Record<string, number>;
  // (his fists as they are over that knee, from his chest)
  const ROSE: P = (() => { const a = { ...REST, ...L(10, -1.2, 0, 0, 6, 6), ...R(-11, 1.4, 0, 62, -8, -8), px: 0, pz: -14.5, yaw: -8, twist: 0, pitch: 6, bend: 10, side: 0 } as Posed, c = solve(B, a).chest, by = (v: V3): V3 => [dot(v, c[0]), dot(v, c[1]), dot(v, c[2])]; return { ...rh(...by([12, -1.4, -11]), 0, D_R - 5, 14), ...lh(...by([8, 2.6, -8]), 0, D_L - 5, 25) }; })();
  const knee = full({ ...L(10, -1.2, 0, 0, 6, 6), ...R(-11, 1.4, 0, 62, -8, -8), px: 0, pz: -14.5, yaw: -8, twist: 0, pitch: 6, bend: 10, side: 0, faceTurn: 0, faceUp: 4, faceTilt: 10, ...ROSE }), stood = full({});
  // (the blades' ways, from his chest's to the floor's)
  const laid = (p: P): void => {
    const s = solve(B, { ...REST, ...p } as Posed);
    for (const [[, , , , a, e], az, el] of [[FOLD.r, 'wAz', 'wEl'], [FOLD.l, 'pAz', 'pEl']] as const) {
      const h = heading(a, e), w: V3 = [0, 1, 2].map((i) => s.chest[0][i] * h[0] + s.chest[1][i] * h[1] + s.chest[2][i] * h[2]) as unknown as V3;
      (p as Record<string, number>)[az] = Math.atan2(w[1], w[0]) / D; (p as Record<string, number>)[el] = Math.asin(Math.max(-1, Math.min(1, w[2]))) / D;
    }
  };
  /** (a way can be said two ways round: each as near as it goes to the one before) */
  const near = (ks: readonly Key3[]): void => {
    let was: Record<string, number> = REST as unknown as Record<string, number>;
    for (const k of ks) {
      const p = k.pose as Record<string, number>;
      for (const [az, el] of [['wAz', 'wEl'], ['pAz', 'pEl']]) {
        let best = [p[az], p[el]], far = 1e9;
        for (const [a, e] of [[p[az], p[el]], [p[az] + 180, 180 - p[el]]]) {
          const a1 = a - 360 * Math.round((a - was[az]) / 360), e1 = e - 360 * Math.round((e - was[el]) / 360), d = Math.hypot(a1 - was[az], e1 - was[el]);
          if (d < far) { far = d; best = [a1, e1]; }
        }
        [p[az], p[el]] = best;
      }
      was = p;
    }
  };
  for (const k of keys) laid(k.pose as P);
  near(keys);
  const seven = keys.find((k) => k.at >= 6.99 * FR)!.pose as Record<string, number>;
  for (const k of keys) {
    const f = k.at / FR;
    if (f <= 7) continue;
    const [a, b, u] = f < 8.4 ? [seven, knee, (f - 7) / 1.4] : f < 9.6 ? [knee, knee, 0] : [knee, stood, (f - 9.6) / 2.4], e = u * u * (3 - 2 * u), out: Record<string, number> = {};
    for (const [g, v] of Object.entries(stood)) out[g] = g.endsWith('In') ? v : (a[g] ?? 0) + ((b[g] ?? 0) - (a[g] ?? 0)) * e;
    // (the blades swing down before him the straight way, not round by his sides)
    if (f < 8.4) for (const [az, el] of [['wAz', 'wEl'], ['pAz', 'pEl']]) {
      const w = norm(lerp3(heading(seven[az], seven[el]), heading(knee[az], knee[el]), e));
      out[az] = Math.atan2(w[1], w[0]) / D; out[el] = Math.asin(Math.max(-1, Math.min(1, w[2]))) / D;
    }
    // (on their way under him his feet go over the floor, not through it)
    if (f < 8.4) out.lfz += 5 * Math.sin(Math.PI * u) ** 0.7;
    if (f > 9.6) out.rfz += 2 * Math.sin(Math.PI * u);
    (k as { pose: P }).pose = out as P;
  }
  const first = keys.find((k) => k.at >= 0.99 * FR)!.pose as Record<string, number>, out0 = { ...REST } as Bones & Record<string, number>;
  for (const k of keys) {
    const u = k.at / FR;
    if (u > 0.99) continue;
    const out: Record<string, number> = {};
    for (const [f, v] of Object.entries(out0)) out[f] = f.endsWith('In') ? v : v + ((first[f] ?? 0) - v) * u * u;
    (k as { pose: P }).pose = out as P;
  }
  near(keys);
  return keys;
}
const ROLL_FAR = 3 * TILE;

const roll: AsMove = { name: 'roll', drag: 4, frames: 13, fps: 30, rest: REST, keys: rollKeys(), home: true, gone: (t) => ROLL_FAR * Math.min(1, t / 0.3) };

// ---------------------------------------------------------------------------------------------
// SWIPE AND HOLD: JUGGLING. He takes them out of his belt by threes: three, six, nine turning blades in a ring over his hands, while he looks
// at you with his head on one side.
const LAP = 12;
interface Ring { n: number; r: number; z: number; m: number }
const RINGS: Ring[] = [{ n: 3, r: 14, z: 78, m: 1 }, { n: 6, r: 18, z: 84, m: 3 }, { n: 9, r: 23, z: 89, m: 6 }];
/** (the ring stands across him, turned a little, so that from no side it is a line) */
const RING_YAW = -22.5;
/** Blade `i` of a ring at `u` laps. */
function inRing(g: Ring, i: number, u: number, px = 0): Blade {
  const a = 2 * Math.PI * ((i + g.m * u) / g.n), w = a + Math.PI * 0.36, c = Math.cos(RING_YAW * D), n = Math.sin(RING_YAW * D);
  const on = (x: number, z: number): V3 => [-n * x, c * x, z];
  const p = on(Math.sin(a) * g.r, Math.cos(a) * g.r * 0.92);
  return { at: [px + 5 + p[0], p[1], g.z + p[2]], way: norm(on(Math.sin(w), Math.cos(w))) };
}
const mixBlade = (a: Blade, b: Blade, k: number): Blade => ({ at: [0, 1, 2].map((c) => a.at[c] + (b.at[c] - a.at[c]) * k) as unknown as V3, way: norm([0, 1, 2].map((c) => a.way[c] + (b.way[c] - a.way[c]) * k) as unknown as V3, a.way) });
/** He at a step of it, at `u` laps: the hands go up in turn under each blade that comes down. */
function juggle(step: number, u: number): P {
  const beat = (v: number): number => Math.max(0, Math.sin(v * Math.PI * 2)) ** 1.5, a = beat(u * (step > 1 ? 2 : 1)), b = beat(u * (step > 1 ? 2 : 1) + 0.5), k = step;
  return [
    { ...L(7, -0.4, 0, 0, 10, 8), ...R(-7, 0.4, 0, 0, -36, -22), px: -0.5, pz: -3 + a * 0.6, yaw: -12, twist: -4, pitch: -2, bend: -2 },
    { ...L(11, 0.6, 0, 0, 14, 12), ...R(-10, -0.6, 0, 0, -40, -28), px: -1, pz: -7.5 + a * 0.8, yaw: -14, twist: -6, pitch: -4, bend: -5 },
    { ...L(10, 1.2, 0, 30, 14, 12), ...R(-10, -1.2, 0, 30, -30, -20), px: 0, pz: 0.4 + a * 0.6, yaw: -14, twist: -6, pitch: -7, bend: -14 },
  ].map((p) => ({ ...p, faceTilt: 24, faceTurn: 0, faceUp: -4 + k * 2,
    ...rf(9 - 1.5 * k, -5 - 0.6 * k, -5 + 6.5 * k + 6 * a, 0, 88, -30), ...lf(9 - 1.5 * k, 5 + 0.6 * k, -5 + 6.5 * k + 6 * b, 0, 88, -30) }))[step];
}
const EMPTY = { empty: [true, true] as const, open: [true, true] as const };
/** Where the belt has them, a side. */
const HIP = (side: number): Blade => ({ at: [-7, side * 10, 30], way: [0.1, -side * 0.8, 0.5] });
/** The wind that nine turning blades make under his cloak. */
const lift = (k: number) => (): V3 => [-60 * k, 0, 62 * k];
const bigIn = move('big_in', 24, [
  at(0, {}),
  // (his own two go into the breast of the cloak; then both hands behind him, to the belt)
  at(2.6, { px: -1.6, pz: -4, yaw: -14, bend: 9, faceTilt: 12 }, rf(8, 5, -3, 0, -100, 0), lf(11, -3, -5, 0, D_L, IN_L)),
  at(6, { ...L(6, -1, 0, 0, 8, 6), ...R(-7, 0.6, 0, 0, -40, -26), px: -1, pz: -7, yaw: -14, twist: -6, bend: 12, pitch: 6, faceTilt: 10 }, rf(-6, -7, -13, -20, -70, 0), lf(-6, 7, -13, 20, -70, 0)),
  at(8, { ...L(7, -0.4, 0, 14, 8, 6), ...R(-7, 0.4, 0, 14, -36, -24), px: 0, pz: 1.4, yaw: -12, twist: -4, bend: -8, pitch: -3, faceTilt: 14, faceUp: 12 }, rf(8, -7, 11, 0, 80, -20), lf(8, 7, 11, 0, 80, -20)),
  at(12, { ...juggle(0, 0), pz: -4 }), at(14.5, { ...juggle(0, 0.2) }),
  // (and the third)
  at(16.5, { ...juggle(0, 0.4), twist: -22 }, rf(-7, -7, -12, 80, 30, 0)), at(19, { ...juggle(0, 0.7) }, rf(8, -6, 6, 0, 88, -30)), at(23.9, { ...juggle(0, 0) }),
], {
  with: (t, s) => {
    const f = t / FR, g = RINGS[0], u = (f - 24) / LAP, up: V3 = [0, 0, 1];
    if (f < 3) return {};
    if (f < 6) return { ...EMPTY, belt: 9 };
    const k = Math.min(1, Math.max(0, (f - 8.4) / 6.4)), e = k * k * (3 - 2 * k), out: Blade[] = [mixBlade({ at: s.handL, way: up }, inRing(g, 0, u), e), mixBlade({ at: s.handR, way: up }, inRing(g, 1, u), e)];
    if (f >= 16.4) { const k3 = Math.min(1, Math.max(0, (f - 17.5) / 5.5)); out.push(mixBlade({ at: s.handR, way: up }, inRing(g, 2, u), k3 * k3 * (3 - 2 * k3))); }
    return { ...EMPTY, belt: f < 16.4 ? 7 : 6, loose: out };
  },
});
const lapKeys = (step: number, laps: number, from?: number): Key3[] => Array.from({ length: laps * LAP * 2 + 1 }, (_, i) => {
  const u = i / (LAP * 2), now = juggle(step, u % 1), k = from === undefined ? 1 : Math.min(1, u / 0.6), e = k * k * (3 - 2 * k);
  if (e >= 1 || from === undefined) return at(i / 2, now);
  const was = { ...REST, ...juggle(from, u % 1) } as Bones & Record<string, number>, out: Record<string, number> = {};
  for (const [f, v] of Object.entries(now)) out[f] = f.endsWith('In') ? (v as number) : was[f] + ((v as number) - was[f]) * e;
  return at(i / 2, out as P);
});
const big1 = move('big_1', LAP, lapKeys(0, 1), { loop: true, with: (t) => ({ ...EMPTY, belt: 6, loose: [0, 1, 2].map((i) => inRing(RINGS[0], i, t / FR / LAP)) }) });
/** From one ring to the next: the old blades find their places in the wider ring, the new ones come up out of the belt. */
const grow = (step: number) => (t: number): Partial<Around> => {
  const u = t / FR / LAP, a = RINGS[step - 1], b = RINGS[step], k = Math.min(1, u / 0.6), e = k * k * (3 - 2 * k), ratio = b.n / a.n;
  return { ...EMPTY, belt: 9 - b.n, loose: Array.from({ length: b.n }, (_, i) => {
    const to = inRing(b, i, u);
    if (e >= 1) return to;
    const j = i / ratio, old = Math.abs(j - Math.round(j)) < 0.01 || (step === 2 && i % 3 !== 1);
    if (old) return mixBlade(inRing(a, step === 2 ? Math.floor(i / 3) * 2 + (i % 3 ? 1 : 0) : Math.round(j), u), to, e);
    return mixBlade(HIP(step === 1 ? 1 : -1), to, e);
  }) };
};
const big2 = move('big_2', 2 * LAP, lapKeys(1, 2, 0), { with: grow(1), air: lift(0.35), after: { move: big1, t: 0 } });
const big3 = move('big_3', 2 * LAP, lapKeys(2, 2, 1), { with: grow(2), air: lift(1), after: { move: big2, t: 23 * FR } });

/** LET GO: he winds himself up under the ring, and one sweep of the right arm from his left shoulder out to his right sends all of them. */
function goMove(step: number): AsMove {
  const g = RINGS[step];
  return move(`big_go_${step + 1}`, 16, [
    at(0, juggle(step, 0)),
    at(2.4, { ...L(5, -0.6, 0, 26, 40, 34), ...R(-13, 1, 0, 0, -20, -16), px: -9, pz: -11, yaw: 52, twist: 42, pitch: -4, bend: 6, side: 8, faceTilt: 10, faceUp: 6 }, rf(1, 17, 10, 120, 40, 0), lf(-12, 4, 2, 200, 10, 0)),
    // THE SWEEP
    at(4, { ...L(29, 0, 0, 0, 2, 6), ...R(-12, 1, 0, 50, -14, -8), px: 14, pz: -12, yaw: -6, twist: -4, pitch: 20, bend: 12, side: 0, faceTilt: 0, faceUp: 4 }, rf(20, 3, 6, 0, 10, 0), lf(-14, 8, -2, 160, 0, 0)),
    at(5.4, { ...L(29, 0, 0, 0, -4, 4), ...R(-12, 1, 0, 56, -10, -6), px: 17, pz: -14, yaw: -46, twist: -34, pitch: 18, bend: 14, side: -8, faceTilt: 0, faceUp: 4 }, rf(6, -20, 5, -80, 10, 0), lf(3, 14, -6, 60, -10, 0)),
    at(8, { ...L(29, 0, 0, 0, -4, 4), ...R(-12, 1, 0, 58, -10, -6), px: 17.5, pz: -15, yaw: -58, twist: -40, pitch: 16, bend: 14, side: -10, faceTilt: 4, faceUp: 4 }, rf(-7, -20, 8, -120, 14, 0), lf(7, 12, -9, 50, -20, 0)),
    at(15, { ...L(29, 0, 0, 0, -4, 4), ...R(-12, 1, 0, 50, -10, -6), px: 16.5, pz: -13, yaw: -56, twist: -38, pitch: 14, bend: 12, side: -10, faceTilt: 14, faceUp: 4 }, rf(-6, -20, 6, -116, 10, 0), lf(7, 12, -9, 50, -20, 0)),
  ], {
    hit: 4, after: { move: [big1, big2, big3][step], t: 0 }, air: (t) => (t < 0.1 ? [-60 * step * 0.5, 0, 75 * step] : [0, 0, 0]),
    with: (t) => {
      const f = t / FR;
      // (from the fifth picture on they are the game's own)
      if (f >= 5) return { ...EMPTY, belt: 9 - g.n };
      return { ...EMPTY, belt: 9 - g.n, loose: Array.from({ length: g.n }, (_, i) => {
        const now = inRing(g, i, f / LAP * 2), a = (g.n > 1 ? (i / (g.n - 1) - 0.5) : 0) * -76 * D, gone = Math.max(0, f - 3.4) * 24;
        const to: Blade = { at: [16 + Math.cos(a) * (14 + gone), Math.sin(a) * (20 + gone), 38], way: [Math.cos(a), Math.sin(a), 0] };
        const k = Math.min(1, Math.max(0, (f - 1.5) / 2.3));
        return mixBlade(now, to, k * k);
      }) };
    },
  });
}
const [go1, go2, go3] = [0, 1, 2].map(goMove);
/** ONE SNAP OF THE FINGERS; they come home, every one into the belt. */
const bigEnd = move('big_end', 24, [
  at(0, { ...L(29, 0, 0, 0, -4, 4), ...R(-12, 1, 0, 50, -10, -6), px: 16.5, pz: -13, yaw: -56, twist: -38, pitch: 14, bend: 12, side: -10, faceTilt: 14, faceUp: 4 }, rf(-6, -20, 6, -116, 10, 0), lf(7, 12, -9, 50, -20, 0)),
  at(4, { ...L(16, -0.6, 2, 0, 4, 6), ...R(-8, 1, 0, 20, -34, -22), px: 3, pz: -4, yaw: -20, twist: -12, pitch: 0, bend: 0, faceTilt: 26, faceUp: 0 }, rf(8, -11, 8, -10, 60, 0), lf(4, 8, -14, 60, -40, 0)),
  at(6, { ...L(8, -1, 0, 0, 4, 6), ...R(-7, 1.1, 0, 0, -40, -26), px: 0, pz: -1.5, yaw: -18, twist: -10, pitch: -2, bend: -2, faceTilt: 26, faceUp: 0 }, rf(8, -12, 11, -10, 70, 0), lf(4, 8, -14, 60, -40, 0)),
  // (the snap)
  at(7, { ...L(8, -1, 0, 0, 4, 6), ...R(-7, 1.1, 0, 0, -40, -26), px: 0, pz: -2.4, yaw: -16, twist: -8, pitch: -1, bend: 2, faceTilt: 26, faceUp: 0 }, rf(10, -11, 7, -10, 40, 0), lf(4, 8, -14, 60, -40, 0)),
  at(11, { ...L(8, -1, 0, 0, 4, 6), ...R(-8, 1.1, 0, 0, -40, -26), px: 0, pz: -3, yaw: -12, twist: -6, pitch: 0, bend: 2, faceTilt: 26, faceUp: 0 }, rf(9, -11, 5, -10, 40, 0), lf(8, 10, -4, 30, 0, 0)),
  // (THEY COME HOME, into the belt: he gives way under them, arms and cloak wide)
  at(14, { ...L(12, -0.6, 0, -16, 6, 8), ...R(-14, 0.8, 0, 0, -46, -30), px: -8, pz: -8, yaw: -8, twist: -2, pitch: -14, bend: -16, faceTilt: 8, faceUp: 8 }, rf(1, -15, 6, -60, -64, 0), lf(1, 15, 6, 60, -64, 0)),
  // (and his own two out of the breast again)
  at(17, { ...L(10, -1, 0, 0, 5, 6), ...R(-11, 1, 0, 0, -46, -30), px: -4, pz: -6, yaw: -12, twist: -4, pitch: 2, bend: 10, faceTilt: 12 }, rf(12, -2, -12.6, 0, D_R, 20), lf(10, 2.2, -11, 0, D_L, 30)),
  at(21, {}), at(23, {}),
], { hit: 7, home: true, after: { move: go3, t: 15 * FR }, air: (t) => (t > 12.5 * FR && t < 15 * FR ? [-340, 0, 160] : [0, 0, 0]), with: (t) => (t < 17.2 * FR ? { ...EMPTY, open: [true, t < 6.5 * FR ? false : true] as const, belt: t < 13.5 * FR ? 0 : 9 } : {}) });

// ---------------------------------------------------------------------------------------------
// STRUCK: it goes through him like a reed: hips first, the head last; and he is straight again.
const struckF = move('struck_f', 10, [
  at(0, {}),
  at(1, { px: -7, pz: -4, yaw: -14, pitch: -4, bend: 18, faceUp: -26, faceTilt: 0 }, rf(11.5, 4, -15, 0, -130, 3), lf(14.7, 0, -11.3, 0, -127, 7)),
  // (folded over it, his fists before his belly, his hips thrown back)
  at(2.6, { ...L(9, -1.6, 2, -14, 4, 4), ...R(-19, 1.6, 0, 0, -48, -32), px: -15, pz: -8, yaw: -22, pitch: 12, bend: 26, side: 4, faceUp: -30, faceTilt: -8 }, rf(11.5, 4, -15, 0, -130, 3), lf(14.7, 0, -11.3, 0, -127, 7)),
  at(5, { ...L(8, -1.6, 0, 0, 4, 4), ...R(-20, 1.6, 0, 0, -48, -32), px: -9, pz: -8.6, yaw: -20, pitch: 6, bend: 16, faceUp: -8, faceTilt: 20 }, rf(11.5, 4, -15, 0, -130, 3), lf(14.7, 0, -11.3, 0, -127, 7)),
  at(9, {}),
], { home: true });
const struckB = move('struck_b', 10, [
  at(0, {}),
  at(1, { px: 6, pz: -4, yaw: -14, pitch: 4, bend: -18, faceUp: 24, faceTilt: 0 }, rf(12.5, 3.1, -14.3, 0, D_R, -10), lf(13.7, 1.1, -11.3, 0, D_L, 53)),
  at(2.6, { ...L(21, -1.4, 0, 0, 4, 6), ...R(-7, 1.4, 0, 46, -20, -12), px: 12, pz: -8, yaw: -6, pitch: 20, bend: 26, faceUp: -24, faceTilt: 10 }, rf(12.5, 3.1, -14.3, 0, D_R, -10), lf(13.7, 1.1, -11.3, 0, D_L, 53)),
  at(5, { ...L(21, -1.4, 0, 0, 4, 6), ...R(-6, 1.4, 2, 10, -40, -26), px: 9, pz: -6, yaw: -34, twist: -24, pitch: 2, bend: 4, faceTurn: -60, faceUp: 0, faceTilt: 14 }, rf(12.5, 3.1, -14.3, 0, D_R, -10), lf(13.7, 1.1, -11.3, 0, D_L, 53)),
  at(9, {}),
], { home: true });

// ---------------------------------------------------------------------------------------------
// HIS FALL: he bows. Deep, one arm wide, the other across his breast, as after a show; and he does not come up again. The knees go under him, the cloak comes
// down over everything; and out from under it rolls the mask.
const BOW: P = { ...L(20, -0.8, 0, 0, 6, 8), ...R(-9, 1, 0, 0, -40, -26), px: -7, pz: -7, yaw: -10, twist: -4, pitch: 46, bend: 40, faceUp: -60, faceTilt: 0 };
const fall: AsMove = move('fall', 27, [
  at(0, { wAz: -180, wEl: -180 - D_R }),
  at(2, { px: -7, pz: -4, pitch: -8, bend: -18, faceUp: 28, faceTilt: -12, ...R(-13, 1.4, 0, 0, -48, -30) }, rf(12, -1.5, -8, -180, -180 - D_R, IN_R), lf(13, 0.5, -7, 0, D_L, IN_L)),
  at(6, { px: -4, pz: -4, pitch: 4, bend: 8, faceUp: -8, faceTilt: 14 }, rf(11, -1.5, -9, -180, -180 - D_R, IN_R), lf(13, 0.5, -8, 0, D_L, IN_L)),
  // (he stands up straight, opens one arm ...)
  at(12, { ...L(9, -1.2, 0, 0, 4, 5), px: -3, pz: -1, yaw: -20, pitch: -4, bend: -4, faceUp: 4, faceTilt: 18 }, rf(3, -18, 3, -96, 14, 0), lf(9, -5, -4, -60, -40, 0)),
  // (... and bows)
  at(19, BOW, rf(-4, -19, 8, -120, 30, 0), lf(6, -7, -7, -100, -14, 0)),
  at(27, { ...BOW, pz: -8.4, pitch: 48, bend: 42 }, rf(-5, -19, 9, -122, 32, 0), lf(6, -7, -7, -100, -14, 0)),
  // (it goes on: he sinks into himself over both feet, the arm comes down last)
  at(33, { ...BOW, ...L(12, -0.8, 0, 0, 10, 14), ...R(-8, 1, 0, 26, -30, -24), px: -4, pz: -15, pitch: 50, bend: 48, lkUp: 14, rkUp: 10, faceUp: -74 }, rf(0, -18, 0, -110, 4, 0), lf(6, -5, -6, -100, -8, 0)),
  at(39, { ...BOW, ...L(6, -0.4, 0, 14, 14, 10), ...R(-3, 0.6, 0, 40, -10, -10), px: -4, pz: -20.5, pitch: 60, bend: 50, side: 4, faceUp: -86 }, rf(6, -4, -5, -100, 0, 0), lf(5, 0, -3, -70, 0, 0)),
  // (the knees give, and he lies along the floor under all of it, the nine fanned over his back)
  at(44, { ...BOW, ...L(-6, -0.6, 0, 40, 10, 10), ...R(-12, 0.6, 0, 50, -10, -10), px: -9, pz: -26, pitch: 74, bend: 26, side: 6, faceUp: -84 }, rf(8, 2, -2, -96, 0, 0), lf(7, -5, 0, -70, 0, 0)),
  at(48, { ...BOW, ...L(-10, -0.6, 0, 50, 10, 10), ...R(-14, 0.6, 0, 56, -10, -10), px: -10, pz: -27.6, pitch: 84, bend: 9, side: 8, faceUp: -88 }, rf(8, 2, -1, -96, 0, 0), lf(7, -5, 0, -70, 0, 0)),
  at(53, { ...BOW, ...L(-10, -0.6, 0, 50, 10, 10), ...R(-14, 0.6, 0, 56, -10, -10), px: -10, pz: -27.8, pitch: 85, bend: 8, side: 8, faceUp: -88 }, rf(8, 2, -1, -96, 0, 0), lf(7, -5, 0, -70, 0, 0)),
], {
  fps: 15,
  free: (t) => Math.min(1, Math.max(0, (t / FR - 26) / 6)),
  with: (t, s, q) => {
    const f = t / FR, from = 31;
    // (his hands open: the daggers slide out of them and lie)
    const lies = Math.min(1, Math.max(0, (f - 32) / 5)), hand = posed(fall, 32 * FR);
    const down = f < 32 ? {} : { empty: [true, true] as const, open: [true, true] as const, loose: [
      mixBlade({ at: hand.s.handR, way: heading(hand.q.wAz, hand.q.wEl) }, { at: [2, -25, 1.2], way: heading(-118, 0) }, lies * lies),
      mixBlade({ at: hand.s.handL, way: heading(hand.q.pAz, hand.q.pEl) }, { at: [17, 9, 1.2], way: heading(24, 0) }, lies * lies)] };
    if (f >= 37) Object.assign(down, { within: true, under: true });
    // (and the nine go down under him)
    if (f > 27) Object.assign(down, { fold: Math.min(1, (f - 27) / 8) });
    void q;
    if (f < from) return down;
    // (off his face, once on its edge, and round and round in a bow of its own to where it lies)
    const k = Math.min(1, (f - from) / 18), e = 1 - (1 - k) * (1 - k), drop = Math.min(1, (f - from) / 4), a = -30 * D - e * 70 * D;
    const flat = Math.max(0, (k - 0.72) / 0.28), turn = (1 - e) * 740 * D + 0.25;
    const o: V3 = [s.head[0] + 5 + 21 * Math.sin(-a) * e, s.head[1] - 20 * e * e, Math.max(5.6 * (1 - flat) + 2.6 * flat, s.head[2] - 3 - 14 * drop * drop)];
    const L0: V3 = [1, 0, 0], U0: V3 = [0, 0, 1];
    return { ...down, mask: { at: o, f: [0, -1, 0], l: L0, u: U0, flat, turn } };
  },
});

export const MOVES: Record<string, AsMove> = {
  stand: STAND, stand_tilt: tilt, stand_look: look, stand_toss: toss, run, town_stand: townStand, town_walk: townWalk, tap1, tap2, tap3, hold, hold_end: holdEnd, roll,
  big_in: bigIn, big_1: big1, big_2: big2, big_3: big3, big_go_1: go1, big_go_2: go2, big_go_3: go3, big_end: bigEnd, struck_f: struckF, struck_b: struckB, fall,
  step_low: stepLow, step_round: stepRound, step_over: stepOver, step_up: stepUp, flick,
};

void sin1;
export type { Blade };
