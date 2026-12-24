// THE HOLLOW STAG'S WHOLE ENTRANCE IN THE PAINTING OF HIS REAR (art/stag_rear.ts draws him; tools/bake_stag_rear.ts bakes it; boss_cines/stag.gd plays it
// behind `--stagrear=1`): in the split tree, out of it in three steps and round, the gathering, UP, held, DOWN, his antlers put down at the hero, standing.
// One animal from the first branch to his fight's own picture. The scene's times are those it had (art/stag_scene_move.ts T); the rear's own are `R`.
import { Px } from '../engine/px';
import { MOSS } from './hollow_stag';
import { POSES, REAR, built, lightPainted, rearPainted, soft, traced } from './stag_rear';
import type { P3, Rear } from './stag_rear';
import { T, treePainted, treeRoot, CANVAS, PROJ } from './stag_scene_move';

type P2 = readonly [number, number];
const D = Math.PI / 180;
const cl = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const sm = (v: number): number => { const c = cl(v); return c * c * (3 - 2 * c); };
const st = (a: number, b: number, t: number): number => sm((t - a) / (b - a));
const lp = (a: number, b: number, k: number): number => a + (b - a) * k;
const l3 = (a: P3, b: P3, k: number): P3 => [lp(a[0], b[0], k), lp(a[1], b[1], k), lp(a[2], b[2], k)];
const l2 = (a: P2, b: P2, k: number): P2 => [lp(a[0], b[0], k), lp(a[1], b[1], k)];
const h1 = (i: number, s: number): number => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** THE REAR'S TIMES: up in 0.46 s, held 0.9 s, down in 0.3 s, struck when the scene's blow falls (T.hit). */
export const R = { gather: 5.12, go: 5.5, up: 5.96, down: 6.86, hit: T.hit } as const;
/** How far (dots toward the hero) from where he rears he stands as his fight begins: his forefeet come down there. */
export const LANDS = 22;

// --- his way, on the floor in dots: across the picture, toward the eye (the picture has that at half); from where he waits ---
const START: P2 = [0, -35], RADIUS = 50;
const tree = PROJ(treeRoot('r').x, treeRoot('r').y);
const TREE_NEAR = tree[1] * 2;
/** Where he rears: the scene's own place for him. */
export const STANDS: P2 = [50, 85];
const STRAIGHT = STANDS[1] - RADIUS - START[1], ARC = (RADIUS * Math.PI) / 2, WAY = STRAIGHT + ARC;
interface Root { x: number; near: number; yaw: number }
const onWay = (s: number): Root => {
  if (s <= STRAIGHT) return { x: START[0], near: START[1] + s, yaw: 90 };
  if (s >= WAY) return { x: STANDS[0] + (s - WAY), near: STANDS[1], yaw: 0 };
  const a = (s - STRAIGHT) / RADIUS;
  return { x: START[0] + RADIUS * (1 - Math.cos(a)), near: STANDS[1] - RADIUS + RADIUS * Math.sin(a), yaw: 90 - a / D };
};
/** (slow, a surge with each fall of a hoof: as the scene had it) */
const gone = (t: number): number => { const k = cl((t - T.open - 0.12) / (T.out - T.open - 0.12)); const e = 0.72 * Math.pow(k, 1.3) + 0.28 * sm(k); return WAY * (e - 0.012 * Math.sin(e * Math.PI * 6)); };
export const rootAt = (t: number): Root => (t < R.down ? onWay(gone(t)) : onWay(WAY + LANDS * st(R.down, T.hit + 0.08, t)));
const TILT = (yaw: number): number => 0.16 + 0.34 * Math.sin(yaw * D);
/** Its place in the picture, from where he waits (dots, up is less). */
export const drawnAt = (r: Root): P2 => [r.x, r.near * 0.5];

// --- his hooves: near fore, far fore, near hind, far hind; each lifted, carried, set down on the spot it will want, and it stays there ---
const HOME: P3[] = [[24, 0, 10], [20, 0, -9], [-29, 0, 10], [-25, 0, -9]];
const SWING: { i: number; a: number; b: number; spot?: P2 }[] = [
  { i: 0, a: 3.24, b: T.falls[0] }, { i: 3, a: 3.3, b: 3.7 }, { i: 2, a: 3.66, b: 4.06 }, { i: 1, a: 3.76, b: T.falls[1] },
  { i: 3, a: 4.2, b: 4.6 }, { i: 0, a: 4.46, b: T.falls[2] }, { i: 2, a: 4.62, b: 5.04, spot: [-11, -2.4] }, { i: 1, a: 5.12, b: 5.44, spot: [27, -5] }, { i: 3, a: 5.06, b: 5.42, spot: [19, -10] },
];
/** Down again: his forefeet both at once, before him; then his far hind steps back under him. */
const LAND: P2[] = [[LANDS + 25, 8], [LANDS + 21, -6]];
const BACK = { a: T.low + 0.08, b: T.low + 0.4, spot: [LANDS - 26, -10] as P2 };
interface Hoof { x: number; near: number; up: number; fold: number }
const spotOf = (i: number, r: Root): P2 => { const a = r.yaw * D, [f, , l] = HOME[i]; return [r.x + f * Math.cos(a) - l * Math.sin(a), r.near + f * Math.sin(a) + l * Math.cos(a)]; };
const wanted = (s: (typeof SWING)[number]): P2 => {
  if (s.spot) return [STANDS[0] + s.spot[0], STANDS[1] + s.spot[1]];
  const next = SWING.filter((q) => q.i === s.i && q.a > s.a)[0];
  return spotOf(s.i, onWay(gone(s.b + ((next?.a ?? T.out) - s.b) * 0.5)));
};
function hoof(i: number, t: number): Hoof {
  let at = spotOf(i, onWay(0));
  for (const s of SWING.filter((q) => q.i === i)) {
    if (t < s.a) break;
    const to = wanted(s);
    if (t < s.b) {
      const v = (t - s.a) / (s.b - s.a), p = l2(at, to, sm(v * 1.12));
      return { x: p[0], near: p[1], up: (i < 2 ? 24 : 11) * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.8), fold: (i < 2 ? 62 : 34) * Math.sin(Math.PI * v) };
    }
    at = to;
  }
  if (i < 2 && t >= T.hit) at = [STANDS[0] + LAND[i][0], STANDS[1] + LAND[i][1]];
  if (i === 3 && t > BACK.a) { const v = cl((t - BACK.a) / (BACK.b - BACK.a)); const p = l2(at, [STANDS[0] + BACK.spot[0], STANDS[1] + BACK.spot[1]], sm(v)); return { x: p[0], near: p[1], up: 6 * Math.sin(Math.PI * v), fold: 26 * Math.sin(Math.PI * v) }; }
  return { x: at[0], near: at[1], up: 0, fold: 0 };
}

// --- his body, by its keys: rump (forward, up), how his spine leans, his neck from his withers: crest, poll, nose ---
interface Key { rump: P2; lean: number; crest: P2; poll: P2; nose: P2 }
const WAITS: Key = { rump: [-33, 68], lean: 4, crest: [15, 14], poll: [29, 19], nose: [46, 1] };
const RISES: Key = { rump: [-33, 70], lean: 8, crest: [12, 19], poll: [24, 27], nose: [42, 11] };
const SHOVES: Key = { rump: [-33, 72], lean: -3, crest: [18, 7], poll: [35, 3], nose: [49, -18] };
const WALKS: Key = { rump: [-33, 71], lean: 4, crest: [14, 18], poll: [27, 27], nose: [46, 8] };
const GATHERS: Key = { rump: [-33, 54], lean: 20, crest: [14, 18], poll: [27, 26], nose: [44, 3] };
const STRIKES: Key = { rump: [-34, 74], lean: -3, crest: [18, 4], poll: [35, 7], nose: [55, -9] };
const LOWERS: Key = { rump: [-33, 71], lean: -5, crest: [18, 3], poll: [35, -4], nose: [50, -23] };
const STILL: Key = { rump: [-33, 71], lean: 3, crest: [13, 19], poll: [25, 29], nose: [45, 12] };
const kl = (a: Key, b: Key, k: number): Key => ({ rump: l2(a.rump, b.rump, k), lean: lp(a.lean, b.lean, k), crest: l2(a.crest, b.crest, k), poll: l2(a.poll, b.poll, k), nose: l2(a.nose, b.nose, k) });
const KEYS: [number, Key][] = [[0, WAITS], [T.move, WAITS], [T.open + 0.05, RISES], [T.falls[0] - 0.1, SHOVES], [T.falls[1] + 0.05, WALKS], [R.gather, WALKS], [R.go, GATHERS]];
const AFTER: [number, Key][] = [[T.hit, STRIKES], [T.hit + 0.14, STRIKES], [T.low, LOWERS], [T.stand, LOWERS], [T.end, STILL]];
const along = (keys: [number, Key][], t: number): Key => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; return kl(keys[i - 1][1], keys[i][1], st(keys[i - 1][0], keys[i][0], t)); };

const G = POSES.coiled;
const SPINE = Math.hypot(G.withers[0] - G.rump[0], G.withers[1] - G.rump[1]);
const LEANS = Math.atan2(G.withers[1] - G.rump[1], G.withers[0] - G.rump[0]) / D;
/** The still's joints with the picture's slant taken out of them, so that it is drawn as it was. */
const flat = (p: P3): P3 => [p[0], p[1] + TILT(0) * p[2], p[2]];
const frame = (rump: P2, lean: number): { d: P2; n: P2; put: (s: number, v: number) => P2; get: (p: P2) => P2 } => {
  const d: P2 = [Math.cos(lean * D), Math.sin(lean * D)], n: P2 = [d[1], -d[0]];
  return { d, n, put: (s, v) => [rump[0] + d[0] * s + n[0] * v, rump[1] + d[1] * s + n[1] * v], get: (p) => { const x = p[0] - rump[0], y = p[1] - rump[1]; return [x * d[0] + y * d[1], x * n[0] + y * n[1]]; } };
};
/** Two bones from `a` to `b`, the joint bent to the side `way`; stretched where they would not reach. */
const bent = (a: P2, b: P2, m: number, n: number, way: 1 | -1): P2 => {
  const x = b[0] - a[0], y = b[1] - a[1], d = Math.max(1e-3, Math.hypot(x, y));
  const q = cl((m * m - n * n + d * d) / (2 * d * d), 0.1, 0.9), h = Math.sqrt(Math.max(0, m * m - q * q * d * d));
  return [a[0] + x * q - (y / d) * h * way, a[1] + y * q + (x / d) * h * way];
};

/** Up on his haunches: 0 with four feet down, 1 reared. */
export const reared = (t: number): number => (t < R.down ? st(R.go, R.up, t) : 1 - Math.pow(cl((t - R.down) / (R.hit - R.down)), 1.9));
/** The light thrown: how strong. */
export const thrown = (t: number): number => cl((t - R.go - 0.12) / 0.3) * (1 - st(T.hit + 0.05, T.low - 0.05, t));
/** His lantern on its chain: left behind as he goes up, out toward the hero, and to and fro, less and less; flung forward as he comes down. */
export function swung(t: number): number {
  const walk = 7 * Math.sin((t - T.falls[0]) * 4.6) * st(T.opened, T.falls[1], t) * (1 - st(R.gather, R.go, t));
  if (t < R.go) return walk;
  if (t < R.down) { const q = t - R.go; return 10 * st(0.25, 0.8, q) - 30 * Math.sin(cl(q / 0.52) * Math.PI) * (q < 0.52 ? 1 : 0) + (q >= 0.52 ? 26 * Math.exp(-1.7 * (q - 0.52)) * Math.sin((q - 0.52) * 7.4) : 0); }
  const q = t - R.down, a = swung(R.down - 1e-4);
  return q < 0.3 ? lp(a, -24, sm(q / 0.3)) : -24 * Math.exp(-2.6 * (q - 0.3)) * Math.cos((q - 0.3) * 8.5);
}

/** HIM at `t`, along himself from his root. */
export function figureAt(t: number): Rear {
  const r = rootAt(t), k = TILT(r.yaw), a = r.yaw * D;
  // (each hoof from the floor to his own axes: it lies in the picture where the floor has it)
  const mine = (h: Hoof): P3 => { const x = h.x - r.x, z = h.near - r.near; return [x * Math.cos(a) + z * Math.sin(a), h.up + (k - 0.5) * z, z * Math.cos(a) - x * Math.sin(a)]; };
  const feet = [0, 1, 2, 3].map((i) => hoof(i, t));
  const up = reared(t);
  let K = t < R.down ? along(KEYS, t) : along(AFTER, t);
  // (each heavy fall goes through him; the trembling of his haunches as he is held; his breath)
  let bob = 0, nod = 0;
  for (const f of T.falls) { const s = t - f; if (s > 0 && s < 0.5) { bob -= 3.6 * Math.exp(-s * 8) * Math.sin(Math.min(Math.PI, s * 15)); nod -= 3 * Math.exp(-s * 6) * Math.sin(s * 14); } }
  if (t > T.hit) { const s = t - T.hit; bob -= 7 * Math.exp(-s * 7) * Math.cos(s * 9); }
  const held = st(R.up - 0.05, R.up + 0.1, t) * (1 - st(R.down - 0.05, R.down, t));
  const breath = t < T.open ? 0.6 * Math.sin(t * 2.4) : held > 0 ? 1.7 * Math.sin((t - R.up) * 7) * held : t > T.low ? 1.2 * Math.sin((t - T.low) * 6) : 0;
  const shake = held * 0.55 * Math.sin(t * 47);
  // haunches first, then his back, then his neck: up; all of him at once: down
  const rise = t < R.down ? cl((t - R.go) / (R.up - R.go)) : 0;
  const kH = t < R.down ? sm(cl(rise / 0.55)) : up, kB = t < R.down ? sm(cl((rise - 0.12) / 0.78)) : up, kN = t < R.down ? sm(cl((rise - 0.3) / 0.7)) : up;
  const over = t >= R.up && t < R.down ? 2.6 * Math.exp(-(t - R.up) * 5) * Math.cos((t - R.up) * 10) + 1.2 * Math.sin((t - R.up) * 3.1) : 0;
  const lean = lp(K.lean, LEANS + over, kB);
  const rump = l2([K.rump[0], K.rump[1] + bob * 0.5], [G.rump[0] + shake, G.rump[1]], kH);
  const F = frame(rump, lean);
  const withers = F.put(SPINE, 0);
  const lift = (1 - kB) * bob * 0.5;
  const W: P2 = [withers[0], withers[1] + lift];
  // neck and head: from his withers; reared, as on the still, his head tossed a little against the swing of the antlers
  const fromG = (p: P3): P2 => { const g = frame(G.rump, LEANS), q = g.get([p[0], p[1] + TILT(0) * p[2]]); const w = F.put(q[0], q[1]); return w; };
  const walk = st(T.opened - 0.3, T.falls[0], t) * (1 - st(R.gather, R.go, t));
  const roll = 8 * Math.sin((t - T.falls[0]) * 4.6 + 0.6) * walk + 14 * Math.sin((t - T.move) * 5.4) * st(T.move, T.move + 0.35, t) * (1 - st(T.open - 0.25, T.open + 0.1, t));
  const aside = 6 * Math.sin((t - T.falls[0]) * 4.6 - 0.5) * walk + roll * 0.15 * (1 - walk);
  const jaw = Math.max(st(R.down + 0.08, R.down + 0.24, t) * (1 - st(T.hit + 0.85, T.hit + 1.05, t)), 0.35 * held * cl(Math.sin((t - R.up) * 7)));
  const neck = (q: P2, g: P3, turn: number): P3 => { const p = l2([W[0] + q[0], W[1] + q[1] + nod], fromG(g), kN); return [p[0], p[1], lp(g[2] * Math.cos(a), g[2], kN) + aside * (1 - kN) * turn]; };
  const crest = neck(K.crest, G.crest, 0.5), poll = neck(K.poll, G.poll, 1), nose = neck(K.nose, G.nose, 1.7);
  // legs (his body sways over his hooves: they do not go with it)
  const sway: P2 = [4.5 * Math.sin((t - T.falls[0]) * 4.6) * walk, -3 * Math.sin((t - T.falls[0]) * 4.6) * walk];
  const stood = (h: Hoof): P3 => { const p = mine(h); return [p[0], p[1], p[2] - (sway[1] + (sway[0] - sway[1]) * cl((p[0] - rump[0]) / Math.max(12, W[0] - rump[0]), -0.3, 1.6))]; };
  const lerpAng = (p: number, q: number, v: number): number => { let d = q - p; while (d > 180) d -= 360; while (d < -180) d += 360; return p + d * v; };
  const tipFold = (h: Hoof, foot: P3, far: P2): P3 => { const f = -h.fold * D; return [foot[0] + far[0] * Math.cos(f) - far[1] * Math.sin(f), foot[1] + far[0] * Math.sin(f) + far[1] * Math.cos(f), foot[2]]; };
  const strike = held > 0 ? Math.sin(cl((t - R.up - 0.16) / 0.62) * Math.PI) : 0;
  const fore = (i: 0 | 1): P3[] => {
    const J = (i ? G.foreFar : G.foreNear).map(flat);
    const g = frame(G.rump, LEANS), ge = g.get([J[0][0], J[0][1]]);
    const down = stood(feet[i]);
    const es = l2([SPINE * (i ? 0.9 : 0.88), 27], ge, kB);
    const e0 = F.put(es[0], es[1]);
    const elbow: P3 = [e0[0], e0[1] + lift, J[0][2]];
    const foot = tipFold(feet[i], down, [-6.5, 9.5]);
    const knee = bent([elbow[0], elbow[1]], [foot[0], foot[1]], 23, 20, -1);
    const dir = (p: readonly number[], q: readonly number[]): [number, number] => [Math.atan2(q[1] - p[1], q[0] - p[0]) / D, Math.hypot(q[0] - p[0], q[1] - p[1])];
    const S: P3[] = [elbow, [knee[0], knee[1], lp(elbow[2], foot[2], 0.5)], foot, down];
    // (off the ground by the knee; reared, each bone as on the still, turned with his trunk; and once, slowly, each strikes the air)
    const turnBy = lean - LEANS;
    const beat = i ? [-9 * strike, 26 * strike, 20 * strike] : [13 * strike, 50 * strike, 34 * strike];
    let p: readonly number[] = elbow;
    const out: P3[] = [elbow];
    const pull = t < R.down ? sm(cl((rise - 0.02) / 0.62)) : Math.pow(up, 0.8);
    for (let n = 0; n < 3; n++) {
      const [sa, sl] = dir(S[n], S[n + 1]), [ga, gl] = dir(J[n], J[n + 1]);
      // (going up, his shins fold under first)
      const tuck = n > 0 ? -44 * Math.sin(Math.PI * pull) * (t < R.down ? 1 : 0.2) : 0;
      const an = (lerpAng(sa, ga + turnBy + beat[n], pull) + tuck) * D, L = lp(sl, gl, pull);
      p = [p[0] + Math.cos(an) * L, p[1] + Math.sin(an) * L, lp(S[n + 1][2], J[n + 1][2], pull)];
      out.push(p as P3);
    }
    return out;
  };
  const hind = (i: 2 | 3): P3[] => {
    const J = (i === 3 ? G.hindFar : G.hindNear).map(flat);
    const g = frame(G.rump, LEANS), gh = g.get([J[0][0], J[0][1]]);
    const down = stood(feet[i]);
    const hs = l2([13, 13], gh, kH);
    const h0 = F.put(hs[0], hs[1]);
    const hip: P3 = [h0[0], h0[1], J[0][2]];
    const foot = tipFold(feet[i], down, [-6.5, 9.3]);
    const low = cl((66 - rump[1]) / 14);
    const stifle: P2 = [hip[0] + lp(12, 20, low) + 0.25 * (foot[0] - hip[0]), hip[1] - lp(14, 8, low)];
    const hock = bent(stifle, [foot[0], foot[1]], lp(26, 34, low), lp(24, 25, low), -1);
    const S: P3[] = [hip, [stifle[0], stifle[1], lp(hip[2], foot[2], 0.3) + (i === 3 ? -2 : 3)], [hock[0], hock[1], foot[2]], foot, down];
    // (his hoof is where it was set down whatever his body does; what is over it follows it, the higher the less)
    const away = r.x - STANDS[0], hold = [0, 0.25, 0.7, 1, 1];
    return S.map((p, n) => (n === 0 ? hip : n === 4 ? p : l3(p, [J[n][0] - away * hold[n], J[n][1], J[n][2]], kH)));
  };
  const swingOf = (i: number): P2 => { const h = feet[i], v = cl(h.up / 20); const f = mine(h)[0] - HOME[i][0]; return [cl(f * 0.22, -5, 5) * (1 - kB), (h.up > 0 ? -1 : 1) * (1 - kB) * walk * (h.up > 0 ? 3 * v : 1.5)]; };
  const wind = t > R.down ? -7 * st(R.down, R.down + 0.15, t) * (1 - st(T.hit, T.hit + 0.1, t)) + 8 * st(T.hit, T.hit + 0.12, t) * (1 - st(T.hit + 0.5, T.low + 0.3, t)) : t > R.go ? -6 * Math.sin(Math.PI * cl(rise)) + 2.4 * held * Math.exp(-(t - R.up) * 2) * Math.sin((t - R.up) * 9) : 1.6 * Math.sin((t - 3) * 4.6 - 1) * walk;
  const glow = lp(0.42, 1, st(R.go, R.up - 0.1, t) * (1 - st(T.hit, T.low + 0.2, t))) * (t < T.open ? 0.25 : lp(0.25, 1, st(T.open, T.falls[1], t))) * (1 + 0.05 * Math.sin(t * 21));
  const lowHead = t > R.down ? st(R.down + 0.1, T.low, t) * (1 - st(T.stand, T.end, t)) : st(T.open + 0.1, T.falls[0] - 0.1, t) * (1 - st(T.falls[0], T.falls[1], t)) * 0.7;
  const lid = t < T.eyes ? 0 : st(T.eyes, T.eyes + 0.22, t) * (1 - Math.max(0, 1 - Math.abs(t - T.blink) / 0.11)) * (1 - st(T.falls[0], T.falls[1], t));
  return {
    rump, withers: W, crest, poll, nose, foreNear: fore(0), foreFar: fore(1), hindNear: hind(2), hindFar: hind(3),
    swing: swung(t), glow: Math.min(1, glow), yaw: r.yaw, tilt: k, sway,
    shoulders: [swingOf(0), swingOf(1)], crownRoll: roll + 20 * lowHead * (1 - r.yaw / 90) + (t < R.down && t > R.go ? -7 * Math.sin(Math.PI * rise) : 0), crownHigh: 1 - 0.16 * lowHead,
    jaw, drag: wind, breath, dark: 1 - st(T.open + 0.1, T.falls[1] + 0.1, t), eyes: lid, boughs: t < T.open + 0.1 ? Math.round(12 * cl(1 - (t - T.move - 0.35) / 0.9)) : 0, bark: 1 - st(T.move + 0.25, T.open, t), plain: 1 - st(T.move + 0.3, T.open - 0.1, t), bare: t < R.gather + 0.3 || t > T.low,
  };
}

/** HIM as the picture has him: behind the tree what of it is before him cut out of him; in its dark, still, only what the split shows. */
export function himAt(t: number, treeNow: Px | null): Px {
  const P = figureAt(t);
  const px = rearPainted(P);
  if (!treeNow || t > T.falls[1] + 0.3) return px;
  const B = built(P), Z = traced(B), r = rootAt(t), [rx, ry] = drawnAt(r);
  const split = st(T.open - 0.02, T.open + 0.45, t);
  const top = B.to(P.poll)[1];
  for (let Y = 0; Y < px.h; Y++) for (let X = 0; X < px.w; X++) {
    const i = Y * px.w + X;
    if (!px.d[i * 4 + 3]) continue;
    const tx = Math.floor(X - REAR.ax + rx + CANVAS.ax), ty = Math.floor(Y - REAR.ay + ry + CANVAS.ay);
    const wood = tx >= 0 && ty >= 0 && tx < treeNow.w && ty < treeNow.h && treeNow.d[(ty * treeNow.w + tx) * 4 + 3] > 0;
    const crown = REAR.ay - Y > top + 2;
    // (which stands nearer the eye: the tree's half, or this of him)
    const nearer = r.near + (Z.who[i] >= 0 ? Z.z[i] : 0) > TREE_NEAR + 4;
    if (wood && !nearer) { px.d[i * 4 + 3] = 0; continue; }
    if (split < 1 && !crown) {
      // (of his body only what stands in the split's own dark)
      const up = CANVAS.ay + tree[1] - ty, q = up / 104;
      const wide = q > 1 ? 22 : 5 + 17 * Math.pow(cl((q - 0.2) / 0.8), 0.6);
      const inside = q > 0.2 && Math.abs(tx - CANVAS.ax - tree[0]) < wide;
      if (!inside && h1(X >> 1, Y >> 1) > split * split) px.d[i * 4 + 3] = 0;
    }
  }
  return px;
}
export const treeAt = (t: number): Px => treePainted(t, 'r');

// --- what he throws up: in the floor's dots, two of his to one ---
export const BURST = { w: 250, h: 100, ax: 125, ay: 80 } as const;
const EARTH = ['#30221a', '#463426', '#604834'], WATER = ['#8c9c99', '#c9d1cb', '#f4f6ee'];
/** The ground giving under his hooves, `q` seconds after: clods, torn moss, needles and water flung out low and wide, big near and small far, and the wet
 * mist rolled back before them; broken, never a ring. `big` 1: his whole weight on his forefeet. */
export function burstPainted(q: number, seed = 1, big = 1): Px {
  const { w, h, ax, ay } = BURST;
  const p = new Px(w, h);
  const bayer = (x: number, y: number): number => ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // (the mist rolled back: low heads of it, each its own size and pace, thinning as they go)
  const heads = Array.from({ length: 26 }, (_, i) => { const side = i % 2 ? 1 : -1, pace = 0.45 + 0.75 * h1(i, seed + 21), go = (1 - Math.exp(-4.2 * q)) * pace; return { x: ax + side * (4 + 104 * go), y: ay + (h1(i, seed + 22) - 0.55) * 15 - 5 * go, r: (3 + 11 * Math.sqrt(q) * (0.6 + 0.7 * h1(i, seed + 23))) * (0.5 + 0.5 * big), thin: cl(1.25 - q / (0.34 + 0.34 * h1(i, seed + 24))) }; });
  if (big > 0.6) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0, low = 0;
    for (const e of heads) { const v = (1 - Math.hypot((x - e.x) / 1.7, y - e.y) / e.r) * 1.9 * e.thin; if (v > a) { a = v; low = (y - e.y) / e.r; } }
    // (torn by the air it is driven through: no top edge to it, and no white)
    a = Math.min(0.85, a) - 0.75 * soft(x / 9 - q * 14, y / 3, seed);
    if (a > bayer(x, y) * 0.8) p.set(x, y, low + 0.8 * (soft(x / 14, y / 4, seed + 3) - 0.5) > 0.2 ? '#8c9c99' : '#adb9b5');
  }
  // (what is thrown: a few great clods that go up and over, many small, needles and drops the furthest; each on its own way)
  const N = Math.round(620 * big);
  const order = Array.from({ length: N }, (_, i) => ({ i, near: (h1(i, seed + 6) - 0.42) * 2 })).sort((a, b) => a.near - b.near);
  for (const { i, near } of order) {
    const kind = h1(i, seed + 1), side = h1(i, seed + 2) < 0.56 ? 1 : -1, heavy = h1(i, seed + 7) > 0.86;
    const el = (6 + 62 * Math.pow(h1(i, seed + 3), 1.7)) * D;
    const v = (heavy ? 90 + 170 * h1(i, seed + 4) : 80 + 330 * h1(i, seed + 4)) * (0.35 + 0.65 * big);
    const s = q - 0.06 * h1(i, seed + 5) * h1(i, seed + 15);
    if (s < 0) continue;
    const run = (1 - Math.exp(-3 * s)) / 3;
    const up = v * Math.sin(el) * run * 1.25 - 135 * s * s;
    const life = 0.34 + 0.42 * h1(i, seed + 9);
    if (s > life || (up < -2 && s > 0.1 && !heavy)) continue;
    const X = Math.round(ax + (h1(i, seed + 16) - 0.5) * 22 + side * (v * Math.cos(el) * run)), Y = Math.round(ay + near * (4 + 34 * run) - Math.max(0, up));
    const cols = kind < 0.42 ? EARTH : kind < 0.66 ? [MOSS[1], MOSS[2], MOSS[3]] : kind < 0.82 ? ['#264433', '#6a4c2a', '#335a40'] : WATER;
    if (heavy && kind < 0.66) {
      // (a clod: a torn lump, turned as it goes, lit on top)
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 2; b++) if (a * a * 0.7 + b * b < 3.4 - 1.6 * h1(i * 7 + a * 3 + b, seed + 8)) p.set(X + a, Y + b, cols[b < 0 ? 2 : b < 1 ? 1 : 0]);
    } else {
      // (small: a dot, or two along its way while it is quick)
      p.set(X, Y, cols[h1(i, 13) > 0.5 ? 2 : 1]);
      if (s < 0.2 || h1(i, 17) > 0.6) p.set(X - side, Y + (el > 0.5 ? 1 : 0), cols[h1(i, 13) > 0.5 ? 1 : 0]);
    }
  }
  return p;
}
/** THE CHANGE TO HIS FIGHT'S PICTURE is made behind this: the last bank of the mist goes over him and off, low and torn. `q` 0 to 1; whole before him from 0.34 to 0.5. */
export const VEIL = { w: 210, h: 122, ax: 105, ay: 108 } as const;
export function veilPainted(q: number): Px {
  const { w, h, ax, ay } = VEIL;
  const p = new Px(w, h);
  const thick = sm(q / 0.36) * (1 - sm((q - 0.5) / 0.5)), drift = 34 * q;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const up = ay - y;
    // (long flat streaks of it, each its own length and pace, over one another; dense only before him, out to nothing on every side)
    const row = Math.floor(y / 5), pace = 0.5 + 1.1 * h1(row, 88);
    const streak = soft((x - drift * pace) / 26 + 9 * h1(row, 89), y / 4.5, 71), fine = soft((x - drift * 1.8) / 9, y / 2.4, 83);
    const near = Math.exp(-Math.pow((x - ax - 5) / 48, 2) - Math.pow((up - 36) / (up > 36 ? 36 : 42), 2));
    const wide = Math.exp(-Math.pow((x - ax) / 74, 2) - Math.pow((up - 22) / 27, 2));
    const a = 2.1 * near * Math.pow(thick, 0.8) + (streak * 1.5 + fine * 0.5 - 0.72) * (0.9 * wide + 0.8 * near) * Math.min(1, thick * 1.8);
    const b = ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    if (x < 2 || x > w - 3 || y < 2 || up < -9 || a <= b) continue;
    const tone = 0.2 + 2.6 * streak + 0.9 * fine - 0.4 + (b - 0.5) * 0.9;
    p.set(x, y, ['#4a5a56', '#5c6e6a', '#74857f', '#8c9c95'][Math.max(0, Math.min(3, Math.round(tone)))]);
  }
  return p;
}

// --- the light and the breath, the pines ---
/** His breaths in the cold: when each begins, how long it lasts, how big. */
const BREATHS: readonly [number, number, number][] = [[R.up + 0.04, 0.9, 1], [R.down + 0.06, 0.8, 1.7]];
export function lightAt(t: number): Px {
  const P = figureAt(t), away = rootAt(t).x - STANDS[0];
  let b: Parameters<typeof lightPainted>[2] = null;
  for (const [t0, life, big] of BREATHS) if (t >= t0 && t < t0 + life) { const N = built(figureAt(t0 + 0.06)).to(figureAt(t0 + 0.06).nose); b = { at: [N[0] + 5 + rootAt(t0).x - STANDS[0], N[1] - 4], q: 0.08 + (0.92 * (t - t0)) / life, big }; }
  return lightPainted(P, thrown(t), b, st(R.go, R.up, t) * (1 - st(T.low, T.stand, t)), away);
}
/** How far the pines are blown over at `t`, floor dots at their tops; painted in these steps. */
export const PUSHES = [-3, -1.5, 0, 1.5, 3, 5, 7] as const;
export const pushed = (t: number): number => { const s = t - T.hit; const v = s <= 0 ? 0 : 9.5 * Math.min(1, s / 0.07) * Math.exp(-3 * s) * Math.cos(Math.max(0, s - 0.07) * 8.5); let k = 0; PUSHES.forEach((p, i) => { if (Math.abs(p - v) < Math.abs(PUSHES[k] - v)) k = i; }); return k; };
