// WHAT THE CLERIC'S IRON LEAVES IN THE AIR AND ON THE FLOOR, of one hand with her (cleric_anew.ts): flat torn pieces, a few tones, no soft edges.
//   THE TRAIL  a sail of fire along the way the iron ran (from its places, two hundred and more a second): white and broad at the iron, its outer edge torn into
//           tongues, gone in a quarter of a second; after it smoke, in rags
//   THE SHIELD  the pane itself is part of her picture (cleric_anew.ts `pane`); here is what leaves it: the torn sheet of light it flings as she shoves it, and
//           the great pieces it goes to when the ward is let go
//   JUDGEMENT  where the iron comes down: the floor breaks up, and a wall of fire walks on from it along the aim
// Everything is painted in her light's own colours (cyan); `COALS` of cleric_anew.ts has the other elements'. Points are the figure's own (x the way she
// faces, y to her left, z up), seen through her side's stage.
import { Px } from '../../engine/px';
import type { Stage } from '../skin';
import { add, len, lerp3, mul, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import type { RGB } from '../anew_solid';
import { ramp7 } from '../anew_solid';
import { COALS, PANE7, paneAt } from './cleric_anew';
import type { Element, Pose } from './cleric_anew';
import { FR, poseOf } from './cleric_moves';
import type { Move } from './cleric_moves';

export const SMOKE = ramp7('#1c1a3a', '#2f2d56', '#4a4a78', '#6f7298', '#9a9fba', '#c4cad8', '#eef2f4');
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const h2 = (x: number, y: number, s = 0): number => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Flat patches of a number, in cells of `w` by `h` dots, their edges broken. */
const patch = (x: number, y: number, w: number, h: number, s: number): number => {
  const X = x / w, Y = y / h, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
};
const put = (p: Px, x: number, y: number, c: RGB, a = 1): void => {
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
  const i = (y * p.w + x) * 4, d = p.d, was = d[i + 3] / 255;
  if (a >= 1 || !was) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(255 * a); return; }
  for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] * (1 - a) + c[k] * a);
  d[i + 3] = Math.max(d[i + 3], Math.round(255 * a));
};
const inside = (P: readonly (readonly [number, number])[], x: number, y: number): boolean => {
  let on = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) on = !on;
  return on;
};
export const poly = (p: Px, P: readonly (readonly [number, number])[], c: RGB, a = 1): void => {
  const x0 = Math.floor(Math.min(...P.map((q) => q[0]))), x1 = Math.ceil(Math.max(...P.map((q) => q[0]))), y0 = Math.floor(Math.min(...P.map((q) => q[1]))), y1 = Math.ceil(Math.max(...P.map((q) => q[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(P, x + 0.5, y + 0.5)) put(p, x, y, c, a);
};
export const line = (p: Px, a: readonly [number, number], b: readonly [number, number], c: RGB, w = 1, al = 1): void => {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  let was = '';
  for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n), y = Math.round(a[1] + ((b[1] - a[1]) * i) / n), k = `${x},${y}`; if (k === was) continue; was = k; for (let q = 0; q < w; q++) put(p, x + (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : q), y + (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? q : 0), c, al); }
};

/** How long the fire behind the iron lasts (s); after it only rags of smoke. */
export const FIRE = 0.25;
/** ... and how long it is at the most (dots): a fast blow draws it no longer. */
export const REACH = 250;
/** Tongues along an edge, `u` dots along the flight: how far each stands out (0 to 1). Steep before, long behind, no two alike. */
const tongues = (u: number): number => {
  let best = 0;
  for (const [every, seed, tall] of [[33, 11, 1], [17, 12, 0.6]] as const) {
    const n = Math.floor(u / every);
    for (const m of [n, n + 1]) {
      // (each begins at a time of its own and lies back from there)
      const from = (m + 0.7 * h2(m, 1, seed)) * every, k = (from - u) / (every * (0.8 + 0.9 * h2(m, 2, seed)));
      if (k >= 0 && k < 1) best = Math.max(best, tall * (0.35 + 0.65 * h2(m, 3, seed)) * (k < 0.14 ? k / 0.14 : ((1 - k) / 0.86) ** 1.5));
    }
  }
  return best;
};
/**
 * WHAT TRAILS FROM HER IRON at a moment of a move: `back` and `front`, what lies behind her and what before (by where the iron was). A sail of fire: white and
 * at its broadest at the iron, its inner edge clean, its outer edge torn into tongues that lie back, thin at its end, gone in a quarter of a second; and
 * after it smoke in single rags with holes in them. `life`: how long the smoke stays (s; none of it if this is no longer than the fire).
 * `before`: the move that led here, if the line comes over from it, and the moment of it that this one's beginning is.
 */
export function smoke(m: Move, t: number, st: Stage, W: number, H: number, o: { life?: number; element?: Element; before?: { m: Move; at: number }; wide?: number; /** (the bake) A path of its own in place of the iron's, and nothing left out of it; its outer side is up. */ path?: (t: number) => V3; /** What it is made of, if not what its colours say. */ kind?: Element } = {}): { back: Px; front: Px } {
  const kind = o.kind ?? o.element ?? 'light', life = o.life ?? 0.42, el = COALS[o.element ?? 'light'], back = new Px(W, H), front = new Px(W, H), step = 1 / 240, wide = o.wide ?? 1;
  const where = (u: number): { p: V3; hub: V3 } | null => {
    if (o.path) return { p: o.path(u), hub: [0, 0, 0] };
    const of = (q: ReturnType<typeof poseOf>): { p: V3; hub: V3 } => ({ p: q.iron, hub: q.s.neck });
    if (u >= 0 || m.loop) return of(poseOf(m, u));
    if (o.before) { const v = o.before.at + u; return v >= 0 || o.before.m.loop ? of(poseOf(o.before.m, v)) : null; }
    return null;
  };
  const N = W * H, age = new Float32Array(N).fill(9), hot = new Float32Array(N), deep = new Uint8Array(N);
  const raw: { x: number; y: number; hx: number; hy: number; z: number; a: number; p: V3 }[] = [];
  for (let a = 0; a <= Math.max(life, FIRE); a += step) { const w = where(t - a); if (!w) break; const q = st.at(w.p), h = st.at(w.hub); raw.push({ x: q[0], y: q[1], hx: h[0], hy: h[1], z: st.near([w.p[0], w.p[1], 20]) < st.near([0, 0, 20]) ? 1 : 0, a, p: w.p }); }
  // (which way it goes there, and which side of it is the outer one)
  let nx0 = 0, ny0 = 0;
  // (how far along its whole flight each place is: what is torn stays where it was torn)
  const run = new Array(raw.length).fill(0);
  for (let i = 1; i < raw.length; i++) run[i] = run[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
  let whole = 0;
  if (o.path) whole = 1000 * t; else for (let u = t, q = raw[0]; u > 0; u -= step) { const r = st.at((where(Math.max(0, u - step)) as { p: V3 }).p); whole += Math.hypot(r[0] - q.x, r[1] - q.y); q = { ...q, x: r[0], y: r[1] }; }
  const line3 = raw.map((q, i) => {
    const b = raw[Math.max(0, i - 4)], n = raw[Math.min(raw.length - 1, i + 4)], dx = b.x - n.x, dy = b.y - n.y, l = Math.hypot(dx, dy) || 1, v = len(sub(b.p, n.p)) / Math.max(step, n.a - b.a);
    let nx = -dy / l, ny = dx / l;
    const outer = o.path ? -ny : nx * (q.x - q.hx) + ny * (q.y - q.hy), far = Math.hypot(q.x - q.hx, q.y - q.hy) || 1;
    // (where the iron flies straight away from her there is no outer side: the one it had)
    if (Math.abs(outer) > 0.35 * far || !(nx0 || ny0) ? outer < 0 : nx * nx0 + ny * ny0 < 0) { nx = -nx; ny = -ny; }
    nx0 = nx; ny0 = ny;
    return { ...q, d: run[i], dx: dx / l, dy: dy / l, nx, ny, fast: clamp((v - 90) / 420) };
  });
  if (kind === 'frost' || kind === 'storm') {
    const now = poseOf(m, t), [ix, iy] = st.at(now.iron), [fx, fy] = st.at(now.s.head), lb = new Px(W, H), lf = new Px(W, H);
    // (the place `d` dots back along the flight; nothing where it is over or the iron was at rest)
    const on = (d: number): (typeof line3)[number] | null => { let i = 0; while (i < line3.length && line3[i].d < d) i++; const q = line3[i]; if (d < 0 || !q || q.a > FIRE || q.fast < 0.06) return null; const w = line3[Math.max(0, i - 1)], u = q.d > w.d ? (d - w.d) / (q.d - w.d) : 1; return { ...q, x: w.x + (q.x - w.x) * u, y: w.y + (q.y - w.y) * u, a: w.a + (q.a - w.a) * u }; };
    const every = kind === 'frost' ? 8 : 13, first = Math.ceil((whole - REACH) / every), last = Math.floor(whole / every), nodes: { q: (typeof line3)[number]; n: number; k: number }[] = [];
    for (let n = first; n <= last; n++) { const d = whole - n * every, q = on(d); if (q) nodes.push({ q, n, k: Math.max(q.a / FIRE, d / REACH) }); }
    if (kind === 'frost') {
      // RIME: a thin pale line with splinters of ice grown on it, outward and lying back; from its middle on it breaks, and the splinters come off it
      for (const [i, { q, n, k }] of nodes.entries()) {
        const p = q.z ? lb : lf, nx = nodes[i + 1];
        if (nx && k < 0.62 && !(k > 0.34 && h2(n, 1, 141) < (k - 0.34) * 2.6)) { const w = k < 0.14 ? 3 : k < 0.36 ? 2 : 1, off = 2.5 * (h2(n, 2, 141) - 0.5), of2 = 2.5 * (h2(n + 1, 2, 141) - 0.5); line(p, [q.x + q.nx * (off + 2), q.y + q.ny * (off + 2)], [nx.q.x + nx.q.nx * (of2 + 2), nx.q.y + nx.q.ny * (of2 + 2)], el[3], w); line(p, [q.x + q.nx * off, q.y + q.ny * off], [nx.q.x + nx.q.nx * of2, nx.q.y + nx.q.ny * of2], el[6], w); }
        for (const side of [1, 1, -1]) {
          const r = (c: number): number => h2(n, c + side * 7, 142);
          if (r(1) < (side > 0 ? 0.12 : 0.55) || k > 0.55 + 0.45 * r(2)) continue;
          const loose = Math.max(0, k - 0.36 - 0.15 * r(3)), L = (side > 0 ? 7 + 11 * r(4) : 4 + 4 * r(4)) * (1 - 0.45 * k) * (0.5 + 0.5 * q.fast) * wide * (k < 0.05 ? 0.6 : 1), g = 0.55 + 0.6 * r(5) + loose * 5 * (r(6) - 0.5), back2 = Math.cos(g), out2 = Math.sin(g) * side;
          const c: [number, number] = [q.x + q.nx * loose * 30 * side * r(7) - q.dx * loose * 6, q.y + q.ny * loose * 30 * side * r(7) + (o.path ? 0 : 26 * loose * loose)], v: [number, number] = [-q.dx * back2 + q.nx * out2, -q.dy * back2 + q.ny * out2], w2 = 1.6 + 1.5 * r(8), T: [number, number] = [c[0] + v[0] * L, c[1] + v[1] * L], A1: [number, number] = [c[0] - v[1] * w2, c[1] + v[0] * w2], A2: [number, number] = [c[0] + v[1] * w2, c[1] - v[0] * w2];
          poly(p, [A1, T, c], el[k < 0.5 ? 5 : 4]); poly(p, [A2, T, c], el[k < 0.3 ? 3 : 2]); line(p, A1, T, el[k < 0.6 ? 6 : 5]);
        }
      }
    } else {
      // A THREAD of lightning: thin, white, thrown from side to side of the way the iron flew, forks torn off it outward; further back it is broken, then gone
      const P = nodes.map(({ q, n, k }) => { const off = (h2(n, 1, 151) * 2 - 1) * (3 + 6 * Math.min(1, k * 4)); return [q.x + q.nx * off, q.y + q.ny * off] as [number, number]; });
      const from = nodes.length ? [ix, iy] as [number, number] : null;
      for (const [more, tone] of [[1.6, 2], [0.8, 4], [0, 6]] as const) nodes.forEach(({ q, n, k }, i) => {
        const p = q.z ? lb : lf, b = i + 1 < P.length ? P[i + 1] : o.path ? null : from;
        const seg = (a: [number, number], z: [number, number], w: number, sd: number): void => { const J = jag(a, z, 2.4, sd, 2), r = Math.max(0.6, w + more); for (let j = 0; j < J.length - 1; j++) line(p, [J[j][0] - r / 2, J[j][1] - r / 2], [J[j + 1][0] - r / 2, J[j + 1][1] - r / 2], el[k > 0.6 ? Math.max(2, tone - 1) : tone], Math.max(1, Math.round(r))); };
        if (b && !(k > 0.45 && h2(n, 2, 151) < (k - 0.35) * 1.5)) seg(P[i], b, 1.9 * (1 - k) + 0.4, n * 7 + 1);
        if (k < 0.75 && h2(n, 3, 151) < 0.5) { const L = (10 + 15 * h2(n, 4, 151)) * (1 - 0.4 * k), sd = h2(n, 5, 151) < 0.8 ? 1 : -1, e: [number, number] = [P[i][0] + q.nx * L * 0.75 * sd - q.dx * L, P[i][1] + q.ny * L * 0.75 * sd - q.dy * L]; seg(P[i], e, 0.4, n * 7 + 2); if (L > 16) seg([(P[i][0] + e[0]) / 2, (P[i][1] + e[1]) / 2], [(P[i][0] + e[0]) / 2 - q.dx * 8, (P[i][1] + e[1]) / 2 - q.dy * 8 - 3], 0, n * 7 + 3); }
      });
    }
    for (const [src, dst, d] of [[lb, back, 1], [lf, front, 0]] as const) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = (y * W + x) * 4; if (src.d[j + 3] && (o.path || d || (Math.hypot(x - ix, y - iy) >= 9.5 && Math.hypot((x - fx) * 0.9, y - fy) >= 10))) put(dst, x, y, [src.d[j], src.d[j + 1], src.d[j + 2]]); }
    return { back, front };
  }
  const line1: number[] = [];
  for (let i = line3.length - 2; i >= 0; i--) {
    const A = line3[i + 1], B = line3[i], n = Math.max(1, Math.ceil(Math.hypot(A.x - B.x, A.y - B.y) * 1.7));
    if (B.a > FIRE || B.d > REACH) continue;
    for (let j = 1; j <= n; j++) {
      const f = j / n, L = (p: number, q: number): number => p + (q - p) * f, a = L(A.a, B.a), d = L(A.d, B.d), k = Math.max(a / FIRE, d / REACH), u = whole - d, fast = L(A.fast, B.fast);
      if (fast < 0.06 || k > 1) continue;
      const x = L(A.x, B.x), y = L(A.y, B.y), nx = L(A.nx, B.nx), ny = L(A.ny, B.ny), dx = L(A.dx, B.dx), dy = L(A.dy, B.dy);
      const inn = (7.4 * (1 - k) ** 1.7 + 0.5) * fast * wide, body = (6.2 * (1 - k) ** 1.3 + 0.9) * fast * wide, tall = 17 * Math.min(1, 0.25 + k * 5) * (1 - 0.6 * k) * fast * wide;
      for (let v = -inn; v < body + tall; v += 0.55) {
        // (a tongue lies back: the further out, the longer ago it left the line)
        const e = Math.max(0, v - body * 0.6), high = body + tall * tongues(u + e * 0.9);
        if (v > high) break;
        const X = Math.round(x + nx * v - dx * e * 0.35), Y = Math.round(y + ny * v - dy * e * 0.35);
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        // (it breaks: slanted rents that open as it goes out)
        const s = u / 38 + v * 0.045, rent = Math.abs(((s % 1) + 1) % 1 - 0.5) * 2 + 0.7 * (h2(Math.floor(s), 4, 15) - 0.5);
        if (k > 0.35 && rent < (k - 0.35) * 1.2) continue;
        const q = Y * W + X, w = v < 0 ? 1 + (0.25 * v) / inn : 1 - v / Math.max(1, high), heat = 1.2 - 1.25 * k ** 0.8 + 0.62 * (w - 0.5) + 0.16 * (patch(X, Y, 6, 3, 31) - 0.5);
        if (a < age[q] - 0.006 || age[q] > 8) { age[q] = a; hot[q] = heat; deep[q] = B.z; } else if (heat > hot[q] && a < age[q] + 0.006) hot[q] = heat;
      }
    }
  }
  // (no holes of one dot in it, where it runs round a tight bend)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const q = y * W + x, n = [q - 1, q + 1, q - W, q + W].filter((k) => age[k] < 8);
    if (age[q] > 8 && n.length > 2) { hot[q] = n.reduce((v, k) => v + hot[k], 0) / n.length; deep[q] = deep[n[0]]; line1.push(q); }
  }
  for (const q of line1) age[q] = 0;
  // (never over the iron itself, nor over her face)
  const now = poseOf(m, t), [ix, iy] = st.at(now.iron), [fx, fy] = st.at(now.s.head);
  const hidden = (x: number, y: number, d: number): boolean => !o.path && !d && (Math.hypot(x - ix, y - iy) < 10.5 || Math.hypot((x - fx) * 0.9, y - fy) < 9 + 3 * patch(x, y, 5, 5, 4));
  // THE SMOKE: torn scraps, each on its own, drawn out along the way, lighter above, holes in them, going up and to nothing
  const every = 0.026, first = Math.ceil((t - life) / every), last = Math.floor((t - 0.1) / every);
  for (let n = first; n <= last; n++) {
    if (h2(n, 1, 90) < 0.3) continue;
    const a = t - n * every, i = Math.min(line3.length - 1, Math.round(a / step)), q = line3[i];
    if (!q || q.a < a - 2 * step || q.fast < 0.12) continue;
    const k = clamp((a - 0.1) / Math.max(0.05, life - 0.1)), off = (h2(n, 2, 90) - 0.35) * 11, rise = o.path ? 0 : 26 * a, cx = q.x + q.nx * off, cy = q.y + q.ny * off - rise, long = (8 + 9 * h2(n, 3, 90)) * (0.7 + 0.5 * k), tall = (3.4 + 3 * h2(n, 4, 90)) * (1 - 0.5 * k), bend = (h2(n, 5, 90) - 0.5) * 0.09, R = Math.ceil(long + 3), out = q.z ? back : front;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) for (let X = Math.floor(cx - R); X <= cx + R; X++) {
      if (X < 0 || Y < 0 || X >= W || Y >= H || hidden(X, Y, q.z)) continue;
      const u = (X - cx) * q.dx + (Y - cy) * q.dy, v = (X - cx) * q.nx + (Y - cy) * q.ny - bend * u * u, e = Math.hypot(u / long, v / tall), g = patch(X - Math.round(cx) + 50, Y - Math.round(cy) + 50, 5, 2.6, 100 + n), h = patch(X - Math.round(cx) + 50, Y - Math.round(cy) + 50, 3, 2, 300 + n);
      if (e + (g - 0.5) * 1.1 > 1 - 0.35 * k || h < 0.2 + 0.42 * k) continue;
      const lit = v * q.ny < -tall * 0.15 ? 1 : 0;
      put(out, X, Y, SMOKE[clamp((k < 0.45 ? 3 : 2) + lit - (g > 0.62 ? 1 : 0), 1, 4)], k < 0.6 ? 0.92 : 0.78);
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const j = y * W + x, v = hot[j];
    if (age[j] > 8 || hidden(x, y, deep[j])) continue;
    put(deep[j] ? back : front, x, y, el[v > 1.02 ? 6 : v > 0.84 ? 5 : v > 0.62 ? 4 : v > 0.36 ? 3 : v > 0.14 ? 2 : 1]);
  }
  return { back, front };
}

/** Coals flung from the iron where it is checked or lands: `from` the moment, flying on the way it flew. */
export function coalsFlung(p: Px, m: Move, from: number, t: number, st: Stage, el: Element = 'light', n = 12, hard = 1): void {
  const a = t - from;
  if (a < 0 || a > 0.42) return;
  const at = poseOf(m, from).iron, was = poseOf(m, from - 0.02).iron, v = mul(sub(at, was), 50), sp = Math.min(260, len(v)), dir = len(v) > 1 ? mul(v, 1 / len(v)) : ([1, 0, 0] as V3);
  for (let i = 0; i < n; i++) {
    const r = (k: number): number => h2(i, k, 77) * 2 - 1, u: V3 = [dir[0] * sp * (0.35 + 0.4 * h2(i, 9)) + r(1) * 60 * hard, dir[1] * sp * (0.35 + 0.4 * h2(i, 9)) + r(2) * 60 * hard, dir[2] * sp * 0.3 + 40 * hard + r(3) * 60 * hard];
    const life = 0.18 + 0.24 * h2(i, 5);
    if (a > life) continue;
    const q = (b: number): V3 => { const z = at[2] + u[2] * b - 210 * b * b; return [at[0] + u[0] * b, at[1] + u[1] * b, Math.max(0.5, z)]; };
    const k = a / life, c = COALS[el][k < 0.3 ? 6 : k < 0.6 ? 5 : k < 0.85 ? 4 : 3], A = st.at(q(a)), B = st.at(q(Math.max(0, a - 0.018)));
    line(p, [B[0], B[1]], [A[0], A[1]], c, i % 3 === 0 && k < 0.6 ? 2 : 1);
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
/** THE LIGHT THAT LEAVES THE SHIELD, `a` seconds after she has shoved it (`p`: she as it lands): the pane's own shape flung on before her as one torn sheet,
 * white at its front, tattered behind. Grown to the ward it is as high as two of her, and the more it held (`hits`), the more of it there is and the further. */
export function flung(o: Px, st: Stage, p: Pose, a: number, hits = 0): void {
  const g = p.pane.grown, life = 0.16 + 0.2 * g + 0.012 * hits;
  if (a < 0 || a > life) return;
  const F = paneAt({ ...p, pane: { ...p.pane, s: 1 } }), C = PANE7, k = a / life, far = (30 + (70 + 12 * hits) * g) * (1 - (1 - k) ** 2) + 5, N = Math.round(F.half * 1.7), M = Math.round(F.tall * 1.4);
  const rows: { z: number; a: [number, number]; b: [number, number]; t: number }[] = [];
  for (let i = -N; i <= N; i++) for (let j = 0; j <= M; j++) {
    const u = i / N, v = j / M, side = v < 0.4 ? 0.2 + 1.65 * v : v < 0.78 ? 0.86 + 0.37 * (v - 0.4) : 1 - 0.5 * (v - 0.78);
    if (Math.abs(u) > side) continue;
    const n = patch(i + 60, j + 40, 7 + 3 * g, 5 + 3 * g, 210), n2 = patch(i + 60, j + 40, 3, 2.5, 211), edge = Math.max(Math.abs(u) / side, Math.abs(v - 0.55) / 0.5);
    if (n * 0.65 + n2 * 0.35 < 0.16 + 0.62 * k * (0.5 + 0.6 * edge)) continue;
    const tail = (6 + 26 * n * n * (1 + 1.3 * g)) * (0.4 + 0.9 * k), wide = 1 + 0.35 * k, x = far - 9 * u * u * (1 + g) + 9 * (n - 0.5);
    const A = F.at(u * wide, 0.02 + v * (1 + 0.08 * k), x), B = F.at(u * wide, 0.02 + v * (1 + 0.08 * k), Math.max(1, x - tail)), P = st.at(A), Q = st.at(B);
    rows.push({ z: st.near(A), a: [P[0], P[1]], b: [Q[0], Q[1]], t: 6 - 2.6 * k - 1.4 * (1 - n) });
  }
  rows.sort((q, r) => q.z - r.z);
  for (const r of rows) { const m: [number, number] = [(r.a[0] * 2 + r.b[0]) / 3, (r.a[1] * 2 + r.b[1]) / 3]; line(o, r.b, m, C[clamp(Math.round(r.t - 2), 3, 6)]); }
  for (const r of rows) { const m: [number, number] = [(r.a[0] * 2 + r.b[0]) / 3, (r.a[1] * 2 + r.b[1]) / 3]; line(o, m, r.a, C[clamp(Math.round(r.t), 3, 6)]); }
}
/** THE WARD'S BURST, `a` seconds after it is let go: a wave of light with weight. Its front is the ward's own shape, bent forward in its middle, and of it only the LEADING EDGE is drawn: thin,
 * bright, now broad now fine; behind the edge long streaks along its way, thinning out, and between them the room is seen. As high as `flung` and as far. */
export function surge(o: Px, st: Stage, p: Pose, a: number, hits: number): void {
  const life = 0.36 + 0.012 * hits;
  if (a < 0 || a > life) return;
  const F = paneAt({ ...p, pane: { ...p.pane, s: 1 } }), C = PANE7, k = a / life, far = (100 + 12 * hits) * (1 - (1 - k) ** 2) + 11, wide = 1 + 0.35 * k, bow = 13 + 21 * k, W = o.w, H = o.h;
  const half = (v: number): number => (v < 0.4 ? 0.2 + 1.65 * v : v < 0.78 ? 0.86 + 0.37 * (v - 0.4) : 1 - 0.5 * (v - 0.78));
  const place = (u: number, v: number, back = 0): [number, number] => {
    const r = Math.min(1.3, (u / Math.max(0.2, half(v))) ** 2 * 0.55 + ((v - 0.52) / 0.5) ** 2 * (v < 0.52 ? 0.42 : 0.75)), x = far - bow * r + (7 + 9 * k) * (patch(u * 24 + 60, v * 60 + 40, 11, 8, 231) - 0.5) + 5 * (patch(u * 24 + 60, v * 60 + 40, 4, 3, 236) - 0.5);
    const q = st.at(F.at(u * wide * 1.04, 0.01 + v * (1.05 + 0.13 * k), Math.max(1, x - back))); return [q[0], q[1]];
  };
  const f0 = st.at(F.at(0, 0.5, 0)), f1 = st.at(F.at(0, 0.5, 40)), fl = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]) || 1, d: [number, number] = [(f1[0] - f0[0]) / fl, (f1[1] - f0[1]) / fl];
  // (where its front covers the picture)
  const on = new Uint8Array(W * H), N = 60, M = 110;
  for (let j = 0; j <= M; j++) for (let i = -N; i <= N; i++) { const v = j / M, u = (i / N) * half(v), [x, y] = place(u, v); for (let e = 0; e < 2; e++) for (let g = 0; g < 2; g++) { const X = Math.round(x) + e, Y = Math.round(y) + g; if (X >= 0 && Y >= 0 && X < W && Y < H) on[Y * W + X] = 1; } }
  const seen = (x: number, y: number): boolean => { const X = Math.round(x), Y = Math.round(y); return X >= 0 && Y >= 0 && X < W && Y < H && on[Y * W + X] === 1; };
  // the streaks: torn out of the back of the crest, broad there and run out to nothing, in bunches with room between them; the longest behind its middle
  const S = 30;
  for (let n = 0; n < S; n++) {
    if (h2(n, 1, 232) < 0.7 * k) continue;
    const knot = Math.floor(n / 3), v = clamp(0.08 + 0.84 * ((knot + 0.15 + 0.7 * h2(knot, 2, 232)) / (S / 3)) + 0.07 * (h2(n, 7, 232) - 0.5), 0.04, 0.97), u = (h2(knot, 3, 232) * 1.5 - 0.75 + 0.3 * (h2(n, 8, 232) - 0.5)) * half(v);
    const long = (8 + 74 * h2(n, 5, 232) ** 2 * (1 - 1.2 * Math.abs(v - 0.5))) * (0.5 + 0.8 * Math.min(1, k * 1.8)) * (k > 0.6 ? 1.6 - k : 1), w = (1 + 5 * h2(n, 6, 232) ** 1.5) * (1 - 0.55 * k);
    const A = place(u, v, 1), M = place(u, v, long * 0.45), B = place(u, v, long), nx = -d[1], ny = d[0];
    poly(o, [[A[0] + nx * w * 0.5, A[1] + ny * w * 0.5], [M[0] + nx * w * 0.3, M[1] + ny * w * 0.3], B, [M[0] - nx * w * 0.3, M[1] - ny * w * 0.3], [A[0] - nx * w * 0.5, A[1] - ny * w * 0.5]], C[4]);
    line(o, B, M, C[3]); if (w > 2.4 && k < 0.6) line(o, M, A, C[5]);
  }
  // the edge: heavy in its middle, fine toward its ends, its back torn
  const mid = place(0, 0.5), top = place(0, 1), low = place(0, 0.02), tallest = Math.max(20, Math.hypot(top[0] - low[0], top[1] - low[1]) / 2);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    if (!on[Y * W + X]) continue;
    const across = X * d[1] - Y * d[0], q = patch(across + 300, 40, 9, 9, 233) * 0.65 + patch(across + 300, 40, 3.5, 9, 234) * 0.35, from = Math.hypot(X - mid[0], Y - mid[1]) / tallest, body = clamp(1.15 - from * 1.15), thick = 1 + (2.5 + 21 * body * (0.25 + 1.5 * q * q)) * (1 - 0.78 * k);
    let t = 0; while (t < 22 && seen(X + d[0] * (t + 1), Y + d[1] * (t + 1))) t++;
    if (t > thick) continue;
    // (late, it breaks up)
    if (k > 0.45 && patch(across + 300, 77, 6, 9, 235) < (k - 0.45) * 1.25) continue;
    put(o, X, Y, C[t < 1 + 2 * body ? (k < 0.75 ? 6 : 5) : t < thick * 0.62 ? 5 : 4]);
  }
}
/** THE WARD LET GO: the pane itself broken into great pieces that fly out before her, turning, after the light. */
export function splinters(o: Px, st: Stage, p: Pose, a: number, hits: number): void {
  if (a < 0 || a > 0.5) return;
  const F = paneAt({ ...p, pane: { ...p.pane, s: 1, grown: 1 } }), C = PANE7, NU = 4, NV = 7;
  const list: { z: number; draw: () => void }[] = [];
  const at = (i: number, j: number): [number, number] => [(-1 + (2 * (i + (i % NU ? 0.5 * (h2(i, j, 221) - 0.5) : 0))) / NU) * (j < 3 ? 0.3 + 0.25 * j : 1), (j + (j % NV ? 0.6 * (h2(i, j, 222) - 0.5) : 0)) / NV];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) for (const half of [0, 1]) {
    const q = half ? [at(i, j), at(i + 1, j + 1), at(i, j + 1)] : [at(i, j), at(i + 1, j), at(i + 1, j + 1)], r = (k: number): number => h2(i * 9 + j * 2 + half, k, 223), life = 0.3 + 0.2 * r(1), k = a / life;
    if (k > 1) continue;
    // (one in five is thrown out before the light)
    const go = (170 + 170 * r(2) + 14 * hits) * a * (1 - 0.7 * a) + (r(9) < 0.22 ? (120 + 330 * r(10)) * a * (1 - 1.1 * a) : 0), c: [number, number] = [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3], s = 1 - 0.55 * k * k, turn = a * 16 * (r(3) - 0.5), wide = 1 + go * 0.006;
    const P = q.map(([u, v]) => { const du = (u - c[0]) * F.half * s, dv = (v - c[1]) * F.tall * s, x = du * Math.cos(turn) - dv * Math.sin(turn), y = du * Math.sin(turn) + dv * Math.cos(turn); const w = F.at((c[0] * wide * F.half + x) / F.half, 0, go + x * 0.5 * Math.sin(turn * 2)); return [w[0], w[1], Math.max(1, F.at(0, c[1])[2] * (1 + 0.2 * k) + y + 26 * a * (r(4) - 0.2) - 120 * a * a)] as V3; });
    const S3 = P.map((w) => { const e = st.at(w); return [e[0], e[1]] as [number, number]; }), t = Math.floor(3 + 3 * r(5));
    list.push({ z: st.near(P[0]), draw: () => { poly(o, S3, C[Math.max(2, t - (k > 0.6 ? 1 : 0))], 0.9 - 0.35 * k); line(o, S3[0], S3[1], C[6]); line(o, S3[1], S3[2], C[k < 0.5 ? 6 : 5]); line(o, S3[2], S3[0], C[4]); } });
  }
  list.sort((x, y) => x.z - y.z).forEach((l) => l.draw());
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
/** FIRE standing along a line on the floor (`foot`: its foot, u from -1 to 1), `hi` high in its middle: torn sheets that lick upward and lean the way the
 * fire goes, white low down, rags let go at the top. `f`: which picture of it (it climbs from one to the next). Laid in slices from the far end to the
 * near one, so that it stands whichever way the line runs. */
function sheet(p: Px, foot: (u: number) => readonly [number, number], hi: number, C: readonly RGB[], f: number, dim = 0, w = 9): void {
  if (hi < 2) return;
  const A = foot(-1), B = foot(1), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3));
  const x0 = Math.floor(Math.min(A[0], B[0], foot(0)[0])) - w - 4, x1 = Math.ceil(Math.max(A[0], B[0], foot(0)[0])) + w + 26, y1 = Math.ceil(Math.max(A[1], B[1], foot(0)[1])) + 3, y0 = Math.floor(Math.min(A[1], B[1], foot(0)[1]) - hi * 1.35), W = x1 - x0 + 1;
  const F = new Float32Array(W * (y1 - y0 + 1)).fill(-9);
  const soft = (x: number, s: number): number => { const k = Math.floor(x), u = x - k, e = u * u * (3 - 2 * u); return h2(k, 5, s) * (1 - e) + h2(k + 1, 5, s) * e; };
  // (how hot it is at a dot: the most of what any foot under it sends up there)
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1, q = foot(u), ends = clamp((1.1 - Math.abs(u)) * 3), tall = Math.max(3, hi * (0.4 + 0.75 * soft(i / 6 + 0.13 * f, 60 + (f >> 2))) * (0.3 + 0.7 * ends));
    for (let y = -2; y < tall * 1.2; y++) for (let x = -w; x <= w; x++) {
      const k = Math.max(0, y) / tall, X = Math.round(q[0] + x + Math.min(12, hi * 0.13) * k * k) - x0, Y = Math.round(q[1] - y) - y0;
      if (X < 0 || Y < 0 || X >= W || Y > y1 - y0) continue;
      const v = 1.12 - k - (Math.abs(x) / w) ** 2 * (0.25 + 0.5 * k) - (y < 5 ? 0.95 * soft((q[0] + x) / 5, 66) * (1 - (y + 2) / 7) : 0), j = Y * W + X;
      if (v > F[j]) F[j] = v;
    }
  }
  for (let j = 0; j < F.length; j++) {
    if (F[j] < -1) continue;
    const X = (j % W) + x0, Y = Math.floor(j / W) + y0, s = X + 4 * Math.sin(Y * 0.11 + f * 0.8);
    const g = patch(s, Y + f * 11, 8, 15, 41) * 0.6 + patch(s + 40, Y + f * 17, 4, 8, 43) * 0.4, v = F[j] + (g - 0.5) * 1.25;
    if (v < 0.26) continue;
    put(p, X, Y, C[clamp(Math.round((v > 1.12 ? 6 : v > 0.92 ? 5 : v > 0.68 ? 4 : v > 0.42 ? 3 : 2) - dim), 1, 6)]);
  }
}
/** THE WALL OF FIRE by itself, its middle at `at`, `wide` to each side across the way she faces, at a share `hi` of its height; `f`: which picture of it. */
export function wall(p: Px, st: Stage, at: V3, wide: number, hi: number, f: number, el: Element = 'light'): void {
  const two = [[4, 132, 1, 1], [-7, 92, 0, 0.94]] as const, order = st.near([1, 0, 0]) > st.near([0, 0, 0]) ? [1, 0] : [0, 1];
  for (const i of order) { const [back, h, dim, w] = two[i]; sheet(p, (u) => { const r = st.at([at[0] + back - 13 * u * u, at[1] + u * wide * w, 0]); return [r[0], r[1]]; }, h * hi, COALS[el], f * 3 + back, dim); }
}
/** ICE: one slab broken up out of the floor at `c`, `h` high, `w` to each side, turned by `yaw`, leaning the way the blow walks. `s`: how much of it is out. */
function slab(p: Px, st: Stage, c: V3, h: number, w: number, yaw: number, lean: number, s: number, C: readonly RGB[], n: number): void {
  if (s <= 0) return;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), d = w * 0.62, H = h * s, L = lean * H;
  const q = (f: number, l: number, z: number, on = 0): V3 => [c[0] + f * cy - l * sy + on, c[1] + f * sy + l * cy, z], S2 = (v: V3): [number, number] => { const r = st.at(v); return [r[0], r[1]]; };
  // (a broken top: a high corner, a lower one, a chip out between)
  const k = h2(n, 3, 51) < 0.5 ? 1 : -1, A = q(-d, -w, 0), B = q(d, -w, 0), E = q(d, w, 0), F = q(-d, w, 0);
  const a = q(-d * 0.5, -w * 0.62, H * (k > 0 ? 1 : 0.62), L), b = q(d * 0.35, -w * 0.5, H * (k > 0 ? 0.9 : 0.52), L), e = q(d * 0.4, w * 0.6, H * (k > 0 ? 0.55 : 0.92), L), f = q(-d * 0.45, w * 0.66, H * (k > 0 ? 0.66 : 1), L);
  const faces: { v: V3[]; t: number }[] = [{ v: [B, E, e, b], t: 0 }, { v: [F, A, a, f], t: 0 }, { v: [A, B, b, a], t: 0 }, { v: [E, F, f, e], t: 0 }];
  for (const g of faces) { const P = g.v.map(S2), m = P.reduce((x, y) => x + y[0], 0) / 4 - (S2(c)[0] + S2(q(0, 0, H, L))[0]) / 2; g.t = m < -1.5 ? 4 : m < 2 ? 3 : 2; }
  const depth = (v: readonly V3[]): number => v.reduce((x, y) => x + st.near([y[0], y[1], 0]), 0);
  faces.sort((x, y) => depth(x.v.slice(0, 2)) - depth(y.v.slice(0, 2)));
  faces.forEach((g, i) => {
    const P = g.v.map(S2), t = i < 2 ? 1 : g.t;
    poly(p, P, C[t]);
    if (i < 2) return;
    // (its foot is darker and full of cracks; a flaw runs through it; its edges are pale)
    const low = (u: number, v: number): [number, number] => { const x0 = P[0][0] + (P[1][0] - P[0][0]) * u, y0 = P[0][1] + (P[1][1] - P[0][1]) * u, x1 = P[3][0] + (P[2][0] - P[3][0]) * u, y1 = P[3][1] + (P[2][1] - P[3][1]) * u; return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v]; };
    poly(p, [low(0, 0), low(1, 0), low(1, 0.16), low(0.6, 0.3), low(0.35, 0.14), low(0, 0.26)], C[t - 1]);
    // (dark blue at its heart)
    if (H > 10) poly(p, [low(0.28, 0.12), low(0.72, 0.1), low(0.66, 0.5), low(0.46, 0.66), low(0.34, 0.42)], C[Math.max(0, t - 2)]);
    if (H > 14) { const u0 = 0.25 + 0.4 * h2(n, i, 52); poly(p, [low(u0, 0.92), low(u0 + 0.22, 0.9), low(u0 + 0.05, 0.4)], C[Math.min(6, t + 1)]); line(p, low(u0 + 0.3, 0.7), low(u0 - 0.1, 0.2), C[t - 1]); }
    line(p, P[3], P[2], C[6]); line(p, P[0], P[3], C[i === 3 ? 6 : 5]);
  });
  poly(p, [a, b, e, f].map(S2), C[6]);
}
/** A ROW of such slabs right across her way, its middle at `at`; `s`: how much of it is out of the floor; `burst`: seconds since it went to splinters (below 0: it
 * stands); `n`: which row (no two alike). */
export function iceRow(p: Px, st: Stage, at: V3, wide: number, s: number, burst: number, n: number, el: Element = 'frost', tall = 1): void {
  const C = COALS[el], N = Math.max(3, Math.round(wide / 13)), all = Array.from({ length: N }, (_, i) => {
    const u = ((i + 0.5) / N) * 2 - 1 + (h2(i, n, 53) - 0.5) * 0.24, big = (0.5 + 0.6 * h2(i, n, 54)) * (1 - 0.35 * u * u);
    return { c: [at[0] + (h2(i, n, 55) - 0.5) * 16 - 9 * u * u, at[1] + u * wide, 0] as V3, h: 62 * big * tall, w: 6.5 + 5 * h2(i, n, 56), yaw: (h2(i, n, 57) - 0.5) * 1.2 + 0.35 * u, lean: 0.3 + 0.25 * h2(i, n, 58), i };
  }).sort((a, b) => st.near(a.c) - st.near(b.c));
  if (burst < 0) { for (const q of all) slab(p, st, q.c, q.h, q.w, q.yaw, q.lean, clamp(s * 1.5 - 0.5 * h2(q.i, n, 59)), C, n * 31 + q.i); return; }
  if (burst > 0.42) return;
  for (const q of all) {
    // (a stump stands on a moment, and the rest of it flies on the way it leaned)
    if (burst < 0.2) slab(p, st, q.c, q.h * 0.3 * (1 - burst * 3), q.w, q.yaw, 0.1, 1, C, n * 31 + q.i);
    for (let j = 0; j < 11; j++) {
      const r = (k: number): number => h2(q.i * 17 + j, k + n * 7, 61), life = 0.2 + 0.22 * r(1);
      if (burst > life) continue;
      const z0 = q.h * (0.15 + 0.85 * r(2)), v = 60 + 130 * r(3), x = q.c[0] + q.lean * z0 + v * burst, y = q.c[1] + (r(4) - 0.5) * (2 * q.w + 150 * burst), z = Math.max(1, z0 + (70 * r(5) - 10) * burst - 330 * burst * burst), L = (3 + 7 * r(6)) * (1 - 0.5 * (burst / life)), g = 0.5 + r(7) * 2.2 + burst * 9 * (r(8) - 0.5), [X, Y] = st.at([x, y, z]);
      const d = (k: number, l: number): [number, number] => [X + Math.cos(g + k) * l, Y - Math.sin(g + k) * l];
      poly(p, [d(0, L), d(2.5, L * 0.6), d(3.9, L * 0.5)], C[r(9) < 0.4 ? 6 : 5]); poly(p, [d(0, L), d(3.9, L * 0.5), d(4.6, L * 0.4)], C[3]);
    }
  }
}
/** LIGHTNING: a jagged way from `a` to `b` on the picture, `n` its seed, `rough` how far it is thrown aside. */
function jag(a: readonly [number, number], b: readonly [number, number], rough: number, n: number, deep = 5): [number, number][] {
  if (!deep) return [[a[0], a[1]], [b[0], b[1]]];
  const dx = b[0] - a[0], dy = b[1] - a[1], k = 0.36 + 0.28 * h2(n, deep, 71), o = (h2(n, deep, 72) * 2 - 1) * rough, l = Math.hypot(dx, dy) || 1, m: [number, number] = [a[0] + dx * k - (dy / l) * o, a[1] + dy * k + (dx / l) * o];
  return [...jag(a, m, rough * 0.55, n * 2 + 1, deep - 1), ...jag(m, b, rough * 0.55, n * 2 + 2, deep - 1).slice(1)];
}
const bolt = (p: Px, P: readonly [number, number][], w: number, C: readonly RGB[], thin: number, age: number, n: number, from = 0): void => {
  // (from dark to white: its rim first, its white heart last; as it goes out it is thin and broken)
  for (const [more, t] of (age < 1 ? [[2.4, 2], [1.2, 4], [0, 6]] : age < 2 ? [[1, 3], [0, 5]] : [[0, 3]]) as [number, number][]) for (let i = 0; i < P.length - 1; i++) {
    if (age >= 2 && h2(i >> 1, n, 73) < 0.5) continue;
    const r = Math.max(0.7, (w * (1 - (i / P.length) * thin)) * (from ? Math.min(1, 0.15 + i / P.length / from) : 1) * (age < 1 ? 1 : 0.45) + more * (from ? Math.min(1, 0.3 + i / P.length / from) : 1)), A = P[i], B = P[i + 1], m = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1])));
    for (let k = 0; k <= m; k++) { const x = A[0] + ((B[0] - A[0]) * k) / m, y = A[1] + ((B[1] - A[1]) * k) / m; for (let q = -Math.ceil(r / 2); q <= r / 2; q++) for (let g = -Math.ceil(r / 2); g <= r / 2; g++) if (Math.abs(q) + Math.abs(g) <= r * 0.62 + 0.2) put(p, Math.round(x + g), Math.round(y + q), C[t]); }
  }
};
/** One GREAT LEG of it, come down on the dot (x, y): `n` which of them, `age` 0 white and thick, 1 thin, 2 broken. */
export function leg(p: Px, x: number, y: number, tall: number, n: number, age: number, el: Element = 'storm'): void {
  const C = COALS[el], top: [number, number] = [x + (h2(n, 1, 74) - 0.5) * 50, y - tall], P = jag(top, [x, y], tall * 0.17, n + 5);
  // (branches, all of them downward; its foot runs out over the floor)
  for (let i = 0; i < 6; i++) { const at = P[Math.floor((0.1 + 0.13 * i) * P.length)], k = h2(n, i, 75) < 0.5 ? -1 : 1, L = (18 + 26 * h2(n, i, 76)); bolt(p, jag(at, [at[0] + k * L, at[1] + L * (0.5 + 0.7 * h2(n, i, 77))], L * 0.3, n * 9 + i, 3), 1, C, 0.8, age, n + i); }
  for (let i = 0; i < 7; i++) { const g = (i / 7) * 6.283 + h2(n, i, 78), L = 14 + 20 * h2(n, i, 79); bolt(p, jag([x, y], [x + Math.cos(g) * L, y + Math.sin(g) * L * 0.5], 6, n * 13 + i, 3), 1.4, C, 0.9, age, n + i); }
  bolt(p, P, 4.6, C, 0.25, age, n, 0.3);
}
/** What it leaves burning: one small fire. */
export function ember(p: Px, x: number, y: number, size: number, f: number, dim: number, el: Element = 'light'): void {
  sheet(p, (u) => [x + u * (2 + 5 * size), y], 10 + 22 * size, COALS[el], f, dim, 4);
}
/** JUDGEMENT on the floor, `a` seconds after the iron has come down at `at`: cracks and slabs, the burst, and the wall of fire going on along her aim.
 * `under`: what lies on the floor; `over`: what stands up from it. Lengths are hers; the wall goes 190 of them in 0.8 s. */
export function judgement(under: Px, over: Px, st: Stage, at: V3, a: number, el: Element = 'light', what: 'all' | 'down' = 'all', kind: Element = el, stone = true): void {
  if (a < 0) return;
  const C = COALS[el], s2 = (q: V3): [number, number] => { const r = st.at(q); return [r[0], r[1]]; };
  const DARK: RGB = [16, 14, 34], fade = clamp(1 - (a - 0.8) / 0.5), open = clamp(a / 0.09);
  // the floor: four great slabs of its paving broken loose and tipped up toward where the ball went in, each thick, its top in two dark tones along one break and
  // its raised edge lit from below, over its own hole; no lines run out from them (thin black ones round the ball read as a spider's legs)
  // (`stone` off, in the bake: the game breaks the floor's own stone there, attack_pile.gd broken)
  if (stone && fade > 0) {
    const four = [[0.75, 1], [2.4, 0.78], [3.7, 0.95], [5.5, 0.8]] as const, depth = (g: number): number => st.near([Math.cos(g), Math.sin(g), 0]);
    const bed = Array.from({ length: 11 }, (_, i) => { const g = (i / 11) * 6.283, r = (24 + 9 * h2(i, 1, 8)) * open; return s2([at[0] + Math.cos(g) * r, at[1] + Math.sin(g) * r, 0]); });
    poly(under, bed, DARK, 0.7 * fade);
    if (a < 0.6) poly(under, bed.map(([x, y]) => { const m = s2([at[0], at[1], 0]); return [m[0] + (x - m[0]) * 0.55, m[1] + (y - m[1]) * 0.55] as [number, number]; }), C[a < 0.2 ? 5 : 2], a < 0.2 ? 0.9 : 0.6);
    for (const [g, big] of [...four].sort((p, q) => depth(p[0]) - depth(q[0]))) {
      const x: V3 = [Math.cos(g), Math.sin(g), 0], y: V3 = [-Math.sin(g), Math.cos(g), 0], up = (7 + 7 * big) * clamp(a / 0.07) * (0.35 + 0.65 * fade), wide = 13 * big, near = 11, far2 = 11 + 17 * big, thick = 5;
      const q = (r: number, l: number, z: number): [number, number] => s2([at[0] + x[0] * r + y[0] * l, at[1] + x[1] * r + y[1] * l, z]), drop = (p: readonly [number, number]): [number, number] => [p[0], p[1] + thick];
      const A = q(near, -wide * 0.8, up), B = q(near - 2, wide * 0.15, up * 1.08), E = q(near + 1, wide * 0.9, up * 0.9), F = q(far2, wide, 1), G = q(far2 + 2, -wide * 0.1, 0), H = q(far2 - 1, -wide * 0.95, 1);
      poly(over, [A, B, E, F, G, H].map(drop), SMOKE[0], fade); poly(over, [A, B, E, drop(E), drop(B), drop(A)], SMOKE[0], fade);
      poly(over, [A, B, G, H], SMOKE[2], fade); poly(over, [B, E, F, G], SMOKE[1], fade);
      line(over, H, A, SMOKE[3], 1, fade); line(over, A, B, a < 0.6 ? C[4] : SMOKE[3], a < 0.3 ? 2 : 1, fade); line(over, B, E, a < 0.6 ? C[3] : SMOKE[2], a < 0.3 ? 2 : 1, fade);
    }
  }
  // the burst: two pictures of white fire torn upward, then stones and dust thrown out
  if (kind === 'frost') iceRow(over, st, [at[0] + 10, at[1], 0], 26, clamp(a / 0.07), a - 0.42, 3, el, 0.62);
  else if (kind === 'storm') { if (a < 0.2) { const q = s2(at); leg(over, q[0], q[1], 190, 40, a < 0.08 ? 0 : a < 0.14 ? 1 : 2, el); } }
  else if (a < 0.14) for (const [r, h, dim] of [[16, 84, 0.8], [0, 64, -0.4]] as const) sheet(over, (u) => s2([at[0] + r - 7 * u * u, at[1] + u * 30, 0]), h * (a < 0.07 ? 1 : 0.7), C, 11 + Math.floor(a * 30), dim);
  for (let i = 0; i < 16; i++) {
    const life = 0.32 + 0.3 * h2(i, 7, 5);
    if (a > life) continue;
    const g = h2(i, 8, 5) * 6.283, sp = 50 + 90 * h2(i, 9, 5), z = (90 + 90 * h2(i, 10, 5)) * a - 330 * a * a, [x, y] = s2([at[0] + Math.cos(g) * sp * a, at[1] + Math.sin(g) * sp * a, Math.max(1, z)]), r = 1 + Math.floor(3 * h2(i, 11, 5));
    poly(over, [[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.8]], SMOKE[i % 2 ? 2 : 3]);
  }
  // THE WALL: it stands up at the crater, broad as three men, and walks away from her down the hall; behind it the floor burns on, low, and goes out
  const go = clamp((a - 0.05) / 0.8), far = at[0] + 14 + 190 * go;
  if (kind === 'frost' && what === 'all') {
    // ICE: row upon row breaks up out of the floor as the blow goes under it, the last the highest; from the first on they go to splinters
    const rows = Array.from({ length: 6 }, (_, i) => { const x = at[0] + 36 + 34 * i, born = 0.05 + (0.8 * (x - at[0] - 14)) / 190; return { x, i, s: clamp((a - born) / 0.08), burst: a - born - 0.34 - (i === 5 ? 0.12 : 0) }; }).filter((r) => r.s > 0);
    for (const r of rows.sort((p, q) => st.near([p.x, 0, 0]) - st.near([q.x, 0, 0]))) iceRow(over, st, [r.x, at[1], 0], 50 + 6 * r.i, r.s, r.burst, r.i + 11, el, 0.75 + 0.09 * r.i);
  } else if (kind === 'storm' && what === 'all') {
    // LIGHTNING: three great legs that walk: each stands a tenth of a second, then stands further on; along the floor it runs from foot to foot
    if (a > 0.08 && a < 1.05) {
      const wide = 50 + 30 * go, foot = (j: number, step: number): { q: [number, number]; z: number } => { const x = at[0] + 14 + 190 * clamp((step * 0.1 + j * 0.033 - 0.05) / 0.8) + 8 * (h2(step, j, 81) - 0.5), v: V3 = [x, at[1] + (j - 1) * wide * (0.8 + 0.3 * h2(step, j, 82)), 0]; return { q: s2(v), z: st.near(v) }; };
      const legs = [0, 1, 2].map((j) => { const T = a - j * 0.033, step = Math.floor(T / 0.1), u = T / 0.1 - step; return { ...foot(j, step), j, step, age: u < 0.5 ? 0 : u < 0.8 ? 1 : 2 }; });
      for (const l of legs) { for (let b = 1; b < 4; b++) { const w = foot(l.j, l.step - b).q; if (l.step - b >= 0) poly(under, [[w[0] - 10, w[1]], [w[0] - 3, w[1] - 4], [w[0] + 9, w[1] - 2], [w[0] + 5, w[1] + 4]], DARK, 0.5); } }
      for (const j of [0, 1]) bolt(under, jag(legs[j].q, legs[j + 1].q, 14, legs[j].step * 5 + j, 5), 1.6, C, 0, Math.max(legs[j].age, legs[j + 1].age) > 1 ? 1 : 0, j);
      for (const l of legs.sort((p, q) => p.z - q.z)) leg(over, l.q[0], l.q[1], 170, l.step * 3 + l.j, l.age, el);
    }
  } else if (a > 0.1 && what === 'all') {
    const f = Math.floor(a * 30), die = go < 1 ? 1 : clamp(1 - (a - 0.85) / 0.22), up = clamp((a - 0.06) / 0.1), list: { z: number; draw: () => void }[] = [];
    const wide = 54 + 30 * go;
    list.push({ z: st.near([far, at[1], 0]), draw: () => wall(over, st, [far, at[1], 0], wide, die * up, f, el) });
    for (let i = 0; i < 34; i++) {
      const x = at[0] + 8 + 190 * h2(i, 1, 12), j = (h2(i, 2, 12) * 2 - 1) * wide * 0.9, since = a - 0.12 - (0.8 * (x - at[0] - 14)) / 190;
      if (since < 0 || since > 0.6) continue;
      const k = 1 - since / 0.6, q: V3 = [x, at[1] + j, 0];
      list.push({ z: st.near(q), draw: () => sheet(over, (u) => { const e = s2(q); return [e[0] + u * (2 + 5 * h2(i, 3, 12)) * (0.4 + 0.6 * k), e[1]]; }, (10 + 22 * h2(i, 4, 12)) * k, C, f + i * 5, 0.4 + 1.4 * (1 - k), 4) });
      // (what it has gone over lies black)
      const e = s2(q); poly(under, [[e[0] - 11, e[1]], [e[0] - 3, e[1] - 4], [e[0] + 10, e[1] - 2], [e[0] + 6, e[1] + 4], [e[0] - 5, e[1] + 3]], DARK, 0.5);
    }
    for (const l of list.sort((p, q) => p.z - q.z)) l.draw();
  }
}
void add; void lerp3; void D; void FR;
