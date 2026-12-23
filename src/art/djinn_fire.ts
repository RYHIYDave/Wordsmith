// WHAT BURNS ROUND THE FIRE DJINN, and what he throws: flames, gouts of fire that turn to smoke, the cracks under his fists, all in the
// smoke's own bytes (art/djinn_body.ts: 1 + heat * 8 + shade), so that one shader boils them and turns them orange, pink or grey;
// and, in colours of their own, the lamp, the stall, the kettle, the rug, the cage, the wreck (solids of art/oasis_trace.ts).
import { World, box, clamp, egg, hex, look as see, rnd, rod, vn } from './oasis_trace';
import type { Dot, RGB } from './oasis_trace';
import { DYE, WOOD, brass, carpet, plain } from './oasis_pieces';
import { vec } from './djinn_body';
import type { Frame, V } from './djinn_body';

const code = (heat: number, shade: number): number => 1 + clamp(Math.floor(heat), 0, 15) * 8 + clamp(Math.floor(shade), 0, 7);
/** A noise that comes round again every `P` cells of its third way. */
function loop(x: number, y: number, z: number, P: number, s: number): number {
  const zi = Math.floor(z), w0 = z - zi, w = w0 * w0 * (3 - 2 * w0), k = (q: number): number => ((q % P) + P) % P;
  return vn(x, y, s + k(zi) * 31) * (1 - w) + vn(x, y, s + k(zi + 1) * 31) * w;
}

export const FLAME = { w: 128, h: 176, n: 12 };
/** One picture of a standing flame, `t` 0..1 round its loop; `kind` 0 and 1 tall, 2 small. */
export function flame(kind: number, t: number): Uint8Array {
  const { w, h } = FLAME, o = new Uint8Array(w * h), size = kind === 2 ? 0.46 : 1, s = 40 + kind * 7;
  const T = [[0, 0.98, 0.44, 0], [-0.44, 0.62, 0.28, 0.33], [0.42, 0.7, 0.3, 0.6], [-0.18, 0.8, 0.26, 0.8], [0.7, 0.36, 0.19, 0.15], [-0.72, 0.4, 0.2, 0.5]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x + 0.5 - w / 2) / (w * 0.46 * size), foot = 0.085 * Math.sqrt(Math.max(0, 1 - X * X)) + 0.012 * Math.sin(X * 17 + kind), Y = (h - y - 0.5) / (h * 0.94 * size) + foot - 0.085;
    // (its foot is round, as a fire lies on the ground)
    if (Y < 0) continue;
    if (Y > 1.05 || Math.abs(X) > 1.05) continue;
    let best = 0;
    T.forEach(([cx, tall, wide, ph], i) => {
      // each tongue: thick at the foot, whipping, its tip torn off and gone
      const lick = tall * (0.84 + 0.2 * Math.sin((t + ph + kind * 0.21) * Math.PI * 2)), u = Y / lick;
      if (u >= 1) return;
      const whip = (0.05 + 0.24 * u) * Math.sin(u * 4.2 - (t * 2 + ph) * Math.PI * 2 + i) * 0.62;
      const W = wide * (1 - u) ** 0.62 * (0.72 + 0.9 * u * (1 - u) * 1.6) + 0.015;
      const d = 1 - Math.abs(X - cx * (1 - 0.3 * u) - whip) / W;
      best = Math.max(best, d * (1 - 0.25 * u) + 0.0);
    });
    if (best <= 0) continue;
    const n = loop(X * 2.6 + 7 + 0.7 * Math.sin(Y * 7 - t * Math.PI * 4), 2.2, Y * 6 - t * 6, 6, s) - 0.5, m = loop(X * 5.5 + 0.5 * Math.sin(Y * 11), 9.1, Y * 13 - t * 12, 12, s + 3) - 0.5;
    const v = best * 1.25 + n * 1.25 * (0.4 + Y) + m * 0.55 - 0.62 * Y ** 1.5;
    if (v < 0.1) continue;
    o[y * w + x] = code(5.4 + v * 9.4 - (Y < 0.03 ? 3 : 0), 3);
  }
  return o;
}

export const TONGUE = { w: 184, h: 76, n: 6, kinds: 8 };
/** A TONGUE OF FIRE THAT FLIES: long, torn, licking back against its way, hottest at its root, in rags at its tip, black soot after it. It
 *  flies to the picture's right (the game turns it to its own way); `kind` 0 to 7: four sizes, two of each, the last a lantern's; `t` 0..1 its life. */
export function tongue(kind: number, t: number): Uint8Array {
  const { w, h } = TONGUE, o = new Uint8Array(w * h), size = [1, 0.66, 0.4, 0.2][kind >> 1], s = 80 + kind * 13, L = w * 0.95 * size * (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.7 + 0.25) * Math.PI * 0.5)), R = h * 0.46 * size;
  // its strands: where across the root each starts, how far back it reaches, how thick it is, how it whips
  const S = Array.from({ length: 6 }, (_, i) => ({ y: (rnd(i, kind, 21) - 0.5) * 0.95, back: 0.45 + 0.55 * rnd(i, kind, 22), thick: 0.2 + 0.24 * rnd(i, kind, 23), from: 0.34 * rnd(i, kind, 24), whip: 0.2 + 0.45 * rnd(i, kind, 25), ph: rnd(i, kind, 26) * 6.3 }));
  S[0] = { y: 0.05, back: 1, thick: 0.46, from: 0, whip: 0.3, ph: kind };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (w / 2 + (w * 0.95 * size) / 2 - x - 0.5) / L, v = (y + 0.5 - h / 2) / R;
    if (u < 0 || u > 1.05) continue;
    let best = -1;
    for (const q of S) {
      const k = (u - q.from) / (q.back - q.from + 0.05);
      if (k <= 0 || k >= 1) continue;
      const mid = q.y * (1 + 0.7 * k) + q.whip * k * Math.sin(k * 5.2 + q.ph + t * 5), W = q.thick * Math.min(1, k / 0.26) ** 0.8 * (1 - k) ** 0.62 * (1 - 0.35 * t) + 0.012;
      best = Math.max(best, (1 - Math.abs(v - mid) / W) * (1 - 0.35 * k));
    }
    if (best <= 0) continue;
    // torn: the further back and the older, the more of it is holes, long ones, along its way
    const n = vn(u * 7 * size ** 0.4 + kind * 3 - t * 2, v * 3.2 + 9, s), m = vn(u * 17 - t * 5, v * 6.5, s + 1), rag = 0.62 * n + 0.38 * m;
    if (rag < 0.2 + 0.34 * u + 0.36 * t - 0.42 * best) continue;
    const heat = 14.8 - 9.5 * u - 8.5 * t + 4.2 * best + 5 * (n - 0.5);
    if (heat >= 5) o[y * w + x] = code(heat, 1.2 + 4.6 * m);
    // the soot it leaves: black rags at its back, more as it dies
    else if (rag > 0.4 - 0.1 * t) o[y * w + x] = code(Math.max(0, 1 + 2 * (m - 0.4)), 0.5 + 3.4 * m - 1.2 * v * 0.5);
  }
  return o;
}

/** STEAM: a rolling, lumpy heap, lighter at its top, soft at its rim (three steps of thinness: heat 0 whole, 1 half, 2 a breath), thinning and
 *  gone upward. `kind` 0 to 3; `t` 0..1 its life. */
export const PUFF = { w: 128, h: 112, n: 8, kinds: 4 };
export function puff(kind: number, t: number): Uint8Array {
  const { w, h } = PUFF, o = new Uint8Array(w * h), N = 11, grow = 0.62 + 0.38 * Math.min(1, t * 2.2);
  // its lumps: great ones low, small ones rolling up over them
  const L = Array.from({ length: N }, (_, i) => { const u = i / (N - 1), a = rnd(i, kind, 61) * 6.3 + t * (1.2 - 2.4 * (i % 2)); return { x: w / 2 + (rnd(i, kind, 62) - 0.5) * 66 * (1 - 0.35 * u) * grow + 5 * Math.cos(a), y: h * 0.7 - u * 42 * grow - t * 10 + 4 * Math.sin(a), r: (25 - 12 * u + 5 * rnd(i, kind, 63)) * grow }; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let d = 0, sum = 0, lit = 0;
    for (const q of L) {
      const ex = (x + 0.5 - q.x) / q.r, ey = (y + 0.5 - q.y) / (q.r * 0.86), k = 1 - ex * ex - ey * ey;
      if (k > -0.7) { const g = ((k + 0.7) / 1.7) ** 2; d += g; sum += g ** 4; lit += g ** 4 * (-0.8 * ey - 0.35 * ex + 0.3 * k); }
    }
    if (d <= 0.02) continue;
    const n = 0.6 * vn(x / 17 + kind * 7, y / 13 + t * 3, 71) + 0.4 * vn(x / 6, y / 5 + t * 5, 72);
    lit /= sum + 1e-9;
    const e = d + 1.1 * (n - 0.5) - 3.2 * Math.max(0, t - 0.25) ** 1.2 - 0.9 * Math.max(0, y / h - 0.66);
    if (e < 0.2) continue;
    o[y * w + x] = code(e > 0.85 ? 0 : e > 0.5 ? 1 : 2, 2.1 + 3.3 * lit + 2.4 * (1 - y / h) + 1.6 * (n - 0.5));
  }
  return o;
}

export const CRACK = { w: 420, h: 210 };
/** The stones broken under his fists: cracks run out from two places; the hotter, the nearer. */
export function crack(): Uint8Array {
  const { w, h } = CRACK, o = new Uint8Array(w * h);
  const at: number[][] = [];
  for (const [i, c] of [[0, -0.28], [1, 0.28]] as const) for (let k = 0; k < 10; k++) {
    let a = (k / 10) * Math.PI * 2 + rnd(k, i, 9) * 0.5, x: number = c, y = 0;
    const n = 7 + Math.floor(rnd(k, i, 10) * 7);
    for (let j = 0; j < n; j++) { const L = 0.075, X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; at.push([x, y, X, Y, 0.021 * (1 - j / n) + 0.004, j / n]); if (rnd(k * 9 + j, i, 11) > 0.74) { const b = a + 0.9; at.push([X, Y, X + Math.cos(b) * L * 1.5, Y + Math.sin(b) * L * 1.5, 0.007, j / n + 0.2]); } x = X; y = Y; a += (rnd(k * 7 + j, i, 12) - 0.5) * 1.1; }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x + 0.5 - w / 2) / (w / 2), Y = (y + 0.5 - h / 2) / (h / 2);
    let best = 0;
    for (const [ax, ay, bx, by, r, t] of at) { const ux = bx - ax, uy = by - ay, k = clamp(((X - ax) * ux + (Y - ay) * uy) / (ux * ux + uy * uy)), d = Math.hypot(X - ax - ux * k, Y - ay - uy * k); if (d < r) best = Math.max(best, 15 - 8 * t - (d / r) * 3); else if (d < r + 0.012) best = Math.max(best, 1); }
    const pit = Math.min(Math.hypot((X + 0.28) / 0.16, Y / 0.2), Math.hypot((X - 0.28) / 0.16, Y / 0.2));
    if (pit < 1 + 0.3 * (vn(X * 22, Y * 14, 3) - 0.5)) best = Math.max(best, pit < 0.6 ? 14 : 9);
    if (best > 0) o[y * w + x] = code(best, 0);
  }
  return o;
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE THINGS OF THE MARKET, each set down by its own three axes in his measure (art/djinn_body.ts), turned as he is

export interface Set { at: V; F: Frame; k?: number }
type Local = (a: number, b: number, c: number) => number;
export interface Thing { f: Local; r: number; paint: (o: Parameters<typeof brass>[0], a: number, b: number, c: number, x: number, y: number, z: number, nx: number, ny: number, nz: number) => void }

/** Half the stall's length; the palms go under its board at this far out. */
export const STALL = 1.95;
const eaten = (a: number, b: number): number => 0.5 + 0.35 * Math.sin(a * 2.3 + 1) + 0.6 * (vn(a * 2.4, b * 2.4, 7) - 0.5);
export const THINGS: Record<string, Thing> = {
  stall: {
    r: 2.9,
    f: (a, b, c) => {
      const aa = Math.abs(a), bb = Math.abs(b), roof = 2.35 - b * 0.34 - 0.14 * (1 - (a / STALL) ** 2);
      const board = Math.min(box(a, b, c - 0.72, STALL, 0.86, 0.07), box(a, b - 0.74, c - 0.36, STALL * 0.95, 0.05, 0.36), box(a, b + 0.74, c - 0.36, STALL * 0.95, 0.05, 0.36), box(aa - STALL * 0.93, b, c - 0.36, 0.05, 0.76, 0.36), box(a, b, c - 0.03, STALL * 0.95, 0.76, 0.05));
      const posts = Math.max(Math.hypot(aa - STALL * 0.93, bb - 0.78) - 0.075, Math.abs(c - 1.25) - 1.2);
      const cloth = Math.max(Math.abs(c - roof) * 0.85 - 0.045, aa - STALL * 1.12, bb - 1.1, (0.12 - eaten(a, b) - 0.9 * (STALL - a) + 0.55) * 0.5);
      const hem = Math.max(Math.abs(b - 1.1) - 0.04, aa - STALL * 1.12, Math.abs(c - roof + 0.2) - 0.2 - 0.07 * Math.cos(a * 11), (0.6 - 0.9 * (STALL - a)) * 0.5);
      let goods = 9;
      for (let i = 0; i < 7; i++) goods = Math.min(goods, egg(a + 1.45 - i * 0.46, b - 0.28 * (i % 2 ? 1 : -1), c - 0.98, 0.27, 0.27, 0.24));
      return Math.min(board, posts, cloth * 0.9, hem * 0.9, goods) * 0.9;
    },
    paint: (o, a, b, c, x, y, z, nx, ny, nz) => {
      const roof = 2.35 - b * 0.34 - 0.14 * (1 - (a / STALL) ** 2);
      if (c > roof - 0.5 && c > 1.6 && (Math.abs(c - roof) < 0.12 || b > 1.02)) {
        const q = 0.9 * (STALL - a) + eaten(a, b) - 0.67;
        o.two = true; o.lift = 0.26;
        if (q < 0.1) { o.e = hex('#fff0b4'); return; }
        if (q < 0.2) { o.e = hex('#ee7420'); return; }
        o.c = q < 0.42 ? [0.2, 0.11, 0.12] : Math.floor((a + 9) * 1.75) % 2 ? DYE[0] : DYE[3];
        return;
      }
      if (c > 0.8 && c < 1.3 && Math.abs(Math.abs(a) - STALL * 0.93) > 0.1) { const i = Math.round((a + 1.45) / 0.46); if (i % 3 === 0) { brass(o, x, y, z, nx, ny, nz); return; } o.c = i % 3 === 1 ? DYE[1] : DYE[5]; o.lift = 0.12; return; }
      if (Math.abs(b) > 0.7 && c < 0.62) { o.c = Math.floor((a + 9) * 2.2) % 2 ? DYE[2] : DYE[1]; o.lift = 0.1; return; }
      plain(WOOD, 3)(o, x, y, z, nx, ny, nz); if (Math.abs(((a * 1.6 + 9) % 1) - 0.5) > 0.44) o.c = [0.28, 0.18, 0.18]; o.lift = 0.08;
    },
  },
  kettle: {
    r: 1.75,
    f: (a, b, c) => Math.min(egg(a, b, c, 0.95, 0.95, 0.8), Math.max(Math.hypot(a, b) - 0.55, Math.abs(c + 0.74) - 0.1) * 0.8, rod(a, b, c, -0.7, 0, -0.1, -1.22, 0, 0.26, 0.26, 0.16), rod(a, b, c, -1.22, 0, 0.26, -1.42, 0, 0.66, 0.16, 0.11), egg(a, b, c - 0.76, 0.5, 0.5, 0.17), egg(a, b, c - 1.0, 0.14, 0.14, 0.14), Math.max(Math.hypot(Math.hypot(a, c - 0.5) - 0.98, b) - 0.07, 0.42 - c) * 0.9) * 0.9,
    paint: (o, a, b, c, x, y, z, nx, ny, nz) => { brass(o, x, y, z, nx, ny, nz); o.c = Math.abs(c) < 0.05 || Math.abs(c - 0.34) < 0.03 ? [0.6, 0.38, 0.4] : [1.05, 0.72, 0.62]; void a; void b; },
  },
  rug: {
    r: 2.1,
    f: (a, b, c) => { const h = 0.26 * Math.sin(a * 2.3) + 0.14 * Math.sin(b * 3 + a); return Math.max(Math.abs(c - h) * 0.72 - 0.045, Math.abs(a) - 1.7, Math.abs(b) - 1.0) * 0.85; },
    paint: (o, a, b) => { o.two = true; o.lift = 0.2; o.c = Math.abs(a) > 1.58 ? DYE[3] : carpet(b + 1.0, a + 1.6, 2.0, 3.2, 9); },
  },
  cage: {
    r: 1.6,
    f: (a, b, c) => {
      const r = Math.hypot(a, b), dome = c > 0.4 ? Math.sqrt(Math.max(0.0001, 0.82 ** 2 - (c - 0.4) ** 2)) : 0.82, an = Math.atan2(b, a), k = Math.round((an / (Math.PI * 2)) * 14) / 14 * Math.PI * 2;
      const u = r * Math.cos(an - k), v = r * Math.sin(an - k);
      const bars = Math.max(Math.hypot(u - dome, v) * 0.72 - 0.036, Math.abs(c - 0.2) - 1.0);
      return Math.min(bars, Math.hypot(r - 0.82, c + 0.76) - 0.08, Math.hypot(r - 0.82, c - 0.3) - 0.055, Math.max(r - 0.82, Math.abs(c + 0.8) - 0.05), Math.hypot(a, b, c - 1.26) - 0.12, Math.hypot(Math.hypot(a, c - 1.46) - 0.15, b) - 0.04, rod(a, b, c, -0.5, 0, -0.1, 0.5, 0, -0.1, 0.04, 0.04)) * 0.85;
    },
    paint: (o, _a, _b, _c, x, y, z, nx, ny, nz) => brass(o, x, y, z, nx, ny, nz),
  },
  /** a tall clay water jar of the bazaar's, taller than broad, two ears, sweating, brim full; `shard`: what is left of it standing */
  jar: { r: 1.1, f: (a, b, c) => jarShape(a, b, c), paint: (o, a, b, c, x, y, z) => jarPaint(o, a, b, c, x, y, z) },
  shard: {
    r: 0.9,
    f: (a, b, c) => { const an = Math.atan2(b, a), rim = 0.26 + 0.2 * vn(an * 2.4 + 7, 3, 5) + 0.1 * Math.sin(an * 7); const lie = Math.min(...[0.7, 2.4, 4.3, 5.5].map((k, i) => box((a - Math.cos(k) * 0.72) * Math.cos(k * 3) + (b - Math.sin(k) * 0.66) * Math.sin(k * 3), -(a - Math.cos(k) * 0.72) * Math.sin(k * 3) + (b - Math.sin(k) * 0.66) * Math.cos(k * 3), c - 0.05 - 0.03 * i, 0.14 + 0.03 * i, 0.1, 0.035))); return Math.min(Math.max(jarShape(a, b, c), c - rim, -(Math.hypot(a, b) - 0.2 - 0.36 * Math.min(1, c * 2))) * 0.8, lie); },
    paint: (o, a, b, c, x, y, z) => { jarPaint(o, a, b, c, x, y, z); if (Math.hypot(a, b) < 0.3) o.c = [0.2, 0.13, 0.16]; },
  },
  /** the lid of his lamp by itself, as big as he wears it (djinn_body.ts THE LID) */
  lid: {
    r: 1.75,
    f: (a, b, h) => { const R = Math.hypot(a, b), dome = Math.max(egg(a, b, h, 1.0, 0.96, 0.62), -h), hollow = Math.max(egg(a, b, h, 0.9, 0.86, 0.5), -h - 0.2), rim = Math.hypot(Math.max(0, Math.abs(R - 1.02) - 0.07), h) - 0.06; const knob = Math.min(rod(a, b, h, 0, 0, 0.58, 0, 0, 0.78, 0.13, 0.09), egg(a, b, h - 0.92, 0.19, 0.19, 0.17), rod(a, b, h, 0, 0, 1.02, 0.02, 0, 1.2, 0.07, 0.02)); return Math.min(Math.max(dome, -hollow), rim, Math.max(Math.abs(R - 0.56) - 0.05, Math.abs(h - 0.52) - 0.05), knob, Math.max(Math.abs(a - 1.24) - 0.2, Math.abs(b + 0.05) - 0.12, Math.abs(h - 0.02 + 0.4 * (a - 1.1)) - 0.045)) * 0.78; },
    paint: (o, a, b, c, x, y, z, nx, ny, nz) => { brass(o, x, y, z, nx, ny, nz); void a; void b; void c; },
  },
  lamp: {
    r: 1.35,
    f: (a, b, c) => { const G = 1.0; return Math.min(egg(a, b, c - 0.34, 0.5 * G, 0.44, 0.26), Math.max(Math.hypot(a, b) - 0.3 + 0.12 * clamp(c / 0.12), Math.abs(c - 0.06) - 0.07), rod(a, b, c, -0.3, 0, 0.32, -0.72, 0, 0.4, 0.2, 0.14), rod(a, b, c, -0.72, 0, 0.4, -1.0, 0, 0.62, 0.14, 0.09), Math.hypot(Math.hypot(a - 0.58, c - 0.42) - 0.22, b) - 0.055, egg(a, b, c - 0.6, 0.2, 0.2, 0.09), Math.hypot(a, b, c - 0.72) - 0.07) * 0.9; },
    paint: (o, a, b, c) => { o.c = vn(a * 7, b * 7 + c * 6, 4) < 0.4 ? [0.46, 0.45, 0.4] : vn(a * 4, c * 7, 6) > 0.68 ? [0.49, 0.56, 0.47] : [0.68, 0.66, 0.58]; o.lift = 0.18; },
  },
};
function jarShape(a: number, b: number, c: number): number {
  const r = Math.hypot(a, b), t = clamp(c / 1.62), prof = t < 0.62 ? 0.2 + 0.27 * Math.sin((t / 0.62) * Math.PI * 0.62) ** 0.9 : t < 0.86 ? 0.44 - 0.27 * Math.sin(((t - 0.62) / 0.24) * Math.PI * 0.5) : 0.17 + (t - 0.86) * 0.75;
  const ear = Math.max(Math.hypot(Math.hypot(Math.abs(a) - 0.27, c - 1.2) - 0.16, b) - 0.045, 0.2 - Math.abs(a));
  return Math.min(Math.max((r - prof) * 0.75, c - 1.62, -c, -(r - 0.14 + Math.max(0, 1.5 - c) * 9)), ear) * 0.9;
}
function jarPaint(o: Parameters<typeof brass>[0], a: number, b: number, c: number, x: number, y: number, z: number): void {
  const an = Math.atan2(b, a), wet = vn(an * 2.2, c * 0.7, 9) > 0.55 && c < 1.2;
  o.c = Math.abs(c - 0.98) < 0.05 || Math.abs(c - 0.82) < 0.02 ? [0.16, 0.36, 0.56] : c > 0.84 && c < 0.94 && Math.abs(Math.sin(an * 5)) > 0.6 ? [0.88, 0.8, 0.66] : wet ? [0.5, 0.27, 0.24] : vn(x * 8, y * 8 + z * 5, 3) < 0.35 ? [0.68, 0.38, 0.27] : [0.79, 0.46, 0.32];
  o.lift = wet ? 0.2 : 0.12;
}
/** The thing set in his measure: how far a point is from it. */
export function placed(name: string, S: Set): { f: (x: number, y: number, z: number) => number; ball: [V, number] } {
  const T = THINGS[name], k = S.k ?? 1;
  return { ball: [S.at, T.r * k], f: (x, y, z) => { const q = vec.sub([x, y, z], S.at); return T.f(vec.dot(q, S.F[0]) / k, vec.dot(q, S.F[1]) / k, vec.dot(q, S.F[2]) / k) * k; } };
}
/** A picture of it in its own colours: RGBA, cut to its box; x, y from (0, 0, 0) of his measure. */
export function paintThing(name: string, S: Set, yaw: number): { w: number; h: number; x: number; y: number; px: Uint8Array } {
  const T = THINGS[name], k = S.k ?? 1, W = new World(), r = T.r * k, c = Math.cos(yaw), s = Math.sin(yaw), q2 = Math.SQRT1_2;
  const LIFT = 4; // (off the ground, which is not painted)
  const toWorld = (p: V): V => { const u = p[0] * c - p[1] * s, d = p[0] * s + p[1] * c; return [(d + u) * q2, (d - u) * q2, p[2]]; };
  const o = toWorld(S.at), A = S.F.map(toWorld);
  const loc = (x: number, y: number, z: number): V => { const q: V = [x - o[0], y - o[1], z - LIFT]; return [vec.dot(q, A[0]) / k, vec.dot(q, A[1]) / k, vec.dot(q, A[2]) / k]; };
  W.sky = 1.05;
  W.add([o[0] - r, o[1] - r, LIFT - r, o[0] + r, o[1] + r, LIFT + r], (x, y, z) => T.f(...loc(x, y, z)) * k, (m, x, y, z, nx, ny, nz) => T.paint(m, ...loc(x, y, z), x, y, z, nx, ny, nz));
  W.lamp(o[0] + 1.2, o[1] + 1.4, LIFT - 2.2, 7, 1.0, name === 'lamp' || name === 'jar' || name === 'shard' ? 0 : 1).lamp(o[0] - 0.4, o[1] + 2.6, LIFT - 0.4, 6, 0.45, 0);
  W.seal();
  const R = Math.ceil(r * 46) + 3, n = R * 2, X = Math.round((o[0] - o[1]) * 32), Y = Math.round((o[0] + o[1]) * 16 - LIFT * 39.2);
  const px = new Uint8Array(n * n * 4), dep = new Float32Array(n * n), dot: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!see(W, X - R + x, Y - R + y, 5, dot)) continue;
    const i = y * n + x;
    px[i * 4] = Math.min(255, dot.r * 255); px[i * 4 + 1] = Math.min(255, dot.g * 255); px[i * 4 + 2] = Math.min(255, dot.b * 255); px[i * 4 + 3] = 255; dep[i] = dot.t;
  }
  const src = px.slice();
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = y * n + x; if (!src[i * 4 + 3]) continue; for (const j of [i - 1, i + 1, i - n, i + n]) if (!src[j * 4 + 3] || dep[i] - dep[j] > 0.3) { px[i * 4] = src[i * 4] * 0.42 + 8; px[i * 4 + 1] = src[i * 4 + 1] * 0.4 + 5; px[i * 4 + 2] = src[i * 4 + 2] * 0.5 + 16; break; } }
  let x0 = n, y0 = n, x1 = 0, y1 = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (px[(y * n + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) out.set(px.subarray(((y + y0) * n + x0) * 4, ((y + y0) * n + x0 + w) * 4), y * w * 4);
  return { w, h, x: X - R + x0, y: Y - R + y0 + Math.round((LIFT - S.at[2]) * 39.2), px: out };
}
export type { RGB };
