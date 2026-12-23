// THE WORM OF THE SALT FLAT, HIS MOVES: every frame of him as a way through the air and how far his hand is open (art/salt_worm.ts
// paints it; tools/godot_salt.ts bakes them; godot/scripts/salt_worm.gd says when each is shown). The hole he comes out of is (0, 0) in
// every one of them. The long ones are not painted longer: a body going by is eight pictures that come round again, since his plates and
// his reefs do, every four rings.
import { clamp } from './salt_flat';
import { HEAD, RING, Solid, broken, crown, head, hide, onWay, way } from './salt_worm';
import type { Hide, V3, Way } from './salt_worm';

export type Frame = { list: string; make: (o: Solid) => void };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const five = (k: number): number[] => [k, k, k, k, k];
const UNDER = 14, AHEAD = 7;

/** How he lies: his way, where his head's root is on it. Two of them can be mixed, each measured from the head. */
type Pose = { w: Way; S: number };
const blend = (A: Pose, B: Pose, k: number): Pose => {
  if (k <= 0) return A;
  if (k >= 1) return B;
  const p: V3[] = [], n: V3[] = [], t: V3[] = [];
  const d = 0.05;
  for (let x = -UNDER; x <= AHEAD; x += d) {
    const a = onWay(A.w, A.S + x), b = onWay(B.w, B.S + x);
    p.push(mix3(a.p, b.p, k));
    n.push(mix3(a.n, b.n, k));
  }
  const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)];
    t.push(unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]));
    const q = n[i][0] * t[i][0] + n[i][1] * t[i][1] + n[i][2] * t[i][2];
    n[i] = unit([n[i][0] - q * t[i][0], n[i][1] - q * t[i][1], n[i][2] - q * t[i][2]]);
  }
  return { w: { p, t, n, len: (p.length - 1) * d }, S: UNDER };
};
const ends = (pts: V3[], back: V3): Pose => { const w = way(pts, back); return { w, S: w.len }; };
const at = (P: Pose, S: number): Pose => ({ w: P.w, S });
const flipA = (p: V3): V3 => [-p[0], p[1], p[2]];

// --- HIS POSES ---
/** Up out of the hole, shut. */
const UP_BACK: V3 = [1, 0.1, 0];
const up = ends([[0.4, 0, -16], [0.4, 0, -8], [0.2, 0, -2], [0, 0, 0], [-0.1, 0, 2.6], [-0.8, 0.1, 5.1]], UP_BACK);
/** Hanging over a place out toward the eye and to the left of his hole (`SPOT`), the hand open: his great moment. */
export const SPOT: V3 = [-3.6, 6.4, 0];
const OPEN_PTS: V3[] = [[-0.2, 0, -16], [-0.2, 0, -8], [-0.2, 0, -2], [0, 0, 0], [-0.1, 0.1, 2.8], [-0.8, 0.4, 5.0], [-2.0, 1.5, 6.0], [-3.1, 3.3, 6.0]];
const OPEN_BACK: V3 = [0.7, -0.8, 0.8];
const over = (s: 1 | -1): Pose => ends(s === 1 ? OPEN_PTS : OPEN_PTS.map(flipA), s === 1 ? OPEN_BACK : flipA(OPEN_BACK));
const OPEN = [1, 0.92, 1, 0.9, 1];
/** An arch from the hole to (a1, b1), `h` high; where it leaves the ground and where it goes in again. */
function arch(a1: number, b1: number, h: number): { w: Way; A: number; B: number } {
  const pts: V3[] = [[0, 0, -26], [0, 0, -12], [0, 0, -5]];
  for (let i = -1; i <= 13; i++) {
    const f = Math.PI * (1 - i / 12), k = 0.5 + 0.5 * Math.cos(f);
    pts.push([a1 * k, b1 * k, h * Math.sin(f) * (Math.sin(f) > 0 ? 1 : 1.5)]);
  }
  pts.push([a1, b1, -5], [a1, b1, -12], [a1, b1, -26]);
  const mid: V3 = [a1 / 2, b1 / 2, -0.6];
  const flat = way(pts, [0, 0, 1]);
  const w = way(pts, (k) => {
    const q = flat.p[Math.round(k * (flat.p.length - 1))];
    const v: V3 = [q[0] - mid[0], q[1] - mid[1] + 0.35, Math.max(q[2], -1) - mid[2] + 0.2];
    return v;
  });
  const i0 = w.p.findIndex((p) => p[2] >= 0), i1 = w.p.length - 1 - [...w.p].reverse().findIndex((p) => p[2] >= 0);
  return { w, A: i0 * 0.05, B: i1 * 0.05 };
}
/** The neck out and bent over, the open hand toward `deg` round from straight at the eye. */
const breath = (deg: number): Pose => {
  const a = (deg * Math.PI) / 180, d = (k: number, z: number): V3 => [Math.sin(a) * k, Math.cos(a) * k, z];
  return ends([[0, 0, -16], [0, 0, -8], [0, 0, -2], [0, 0, 0], d(-0.35, 2.3), d(0.5, 4.2), d(2.3, 4.2)], [-Math.sin(a) * 0.9, -Math.cos(a) * 0.9, 0.7]);
};
/** Spent, his neck and head along the ground, seen from the side. */
const lying = ends([[0, 0, -16], [0, 0, -8], [0, 0, -2], [0, 0, 0], [-0.7, 0.4, 2.5], [-2.7, 1.1, 2.5], [-4.7, 1.8, 1.45]], [0.2, -0.45, 1]);
/** The same, fallen on salt that did not break: from the hole to the place he fell on. */
const felled = (s: 1 | -1): Pose => {
  const P: V3[] = [[-0.2, 0, -16], [-0.2, 0, -8], [-0.2, 0, -2], [0, 0, 0], [-0.5, 0.5, 2.6], [-1.7, 2.4, 3.0], [-2.9, 4.9, 1.45]];
  return ends(s === 1 ? P : P.map(flipA), s === 1 ? [0.5, -0.5, 1] : [-0.5, -0.5, 1]);
};

// --- WHAT HE IS MADE OF ---
const O = over(1);
/** The rings and reefs of the still he was first shown in, counted from the head. */
const OPEN_LEN = O.S - onWayZero(O);
function onWayZero(P: Pose): number {
  return P.w.p.findIndex((p) => p[2] >= 0) * 0.05 - 2;
}
const near: Hide = {
  R: (m) => 1.7 - 0.1 * clamp(m / 10),
  first: 0.45, id: (n) => 11 - n, end: 40, seed: 9,
  reefs: [[OPEN_LEN * 0.16, 0.3, 1.05, 3], [OPEN_LEN * 0.34, -0.3, 1.15, 2], [OPEN_LEN * 0.5, 0.5, 1.15, 1], [OPEN_LEN * 0.7, 0.2, 1, 0], [OPEN_LEN * 0.95, -0.4, 1, 3], [OPEN_LEN * 1.2, 0.4, 1, 2]],
};
/** Going by: every four rings the same. */
export const ROUND = RING * 4;
export const TAIL = ROUND * 6, TAPER = 3.4;
const going = (r: number, tail: boolean): Hide => ({
  R: (m) => r * (tail ? Math.min(1, Math.max(0.05, (TAIL - m) / TAPER) ** 0.6) : 1),
  first: 0.45, id: (n) => 8 + (n % 4), end: tail ? TAIL : 60, seed: 3,
  reefs: Array.from({ length: 12 }, (_, i) => [[1.3 + i * ROUND, -0.25, 1.1, 1], [3.1 + i * ROUND, 0.35, 0.85, 2]] as [number, number, number, number][]).flat().filter((e) => !tail || e[0] < TAIL - 1.2),
});

/** Each group is one sheet (or more) of pictures. */
export function frames(group: string): Frame[] {
  const out: Frame[] = [];
  const him = (list: string, P: Pose, H: Hide, open: readonly number[], turn: number, R = 1.75, alike = false): void => {
    out.push({ list, make: (o) => {
      hide(o, P.w, P.S, H);
      if (onWay(P.w, P.S).p[2] > -HEAD.long - 1.5) head(o, P.w, P.S, R, open, turn, 11, alike);
    } });
  };
  // UP OUT OF THE HOLE, shut and winding; then winding where he stands
  if (group === 'rise') {
    const E = [0.1, 0.27, 0.47, 0.67, 0.84, 0.96, 1.035, 1.02, 1];
    E.forEach((e, i) => him('rise', at(up, up.S - (1 - e) * 10.9), near, five(0), 0.95 - (E.length - i) * 0.42, 1.72, true));
    for (let i = 0; i < 5; i++) him('wind', at(up, up.S), near, five(0), 0.95 + (i / 5) * ((Math.PI * 2) / 5), 1.72, true);
  }
  // HE HANGS OVER, THE FINGERS PART (each in its own time); held; then down on the place, mouth first, and through
  if (group === 'over1' || group === 'over2') {
    const s = group === 'over1' ? 1 : -1, H = over(s), tu = (k: number): number => s * k;
    const n = 11;
    for (let i = 1; i <= n; i++) {
      const k = i / n, e = k * k * (3 - 2 * k);
      him('part', blend(s === 1 ? up : at(ends([[-0.4, 0, -16], [-0.4, 0, -8], [-0.2, 0, -2], [0, 0, 0], [0.1, 0, 2.6], [0.8, 0.1, 5.1]], [-1, 0.1, 0]), up.S), H, e), near, OPEN.map((q, j) => q * clamp((k - 0.3 - 0.07 * ((j * 2) % 5)) / 0.4) ** 0.8), tu(0.95));
    }
    const gather = blend(H, breath(s * -35), 0.16);
    [[0.5, 1], [1, 1.06]].forEach(([k, op]) => him('draw', blend(H, gather, k), near, OPEN.map((q) => q * op), tu(0.95)));
    const D = arch(s * SPOT[0], SPOT[1], 6.2);
    [0.22, 0.58, 0.95].forEach((k, i) => him('fall', blend(gather, at({ w: D.w, S: 0 }, D.B - 3.9), k), near, five([0.95, 0.8, 0.62][i]), tu(0.95)));
    [-2.4, -0.9, 0.5, 1.4].forEach((x, i) => him('fall', { w: D.w, S: D.B + x }, near, five([0.5, 0.4, 0.35, 0.3][i]), tu(0.95)));
    passing(D, 1.6);
  }
  // THE GATES: his shut head over and in, his body going by, his tail after it; and an arch that comes down
  if (group === 'gate1' || group === 'gate2') {
    const s = group === 'gate1' ? -1 : 1, D = arch(s * 5.9, 0.5 * s, 4.5);
    const S0 = D.B + 1.4, n = Math.ceil((S0 - (D.A - HEAD.long)) / (ROUND / 4));
    for (let i = n - 1; i >= 0; i--) him('lead', { w: D.w, S: S0 - (i * ROUND) / 4 }, going(1.45, false), five(0), 0.4 - i * 0.5, 1.6, true);
    passing(D, 1.45);
    if (group === 'gate1') {
      const low = (k: number, sink: number): Pose => {
        const p = D.w.p.map((q): V3 => [q[0] * 1, q[1] + 0.9 * k * Math.max(0, q[2]) / 4.5, q[2] > 0 ? q[2] * (1 - 0.7 * k) - sink : q[2] - sink]);
        return blend({ w: { ...D.w, p }, S: S0 }, { w: { ...D.w, p }, S: S0 }, 0.5);
      };
      [0.12, 0.42, 0.8, 1.04, 1].forEach((k) => him('drop', low(k, 0), going(1.45, false), five(0), 0));
      [0.7, 1.5, 2.3].forEach((d) => him('sink', low(1, d), going(1.45, false), five(0), 0));
    }
  }
  function passing(D: { w: Way; A: number; B: number }, r: number): void {
    const S0 = D.B + 1.4;
    for (let i = 1; i <= 8; i++) him('pass', { w: D.w, S: S0 + (i * ROUND) / 8 }, going(r, false), five(0), 0);
    // (his tail's end on the way from the one hole to the other, twice as quick)
    const q = ROUND / 3, n0 = Math.floor((D.A - TAPER + TAIL - S0) / ROUND) * 3;
    for (let i = n0; S0 + i * q - TAIL < D.B + 1.2; i++) him('tail', { w: D.w, S: S0 + i * q }, going(r, true), five(0), 0);
  }
  // THE BREATH: up and round to it; the hand held open one way after another; spent, down; lying; struck
  if (group === 'breath') {
    for (let i = 1; i <= 6; i++) him('turn', blend(up, breath(0), (i / 6) ** 1.4), near, OPEN.map((q) => q * clamp(i / 6 - 0.2) / 0.8), 0.95);
    for (let i = -4; i <= 4; i++) him('look', breath(i * 16), near, OPEN, 0.95);
    for (const i of [-4, 4]) him('suck', blend(breath(i * 16), at(up, up.S), 0.13), near, OPEN.map((q) => q * 0.84), 0.95);
  }
  // (HIS WAYS OF STANDING: looking for the hero from side to side, the hand half shut; and reared straight up, the petals wide)
  if (group === 'sway') {
    for (let i = -2; i <= 2; i++) him('sway', blend(up, breath(i * 27), 0.86), near, OPEN.map((q, j) => q * (0.5 + 0.07 * (j % 2))), 0.95);
    const tall = ends([[0, 0, -16], [0, 0, -8], [0, 0, -2], [0, 0, 0], [0.05, -0.1, 2.6], [0, 0.35, 5.3]], [0, -0.9, 0.3]);
    [[0.45, 0.85], [1.06, 1.12], [1, 1.04]].forEach(([k, op]) => him('rear', blend(breath(0), tall, k), near, OPEN.map((q) => q * op), 0.95));
  }
  // (HIS ENTRANCE: the hand seen from over it, coming straight up at the eye from under the mirror: shut; then open, petal by petal)
  if (group === 'maw') {
    const M = ends([[3.4, -4.6, -3.5], [2.4, -3.2, -1.5], [0.9, -1.0, 0.2], [0, 0.1, 1.2], [-0.05, 1.8, 2.24]], [0.2, -0.5, 0.87]);
    const lift = (P: Pose): Pose => ({ ...P, w: { ...P.w, p: P.w.p.map((q): V3 => [q[0], q[1], q[2] + 20]) } });
    // (never flat out: a hand still curling, not a star)
    [0, 0.16, 0.36, 0.56, 0.76, 0.68].forEach((k, i) => him('maw', lift(M), near, OPEN.map((q, j) => q * clamp(k + (k > 0 && k < 1 ? 0.06 * (((j * 2) % 5) - 2) : 0), 0, 1.2)), 0.6 + 0.05 * i, 1.75, k === 0));
  }
  if (group === 'spent') {
    const D = [0.1, 0.34, 0.7, 1.05, 0.98, 1];
    D.forEach((k, i) => him('down', blend(breath(0), at(lying, lying.S), k), near, OPEN.map((q, j) => q * mix(0.95, 0.42 + 0.12 * (j % 3), i / 5)), 0.95));
    for (let i = 0; i < 4; i++) him('lie', blend(lying, breath(0), 0.018 * Math.sin((i * Math.PI) / 2)), near, OPEN.map((q, j) => q * (0.42 + 0.12 * (j % 3) + 0.04 * Math.sin((i * Math.PI) / 2))), 0.95);
    [[0.12, 0.85], [0.05, 0.6]].forEach(([k, op]) => him('hit', blend(lying, breath(24), k), near, OPEN.map((q) => q * op), 1.1));
  }
  if (group === 'felled1' || group === 'felled2') {
    const s = group === 'felled1' ? 1 : -1, F = felled(s), H = over(s);
    [0.45, 1.06, 0.95, 1].forEach((k, i) => him('down', blend(H, F, k), near, OPEN.map((q, j) => q * mix(0.9, 0.45 + 0.12 * (j % 3), i / 3)), s * 0.95));
    for (let i = 0; i < 3; i++) him('lie', blend(F, H, 0.014 * i), near, OPEN.map((q, j) => q * (0.45 + 0.12 * (j % 3) + 0.03 * i)), s * 0.95);
    [[0.1, 0.85], [0.04, 0.62]].forEach(([k, op]) => him('hit', blend(F, H, k), near, OPEN.map((q) => q * op), s * 1.1));
  }
  // HIS DEATH: all of him out of the water, over, and down along the flat
  if (group === 'death') {
    const M = 14;
    const dying: Hide = { ...going(1.6, false), R: (m) => 1.6 * Math.min(1, Math.max(0.05, (M - m) / TAPER) ** 0.6), end: M, reefs: [[1.4, -0.2, 1.1, 1], [3.9, 0.4, 1.1, 2], [6.3, -0.35, 1.15, 3], [8.6, 0.3, 1, 2], [10.9, 0, 0.85, 1]] };
    const leap = ends([[9.6, -1, -26], [9.6, -1, -12], [9.4, -1, -4], [9, -1, 0], [7.8, -0.8, 3.6], [4.4, -0.4, 6.3], [0.2, 0, 6.6], [-3.8, 0.4, 5.4]], [0.2, 0, 1]);
    const flat = ends([[9.4, -0.9, 0.35], [7.4, 0.5, 0.8], [4.4, 0.9, 1.25], [1.2, 0.1, 1.3], [-1.8, -0.5, 1.3], [-4.2, 0.1, 1.3]], [0, -0.35, 1]);
    for (let i = 0; i < 9; i++) him('leap', at(leap, leap.S - 16.5 * (1 - (i + 1) / 9) ** 1.25), dying, five(0.12 + 0.55 * (i / 8) ** 2), 0.6 + i * 0.12, 1.75);
    [0.1, 0.36, 0.78, 1.05, 0.96, 1].forEach((k, i) => him('fell', blend(leap, flat, k), dying, [0.7, 0.55, 0.75, 0.5, 0.8].map((q) => mix(0.67, q, i / 5)), 1.7, 1.75));
  }
  // WHAT IS BROKEN: slabs turning over in the air, small pieces, the ring stood up round a hole, the water's crown
  if (group === 'broken') {
    const turn = (list: string, r: number, th: number, seed: number, n: number): void => {
      for (let i = 0; i < n; i++) out.push({ list, make: (o) => {
        const a = (i / n) * Math.PI * 2, b = seed * 1.3;
        o.slab([0, 0, 20], [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b) * 0.8 + 0.12, Math.cos(a)], seed + a * 0.4, r, th, 80 + seed);
      } });
    };
    [1.1, 0.92, 0.78, 0.64, 0.5].forEach((r, i) => turn(`slab${i}`, r, 0.2, i + 1, 12));
    [0.27, 0.22, 0.17].forEach((r, i) => turn(`bit${i}`, r, 0.12, i + 11, 8));
    for (const near of [true, false]) [0.25, 0.6, 1.08, 1].forEach((k) => out.push({ list: near ? 'near' : 'far', make: (o) => broken(o, 1.75, 11, 5, 1.25, k, near) }));
    for (let i = 0; i < 10; i++) out.push({ list: 'crown', make: (o) => crown(o, 1.75, 4.8, 44, 4, (i + 0.6) / 10) });
  }
  return out;
}
/** HIM UNDER THE MIRROR, all of him laid out straight with his head to the left, shut, his back and his crystals up: one picture, bent
 * along the way he swims by the game (salt.gd THE DEEP). His point is at a = 0. */
export const DEEP = 24;
export function deep(o: Solid): void {
  const P = ends([[DEEP + 4, 0, 3], [DEEP - 4, 0, 3], [DEEP / 2, 0, 3], [HEAD.long, 0, 3]], [0, 0.55, 1]);
  const M = DEEP - HEAD.long - 2;
  hide(o, P.w, P.S, { ...going(1.75, false), R: (m) => 1.75 * Math.min(1, Math.max(0.05, (M - m) / 7) ** 0.7), end: M,
    reefs: Array.from({ length: 9 }, (_, i) => [1.4 + i * 1.85, i % 2 ? 0.3 : -0.3, 1.15 - 0.05 * i, i % 4] as [number, number, number, number]) });
  head(o, P.w, P.S, 1.85, five(0), 0.5, 11, true);
}
export const GROUPS = ['rise', 'over1', 'over2', 'gate1', 'gate2', 'breath', 'sway', 'maw', 'spent', 'felled1', 'felled2', 'death', 'broken'] as const;
