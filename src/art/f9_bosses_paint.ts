// FLOOR 9'S SIDE BOSSES: WHAT THEIR BLOWS THROW ABOUT, PAINTED (the enemy's pink and gold, FLAME; the mist's pale), on a picture of
// the figures' own size and in their own camera: the warnings laid on the ground (rings, arcs, lanes), the ground broken (cracks,
// shockwaves, dust, chips of stone, rock thrust up), the blows' bursts and smears and after-images and speed lines, the rage's fire,
// the mist's clouds and puffs. First painted for his films (tools/f9_bosses_film.ts, docs/mockups/f9_side_bosses/README.md); the
// game's pictures of them are painted with the same (art/f9_bosses_art.ts, art/f9_bosses_fx.ts), behind F9_LAIRS, on at his yes of 14 Nov 2026.

import { Px } from '../engine/px';
import { hash } from './kit';
import { FLAME } from './mkit';
import type { V3 } from './skeleton';

/** Where a point of a figure's ground is on the picture: its own lengths forward, to its left, up. */
export type Pr = (f: number, l: number, u: number) => readonly number[];

/**
 * WHERE THE GRAIN IS MEASURED FROM (CUT PICTURES, 23 Dec 2026): what thins or speckles here does it by where a dot is on the picture.
 * A figure given more room on its canvas (`withRoom`: how many dots more on its left and its top, by eights, the thinning's own
 * pattern) is painted inside its old canvas to the dot as it was. None given, as it has always been.
 */
let GX = 0;
let GY = 0;
export function withRoom<T>(left: number, top: number, paint: () => T): T {
  const [x, y] = [GX, GY];
  GX = left;
  GY = top;
  try {
    return paint();
  } finally {
    GX = x;
    GY = y;
  }
}

/** A pixel set if it is on the picture. */
export const put = (px: Px, x: number, y: number, c: string): void => {
  const X = Math.round(x);
  const Y = Math.round(y);
  if (X >= 0 && Y >= 0 && X < px.w && Y < px.h) px.set(X, Y, c);
};

/** A line of pixels, `w` thick, every pixel `keep(k)` says (0..1 along it). */
export function line(px: Px, a: readonly number[], b: readonly number[], c: string, w = 1, keep: (k: number) => boolean = () => true): void {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    if (!keep(k)) continue;
    const x = a[0] + (b[0] - a[0]) * k;
    const y = a[1] + (b[1] - a[1]) * k;
    for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < w; dy++) put(px, x + dx - (w >> 1), y + dy - (w >> 1), c);
  }
}

/** A WARNING RING on the ground where a blow will land: dashed pink, a faint dither inside. */
export function warnRing(px: Px, pr: Pr, cf: number, cl: number, r: number, t: number): void {
  const n = 48;
  for (let i = 0; i < n; i++) {
    if ((i + Math.floor(t * 10)) % 3 === 2) continue;
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    line(px, pr(cf + Math.cos(a0) * r, cl + Math.sin(a0) * r, 0), pr(cf + Math.cos(a1) * r, cl + Math.sin(a1) * r, 0), FLAME[2], 2);
  }
  // (a faint pink inside it)
  const c = pr(cf, cl, 0);
  const e = pr(cf + r, cl, 0);
  const R = Math.hypot(e[0] - c[0], e[1] - c[1]) + 6;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    if ((Math.round(c[0] + x) + Math.round(c[1] + y)) % 3 !== 0 || Math.round(c[1] + y) % 2) continue;
    const [ff, ll] = invGround(pr, c[0] + x, c[1] + y);
    if (Math.hypot(ff - cf, ll - cl) < r) put(px, c[0] + x, c[1] + y, FLAME[1]);
  }
}

/** A WARNING ARC on the ground (a claw's sweep): its curved edges and its ends dashed pink, from angle `a0` to `a1` round (cf, cl), `r0` to `r1` out. */
export function warnArc(px: Px, pr: Pr, cf: number, cl: number, r0: number, r1: number, a0: number, a1: number, t: number): void {
  const n = 30;
  for (const r of [r0, r1]) for (let i = 0; i < n; i++) {
    if ((i + Math.floor(t * 10)) % 3 === 2) continue;
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    line(px, pr(cf + Math.cos(u) * r, cl + Math.sin(u) * r, 0), pr(cf + Math.cos(v) * r, cl + Math.sin(v) * r, 0), FLAME[2], 2);
  }
  for (const a of [a0, a1]) line(px, pr(cf + Math.cos(a) * r0, cl + Math.sin(a) * r0, 0), pr(cf + Math.cos(a) * r1, cl + Math.sin(a) * r1, 0), FLAME[2], 2);
  const c = pr(cf, cl, 0);
  for (let y = -80; y <= 80; y++) for (let x = -120; x <= 120; x++) {
    if ((Math.round(c[0] + x) + Math.round(c[1] + y)) % 3 !== 0 || Math.round(c[1] + y) % 2) continue;
    const [ff, ll] = invGround(pr, c[0] + x, c[1] + y);
    const r = Math.hypot(ff - cf, ll - cl);
    const a = Math.atan2(ll - cl, ff - cf);
    if (r > r0 && r < r1 && a > a0 && a < a1) put(px, c[0] + x, c[1] + y, FLAME[1]);
  }
}

/** A WARNING LANE on the ground: its edges dashed pink, its middle a faint pink dither. */
export function warnLane(px: Px, pr: Pr, f0: number, f1: number, l: number, half: number, t: number): void {
  for (const s of [-1, 1]) line(px, pr(f0, l + s * half, 0), pr(f1, l + s * half, 0), FLAME[2], 2, (k) => Math.floor(k * (f1 - f0) / 5 - t * 8) % 2 === 0);
  line(px, pr(f1, l - half, 0), pr(f1, l + half, 0), FLAME[2], 2);
  const a = pr(f0, l - half, 0);
  const b = pr(f1, l + half, 0);
  for (let y = Math.min(a[1], b[1]) - 40; y < Math.max(a[1], b[1]) + 40; y++) {
    for (let x = Math.min(a[0], b[0]) - 40; x < Math.max(a[0], b[0]) + 40; x++) {
      if ((x + y) % 3 !== 0 || y % 2) continue;
      // (inside the lane: by the ground point under this pixel)
      const [ff, ll] = invGround(pr, x, y);
      if (ff > f0 && ff < f1 && Math.abs(ll - l) < half) put(px, x, y, FLAME[1]);
    }
  }
}

/** Which ground point (f, l) is under a pixel, by the projection of two steps along the ground. */
export function invGround(pr: Pr, x: number, y: number): [number, number] {
  const o = pr(0, 0, 0);
  const ef = pr(1, 0, 0);
  const el = pr(0, 1, 0);
  const a = ef[0] - o[0];
  const b = el[0] - o[0];
  const c = ef[1] - o[1];
  const d = el[1] - o[1];
  const det = a * d - b * c || 1;
  const X = x - o[0];
  const Y = y - o[1];
  return [(X * d - b * Y) / det, (a * Y - c * X) / det];
}

/** A SHOCKWAVE along the ground from where a blow landed, `k` 0..1 of its life. */
export function shock(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number): void {
  if (k <= 0 || k >= 1) return;
  const r = R * (1 - (1 - k) ** 2);
  const n = 64;
  for (let i = 0; i < n; i++) {
    if (k > 0.5 && hash(i, Math.floor(k * 20), 9201) < (k - 0.5) * 1.6) continue;
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    line(px, pr(cf + Math.cos(a0) * r, cl + Math.sin(a0) * r, 0), pr(cf + Math.cos(a1) * r, cl + Math.sin(a1) * r, 0), k < 0.4 ? FLAME[4] : FLAME[3], 2);
    line(px, pr(cf + Math.cos(a0) * r * 0.9, cl + Math.sin(a0) * r * 0.9, 0), pr(cf + Math.cos(a1) * r * 0.9, cl + Math.sin(a1) * r * 0.9, 0), FLAME[2]);
  }
}

/** DUST thrown up where something struck the ground, billowing out and settling, `k` 0..1. */
export function dust(px: Px, pr: Pr, cf: number, cl: number, k: number, seed: number, n = 10, R = 26): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const d = R * (0.3 + 0.7 * hash(i, 2, seed)) * Math.sqrt(k);
    const c = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, 6 + 14 * k * hash(i, 3, seed));
    const r = 3 + 7 * k;
    for (let y = -r; y <= r; y++) for (let x = -r * 1.4; x <= r * 1.4; x++) {
      const q = Math.hypot(x / 1.4, y) / r;
      if (q > 1) continue;
      if ((Math.round(c[0] + x) + Math.round(c[1] + y)) % 2 && k > 0.35) continue;
      if (hash(Math.round(c[0] + x) - GX, Math.round(c[1] + y) - GY, seed + i) < k * 0.9 + q * 0.3) continue;
      put(px, c[0] + x, c[1] + y, DUST[q < 0.5 ? 3 : 2]);
    }
  }
}

/** CHIPS OF EARTH AND STONE flung up from where a blow landed, falling back, `t` seconds after. */
export function chips(px: Px, pr: Pr, cf: number, cl: number, t: number, seed: number, n = 12): void {
  if (t < 0 || t > 0.9) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const v = 30 + 50 * hash(i, 2, seed);
    const vz = 60 + 90 * hash(i, 3, seed);
    const u = vz * t - 260 * t * t;
    if (u < 0) continue;
    const c = pr(cf + Math.cos(a) * v * t, cl + Math.sin(a) * v * t, u);
    const s = 1 + (i % 2);
    for (let y = 0; y < s; y++) for (let x = 0; x < s + 1; x++) put(px, c[0] + x, c[1] + y, ROCK[1 + ((i + x) % 3)]);
  }
}

/** A CRACK run out along the ground from (f0, l), as far as `k` of `long`, its glow fading after `fade`: jagged, branching, glowing pink and gold in its depths, shards of rock thrust up along it. */
export function crack(px: Px, pr: Pr, f0: number, l: number, long: number, k: number, fade: number, seed: number): void {
  if (k <= 0) return;
  const n = 40;
  let prev = pr(f0, l, 0);
  const glow = Math.max(0, 1 - fade);
  for (let i = 1; i <= n * Math.min(1, k); i++) {
    const f = f0 + (i / n) * long;
    const j = (hash(i, 1, seed) - 0.5) * 7 + Math.sin(i * 0.9 + seed) * 3;
    const p = pr(f, l + j, 0);
    line(px, prev, p, '#140c10', 4);
    if (glow > 0) line(px, prev, p, hash(i, 2, seed) < glow * 0.9 ? (i % 3 ? FLAME[2] : FLAME[3]) : '#2a1420', 2);
    // (branches)
    if (i % 6 === 3) {
      const s = hash(i, 3, seed) < 0.5 ? -1 : 1;
      line(px, p, pr(f + 6, l + j + s * 9, 0), '#140c10', 2);
    }
    // (shards of rock thrust up along it, as it passes)
    if (i % 4 === 0) {
      const age = k * n - i;
      const up = Math.min(1, age / 3) * (8 + 9 * hash(i, 4, seed));
      if (up > 0) {
        const base = pr(f, l + j + (hash(i, 5, seed) - 0.5) * 6, 0);
        for (let y = 0; y < up; y++) {
          const w = Math.max(1, Math.round((1 - y / up) * 3));
          for (let x = -w; x <= w; x++) put(px, base[0] + x, base[1] - y, x < 0 ? ROCK[3] : x > 0 ? ROCK[1] : ROCK[2]);
        }
      }
    }
    prev = p;
  }
}

/** ARCS from a point, spreading as `k` goes 0..1 (a roar, a howl): pink and gold, `dir` the way they go (radians in the picture). */
export function arcs(px: Px, x: number, y: number, k: number, dir: number, spread: number, n: number, ramp: readonly string[]): void {
  for (let j = 0; j < n; j++) {
    const kk = (k * 1.4 - j * 0.22);
    if (kk <= 0 || kk >= 1) continue;
    const r = 8 + 60 * kk;
    for (let i = -20; i <= 20; i++) {
      const a = dir + (i / 20) * spread;
      if (hash(i, j, 9301) < kk * 0.6) continue;
      const cc = kk < 0.4 ? ramp[ramp.length - 1] : ramp[ramp.length - 2];
      put(px, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, cc);
      put(px, x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1) * 0.7, ramp[ramp.length - 3]);
    }
  }
}

/** A CLAW'S OR A BITE'S SWEEP: a crescent along an arc (picture), its trailing end thin, fading by `k`. */
export function slash(px: Px, x: number, y: number, r: number, a0: number, a1: number, k: number, ramp: readonly string[], w = 3): void {
  if (k <= 0 || k >= 1) return;
  const n = Math.ceil(Math.abs(a1 - a0) * r);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (t > Math.min(1, k * 2.2)) break;
    if (t < k * 1.2 - 0.2) continue;
    const a = a0 + (a1 - a0) * t;
    const th = Math.max(1, Math.round(w * Math.sin(t * Math.PI)));
    for (let d = 0; d < th; d++) put(px, x + Math.cos(a) * (r - d), y + Math.sin(a) * (r - d), d === 0 ? ramp[ramp.length - 1] : ramp[ramp.length - 2]);
  }
}

/** A STAR OF A HIT on someone struck. */
export function hit(px: Px, x: number, y: number, k: number): void {
  if (k <= 0 || k >= 1) return;
  const r = 4 + 10 * k;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    line(px, [x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3], [x + Math.cos(a) * r * (i % 2 ? 0.6 : 1), y + Math.sin(a) * r * (i % 2 ? 0.6 : 1)], k < 0.5 ? FLAME[4] : FLAME[3]);
  }
}

/** THE RAGE ON HIM: pink and gold flames licking up off his outline, flickering (`f` the frame). */
export function rage(px: Px, body: Px, f: number, amt: number, ox = 0, oy = 0): void {
  if (amt <= 0) return;
  const a = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < body.w && y < body.h && body.d[(y * body.w + x) * 4 + 3] > 0;
  for (let y = 1; y < body.h - 1; y++) {
    for (let x = 1; x < body.w - 1; x++) {
      if (!a(x, y) || a(x, y - 1)) continue;
      if (hash(x - GX, y - GY + Math.floor(f / 2) * 7, 9401) > amt * 0.9) continue;
      const tall = 3 + Math.floor(hash(x - GX, Math.floor(f / 2), 9403) * 8);
      for (let k = 1; k <= tall; k++) {
        if (a(x, y - k)) break;
        put(px, ox + x + Math.round(Math.sin((y - GY - k + f) * 0.7) * 0.6), oy + y - k, k < tall * 0.4 ? FLAME[3] : k < tall * 0.8 ? FLAME[2] : FLAME[1]);
      }
    }
  }
  // (a glow of it all round him: a dither of pink just outside his outline)
  for (let y = 2; y < body.h - 2; y++) {
    for (let x = 2; x < body.w - 2; x++) {
      if (a(x, y) || (x + y + f) % 2) continue;
      if (a(x - 2, y) || a(x + 2, y) || a(x, y - 2) || a(x, y + 2)) if (hash(x - GX, y - GY, 9405 + (f >> 2)) < amt * 0.8) put(px, ox + x, oy + y, FLAME[1]);
    }
  }
}

/** THE MIST CLOUD: billowing out round (cf, cl) to `R`, `k` 0..1 as it grows, thick; churning by `t`; pink glints in it where it hurts. */
export function mistCloud(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number, t: number, thin: number): void {
  if (k <= 0) return;
  const c = pr(cf, cl, 18);
  const e = pr(cf + R * k, cl, 18);
  const rx = Math.abs(e[0] - c[0]) * 1.3 + 4;
  const ry = rx * 0.62;
  for (let y = Math.floor(c[1] - ry * 1.4); y < c[1] + ry; y++) {
    for (let x = Math.floor(c[0] - rx); x < c[0] + rx; x++) {
      const q = Math.hypot((x - c[0]) / rx, (y - c[1]) / ry);
      // (soft billows rolling through it, drifting: smooth noise at two sizes, never a pattern)
      const swirl = 0.62 * vnoise((x - GX) / 22 + t * 0.5, (y - GY) / 13 - t * 0.2, 9501) + 0.38 * vnoise((x - GX) / 9 - t * 0.7, (y - GY) / 6 + t * 0.3, 9502);
      const d = (1 - q) * 1.6 + (swirl - 0.5) * 0.5 - thin;
      if (d <= 0) continue;
      const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)];
      if (Math.min(0.9, d) * 16 < B + 0.5) continue;
      put(px, x, y, swirl > 0.75 ? MIST[4] : swirl > 0.35 ? MIST[3] : MIST[2]);
    }
  }
  // (glints in it where it hurts)
  for (let i = 0; i < 16; i++) {
    const ph = (t * 1.7 + hash(i, 1, 9503)) % 1;
    if (ph > 0.35 || thin > 0.6) continue;
    const a = hash(i, 2, 9503) * Math.PI * 2;
    const d = Math.sqrt(hash(i, 3, 9503)) * 0.85;
    const x = c[0] + Math.cos(a) * rx * d;
    const y = c[1] + Math.sin(a) * ry * d;
    put(px, x, y, FLAME[4]);
    put(px, x - 1, y, FLAME[2]);
    put(px, x + 1, y, FLAME[2]);
    put(px, x, y - 1, FLAME[2]);
    put(px, x, y + 1, FLAME[2]);
  }
}

/** AN AFTER-IMAGE of a figure: every other pixel of it, in `ramp`'s pale and its colour, `k` (0..1) of it left. */
export function ghost(px: Px, fig: Px, ramp: readonly string[], k: number, seed: number, ox = 0, oy = 0): void {
  const a = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < fig.w && y < fig.h && fig.d[(y * fig.w + x) * 4 + 3] > 0;
  for (let y = 0; y < fig.h; y++) {
    for (let x = 0; x < fig.w; x++) {
      if (!a(x, y)) continue;
      // (a checker of it, thinning as it fades: the body a step darker, its outline its colour)
      if ((ox + x + oy + y) % 2) continue;
      if (hash((x - GX) >> 2, (y - GY) >> 2, seed) > k * 1.1) continue;
      const edge = !a(x - 2, y) || !a(x + 2, y) || !a(x, y - 2) || !a(x, y + 2);
      put(px, ox + x, oy + y, edge ? ramp[ramp.length - 3] : ramp[Math.max(0, ramp.length - 4)]);
    }
  }
}

/** A SMEAR along a path (picture points, oldest first): thick at its head, thinning to its tail; white at its heart, then `ramp`. */
export function smear(px: Px, path: readonly (readonly number[])[], w: number, ramp: readonly string[], k = 1, inner?: readonly (readonly number[])[]): void {
  // (filled between the arc its head swept and the arc its middle swept, as a crescent: the heart white, then the ramp, its edge the ramp's darker)
  const n = path.length;
  for (let i = 1; i < n; i++) {
    const t = i / (n - 1);
    if (t < 1 - k) continue;
    const o0 = path[i - 1];
    const o1 = path[i];
    const i0 = inner ? inner[i - 1] : o0;
    const i1 = inner ? inner[i] : o1;
    // (filled solid: as many strokes across as it is pixels wide, twice over)
    const steps = Math.max(4, Math.ceil(Math.max(Math.hypot(i0[0] - o0[0], i0[1] - o0[1]), Math.hypot(i1[0] - o1[0], i1[1] - o1[1])) * 2));
    for (let s = 0; s <= steps; s++) {
      const q = s / steps;
      // (thin at the tail, full at the head)
      if (q > 0.2 + 0.8 * t) continue;
      const a = [o0[0] + (i0[0] - o0[0]) * q, o0[1] + (i0[1] - o0[1]) * q];
      const b = [o1[0] + (i1[0] - o1[0]) * q, o1[1] + (i1[1] - o1[1]) * q];
      const c = q < 0.14 ? '#fffaf0' : q < 0.4 ? ramp[ramp.length - 1] : q < 0.7 ? ramp[ramp.length - 2] : ramp[ramp.length - 3];
      line(px, a, b, c, 2);
    }
    void w;
  }
}

/** Points along an arc from `a` round to `b` about `c` (its own lengths), `n` of them, the radius going from one's to the other's. */
export function arcPath(c: V3, a: V3, b: V3, n: number): V3[] {
  const va = [a[0] - c[0], a[1] - c[1], a[2] - c[2]];
  const vb = [b[0] - c[0], b[1] - c[1], b[2] - c[2]];
  const ra = Math.hypot(va[0], va[1], va[2]) || 1;
  const rb = Math.hypot(vb[0], vb[1], vb[2]) || 1;
  const ua = va.map((v) => v / ra);
  const ub = vb.map((v) => v / rb);
  const om = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1] + ua[2] * ub[2])));
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s0 = om < 1e-3 ? 1 - t : Math.sin((1 - t) * om) / Math.sin(om);
    const s1 = om < 1e-3 ? t : Math.sin(t * om) / Math.sin(om);
    const r = ra + (rb - ra) * t;
    out.push([c[0] + (ua[0] * s0 + ub[0] * s1) * r, c[1] + (ua[1] * s0 + ub[1] * s1) * r, c[2] + (ua[2] * s0 + ub[2] * s1) * r]);
  }
  return out;
}

/** SPEED LINES behind something going fast along (vx, vy) (picture), from (x, y). */
export function speedLines(px: Px, x: number, y: number, vx: number, vy: number, n: number, spread: number, seed: number, col: string): void {
  const len = Math.hypot(vx, vy) || 1;
  const ux = vx / len;
  const uy = vy / len;
  for (let i = 0; i < n; i++) {
    const o = (hash(i, 1, seed) - 0.5) * 2 * spread;
    const back = 6 + hash(i, 2, seed) * 30;
    const l = 14 + hash(i, 3, seed) * 36;
    const sx = x - ux * back - uy * o;
    const sy = y - uy * back + ux * o;
    line(px, [sx, sy], [sx - ux * l, sy - uy * l], col);
  }
}

/** THE BURST where a heavy blow lands: a flash and rays thrown out, gold to pink, `k` 0..1 of its blink. */
export function burst(px: Px, x: number, y: number, k: number, size: number, seed: number): void {
  if (k < 0 || k >= 1) return;
  const r0 = size * (0.3 + 0.7 * k);
  // (the flash: a squashed disc, white at its heart)
  for (let j = -r0 * 0.5; j <= r0 * 0.5; j++) for (let i = -r0; i <= r0; i++) {
    const q = Math.hypot(i / r0, j / (r0 * 0.5));
    if (q > 1 - k * 0.6) continue;
    if (k > 0.4 && (Math.round(x + i) + Math.round(y + j)) % 2) continue;
    put(px, x + i, y + j, q < 0.4 ? '#fffaf0' : q < 0.7 ? FLAME[4] : FLAME[3]);
  }
  // (rays)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + hash(i, 1, seed) * 0.4;
    const L = size * (1.2 + hash(i, 2, seed) * 1.4) * (0.4 + k);
    const a0 = L * k * 0.6;
    line(px, [x + Math.cos(a) * a0, y + Math.sin(a) * a0 * 0.6], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6], i % 2 ? FLAME[3] : FLAME[4], k < 0.3 ? 2 : 1);
  }
}

/** EMBERS of the enemy's fire rising off something, `t` the clock, `n` of them in a band `w` wide at (x, y). */
export function embers(px: Px, x: number, y: number, w: number, h: number, t: number, n: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const ph = (t * (0.6 + hash(i, 1, seed) * 0.8) + hash(i, 2, seed)) % 1;
    const ex = x + (hash(i, 3, seed) - 0.5) * w + Math.sin(t * 4 + i) * 3;
    const ey = y - ph * h;
    const c = ph < 0.3 ? FLAME[4] : ph < 0.7 ? FLAME[3] : FLAME[2];
    put(px, ex, ey, c);
    if (ph < 0.5) put(px, ex, ey + 1, FLAME[2]);
  }
}

/** PILLARS OF THE RAGE'S FIRE bursting up round him from the ground, `k` 0..1 of their life, flickering by frame `f`. */
export function flamePillars(px: Px, pr: Pr, cf: number, cl: number, r: number, k: number, f: number): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const b = pr(cf + Math.cos(a) * r, cl + Math.sin(a) * r, 0);
    const tall = (26 + 30 * hash(i, 1, 9901)) * Math.sin(k * Math.PI) * (0.8 + 0.4 * hash(i, f >> 1, 9903));
    for (let y = 0; y < tall; y++) {
      const wv = Math.max(1, Math.round((1 - y / tall) * 5));
      for (let x = -wv; x <= wv; x++) {
        if (hash(Math.round(b[0] + x) - GX, Math.round(b[1] - y) - GY + f, 9905) < y / tall * 0.7) continue;
        put(px, b[0] + x + Math.sin((y + f) * 0.5) * 1.5, b[1] - y, y < tall * 0.3 ? FLAME[4] : y < tall * 0.6 ? FLAME[3] : FLAME[2]);
      }
    }
  }
}

/** SHARDS OF ROCK thrust up out of the ground at (x, y), `up` of their height `tall`. */
export function spike(px: Px, x: number, y: number, tall: number, up: number, lean: number): void {
  const h = tall * up;
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round((1 - j / tall) * tall * 0.28));
    for (let i = -w; i <= w; i++) put(px, x + i + lean * j * 0.15, y - j, i < -w * 0.3 ? ROCK[3] : i > w * 0.4 ? ROCK[1] : ROCK[2]);
  }
  line(px, [x - tall * 0.3, y], [x + tall * 0.3, y], ROCK[0], 2);
}

/** A crack run straight out from (cf, cl) at angle `a` (on the ground), `len` long, `k` of it shown, its glow fading after `fade`. */
export function crackRay(px: Px, pr: Pr, cf: number, cl: number, a: number, len: number, k: number, fade: number, seed: number): void {
  if (k <= 0) return;
  const n = 10;
  let prev = pr(cf, cl, 0);
  for (let i = 1; i <= n * k; i++) {
    const r = (i / n) * len;
    const j = (hash(i, 1, seed) - 0.5) * 0.5;
    const p2 = pr(cf + Math.cos(a + j) * r, cl + Math.sin(a + j) * r, 0);
    line(px, prev, p2, '#1e1218', Math.max(1, 3 - Math.floor(i / 4)));
    if (fade < 1) line(px, prev, p2, hash(i, 2, seed) > fade ? (i < 4 ? FLAME[3] : FLAME[2]) : '#3a1c28', i < 4 ? 2 : 1);
    prev = p2;
  }
}

/** MIST BURSTING out of a point on the ground, `k` 0..1 of its life: a puff thrown up and out, thinning. */
export function mistBurst(px: Px, pr: Pr, cf: number, cl: number, k: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 18; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const r = (10 + 30 * hash(i, 2, seed)) * Math.sqrt(k);
    const c = pr(cf + Math.cos(a) * r, cl + Math.sin(a) * r, 8 + 30 * k * hash(i, 3, seed));
    const s = 2 + 5 * k;
    for (let y = -s; y <= s; y++) for (let x = -s * 1.3; x <= s * 1.3; x++) {
      if (Math.hypot(x / 1.3, y) > s) continue;
      if ((Math.round(c[0] + x) + Math.round(c[1] + y)) % 2 && k > 0.3) continue;
      if (hash(Math.round(c[0] + x) - GX, Math.round(c[1] + y) - GY, seed + i) < k * 0.85) continue;
      put(px, c[0] + x, c[1] + y, k < 0.4 ? MIST[4] : MIST[3]);
    }
  }
}

/** A RING OF MIST blasting out along the ground, `k` 0..1. */
export function mistRing(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number): void {
  if (k <= 0 || k >= 1) return;
  const r = R * (1 - (1 - k) ** 2);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const c = pr(cf + Math.cos(a) * r, cl + Math.sin(a) * r, 6);
    for (let j = 0; j < 4; j++) {
      if (hash(i, j, 9811) < k * 0.8) continue;
      put(px, c[0] + (hash(i, j + 4, 9811) - 0.5) * 6, c[1] - j * 2, j < 2 ? MIST[4] : MIST[3]);
    }
  }
}

/** MOTES OF MIST rising off it (its own embers), in a band `w` wide at (x, y). */
export function embersMist(px: Px, x: number, y: number, w: number, h: number, t: number, n: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const ph = (t * (0.6 + hash(i, 1, seed) * 0.8) + hash(i, 2, seed)) % 1;
    put(px, x + (hash(i, 3, seed) - 0.5) * w + Math.sin(t * 3 + i) * 3, y - ph * h, ph < 0.5 ? MIST[4] : MIST[3]);
  }
}

export const DUST = ['#4a4034', '#6a5c48', '#8a7a60', '#a89878'];

export const ROCK = ['#2e2c2a', '#4a4844', '#6a6862', '#8c8a82'];

export const MIST = ['#4a4664', '#6c688a', '#9692b2', '#c6c2da', '#eeecf8'];

// =================================================================================================
// THE GAME'S OWN, BIG: what the side bosses throw about painted to fill the screen at the phone's size (his word, 14 Nov 2026, of them
// in play: “These animations are boring.  I’m supposed to be looking for insane animations that need to be toned down but I have yet
// to see one issue with something being TOO intense”). Thick, wide, many: never a hairline.

/** A filled ellipse, `rx` by `ry`, in `c`; every other pixel only where `dither`. */
export function blob(px: Px, x: number, y: number, rx: number, ry: number, c: string, dither = false): void {
  for (let j = Math.floor(-ry); j <= ry; j++) {
    const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2));
    for (let i = Math.floor(-w); i <= w; i++) {
      if (dither && (Math.round(x + i) + Math.round(y + j)) % 2) continue;
      put(px, x + i, y + j, c);
    }
  }
}
/** A PUFF OF DUST OR SMOKE, round and shaded: dark under, pale on top; `fade` 0..1 thins it to a dither and to nothing. */
export function puff(px: Px, x: number, y: number, r: number, ramp: readonly string[], fade: number, seed: number): void {
  if (r < 1 || fade >= 1) return;
  for (let j = Math.floor(-r); j <= r; j++) {
    for (let i = Math.floor(-r * 1.15); i <= r * 1.15; i++) {
      const q = Math.hypot(i / 1.15, j) / r;
      if (q > 1) continue;
      const X = Math.round(x + i);
      const Y = Math.round(y + j);
      if (fade > 0 && hash(X - GX, Y - GY, seed) < fade * 1.1 - (1 - q) * 0.2) continue;
      if (fade > 0.45 && (X + Y) % 2) continue;
      // (dust: soft, no rim; its edge a dither thinning out, lit on top, a shade under)
      if (ramp === DUSTY) {
        if (q > 0.62 && ((X + Y) % 2 || hash((X - GX) >> 1, (Y - GY) >> 1, seed + 5) < (q - 0.62) * 2.2)) continue;
        const up = -j / r * 0.7 - i / r * 0.3;
        put(px, X, Y, ramp[up > 0.3 ? 3 : up > -0.25 ? 2 : 1]);
        continue;
      }
      // (mist: soft, a dither thinning to its edge, no rim)
      if (ramp === MISTY) {
        if ((X + Y) % 2 || hash((X - GX) >> 1, (Y - GY) >> 1, seed + 3) < q * q * 0.9) continue;
        put(px, X, Y, ramp[q < 0.5 && -j / r > 0 ? 3 : 2]);
        continue;
      }
      const lit = -j / r * 0.7 - i / r * 0.3;
      const k = q > 0.86 ? 0 : lit > 0.35 ? 3 : lit > -0.1 ? 2 : 1;
      put(px, X, Y, ramp[Math.min(ramp.length - 1, k)]);
    }
  }
}
/** A GREAT SHOCKWAVE rolling out over the ground from (cf, cl) to `R` (its own lengths), `k` 0..1: a thick bright band, a wall of dust riding it. */
export function bigShock(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number, thick: number, seed: number, hot: readonly string[] = SHOCK_HOT, dusty: readonly string[] = DUSTY): void {
  if (k <= 0 || k >= 1) return;
  const r = R * (1 - (1 - k) ** 2.2);
  const band = Math.max(3, thick * (1 - k * 0.6));
  // (as many steps round it as it is pixels round, and more: a solid band, not a string of dots)
  const o = pr(cf, cl, 0);
  const o1 = pr(cf + Math.max(1, r), cl, 0);
  const n = Math.max(64, Math.round(Math.hypot(o1[0] - o[0], o1[1] - o[1]) * Math.PI * 2 * 1.3));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    if (k > 0.55 && hash(Math.floor(i / 6), Math.floor(k * 30), seed) < (k - 0.55) * 2) continue;
    for (let b = 0; b < band; b += 0.7) {
      const rr = r - b;
      if (rr < 0) break;
      const p = pr(cf + Math.cos(a) * rr, cl + Math.sin(a) * rr, 0);
      const q = b / band;
      put(px, p[0], p[1], q < 0.2 ? hot[0] : q < 0.45 ? hot[1] : q < 0.75 ? hot[2] : hot[3]);
    }
  }
  // (the dust it throws up as it goes: puffs riding its front)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + hash(i, 1, seed) * 0.2;
    const p = pr(cf + Math.cos(a) * r * 0.97, cl + Math.sin(a) * r * 0.97, 4 + 10 * k);
    puff(px, p[0], p[1] - 6, 9 + 24 * k * (0.6 + hash(i, 2, seed) * 0.6), dusty, Math.max(0, k * 1.2 - 0.25), seed + i);
  }
}
/** A shockwave's colours, its front to its back: the enemy's fire; the mist's. */
export const SHOCK_HOT = ['#fffaf0', FLAME[4], FLAME[3], FLAME[2]];
export const SHOCK_MIST = ['#ffffff', '#eeecf8', '#c6c2da', FLAME[2]];
/** The mist's puffs, dark to pale. */
export const MISTY = ['#4a4664', '#8a86a8', '#c6c2da', '#f2f0fa'];
/** Dust's colours, dark to pale; stone's. */
export const DUSTY = ['#2e261e', '#6a5a46', '#93806a', '#b8a68a'];
export const STONEY = ['#1e1c1a', '#3e3b37', '#625e57', '#8e897f'];
/** A CRATER where something came down: a dark pit, its rim of broken stone, cracks out from it glowing pink and gold in their depths, far. */
export function crater(px: Px, pr: Pr, cf: number, cl: number, r: number, k: number, fade: number, seed: number, rays = 9): void {
  if (k <= 0) return;
  const glow = Math.max(0, Math.min(1, 1 - fade));
  const R = r * Math.min(1, k * 1.6);
  // (the cracks out from it, thick, jagged, branching, the full length at once)
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + hash(i, 1, seed) * 0.5;
    const long = r * (2.2 + hash(i, 2, seed) * 2.2) * Math.min(1, k * 2.5);
    let prev = pr(cf + Math.cos(a) * R * 0.7, cl + Math.sin(a) * R * 0.7, 0);
    const steps = 14;
    for (let s = 1; s <= steps; s++) {
      const d = R * 0.7 + (long - R * 0.7) * (s / steps);
      const w = (hash(i, s, seed + 1) - 0.5) * r * 0.35;
      const q = pr(cf + Math.cos(a) * d - Math.sin(a) * w, cl + Math.sin(a) * d + Math.cos(a) * w, 0);
      const wide = Math.max(2, Math.round(6 * (1 - s / steps)) + 2);
      line(px, prev, q, '#120a10', wide);
      if (glow > 0 && s < steps) line(px, prev, q, hash(i, s, seed + 2) < glow ? (s % 3 ? FLAME[3] : FLAME[4]) : '#3a1428', Math.max(1, wide - 3));
      if (s % 5 === 2) {
        const sa = a + (hash(i, s, seed + 3) < 0.5 ? -0.9 : 0.9);
        line(px, q, pr(cf + Math.cos(a) * d + Math.cos(sa) * r * 0.8, cl + Math.sin(a) * d + Math.sin(sa) * r * 0.8, 0), '#120a10', 3);
      }
      prev = q;
    }
  }
  // (the pit, dark, its heart glowing as it cools)
  const c = pr(cf, cl, 0);
  const e = pr(cf + R, cl, 0);
  const rx = Math.max(4, Math.abs(e[0] - c[0]) * 1.35);
  blob(px, c[0], c[1], rx, rx * 0.5, '#140c12');
  if (glow > 0) blob(px, c[0], c[1], rx * 0.55, rx * 0.26, glow > 0.5 ? FLAME[2] : FLAME[1], glow < 0.5);
  if (glow > 0.6) blob(px, c[0], c[1], rx * 0.3, rx * 0.14, FLAME[4]);
  // (its rim of broken stone, heaved up)
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + hash(i, 4, seed) * 0.25;
    const p = pr(cf + Math.cos(a) * R * 1.05, cl + Math.sin(a) * R * 1.05, 0);
    const s = 3 + hash(i, 5, seed) * 5;
    blob(px, p[0], p[1] - s * 0.5, s * 1.2, s * 0.8, STONEY[1 + (i % 3)]);
    put(px, p[0] - s * 0.4, p[1] - s, STONEY[3]);
  }
}
/** A GREAT CRACK run out along the ground from (f0, l), `k` of `long` of it run, glowing in its depths till `fade`; slabs of rock heaved up along it. */
export function bigCrack(px: Px, pr: Pr, f0: number, l: number, long: number, k: number, fade: number, seed: number, wide = 10): void {
  if (k <= 0) return;
  const glow = Math.max(0, Math.min(1, 1 - fade));
  const n = 46;
  let prev = pr(f0, l, 0);
  for (let i = 1; i <= n * Math.min(1, k); i++) {
    const f = f0 + (i / n) * long;
    const j = (hash(i, 1, seed) - 0.5) * 9 + Math.sin(i * 0.8 + seed) * 4;
    const p = pr(f, l + j, 0);
    const w = Math.max(3, Math.round(wide * (1 - (i / n) * 0.5)));
    line(px, prev, p, '#120a10', w);
    if (glow > 0) line(px, prev, p, hash(i, 2, seed) < glow ? (i % 3 ? FLAME[3] : FLAME[4]) : '#3a1428', Math.max(1, w - 4));
    if (i % 5 === 2) {
      const s = hash(i, 3, seed) < 0.5 ? -1 : 1;
      line(px, p, pr(f + 10, l + j + s * 16, 0), '#120a10', 3);
      line(px, pr(f + 10, l + j + s * 16, 0), pr(f + 16, l + j + s * 26, 0), '#120a10', 2);
    }
    // (slabs of rock heaved up either side as it runs)
    if (i % 3 === 0) {
      const age = k * n - i;
      const up = Math.min(1, age / 2.5) * (12 + 16 * hash(i, 4, seed));
      if (up > 0) {
        for (const side of [-1, 1]) {
          const base = pr(f, l + j + side * (wide * 0.9 + hash(i, 5, seed) * 6), 0);
          const h = up * (0.6 + 0.4 * hash(i, side + 7, seed));
          for (let y = 0; y < h; y++) {
            const ww = Math.max(1, Math.round((1 - y / h) * (5 + hash(i, 6, seed) * 4)));
            for (let x = -ww; x <= ww; x++) put(px, base[0] + x + side * y * 0.25, base[1] - y, x < -ww * 0.3 ? STONEY[3] : x > ww * 0.4 ? STONEY[1] : STONEY[2]);
          }
        }
      }
    }
    prev = p;
  }
}
/** ROCKS flung up high from where a blow landed, tumbling, each with its shadow on the ground, coming down and bouncing: `t` seconds after. */
export function rocks(px: Px, pr: Pr, cf: number, cl: number, t: number, seed: number, n: number, size: number, reach: number): void {
  if (t < 0 || t > 1.6) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const v = reach * (0.5 + 0.9 * hash(i, 2, seed));
    const vz = 160 + 220 * hash(i, 3, seed);
    const g = 520;
    const land = (2 * vz) / g;
    let u: number;
    let d: number;
    if (t < land) {
      u = vz * t - 0.5 * g * t * t;
      d = v * t;
    } else {
      // (a bounce, lower, then still)
      const t2 = t - land;
      const vz2 = vz * 0.3;
      u = Math.max(0, vz2 * t2 - 0.5 * g * t2 * t2);
      d = v * land + v * 0.3 * Math.min(t2, (2 * vz2) / g);
    }
    const s = size * (0.6 + 1.1 * hash(i, 4, seed));
    const gp = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, 0);
    blob(px, gp[0], gp[1], s * 0.9, s * 0.35, '#0e0a0c', true);
    const p = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, u);
    const spin = t * (6 + 10 * hash(i, 5, seed));
    const w = s * (0.7 + 0.3 * Math.abs(Math.cos(spin)));
    blob(px, p[0], p[1] - s * 0.5, w, s * 0.75, STONEY[1]);
    blob(px, p[0] - w * 0.25, p[1] - s * 0.75, w * 0.6, s * 0.4, STONEY[3]);
    put(px, p[0] + w * 0.4, p[1] - s * 0.2, STONEY[0]);
  }
}
/** A CLOUD OF DUST billowing up and out from (cf, cl) to `R`, `k` 0..1 of its life, `n` great puffs. */
export function plume(px: Px, pr: Pr, cf: number, cl: number, k: number, R: number, seed: number, n = 14, big = 18, ramp: readonly string[] = DUSTY): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const d = R * (0.25 + 0.75 * hash(i, 2, seed)) * Math.sqrt(k);
    const p = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, 8 + 40 * k * hash(i, 3, seed));
    puff(px, p[0], p[1], big * (0.5 + 0.7 * hash(i, 4, seed)) * (0.4 + 0.8 * k), ramp, Math.max(0, k * 1.3 - 0.3), seed + i * 7);
  }
}
/** A GREAT BURST where a heavy blow lands: a blinding disc and thick rays out across the screen, `k` 0..1. */
export function bigBurst(px: Px, x: number, y: number, k: number, size: number, seed: number): void {
  if (k < 0 || k >= 1) return;
  const r0 = size * (0.35 + 0.65 * k);
  blob(px, x, y, r0 * (1 - k * 0.5), r0 * 0.55 * (1 - k * 0.5), k < 0.35 ? '#fffaf0' : FLAME[4], k > 0.5);
  if (k < 0.6) blob(px, x, y, r0 * 0.55 * (1 - k), r0 * 0.3 * (1 - k), '#ffffff');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + hash(i, 1, seed) * 0.3;
    const L = size * (1.8 + hash(i, 2, seed) * 2.2) * (0.5 + k);
    const a0 = L * k * 0.55;
    const w = k < 0.3 ? 6 : k < 0.6 ? 4 : 2;
    line(px, [x + Math.cos(a) * a0, y + Math.sin(a) * a0 * 0.6], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6], i % 2 ? FLAME[3] : '#fffaf0', w);
  }
}
/** RADIAL SPEED LINES out from a point to the screen's edge (a heavy blow: the manga's), `k` 0..1. */
export function radial(px: Px, x: number, y: number, k: number, n: number, from: number, to: number, seed: number, col = '#fffaf0'): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const r0 = from + (to - from) * (0.15 + 0.5 * k) * hash(i, 2, seed);
    const r1 = r0 + (to - from) * (0.25 + 0.35 * hash(i, 3, seed)) * (1 - k * 0.5);
    line(px, [x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7], [x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7], col, i % 3 ? 2 : 3);
  }
}
/** A RING OF FIRE bursting up round (cf, cl) at `R`, `k` 0..1 of its life: tall tongues of the rage's pink and gold, flickering by frame `f`. */
export function fireRing(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number, f: number, n = 18, tall = 90): void {
  if (k <= 0 || k >= 1) return;
  const up = Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) * (k > 0.7 ? (1 - k) / 0.3 : 1);
  // (a wall of fire: tongues fat at the root and running into each other, the white of its heart low in each, its pink at the edges
  // and the tips; the back of the ring first, so its front burns over it)
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => Math.sin((i / n) * Math.PI * 2 + 0.2) - Math.sin((j / n) * Math.PI * 2 + 0.2));
  for (const i of order) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const b = pr(cf + Math.cos(a) * R, cl + Math.sin(a) * R, 0);
    const h = tall * (0.6 + 0.4 * hash(i, 1, 9911)) * up * (0.85 + 0.3 * hash(i, f >> 1, 9913));
    const root = 13 + 7 * hash(i, 2, 9911);
    for (let y = 0; y < h; y++) {
      const v = y / h;
      const w = root * (1 - v) ** 0.8 * (0.85 + 0.15 * Math.sin(y * 0.3 + f));
      const sway = Math.sin((y + f * 3) * 0.12 + i) * 4 * v;
      for (let x = -w; x <= w; x++) {
        const e = Math.abs(x) / Math.max(1, w);
        if (v > 0.55 && hash(Math.round(b[0] + x) - GX, Math.round(b[1] - y) - GY + f, 9915) < (v - 0.55) * 1.6) continue;
        const c = e < 0.3 && v < 0.35 ? '#fff6d0' : e < 0.55 && v < 0.6 ? FLAME[4] : e < 0.8 && v < 0.8 ? FLAME[3] : v < 0.92 ? FLAME[2] : FLAME[1];
        put(px, b[0] + x + sway, b[1] - y, c);
      }
    }
  }
}

/** GOUGES torn in the ground (a claw's), from `a` to `b` round `c` (its own lengths), `n` of them side by side, `k` of the way torn, glowing till `fade`. */
export function gouges(px: Px, pr: Pr, c: V3, a: V3, b: V3, n: number, k: number, fade: number, seed: number): void {
  if (k <= 0) return;
  const glow = Math.max(0, Math.min(1, 1 - fade));
  for (let j = 0; j < n; j++) {
    const off = (j - (n - 1) / 2) * 9;
    const pts = arcPath([c[0], c[1], 0], [a[0] + off * 0.6, a[1] + off, 0], [b[0] - off * 0.4, b[1] + off * 0.5, 0], 22);
    for (let i = 1; i < pts.length; i++) {
      if (i / pts.length > Math.min(1, k)) break;
      const p0 = pr(pts[i - 1][0], pts[i - 1][1], 0);
      const p1 = pr(pts[i][0], pts[i][1], 0);
      const w = Math.max(2, Math.round(7 * Math.sin((i / pts.length) * Math.PI)));
      line(px, p0, p1, '#120a10', w + 2);
      if (glow > 0 && hash(i, j, seed) < glow) line(px, p0, p1, i % 3 ? FLAME[3] : '#fffaf0', Math.max(1, w - 2));
    }
  }
}
/** EYES, pink, burning, in pairs, moving in a cloud round (cf, cl) (its own lengths), `n` pairs, `t` the clock. */
export function eyesIn(px: Px, pr: Pr, cf: number, cl: number, R: number, n: number, t: number, seed: number): void {
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2 + t * (0.6 + hash(i, 2, seed));
    const d = R * (0.25 + 0.7 * hash(i, 3, seed));
    const blink = Math.sin(t * 3 + i * 1.7) > -0.7;
    if (!blink) continue;
    const c = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, 30 + 20 * hash(i, 4, seed));
    for (const dx of [0, 10]) {
      blob(px, c[0] + dx, c[1], 6, 3.5, FLAME[1], true);
      blob(px, c[0] + dx, c[1], 3.5, 2.2, FLAME[2]);
      blob(px, c[0] + dx, c[1], 1.6, 1, FLAME[4]);
    }
  }
}

/** Smooth noise, 0..1, of a point (bilinear between the corners of its cell, eased). */
export function vnoise(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0, seed);
  const b = hash(x0 + 1, y0, seed);
  const c = hash(x0, y0 + 1, seed);
  const d = hash(x0 + 1, y0 + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// =================================================================================================
// EACH BLOW ITS OWN: his word, 14 Nov 2026: “you have the same impact art for a big front paw stomp as a minion being raised from the
// mist.  these are two completely different things.” So no burst and no shock ring shared between them: the wolf's blows splash and
// snap and tear its mist; its wolves rise out of mist; the chieftain's break the earth, blow its dust flat, and swing.

const smooth = (a: number, b: number, x: number): number => {
  const q = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return q * q * (3 - 2 * q);
};
const MIST_DROP = ['#6c688a', '#9692b2', '#c6c2da', '#eeecf8'];

/** THINGS FLUNG: `n` of them thrown from (f, l) its own lengths, about the way `ang` (radians, its own ground: 0 forward, + to its
 * left) and `spread` either side of it, `t` seconds since; each a drop of mist with its streak, or a clod of earth; landing, a splat. */
export function flung(px: Px, pr: Pr, f: number, l: number, ang: number, spread: number, t: number, n: number, speed: number, seed: number, kind: 'mist' | 'dirt'): void {
  if (t < 0 || t > 1.3) return;
  const g = 560;
  for (let i = 0; i < n; i++) {
    const a = ang + (hash(i, 1, seed) * 2 - 1) * spread;
    const v = speed * (0.45 + 0.75 * hash(i, 2, seed));
    const vz = 90 + 170 * hash(i, 3, seed);
    const land = (2 * vz) / g;
    const at = (q: number): readonly number[] => pr(f + Math.cos(a) * v * Math.min(q, land), l + Math.sin(a) * v * Math.min(q, land), Math.max(0, vz * q - 0.5 * g * q * q));
    const s = (kind === 'mist' ? 2 : 3) + 2.5 * hash(i, 4, seed);
    if (t < land) {
      const p = at(t);
      const q = at(Math.max(0, t - 0.05));
      if (kind === 'mist') {
        line(px, q, p, MIST_DROP[1], 2);
        blob(px, p[0], p[1], s, s * 0.8, MIST_DROP[2]);
        blob(px, p[0] - s * 0.3, p[1] - s * 0.3, s * 0.45, s * 0.4, MIST_DROP[3]);
      } else {
        blob(px, p[0], p[1], s, s * 0.8, DUSTY[1]);
        blob(px, p[0] - s * 0.3, p[1] - s * 0.3, s * 0.5, s * 0.4, DUSTY[3]);
        put(px, p[0] + s * 0.4, p[1] + s * 0.3, DUSTY[0]);
      }
    } else {
      // (landed: a splat of it on the ground, drying away)
      const fade = (t - land) / 0.6;
      if (fade >= 1) continue;
      const p = at(land);
      const c = kind === 'mist' ? MIST_DROP[1] : DUSTY[1];
      for (let j = -s * 1.4; j <= s * 1.4; j++) for (let k = -s * 0.5; k <= s * 0.5; k++) {
        if ((j / (s * 1.4)) ** 2 + (k / (s * 0.5)) ** 2 > 1 || hash(Math.round(p[0] + j) - GX, Math.round(p[1] + k) - GY, seed) < fade) continue;
        put(px, p[0] + j, p[1] + k, c);
      }
    }
  }
}

/** MIST SPLASHED UP where something came down hard into it, as water would: a crown of it thrown up in a ring round (cf, cl) and
 * slumping, drops of it flung out in arcs, and a skirt of it rolling out low over the ground to `R`; `t` seconds since. */
export function mistSplash(px: Px, pr: Pr, cf: number, cl: number, t: number, R: number, seed: number, n = 16): void {
  if (t < 0 || t > 1.5) return;
  // (the skirt: low, soft, rolling out and thinning)
  const k = t / 1.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + hash(i, 1, seed + 1) * 0.3;
    const d = R * (0.25 + 0.75 * Math.sqrt(k)) * (0.85 + 0.25 * hash(i, 2, seed + 1));
    const p = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, 3);
    puff(px, p[0], p[1], 6 + 9 * Math.sqrt(k), MISTY, Math.max(0, k * 1.3 - 0.25), seed + 11 + i);
  }
  // (the crown: thin sheets of it thrown straight up in a ring, leaning out, the back of the ring first)
  if (t < 0.55) {
    const q = t / 0.55;
    const rr = R * (0.16 + 0.12 * q);
    const h = 44 * Math.sin(Math.min(1, q * 1.8) * Math.PI * 0.5) * (1 - 0.7 * q * q);
    const o = pr(cf, cl, 0);
    const m = 20;
    const order = Array.from({ length: m }, (_, i) => i).sort((i, j) => pr(cf + Math.cos((i / m) * 6.283) * rr, cl + Math.sin((i / m) * 6.283) * rr, 0)[1] - pr(cf + Math.cos((j / m) * 6.283) * rr, cl + Math.sin((j / m) * 6.283) * rr, 0)[1]);
    for (const i of order) {
      const a = (i / m) * Math.PI * 2;
      const hh = h * (0.55 + 0.45 * hash(i, 3, seed));
      const b = pr(cf + Math.cos(a) * rr, cl + Math.sin(a) * rr, 0);
      const top = pr(cf + Math.cos(a) * rr * 1.5, cl + Math.sin(a) * rr * 1.5, hh);
      const steps = Math.max(2, Math.ceil(Math.abs(b[1] - top[1])));
      for (let s = 0; s <= steps; s++) {
        const v = s / steps;
        if (q > 0.5 && hash(i, s, seed + 5) < (q - 0.5) * 2) continue;
        const x = b[0] + (top[0] - b[0]) * v;
        const y = b[1] + (top[1] - b[1]) * v;
        const w = Math.max(1, Math.round(3.5 * (1 - v)));
        for (let d = -w; d <= w; d++) put(px, x + d, y, Math.abs(d) < w * 0.5 ? MIST_DROP[3] : MIST_DROP[2]);
      }
      blob(px, top[0], top[1], 2.5, 2.2, MIST_DROP[3]);
    }
    void o;
  }
  flung(px, pr, cf, cl, 0, Math.PI, t, n, R * 1.6, seed + 21, 'mist');
}

/** A PAW'S PRINT stamped into the ground at (cf, cl) (its own lengths), `s` across, its toes the way `ang`: the pad and the four
 * toes driven in deep, the claws' slits before them, the earth heaved up round it and cracked out from it; `k` 0..1 stamped,
 * `fade` 0..1 gone. */
export function pawPrint(px: Px, pr: Pr, cf: number, cl: number, s: number, ang: number, k: number, fade: number, seed: number): void {
  if (k <= 0 || fade >= 1) return;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const at = (u: number, v: number, z = 0): readonly number[] => pr(cf + u * ca - v * sa, cl + u * sa + v * ca, z);
  const pads: readonly [number, number, number, number][] = [
    [0, 0, s * 0.42, s * 0.5],
    [s * 0.62, s * 0.2, s * 0.2, s * 0.17],
    [s * 0.62, -s * 0.2, s * 0.2, s * 0.17],
    [s * 0.42, s * 0.52, s * 0.18, s * 0.15],
    [s * 0.42, -s * 0.52, s * 0.18, s * 0.15],
  ];
  const sz = Math.min(1, k);
  const inside = (u: number, v: number, grow: number): boolean => pads.some(([pu, pv, ru, rv]) => ((u - pu) / (ru * grow * sz)) ** 2 + ((v - pv) / (rv * grow * sz)) ** 2 <= 1);
  // (cracks out from it first, under the earth heaved up)
  const glow = Math.max(0, 1 - fade * 2);
  for (let c = 0; c < 7; c++) {
    let a = hash(c, 1, seed) * Math.PI * 2;
    let u = Math.cos(a) * s * 0.45;
    let v = Math.sin(a) * s * 0.5;
    const L = s * (0.7 + 1.0 * hash(c, 2, seed)) * sz;
    for (let j = 0; j < 4; j++) {
      a += (hash(c, j + 3, seed) - 0.5) * 0.9;
      const u2 = u + Math.cos(a) * L / 4;
      const v2 = v + Math.sin(a) * L / 4;
      if (hash(c, j, seed + 9) >= fade) {
        line(px, at(u, v), at(u2, v2), '#120a10', j < 2 ? 2 : 1);
        if (glow > 0 && j < 2) line(px, at(u, v), at(u2, v2), FLAME[2], 1, (q) => hash(c * 9 + j, Math.round(q * 9), seed) < glow * 0.7);
      }
      u = u2;
      v = v2;
    }
  }
  for (let u = -s * 0.8; u <= s * 1.3; u += 0.45) {
    for (let v = -s * 0.85; v <= s * 0.85; v += 0.45) {
      const deep = inside(u, v, 1);
      const rim = !deep && inside(u, v, 1.35);
      if (!deep && !rim) continue;
      const p = at(u, v);
      if (hash(Math.round(p[0]) - GX, Math.round(p[1]) - GY, seed + 3) < fade) continue;
      put(px, p[0], p[1], deep ? '#140c10' : (v * ca + u * sa) < 0 ? STONEY[3] : STONEY[2]);
    }
  }
  // (the claws' slits, driven in before the toes)
  for (const [pu, pv, ru] of pads.slice(1)) {
    if (hash(Math.round(pu), Math.round(pv), seed) < fade) continue;
    line(px, at(pu + ru * sz, pv), at(pu + ru * sz + s * 0.3 * sz, pv * 1.2), '#120a10', 2);
  }
}

/** FANGS OF MIST SNAPPING SHUT at (x, y) on the picture, `s` across: the jaws open, then slammed shut on what is between them, then
 * gone to wisps; spit flung off them as they meet; `k` 0..1 of its life (shut by 0.3). */
export function fangSnap(px: Px, x: number, y: number, k: number, s: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  const shut = smooth(0, 0.3, k);
  const gap = s * 0.6 * (1 - shut);
  const grow = 1 + 0.25 * Math.max(0, k - 0.3);
  const gone = Math.max(0, (k - 0.35) / 0.65);
  const keep = (X: number, Y: number): boolean => gone <= 0 || hash((Math.round(X) - GX) >> 1, (Math.round(Y) - GY) >> 1, seed) > gone;
  for (const up of [true, false]) {
    const sg = up ? -1 : 1;
    // (the jaw: a curve, its middle drawn back)
    for (let i = -20; i <= 20; i++) {
      const xn = i / 20;
      const X = x + xn * s * grow;
      const Y = y + sg * (gap + s * 0.2 * (1 - xn * xn)) * grow;
      for (let d = 0; d < 3; d++) if (keep(X, Y + sg * d)) put(px, X, Y + sg * d, d ? MIST_DROP[1] : MIST_DROP[2]);
    }
    // (the fangs on it, pointing in: the long ones at the corners)
    for (let j = 0; j < 7; j++) {
      const xn = -0.8 + (j / 6) * 1.6;
      const long = Math.abs(Math.abs(xn) - 0.55) < 0.15 ? 0.42 : 0.22;
      const bx = x + xn * s * grow;
      const by = y + sg * (gap + s * 0.2 * (1 - xn * xn)) * grow;
      const L = s * long * grow;
      const w = s * 0.13 * grow;
      for (let r = 0; r <= L; r++) {
        const half = w * (1 - r / L);
        for (let d = -half; d <= half; d++) {
          const X = bx + d;
          const Y = by - sg * r;
          if (!keep(X, Y)) continue;
          put(px, X, Y, Math.abs(d) > half - 1 ? MIST_DROP[1] : '#f8f6ff');
        }
      }
    }
  }
  // (spit flung off them as they meet)
  if (k > 0.26 && k < 0.85) {
    const q = (k - 0.26) / 0.59;
    for (let i = 0; i < 12; i++) {
      const a = (hash(i, 1, seed + 7) - 0.5) * 1.4 + (i % 2 ? 0 : Math.PI);
      const d = s * (0.4 + 1.6 * q) * (0.6 + 0.6 * hash(i, 2, seed + 7));
      const X = x + Math.cos(a) * d;
      const Y = y + Math.sin(a) * d * 0.6 + 90 * q * q;
      if (hash(i, 3, seed + 7) < q * 0.8) continue;
      blob(px, X, Y, 2, 1.6, MIST_DROP[3]);
      put(px, X - 1, Y - 1, '#ffffff');
    }
  }
}

/** A WOLF RISING OUT OF THE MIST at (cf, cl) (its own lengths), `t` seconds from when it steps out (it begins before): mist seeping
 * up out of the ground into a pool, coiling up from it in a twisting column, two pink eyes kindling in it; then the column
 * unwinding and drifting off as the wolf comes out of it. No blow: nothing bursts. */
export function mistRise(px: Px, pr: Pr, cf: number, cl: number, t: number, seed: number): void {
  if (t < -0.8 || t > 1.2) return;
  const env = smooth(-0.8, -0.35, t) * (1 - smooth(0.35, 1.2, t));
  if (env <= 0) return;
  // (the pool: soft, seeping out, churning)
  const c = pr(cf, cl, 0);
  const e = pr(cf + 30 * (0.6 + 0.4 * smooth(-0.8, 0.2, t)), cl, 0);
  const rx = Math.abs(e[0] - c[0]) + 6;
  const ry = rx * 0.5;
  for (let y = Math.floor(c[1] - ry); y <= c[1] + ry; y++) {
    for (let x = Math.floor(c[0] - rx); x <= c[0] + rx; x++) {
      const q = Math.hypot((x - c[0]) / rx, (y - c[1]) / ry);
      const nz = vnoise((x - GX) / 9 + t * 0.6, (y - GY) / 6 - t * 0.4, seed);
      const d = (1 - q) * 1.5 + (nz - 0.5) * 0.6;
      if (d <= 0 || (x + y) % 2 || hash((x - GX) >> 1, (y - GY) >> 1, seed + 1) > env * Math.min(1, d * 1.4)) continue;
      put(px, x, y, nz > 0.6 ? MIST_DROP[2] : MIST_DROP[1]);
    }
  }
  // (the column: three strands of it coiling up and round, thinning as they rise; spreading out as it unwinds)
  const loose = Math.max(0, t) * 1.6;
  const wisps: { y: number; p: readonly number[]; r: number; f: number }[] = [];
  for (let st = 0; st < 3; st++) {
    for (let j = 0; j < 10; j++) {
      const ph = (t * 0.9 + j / 10 + st * 0.033) % 1;
      const u = 6 + ph * 96;
      const a = st * 2.094 + ph * Math.PI * 3 + t * 5;
      const rad = 18 * (1 - ph * 0.45) * (1 + loose);
      const p = pr(cf + Math.cos(a) * rad, cl + Math.sin(a) * rad, u);
      wisps.push({ y: Math.sin(a), p, r: 9.5 * (1 - ph * 0.5), f: Math.max(0, 1 - env * (1 - ph * 0.8)) });
    }
  }
  wisps.sort((a, b) => a.y - b.y);
  for (const [i, w] of wisps.entries()) puff(px, w.p[0], w.p[1], w.r, MISTY, w.f, seed + 30 + i);
  // (the eyes kindling in it, just before it steps out)
  const eye = smooth(-0.45, -0.1, t) * (1 - smooth(0.15, 0.45, t));
  if (eye > 0) {
    const h = pr(cf, cl, 36);
    for (const dx of [-5, 5]) {
      if (eye > 0.2) blob(px, h[0] + dx, h[1], 5 * eye, 3 * eye, FLAME[1], true);
      blob(px, h[0] + dx, h[1], 3 * eye + 0.5, 2 * eye + 0.5, FLAME[2]);
      if (eye > 0.6) blob(px, h[0] + dx, h[1], 1.5, 1, FLAME[4]);
    }
  }
}

/** A CUT RIGHT THROUGH, along the ground from `f0` to `f1` (its own lengths) at the height `z`: one long hair-thin line laid in an
 * instant, then parting along it, the two edges sliding apart and gone; the mist it went through torn in two and pushed off either
 * side; `t` seconds since. */
export function cutThrough(px: Px, pr: Pr, f0: number, f1: number, z: number, t: number, seed: number): void {
  if (t < 0 || t > 1.0) return;
  const a = pr(f0, 0, z);
  const b = pr(f1, 0, z);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const n = Math.hypot(dx, dy) || 1;
  const nx = -dy / n;
  const ny = dx / n;
  if (t < 0.2) {
    // (the cut: white, hard, its edges pink, tapering to points at its ends)
    const taper = (k: number): boolean => k > 0.03 && k < 0.97;
    line(px, [a[0] + nx * 3, a[1] + ny * 3], [b[0] + nx * 3, b[1] + ny * 3], FLAME[2], 2, taper);
    line(px, [a[0] - nx * 3, a[1] - ny * 3], [b[0] - nx * 3, b[1] - ny * 3], FLAME[2], 2, taper);
    line(px, [a[0] + nx * 1, a[1] + ny * 1], [b[0] + nx * 1, b[1] + ny * 1], '#fff4f8', 2, (k) => k > 0.01 && k < 0.99);
    line(px, a, b, '#ffffff', 2);
  } else if (t < 0.55) {
    // (parting: two edges sliding apart, thinning)
    const q = (t - 0.2) / 0.35;
    const o = 3 + 16 * q;
    for (const sg of [-1, 1]) line(px, [a[0] + nx * o * sg, a[1] + ny * o * sg], [b[0] + nx * o * sg, b[1] + ny * o * sg], q < 0.5 ? '#f2f0fa' : FLAME[2], q < 0.5 ? 2 : 1, (k) => hash(Math.round(k * 80), sg + 3, seed) > q);
  }
  // (the mist torn in two, pushed off either side)
  for (let i = 0; i < 14; i++) {
    const f = f0 + (f1 - f0) * (i + 0.5) / 14;
    const sg = i % 2 ? 1 : -1;
    const l = sg * (6 + 46 * Math.sqrt(t) * (0.7 + 0.5 * hash(i, 1, seed)));
    const p = pr(f, l, z * 0.5 + 6);
    puff(px, p[0], p[1], 7 + 6 * t, MISTY, Math.max(0, t * 1.2 - 0.15), seed + 40 + i);
  }
}

/** THE CLOUD SPINNING: grass and leaves torn up and whirled round in it, bands of mist wound round it, round (cf, cl) to `R`, `t`
 * the clock, `k` 0..1 how much of it there is. */
export function whirl(px: Px, pr: Pr, cf: number, cl: number, R: number, t: number, k: number, seed: number): void {
  if (k <= 0) return;
  // (the funnel: bands of mist wound round it, narrow at the ground, wide above, each band a thick streak whipping round)
  for (let b = 0; b < 7; b++) {
    const h = b / 6;
    const u = 6 + h * 120;
    const d = R * (0.28 + 0.62 * h) * (0.6 + 0.4 * k);
    const a0 = b * 2.4 + t * (9 - h * 3);
    const len = 1.6 + 0.6 * hash(b, 1, seed);
    const n = Math.ceil(d * len * 1.1);
    for (let j = 0; j <= n; j++) {
      const q = j / n;
      if (hash(b, Math.floor(j / 4), seed) > k * 1.2) continue;
      const a = a0 + q * len;
      const p = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, u + Math.sin(q * Math.PI) * 6);
      const th = Math.max(1, Math.round(4 * Math.sin(q * Math.PI)));
      for (let e = 0; e < th; e++) put(px, p[0], p[1] - e, e === 0 ? MIST_DROP[1] : q > 0.6 ? MIST_DROP[3] : MIST_DROP[2]);
    }
  }
  // (the grass and the leaves in it)
  const COLS = ['#4a6a2c', '#7a8a3a', '#6a4a2a', '#9a8a4a'];
  for (let i = 0; i < 54; i++) {
    if (hash(i, 9, seed) > k) continue;
    const d = R * (0.3 + 0.65 * hash(i, 1, seed));
    const a = hash(i, 2, seed) * 6.283 + t * (4 + 4 * hash(i, 3, seed)) * Math.sqrt(R / d);
    const u = 8 + 70 * hash(i, 4, seed) + 12 * Math.sin(t * 3 + i);
    const p = pr(cf + Math.cos(a) * d, cl + Math.sin(a) * d, u);
    const c = COLS[i % 4];
    if (i % 3) {
      const sp = t * 14 + i;
      line(px, p, [p[0] + Math.cos(sp) * 7, p[1] + Math.sin(sp) * 3], c, 2);
    } else {
      blob(px, p[0], p[1], 3.5, 2.2, c);
      put(px, p[0] - 1, p[1] - 1, '#b8c46a');
    }
  }
}

/** ITS ROAR, seen: waves of it out of his mouth at (x, y) on the picture, the way (dx, dy), one after another while he roars (from
 * `t` 0 to `long`), each opening out and thinning: the enemy's pink. */
export function roarWaves(px: Px, x: number, y: number, dx: number, dy: number, t: number, long: number, seed: number): void {
  const base = Math.atan2(dy, dx);
  for (let e = 0; e * 0.13 < long; e++) {
    const w = t - e * 0.13;
    if (w < 0 || w > 0.55) continue;
    const q = w / 0.55;
    const r = 16 + 210 * q ** 0.8;
    const span = 0.75 + 0.25 * q;
    const n = Math.ceil(r * span * 2);
    for (let i = 0; i <= n; i++) {
      const a = base - span + (i / n) * span * 2;
      const edge = Math.abs(i / n - 0.5) * 2;
      if (hash(e, Math.floor(i / 4), seed) < q * 0.7 - (1 - edge) * 0.3) continue;
      const th = Math.max(1, Math.round((8 - 6 * q) * (1 - edge * 0.7)));
      for (let d = 0; d < th; d++) {
        const rr = r - d;
        put(px, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75, d === 0 && q < 0.4 ? '#fff0f4' : d < th / 2 ? FLAME[2] : FLAME[1]);
      }
    }
  }
}

/** HIS ROAR BLOWING THE DUST FLAT: streaks of dust driven out along the ground from round him, pebbles skittering ahead of them, to
 * about `R` (his own lengths), `k` 0..1. */
export function blownFlat(px: Px, pr: Pr, R: number, k: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 40; i++) {
    const a = hash(i, 1, seed) * Math.PI * 2;
    const r0 = 26 + R * 0.75 * k ** 0.6 * (0.6 + 0.5 * hash(i, 2, seed));
    const len = (14 + 22 * hash(i, 3, seed)) * (1 - k * 0.5);
    if (hash(i, 4, seed) < k * 0.9 - 0.2) continue;
    const p0 = pr(Math.cos(a) * r0, Math.sin(a) * r0, 1);
    const p1 = pr(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len), 2);
    line(px, p0, p1, i % 3 ? DUSTY[2] : DUSTY[3], i % 4 ? 1 : 2);
    if (i % 2 === 0) puff(px, p1[0], p1[1] - 2, 3 + 4 * k, DUSTY, Math.max(0, k * 1.2 - 0.1), seed + i);
  }
  for (let i = 0; i < 16; i++) {
    const a = hash(i, 5, seed) * Math.PI * 2;
    const r = 30 + R * k ** 0.7 * (0.7 + 0.5 * hash(i, 6, seed));
    const hop = Math.abs(Math.sin(k * 14 + i)) * 7 * (1 - k);
    const p = pr(Math.cos(a) * r, Math.sin(a) * r, hop);
    blob(px, p[0], p[1], 2.5, 2, STONEY[2]);
    put(px, p[0] - 1, p[1] - 1, STONEY[3]);
  }
}

/** DUST ROLLING OUT LOW OVER THE GROUND from where something heavy came down, to `R` (its own lengths), `k` 0..1: a wall of brown dust
 * hugging the ground, no light in it. */
export function dustRoll(px: Px, pr: Pr, cf: number, cl: number, R: number, k: number, seed: number): void {
  if (k <= 0 || k >= 1) return;
  const r = R * (1 - (1 - k) ** 2.4);
  const m = 30;
  const pts = Array.from({ length: m }, (_, i) => {
    const a = (i / m) * Math.PI * 2 + hash(i, 1, seed) * 0.15;
    return { a, p: pr(cf + Math.cos(a) * r, cl + Math.sin(a) * r, 2 + 4 * hash(i, 2, seed)) };
  }).sort((x, y) => x.p[1] - y.p[1]);
  for (const [i, q] of pts.entries()) puff(px, q.p[0], q.p[1] - 3, (6 + 12 * k) * (0.7 + 0.5 * hash(i, 3, seed)), DUSTY, Math.max(0, k * 1.25 - 0.3), seed + 50 + i);
}
