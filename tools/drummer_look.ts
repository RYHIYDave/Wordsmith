// THE DRUMMER'S PICTURES (docs/audit/2026-12-23/snow-drummer/), painted and laid together outside the game, as the snow's first pictures were:
//   node --import tsx tools/drummer_look.ts pose:<name>:<yaw> <dir>   the beast alone, on a plain ground
//   node --import tsx tools/drummer_look.ts scene:<name> <dir>        a1 a2 a3 b c d e f, each 1266 x 585
// The camera stands a step further back than on the floor: everything at SCALE of the game's own size, dot for dot.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { clash, farOff, finish, floorOf, heldOf, part, png, toward, trail } from './snow_look';
import type { Held, Who } from './snow_look';
import { MOVES, posed } from '../src/art/drummer_moves';
import { POSE, beast, slabs, wreck } from '../src/art/drummer_beast';
import type { Beast, BeastPose } from '../src/art/drummer_beast';
import { BROW, SNOW, Scene, castOf, lay, motes, oval, paintPlain, plates, steam, vn } from '../src/art/snow_battle';
import type { Mark, Placed, RGB } from '../src/art/snow_battle';
import { MAN_CANVAS, POSES, man } from '../src/art/snow_army';
import type { ManLook, Shot } from '../src/art/snow_army';
import { hash } from '../src/art/snow_kit';
import type { V3 } from '../src/art/skeleton';

const SCALE = 0.8, BK = 2.05 * SCALE;
const BC = { ax: 500, ay: 560 };
const [, , what, out] = process.argv;
if (what?.startsWith('pose:')) {
  const [, n, yaw] = what.split(':');
  const t = Date.now(), b = beast(Number(yaw), BK, POSE[n as keyof typeof POSE]), px = b.d.px;
  for (let i = 0; i < px.w * px.h; i++) if (!px.d[i * 4 + 3]) px.d.set([206, 150, 160, 255], i * 4);
  writeFileSync(`${out}/pose_${n}_${yaw}.png`, png(px.w, px.h, px.d));
  console.log(n, yaw, 'chain off by', b.off.toFixed(1), 'club at', b.club.map((v) => v.toFixed(0)).join(' '), Date.now() - t, 'ms');
}

// a move's painted pictures in rows, half size: node --import tsx tools/drummer_look.ts strip:<move>:<yaw>[:look] <dir>
if (what?.startsWith('strip:')) {
  const [, n, yaw, look] = what.split(':'), m = MOVES[n], C = 5, W = 470, H = 330, rows = Math.ceil(m.picks.length / C), d = new Uint8ClampedArray(W * C * H * rows * 4);
  for (let i = 0; i < d.length; i += 4) d.set([206, 150, 160, 255], i);
  m.picks.forEach((f, i) => {
    const b = beast(Number(yaw), BK * 0.55, posed(n, f, (Number(look) || m.looks[0]) as 1 | 2 | 3)).d.px, X = (i % C) * W, Y = Math.floor(i / C) * H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = ((y + BC.ay - 252) * b.w + x + BC.ax - 300) * 4; if (b.d[o + 3]) d.set(b.d.subarray(o, o + 4), ((Y + y) * W * C + X + x) * 4); }
    if (f === m.hit) for (let x = 0; x < W; x++) for (let y = 0; y < 3; y++) d.set([200, 20, 40, 255], ((Y + y) * W * C + X + x) * 4);
    for (let x = 0; x < W; x++) d.set([150, 100, 120, 255], ((Y + H - 1) * W * C + X + x) * 4);
  });
  writeFileSync(`${out}/strip_${n}_${yaw}.png`, png(W * C, H * rows, d));
  console.log(n, m.picks.length, 'pictures');
}

// ------------------------------------------------------------------------------------------------ THE HERO, a step further off
const shrunk = new Map<string, { w: number; h: number; d: Uint8Array }>();
function hero(name: string): { w: number; h: number; d: Uint8Array } {
  const had = shrunk.get(name);
  if (had) return had;
  const p = part(name === 'leap' || name === 'dive' ? '../../snow-drummer/parts/hero_' + name : 'hero_' + name);
  const w = Math.floor(p.w * SCALE), h = Math.floor(p.h * SCALE), d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // (each new dot the mean of what it covers, by how much of each)
    const x0 = x / SCALE, x1 = (x + 1) / SCALE, y0 = y / SCALE, y1 = (y + 1) / SCALE, s = [0, 0, 0, 0];
    for (let j = Math.floor(y0); j < Math.min(p.h, y1); j++) for (let i = Math.floor(x0); i < Math.min(p.w, x1); i++) {
      const a = (Math.min(i + 1, x1) - Math.max(i, x0)) * (Math.min(j + 1, y1) - Math.max(j, y0)), o = (j * p.w + i) * 4, k = a * p.d[o + 3];
      s[0] += p.d[o] * k; s[1] += p.d[o + 1] * k; s[2] += p.d[o + 2] * k; s[3] += k;
    }
    const o = (y * w + x) * 4;
    if (s[3] > 0) { d[o] = s[0] / s[3]; d[o + 1] = s[1] / s[3]; d[o + 2] = s[2] / s[3]; d[o + 3] = Math.min(255, s[3] * SCALE * SCALE); }
  }
  const r = { w, h, d };
  shrunk.set(name, r);
  return r;
}
const AX = Math.round(105 * SCALE), AY = Math.round(95 * SCALE), FOOT = Math.round(31 * SCALE);
interface HeroAt { x: number; y: number; pose: string; lift?: number }
function heroShade(S: Scene, H: HeroAt): void {
  const p = hero(H.pose), up = H.lift ?? 0;
  for (let v = 0; v < p.h; v++) for (let u = 0; u < p.w; u++) {
    const o = (v * p.w + u) * 4, h = AY + FOOT - v;
    if (p.d[o + 3] < 200 || h < 0 || (p.d[o] < 120 && p.d[o + 1] > 180)) continue;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.shade(H.x + u - AX + (h + up) * 1.42 + i, H.y + (h + up) * 0.36 + j);
  }
}
function setHero(S: Scene, H: HeroAt): void {
  const p = hero(H.pose), up = H.lift ?? 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const o = (y * p.w + x) * 4, a = p.d[o + 3] / 255;
    if (a < 0.02) continue;
    const Y = H.y - FOOT - AY + y - up;
    S.at(H.x - AX + x, Y, 1.5 * H.y + 0.5 * Math.max(0, H.y - Y) + 6, [p.d[o], p.d[o + 1], p.d[o + 2]], a);
  }
}

// ------------------------------------------------------------------------------------------------ THE FIELD BROKEN
/** Where the ice is cracked: round a place, in plates to `r` across the picture, and in long cracks to `far`. */
interface Crack { x: number; y: number; r: number; far: number; seed: number; wide?: number }
class Broken {
  readonly gap = new Uint8Array(1266 * 585);
  readonly plate = new Float32Array(1266 * 585);
  constructor(readonly all: readonly Crack[]) {
    for (const c of all) {
      const R = Math.max(c.r, c.far), rays = Array.from({ length: 9 }, (_, i) => ((i + hash(i, 1, c.seed) * 0.8) / 9) * 6.283), W = c.wide ?? 1;
      for (let y = Math.max(200, Math.floor(c.y - R / 2)); y < Math.min(585, c.y + R / 2); y++) for (let x = Math.max(0, Math.floor(c.x - R)); x < Math.min(1266, c.x + R); x++) {
        const u = x - c.x, v = (y - c.y) * 2, q = Math.hypot(u, v) + (vn(x / 24, y / 12, c.seed) - 0.5) * 30, o = y * 1266 + x;
        const s = Math.max(0, 1 - q / c.r);
        if (s > 0) {
          const cell = 30, px = (x + (vn(x / 13, y / 7, 5) - 0.5) * 13) / cell, py = (y * 2 + (vn(x / 13, y / 7, 6) - 0.5) * 13) / cell;
          let a = 9, b = 9, id = 0, lx = 0, ly = 0;
          for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const I = Math.floor(px) + i, J = Math.floor(py) + j, X = I + hash(I, J, 7), Y = J + hash(I, J, 8), d = Math.hypot(px - X, py - Y); if (d < a) { b = a; a = d; id = hash(I, J, 9); lx = px - X; ly = py - Y; } else if (d < b) b = d; }
          if ((b - a) * cell < (1.2 + s * 7.5) * W * (0.25 + 1.5 * vn(x / 38, y / 19, c.seed + 3))) this.gap[o] = 1;
          // (each plate leans its own way: one end of it lit, the other dull)
          this.plate[o] = (lx * Math.cos(id * 6.28) + ly * Math.sin(id * 6.28)) * 4.5 * Math.min(1, s * 3) + (id - 0.5) * 1.6 * Math.min(1, s * 3);
        }
        if (q < c.far) {
          const an = Math.atan2(v, u);
          rays.forEach((r0, i) => { const end = c.far * (0.55 + 0.45 * hash(i, 2, c.seed)); if (q > end) return; const r = r0 + (vn(q / 40, i * 3.1, c.seed) - 0.5) * 0.6 + (vn(q / 13, i * 5.3, c.seed) - 0.5) * 7 / (q + 12); let d = Math.abs(an - r); d = Math.min(d, Math.abs(6.283 - d)); if (d * q < 5.4 * W * (1 - q / end) + 0.7) this.gap[o] = 1; });
        }
      }
    }
  }
  at(x: number, y: number, shut: boolean): RGB | null {
    const o = y * 1266 + x, g = this.gap;
    if (g[o]) {
      // (its far wall, green-less violet ice, then the dark)
      const wall = !g[o - 1266] ? 1 : !g[o - 2532] ? 2 : !g[o - 3798] || !g[o - 5064] ? 3 : 0;
      const deep = g[o + 1266 * 2] && g[o + 1266 * 3];
      return !deep ? (wall ? [62, 60, 136] : [34, 32, 80]) : wall === 1 ? (shut ? [122, 112, 196] : [206, 190, 244]) : wall === 2 ? [128, 116, 204] : wall === 3 ? [78, 74, 156] : [28, 26, 66];
    }
    if (g[o + 1266]) return SNOW[shut ? 4 : 10];
    const p = this.plate[o];
    return p === 0 ? null : SNOW[shut ? Math.max(0, Math.min(4, Math.round(2.4 + p * 0.8))) : Math.max(5, Math.min(10, Math.round(7.4 + p)))];
  }
}

// ------------------------------------------------------------------------------------------------ SNOW THROWN UP
/** A torn sheet of it: from a line on the ground, `high` at its most, leaning `lean` for each one of height; never a smooth edge. */
function sheet(S: Scene, x0: number, y0: number, x1: number, y1: number, high: (t: number) => number, lean: number, seed: number): void {
  const L = Math.hypot(x1 - x0, y1 - y0);
  for (let i = 0; i < L; i += 0.6) {
    const t = i / L, H = high(t) * (0.5 + 0.8 * vn(i / 9 + seed * 1.3, 3, 13)), X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t;
    for (let h = 0; h < H; h++) {
      const q = h / H, x = X + lean * h * (0.6 + q * 0.7), n = vn(x / 5 + seed * 1.7, (Y - h) / 4 + seed * 2.3, 11) * 0.62 + vn(x / 2 + seed * 3.1, (Y - h) / 1.8 + seed, 12) * 0.38;
      if (n < 0.2 + q * 0.42) continue;
      // (lit along its torn crest, blue in its own shade below: snow on snow is seen by its shade)
      const e = q + (n - 0.5) * 0.9;
      S.at(x, Y - h, 1.5 * Y + 0.5 * h, SNOW[e > 0.72 ? 10 : e > 0.56 ? 8 : e > 0.42 ? 5 : e > 0.25 ? 4 : e > 0.05 ? 3 : 2]);
    }
  }
}
/** A WAVE OF IT, pushed before something: a heap with a height at every place, lit by the evening from the left, its crest torn into the air. */
function wave(S: Scene, a: readonly [number, number], b: readonly [number, number], push: readonly [number, number], high: number, seed: number): void {
  const L = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 2), M = Math.hypot(push[0], push[1] * 2);
  const h = (t: number, u: number): number => {
    if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return 0;
    const n = vn((t * L) / 13 + seed, (u * M) / 13, 14) * 0.65 + vn((t * L) / 5 + seed, (u * M) / 5, 15) * 0.35;
    // (steep before, long behind; ragged at both ends)
    const g = u < 0.6 ? Math.sin((u / 0.6) * 1.571) : Math.cos(((u - 0.6) / 0.4) * 1.571);
    return Math.max(0, high * (g * Math.sin(t * 3.1416) ** 0.7 * (0.35 + 1.15 * n) - 0.12));
  };
  for (let u = 0; u <= 1; u += 0.55 / M) for (let t = 0; t <= 1; t += 0.5 / L) {
    const H = h(t, u);
    if (H < 1) continue;
    const X = a[0] + (b[0] - a[0]) * t + push[0] * u, Y = a[1] + (b[1] - a[1]) * t + push[1] * u;
    const du = (h(t, u + 2 / M) - h(t, u - 2 / M)) / 4, dt = (h(t + 2 / L, u) - h(t - 2 / L, u)) / 4;
    // (how it rises toward the left of the picture, away from the sun, and how it falls toward the eye)
    const left = -(du * push[0]) / M - (dt * (b[0] - a[0])) / L, down = -(du * push[1] * 2) / M - (dt * (b[1] - a[1]) * 2) / L;
    const k = 4.6 - left * 1.5 - down * 2.4 + (H / high) * 3.2;
    for (let v = 0; v < 4; v++) S.at(X, Y - H + v, 1.5 * Y + 0.5 * (H - v), SNOW[Math.max(2, Math.min(10, Math.round(k)))]);
  }
  for (let i = 0; i < L * high * 0.16; i++) {
    const t = hash(i, 1, seed), u = 0.35 + hash(i, 2, seed) * 0.5, H = h(t, u);
    if (H < high * 0.3) continue;
    const X = a[0] + (b[0] - a[0]) * t + push[0] * (u + hash(i, 5, seed) * 0.5), Y = a[1] + (b[1] - a[1]) * t + push[1] * u, up = H + hash(i, 3, seed) ** 2 * high * 0.7, w = hash(i, 4, seed) < 0.1 ? 3 : hash(i, 4, seed) < 0.4 ? 2 : 1;
    for (let p = 0; p < w; p++) for (let q = 0; q < w; q++) S.at(X + p, Y - up + q, 1.5 * Y + 0.5 * up + 3, q > w / 2 ? [150, 142, 206] : [255, 242, 226]);
  }
}
/** Lumps and dust flung from a place: `a` its way over the picture, `wide` its spread, `far` how far, `up` how high. */
function fling(S: Scene, x: number, y: number, n: number, a: number, wide: number, far: number, up: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const t = a + (hash(i, 1, seed) + hash(i, 5, seed) - 1) * wide, q = far * hash(i, 2, seed) ** 0.8, h = up * Math.sin(Math.min(1, q / far + 0.12) * 3.0) * (0.25 + hash(i, 3, seed)), X = x + Math.cos(t) * q, Y = y + Math.sin(t) * q * 0.5;
    const w = hash(i, 4, seed) < 0.05 ? 5 : hash(i, 4, seed) < 0.16 ? 3 : hash(i, 4, seed) < 0.4 ? 2 : 1;
    for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) if (w < 3 || ((u + v) % (2 * w - 2) !== 0 || (u !== 0 && v !== 0))) S.at(X + u, Y - h + v, 1.5 * Y + 0.5 * h + 2, v > w / 2 ? [150, 142, 206] : i % 3 ? [255, 242, 226] : [244, 200, 184]);
  }
}

// ------------------------------------------------------------------------------------------------ A PICTURE
type State = 'ice' | 'awake' | 'again' | 'fly' | 'down';
interface One { x: number; y: number; who: Who; state: State; more?: Partial<ManLook>; yaw?: number }
interface Ring { R: number; w: number; H: number }
interface Pic {
  b: { x: number; y: number; yaw: number; pose: BeastPose; sink?: number };
  hero: HeroAt;
  /** Men put by hand (moved a little if they would touch), and how many frozen ones besides, in their old ranks. */
  men: (at: (q: V3) => [number, number]) => One[];
  frozen: number;
  /** (no frozen man where this says so) */
  bare?: (x: number, y: number) => boolean;
  rings?: readonly Ring[];
  cracks?: (at: (q: V3) => [number, number]) => Crack[];
  rise?: (x: number, y: number, at: (q: V3) => [number, number]) => number;
  own?: (x: number, y: number, shut: boolean, at: (q: V3) => [number, number]) => RGB | null;
  /** What lies or stands on the field besides. */
  things?: (at: (q: V3) => [number, number]) => Placed[];
  after?: (S: Scene, at: (q: V3) => [number, number], b: Beast, men: { p: Placed; o: One }[]) => void;
}
const COATS3 = ['red', 'gold', 'wine'] as const;
/** ONE GREAT STRIDE AND ONE BLOW: as low and as long as a man goes, the fore foot off the snow, all of him behind the spear. */
const STRIDE: readonly Partial<ManLook>[] = [
  { hip: [6, 0, -8], hips: [18, 0, 18], chest: [28, 0, 34], head: [-30, 0, -46], handR: [14, -9, 38], arm: [1, 0.05, 0.1], both: 0, handL: [-16, 13, 44], footR: [-27, -5, 8], footL: [27, 4, 10], toeR: 62, toeL: -24, shaft: [30, 60] },
  { hip: [5, 0, -7], hips: [16, 0, -10], chest: [26, 0, 10], head: [-28, 0, -8], handR: [2, -11, 50], arm: [1, 0.1, -0.12], both: 17, footR: [27, -4, 11], footL: [-26, 5, 9], toeL: 62, toeR: -22, shaft: [26, 64] },
  { hip: [5, 0, -10], hips: [24, 0, 6], chest: [36, 0, 14], head: [-42, 0, -18], handR: [4, -11, 26], arm: [1, 0.08, 0.16], both: 17, footR: [-28, -5, 9], footL: [24, 5, 7], toeR: 64, toeL: -16, shaft: [28, 66] },
];
const FLUNG: readonly Partial<ManLook>[] = [
  { hip: [0, 0, 0], hips: [-14, 0, 10], chest: [-24, 10, 14], head: [-26, 10, 0], handR: [-12, -20, 50], arm: [0.3, -0.5, 0.8], both: 0, handL: [-4, 24, 52], footR: [-17, -9, 13], footL: [15, 10, 11], toeR: 40, toeL: -10, shaft: [16, 26] },
  { hip: [0, 0, 0], hips: [22, 0, -14], chest: [40, -8, -16], head: [16, -12, 0], handR: [24, -16, 30], arm: [0.9, -0.3, 0.2], both: 0, handL: [22, 18, 22], footR: [8, -10, 8], footL: [-16, 8, 17], toeL: 50, shaft: [14, 24] },
  { hip: [0, 0, 0], hips: [-6, 12, -30], chest: [-10, 16, -40], head: [-10, 18, 0], handR: [16, -18, 48], arm: [0.5, -0.6, -0.5], both: 0, handL: [-18, 14, 40], footR: [16, -8, 14], footL: [-10, 12, 6], toeR: -20, shaft: [18, 20] },
];
function picture(name: string, P: Pic, out: string): void {
  const t0 = Date.now(), S = new Scene(1266, 585);
  // (the same evening behind each: painted once, kept beside the pictures)
  const kept = `${out}/far.bin`;
  if (existsSync(kept)) S.rgb.set(readFileSync(kept)); else { farOff(S); writeFileSync(kept, S.rgb); }
  const B = beast(P.b.yaw, BK, P.b.pose), bp: Placed = { d: B.d, ...BC, x: P.b.x, y: P.b.y, sink: P.b.sink };
  /** Where a point of the beast's own lengths is on the picture. */
  const at = (q: V3): [number, number] => { const w = B.g.W(q); return [P.b.x + 0.8165 * (w[0] + w[1]), P.b.y + 0.40825 * (w[0] - w[1]) - w[2]]; };
  const foot = (q: V3): [number, number] => at([q[0], q[1], 0]);
  const px = B.d.px, hides = (x: number, y: number): number => { let n = 0; for (let v = -56; v < 2; v += 3) for (let u = -13; u <= 13; u += 3) { const X = Math.round(x + u) - P.b.x + BC.ax, Y = Math.round(y + v) - P.b.y + BC.ay; if (X >= 0 && Y >= 0 && X < px.w && Y < px.h && px.d[(Y * px.w + X) * 4 + 3]) n++; } return n / 180; };
  const held: Held[] = [{ at: floorOf(P.hero.x, P.hero.y), a: null, b: null, wide: 26 }];
  for (const f of [-56, -36, -14, 8, 30, 52, 74]) { const [x, y] = foot([f, 0, 0]); held.push({ at: floorOf(x, y), a: null, b: null, wide: f > 60 ? 34 : 44 }); }
  const men: { p: Placed; o: One; s: Shot }[] = [], marks: Mark[] = [];
  let moved = 0, left = 0;
  const make = (o: One, X: number, Y: number, seed: number): Shot => {
    const free = o.state === 'awake' || o.state === 'fly', yaw = o.yaw ?? (o.state === 'ice' || o.state === 'down' ? 107 + (hash(seed, 1, 9) - 0.5) * 22 : toward(X, Y, P.hero.x, P.hero.y));
    const fly = o.state === 'fly' || o.state === 'down' ? FLUNG[seed % 3] : o.state === 'awake' || o.state === 'again' ? STRIDE[seed % 3] : {};
    return man(yaw, { ...POSES[o.who], ...fly, seed, coat: COATS3[Math.floor(hash(seed, 2, 9) * 3)], ice: o.state === 'ice' ? 1.3 : o.state === 'again' ? 1.12 : o.state === 'awake' ? 0.08 : 0.55, look: o.state === 'ice' ? 14 + hash(seed, 4, 9) * 34 : o.state === 'awake' ? yaw : undefined, eyes: free && o.state === 'awake' ? 'awake' : 'shut', shout: 1, ...o.more }, MAN_CANVAS, SCALE);
  };
  const seat = (o: One, seed: number, tries: number): boolean => {
    const loose = o.state === 'fly' || o.state === 'down';
    for (let t = 0; t < tries; t++) {
      const q = Math.sqrt(t) * 6, X = Math.round(o.x + Math.cos(t * 2.4) * q * 1.5), Y = Math.round(o.y + Math.sin(t * 2.4) * q);
      if (!loose && (Y < BROW(X) + 8 || hides(X, Y) > 0.12)) continue;
      const s = make(o, X, Y, seed), h = heldOf(s, X, Y, 8);
      if (!loose && (clash(h, held) || men.some(({ p }) => Math.abs(p.x - X) < 26 && Math.abs(p.y - Y) < 30))) { if (!t) moved++; continue; }
      if (o.state !== 'fly') held.push(h);
      men.push({ p: { d: s.d, ax: MAN_CANVAS.ax, ay: MAN_CANVAS.ay, x: X, y: Y, sink: o.state === 'ice' || o.state === 'down' ? 2.2 : undefined }, o, s });
      if (o.state === 'ice') trail(marks, X, Y, 4, seed);
      return true;
    }
    return false;
  };
  P.men(foot).forEach((o, i) => { if (!seat(o, 700 + i, 14)) left++; });
  // THE FROZEN ONES, in their old ranks: up to the right, toward the mountain
  const spots: [number, number][] = [];
  for (const y0 of [232, 268, 316, 372, 434, 500, 566]) for (let x = 10 + hash(y0, 1, 77) * 60; x < 1262; x += (74 + (y0 - 220) * 0.12) * (0.75 + hash(x, y0, 7) * 0.6)) {
    const y = y0 - (x - 633) * 0.1 + (hash(x, y0, 8) - 0.5) * 18;
    if (y > 582 || (y > 498 && x > 470 && x < 850) || (y > 470 && x > 1160) || (x > 1110 && y < 190) || Math.hypot(x - P.hero.x, (y - P.hero.y) * 1.8) < 92 || P.bare?.(x, y)) continue;
    spots.push([x, y]);
  }
  spots.sort((a, b) => hash(a[0], a[1], 78) - hash(b[0], b[1], 78));
  const RUN: readonly Who[] = ['level', 'drive', 'high', 'stoop', 'reach', 'gape', 'call', 'knee'];
  let n = 0;
  for (let i = 0; i < spots.length && n < P.frozen; i++) if (seat({ x: spots[i][0], y: spots[i][1], who: i === 5 ? 'bear' : RUN[(i * 3) % 8], state: 'ice' }, 800 + i, 4)) n++;

  const things = P.things?.(foot) ?? [];
  const O = foot(B.drum), rad = (x: number, y: number): number => Math.hypot(x - O[0], (y - O[1]) * 2) + (vn(x / 34, y / 17, 121) - 0.5) * 22 + (vn(x / 9, y / 4.5, 125) - 0.5) * 15;
  const rings = P.rings ?? [];
  const rise = (x: number, y: number): number => {
    let h = P.rise?.(x, y, foot) ?? 0;
    if (rings.length) { const r = rad(x, y); for (const { R, w, H } of rings) { const d = (r - R) / w; if (d > -2.4 && d < 1.1) h += H * (d > 0 ? Math.max(0, 1 - d / 1.1) ** 1.3 : Math.exp(-d * d * 1.3)) * (0.7 + 0.6 * vn(x / 12, y / 6, 122)); } }
    return h;
  };
  const broke = P.cracks ? new Broken(P.cracks(foot)) : null;
  for (const m of men) castOf(S, m.p);
  for (const p of things) castOf(S, p);
  castOf(S, bp);
  heroShade(S, P.hero);
  const bx = P.b.x, by = P.b.y;
  paintPlain(S, marks, [], (x, y) => 0.22 * Math.max(0, 1 - Math.hypot((x - (bx + P.hero.x) / 2) / 420, (y - by) / 190)) - 0.2 * Math.max(0, (y - 470) / 115), rise, (x, y, shut) => {
    if (rings.length) {
      // (a heaped crest of broken snow, and the trough it left behind it: never a drawn line)
      const r = rad(x, y);
      for (const { R, w } of rings) {
        const d = (r - R) / w, k = vn(x / 7, y / 3.5, 123) * 0.6 + vn(x / 2.6, y / 1.6, 124) * 0.4;
        if (d < -2.8 || d > 0.8) continue;
        if (d > -0.8) { if (k > 0.3) return SNOW[k > 0.62 ? (shut ? 5 : 10) : k > 0.44 ? (shut ? 4 : 9) : 4]; } else if (k > 0.3 + Math.max(0, -1.6 - d) * 0.3) return SNOW[shut ? 1 : k > 0.56 ? 2 : 3];
      }
    }
    return P.own?.(x, y, shut, foot) ?? broke?.at(x, y, shut) ?? null;
  });
  for (const { p, o } of men) if (o.state !== 'fly') oval(S, p.x, p.y, 12);
  P.b.pose.feet.forEach((f) => { if (f[2] < 4) { const [x, y] = foot([f[0], f[1], 0]); oval(S, x, y, 27); } });
  if (!P.hero.lift) oval(S, P.hero.x, P.hero.y, 14);
  for (const p of things) lay(S, p);
  for (const { p } of men) lay(S, p);
  lay(S, bp);
  setHero(S, P.hero);
  for (const { R, H } of rings) {
    // THE CREST LEAPS: a torn lip of snow all along it, and lumps over that
    for (let a = 0; a < 6.283; a += 0.09) { const c = (t: number): [number, number] => [O[0] + Math.cos(t) * (R - 3), O[1] + Math.sin(t) * (R - 3) * 0.5], [x0, y0] = c(a), [x1, y1] = c(a + 0.1); if (y0 > BROW(x0) + 6 && Math.hypot(x0 - P.hero.x, y0 - P.hero.y + 20) > 46) sheet(S, x0, y0, x1, y1, () => H * 0.62 * (0.4 + vn(a * 5, 2, 9)), Math.cos(a) * 0.5, 60 + Math.round(a * 11)); }
    for (let i = 0; i < R * H * 0.5; i++) {
      const a = hash(i, R, 131) * 6.283, r = R - 4 + (hash(i, R, 132) - 0.5) * 22, x = O[0] + Math.cos(a) * r, y = O[1] + Math.sin(a) * r * 0.5;
      if (y < BROW(x) + 6 || Math.hypot(x - P.hero.x, y - P.hero.y + 20) < 40) continue;
      const up = hash(i, R, 133) ** 2 * H * 2.2, w = hash(i, R, 134) < 0.06 ? 4 : hash(i, R, 134) < 0.3 ? 2 : 1;
      for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) if (w < 4 || (u + v > 0 && u + v < 6)) S.at(x + u, y - up + v, 1.5 * y + 0.5 * up, v > w / 2 ? [150, 142, 206] : i % 3 ? [255, 242, 226] : [244, 200, 184]);
    }
  }
  for (const { p, o } of men) if (o.state === 'awake') { plates(S, p.x, p.y - 32, 1.5 * p.y + 50, 10, 30, -1.2, 4.6, p.x, 0.85); steam(S, p.x, p.y - 44, 9, 28, 0.35, p.x, 1.5 * p.y + 50); }
  P.after?.(S, at, B, men);
  motes(S, 200, 3, (x, y) => Math.hypot(x - P.hero.x, y - P.hero.y + 24) > 50);
  finish(S, 'screen', `${out}/${name}.png`);
  const c = (s: State): number => men.filter((m) => m.o.state === s).length;
  console.log(`${name.toUpperCase()}: ${men.length} men (frozen ${c('ice')}, awake ${c('awake')}, stopped again ${c('again')}, flying ${c('fly')}, down ${c('down')}), ${moved} moved clear, ${left} left out; the trunk ${B.long} long, its end drawn ${B.off.toFixed(0)}; ${Date.now() - t0} ms`);
}

/** The snow blown up against its legs in all the time it has stood. */
const drifted = (x: number, y: number, at: (q: V3) => [number, number]): number => { let h = 0; for (const [f, l] of [[33, 18], [20, -18], [-38, 17], [-52, -16]] as const) { const [a, b] = at([f, l, 0]); h += 13 * Math.exp(-(((x - a + 5) / 34) ** 2 + ((y - b) / 15) ** 2)); } return h; };
const fall = (S: Scene, from: V3[], at: (q: V3) => [number, number], ground: number, seed: number, n: number): void => {
  // (snow shaken off it, coming down: streaks of dust, thin)
  for (let i = 0; i < n; i++) { const q = from[Math.floor(hash(i, 1, seed) * from.length)], [x, y] = at(q), d = hash(i, 2, seed) ** 1.4 * 74, X = x + (hash(i, 3, seed) - 0.5) * 20 + d * 0.12, l = 1 + hash(i, 4, seed) * 5; for (let k = 0; k < l; k++) S.at(X, y + 8 + d + k, 1.5 * ground + 150, i % 3 ? [255, 238, 222] : [206, 184, 226], 0.9); }
};
/** THE SWEEP'S WAY over the snow: an arc about where the trunk grows, from its left round to its right (its own lengths, radians). */
const D_AT: V3 = [70, -20, 0], D_R = 134, D_FROM = 1.35, D_TO = -0.72;
/** How far a place of the picture is off that arc (own lengths; `l` outside it), and how far along. */
function arc(x: number, y: number, c: V3): { d: number; t: number; l: number } {
  const X = (x - PICS.d.b.x) / 0.8165, Y = (y - PICS.d.b.y) / 0.40825, a = PICS.d.b.yaw * Math.PI / 180, w0 = (X + Y) / 2 / BK, w1 = (X - Y) / 2 / BK, s = Math.SQRT1_2;
  // (the way it faces and its left, on the figures' own floor)
  const F = [s * Math.cos(a) + s * Math.sin(a), -s * Math.cos(a) + s * Math.sin(a)], L = [-s * Math.sin(a) + s * Math.cos(a), s * Math.sin(a) + s * Math.cos(a)];
  const f = w0 * F[0] + w1 * F[1] - c[0], l = w0 * L[0] + w1 * L[1] - c[1], r = Math.hypot(f, l) - D_R;
  return { d: Math.abs(r), t: (Math.atan2(l, f) - D_FROM) / (D_TO - D_FROM), l: r };
}
const PICS: Readonly<Record<string, Pic>> = {
  a1: { b: { x: 742, y: 418, yaw: -38, pose: POSE.frozen, sink: 5 }, hero: { x: 456, y: 448, pose: 'stand' }, men: () => [], frozen: 22, rise: drifted },
  a2: { b: { x: 610, y: 432, yaw: 92, pose: POSE.frozen, sink: 5 }, hero: { x: 924, y: 470, pose: 'stand' }, men: () => [], frozen: 22, rise: drifted },
  a3: { b: { x: 612, y: 408, yaw: 142, pose: POSE.frozen, sink: 5 }, hero: { x: 470, y: 498, pose: 'stand' }, men: () => [], frozen: 22, rise: drifted },
  b: {
    b: { x: 760, y: 432, yaw: -62, pose: POSE.high }, hero: { x: 452, y: 440, pose: 'ready' }, men: () => [], frozen: 22,
    cracks: (at) => [[-34, 18], [-58, -17]].map(([f, l], i) => { const [x, y] = at([f, l, 0]); return { x, y, r: 54, far: 120, seed: 11 + i }; }),
    after: (S, at, B) => { fall(S, B.trunk.slice(8), at, 432, 5, 420); const [x, y] = at(B.root); steam(S, x - 14, y + 6, 26, 44, 1, 3); for (const f of [-34, -58]) { const [a, b] = at([f, f === -34 ? 18 : -17, 0]); fling(S, a, b, 90, 0, 3.1, 46, 16, f + 100); } },
  },
  c: {
    b: { x: 806, y: 376, yaw: -48, pose: POSE.beat }, hero: { x: 516, y: 350, pose: 'ready' }, frozen: 13,
    bare: (x, y) => Math.hypot(x - 700, (y - 412) * 2) < 370,
    rings: [{ R: 96, w: 13, H: 20 }, { R: 330, w: 21, H: 32 }],
    // (on the crest, all of them in the one stride; two inside it have had theirs and stand again)
    men: (at) => { const O = at([68, -5, 0]); const c = (a: number, r: number): { x: number; y: number } => ({ x: O[0] + Math.cos(a) * r, y: O[1] + Math.sin(a) * r * 0.5 }); return [...[3.3, 2.98, 2.7, 2.44, 2.14, 0.98, 0.66, 0.34].map((a): One => ({ ...c(a, 334), who: 'drive', state: 'awake' })), { ...c(2.2, 208), who: 'reach', state: 'again' }, { ...c(1.0, 206), who: 'level', state: 'again' }]; },
    after: (S, at, B, men) => {
      const [x, y] = at(B.drum), g = 376;
      plates(S, x, y, 1.5 * g + 200, 46, 110, 2.95, 2.1, 7, 1.25);
      // (the frost of all those years leaps off the skin, out from its rim on every side)
      for (let i = 0; i < 2600; i++) {
        const a = hash(i, 1, 141) * 6.283, q = hash(i, 2, 141), k = vn(a * 4, 2, 142), far = 5 + 34 * k;
        if (hash(i, 6, 141) < q * 0.75) continue;
        const [X, Y] = at(B.rim(14 + q * 16 + hash(i, 3, 141) * 5, a, 25 + q * far)), w = hash(i, 4, 141) < 0.1 ? 3 : hash(i, 4, 141) < 0.4 ? 2 : 1;
        for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) S.at(X + u, Y + v, 1.5 * g + 165, v > w / 2 ? [170, 156, 214] : i % 4 ? [255, 244, 230] : [244, 200, 184]);
      }
      fall(S, [[-10, 24, 100], [-30, 24, 96], [8, 26, 96], [-10, -10, 146]], at, 376, 6, 260);
      for (const m of men) if (m.o.state === 'awake') fling(S, m.p.x, m.p.y, 60, Math.atan2(m.p.y - 350, m.p.x - 516), 0.9, 32, 14, m.p.x);
    },
  },
  d: {
    b: { x: 800, y: 330, yaw: -48, pose: POSE.sweep }, hero: { x: 306, y: 402, pose: 'leap', lift: 24 }, frozen: 16,
    bare: (x, y) => Math.hypot(x - 268, y - 382) < 96 || arc(x, y, D_AT).d < 46 && arc(x, y, D_AT).t > -0.1,
    // (two of its own stood in the way of it)
    men: (at) => { const c = (a: number, r: number): { x: number; y: number } => { const q = at([79 + Math.cos(a) * r, -14 + Math.sin(a) * r, 0]); return { x: q[0], y: q[1] }; }; return [{ ...c(-0.16, 176), who: 'gape', state: 'fly', more: { fall: [40, 46], lift: 58 }, yaw: 60 }, { ...c(0.2, 150), who: 'gape', state: 'fly', more: { fall: [-70, 20], lift: 60 }, yaw: 20 }, { ...c(0.62, 116), who: 'gape', state: 'down', more: { fall: [-84, 10], lift: 5 }, yaw: 150 }]; },
    rise: (x, y) => { const { d, t, l } = arc(x, y, D_AT); if (t < 0 || t > 1) return 0; const k = Math.min(1, t * 5) * Math.min(1, (1 - t) * 14 + 0.3) * (0.7 + 0.6 * vn(x / 11, y / 6, 31)); return k * ((d < 11 ? -9 : 0) + (l > 0 ? 15 : 7) * Math.exp(-(((d - 19) / 7) ** 2))); },
    own: (x, y, shut) => { const { d, t } = arc(x, y, D_AT); if (t < 0.02 || t > 1) return null; const w = Math.min(1, t * 3.2 + (vn(x / 8, y / 4, 33) - 0.5) * 0.5); if (d > 28 * w) return null; const k = vn(x / 7, y / 3.5, 123) * 0.6 + vn(x / 2.6, y / 1.6, 124) * 0.4; if (d < (12 + k * 6) * w) { const s = vn(t * 90, d / 3.2, 34); return d < 5 && s > 0.55 ? [104, 96, 184] : s > 0.7 ? SNOW[4] : s > 0.4 ? SNOW[2] : SNOW[1]; } return k > 0.42 ? SNOW[k > 0.6 ? (shut ? 5 : 10) : shut ? 4 : 9] : null; },
    after: (S, at, B, men) => {
      // THE SNOW IT PLOUGHS: a torn wave before the club, low where the hero is, and what it throws behind
      const [cx, cy] = at([B.club[0], B.club[1], 0]), P = (t: number, r: number): [number, number] => { const a = D_FROM + (D_TO - D_FROM) * t; return at([D_AT[0] + Math.cos(a) * r, D_AT[1] + Math.sin(a) * r, 0]); };
      for (let i = 0; i < 40; i++) { const t0 = 0.12 + (i / 40) * 0.88, [x0, y0] = P(t0, D_R + 21), [x1, y1] = P(t0 + 0.03, D_R + 21); sheet(S, x0, y0, x1, y1, () => 7 + 34 * t0 ** 2, -0.55, 200); }
      const [hx, hy] = P(1.04, D_R - 14);
      { const [ax, ay] = P(1.07, D_R - 24), [ex, ey] = P(1.07, D_R + 26), [px, py] = P(1.21, D_R); wave(S, [ax, ay], [ex, ey], [px - (ax + ex) / 2, py - (ay + ey) / 2], 62, 301); }
      fling(S, cx, cy, 340, Math.atan2((hy - cy) * 2, hx - cx), 0.75, 100, 44, 303);
      for (const m of men) if (m.o.state === 'fly') plates(S, m.p.x, m.p.y - 50, 1.5 * m.p.y + 80, 22, 52, 0, 6.2, m.p.x, 1.2);
      const [bx, by] = at(B.root); steam(S, bx + 4, by - 12, 22, 34, 0.8, 4);
    },
  },
  e: {
    b: { x: 740, y: 352, yaw: -62, pose: POSE.charge }, hero: { x: 424, y: 520, pose: 'dive', lift: 9 }, frozen: 12,
    bare: (x, y) => { const v = (y - 352) - (740 - x) * 0.29; return Math.abs(v) < 74 && x > 330; },
    men: (at) => {
      const f = (q: V3, lift: number, fall: readonly [number, number], yaw: number, state: State = 'fly'): One => { const [x, y] = at(q); return { x, y, who: 'gape', state, yaw, more: { lift, fall } }; };
      return [f([118, 30, 0], 128, [60, 30], 40), f([166, -4, 0], 72, [-66, -20], 120), f([120, -70, 0], 168, [100, 40], 80), f([134, 100, 0], 92, [-78, 36], 10), f([196, 34, 0], 34, [-34, 24], 100), f([150, 74, 0], 14, [-60, 50], 60), f([6, 134, 0], 9, [-84, 14], -30),
        f([-120, 44, 0], 5, [-86, 0], 30, 'down'), f([-168, -40, 0], 5, [84, 8], 100, 'down'), f([-216, 30, 0], 5, [-84, 10], 140, 'down')];
    },
    cracks: (at) => ([[4, 18, 46, 78], [-88, -17, 44, 74], [-70, 18, 38, 64], [-150, -17, 40, 70], [-176, 18, 36, 60], [-238, -17, 38, 62], [-268, 18, 34, 52], [-330, -17, 32, 50]] as const).map(([f, l, r, far], i) => { const [x, y] = at([f, l, 0]); return { x, y, r, far, seed: 41 + i, wide: 1 }; }),
    things: (at) => ([[4, 18, 15, 12], [-88, -17, 11, 10], [-150, -17, 10, 9], [-238, -17, 9, 9]] as const).map(([f, l, r, n], i): Placed => { const [x, y] = at([f, l, 0]); return { d: slabs(BK, 60 + i, n, r, r + 11, 0.72), ax: 230, ay: 190, x: Math.round(x), y: Math.round(y) }; }),
    after: (S, at, B, men) => {
      // THE BOW WAVE, low before it; the snow its feet kick up behind; its breath torn back over it
      { const p = (f: number, l: number): [number, number] => at([f, l, 0]); wave(S, p(84, 84), p(116, -6), [-50, 13], 36, 401); }
      const [nx, ny] = at([112, 20, 0]); fling(S, nx, ny, 260, Math.PI * 0.85, 1.4, 96, 32, 404);
      for (const [f, l] of [[4, 18], [-88, -17], [-150, 17], [-210, -17]] as const) { const [x, y] = at([f, l, 0]); fling(S, x, y, 110, -0.5, 1.5, 62, 34, 500 + f); }
      for (const [f, l, h] of [[-104, -17, 40], [-26, 20, 24], [-168, -17, 22]] as const) wave(S, at([f, l + 13, 0]), at([f, l - 13, 0]), [26, -7], h, 420 + h);
      for (const m of men) if (m.o.state === 'fly') plates(S, m.p.x, m.p.y - (m.o.more?.lift ?? 0) * SCALE - 14, 1.5 * m.p.y + 60, 15, 44, 0, 6.2, m.p.x, 1.05);
      const [bx, by] = at(B.root); steam(S, bx + 22, by - 8, 26, 40, 0.8, 4);
    },
  },
  f: {
    b: { x: 772, y: 446, yaw: -72, pose: POSE.rear }, hero: { x: 452, y: 448, pose: 'ready' }, frozen: 0,
    men: () => [...([[322, 452], [186, 296], [372, 264], [448, 250], [150, 420], [334, 520], [212, 496], [520, 300], [100, 300], [930, 300], [1044, 484], [930, 520], [1140, 392], [1120, 290], [880, 250], [262, 246], [640, 244], [1210, 330], [48, 500], [1000, 240]] as const).map(([x, y]): One => ({ x, y, who: 'drive', state: 'awake' }))],
    cracks: (at) => { const a = at([-24, 19, 0]), b = at([-52, -18, 0]); return [{ x: 540, y: 462, r: 150, far: 330, seed: 71, wide: 1.5 }, { x: a[0], y: a[1], r: 70, far: 120, seed: 72 }, { x: b[0], y: b[1], r: 60, far: 100, seed: 73 }, { x: 1010, y: 400, r: 90, far: 190, seed: 74, wide: 1.2 }, { x: 296, y: 356, r: 80, far: 180, seed: 75, wide: 1.1 }]; },
    things: (at) => { const a = at([-24, 19, 0]); return [{ d: wreck(BK, 'drum'), ax: 210, ay: 170, x: 604, y: 468 }, { d: wreck(BK * 0.9, 'tower'), ax: 210, ay: 170, x: 1040, y: 352 }, { d: slabs(BK, 81, 13, 16, 30, 0.8), ax: 230, ay: 190, x: Math.round(a[0]), y: Math.round(a[1]) }, { d: slabs(BK, 82, 9, 6, 22, 0.8), ax: 230, ay: 190, x: 380, y: 356 }, { d: slabs(BK, 83, 10, 8, 24, 0.9), ax: 230, ay: 190, x: 1192, y: 452 }]; },
    after: (S, at, B, men) => {
      for (const f of [[56, 20, 80], [50, -19, 98]] as V3[]) { const [x, y] = at(f); plates(S, x, y + 14, 1.5 * 446 + 260, 9, 40, 1.4, 1.2, f[2], 0.9); }
      fall(S, [[0, 0, 0], ...B.trunk.slice(10)].slice(1) as V3[], at, 446, 5, 260);
      fall(S, [[56, 20, 84], [50, -19, 100], [40, 10, 110]], at, 446, 7, 200);
      const [bx, by] = at(B.root); steam(S, bx - 16, by + 2, 28, 46, 1, 4);
      const [x, y] = at([-24, 19, 0]); fling(S, x, y, 160, 0, 3.1, 70, 26, 700);
      for (const m of men) fling(S, m.p.x, m.p.y, 30, Math.atan2(m.p.y - 448, m.p.x - 452), 0.9, 26, 10, m.p.x);
    },
  },
};
if (what?.startsWith('scene:')) picture(what.slice(6), PICS[what.slice(6)], out);

// ------------------------------------------------------------------------------------------------ WHAT THE FIELD NEEDS IN THE GAME
// node --import tsx tools/drummer_look.ts field godot/assets/drummer : the ice cracked, slabs of it, the ruins, snow thrown up, his breath
if (what === 'field') {
  interface Cut { n: string; w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
  const cuts: Cut[] = [];
  const trim = (n: string, w: number, h: number, ax: number, ay: number, d: Uint8ClampedArray): void => {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { cuts.push({ n, w: 1, h: 1, ax: 0, ay: 0, d: new Uint8ClampedArray(4) }); return; }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, o = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) o.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + W) * 4), y * W * 4);
    cuts.push({ n, w: W, h: H, ax: ax - x0, ay: ay - y0, d: o });
  };
  for (const [i, r, far, seed, wide] of [[0, 128, 230, 71, 1.4], [1, 84, 170, 74, 1.2], [2, 46, 84, 41, 1]] as const) {
    const cx = 633, cy = 400, B = new Broken([{ x: cx, y: cy, r, far, seed, wide }]), w = far * 2 + 20, h = far + 20, d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x - w / 2 + cx, Y = Math.round(y - h / 2 + cy), o = Y * 1266 + X, c = B.at(X, Y, false);
      // (a plate that hardly leans is the snow itself)
      if (c && (B.gap[o] || B.gap[o + 1266] || Math.abs(B.plate[o]) > 0.55)) d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
    trim('crack' + i, w, h, w / 2, h / 2, d);
  }
  ([[81, 14, 16, 34, 0.95], [60, 11, 9, 22, 0.75], [83, 10, 8, 26, 0.95]] as const).forEach(([seed, n, a, b, k], i) => { const s = slabs(BK, seed, n, a, b, k); trim('slabs' + i, s.px.w, s.px.h, 230, 190, s.px.d as Uint8ClampedArray); });
  for (const k of ['drum', 'tower'] as const) { const s = wreck(k === 'drum' ? BK : BK * 0.9, k); trim('wreck_' + k, s.px.w, s.px.h, 210, 170, s.px.d as Uint8ClampedArray); }
  // SNOW THROWN UP BY A BLOW: a torn crown, up fast, falling outward, thin at the last; eight pictures
  const F = 8, w = 330, h = 230, ax = 165, ay = 165;
  for (let f = 0; f < F; f++) {
    const d = new Uint8ClampedArray(w * h * 4), near = new Float32Array(w * h).fill(-1e9), t = (f + 0.6) / F, R = 34 + 92 * (1 - (1 - t) ** 2), H = 92 * Math.sin(Math.min(1, t * 1.05 + 0.12) * 3.05) * (f < 1 ? 0.8 : 1);
    const dot = (x: number, y: number, n: number, c: RGB): void => { x = Math.round(x) + ax; y = Math.round(y) + ay; if (x < 0 || y < 0 || x >= w || y >= h || n < near[y * w + x]) return; near[y * w + x] = n; d.set([c[0], c[1], c[2], 255], (y * w + x) * 4); };
    for (let a = 0; a < 6.283; a += 0.0035) {
      const tooth = 0.16 + 1.25 * vn(a * 2.1 + 3, 1, 51) ** 1.5 * (0.45 + 1.0 * vn(a * 9, 2, 52)), hi = H * tooth;
      for (let q = 0; q < hi; q += 0.4) {
        const k = q / hi, r = R * (0.5 + 0.12 * vn(a * 5, 7, 58) + 0.62 * k ** 0.8) + (vn(a * 8, k * 5, 53) - 0.5) * 12, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.5, n = vn(a * 26 + f * 0.3, q / 5, 54) * 0.6 + vn(a * 60, q / 2.2, 55) * 0.4;
        // (it tears from the foot up as it comes down)
        if (n < 0.1 + t * 0.52 + (t > 0.45 ? (1 - k) * (t - 0.45) * 0.9 : 0) + k * 0.12) continue;
        const lit = k + (n - 0.5) * 0.8 - Math.cos(a) * 0.22;
        dot(x, y - q, y, SNOW[lit > 0.72 ? 10 : lit > 0.5 ? 9 : lit > 0.32 ? 6 : lit > 0.12 ? 4 : 3]);
      }
    }
    for (let i = 0; i < 150; i++) { const a = hash(i, 1, 56) * 6.283, v = 0.6 + hash(i, 2, 56) * 0.75, r = (26 + 125 * t * v), q = 118 * v * Math.sin(Math.min(1, t * (0.8 + hash(i, 3, 56) * 0.4)) * 3.14), s = hash(i, 4, 56) < 0.12 ? 4 : hash(i, 4, 56) < 0.45 ? 2 : 1; for (let u = 0; u < s; u++) for (let b = 0; b < s; b++) if (s < 4 || (u + b > 0 && u + b < 6)) dot(Math.cos(a) * r + u, Math.sin(a) * r * 0.5 - q + b, Math.sin(a) * r * 0.5 + 40, b > s / 2 ? [150, 142, 206] : [255, 242, 226]); }
    trim('burst' + f, w, h, ax, ay, d);
  }
  // HIS BREATH: a heap that rolls, soft, lighter at its top; six pictures
  for (let f = 0; f < 6; f++) {
    const w2 = 90, h2 = 90, d = new Uint8ClampedArray(w2 * h2 * 4), t = (f + 0.5) / 6;
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      let v = 0;
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.9, far = Math.sqrt(i / 9), r = (15 - far * 7) * (0.5 + t * 0.8), cx = 45 + (Math.cos(a) * 19 * far - t * 6) * (0.35 + t), cy = 58 - t * 26 + (Math.sin(a) * 9 * far - far * 4) * (0.4 + t), q = 1 - Math.hypot(x - cx, y - cy) / r; v = Math.max(v, q + (y < cy ? 0.12 : -0.08)); }
      const n = vn(x / 6, y / 6 + f * 0.7, 61);
      if (v < 0.12 + n * 0.3 + t * 0.35) continue;
      const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16;
      if (v < 0.3 + t * 0.4 && b < 0.45 + t * 0.2) continue;
      d.set([...(v > 0.62 ? [255, 238, 226] : v > 0.4 ? [240, 208, 208] : [206, 176, 200]), 255], (y * w2 + x) * 4);
    }
    trim('breath' + f, w2, h2, 45, 58, d);
  }
  let x = 0, y = 0, row = 0;
  const W = 1024, at: Record<string, number[]> = {};
  for (const c of [...cuts].sort((a, b) => b.h - a.h)) { if (x + c.w > W) { x = 0; y += row + 1; row = 0; } at[c.n] = [x, y, c.w, c.h, c.ax, c.ay]; x += c.w + 1; row = Math.max(row, c.h); }
  const H2 = y + row, d = new Uint8ClampedArray(W * H2 * 4);
  for (const c of cuts) { const [X, Y] = at[c.n]; for (let v = 0; v < c.h; v++) d.set(c.d.subarray(v * c.w * 4, (v + 1) * c.w * 4), ((Y + v) * W + X) * 4); }
  writeFileSync(out + '/field.png', png(W, H2, d));
  writeFileSync(out + '/field.json', JSON.stringify(at));
  console.log('FIELD', cuts.length, 'cuts', W, 'x', H2);
}
// THE EVENING HIGHER UP, over the battle's own sky.png (2048 x 232), for a camera that stands back: the same torn bars of cloud, thinning out
if (what === 'sky') {
  const w = 2048, h = 170, d = new Uint8ClampedArray(w * h * 4), A = [58, 22, 56], B = [92, 28, 62], N = [44, 17, 48];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const Y = y - h, wisp = vn(x / 120 + Y / 60 + 40, Y / 7 + 60, 21) * 0.6 + vn(x / 34 + Y / 20 + 40, Y / 3.4 + 90, 22) * 0.4, up = -Y / h;
    const c = wisp > 0.5 + up * 0.22 && wisp < 0.6 + up * 0.1 ? B : wisp < 0.3 + up * 0.2 ? N : A;
    d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
  }
  writeFileSync(out + '/sky_up.png', png(w, h, d));
}
