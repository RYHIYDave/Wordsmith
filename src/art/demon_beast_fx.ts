// WHAT GOES WITH THE BEAST'S BLOWS (art/demon_beast.ts), all of it painted in flat tones of his cyan, none of it a light without a thing it comes from:
//   TRAIL   of his claws: each talon leaves a gash of fire in the air, broad where the claw has just been, drawn out to a point, torn; between them the dark of it, so that it is one claw's stroke and no row of wires
//   CRACK   the floor that opens under him, by the side he is seen from (demon_beast_floor.ts), as wide in each picture as his own picture was cut for
//   BLAST   where he was aimed: the floor heaved up in plates, his fire in the seams, then burst; what stands behind him and what stands before him apart
//   RIP     Damnation, under one who burns: four hooked tongues of fire torn up out of the floor as by a claw from below, off the floor and gone
import type { Drawn } from '../dev/sculpt';
import type { V3 } from './skeleton';
import { CRACK_INK, crackTone } from './demon_beast_floor';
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

/** THE OPEN FLOOR in picture `f` of his list (`list`: his own name for it), seen as his side `turn` is. */
export const CRACK_PIC = { w: 430, h: 300, ax: 215, ay: 150 };
export function crackPic(list: string, f: number, turn: number): Pic {
  const out = blank(CRACK_PIC.w, CRACK_PIC.h, CRACK_PIC.ax, CRACK_PIC.ay), c = crackAt(list, f), A = turn * D, st = stage('front', 0, 0);
  if (c.open < 0.01) return out;
  const on = (x: number, y: number): readonly number[] => st.at([x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A), 0]), o = on(0, 0), ux = on(100, 0).map((v, i) => (v - o[i]) / 100), uy = on(0, 100).map((v, i) => (v - o[i]) / 100), det = ux[0] * uy[1] - uy[0] * ux[1];
  const floorAt = (sx: number, sy: number): [number, number] => [(sx * uy[1] - sy * uy[0]) / det, (sy * ux[0] - sx * ux[1]) / det], a1 = floorAt(0, -10), al = Math.hypot(...a1), away: [number, number] = [a1[0] / al, a1[1] / al];
  const tones = new Int8Array(out.w * out.h).fill(-1);
  for (let y = 1; y < out.h - 1; y++) for (let x = 1; x < out.w - 1; x++) { const [fx, fy] = floorAt(x - out.ax, y - out.ay); if (Math.abs(fx) < 130 && Math.abs(fy) < 160) { const t = crackTone(fx, fy, c.open, away, (f % 16) / 30); tones[y * out.w + x] = t; if (t >= 0) dot(out, x, y, CRACK_INK[t] as unknown as Ink); } }
  // (its broken lip: the stone's edge catches the light on the side away from the eye, and is dark on the near one)
  if (c.open > 0.2) for (let y = 2; y < out.h - 2; y++) for (let x = 1; x < out.w - 1; x++) { const k = y * out.w + x; if (tones[k] >= 0) continue; if (tones[k + out.w] >= 0 && tones[k + out.w] < 4) dot(out, x, y, ROCK[0]); else if (tones[k - out.w] >= 0) dot(out, x, y, ROCK[3]); }
  return out;
}

/** THE BLAST: 16 pictures; the floor heaves in 0 to 2, bursts in 3. `front`: what stands before him. */
export const BLAST = { n: 16, w: 400, h: 330, ax: 200, ay: 250, burst: 2 };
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
  const t = i - BLAST.burst, T = BLAST.n - BLAST.burst, u = t / (T - 1), up = 1 - Math.pow(1 - clamp((t + 1) / 3, 0, 1), 2), gone = smooth((u - 0.18) / 0.82);
  // (the fire: jets that lean apart, each its own height, ragged, let go of from below and torn thin)
  const jets = front ? [[-74, -30, 62, 17], [-38, -12, 46, 15], [30, 9, 40, 14], [70, 27, 66, 17]] : [[-56, -50, 150, 24], [-26, -18, 205, 30], [8, 12, 178, 27], [40, 40, 214, 28], [66, 66, 128, 20]];
  for (let y = -22; y < 240; y++) for (let x = -195; x < 195; x++) {
    let best = -1;
    jets.forEach(([x0, lean, tall, wide], j) => {
      const H = tall * up * (1 + 0.1 * u) * (0.86 + 0.28 * hash(j * 5 + Math.floor(i / 2))), v = Math.max(0, y) / H;
      if (v > 1.05) return;
      const cx = x0 * (0.75 + 0.25 * up) + lean * v * v * 1.15 + 9 * (noise(y / 26 - t * 0.9, j * 9, 2) - 0.5) * (0.4 + v), w = wide * (0.5 + 0.9 * Math.sin(Math.PI * clamp(0.16 + v * 0.7, 0, 1))) * (1 - Math.pow(clamp(v, 0, 1), 2.2)) * (1 - 0.45 * gone);
      const n = noise(x / 11 + j * 7, y / 21 - t * 1.5, 4) * 0.62 + noise(x / 5, y / 9 - t * 2.4, 6) * 0.38, heat = 1 - Math.abs(x - cx) / Math.max(1, w) + (n - 0.5) * 0.95 - gone * (0.55 + 0.9 * (1 - v)) - 0.2 * v;
      if (heat > best) best = heat;
    });
    // (it stands in a round hole, not on a line)
    if (best > 0.02 && y > -Math.sqrt(Math.max(0, 1 - (x / 92) ** 2)) * (front ? 20 : 15) + 7 * noise(x / 8, i, 9) - (front ? 2 : 0)) put(x, (front ? 6 : 2) - y, FIRE[best > 0.86 ? 0 : best > 0.66 ? 1 : best > 0.42 ? 2 : best > 0.22 ? 3 : best > 0.1 ? 4 : 5]);
  }
  // (and the plates of the floor, thrown out in arcs, turning, each with the light of it on the side it came from)
  for (let n = 0; n < 15; n++) {
    const a = (n / 15) * 360 + 20 * hash(n), before = Math.sin(a * D) > 0.1;
    if (before !== front) continue;
    const far = (26 + 10 * hash(n + 20)) + t * (6.5 + 5 * hash(n + 30)), vz = 15 + 9 * hash(n + 40), z = vz * t - 1.45 * t * t + 8, size = (5.5 + 7 * hash(n + 50)) * (z <= 0 ? 0.8 : 1), zz = Math.max(0, z), still = z <= 0 ? 1 : 0;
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

/** THE FIRE RIPPED UP under one who burns: 15 pictures, at its height in the second. */
export const RIP = { n: 15, w: 190, h: 290, ax: 95, ay: 250 };
export function ripPic(i: number): Pic {
  const p = blank(RIP.w, RIP.h, RIP.ax, RIP.ay), put = (x: number, y: number, c: Ink): void => dot(p, Math.round(p.ax + x), Math.round(p.ay + y), c), u = i / (RIP.n - 1);
  const up = [0.55, 0.95, 1.04, 1.06][i] ?? 1.06 + 0.02 * (i - 3), off = smooth((i - 3) / 9), glow = 1 - smooth((i - 6) / 8);
  // (the torn place: a jagged hole longer than broad, his fire down in it, its stone stood up on the far side)
  for (let y = -20; y <= 20; y++) for (let x = -62; x <= 62; x++) {
    const v = Math.abs(x) / 58, line = 5 * (noise(x / 9 + 30, 1, 3) - 0.5), half = (13 * Math.pow(Math.max(0, 1 - v), 0.7) + 3.5 * (noise(x / 5, 8, 2) - 0.5)) * Math.min(1, 0.7 + i * 0.3) * (0.45 + 0.55 * glow), e = half - Math.abs(y - line);
    if (v >= 1 || half < 0.6 || e < 0) { if (v < 0.9 && half > 2 && e > -1.6 && glow > 0.25) put(x, y, ROCK[y < line ? 0 : 3]); continue; }
    put(x, y, glow < 0.15 ? CRACK_INK[1] as unknown as Ink : e < 2 ? FIRE[glow > 0.5 ? 5 : 6] : FIRE[clamp(Math.round((1 - glow) * 6 + 3 * noise(x / 6, y / 4 + i, 5) - 0.6), 0, 6)]);
  }
  // (four tongues, hooked the same way as by one claw)
  const T = [[-33, 120, 13, 20], [-12, 172, 17, 26], [11, 192, 18, 30], [33, 138, 14, 24]];
  for (let y = 0; y < 235; y++) for (let x = -92; x < 92; x++) {
    let best = -1;
    T.forEach(([x0, tall, wide, hook], j) => {
      const H = tall * up, v = y / H, low = off * (0.72 + 0.2 * hash(j + 3));
      if (v > 1 || v < low - 0.05) return;
      const cx = x0 * (1 - 0.28 * v) + hook * Math.pow(v, 2.4) * 1.7 - 9 * v + 6 * (noise(y / 24 - i * 0.8, j * 9, 2) - 0.5), e = (v - low) / Math.max(0.05, 1 - low), w = wide * (0.95 - 0.1 * v) * Math.pow(1 - clamp(v, 0, 1), 0.55) * (off > 0 ? Math.pow(clamp(e * 2.6, 0, 1), 0.7) : 1) * (1 - 0.4 * u);
      const n = noise(x / 8 + j * 7, y / 19 - i * 1.3, 4) * 0.6 + noise(x / 4, y / 8 - i * 2.2, 6) * 0.4, heat = 1.06 - Math.abs(x - cx) / Math.max(0.8, w) + (n - 0.5) * 0.8 - Math.pow(u, 1.5) * 1.05;
      if (heat > best) best = heat;
    });
    if (best > 0.04) put(x, -y, FIRE[best > 0.88 ? 0 : best > 0.68 ? 1 : best > 0.42 ? 2 : best > 0.22 ? 3 : best > 0.1 ? 4 : 5]);
  }
  // (stones flung up with it)
  for (let n = 0; n < 7; n++) { const a = (hash(n + 90) - 0.5) * 2, X = a * 30 + a * i * 5, z = (11 + 9 * hash(n + 100)) * i - 1.3 * i * i, s = 3 + 3.5 * hash(n + 110); if (z < 0 || u > 0.85) continue; for (let y = -s; y <= s; y++) for (let x = -s; x <= s; x++) if (Math.abs(x * (0.7 + 0.5 * hash(n))) + Math.abs(y) < s) put(X + x, -z + y, ROCK[y < -s * 0.2 ? 0 : x < 0 ? 1 : 3]); }
  return p;
}
