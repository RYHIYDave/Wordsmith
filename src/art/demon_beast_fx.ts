// WHAT GOES WITH THE BEAST'S BLOWS (art/demon_beast.ts), all of it painted in flat tones of his cyan, none of it a light without a thing it comes from:
//   TRAIL   of his claws: each talon leaves a gash of fire in the air, broad where the claw has just been, drawn out to a point, torn; between them the dark of it, so that it is one claw's stroke and no row of wires
//   CRACK   the floor that opens under him, by the side he is seen from (demon_beast_floor.ts), as wide in each picture as his own picture was cut for
//   BLAST   where he was aimed: the floor heaved up in plates, his fire in the seams, then burst; what stands behind him and what stands before him apart
//   RIP     Damnation, under one who burns: four hooked tongues of fire torn up out of the floor as by a claw from below, off the floor and gone
import type { Drawn } from '../dev/sculpt';
import type { V3 } from './skeleton';
import { crackEdge, splinter } from './demon_beast_floor';
import { crackAt } from './demon_beast';
import { stage } from './skin';

export interface Pic { w: number; h: number; ax: number; ay: number; d: Uint8ClampedArray }
type Ink = readonly [number, number, number];
/** The lightest first. */
export const FIRE: readonly Ink[] = [[244, 255, 255], [184, 251, 255], [94, 236, 244], [36, 196, 220], [20, 136, 170], [12, 84, 120], [10, 50, 78]];
const ROCK: readonly Ink[] = [[136, 138, 156], [104, 105, 126], [72, 72, 92], [44, 43, 60]];
const D = Math.PI / 180, clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)), smooth = (v: number): number => { const u = clamp(v, 0, 1); return u * u * (3 - 2 * u); };
const hash = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, y: number, s = 0): number => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i: number, j: number): number => hash(i * 3.7 + j * 91.3 + s * 17); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; };
const blank = (w: number, h: number, ax: number, ay: number): Pic => ({ w, h, ax, ay, d: new Uint8ClampedArray(w * h * 4) });
const dot = (p: Pic, x: number, y: number, c: Ink): void => { if (x < 1 || y < 1 || x >= p.w - 1 || y >= p.h - 1) return; const i = (y * p.w + x) * 4; p.d[i] = c[0]; p.d[i + 1] = c[1]; p.d[i + 2] = c[2]; p.d[i + 3] = 255; };

/** Which claws strike, and from which of his pictures to which they tear; how broad one talon's gash is, and how many pictures long. */
export const TRAILS: Readonly<Record<string, { claws: readonly ('L' | 'R')[]; from: number; to: number; wide: number; long: number; hang: number }>> = {
  tap1: { claws: ['L'], from: 12.2, to: 15.6, wide: 12.5, long: 2.6, hang: 3.4 }, tap2: { claws: ['R'], from: 12.2, to: 15.6, wide: 12.5, long: 2.6, hang: 3.4 },
  tap3: { claws: ['L', 'R'], from: 17, to: 21, wide: 14.5, long: 3.2, hang: 4 }, hold: { claws: ['L', 'R'], from: 22.4, to: 25.4, wide: 15, long: 3, hang: 4.4 },
};
export const trailOf = (list: string): (typeof TRAILS)[string] | undefined => TRAILS[list.split('_')[0]];
/** The trail in picture `f` of `list`, over `him` (what of him stands nearer the eye is left out of it); `tips` where his talons are at a moment (in pictures), on his own floor. null where there is none. */
export function trail(list: string, f: number, him: Drawn, size: { w: number; h: number; ax: number; ay: number }, turn: number, tips: (f: number) => { L: readonly V3[]; R: readonly V3[] }, down: number): Pic | null {
  const T = trailOf(list);
  if (!T || f < T.from + 0.4 || f > T.to + T.hang) return null;
  const out = blank(size.w, size.h, size.ax, size.ay), A = turn * D, near = new Float32Array(size.w * size.h).fill(-Infinity), N = 30;
  // (still in the swing its head is at his talons; after it the head stands where they came to and the rest is drawn in and torn)
  const head = Math.min(f, T.to), old = clamp((f - T.to) / T.hang, 0, 1), tail = Math.max(T.from, head - T.long * (1 - 0.55 * old)), seed = list.length + T.from;
  for (const c of T.claws) {
    // (his talons' way through those pictures, its corners rounded, then measured out by how far they went and not by when: where they tarried it is short)
    const M = 48, raw = Array.from({ length: M + 1 }, (_, i) => tips(head + (tail - head) * (i / M))[c].map((v) => { const q: V3 = [v[0] * Math.cos(A) - v[1] * Math.sin(A), v[0] * Math.sin(A) + v[1] * Math.cos(A), v[2]], [x, y] = him.st.at(q); return [x, y + down, him.st.near(q)] as const; }));
    const soft = raw.map((row, i) => row.map((_, j) => { const r = Math.min(9, i, M - i), o = [0, 0, 0]; let sum = 0; for (let q = -r; q <= r; q++) { const g = r + 1 - Math.abs(q); sum += g; for (let z = 0; z < 3; z++) o[z] += raw[i + q][j][z] * g; } return o.map((v) => v / sum); }));
    const far = [0]; for (let i = 1; i <= M; i++) far.push(far[i - 1] + Math.hypot(soft[i][1][0] - soft[i - 1][1][0], soft[i][1][1] - soft[i - 1][1][1]));
    const all = Math.min(far[M], 210), ways = Array.from({ length: N + 1 }, (_, n) => { const want = (all * n) / N; let i = 0; while (i < M - 1 && far[i + 1] < want) i++; const k = clamp((want - far[i]) / Math.max(1e-3, far[i + 1] - far[i]), 0, 1); return soft[i].map((v, j) => v.map((w, z) => w + (soft[i + 1][j][z] - w) * k) as unknown as readonly [number, number, number]); });
    if (all < 14) continue;
    const many = ways[0].length;
    const put = (x: number, y: number, z: number, tone: number): void => { const X = Math.round(x), Y = Math.round(y), k = Y * size.w + X; if (X < 1 || Y < 1 || X >= size.w - 1 || Y >= size.h - 1 || (him.px.d[k * 4 + 3] === 255 && him.z[k] > z + 1)) return; if (near[k] > 10 - tone) return; near[k] = 10 - tone; dot(out, X, Y, FIRE[clamp(tone, 0, 6)]); };
    // (the dark of the stroke, from his first talon to his last)
    for (let i = 1; i < N * 0.8; i++) for (let j = 0; j + 1 < many; j++) for (let s = 0; s < 6; s++) {
      const u = (i + s / 6) / N, a = ways[i][j], b = ways[i][j + 1], a2 = ways[i + 1][j], b2 = ways[i + 1][j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), long = Math.hypot(a2[0] - a[0], a2[1] - a[1]);
      if (long < 0.3) continue;
      for (let q = 0; q <= l; q += 0.7) { const v = q / Math.max(1, l), k = s / 6, x = (a[0] * (1 - v) + b[0] * v) * (1 - k) + (a2[0] * (1 - v) + b2[0] * v) * k, y = (a[1] * (1 - v) + b[1] * v) * (1 - k) + (a2[1] * (1 - v) + b2[1] * v) * k; if (noise((j + v) * 3.1, u * 3, seed) > 0.24 + 0.85 * u + 0.7 * old) put(x, y, a[2], u < 0.3 ? 4 : 5); }
    }
    // (each talon's own gash)
    for (let j = 0; j < many; j++) {
      const most = T.wide * (j === 0 || j === many - 1 ? 0.82 : 1.1) * (1 - 0.35 * old), from = old * (0.25 + 0.3 * hash(j + seed));
      for (let i = 0; i < N; i++) {
        const a = ways[i][j], b = ways[i + 1][j], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        if (l < 0.05) continue;
        const nx = -dy / l, ny = dx / l, steps = Math.ceil(l * 1.6);
        for (let s = 0; s < steps; s++) {
          const u = (i + s / steps) / N;
          if (u < from) continue;
          const e = (u - from) / (1 - from), prof = Math.pow(Math.min(1, e / 0.2), 0.7) * Math.pow(1 - e, 0.95) * (0.82 + 0.36 * noise(u * 9, j * 7, seed)), half = Math.max(0.5, most * 0.5 * Math.max(prof, 0)), x = a[0] + dx * (s / steps), y = a[1] + dy * (s / steps);
          for (let v = -half; v <= half; v += 0.6) {
            const k = v / Math.max(0.6, half), rag = noise(k * 2.2 + j * 5, u * 5, seed + 3), heat = 1.12 - Math.abs(k + 0.22) * 0.66 - e * 0.95 - old * 0.62 + (rag - 0.5) * 0.5;
            if (rag < 1.25 * (e - 0.45) + 0.75 * old - 0.1 && Math.abs(k) > 0.2) continue;
            put(x + nx * v, y + ny * v, a[2], heat > 0.74 ? 0 : heat > 0.52 ? 1 : heat > 0.24 ? 2 : heat > -0.08 ? 3 : 4);
          }
        }
      }
    }
  }
  return out;
}

/** THE OPEN FLOOR in picture `f` of his list (`list`: his own name for it), seen as his side `turn` is: a long torn tear, black and deep; his fire only far down in it and here and there along its broken edge; slabs of
 *  the floor stood up at its rim. Behind him it shuts in five pictures: the edges grind together, a glowing seam, gone. */
export const CRACK_PIC = { w: 430, h: 300, ax: 215, ay: 150 };
const between = (ks: readonly (readonly [number, number])[], f: number): number => { if (f <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * ((f - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks[ks.length - 1][1]; };
const openAt = (list: string, f: number): number => (list === 'big_go' && f > 11 ? between([[11, 0.86], [12.4, 0.8], [15, 0.3]], f) : list === 'big_end' ? between([[0, 0.2], [1, 0.1], [2, 0.05], [4, 0.03], [5, 0]], f) : crackAt(list, f).open);
export function crackPic(list: string, f: number, turn: number): Pic { return tear(openAt(list, f), 1, f, turn); }
/** THE SIGN where he will come up: the same tear, opening a piece wider at every step: 6 pictures to get there, 12 that go round, for none, one, two and three steps. */
export const SIGN = { grow: 6, loop: 12, large: [0.3, 0.4, 0.58, 0.78], open: [0.3, 0.42, 0.55, 0.68] };
export function signPic(i: number, turn: number): Pic {
  const s = Math.floor(i / (SIGN.grow + SIGN.loop)), q = i % (SIGN.grow + SIGN.loop), k = q < SIGN.grow ? smooth((q + 1) / SIGN.grow) : 1, beat = q < SIGN.grow ? 0 : 0.04 * Math.sin(((q - SIGN.grow) / SIGN.loop) * 6.283);
  const was = s ? [SIGN.large[s - 1], SIGN.open[s - 1]] : [0.2, 0.02];
  return tear(was[1] + (SIGN.open[s] - was[1]) * k + beat, was[0] + (SIGN.large[s] - was[0]) * k, q < SIGN.grow ? q : q - SIGN.grow, turn, SIGN.loop);
}
function tear(open: number, size: number, f: number, turn: number, round = 16): Pic {
  const out = blank(CRACK_PIC.w, CRACK_PIC.h, CRACK_PIC.ax, CRACK_PIC.ay), A = turn * D, st = stage('front', 0, 0);
  if (open < 0.01) return out;
  const on = (x: number, y: number, z = 0): readonly number[] => st.at([x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A), z]), o = on(0, 0), ux = on(100, 0).map((v, i) => (v - o[i]) / 100), uy = on(0, 100).map((v, i) => (v - o[i]) / 100), det = ux[0] * uy[1] - uy[0] * ux[1];
  const floorAt = (sx: number, sy: number): [number, number] => [(sx * uy[1] - sy * uy[0]) / det, (sy * ux[0] - sx * ux[1]) / det], a1 = floorAt(0, -10), al = Math.hypot(...a1), away: [number, number] = [a1[0] / al, a1[1] / al];
  // (each lick lives its own short while, and the round closes)
  const lick = (n: number): number => { const at = (f / round + hash(n * 3 + 1)) % 1; return Math.sin(Math.PI * at) * (0.35 + 0.65 * hash(n * 7 + 2)); };
  for (let y = 1; y < out.h - 1; y++) for (let x = 1; x < out.w - 1; x++) {
    const [gx, gy] = floorAt(x - out.ax, y - out.ay), fx = gx / size, fy = gy / size;
    if (Math.abs(fx) > 130 || Math.abs(fy) > 160) continue;
    const e = crackEdge(fx, fy, open) * size;
    if (e > 0) { const sp = splinter(fx, fy, open) * size; if (sp < 0) dot(out, x, y, sp < -0.7 && hash(Math.floor(fy / 9) + 5) > 0.45 ? FIRE[2] : ROCK[3]); continue; }
    let h = 0;
    while (h < 110 && crackEdge(fx + (away[0] * h) / size, fy + (away[1] * h) / size, open) < 0) h += 1.5;
    const deep = h * 0.577, glow = noise(fy / 7 + 50, fx / 15, 3);
    if (open < 0.13) { dot(out, x, y, e < -0.6 || open < 0.07 ? FIRE[open < 0.07 ? 1 : 2] : FIRE[4]); continue; }
    // (its broken lip, lit in pieces; the stone under it; then nothing; and far down the fire)
    if (deep < 1.6) { dot(out, x, y, glow > 0.56 ? FIRE[1] : ROCK[1]); continue; }
    if (deep < 6 + 4 * noise(x / 6, 2, 8)) { dot(out, x, y, glow > 0.6 && deep < 3 ? FIRE[3] : noise(x / 5, deep / 2, 9) > 0.5 ? ROCK[3] : [20, 20, 34]); continue; }
    const cell = Math.floor((x + 3 * noise(y / 6, 1, 4)) / 8), u = ((x + 3 * noise(y / 6, 1, 4)) / 8 - cell) * 2 - 1, tall = 17 * lick(cell + 90) * (1 - u * u), k = deep - (33 - tall);
    dot(out, x, y, k < 0 || hash(cell + 400) < 0.25 ? (k > -5 ? [12, 30, 46] : [9, 10, 20]) : k < 2 ? FIRE[4] : k < 6 ? FIRE[3] : k < 10 ? FIRE[2] : k < 14 ? FIRE[4] : k < 19 ? [12, 44, 62] : [9, 16, 28]);
    if (e > -1.5 && glow < 0.42) dot(out, x, y, FIRE[3]);
  }
  // (the slabs at its rim, tilted up by what came through: the far ones show their broken face, the near ones their back)
  if (open < 0.16) return out;
  const up = Math.min(1, open), quad = (ps: readonly (readonly number[])[], c: Ink, edge?: Ink): void => {
    const y0 = Math.floor(Math.min(...ps.map((p) => p[1]))), y1 = Math.ceil(Math.max(...ps.map((p) => p[1])));
    for (let y = y0; y <= y1; y++) { let lo = 1e9, hi = -1e9; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length]; if (p[1] <= y !== q[1] <= y) { const x = p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); } }); for (let x = Math.round(lo); x < Math.round(hi); x++) dot(out, out.ax + x, out.ay + y, edge && (x < lo + 1.5 || y === y0) ? edge : c); }
  };
  const slabs: { z: number; draw: () => void }[] = [];
  for (let n = 0; n < 15; n++) {
    const s = n % 2 ? 1 : -1, y = (-92 + (184 * (n + 0.5)) / 15 + 7 * (hash(n + 20) - 0.5)), long = 9 + 9 * hash(n + 30), wide = (9 + 9 * hash(n + 40)) * size;
    if (hash(n + 50) < 0.2) continue;
    let x = 6; for (let q = 0; q < 70 && crackEdge(x, y, open) < 0; q++) x += s;
    const z = (7 + 11 * hash(n + 60)) * up * size, r = (v: number): number => (hash(n * 5 + v) - 0.5) * 7 * size, X = x * size, Y = y * size, L = long * size;
    const a = on(X - s * 3 * size + r(1), Y - L + r(2), z), b = on(X - s * 3 * size + r(3), Y + L + r(4), z * 0.8), c = on(X + s * wide + r(5), Y + L * 0.8, 0), d = on(X + s * wide + r(6), Y - L * 0.8, 0), thick = 5 * size;
    slabs.push({ z: (a[1] + b[1] + c[1] + d[1]) / 4, draw: () => {
      const back = (c[1] + d[1]) / 2 < (a[1] + b[1]) / 2;
      if (back) { quad([a, b, c, d], ROCK[n % 3 ? 1 : 0]); quad([a, b, [b[0], b[1] + thick], [a[0], a[1] + thick]], ROCK[3], hash(n + 70) > 0.4 ? FIRE[3] : ROCK[2]); } else quad([a, b, c, d], ROCK[n % 2 ? 2 : 1], ROCK[0]);
    } });
  }
  slabs.sort((p, q) => p.z - q.z).forEach((q) => q.draw());
  return out;
}

/** FIRE, as it is torn up and blown away: many small bodies of it let go at the root of each tongue, each with its own pace, carried and curled by the air, cooling as they rise; what one sees is where they lie close,
 *  eaten full of holes. `tongues`: [root x, lean, how high, how broad at the root, which way its tip curls]. White only low and young. */
interface Tongue { x: number; lean: number; tall: number; wide: number; curl: number }
function flames(p: Pic, tongues: readonly Tongue[], t: number, o: { long: number; root: (x: number) => number; seed: number }): void {
  const field = new Float32Array(p.w * p.h), heat = new Float32Array(p.w * p.h), u = t / o.long;
  tongues.forEach((T, j) => {
    const N = 26 + Math.round(T.tall / 5);
    for (let n = 0; n < N; n++) {
      const own = (n + 0.5) / N, h1 = hash(j * 97 + n * 7 + o.seed), h2 = hash(j * 57 + n * 11 + 3 + o.seed), h3 = hash(j * 31 + n * 13 + 8);
      // (the first away go highest; the root is fed for two pictures and then lets go)
      const born = own < 0.35 ? 0 : (own - 0.35) * 2.6, age = t + 1 - born;
      if (age <= 0) continue;
      const life = (0.5 + 0.5 * h3) * o.long * 0.95; if (age > life) continue;
      const rise = 1 - Math.exp(-age * 0.85), v = rise * (own < 0.35 ? 0.72 + 0.28 * h1 : 0.1 + 0.8 * h1) * (1 + 0.055 * age), y = T.tall * v;
      const sway = (noise(y / 34 + j * 5, t * 0.5, 2 + o.seed) - 0.5) * 30 * v, tip = T.curl * Math.pow(Math.max(0, v - 0.4) / 0.6, 2) * T.tall * 0.2;
      const x = T.x + T.lean * (v * 0.75 + 0.35 * v * v) + sway + tip + (h2 - 0.5) * T.wide * 1.5 * (1 - 0.72 * Math.min(1, v)), yy = y - Math.abs(tip) * 0.28;
      const r = T.wide * (0.34 - 0.24 * Math.min(1, v)) * (0.7 + 0.6 * h3) * (1 - 0.5 * (age / life)) + 1.1, ry = r * 1.6 + 5 + 9 * (1 - u) * (1 - 0.3 * v), cool = Math.max(0, 1 - 0.85 * v - 0.6 * (age / life)), cx = p.ax + x, cy = p.ay + o.root(x) - yy;
      // (each lies along the way it goes)
      const dx = T.lean * (0.75 + 0.7 * v) + (T.curl * T.tall * 0.6 * Math.max(0, v - 0.45)) / 0.3, dy = T.tall, l = Math.hypot(dx, dy), ex = dx / l, ey = -dy / l, far = ry * 2;
      for (let Y = Math.max(1, Math.floor(cy - far)); Y < Math.min(p.h - 1, cy + far); Y++) for (let X = Math.max(1, Math.floor(cx - far)); X < Math.min(p.w - 1, cx + far); X++) {
        const a = (X - cx) * ex + (Y - cy) * ey, b = (X - cx) * ey - (Y - cy) * ex, g = Math.exp(-((a / ry) ** 2) - (b / r) ** 2) * (1 - 0.45 * (age / life)) * (1 - 0.4 * Math.max(0, v - 0.55)), k = Y * p.w + X; if (g < 0.02) continue; field[k] += g; heat[k] += g * cool;
      }
    }
  });
  for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < p.w - 1; x++) {
    const k = y * p.w + x, F = field[k]; if (F < 0.12) continue;
    // (eaten into from above and from its sides by streaks of air, the more the higher and the older: licks with points, and holes)
    const X = x - p.ax, Y = p.ay - y, bend = 7 * (noise(Y / 21, t * 0.7, 21) - 0.5), n = 0.62 * noise((X + bend) / 6.5, Y / 27 - t * 1.1, 5 + o.seed) + 0.38 * noise((X - bend) / 3.2, Y / 12 - t * 1.9, 7 + o.seed), high = Math.min(1, Math.max(0, Y) / 150);
    const solid = Math.min(1.5, F) - 0.24 - 0.3 * u - Math.max(0, 0.6 - n) * (1.5 + 2.2 * high + 3.4 * u);
    if (solid < 0) continue;
    const hot = (heat[k] / F) * 0.75 + 0.3 * Math.min(1, solid) + (n - 0.5) * 0.7 - 0.28 * high - 0.3 * u;
    dot(p, x, y, FIRE[hot > 0.86 ? 0 : hot > 0.7 ? 1 : hot > 0.42 ? 2 : hot > 0.2 ? 3 : 4]);
  }
}

/** THE BLAST: 16 pictures; the floor heaves in 0 to 2, bursts in 3. `front`: what stands before him. */
export const BLAST = { n: 16, w: 520, h: 350, ax: 260, ay: 265, burst: 2 };
export function blastPic(i: number, front: boolean): Pic {
  const p = blank(BLAST.w, BLAST.h, BLAST.ax, BLAST.ay), put = (x: number, y: number, c: Ink): void => dot(p, Math.round(p.ax + x), Math.round(p.ay + y), c);
  if (i < BLAST.burst) {
    if (front) return p;
    // (a mound of broken plates, his fire in the seams)
    const k = i === 0 ? 0.45 : 1, R = 78, cells = Array.from({ length: 24 }, (_, n) => { const a = n * 2.39996, r = Math.sqrt((n + 0.4) / 24) * 0.98; return [Math.cos(a) * r, Math.sin(a) * r, hash(n * 7)] as const; });
    for (let y = -70; y < 44; y++) for (let x = -R - 4; x <= R + 4; x++) {
      // (from the eye's dot down to the mound: the nearest height whose place lies under it)
      let hit: [number, number] | undefined;
      for (let z = 34 * k; z >= 0; z -= 1) { const u = x / R, v = (y + z) / (R * 0.5), r = u * u + v * v; if (r < 1 && 34 * k * Math.pow(1 - r, 0.8) * (0.9 + 0.2 * noise(u * 3, v * 3, 5)) >= z) { hit = [u, v]; break; } }
      if (!hit) continue;
      let a = 9, b = 9, who = 0;
      cells.forEach((c, n) => { const q = Math.hypot(hit![0] - c[0], hit![1] - c[1]); if (q < a) { b = a; a = q; who = n; } else if (q < b) b = q; });
      const gap = b - a, r = Math.hypot(...hit);
      if (r > 0.94 && gap > 0.05) continue;
      put(x, y, gap < 0.045 * (0.5 + k) ? FIRE[r < 0.55 ? 0 : 2] : gap < 0.1 * (0.4 + k) ? FIRE[r < 0.6 ? 3 : 5] : ROCK[clamp(Math.round(1.1 - hit[0] * 1.2 + hit[1] * 1.3 + (cells[who][2] - 0.5) * 1.4), 0, 3)]);
    }
    return p;
  }
  const t = i - BLAST.burst, T = BLAST.n - BLAST.burst, u = t / (T - 1);
  // (the fire: out of the tear on both sides of him and away from him, no two tongues alike; it is up in two pictures and torn off in the next four)
  const J: readonly Tongue[] = front ? [{ x: -62, lean: -34, tall: 50, wide: 17, curl: -1.5 }, { x: -30, lean: -20, tall: 26, wide: 11, curl: 0.5 }, { x: 44, lean: 36, tall: 36, wide: 13, curl: 1 }, { x: 74, lean: 40, tall: 64, wide: 15, curl: 1.5 }]
    : [{ x: -74, lean: -52, tall: 92, wide: 23, curl: -1.7 }, { x: -50, lean: -46, tall: 196, wide: 27, curl: 0.8 }, { x: -22, lean: -12, tall: 112, wide: 17, curl: -0.7 }, { x: 6, lean: 10, tall: 146, wide: 15, curl: 0.9 }, { x: 34, lean: 26, tall: 82, wide: 22, curl: -0.5 }, { x: 56, lean: 62, tall: 164, wide: 30, curl: 1 }, { x: 84, lean: 54, tall: 72, wide: 19, curl: 1.6 }];
  if (t < 8) flames(p, J, t, { long: 8, root: (x) => (front ? 14 : 2) - 5 * Math.cos(x / 30), seed: front ? 40 : 10 });
  // (and the plates of the floor, thrown out in arcs, turning, each with the light of it on the side it came from)
  for (let n = 0; n < 15; n++) {
    const a = (n / 15) * 360 + 20 * hash(n), before = Math.sin(a * D) > 0.1;
    if (before !== front) continue;
    const far = (4 + 50 * hash(n + 20)) + t * (5 + 7 * hash(n + 30)), vz = 10 + 17 * hash(n + 40), z = vz * (t + 0.5 * hash(n + 80)) - 1.45 * t * t + 2, size = (5.5 + 7 * hash(n + 50)) * (z <= 0 ? 0.8 : 1), zz = Math.max(0, z), still = z <= 0 ? 1 : 0;
    if (u > 0.82 && hash(n + 60 + i) < (u - 0.82) * 5) continue;
    const X = Math.cos(a * D) * far, Y = Math.sin(a * D) * far * 0.5 - zz, spin = still ? n : n + t * (0.5 + hash(n + 70)), pts = Array.from({ length: 5 }, (_, q) => { const b = spin + (q / 5) * 6.283, r = size * (0.7 + 0.5 * hash(n * 9 + q)); return [X + Math.cos(b) * r, Y + Math.sin(b) * r * (0.55 + 0.35 * Math.abs(Math.sin(spin)))] as const; });
    for (let y = Math.floor(Y - size * 1.3); y <= Y + size * 1.3; y++) for (let x = Math.floor(X - size * 1.3); x <= X + size * 1.3; x++) {
      let inside = true, edge = 9;
      for (let q = 0; q < 5; q++) { const c = pts[q], e = pts[(q + 1) % 5], s = (e[0] - c[0]) * (y - c[1]) - (e[1] - c[1]) * (x - c[0]); if (s < 0) { inside = false; break; } edge = Math.min(edge, s / Math.hypot(e[0] - c[0], e[1] - c[1])); }
      if (inside) { const lit = (x - X) * -Math.cos(a * D) + (y - Y) * 0.7; put(x, y, edge < 1.3 && lit > 0 && !still ? FIRE[2] : ROCK[lit > size * 0.25 ? 3 : y < Y - size * 0.15 ? 0 : x < X ? 1 : 2]); }
    }
  }
  return p;
}

/** THE FIRE RIPPED UP under one who burns: 13 pictures, at its height in the second. `gash`: what it leaves, which lies on the floor under whoever stands there. */
export const RIP = { n: 13, w: 300, h: 320, ax: 130, ay: 270 };
export function gashPic(i: number): Pic {
  const p = blank(RIP.w, 80, RIP.ax, 40), glow = 1 - smooth((i - 2) / 6), shut = 1 - smooth((i - 7) / 5);
  for (let y = -24; y <= 24; y++) for (let x = -72; x <= 72; x++) {
    const v = Math.abs(x) / 66, line = 9 * (noise(x / 13 + 30, 1, 3) - 0.5) + 3 * (noise(x / 4, 4, 3) - 0.5), half = (11 * Math.pow(Math.max(0, 1 - v), 0.8) + 6 * (noise(x / 6, 8, 2) - 0.5) * (1 - v)) * Math.min(1, 0.65 + i * 0.35) * shut, e = half - Math.abs(y - line);
    if (v >= 1 || half < 0.5) continue;
    const Y = p.ay + y, X = p.ax + x, far = y < line;
    if (e < 0) { if (e > -2.4 && half > 2) dot(p, X, Y, ROCK[far ? 0 : 3]); continue; }
    dot(p, X, Y, e < 1.5 ? (noise(x / 5, i * 0.6, 6) > 0.42 && glow > 0.1 ? FIRE[glow > 0.5 ? 2 : 4] : ROCK[3]) : far && e < 4 ? [26, 27, 44] : noise(x / 6, i * 0.5, 9) > 0.55 && y > line + half * 0.2 && glow > 0.25 ? FIRE[4] : [9, 10, 20]);
  }
  return p;
}
export function ripPic(i: number): Pic {
  const p = blank(RIP.w, RIP.h, RIP.ax, RIP.ay), u = i / (RIP.n - 1);
  // (four tongues hooked the same way, as by one claw from below; but it is fire: each of its own height, bent, torn)
  flames(p, [{ x: -34, lean: -6, tall: 92, wide: 15, curl: 0.9 }, { x: -12, lean: 6, tall: 178, wide: 20, curl: 1.1 }, { x: 13, lean: 20, tall: 128, wide: 23, curl: 0.8 }, { x: 36, lean: 34, tall: 74, wide: 14, curl: 1.2 }], i * 0.75, { long: 9, root: (x) => 3 * Math.cos(x / 14), seed: 70 });
  // (stones flung up with it)
  for (let n = 0; n < 7; n++) { const a = (hash(n + 90) - 0.5) * 2, X = a * 30 + a * i * 5, z = (11 + 9 * hash(n + 100)) * i - 1.3 * i * i, s = 3 + 3.5 * hash(n + 110); if (z < 0 || u > 0.85) continue; for (let y = -s; y <= s; y++) for (let x = -s; x <= s; x++) if (Math.abs(x * (0.7 + 0.5 * hash(n))) + Math.abs(y) < s) dot(p, Math.round(p.ax + X + x), Math.round(p.ay - z + y), ROCK[y < -s * 0.2 ? 0 : x < 0 ? 1 : 3]); }
  return p;
}
