// THE FOREMAN'S PICTURES (docs/gameplay/quarry_foreman.md part 10, “WHAT ART MUST DRAW”), as the game holds a monster's, baked for
// Godot by tools/godot_bake_foreman.ts. Each frame his sculpt (art/foreman_sculpt.ts) at his pose of that moment (art/foreman_moves.ts),
// with WHAT FOLLOWS HIM painted in it as his rulebook asks (Movement 9: the strike in two frames, smeared, with after-images and speed
// lines; Movement 7: the impact's burst): the after-images of each strike in the enemy's fire, the mallet's smear along the very path
// its head took, the sparks off the chisel's butt, the drive's speed lines, the chips and grit his blows throw up, the tally stones
// scattering, his second phase's embers, his death's dust and chalk. What lies on the floor (the marks, the gouge, the grooves, the
// ring's veins, the slab's scar) is the game's to draw where it lies (godot/scripts/act1/foreman_marks.gd); the floor's pieces he
// cuts (the slab, the block, the wedges) are pictures of their own, here too, laid by the game where his moves lay them.
//
// HIS EIGHT SIDES, each truly turned (never mirrored: his mallet stays in his right hand), as the Troll Chieftain's redraw (art/
// f9_bosses_art.ts CHIEF8_SIDES): his moves from the four ways his rules square him to (foreman.gd: f9_boss.gd begin), the four between
// showing those; what he does facing any way (his stand, walk, setting off and stopping, struck, his death) from all eight.

import type { Light } from '../engine/px';
import { Px } from '../engine/px';
import { FLAME } from './mkit';
import { project } from './skeleton';
import type { V3 } from './skeleton';
import { FM_CANVAS, PIECE_CANVAS, WEDGE_CANVAS, SLAB, BLOCK, TALLY, frameOf, sculptBlock, sculptForeman, sculptSlab, sculptWedge, chiselButt, chiselPoint, jointsOf, malletHead } from './foreman_sculpt';
import type { FmPose } from './foreman_sculpt';
import { FM_CLIPS, FM_FPS, FM_IDLE_FPS, FM_WALK_FPS, FM_WORK_FPS, fmCarry, fmHalt, fmInPlay, fmSetOff, fmStill, fmWalk } from './foreman_moves';
import type { FmMove } from './foreman_moves';
import { DUSTY, burst, ghost, line, puff, put, smear, speedLines, embers } from './f9_bosses_paint';

/** His sides, in the game's order (art/sides.ts EIGHT_ORDER), each turned from in front (degrees to his left); `of`, a side between
 * the four ways his moves face, whose moves it shows. */
export const FM_SIDES: readonly { name: string; turn: number; of?: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'toward', turn: -45, of: 0 },
  { name: 'frontL', turn: -90 },
  { name: 'sideL', turn: -135, of: 3 },
  { name: 'backL', turn: 180 },
  { name: 'away', turn: 135, of: 5 },
  { name: 'side', turn: 45, of: 1 },
];

/** The room round a picture for what follows him (the point's after-images run 1.2 tiles behind him). */
const PAD = 160;
const D = Math.PI / 180;
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** His pool of light: the enemy's pink, dim (brighter, and golder, in his second phase). */
const AURA: Light = { x: FM_CANVAS.ax, y: FM_CANVAS.ay - 66, r: 86, color: '#ff3a78', a: 0.12 };
const AURA2: Light = { x: FM_CANVAS.ax, y: FM_CANVAS.ay - 66, r: 92, color: '#ff8a50', a: 0.17 };
/** Pale chalk dust, never a glow; the floor's grit. */
const CHALKY = ['#6a6862', '#9c9890', '#c4c0b6', '#e4e0d6'];
const GRIT = ['#3e3a42', '#5f5868', '#8a8290', '#aea6b1'];

/** A PUFF OF CHALK OR GRIT, soft: a dither thinning out to its edge, lit on top (f9_bosses_paint.ts puff's dust, in its own colours). */
function soft(px: Px, x: number, y: number, r: number, ramp: readonly string[], fade: number, seed: number): void {
  if (r < 1 || fade >= 1) return;
  for (let j = Math.floor(-r); j <= r; j++) {
    for (let i = Math.floor(-r * 1.15); i <= r * 1.15; i++) {
      const q = Math.hypot(i / 1.15, j) / r;
      if (q > 1) continue;
      const X = Math.round(x + i);
      const Y = Math.round(y + j);
      if (fade > 0 && hash(X, Y, seed) < fade * 1.1 - (1 - q) * 0.2) continue;
      if (fade > 0.45 && (X + Y) % 2) continue;
      if (q > 0.62 && ((X + Y) % 2 || hash(X >> 1, Y >> 1, seed + 5) < (q - 0.62) * 2.2)) continue;
      const up = (-j / r) * 0.7 - (i / r) * 0.3;
      put(px, X, Y, ramp[up > 0.3 ? 3 : up > -0.25 ? 2 : 1]);
    }
  }
}

/** Where a point of his ground (his own lengths, where he stands now) is on a picture whose floor point is (ax, ay), seen from `turn`. */
function prOf(turn: number, ax: number, ay: number): (f: number, l: number, u: number) => [number, number] {
  const { P } = frameOf(45 + turn);
  return (f, l, u) => {
    const p = project(P(f, l, u), 'front');
    return [ax + p[0], ay + p[1]];
  };
}
const norm3 = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const at3 = (pr: (f: number, l: number, u: number) => [number, number], v: V3): [number, number] => pr(v[0], v[1], v[2]);

/** A figure laid on a picture, its (0, 0) at (ox, oy). */
function lay(px: Px, fig: Px, ox: number, oy: number): void {
  for (let y = 0; y < fig.h; y++) {
    for (let x = 0; x < fig.w; x++) {
      const i = (y * fig.w + x) * 4;
      if (fig.d[i + 3] === 0) continue;
      const X = ox + x;
      const Y = oy + y;
      if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) continue;
      px.d.set(fig.d.subarray(i, i + 4), (Y * px.w + X) * 4);
    }
  }
}

/** (his pictures kept a moment by name, for the after-images of the frames before) */
const KEPT = new Map<string, Px>();
function kept(key: string, make: () => Px): Px {
  let p = KEPT.get(key);
  if (p) return p;
  p = make();
  if (KEPT.size >= 40) KEPT.delete(KEPT.keys().next().value as string);
  KEPT.set(key, p);
  return p;
}
const body = (pose: FmPose, turn: number): Px => sculptForeman('front', pose, 45 + turn).px;

/** HIS LISTS: each its pace, how many frames, which pose at a frame, and whether it is a move (painted from the four ways). */
export interface FmList {
  name: string;
  fps: number;
  frames: number;
  kind: 'any' | 'move' | 'piece';
  second?: boolean;
  move?: FmMove;
}
const any = (name: string, fps: number, frames: number, second = false, move?: FmMove): FmList => ({ name, fps, frames, kind: 'any', second, move });
const mv = (name: string, move: FmMove, second = false): FmList => ({ name, fps: FM_CLIPS[move].fps, frames: FM_CLIPS[move].frames + (FM_CLIPS[move].loop ? 0 : 0), kind: 'move', second, move });
const pc = (name: string, frames: number): FmList => ({ name, fps: FM_FPS, frames, kind: 'piece' });
export const FM_LISTS: readonly FmList[] = [
  any('idle', FM_IDLE_FPS, 24),
  any('walk', FM_WALK_FPS, 16),
  any('die', FM_FPS, 78, true, 'die'),
  any('reel', FM_FPS, 9, false, 'reel'),
  any('reelHard', FM_FPS, 12, false, 'reelHard'),
  any('setOff', FM_FPS, 6),
  any('halt', FM_FPS, 6),
  any('idle2', FM_IDLE_FPS, 24, true),
  any('walk2', FM_WALK_FPS, 16, true),
  any('reel2', FM_FPS, 9, true, 'reel'),
  any('reelHard2', FM_FPS, 12, true, 'reelHard'),
  any('setOff2', FM_FPS, 6, true),
  any('halt2', FM_FPS, 6, true),
  mv('point', 'point'),
  mv('point2', 'point2', true),
  mv('prise', 'prise'),
  mv('prise2', 'prise', true),
  mv('plug', 'plug'),
  mv('plug2', 'plug', true),
  mv('rough', 'rough', true),
  mv('count', 'count'),
  mv('carve', 'carve'),
  mv('carve2', 'carve', true),
  mv('work', 'work'),
  mv('wake', 'wake'),
  // THE FLOOR'S PIECES HE CUTS (laid by the game: foreman_marks.gd), from in front and from behind (turned over for the other two)
  pc('slabRise', 10),
  pc('slabFlip', 2),
  pc('slabLand', 4),
  pc('slabLie', 1),
  pc('slabCrack', 8),
  pc('blockHeave', 12),
  pc('blockSit', 1),
  pc('blockSink', 6),
  pc('wedgeFly', 4),
  pc('wedge', 6),
];

/** His pose at frame `i` of a list. */
export function fmPoseOf(L: FmList, i: number): FmPose {
  const s = !!L.second;
  switch (L.name.replace(/2$/, '')) {
    case 'idle':
      return fmStill(i / L.fps, s);
    case 'walk':
      return fmWalk(i / L.fps, s);
    case 'setOff':
      return fmSetOff(i / L.fps, s);
    case 'halt':
      return fmHalt(i / L.fps, s);
    default:
      return fmInPlay(L.move as FmMove, i / L.fps, s);
  }
}

/** The moments sparks fly off the chisel's butt (the mallet striking it), by move: when, and how big. */
const STRIKES_ON_BUTT: Partial<Record<FmMove, readonly (readonly [number, number])[]>> = {
  point: [[0.667, 1]],
  point2: [[0.667, 1], [1.334, 1]],
  plug: [[1.1, 1.4]],
  count: [[0.95, 1.2]],
  carve: [[0.8, 1.3]],
  work: [[1.72, 0.6]],
  prise: [[0.15, 0.45]],
};
/** The moments his chisel is driven into the floor (the blow's crack and chips round its point), by move. */
const INTO_FLOOR: Partial<Record<FmMove, readonly number[]>> = { point: [0.667], point2: [0.667, 1.334], plug: [1.1], count: [0.95], carve: [0.8], work: [1.72] };
/** (the floor split, dark, its edge lit) */
const CRACK = '#221c1e';
const CRACK_LIT = '#786858';

/** THE CRACK: the floor split out from the chisel's point `o` (his own lengths), `s` seconds after the blow: grown in 0.06 s, held,
 * gone by 0.35 s (its ends first). */
function crack(px: Px, pr: (f: number, l: number, u: number) => [number, number], o: V3, s: number, seed: number): void {
  if (s < 0 || s >= 0.35) return;
  const g = Math.min(1, s / 0.06) * (s > 0.25 ? 1 - (s - 0.25) / 0.1 : 1);
  for (let r = 0; r < 5; r++) {
    let a = hash(r, 1, seed) * Math.PI * 2;
    let f = o[0];
    let l = o[1];
    const reach = (14 + 12 * hash(r, 2, seed)) * g;
    for (let d = 0; d < reach; d += 2) {
      a += (hash(r, d, seed + 1) - 0.5) * 0.8;
      const p0 = pr(f, l, 0);
      f += Math.cos(a) * 2;
      l += Math.sin(a) * 2;
      const p1 = pr(f, l, 0);
      line(px, p0, p1, CRACK);
      line(px, [p0[0], p0[1] + 1], [p1[0], p1[1] + 1], CRACK_LIT);
    }
  }
}
/** Where the drive's speed lines run (the point's). */
const DRIVES: Partial<Record<FmMove, readonly number[]>> = { point: [0.6], point2: [0.6, 1.27] };
/** Where each sweep's head skims the floor, and its curtain of chips (roughing out). */
const SWEEPS: readonly (readonly [number, number])[] = [[0.6, 0.62], [1.3, 1.32], [2.08, 2.1]];

/** CHIPS flung from a point of his ground: `n` of them, `t` seconds after, up and out along `way` (his own lengths), falling back. */
function flingChips(px: Px, pr: (f: number, l: number, u: number) => [number, number], o: V3, way: [number, number], t: number, n: number, seed: number, ramp: readonly string[], up = 90, out = 60): void {
  if (t < 0 || t > 0.6) return;
  for (let k = 0; k < n; k++) {
    const a = Math.atan2(way[1], way[0]) + (hash(k, 1, seed) - 0.5) * 2.2;
    const v = out * (0.4 + hash(k, 2, seed));
    const vz = up * (0.5 + hash(k, 3, seed));
    const u = o[2] + vz * t - 300 * t * t;
    if (u < 0) continue;
    const p = pr(o[0] + Math.cos(a) * v * t, o[1] + Math.sin(a) * v * t, u);
    const s = 1 + (k % 3 === 0 ? 1 : 0);
    for (let y = 0; y < s; y++) for (let x = 0; x <= s; x++) put(px, p[0] + x, p[1] + y, ramp[1 + ((k + x + y) % (ramp.length - 1))]);
  }
}

/** SPARKS off iron struck: short streaks out from (x, y), white to gold to pink, `k` 0..1 of their life. */
function sparks(px: Px, x: number, y: number, k: number, n: number, size: number, seed: number): void {
  if (k < 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const sp = size * (0.6 + hash(i, 2, seed));
    const r1 = sp * (0.25 + k);
    const r0 = Math.max(0, r1 - 5 - 6 * (1 - k));
    const drop = 26 * k * k;
    const c = k < 0.3 ? '#fffaf0' : k < 0.6 ? FLAME[4] : FLAME[3];
    line(px, [x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7 + drop * 0.6], [x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7 + drop], c);
  }
}

/** Veins of light racing out through the stone from a point (the ring), `k` 0..1, `R` its reach (his own lengths). */
function veins(px: Px, pr: (f: number, l: number, u: number) => [number, number], o: V3, k: number, R: number, n: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    let a = (i / n) * Math.PI * 2 + hash(i, 1, seed) * 0.5;
    let f = o[0];
    let l = o[1];
    const reach = R * Math.min(1, k * 2.2) * (0.6 + 0.4 * hash(i, 2, seed));
    let p0 = pr(f, l, 0);
    for (let d = 0; d < reach; d += 6) {
      a += (hash(i, d, seed + 3) - 0.5) * 0.7;
      f += Math.cos(a) * 6;
      l += Math.sin(a) * 6;
      const p1 = pr(f, l, 0);
      const fade = d / reach;
      if (k < 0.55 || fade > (k - 0.55) / 0.45) line(px, p0, p1, fade < 0.3 && k < 0.5 ? '#fffaf0' : fade < 0.6 ? FLAME[3] : FLAME[2], k < 0.4 && fade < 0.5 ? 2 : 1);
      p0 = p1;
    }
  }
}

/** HIM, frame `i` of list `L`, seen from his side turned `turn`: with what follows him; his floor point at (ax, ay). */
export function fmPainted(L: FmList, i: number, turn: number): { px: Px; lights: Light[]; ax: number; ay: number } {
  const C = FM_CANVAS;
  const t = i / L.fps;
  const pose = fmPoseOf(L, i);
  const out = new Px(C.w + PAD * 2, C.h + PAD * 2);
  const ax = C.ax + PAD;
  const ay = C.ay + PAD;
  const pr = prOf(turn, ax, ay);
  const lights: Light[] = [];
  const move = L.move;
  const clip = move ? FM_CLIPS[move] : null;
  const carry = move ? fmCarry(move, t) : 0;
  const second = !!L.second || move === 'point2' || move === 'rough' || move === 'die';
  const poseAt = (s: number): FmPose => fmPoseOf(L, s * L.fps);
  /** A point of a pose at another moment of the move, where it is from his floor point now. */
  const then = (s: number, v: V3): V3 => [v[0] + (move ? fmCarry(move, s) : 0) - carry, v[1], v[2]];
  // UNDER HIM: his after-images through each strike (the frames before this one, left where he was)
  // (how long the streak and the after-images of a strike stay, fading: longer at work, whose frames are half as many a second, so
  // that its one blow's streak is seen on four of them)
  const linger = move === 'work' ? 0.27 : 0.1;
  const strike = clip?.strikes?.find(([a, b]) => t >= a && t <= b + linger);
  if (strike && move) {
    const [a, b] = strike;
    const n = move === 'point' || move === 'point2' ? 4 : 3;
    const fade = t > b ? 1 - (t - b) / linger : 1;
    for (let k = n; k >= 1; k--) {
      const q = Math.max(a - 0.06, Math.min(t, b) - (k * (b - a + 0.03)) / n);
      const j = Math.max(0, Math.min(i - 1, Math.round(q * L.fps)));
      if (j >= i) continue;
      const g = kept(`${L.name}:${turn}:${j}`, () => body(poseAt(j / L.fps), turn));
      const o = pr(fmCarry(move, j / L.fps) - carry, 0, 0);
      ghost(out, g, FLAME, (1 - k / (n + 1)) * fade, 7700 + k, Math.round(PAD + o[0] - ax), Math.round(PAD + o[1] - ay));
    }
  }
  // (the floor cracked where his chisel is driven in: under him, the chisel's point over it)
  for (const w of INTO_FLOOR[move as FmMove] ?? []) if (t >= w && t < w + 0.35) crack(out, pr, then(w, chiselPoint(poseAt(w))), t - w, 7701 + Math.round(w * 10));
  lay(out, body(pose, turn), PAD, PAD);
  // OVER HIM
  // (chips off the floor round the chisel's point at each blow)
  for (const w of INTO_FLOOR[move as FmMove] ?? []) if (t >= w && t < w + 0.6 && move !== 'work') flingChips(out, pr, then(w, chiselPoint(poseAt(w))), [1, 0], t - w, 6, 7711 + Math.round(w * 10), GRIT, 70, 40);
  // (the mallet's smear, along the path its head truly took through the strike)
  if (strike && move && move !== 'prise') {
    const [a, b] = strike;
    const end = Math.min(t, b);
    const outer: number[][] = [];
    const inner: number[][] = [];
    for (let k = 0; k <= 12; k++) {
      const s = a + ((end - a) * k) / 12;
      const q = poseAt(s);
      const h = malletHead(q);
      const dir = q.mallet;
      const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
      outer.push(at3(pr, then(s, [h[0] + (dir[0] / len) * 7, h[1] + (dir[1] / len) * 7, h[2] + (dir[2] / len) * 7])));
      inner.push(at3(pr, then(s, [h[0] - (dir[0] / len) * 16, h[1] - (dir[1] / len) * 16, h[2] - (dir[2] / len) * 16])));
    }
    if (end > a + 0.005) smear(out, outer, 20, FLAME, t > b ? Math.max(0, 1 - (t - b) / linger) : 1, inner);
  }
  // (plug and feathers' throw: the whip of his left fist through the release (0.30), a pale streak along the path it truly took,
  // fading out over the follow-through)
  if (move === 'plug' && t > 0.24 && t < 0.4) {
    const end = Math.min(t, 0.33);
    const outer: number[][] = [];
    const inner: number[][] = [];
    for (let k = 0; k <= 10; k++) {
      const s = 0.23 + ((end - 0.23) * k) / 10;
      const q = poseAt(s);
      const f = jointsOf(q).arm[1].fist as V3;
      const w = jointsOf(q).arm[1].wrist as V3;
      const d = norm3([f[0] - w[0], f[1] - w[1], f[2] - w[2]]);
      outer.push(at3(pr, [f[0] + d[0] * 7, f[1] + d[1] * 7, f[2] + d[2] * 7]));
      inner.push(at3(pr, [f[0] - d[0] * 6, f[1] - d[1] * 6, f[2] - d[2] * 6]));
    }
    smear(out, outer, 14, ['#5f5868', '#8a8290', '#c4bcc4', '#e8dfd1'], t > 0.33 ? Math.max(0, 1 - (t - 0.33) / 0.07) : 1, inner);
  }
  // (sparks bursting off the chisel's butt where the mallet strikes it; its flash)
  for (const [when, big] of STRIKES_ON_BUTT[move as FmMove] ?? []) {
    const k = (t - when) / 0.2;
    if (k < -0.01 || k >= 1) continue;
    const q = poseAt(when);
    const bt = at3(pr, then(when, chiselButt(q)));
    burst(out, bt[0], bt[1], Math.max(0, k), 12 * big, 7731 + Math.round(when * 10));
    sparks(out, bt[0], bt[1], Math.max(0, k), Math.round(14 * big), 30 * big, 7741 + Math.round(when * 10));
    lights.push({ x: bt[0] - PAD, y: bt[1] - PAD, r: 60 * big, color: FLAME[3], a: 0.35 * (1 - Math.max(0, k)) });
  }
  // (the drive: speed lines streaming back off him as he is driven on along the wedge)
  for (const a of DRIVES[move as FmMove] ?? []) {
    if (t < a + 0.02 || t > a + 0.15) continue;
    const h0 = pr(pose.hip[0], 0, 0);
    const h1 = pr(pose.hip[0] + 30, 0, 0);
    const vx = h1[0] - h0[0];
    const vy = h1[1] - h0[1];
    speedLines(out, h0[0], h0[1] - 55, vx, vy, 14, 34, 7751 + i, '#e8e2d6');
    speedLines(out, h0[0], h0[1] - 55, vx, vy, 6, 24, 7761 + i, FLAME[3]);
  }
  // (the chisel wrenched out of the floor: a puff of grit)
  if (move === 'point' || move === 'point2') {
    for (const w of move === 'point' ? [0.86] : [0.78, 1.52]) {
      const k = (t - w) / 0.3;
      if (k < 0 || k >= 1) continue;
      const tip = at3(pr, then(w, chiselPoint(poseAt(w))));
      for (let n = 0; n < 4; n++) puff(out, tip[0] + (hash(n, 1, 7771) - 0.5) * 16 * (0.5 + k), tip[1] - 6 * k - n * 2, 4 + 5 * k, DUSTY, k, 7772 + n);
      flingChips(out, pr, then(w, chiselPoint(poseAt(w))), [1, 0], t - w, 6, 7775, GRIT, 70, 40);
    }
  }
  // (the prise's tap: chips off the slab's edge)
  if (move === 'prise' && t > 0.15 && t < 0.5) flingChips(out, pr, then(0.15, chiselPoint(poseAt(0.15))), [-1, 0], t - 0.15, 10, 7781, GRIT, 100, 50);
  // (at work: chips off the giant's toe at each tap)
  if (move === 'work') for (const w of [1.72]) if (t >= w && t < w + 0.5) flingChips(out, pr, chiselPoint(poseAt(w)), [-1, 0.3], t - w, 7, 7785 + w * 10, CHALKY, 80, 50);
  // (roughing out: each sweep's curtain of chips off the floor where the head skimmed it; the third's burst where it buries itself)
  if (move === 'rough') {
    SWEEPS.forEach(([a, b], n) => {
      const since = t - b;
      if (since < -0.02 || since > 0.45) return;
      for (let k = 0; k <= 6; k++) {
        const s = a + ((b - a) * k) / 6;
        const h = then(s, malletHead(poseAt(s)));
        flingChips(out, pr, [h[0], h[1], 2], [h[0], h[1]], since + k * 0.005, n === 2 ? 5 : 3, 7790 + n * 31 + k, k % 2 ? CHALKY : GRIT, n === 2 ? 150 : 115, 60);
      }
      if (n === 2) {
        const h = then(b, malletHead(poseAt(b)));
        const c = at3(pr, [h[0], h[1], 4]);
        burst(out, c[0], c[1], since / 0.25, 16, 7799);
        for (let q = 0; q < 5; q++) puff(out, c[0] + (hash(q, 1, 7801) - 0.5) * 50 * (0.4 + since * 2), c[1] - since * 30 - q * 3, 6 + since * 26, DUSTY, Math.max(0, (since - 0.1) / 0.35), 7802 + q);
        lights.push({ x: c[0] - PAD, y: c[1] - PAD, r: 70, color: FLAME[3], a: Math.max(0, 0.4 * (1 - since / 0.3)) });
      }
    });
    // (the head heaved out of the floor: grit)
    if (t > 2.38 && t < 2.8) {
      const h = then(2.38, malletHead(poseAt(2.38)));
      flingChips(out, pr, [h[0], h[1], 4], [0, 1], t - 2.38, 10, 7811, GRIT, 110, 40);
    }
  }
  // (the last count: the stones scattering; crushed in his fist, dust; the ring's veins through the stone)
  if (move === 'count') {
    if (t >= 0.2) for (const s of TALLY_SCATTER) {
      const k = Math.min(1, (t - 0.2) / s.long);
      const bounce = Math.abs(Math.sin(k * Math.PI * 2.2)) * (1 - k) * 30;
      const u = k < 0.45 ? 92 - 92 * (k / 0.45) ** 2 + 40 * Math.sin((k / 0.45) * Math.PI) : bounce * 0.4;
      const p = pr(s.from[0] + (s.to[0] - s.from[0]) * Math.min(1, k * 1.2), s.from[1] + (s.to[1] - s.from[1]) * Math.min(1, k * 1.2), Math.max(0, u));
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) put(out, p[0] + x - 1, p[1] + y - 2, TALLY[y === 0 ? 4 : x === 2 ? 1 : 2]);
    }
    if (t > 0.38 && t < 0.78) {
      const fist = at3(pr, [pose.handL[0] + pose.hip[0], pose.handL[1] + pose.hip[1], pose.handL[2] + pose.hip[2]]);
      const k = (t - 0.38) / 0.4;
      for (let n = 0; n < 4; n++) soft(out, fist[0] + (hash(n, 1, 7821) - 0.5) * 18 * (0.4 + k), fist[1] + 4 + k * 14 + n, 3 + 5 * k, CHALKY, k, 7822 + n);
    }
    const tip = then(0.95, chiselPoint(poseAt(0.95)));
    veins(out, pr, tip, (t - 0.95) / 0.4, 150, 10, 7831);
  }
  // (struck: grit off him; struck hard, a chip off his shoulder)
  if (move === 'reel' && t < 0.3) flingChips(out, pr, [6, 0, 80], [-1, 0], t, 7, 7841, GRIT, 60, 50);
  if (move === 'reelHard' && t < 0.4) {
    flingChips(out, pr, [2, -20, 92], [-0.6, -1], t, 9, 7851, GRIT, 90, 70);
    if (t < 0.35) {
      const p = pr(2 - 40 * t, -20 - 70 * t, 92 + 120 * t - 400 * t * t);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) if (x + y > 0 && x + y < 7) put(out, p[0] + x, p[1] + y, y === 0 ? '#506079' : '#36405a');
    }
  }
  // (his death: the split's glow along the drill line; dust as he falls apart; a puff of chalk as his eyes go out)
  if (move === 'die') {
    if (t > 1.2 && t < 1.6) {
      const k = (t - 1.2) / 0.4;
      const mid = pr(pose.hip[0] + 8, 0, 40);
      lights.push({ x: mid[0] - PAD, y: mid[1] - PAD - 20, r: 80, color: FLAME[3], a: 0.3 * (1 - k) });
      embers(out, mid[0], mid[1] + 30, 30, 90, t, 16, 7861);
    }
    if (t > 1.6 && t < 2.5) {
      const k = (t - 1.6) / 0.9;
      for (let n = 0; n < 8; n++) {
        const a = (n / 8) * Math.PI * 2;
        const p = pr(Math.cos(a) * 40 * (0.5 + k), Math.sin(a) * 52 * (0.5 + k), 6 + k * 10);
        puff(out, p[0], p[1], 6 + 10 * k, DUSTY, Math.max(0, k * 1.1 - 0.1), 7871 + n);
      }
    }
    if (t > 2.15) {
      const k = (t - 2.15) / 0.45;
      for (let n = 0; n < 7; n++) {
        const p = pr((hash(n, 1, 7881) - 0.5) * 50, (hash(n, 2, 7881) - 0.5) * 70, 18 + 30 * k + n * 4);
        soft(out, p[0], p[1], 6 + 14 * k, CHALKY, Math.max(0, k * 1.2 - 0.25), 7882 + n);
      }
    }
  }
  // HIS SECOND PHASE'S FIRE: embers rising off the skull on his chest and the heat in his joints
  if (second && move !== 'die') {
    // (plenty of them, and big enough to be seen on a phone: off the skull on his chest, and off both his shoulders; the biggest of them
    // two pixels, a spark of gold at the heart of each, pink as it cools)
    const tt = t + (L.name.length % 3);
    const ch = at3(pr, [pose.hip[0] + 10, pose.hip[1], 80 + pose.hip[2]]);
    embers(out, ch[0], ch[1], 30, 70, tt, 18, 7891);
    for (const s of [1, -1]) {
      const sh = at3(pr, [pose.hip[0], pose.hip[1] + s * 20, 92 + pose.hip[2]]);
      embers(out, sh[0], sh[1], 14, 46, tt * 1.1 + s, 6, 7893 + s);
    }
    for (let i = 0; i < 7; i++) {
      const ph = (tt * (0.5 + hash(i, 1, 7895) * 0.5) + hash(i, 2, 7895)) % 1;
      const ex = Math.round(ch[0] + (hash(i, 3, 7895) - 0.5) * 34 + Math.sin(tt * 3 + i) * 4);
      const ey = Math.round(ch[1] - ph * 80);
      const c = ph < 0.35 ? FLAME[4] : ph < 0.7 ? FLAME[3] : FLAME[2];
      put(out, ex, ey, c);
      put(out, ex + 1, ey, c);
      put(out, ex, ey + 1, FLAME[2]);
      put(out, ex + 1, ey + 1, ph < 0.5 ? FLAME[3] : FLAME[1]);
    }
    lights.push({ x: ch[0] - PAD, y: ch[1] - PAD - 10, r: 34, color: '#ff8a50', a: 0.22 });
  }
  // (the chisel's point glinting: a little light of the enemy's fire)
  if (move !== 'die' || t < 1.2) {
    const tip = at3(pr, chiselPoint(pose));
    lights.push({ x: tip[0] - PAD, y: tip[1] - PAD, r: 16, color: '#ff3a78', a: 0.3 });
  }
  return { px: out, lights, ax, ay };
}

/** THE TALLY STONES SCATTERING at the last count: from his collar to where each comes to lie (his own lengths, where he kneels), how long each takes. */
export const TALLY_SCATTER: readonly { from: V3; to: [number, number]; long: number }[] = [0, 1, 2, 3, 4, 5].map((n) => {
  const a = -100 + n * 40 + (hash(n, 1, 7901) - 0.5) * 20;
  const r = 40 + hash(n, 2, 7901) * 55;
  return { from: [10, -12 + n * 5, 92] as V3, to: [Math.cos(a * D) * r + 10, Math.sin(a * D) * r] as [number, number], long: 0.45 + hash(n, 3, 7901) * 0.3 };
});

/** His aura, by list. */
export function fmAura(L: FmList): Light | null {
  if (L.kind === 'piece') return null;
  if (L.name === 'die') return null;
  return L.second || L.name === 'point2' || L.name === 'rough' ? AURA2 : AURA;
}

// =================================================================================================
// THE FLOOR'S PIECES

/** The dust rolling out from under the slab as it lands, both sides, low (`k` 0..1). */
function slabDust(px: Px, pr: (f: number, l: number, u: number) => [number, number], k: number): void {
  for (let n = 0; n < 12; n++) {
    const f = 10 + ((n % 6) / 5) * (SLAB.long - 20);
    const s = n < 6 ? 1 : -1;
    const l = s * (SLAB.wide / 2 + 6 + k * 40 * (0.7 + hash(n, 1, 7911) * 0.6));
    const p = pr(f, l, 4 + k * 6);
    puff(px, p[0], p[1], 7 + k * 14, DUSTY, Math.max(0, k * 1.15 - 0.15), 7912 + n);
  }
}

/** A piece's frame `i` (list `L`), seen from in front (`turn` 0) or from behind (90): its floor point at (ax, ay). */
export function fmPiece(L: FmList, i: number, turn: number): { px: Px; lights: Light[]; ax: number; ay: number } {
  const C = PIECE_CANVAS;
  const yaw = 45 + turn;
  const out = new Px(C.w, C.h);
  const pr = prOf(turn, C.ax, C.ay);
  const lights: Light[] = [];
  const pc = (d: { px: Px }): void => lay(out, d.px, 0, 0);
  switch (L.name) {
    case 'slabRise': {
      // (its near end lifting to 35 degrees, shuddering, grit pouring off its sides)
      const k = i / 9;
      const deg = 35 * k;
      pc(sculptSlab('front', deg, i > 2 ? (i % 2 ? 1.2 : -1.2) : 0, 0, yaw));
      for (let n = 0; n < Math.round(4 + k * 10); n++) {
        const f = -SLAB.long * hash(n, 1, 7921 + i);
        const s = hash(n, 2, 7921) < 0.5 ? 1 : -1;
        const hgt = -f * Math.sin(deg * D) * (0.4 + 0.6 * hash(n, 3, 7921 + i));
        const p = pr(f * Math.cos(deg * D), s * (SLAB.wide / 2 + 1), hgt);
        for (let y = 0; y < 2; y++) put(out, p[0], p[1] + y * 2 + (i % 3), GRIT[1 + (n % 3)]);
      }
      break;
    }
    case 'slabFlip': {
      // (whipped right over its far edge: a smear of its arc)
      const deg = i === 0 ? 95 : 150;
      const near = (d: number): [number, number] => pr(-SLAB.long * Math.cos(d * D), 0, SLAB.long * Math.sin(d * D));
      const outer: number[][] = [];
      const inner: number[][] = [];
      for (let k = 0; k <= 10; k++) {
        const d = 35 + ((deg - 35) * k) / 10;
        const a = near(d);
        outer.push(a);
        const b = pr(-SLAB.long * 0.55 * Math.cos(d * D), 0, SLAB.long * 0.55 * Math.sin(d * D));
        inner.push(b);
      }
      smear(out, outer, 24, ['#5f5868', '#8a8290', '#c4bcc4', '#e8dfd1'], 1, inner);
      pc(sculptSlab('front', deg, 0, 0, yaw));
      break;
    }
    case 'slabLand': {
      // (the crash: face-down, the dust rolling out low from under it)
      pc(sculptSlab('front', 180, i === 0 ? 2 : 0, 0, yaw));
      slabDust(out, pr, (i + 1) / 5);
      if (i < 2) burst(out, pr(SLAB.long / 2, 0, 4)[0], pr(SLAB.long / 2, 0, 4)[1], 0.2 + i * 0.3, 30, 7931);
      break;
    }
    case 'slabLie':
      pc(sculptSlab('front', 180, 0, 0, yaw));
      break;
    case 'slabCrack': {
      const k = (i + 1) / 8;
      pc(sculptSlab('front', 180, 0, k, yaw));
      for (let n = 0; n < 6; n++) {
        const p = pr(((n + 0.5) / 6) * SLAB.long, (hash(n, 1, 7941) - 0.5) * SLAB.wide * 0.6, 10 + k * 16);
        puff(out, p[0], p[1], 6 + k * 12, DUSTY, Math.max(0, k * 1.2 - 0.2), 7942 + n);
      }
      break;
    }
    case 'blockHeave': {
      // (the sides split, chips sprayed straight up along them; the block jumps a tile up and crashes back, grit shocked off its edges)
      const t = i / FM_FPS;
      const up = t < 0.15 ? 39 * Math.sin((t / 0.15) * Math.PI * 0.5) + 12 : t < 0.25 ? 51 - 31.4 * ((t - 0.15) / 0.1) ** 2 : 19.6 + Math.max(0, Math.sin(((t - 0.25) / 0.12) * Math.PI)) * 3;
      const tilt = t < 0.25 ? Math.sin((t / 0.25) * Math.PI) * 6 : 0;
      pc(sculptBlock('front', up, tilt, yaw));
      const S2 = BLOCK.side / 2;
      for (let n = 0; n < 24; n++) {
        const side = n % 4;
        const along = (hash(n, 1, 7951) - 0.5) * 2 * S2;
        const f = side === 0 ? S2 : side === 1 ? -S2 : along;
        const l = side === 2 ? S2 : side === 3 ? -S2 : along;
        const vz = 120 + 90 * hash(n, 2, 7951);
        const u = vz * t - 320 * t * t;
        if (u <= 0) continue;
        const p = pr(f, l, u);
        put(out, p[0], p[1], CHALKY[2 + (n % 2)]);
        put(out, p[0] + 1, p[1], GRIT[2]);
      }
      if (t >= 0.24 && t < 0.4) {
        const k = (t - 0.24) / 0.16;
        for (let n = 0; n < 8; n++) {
          const a = (n / 8) * Math.PI * 2;
          const p = pr(Math.cos(a) * (S2 + 10 + k * 30), Math.sin(a) * (S2 + 10 + k * 30), 6);
          puff(out, p[0], p[1], 6 + k * 10, DUSTY, k, 7961 + n);
        }
      }
      if (t < 0.12) lights.push({ x: C.ax, y: C.ay, r: 120, color: FLAME[3], a: 0.3 * (1 - t / 0.12) });
      break;
    }
    case 'blockSit':
      pc(sculptBlock('front', 19.6, 0, yaw));
      break;
    case 'blockSink': {
      const k = (i + 1) / 6;
      pc(sculptBlock('front', 19.6 * (1 - k) - 2 * k, 0, yaw));
      for (let n = 0; n < 6; n++) {
        const a = (n / 6) * Math.PI * 2;
        const p = pr(Math.cos(a) * BLOCK.side * 0.45, Math.sin(a) * BLOCK.side * 0.45, 8);
        puff(out, p[0], p[1], 6 + k * 10, DUSTY, k, 7971 + n);
      }
      break;
    }
    case 'wedgeFly':
      break;
    case 'wedge': {
      // (stuck in the floor, its head glowing, pulsing)
      const g = 0.55 + 0.45 * Math.sin((i / 6) * Math.PI * 2);
      const w = sculptWedge('front', 0, g, true, yaw);
      lay(out, w.px, C.ax - WEDGE_CANVAS.ax, C.ay - WEDGE_CANVAS.ay);
      lights.push({ x: C.ax, y: C.ay - 10, r: 14, color: '#ff3a78', a: 0.2 + 0.2 * g });
      break;
    }
  }
  if (L.name === 'wedgeFly') {
    // (the wedge's own canvas is small: laid on the piece's at its floor point)
    const w = sculptWedge('front', i * 90, 0.5, false, yaw);
    const o = new Px(C.w, C.h);
    lay(o, w.px, C.ax - WEDGE_CANVAS.ax, C.ay - WEDGE_CANVAS.ay);
    return { px: o, lights, ax: C.ax, ay: C.ay };
  }
  return { px: out, lights, ax: C.ax, ay: C.ay };
}
