// WHAT STANDS IN THE SWAN GARDENS ANEW (garden_anew.ts: its light, its ground, its hedges): every named thing of the old look (tools/floor16_things.ts), each at
// its place and its size, and what is new: the pavilion falling in, the vines that take the balustrades, the hand clipped out of a hedge, tables laid in the
// nettles, the landing by her lawn, her swans' feathers. All of it shapes with edges; one light; nothing drawn on.
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout } from './solid/world';
import { box, capsule, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { ARENA, BENCHES, CLOTH, EARTH, FIRE, G, GILT, GRAVEL, HEDGE, IRON, LAKE, LAWN, LEAD, LEAF, LOW, MARBLE, MAZE, NETTLE, NONE, POND, ROSE, TERRACE, VINE, WALLS, WATER, WHITE, WILD, WILDHEDGE, WOOD, WOODS, YEW, ab, allowed, flights, fallen, fr, gathered, ground, hourAt, hours, hy, luAt, mn, mx, put, smooth, together, wildAt } from './garden_anew';
import type { Garden, Laid, Mover, Put, Thing16 } from './garden_anew';

type V3 = [number, number, number];
const F = Math.SQRT1_2;
/** A terrace's height as it is seen: one tile of ground lies hidden behind its wall. */
export const RISE = 0.8;

// --- her vines ---
/** (a leaf: a flat pointed blade, lying out from the stem) */
const blade = (x: number, y: number, z: number, p: V3, t: number, up: number, l: number): number => {
  const c = Math.cos(t), s = Math.sin(t), a = x - p[0], b = y - p[1], e = z - p[2], u = (a * c + b * s) * 0.86 + e * up, w = -a * s + b * c, n = e * 0.86 - (a * c + b * s) * up;
  return mx(ab(w) - l * 0.34 * mx(0, 1 - ab(u / l - 0.4) * 1.55) - 0.004, ab(n) - 0.022, -u, u - l) * 0.7;
};
/** A VINE along `P`, `r` thick at its root: a dark crooked stem, a thorn here and there, broad leaves that go out from it on both sides, one young shoot at its tip. */
export function vine(P: V3[], r: number, seed: number, leaves: number, stand = true, d?: number): void {
  // (in pieces, each its own small thing, so that nothing large is asked for every dot)
  const N = P.length - 1;
  together(d ?? P[0][0] + P[0][1], () => { for (let i = 0; i < N; i++) {
    const a = P[i], b = P[i + 1], ra = r * (1 - (0.65 * i) / N), rb = r * (1 - (0.65 * (i + 1)) / N), L: { p: V3; t: number; up: number; l: number }[] = [], long = hy(b[0] - a[0], b[1] - a[1], b[2] - a[2]), way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const n = Math.round(long * leaves * (0.7 + 0.6 * h2(i, seed, 1)));
    for (let k = 0; k < n; k++) { const t = (k + h2(k, seed + i, 2)) / n; L.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], t: way + (k & 1 ? 1 : -1) * (0.7 + 0.8 * h2(k, seed + i, 3)), up: 0.25 + 0.5 * h2(k, seed + i, 4), l: 0.2 + 0.14 * h2(k, seed + i, 5) }); }
    const g = 0.36, B = [mn(a[0], b[0]) - g, mn(a[1], b[1]) - g, mx(0, mn(a[2], b[2]) - 0.2), mx(a[0], b[0]) + g, mx(a[1], b[1]) + g, mx(a[2], b[2]) + 0.34], q = h2(i, seed, 6);
    const thorn: V3 = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
    const stem: F3 = (x, y, z) => mn(capsule(x, y, z, a, b, ra, rb), capsule(x, y, z, thorn, [thorn[0] + 0.05, thorn[1] + 0.05, thorn[2] + 0.13], ra * 0.6, 0.008));
    put((x, y, z) => { let e = stem(x, y, z); for (const o of L) e = mn(e, blade(x, y, z, o.p, o.t, o.up, o.l)); return e; }, (x, y, z) => (stem(x, y, z) < 0.012 ? VINE : LEAF), B, stand, d ?? (a[0] + a[1] + b[0] + b[1]) / 2 + 0.03, (x, y, z) => (stem(x, y, z) < 0.012 ? 0.3 : 0.2 + (h2(Math.floor(x * 7), Math.floor(y * 7), seed) - 0.5) * 0.9));
  } });
}
/** A vine that climbs a wall at `y`, runs along its rail from x0 to x1 and hangs over. */
function railVine(x0: number, x1: number, y: number, seed: number, r = 0.05): void {
  const P: V3[] = [[x0 - 0.1, y + 0.42, 0], [x0 + 0.05, y + 0.26, 0.5], [x0 + 0.3, y + 0.16, 1.0]], n = mx(2, Math.round((x1 - x0) / 0.8));
  for (let i = 1; i <= n; i++) { const t = i / n; P.push([x0 + 0.3 + (x1 - x0 - 0.3) * t, y - 0.12 + 0.3 * Math.sin(i * 2.1 + seed), 1.2 + 0.1 * Math.sin(i * 1.7 + seed * 2)]); }
  P.push([x1 + 0.2, y + 0.3, 0.86], [x1 + 0.28, y + 0.36, 0.4]);
  vine(P, r, seed, 5.5, true, x0 + y + (x1 - x0) / 2 + 0.62);
}

// --- what is built ---
const baluster = (u: number, w: number, z: number): number => mx(oct(u, w, 0.045 + 0.028 * mx(0, 1 - ab(z - 0.14) * 9)), ab(z - 0.18) - 0.18);
/** ONE TILE OF A TERRACE'S WALL along x at (i, y): its face at the row's near edge; a coping; a balustrade over it. `n` which wall, from the gate up; some of the upper ones have lost a piece. */
function terrace(i: number, y: number, n: number): void {
  const seed = i * 7 + y, gone = n >= 1 && h2(i, y, 21) < 0.05 + 0.07 * n, half = gone ? 0.12 + 0.3 * h2(i, y, 22) : 0;
  put((x, yy, z) => {
    const u = x - i - 0.5, w = yy - y - 0.82, a = mx(ab(u) - 0.5, ab(w) - 0.16, z - RISE + 0.07), cope = mx(ab(u) - 0.5, ab(w) - 0.2, ab(z - RISE + 0.035) - 0.04), low = mx(ab(u) - 0.5, ab(w) - 0.2, z - 0.09);
    const h = z - RISE;
    let e = mn(a, cope, low);
    const bars = mn(baluster(fr(x * 3) / 3 - 1 / 6, w, h), mx(ab(u) - 0.5, ab(w) - 0.1, ab(h - 0.4) - 0.045));
    e = mn(e, gone ? mx(bars, half - ab(u + 0.1), 0) : bars);
    return e;
  }, MARBLE, [i, y + 0.58, 0, i + 1, y + 1.05, RISE + 0.46], true, i + y + 1.32, () => (h2(seed, 3) - 0.5) * 0.4);
}
/** A pier at a stair's side, an urn or a ball of box on it. */
function pier(X: number, Y: number, n: number): void {
  const T = RISE + 0.52;
  put((x, y, z) => { const a = x - X, b = y - Y - 0.3; return mn(mx(ab(a) - 0.29, ab(b) - 0.24, z - T), mx(ab(a) - 0.35, ab(b) - 0.29, ab(z - T) - 0.05), mx(ab(a) - 0.35, ab(b) - 0.29, z - 0.14), mx(oct(a, b, 0.1 + 0.1 * smooth(T + 0.12, T + 0.3, z)), ab(z - T - 0.2) - 0.16)); }, MARBLE, [X - 0.4, Y - 0.05, 0, X + 0.4, Y + 0.65, T + 0.4], true, X + Y + 0.83);
  ball(X, Y + 0.3, T + 0.5, 0.24, n > 1 ? NETTLE : LEAF, Math.round(X * 3 + Y), X + Y + 0.84);
}
/** Clipped leaves, round, with a few flat facets. */
function ball(X: number, Y: number, Z: number, r: number, m: number, s: number, d: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, e = z - Z; return mx(hy(a, b, e) - r, (ab(a) + ab(b) + ab(e)) * 0.577 - r * 0.96) + 0.03 * h2(Math.floor((a - b) * 14), Math.floor(e * 14 + (a + b) * 6), s); }, m, [X - r - 0.05, Y - r - 0.05, Z - r, X + r + 0.05, Y + r + 0.05, Z + r + 0.05], true, d, (x, y, z) => (h2(Math.floor((x - y) * 11), Math.floor(z * 13 + (x + y) * 5), s) - 0.5) * 1.0 + 0.2);
}
/** THE STAIR through a wall: six steps up a tile, a landing on the wall's own row; walked over, so it is of the ground's picture. */
function stair(tx: number, y: number): void {
  const N = 6;
  put((x, yy, z) => {
    const w = yy - y, k = Math.floor((2 - w) * N), top = w <= 1 ? RISE : (RISE * mn(N, mx(0, k) + 1)) / N;
    const run = mx(ab(x - tx - 1) - 1, ab(w - 0.95) - 1.05, z - top), side = mx(ab(x - tx + 0.5) - 0.52, ab(w - 0.5) - 0.5, z - RISE);
    return mn(run * 0.6, side);
  }, MARBLE, [tx - 1.05, y - 0.1, 0, tx + 2, y + 2, RISE], false, tx + y, (x, yy, z) => { const w = yy - y; return w > 1.02 && fr((2 - w) * N + 0.06) < 0.26 ? 0.75 : z > RISE - 0.02 ? (fr(yy * 2 + 0.3) < 0.08 || fr(x + 0.5 * (Math.floor(yy * 2 + 0.3) & 1)) < 0.05 ? -1.7 : -0.55) : 0; });
}
/** The parapet at the hill's edge: where the place ends and the city lies below. Its rail is gone here and there. */
function edge(i: number, j: number, onX: boolean, s: number): void {
  const gone = h2(i, j, 24) < 0.05 + 0.16 * wildAt(j), X = onX ? i + 0.5 : i + 0.8, Y = onX ? j + 0.8 : j + 0.5;
  put((x, y, z) => { const u = onX ? x - X : y - Y, w = onX ? y - Y : x - X; const post = mx(ab(ab(u) - 0.5) - 0.09, ab(w) - 0.12, z - 0.5), low = mx(ab(u) - 0.5, ab(w) - 0.13, z - 0.07); return gone ? mn(low, mx(post, z - 0.2 - 0.3 * s)) : mn(low, post, mx(ab(u) - 0.5, ab(w) - 0.09, ab(z - 0.43) - 0.05), baluster(fr((onX ? x : y) * 3) / 3 - 1 / 6, w, z)); },
    MARBLE, onX ? [i, Y - 0.2, 0, i + 1, Y + 0.2, 0.56] : [X - 0.2, j, 0, X + 0.2, j + 1, 0.56], true, X + Y + 0.2);
}
/** A lantern on its post; lit, it burns on into the morning. */
function lantern(X: number, Y: number, lit: boolean): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.17, ab(b) - 0.17, z - 0.14), mx(oct(a, b, 0.085 - 0.02 * z), z - 1.12), mx(ab(a) - 0.13, ab(b) - 0.13, ab(z - 1.13) - 0.035), mx(ab(ab(a) - 0.1) - 0.018, ab(ab(b) - 0.1) - 0.018, ab(z - 1.3) - 0.16), mx(ab(a) - 0.15 + mx(0, z - 1.47) * 0.75, ab(b) - 0.15 + mx(0, z - 1.47) * 0.75, ab(z - 1.56) - 0.1), mx(ab(a) - 0.055, ab(b) - 0.055, ab(z - 1.26) - 0.1)); },
    (x, y, z) => (z > 1.16 && z < 1.38 && hy(x - X, y - Y) < 0.085 ? (lit ? FIRE : WHITE) : z > 1.1 ? IRON : MARBLE), [X - 0.2, Y - 0.2, 0, X + 0.2, Y + 0.2, 1.7], true, X + Y);
  if (lit) A.lamp(X, Y, 1.28, 2.1, 1.5, { fall: -1, dark: true, round: true });
}
/** The gilt lamp post, taller, of iron and gold. */
function lamppost(X: number, Y: number, lit: boolean): void {
  put((x, y, zz) => { const z = zz / 1.22, a = x - X, b = y - Y; return mn(mx(oct(a, b, 0.17 - z * 0.3), z - 0.3), mx(oct(a, b, 0.045), z - 1.75), mx(oct(a, b, 0.09), ab(z - 0.95) - 0.05), mx(oct(a, b, 0.11 + (z - 1.75) * 0.16), ab(z - 1.95) - 0.2), mx(oct(a, b, 0.18 - (z - 2.15) * 0.8), ab(z - 2.25) - 0.1)); },
    (_x, _y, zz) => { const z = zz / 1.22; return (z > 1.78 && z < 2.12 ? (lit ? FIRE : WHITE) : z > 2.12 || ab(z - 0.95) < 0.06 || z < 0.1 ? GILT : IRON); }, [X - 0.25, Y - 0.25, 0, X + 0.25, Y + 0.25, 2.95], true, X + Y);
  if (lit) A.lamp(X, Y, 2.35, 2.5, 1.7, { fall: -1, dark: true, round: true });
}
function bay(X: number, Y: number, s: number, wild: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.23 - z * 0.06, ab(b) - 0.23 - z * 0.06, z - 0.42), mx(ab(ab(a) - 0.23) - 0.035, ab(ab(b) - 0.23) - 0.035, z - 0.5), mx(oct(a, b, 0.035), z - 1.0)); }, (x, y, z) => (z > 0.42 || (ab(ab(x - X) - 0.23) < 0.04 && ab(ab(y - Y) - 0.23) < 0.04) ? WOOD : LEAD), [X - 0.33, Y - 0.33, 0, X + 0.33, Y + 0.33, 1.05], true, X + Y);
  ball(X, Y, 1.22, 0.34 + 0.05 * wild, LEAF, s, X + Y + 0.01);
}
function bench(X: number, Y: number, alongX = true): void {
  put((x, y, z) => { const u = alongX ? x - X : y - Y, w = alongX ? y - Y : x - X; return mn(mx(ab(u) - 0.62, ab(w) - 0.2, ab(z - 0.4) - 0.045), mx(ab(ab(u) - 0.42) - 0.075, ab(w) - 0.15 + 0.05 * Math.sin(z * 9), z - 0.38)); }, MARBLE, alongX ? [X - 0.65, Y - 0.24, 0, X + 0.65, Y + 0.24, 0.46] : [X - 0.24, Y - 0.65, 0, X + 0.24, Y + 0.65, 0.46], true, X + Y);
}
function urn(X: number, Y: number, s: number, wild: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, t = z - 0.42, q = oct(a, b, t < 0.1 ? 0.13 - t * 0.5 : t < 0.3 ? 0.08 + (t - 0.1) * 0.95 : 0.27 - (t - 0.3) * 0.2); return mn(mx(ab(a) - 0.24, ab(b) - 0.24, z - 0.36), mx(ab(a) - 0.29, ab(b) - 0.29, ab(z - 0.38) - 0.04), mx(q, ab(z - 0.65) - 0.24), mx(oct(a, b, 0.3), ab(z - 0.89) - 0.035)); }, MARBLE, [X - 0.34, Y - 0.34, 0, X + 0.34, Y + 0.34, 0.95], true, X + Y);
  roses(X, Y, 0.95, 0.27, s, X + Y + 0.01, wild);
}
/** A mound of rose leaves, its blooms few and large. */
function roses(X: number, Y: number, Z: number, r: number, s: number, d: number, wild: number): void {
  const P = Array.from({ length: r > 0.35 ? 2 : 3 }, (_, i) => { const t = i * 2.2 + s, q = r * (0.3 + 0.45 * h2(i, s, 7)); return [X + Math.cos(t) * q, Y + Math.sin(t) * q, Z + r * (0.62 + 0.3 * h2(i, s, 8)), (r > 0.35 ? 0.1 : 0.08) + 0.035 * h2(i, s, 9)]; }), m = wild > 0.62 && h2(s, 4) < 0.5 ? NETTLE : LEAF;
  const bloom: F3 = (x, y, z) => { let e = 9; for (const q of P) e = mn(e, mx(hy(x - q[0], y - q[1], z - q[2]) - q[3], q[2] - 0.04 - z)); return e; };
  put((x, y, z) => { const a = x - X, b = y - Y, e = z - Z, g = Math.atan2(b, a); return mn((hy(a, b, e * 1.25) - r * (0.92 + 0.13 * Math.sin(g * 5 + s) + 0.1 * Math.sin(e * 16 + g * 3))) * 0.7, bloom(x, y, z)); }, (x, y, z) => (bloom(x, y, z) < 0.012 ? ROSE : m), [X - r * 1.25, Y - r * 1.25, mx(0, Z - r), X + r * 1.25, Y + r * 1.25, Z + r * 1.1], true, d,
    (x, y, z) => (bloom(x, y, z) < 0.012 ? 0.7 : (h2(Math.floor((x - y) * 10), Math.floor(z * 12 + (x + y) * 5), s) - 0.5) * 1.3));
}
/** A tile's length of clipped box, knee high. */
function boxing(X: number, Y: number, alongX: boolean, wild: number, s: number): void {
  const h = 0.36 + 0.1 * wild * h2(s, 5);
  put((x, y, z) => { const u = alongX ? x - X : y - Y, w = alongX ? y - Y : x - X; return mx(ab(u) - 0.51, ab(w) - 0.2 - 0.03 * noise(x * 3, y * 3 + z * 3, 5), z - h - 0.12 * wild * mx(0, h2(Math.floor((x - y) * 6), Math.floor((x + y) * 3), 6) - 0.5)) * 0.85; }, LEAF, [X - 0.52, Y - 0.52, 0, X + 0.52, Y + 0.52, h + 0.1], true, X + Y, (x, y, z) => (z > h - 0.07 ? 0.5 : -0.3) + (h2(Math.floor((x - y) * 9), Math.floor(z * 12 + (x + y) * 4), 8) - 0.5) * 0.9);
}
function cone(X: number, Y: number, h: number, r: number, s: number, stand = true, d = X + Y): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mx(hy(a, b) - r * (1 - z / (h * 1.04)) - 0.02 * noise(x * 6, y * 6 + z * 5, s), 0.1 - z, z - h) * 0.85; }, YEW, [X - r - 0.04, Y - r - 0.04, 0, X + r + 0.04, Y + r + 0.04, h], stand, d, (x, y, z) => { const e = h2(Math.floor((x - y) * 7), Math.floor(z * 9 + (x + y) * 3), s); return (e > 0.85 ? 0.6 : e < 0.14 ? -0.5 : 0) + ((x - X) - (y - Y) > r * (1 - z / h) * 1.05 ? 2.2 : 0); });
}
/** A cypress, dark, narrow, as high as a house; its side toward the sun burns. */
function cypress(X: number, Y: number, h: number, s: number, stand: boolean): void {
  const r = 0.36 + h * 0.045;
  put((x, y, z) => { const a = x - X, b = y - Y, t = z / h, an = Math.atan2(b, a), q = r * Math.pow(mx(0, Math.sin(mn(1, t * 0.93 + 0.1) * 2.9)), 0.7) * (1 - 0.3 * t); return mn(mx(hy(a, b) - q * (0.9 + 0.12 * Math.sin(an * 4 + z * 2.2 + s)), 0.25 - z, z - h), mx(hy(a, b) - 0.08, z - 0.4)) * 0.8; }, YEW, [X - r - 0.1, Y - r - 0.1, 0, X + r + 0.1, Y + r + 0.1, h], stand, X + Y, (x, y, z) => { const k = fr((x - y) * 1.6 + z * 0.5 + h2(s, 1)); return (k < 0.22 ? -0.7 : k > 0.75 ? 0.45 : 0) + ((x - X) - (y - Y) > r * 0.92 ? 1.6 : 0) - 0.2; });
}
/** A great round tree: seven crowns grown into one, each a broad flat-sided lump. */
function crown(X: number, Y: number, h: number, s: number, stand: boolean): void {
  const P = Array.from({ length: 7 }, (_, i) => { const t = i * 2.4 + s, q = 0.72 * Math.sqrt(i / 7); return [X + Math.cos(t) * q, Y + Math.sin(t) * q, h * (0.86 - 0.34 * (i / 7)) - 0.35, 0.46 + 0.2 * h2(i, s, 2)]; });
  put((x, y, z) => { let e = mx(hy(x - X, y - Y) - 0.12, z - h * 0.6); for (const q of P) { const a = x - q[0], b = y - q[1], c = (z - q[2]) * 1.15; e = mn(e, mx(hy(a, b, c) - q[3], (ab(a) + ab(b) + ab(c)) * 0.62 - q[3] * 0.98)); } return e * 0.8; }, (_x, _y, z) => (z < h * 0.3 ? WOOD : LEAF), [X - 1.4, Y - 1.4, 0, X + 1.4, Y + 1.4, h + 0.3], stand, X + Y, (x, y, z) => { const k = h2(Math.floor((x - y) * 5), Math.floor(z * 6 + (x + y) * 2), s); return (k > 0.8 ? 0.6 : k < 0.2 ? -0.6 : 0) - 0.3; });
}
/** A WEEPING WILLOW at the rim of her lawn: a leaning trunk, long curtains of leaf that hang nearly to the grass, gaps between them; the lantern hung in it. */
function willow(X: number, Y: number, s: number): void {
  const H = 2.35;
  put((x, y, z) => mn(capsule(x, y, z, [X, Y, 0], [X + 0.12, Y - 0.1, 1.2], 0.2, 0.14), capsule(x, y, z, [X + 0.12, Y - 0.1, 1.2], [X - 0.3, Y - 0.25, H], 0.13, 0.07), capsule(x, y, z, [X + 0.12, Y - 0.1, 1.2], [X + 0.6, Y + 0.2, H], 0.1, 0.06)), WOOD, [X - 0.6, Y - 0.6, 0, X + 0.9, Y + 0.5, H + 0.1], true, X + Y, (x, y, z) => (fr((x - y) * 5 + z * 0.8) < 0.3 ? -0.8 : 0.2));
  const N = 30, C = Array.from({ length: 6 }, (_, i) => { const t = i * 2.4 + s, q = i ? 0.62 : 0; return [X + Math.cos(t) * q, Y + Math.sin(t) * q, H + 0.12 * h2(i, s, 9) + (i ? -0.08 : 0.28), 0.5 + 0.14 * h2(i, s, 8)]; });
  const P = Array.from({ length: N }, (_, i) => { const t = i * 2.4 + s, q = 0.72 + 0.52 * h2(i, s, 2); return [X + Math.cos(t) * q, Y + Math.sin(t) * q, 0.28 + 1.25 * Math.pow(h2(i, s, 3), 1.4), 0.085 + 0.05 * h2(i, s, 4)]; });
  const near = (x: number, y: number, z: number): [number, number] => { let e = 9, n = 0; P.forEach((q, i) => { const k = mn(1, mx(0, (z - q[2]) / (H - q[2]))), a = x - (q[0] + (X - q[0]) * 0.3 * k * k), b = y - (q[1] + (Y - q[1]) * 0.3 * k * k), d = mx(hy(a, b) - q[3] * mn(1, 0.2 + 2.4 * k) * (1 + 0.16 * Math.sin(z * 13 + i)), q[2] - z, z - H - 0.05); if (d < e) (e = d), (n = i); }); return [e, n]; };
  put((x, y, z) => { let e = near(x, y, z)[0]; for (const q of C) { const a = x - q[0], b = y - q[1], c = (z - q[2]) * 1.35; e = mn(e, mx(hy(a, b, c) - q[3], (ab(a) + ab(b) + ab(c)) * 0.62 - q[3] * 0.98)); } return e * 0.72; }, LEAF, [X - 1.5, Y - 1.5, 0.25, X + 1.5, Y + 1.5, H + 0.75], true, X + Y + 0.02,
    (x, y, z) => { const [e, n] = near(x, y, z); return e < 0.02 ? (h2(n, s, 6) - 0.5) * 1.5 + (z < 0.9 ? 0.35 : 0) : (h2(Math.floor((x - y) * 5), Math.floor(z * 6 + (x + y) * 2), s) - 0.5) * 1.1 - 0.35; });
  const lx = X + 0.62, ly = Y + 0.72;
  put((x, y, z) => { const a = x - lx, b = y - ly; return mn(mx(hy(a, b) - 0.014, ab(z - 1.75) - 0.4), mx(ab(a) - 0.12 + mx(0, z - 1.32) * 0.8, ab(b) - 0.12 + mx(0, z - 1.32) * 0.8, ab(z - 1.2) - 0.2)); }, (x, y, z) => (z > 1.06 && z < 1.3 && mn(ab(ab(x - lx) - 0.1), ab(ab(y - ly) - 0.1)) > 0.02 ? WHITE : IRON), [lx - 0.16, ly - 0.16, 0.95, lx + 0.16, ly + 0.16, 2.2], true, X + Y + 0.9);
}
/** NETTLES standing in a bed: stems of dark wine, pairs of broad toothed leaves that droop, smaller toward the top. */
function nettle(i: number, j: number, h: number, stir: number, stand = true): void {
  const N = 4, P = Array.from({ length: N }, (_, k) => [i + 0.25 + 0.5 * (k & 1) + (h2(i * 4 + k, j, 1) - 0.5) * 0.3, j + 0.25 + 0.5 * (k >> 1) + (h2(i * 4 + k, j, 2) - 0.5) * 0.3, h * (0.75 + 0.4 * h2(i * 4 + k, j, 3)), h2(i * 4 + k, j, 4) * 3]);
  const stem: F3 = (x, y, z) => { let e = 9; for (const q of P) e = mn(e, mx(hy(x - q[0] - stir * z * 0.3, y - q[1]) - 0.026, z - q[2])); return e; };
  put((x, y, z) => {
    let e = stem(x, y, z);
    for (const q of P) {
      const a = x - q[0] - stir * z * 0.3, b = y - q[1], l = mn(4, mx(0, Math.floor((q[2] - z) / 0.13 + 0.2)));
      for (const n of [l, l + 1]) { const zz = q[2] - n * 0.13 - 0.02; if (zz < 0.12) continue; const t = q[3] + (n & 1) * 1.57, c = Math.cos(t), s = Math.sin(t), u = ab(a * c + b * s), w = ab(b * c - a * s), len = 0.1 + 0.045 * mn(3, n); e = mn(e, mx(u - len, w - 0.35 * mn(u + 0.02, len - u + 0.03) - 0.012 * (fr(u * 24) < 0.5 ? 1 : 0), ab(z - zz + u * (0.5 - stir)) - 0.022)); }
    }
    return e * 0.7;
  }, (x, y, z) => (stem(x, y, z) < 0.008 ? CLOTH : NETTLE), [i - 0.05, j - 0.05, 0, i + 1.05, j + 1.05, h * 1.2 + 0.05], stand, i + j + 1, (x, y, z) => (z > h * 0.75 ? 0.9 : z > h * 0.45 ? 0.2 : -0.7) + stir * 0.8);
}
/** A swan of stone or of clipped yew: a body like a boat, a high neck in an S, folded wings that stand a little off. `bow`: how far something has bent its neck down. */
function swanShape(X: number, Y: number, Z: number, k: number, bow: number): F3 {
  const N: V3[] = bow > 0.5 ? [[0.34, 0, 0.3], [0.5, 0, 0.72], [0.72, 0.02, 0.98], [0.98, 0.04, 0.9], [1.1, 0.05, 0.56], [1.08, 0.05, 0.16]] : [[0.34, 0, 0.28], [0.56, 0, 0.52], [0.52, 0, 0.82], [0.4, 0, 1.08], [0.5, 0, 1.27]];
  const H = N[N.length - 1], beak: V3 = bow > 0.5 ? [H[0] - 0.05, H[1], H[2] - 0.17] : [H[0] + 0.2, 0, H[2] - 0.07];
  return (x, y, z) => {
    // (seen from its side, looking to the left of the screen: a swan is its neck)
    const u = ((y - Y - x + X) * F) / k, w = ((x - X + y - Y) * F) / k, e = (z - Z) / k;
    const body = (hy((u + 0.04) / 0.56, w / 0.25, (e - 0.2) / 0.21) - 1) * 0.2, tail = capsule(u, w, e, [-0.4, 0, 0.26], [-0.74, 0, 0.4], 0.12, 0.02);
    let d = mn(body, tail);
    for (const s of [-1, 1]) {
      // (a wing half raised: broad at the shoulder, its quills going up and back to a point)
      const a = (u - 0.12) * 0.86 - (e - 0.3) * 0.5, b = (u - 0.12) * 0.5 + (e - 0.3) * 0.86, t = mn(1, mx(0, -a / 0.72));
      d = mn(d, mx(ab(b - 0.04) - 0.2 * (1 - t) - 0.03 * mx(0, Math.sin(-a * 17)) * t, -a - 0.72, a - 0.14, ab(w - s * (0.17 + 0.1 * t)) - 0.045) * 0.8);
    }
    for (let i = 0; i < N.length - 1; i++) d = mn(d, capsule(u, w, e, N[i], N[i + 1], 0.1 - i * 0.012, 0.09 - i * 0.012));
    return mn(d, capsule(u, w, e, H, beak, 0.07, 0.022)) * k * 0.8;
  };
}
function stoneSwan(X: number, Y: number, bow: number, s: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.32, ab(b) - 0.32, z - 0.62), mx(ab(a) - 0.39, ab(b) - 0.39, ab(z - 0.64) - 0.05), mx(ab(a) - 0.39, ab(b) - 0.39, z - 0.12)); }, MARBLE, [X - 0.42, Y - 0.48, 0, X + 0.42, Y + 0.48, 0.7], true, X + Y);
  const f = swanShape(X, Y - 0.04, 0.68, 0.72, bow);
  put(f, MARBLE, [X - 0.85, Y - 0.85, 0.4, X + 0.85, Y + 0.85, 1.75], true, X + Y + 0.02, () => 0.25);
  if (bow > 0.5) {
    // (the vine has come up behind it, twice round the neck, and draws it down to the ground)
    const at = (u: number, w: number, z: number): V3 => [X + (w - u) * F, Y + (w + u) * F, z];
    vine([at(1.0, 0.5, 0), at(0.86, 0.36, 0.3), at(0.92, 0.2, 0.62), at(0.72, 0.16, 0.86), at(0.84, -0.06, 0.96), at(0.92, 0.14, 1.02), at(0.72, 0.16, 1.2), at(0.6, 0.12, 1.3)], 0.045, s, 3, true, X + Y + 0.3);
  }
}
function topiary(X: number, Y: number, s: number): void {
  const f = swanShape(X, Y, 0.3, 1.02, 0);
  put((x, y, z) => mn(f(x, y, z), mx(hy(x - X, y - Y) - 0.42 + z * 0.4, z - 0.42)) + 0.02 * noise(x * 7, y * 7 + z * 7, s), YEW, [X - 0.95, Y - 0.95, 0, X + 0.95, Y + 0.95, 1.72], true, X + Y, (x, y, z) => (h2(Math.floor((x - y) * 9), Math.floor(z * 10 + (x + y) * 4), s) - 0.5) * 0.9 + (z > 1.1 ? 0.6 : 0.1));
}
/** A fountain that stands still: a round basin, a stem, a dish, a swan of stone on it (or the four royals, back to back). */
function fountain(X: number, Y: number, R: number, royal: boolean, wild: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, q = mx(oct(a, b, R), hy(a, b) - R * 1.05); return mn(mx(q, z - 0.36, -mx(q + 0.16, 0.2 - z)), mx(ab(q + 0.06) - 0.13, ab(z - 0.38) - 0.045)); }, (x, y, z) => (z < 0.215 && z > 0.1 && mx(oct(x - X, y - Y, R), hy(x - X, y - Y) - R * 1.05) < -0.17 ? WATER : MARBLE), [X - R - 0.1, Y - R - 0.1, 0, X + R + 0.1, Y + R + 0.1, 0.44], true, X + Y - R * 0.7, (x, y, z) => (z < 0.215 && hy(x - X, y - Y) < R - 0.2 ? (noise(x * 1.2, y * 3, 5) > 0.6 ? -2.4 : -3.6) : 0));
  put((x, y, z) => { const a = x - X, b = y - Y, r = z < 0.3 ? 0.26 : z < 0.72 ? 0.12 : 0.12 + (z - 0.72) * 2.4; return mn(mx(oct(a, b, r), z - 0.95), mx(oct(a, b, 0.62), ab(z - 0.96) - 0.045)); }, MARBLE, [X - 0.68, Y - 0.68, 0.1, X + 0.68, Y + 0.68, 1.02], true, X + Y);
  if (!royal) { const f = swanShape(X, Y, 0.98, 0.72, 0); put(f, MARBLE, [X - 0.7, Y - 0.7, 0.95, X + 0.7, Y + 0.7, 2.05], true, X + Y + 0.02, () => 0.3); }
  else for (let k = 0; k < 4; k++) figure(X + [0.26, 0, -0.26, 0][k], Y + [0, 0.26, 0, -0.26][k], 0.98, 0.7, k, X + Y + [0.2, 0.2, -0.2, -0.2][k] * 0.1 + 0.02);
  if (wild > 0.4) vine([[X + R + 0.1, Y + 0.5, 0], [X + R - 0.1, Y + 0.35, 0.42], [X + 0.9, Y + 0.3, 0.34], [X + 0.45, Y + 0.25, 0.7], [X + 0.3, Y - 0.1, 1.05], [X - 0.05, Y + 0.3, 1.2], [X + 0.1, Y + 0.35, 1.6]], 0.06, 91, 5, true, X + Y + 0.5);
}
/** A statue of one of the royals: a long robe in broad folds, a narrow crown; its face plain. */
function figure(X: number, Y: number, Z: number, k: number, s: number, d: number): void {
  put((x, y, z) => { const a = (x - X) / k, b = (y - Y) / k, e = (z - Z) / k, an = Math.atan2(b, a); return mn(mx(hy(a, b * 1.15) - (0.3 - e * 0.16 + 0.04 * Math.sin(an * 6 + s)) - mx(0, ab(e - 1.08) < 0.16 ? 0.09 - ab(e - 1.08) * 0.5 : 0), e - 1.24), mx(hy(a, b, (e - 1.4) * 0.8) - 0.12), mx(ab(hy(a, b) - 0.1) - 0.025, ab(e - 1.55) - 0.06), capsule(a, b, e, [0.18, 0.16, 1.1], [0.05, 0.28, 0.82], 0.07, 0.055)) * k * 0.8; }, MARBLE, [X - 0.42 * k, Y - 0.42 * k, Z, X + 0.42 * k, Y + 0.42 * k, Z + 1.66 * k], true, d);
}
/** THE PAVILION, white, falling in: a round of eight columns on three steps, two of them down, a dome with half its shell gone, its ribs bare against the morning. */
function pavilion(X: number, Y: number): void {
  const R = 1.95, H0 = 0.5, H1 = 2.55;
  const step = (r: number, z: number): F3 => (x, y, zz) => mx(hy(x - X, y - Y) - r, zz - z);
  // (its island: a rim of stones, grass, reeds)
  put((x, y, z) => mx(hy(x - X, y - Y) - 2.95 - 0.16 * noise(x * 2, y * 2, 3), z - 0.13), (x, y) => (hy(x - X, y - Y) > 2.72 ? GRAVEL : LAWN), [X - 3.2, Y - 3.2, 0, X + 3.2, Y + 3.2, 0.14], false, X + Y - 3);
  const s1 = step(2.5, 0.24), s2 = step(2.28, 0.37), s3 = step(2.1, H0);
  put((x, y, z) => mn(s1(x, y, z), s2(x, y, z), s3(x, y, z)), MARBLE, [X - 2.52, Y - 2.52, 0, X + 2.52, Y + 2.52, H0 + 0.01], false, X + Y - 2, (x, y, z) => (z > H0 - 0.01 ? (fr(hy(x - X, y - Y) * 1.5) < 0.08 ? -0.9 : fr(Math.atan2(y - Y, x - X) * 2.55) < 0.05 ? -0.8 : 0) : 0));
  const DOWN = [1, 6];
  for (let k = 0; k < 8; k++) {
    const t = (k + 0.5) * 0.7854, cx = X + Math.cos(t) * (R - 0.12), cy = Y + Math.sin(t) * (R - 0.12), top = DOWN.includes(k) ? H0 + (k === 1 ? 0.55 : 0.95) : H1;
    put((x, y, z) => { const a = x - cx, b = y - cy, an = Math.atan2(b, a); return mn(mx(hy(a, b) - 0.16 + 0.02 * (z - H0) - 0.012 * ab(Math.sin(an * 5)), z - top - (DOWN.includes(k) ? 0.18 * Math.sin(an * 2 + k) : 0)), mx(ab(a) - 0.21, ab(b) - 0.21, z - H0 - 0.12), top === H1 ? mx(ab(a) - 0.2 - (z - H1 + 0.14) * 0.3, ab(b) - 0.2 - (z - H1 + 0.14) * 0.3, ab(z - H1 + 0.07) - 0.08) : 9); }, MARBLE, [cx - 0.28, cy - 0.28, H0 - 0.02, cx + 0.28, cy + 0.28, top + 0.2], true, X + Y + Math.sin(t + 0.785) * 2, (x, y) => (fr(Math.atan2(y - cy, x - cx) * 1.6) < 0.3 ? -0.35 : 0.1));
  }
  // (the ring over them, broken where the columns are down; the dome's shell, half of it gone; its ribs)
  const gap = (x: number, y: number): number => { let e = 9; for (const k of DOWN) { const t = (k + 0.5) * 0.7854, an = Math.atan2(y - Y, x - X) - t, w = Math.atan2(Math.sin(an), Math.cos(an)); e = mn(e, ab(w) * R - 0.62 - 0.12 * h2(Math.floor(x * 7), Math.floor(y * 7), 4)); } return e; };
  put((x, y, z) => { const q = hy(x - X, y - Y); return mx(ab(q - R + 0.12) - 0.2 - (z > H1 + 0.24 ? 0.07 : 0), ab(z - H1 - 0.18) - 0.18, -gap(x, y)) * 0.85; }, MARBLE, [X - R - 0.2, Y - R - 0.2, H1, X + R + 0.2, Y + R + 0.2, H1 + 0.37], true, X + Y + 2.02, (x, y, z) => (ab(z - H1 - 0.24) < 0.025 ? -1 : fr(Math.atan2(y - Y, x - X) * 3.8) < 0.05 ? -0.8 : 0.15));
  const Z = H1 + 0.32, D = R - 0.05;
  put((x, y, z) => {
    const a = x - X, b = y - Y, e = (z - Z) * 1.22, q = hy(a, b, e), an = Math.atan2(b, a), n = noise(an * 2.2 + 4, e * 1.7, 6) * 1.1 + 0.55 * Math.sin(an - 0.35) - 0.2 * e;
    const shell = mx(ab(q - D) - 0.05, Z - z, n - 0.42), rib = mx(ab(q - D) - 0.065, ab(Math.sin(an * 4)) * hy(a, b) / 4 - 0.045, Z - z, n - 1.02 - 0.25 * h2(Math.floor(an * 1.27 + 9), 2, 7)), eye = mx(ab(hy(a, b) - 0.36) - 0.07, ab(z - Z - 1.53) - 0.07);
    return mn(shell, rib, eye) * 0.62;
  }, (x, y, z) => { const a = x - X, b = y - Y, e = (z - Z) * 1.22; return hy(a, b, e) < D - 0.02 ? MARBLE : ab(Math.sin(Math.atan2(b, a) * 4)) * hy(a, b) / 4 < 0.05 ? MARBLE : LEAD; }, [X - D - 0.1, Y - D - 0.1, Z - 0.02, X + D + 0.1, Y + D + 0.1, Z + 1.75], true, X + Y + 2.04, (x, y, z) => (fr((z - Z) * 3.2) < 0.09 ? -0.7 : 0));
  // (what came down: a column across the steps into the water, drums, a piece of the ring)
  const fall = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number): void => put((x, y, z) => { const L = hy(bx - ax, by - ay, bz - az), t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay) + (z - az) * (bz - az)) / (L * L); return mx(capsule(x, y, z, [ax, ay, az], [bx, by, bz], r, r * 0.9), ab(fr(t * L / 0.62) - 0.5) * 0.62 - 0.29, -t, t - 1) * 0.8; }, MARBLE, [mn(ax, bx) - r, mn(ay, by) - r, 0, mx(ax, bx) + r, mx(ay, by) + r, mx(az, bz) + r], true, (ax + ay + bx + by) / 2 + 0.4);
  fall(X + 1.25, Y + 1.9, 0.55, X + 0.7, Y + 3.9, 0.06, 0.17); fall(X + 2.5, Y + 0.6, 0.3, X + 3.6, Y + 1.3, 0.06, 0.17);
  put((x, y, z) => { const q = hy(x - X - 0.3, y - Y - 0.9); return mx(ab(q - 2.4) - 0.17, ab(Math.atan2(y - Y - 0.9, x - X - 0.3) - 0.9) - 0.24, ab(z - 0.12) - 0.16 + (x - X - 1.9) * 0.1) * 0.8; }, MARBLE, [X + 1, Y + 1.8, 0, X + 2.7, Y + 3.6, 0.36], true, X + Y + 4.6);
  // (vines up it, and what grows on the island)
  vine([[X - 2.1, Y + 1.5, 0.1], [X - 1.5, Y + 1.35, 0.7], [X - 0.95, Y + 1.75, 1.3], [X - 0.7, Y + 1.85, 2.0], [X - 0.3, Y + 1.95, 2.65], [X + 0.5, Y + 1.9, 2.95], [X + 0.9, Y + 1.75, 2.6], [X + 0.95, Y + 1.9, 2.1]], 0.075, 61, 5, true, X + Y + 2.2);
  vine([[X + 2.2, Y - 0.7, 0.1], [X + 1.95, Y - 0.5, 0.9], [X + 1.85, Y - 0.85, 1.7], [X + 1.95, Y - 0.6, 2.5], [X + 1.75, Y - 0.1, 3.0], [X + 1.3, Y + 0.4, 3.7]], 0.065, 62, 5, true, X + Y + 2.25);
  for (let k = 0; k < 9; k++) { const t = k * 0.7 + 0.2, r = 2.72; reeds(X + Math.cos(t) * r, Y + Math.sin(t) * r, 70 + k, 0.55 + 0.3 * h2(k, 3)); }
}
function reeds(X: number, Y: number, s: number, h: number): void {
  const P = Array.from({ length: 7 }, (_, i) => { const t = i * 2.4 + s, q = 0.2 * Math.sqrt(i / 7); return [X + Math.cos(t) * q, Y + Math.sin(t) * q, (h2(i, s, 1) - 0.5) * 0.35, (h2(i, s, 2) - 0.5) * 0.35, h * (0.7 + 0.5 * h2(i, s, 3))]; });
  put((x, y, z) => { let e = 9; for (const q of P) { const t = z / q[4]; e = mn(e, mx(hy(x - q[0] - q[2] * t * t, y - q[1] - q[3] * t * t) - 0.028 * (1.15 - t) - (t > 0.72 && t < 0.95 && q[4] > h ? 0.025 : 0), z - q[4])); } return e * 0.8; }, (_x, _y, z) => (z > h * 0.8 ? WOOD : NETTLE), [X - 0.55, Y - 0.55, 0, X + 0.55, Y + 0.55, h * 1.25], true, X + Y, (_x, _y, z) => z * 1.2 - 0.3);
}
/** Lily pads and their flowers, on the water: few. */
function lilies(X: number, Y: number, s: number): void {
  for (let i = 0; i < 4; i++) { const a = X + (h2(i, s, 1) - 0.5) * 1.5, b = Y + (h2(i, s, 2) - 0.5) * 1.1, r = 0.15 + 0.12 * h2(i, s, 3), t = h2(i, s, 4) * 6; put((x, y, z) => mx(hy(x - a, y - b) - r, z - 0.025, 0.05 - ab(Math.sin((Math.atan2(y - b, x - a) - t) / 2)) * 0.6 * hy(x - a, y - b) - 0.02), LEAF, [a - r, b - r, 0, a + r, b + r, 0.03], false, a + b, () => 0.2); if (i === 0) put((x, y, z) => mx(hy(x - a, y - b) - 0.06 - z * 0.5, z - 0.14), WHITE, [a - 0.16, b - 0.16, 0, a + 0.16, b + 0.16, 0.15], false, a + b); }
}
/** A boat at its landing: planks on posts out over the water, a white boat with a swan's neck for its prow. */
function landing(X: number, Y: number, n: number, boat: number): void {
  // (from the bank at Y out over the water, toward -y)
  put((x, y, z) => { const a = x - X, b = Y - y; return mn(mx(ab(a) - 0.52, ab(b - n / 2) - n / 2, ab(z - 0.2) - 0.035), mx(ab(ab(a) - 0.48) - 0.055, ab(fr(b / 1.1) * 1.1 - 0.55) - 0.055, z - 0.36)); }, WOOD, [X - 0.56, Y - n, 0, X + 0.56, Y, 0.38], false, X + Y, (_x, y, z) => (z > 0.2 ? (h2(Math.floor((Y - y) / 0.2), 3, 5) - 0.5) * 1.1 - (fr((Y - y) / 0.2) < 0.16 ? 1.3 : 0) : 0));
  if (!boat) return;
  const bx = X + boat, by = Y - n * 0.62;
  put((x, y, z) => { const u = (y - by), w = x - bx, t = u / 0.95, half = 0.36 * (1 - t * t); return mn(mx(ab(w) - half - z * 0.18, ab(u) - 0.95, z - 0.3 - 0.12 * t * t, -mx(ab(w) - half + 0.05 - z * 0.18, 0.1 - z)), mx(ab(w) - 0.3, ab(ab(u + 0.1) - 0.35) - 0.07, ab(z - 0.24) - 0.025)) * 0.75; }, (x, _y, z) => (z > 0.21 && z < 0.27 && ab(x - bx) < 0.28 ? WOOD : WHITE), [bx - 0.5, by - 1, 0, bx + 0.5, by + 1, 0.46], true, bx + by, () => -0.6);
  put((x, y, z) => { const N: V3[] = [[0.9, 0, 0.25], [1.02, 0, 0.55], [0.92, 0, 0.85], [1.0, 0, 1.0], [1.14, 0, 0.93]]; let e = 9; for (let i = 0; i < 4; i++) e = mn(e, capsule(y - by, x - bx, z, N[i], N[i + 1], 0.075 - i * 0.008, 0.067 - i * 0.012)); return e; }, (_x, y, z) => (y - by > 1.06 && z > 0.88 ? GILT : WHITE), [bx - 0.12, by + 0.8, 0.15, bx + 0.12, by + 1.25, 1.1], true, bx + by + 0.6, () => -0.4);
}
function nest(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, q = hy(a, b), an = Math.atan2(b, a); return mx(hy(q, z * 1.4) - 0.52 - 0.04 * Math.sin(an * 11 + z * 20), z - 0.3 + 0.12 * mx(0, 1 - q * 3)) * 0.7; }, (x, y, z) => (z > 0.15 && hy(x - X, y - Y) < 0.22 ? WHITE : WOOD), [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, 0.36], true, X + Y, (x, y, z) => (fr(Math.atan2(y - Y, x - X) * 3 + z * 9) < 0.3 ? -0.9 : 0.4));
}
/** A gate of iron between two piers; `open` 0 to 1: its two leaves swung in. */
const GATEH = 1.7;
function gatePiers(X: number, Y: number, onX: boolean): void {
  for (const s of [-1, 1]) { const cx = X + (onX ? s * 0.78 : 0), cy = Y + (onX ? 0 : s * 0.78); put((x, y, z) => { const a = x - cx, b = y - cy; return mn(mx(ab(a) - 0.21, ab(b) - 0.21, z - GATEH), mx(ab(a) - 0.27, ab(b) - 0.27, ab(z - GATEH) - 0.05), mx(ab(a) - 0.27, ab(b) - 0.27, z - 0.16), hy(a, b, z - GATEH - 0.24) - 0.19); }, MARBLE, [cx - 0.3, cy - 0.3, 0, cx + 0.3, cy + 0.3, GATEH + 0.45], true, cx + cy); }
}
function gateLeaves(X: number, Y: number, onX: boolean, open: number): Put[] {
  return gathered(() => { for (const s of [-1, 1]) {
    const t = open * 1.4, c = Math.cos(t), q = Math.sin(t), hx = s * 0.57;
    put((x, y, z) => { const a0 = (onX ? x - X : y - Y) - hx, b0 = onX ? y - Y : x - X, a = -s * a0, u = a * c - b0 * q, w = a * q + b0 * c, arch = 1.32 + 0.3 * mx(0, u) ; return mn(mx(ab(fr(u / 0.14) - 0.5) * 0.14 - 0.02, ab(w) - 0.02, z - arch, 0.05 - z), mx(mn(ab(z - 0.14), ab(z - 0.95), ab(z - arch + 0.06)) - 0.03, ab(w) - 0.025), mx(mn(ab(u - 0.02), ab(u - 0.54)) - 0.03, ab(w) - 0.03, z - arch)) > 0 || u < -0.01 || u > 0.57 ? mx(mn(mx(ab(fr(u / 0.14) - 0.5) * 0.14 - 0.02, ab(w) - 0.02, z - arch, 0.05 - z), mx(mn(ab(z - 0.14), ab(z - 0.95), ab(z - arch + 0.06)) - 0.03, ab(w) - 0.025), mx(mn(ab(u - 0.02), ab(u - 0.54)) - 0.03, ab(w) - 0.03, z - arch)), -u - 0.01, u - 0.57) * 0.8 : -0.004; },
      (_x, _y, z) => (ab(z - 0.95) < 0.04 ? GILT : IRON), [X - 0.75, Y - 0.75, 0, X + 0.75, Y + 0.75, 1.6], true, X + Y + s * 0.02);
  } });
}
function arbour(X: number, Y: number, alongX: boolean, wild: number, s: number): void {
  // (an arch over the walk: four posts, hoops, roses over it; nothing of it at a man's height but the posts)
  put((x, y, z) => { const u = alongX ? x - X : y - Y, w = alongX ? y - Y : x - X, q = z < 1.55 ? ab(w) - 1.02 : hy(w, (z - 1.55) * 1.2) - 1.02; return mn(mx(ab(q) - 0.04, ab(ab(u) - 0.42) - 0.045), mx(ab(q) - 0.03, ab(u) - 0.42, ab(fr(z * 2.2) - 0.5) * 0.45 - 0.03, 1.4 - z)) * 0.8; }, WOOD, alongX ? [X - 0.5, Y - 1.1, 0, X + 0.5, Y + 1.1, 2.5] : [X - 1.1, Y - 0.5, 0, X + 1.1, Y + 0.5, 2.5], true, X + Y + 0.9);
  for (let k = 0; k < 5; k++) { const t = 0.35 + k * 0.62, w = -Math.cos(t) * 1.05, z = 1.55 + Math.sin(t) * 0.88; roses(X + (alongX ? (h2(k, s) - 0.5) * 0.4 : w), Y + (alongX ? w : (h2(k, s) - 0.5) * 0.4), z, 0.3, s * 5 + k, X + Y + 0.92, wild); }
}
/** THE HAND: a groom's, clipped out of the hedge with all the rest of him still in it: a wrist, a palm, four fingers and a thumb, of yew. */
function hand(X: number, Y: number, Z: number): void {
  const n: F3 = (x, y, z) => {
    // (seen from the front: g across, z up; the fingers part, two of them bent)
    const g = (x - X - y + Y) * F, k = (x - X + y - Y) * F, e = z - Z;
    let d = capsule(g, k, e, [0.02, 0, -0.35], [0, 0, 0.32], 0.19, 0.15);
    d = mn(d, mx(ab(g) - 0.27 + mx(0, 0.5 - e) * 0.35, ab(k) - 0.12, ab(e - 0.55) - 0.24));
    const T = [[-0.21, 0.76, -0.36, 1.2, -0.36, 1.42], [-0.07, 0.8, -0.1, 1.34, -0.04, 1.62], [0.08, 0.8, 0.14, 1.32, 0.24, 1.56], [0.21, 0.74, 0.36, 1.08, 0.5, 1.2]];
    for (const q of T) d = mn(d, capsule(g, k, e, [q[0], 0, q[1]], [q[2], 0.04, q[3]], 0.078, 0.07), capsule(g, k, e, [q[2], 0.04, q[3]], [q[4], 0.13, q[5]], 0.07, 0.052));
    return mn(d, capsule(g, k, e, [-0.24, 0.02, 0.45], [-0.5, 0.08, 0.72], 0.09, 0.075), capsule(g, k, e, [-0.5, 0.08, 0.72], [-0.56, 0.12, 0.95], 0.075, 0.055)) + 0.012 * noise(x * 9, y * 9 + z * 9, 3);
  };
  put(n, YEW, [X - 0.62, Y - 0.62, Z - 0.4, X + 0.62, Y + 0.62, Z + 1.75], true, X + Y + 0.6, (x, y, z) => (h2(Math.floor((x - y) * 11), Math.floor(z * 12 + (x + y) * 4), 5) - 0.5) * 0.8 + 0.5 + ((x - X - y + Y) > 0.35 ? 0.9 : 0));
}
/** A TABLE LAID AND LEFT: a long white cloth to the grass, silver and glass on it, a chair pushed back, a vine lying down the middle of it. */
function table(X: number, Y: number, l: number, s: number, vined: boolean): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mx(ab(a) - l + 0.03 * Math.sin(b * 13 + s) * (0.7 - z), ab(b) - 0.42 + 0.035 * Math.sin(a * 10 + s) * (0.7 - z), z - 0.62) * 0.85; }, WHITE, [X - l - 0.05, Y - 0.5, 0, X + l + 0.05, Y + 0.5, 0.64], true, X + Y, (x, y, z) => (z > 0.6 ? -0.4 : -0.7 - (fr((ab(y - Y) > 0.36 ? x : y) * 2.3 + s * 0.3) < 0.25 ? 0.9 : 0)));
  const n = Math.floor(l * 2.6);
  put((x, y, z) => { let e = 9; for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const a = x - X - ((i + 0.5) / n - 0.5) * 2 * l, b = y - Y - q * 0.22, r = h2(i, s + q, 4); e = mn(e, r < 0.6 ? mx(hy(a, b) - 0.1, z - 0.655) : r < 0.85 ? mx(hy(a, b) - 0.03 - mx(0, z - 0.74) * 0.35, z - 0.86) : 9); } return mn(e, mx(oct(x - X, y - Y, 0.035), z - 1.02), mx(ab(x - X) - 0.2, ab(y - Y) - 0.03, ab(z - 0.95) - 0.03)); }, (x, y, z) => (z > 0.9 && hy(x - X, y - Y) < 0.25 ? GILT : hy(x - X, y - Y) < 0.045 ? GILT : LEAD), [X - l, Y - 0.4, 0.6, X + l, Y + 0.4, 1.05], true, X + Y + 0.01, () => 1);
  if (vined) vine([[X - l - 0.4, Y + 0.3, 0], [X - l - 0.05, Y + 0.25, 0.6], [X - l * 0.4, Y + 0.1, 0.74], [X + l * 0.2, Y - 0.12, 0.76], [X + l * 0.7, Y + 0.15, 0.74], [X + l + 0.1, Y + 0.3, 0.5], [X + l + 0.3, Y + 0.35, 0.05]], 0.05, s + 40, 5, true, X + Y + 0.42);
}
function chair(X: number, Y: number, t: number, tipped: boolean): void {
  const c = Math.cos(t), q = Math.sin(t);
  put((x, y, z) => { const a0 = (x - X) * c + (y - Y) * q, b = -(x - X) * q + (y - Y) * c, a = tipped ? z - 0.24 : a0, e = tipped ? 0.4 - a0 : z; return mn(mx(ab(a) - 0.2, ab(b) - 0.2, ab(e - 0.4) - 0.045), mx(ab(ab(a) - 0.17) - 0.03, ab(ab(b) - 0.17) - 0.03, ab(e - 0.2) - 0.2), mx(ab(a + 0.19) - 0.03, ab(b) - 0.2 + mx(0, e - 0.85) * 0.9, ab(e - 0.72) - 0.32, -mx(ab(b) - 0.12, ab(e - 0.72) - 0.17))); }, (x, y, z) => { const a0 = (x - X) * c + (y - Y) * q, e = tipped ? 0.4 - a0 : z; return ab(e - 0.42) < 0.05 ? CLOTH : GILT; }, [X - 0.75, Y - 0.75, 0, X + 0.75, Y + 0.75, 1.06], true, X + Y);
}
/** The state coach, abandoned: gilt, a body slung between four wheels, its door hanging, a vine through its window. */
function coach(X: number, Y: number): void {
  const wheel = (u: number, z: number, r: number): number => { const q = hy(u, z - r), an = Math.atan2(z - r, u) * 8 / 6.2832; return mn(ab(q - r + 0.04) - 0.045, mx(ab(fr(an) - 0.5) * q * 0.785 - 0.024, q - r), q - 0.09); };
  // (along x)
  put((x, y, z) => { const u = x - X, w = y - Y; let e = 9; for (const [c, r] of [[-1.05, 0.42], [1.0, 0.5]]) e = mn(e, mx(wheel(u - c, z, r), ab(ab(w) - 0.55) - 0.045)); return mn(e, mx(ab(u) - 1.35, ab(ab(w) - 0.3) - 0.05, ab(z - 0.5 - 0.06 * u * u) - 0.05), mx(ab(ab(u) - 1.0) - 0.05, ab(w) - 0.55, ab(z - 0.46) - 0.05)); }, (_x, y) => (ab(ab(y - Y) - 0.55) < 0.06 ? GILT : WOOD), [X - 1.6, Y - 0.65, 0, X + 1.6, Y + 0.65, 1.05], true, X + Y + 0.1);
  put((x, y, z) => { const u = x - X, w = y - Y, t = (z - 0.62) / 0.95, half = 0.62 + 0.18 * Math.sin(mn(1, mx(0, t)) * 1.9); return mn(mx(ab(u) - half, ab(w) - 0.42 - 0.06 * t, ab(z - 1.1) - 0.48, -mx(ab(ab(u) - 0.02) - 0.26, ab(z - 1.24) - 0.2, 0.4 - ab(w)), -mx(ab(w) - 0.24, ab(z - 1.24) - 0.2, 0.5 - ab(u))), mx(ab(u) - 0.9 + mx(0, z - 1.6) * 1.2, ab(w) - 0.56 + mx(0, z - 1.6) * 1.1, ab(z - 1.68) - 0.11), mx(oct(u, w, 0.1 - mx(0, z - 1.86) * 0.3), ab(z - 1.92) - 0.12)) * 0.85; }, (x, y, z) => (z > 1.55 || ab(z - 0.92) < 0.035 || z < 0.68 || ab(ab(x - X) - 0.33) < 0.03 ? GILT : ab(y - Y) < 0.36 && ab(x - X) < 0.55 ? IRON : CLOTH), [X - 0.95, Y - 0.6, 0.6, X + 0.95, Y + 0.6, 2.06], true, X + Y + 0.12);
}
function sentry(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mx(ab(a) - 0.4, ab(b) - 0.4, z - 1.72 - mx(0, 0.45 - mx(ab(a), ab(b))) * 1.05, -mx(ab(b) - 0.24, 0.1 - a, z > 1.3 ? hy(b, z - 1.3) - 0.24 : -1)) * 0.85; }, (x, y, z) => (z > 1.7 ? LEAD : ab(y - Y) < 0.25 && x > X + 0.05 && x < X + 0.38 ? IRON : fr((z + ab(x - X - y + Y) * 0.6) / 0.46) < 0.5 ? WHITE : LEAD), [X - 0.45, Y - 0.45, 0, X + 0.45, Y + 0.45, 2.25], true, X + Y, () => -0.9);
}
function railings(X: number, Y: number): void {
  put((x, y, z) => { const u = x - X, w = y - Y; return mn(mx(ab(fr(u * 5) - 0.5) / 5 - 0.022, ab(w) - 0.022, z - 0.98), mx(ab(fr(u * 5) - 0.5) / 5 - 0.045 + mx(0, z - 0.98) * 0.4, ab(w) - 0.03, ab(z - 1.02) - 0.07), mx(ab(u) - 0.5, ab(w) - 0.03, mn(ab(z - 0.16), ab(z - 0.82)) - 0.03), mx(ab(u) - 0.5, ab(w) - 0.1, z - 0.07)); }, (_x, _y, z) => (z > 0.93 ? GILT : z < 0.075 ? MARBLE : IRON), [X - 0.5, Y - 0.12, 0, X + 0.5, Y + 0.12, 1.12], true, X + Y);
}
/** What small things of the court were left out on the grass, by name. */
function court(name: string, X: number, Y: number, i: number): boolean {
  const is = (s: string): boolean => name.includes(s);
  if (is('card table')) { table(X, Y, 0.42, i, true); return true; }
  if (is('gilt chair')) { chair(X, Y, X < G.party.x + 0.3 ? 0 : X > G.party.x + 1 ? 3.14 : -1.57, Y > G.party.y + 1); return true; }
  if (is('candelabrum')) { put((x, y, z) => { const a = x - X, b = y - Y, g = (a - b) * F, k = (a + b) * F; return mn(mx(oct(a, b, 0.14 - z * 0.5), z - 0.16), mx(oct(a, b, 0.03), z - 1.4), mx(ab(hy(g, z - 1.4) - 0.26) - 0.025, ab(k) - 0.025, z - 1.4), mx(ab(ab(g) - 0.26) - 0.03, ab(k) - 0.03, ab(z - 1.47) - 0.1), mx(ab(g) - 0.03, ab(k) - 0.03, ab(z - 1.5) - 0.12)); }, (_x, _y, z) => (z > 1.42 ? WHITE : GILT), [X - 0.35, Y - 0.35, 0, X + 0.35, Y + 0.35, 1.64], true, X + Y); return true; }
  if (is('cage')) { put((x, y, z) => { const a = x - X, b = y - Y, an = Math.atan2(b, a), r = z < 1.35 ? 0.25 : 0.25 * Math.sqrt(mx(0, 1 - ((z - 1.35) / 0.25) ** 2)); return mn(mx(oct(a, b, 0.13 - z * 0.4), z - 0.14), mx(oct(a, b, 0.03), z - 0.86), mx(ab(hy(a, b) - r) - 0.02, ab(fr(an * 1.6) - 0.5) * r * 0.62 - 0.02, ab(z - 1.22) - 0.38), mx(hy(a, b) - 0.27, ab(z - 0.88) - 0.035), hy(a, b, z - 1.66) - 0.05) * 0.8; }, GILT, [X - 0.3, Y - 0.3, 0, X + 0.3, Y + 0.3, 1.72], true, X + Y); return true; }
  if (is('hat stand')) { put((x, y, z) => { const a = x - X, b = y - Y, an = Math.atan2(b, a); return mn(mx(oct(a, b, 0.035), z - 1.5), mx(hy(a, b) - 0.2 - 0.05 * Math.sin(an * 3 + z * 4) + mx(0, z - 1.1) * 0.35, ab(z - 0.9) - 0.42), mx(hy(a, b) - 0.17, ab(z - 1.42) - 0.025)); }, (x, y, z) => (z > 1.36 ? IRON : z > 0.45 && hy(x - X, y - Y) > 0.05 ? CLOTH : WOOD), [X - 0.3, Y - 0.3, 0, X + 0.3, Y + 0.3, 1.52], true, X + Y, (x, y) => (fr(Math.atan2(y - Y, x - X) * 1.4) < 0.3 ? -0.7 : 0.2)); return true; }
  if (is('tea service')) { put((x, y, z) => { const a = x - X, b = y - Y, t = z - 0.6; return mn(mx(oct(a, b, 0.05), z - 0.56), mx(oct(a, b, 0.2 - z), z - 0.12), mx(oct(a, b, 0.34), ab(z - 0.58) - 0.025), mx(hy(a + 0.08, b, (t - 0.12) * 1.1) - 0.12, 0), capsule(a, b, z, [0.02, 0, 0.7], [0.15, 0.02, 0.82], 0.035, 0.02), mx(hy(a - 0.18, b - 0.12) - 0.05, ab(z - 0.65) - 0.05), mx(hy(a - 0.1, b + 0.2) - 0.05, ab(z - 0.65) - 0.05)); }, (_x, _y, z) => (z > 0.6 ? LEAD : WOOD), [X - 0.38, Y - 0.38, 0, X + 0.38, Y + 0.38, 0.9], true, X + Y, (_x, _y, z) => (z > 0.6 ? 1.4 : 0)); return true; }
  if (is('rope barrier')) { put((x, y, z) => { const u = x - X, w = y - Y; return mn(mx(oct(ab(u) - 0.45, w, 0.04), z - 0.72), mx(oct(ab(u) - 0.45, w, 0.12 - z * 0.6), z - 0.12), hy(ab(u) - 0.45, w, z - 0.76) - 0.06, mx(hy(w, z - 0.62 + 0.24 * (1 - (u / 0.45) ** 2)) - 0.04, ab(u) - 0.45)); }, (x, _y, z) => (ab(ab(x - X) - 0.45) > 0.05 && z > 0.13 ? CLOTH : GILT), [X - 0.6, Y - 0.14, 0, X + 0.6, Y + 0.14, 0.84], true, X + Y); return true; }
  if (is('grand vase')) { put((x, y, z) => { const t = z / 0.95, r = 0.1 + 0.2 * Math.sin(mn(1, t * 1.12) * 2.9) + (t > 0.86 ? (t - 0.86) * 0.9 : 0); return mx(oct(x - X, y - Y, r), z - 0.95) * 0.7; }, (_x, _y, z) => (ab(z - 0.5) < 0.06 || z > 0.88 ? GILT : LEAD), [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 0.97], true, X + Y, () => 0.5); return true; }
  return false;
}
function sundial(X: number, Y: number): void { put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(oct(a, b, 0.24), z - 0.1), mx(oct(a, b, 0.11 + 0.06 * ab(Math.sin(z * 4))), z - 0.72), mx(hy(a, b) - 0.29, ab(z - 0.75) - 0.045), mx(ab(a) - 0.02, ab(b) - 0.18, z - 0.8 - (b + 0.18) * 0.7)); }, (x, _y, z) => (z > 0.8 && ab(x - X) < 0.03 ? GILT : MARBLE), [X - 0.32, Y - 0.32, 0, X + 0.32, Y + 0.32, 1.06], true, X + Y); }
function trumpets(X: number, Y: number): void { put((x, y, z) => { let e = 9; for (let i = 0; i < 3; i++) { const a = x - X - (i - 1) * 0.16 + (z - 0.5) * (i - 1) * 0.35, b = y - Y - (z - 0.5) * 0.22; e = mn(e, mx(hy(a, b) - 0.025 - (z < 0.22 ? (0.22 - z) * 0.6 : 0), z - 1.25)); } return e * 0.8; }, GILT, [X - 0.6, Y - 0.35, 0, X + 0.6, Y + 0.35, 1.26], true, X + Y); }
function barrow(X: number, Y: number): void {
  put((x, y, z) => { const u = x - X, w = y - Y; return mn(mx(ab(u) - 0.42 - z * 0.12, ab(w) - 0.28 - z * 0.08, ab(z - 0.42) - 0.17), mx(ab(hy(u + 0.68, z - 0.2) - 0.17) - 0.035, ab(w) - 0.045), mx(ab(ab(w) - 0.24) - 0.03, ab(u - 0.1) - 0.86, ab(z - 0.34 - u * 0.06) - 0.03), mx(ab(ab(w) - 0.22) - 0.03, ab(u - 0.36) - 0.03, z - 0.3)); }, WOOD, [X - 0.95, Y - 0.4, 0, X + 1.0, Y + 0.4, 0.62], true, X + Y);
  ball(X, Y, 0.6, 0.34, YEW, 9, X + Y + 0.01);
}
function heap(X: number, Y: number, r: number, m: number, s: number): void { put((x, y, z) => { const a = x - X, b = y - Y; return (hy(a / r, b / r, z / (r * 0.38)) - 0.85 - 0.2 * noise(x * 5, y * 5, s)) * r * 0.35; }, m, [X - r * 1.2, Y - r * 1.2, 0, X + r * 1.2, Y + r * 1.2, r * 0.5], false, X + Y, (x, y) => (h2(Math.floor((x - y) * 9), Math.floor((x + y) * 9), s) - 0.5) * 1.8); }
/** Petals in the grass. */
function petals(X: number, Y: number, s: number, n: number): void { for (let i = 0; i < n; i++) fallen(X + (h2(i, s, 1) - 0.5) * 1.2, Y + (h2(i, s, 2) - 0.5) * 1.0, s * 7 + i, 1, true); }

// --- what is opened and broken ---
/** The gardens' own box: white wood bound with gilt, a swan's low lid. */
function strongbox(X: number, Y: number, open: boolean): Put[] {
  return gathered(() => {
    put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(box(a, b, z, 0, 0, 0.23, 0.42, 0.28, 0.23), open ? -mx(ab(a) - 0.35, ab(b) - 0.21, 0.12 - z) : -9), open ? mx(ab(a) - 0.43, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.27) : mx(ab(a) - 0.44, hy(b, (z - 0.44) * 1.3) - 0.3, 0.45 - z)); },
      (x, _y, z) => { const a = x - X; return ab(ab(a) - 0.29) < 0.05 || ab(z - 0.45) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.405 ? GILT : open && z < 0.4 && z > 0.13 && ab(a) < 0.33 ? CLOTH : WHITE; }, [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 0.98], true, X + Y, (x) => (ab(ab(x - X) - 0.29) < 0.05 ? 0.4 : -0.7));
  });
}
function pot(X: number, Y: number, broken: boolean, s: number): Put[] {
  if (!broken) return gathered(() => { put((x, y, z) => { const a = x - X, b = y - Y, r = z < 0.08 ? 0.17 : z < 0.36 ? 0.13 + (z - 0.08) * 0.62 : z < 0.5 ? 0.3 - (z - 0.36) * 0.5 : 0.25; return mn(mx(oct(a, b, r), z - 0.56), mx(oct(a, b, 0.29), ab(z - 0.55) - 0.04)); }, MARBLE, [X - 0.36, Y - 0.36, 0, X + 0.36, Y + 0.36, 0.6], true, X + Y); roses(X, Y, 0.6, 0.24, s, X + Y + 0.01, 0); });
  return gathered(() => { for (let i = 0; i < 5; i++) { const t = i * 1.26 + s, a = X + Math.cos(t) * 0.27, b = Y + Math.sin(t) * 0.24; put((x, y, z) => { const u = (x - a) * Math.cos(t) + (y - b) * Math.sin(t), w = -(x - a) * Math.sin(t) + (y - b) * Math.cos(t); return mx(ab(u) - 0.05 - z * 0.2, ab(w) - 0.13 + z * 0.4, z - 0.12 - 0.1 * h2(i, s)); }, MARBLE, [a - 0.18, b - 0.18, 0, a + 0.18, b + 0.18, 0.24], false, X + Y); } heap(X, Y, 0.2, EARTH, s); heap(X + 0.2, Y + 0.12, 0.13, ROSE, s); });
}
function cask(X: number, Y: number, broken: boolean): Put[] {
  if (!broken) return gathered(() => put((x, y, z) => { const r = 0.29 - 0.24 * (z - 0.32) * (z - 0.32); return mn(mx(oct(x - X, y - Y, r), z - 0.64, -mx(oct(x - X, y - Y, 0.22), 0.58 - z)), mx(oct(x - X, y - Y, r + 0.018), mn(ab(z - 0.14), ab(z - 0.5)) - 0.035)); }, (_x, _y, z) => (ab(z - 0.14) < 0.04 || ab(z - 0.5) < 0.04 ? IRON : z > 0.55 && z < 0.6 ? WATER : WOOD), [X - 0.34, Y - 0.34, 0, X + 0.34, Y + 0.34, 0.66], true, X + Y, (x, y) => (fr(Math.atan2(y - Y, x - X) * 2.2) < 0.14 ? -0.9 : 0.1)));
  return gathered(() => { for (let i = 0; i < 6; i++) { const t = i * 1.05, a = X + Math.cos(t) * 0.26, b = Y + Math.sin(t) * 0.24; put((x, y, z) => { const u = (x - a) * Math.cos(t * 1.7) + (y - b) * Math.sin(t * 1.7), w = -(x - a) * Math.sin(t * 1.7) + (y - b) * Math.cos(t * 1.7); return mx(ab(u) - 0.24, ab(w) - 0.055, z - 0.05); }, WOOD, [a - 0.26, b - 0.26, 0, a + 0.26, b + 0.26, 0.06], false, X + Y); } });
}

// --- the whole of it ---
export function layGarden(layout: Layout, T: { things: Thing16[]; land: { garden: Garden } }): Laid {
  ground(layout, T);
  const movers: Mover[] = [], M = (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[]): void => { movers.push({ kind: kind as Mover['kind'], i, x, y, steps }); };
  const walk = (x: number, y: number): boolean => layout.walk[Math.floor(y) * layout.w + Math.floor(x)] === 1;
  const lampsLit = (y: number): boolean => y > 101;
  const nestsAt: number[][] = [], props = new Set((layout.props as any[]).map((p) => `${Math.floor(p.x)},${Math.floor(p.y)}`));
  // THE TERRACES' WALLS AND STAIRS, and her vines on them
  for (const f of flights()) stair(f.tx, f.y);
  const rail = new Map<number, number[]>();
  T.things.forEach(([name, x, y], i) => {
    const n = WALLS.findIndex((w) => w.y === Math.floor(y));
    if (name.startsWith('a terrace wall') && n >= 0) { terrace(Math.floor(x), Math.floor(y), n); if (!rail.has(n)) rail.set(n, []); rail.get(n)!.push(Math.floor(x)); }
    else if (name === "a stair's pier") { together(x + Math.floor(y) + 0.84, () => pier(x, Math.floor(y), n)); if (WILD[mx(0, n)] > 0.4 && i % 2) vine([[x + 0.5, Math.floor(y) + 0.9, 0], [x + 0.32, Math.floor(y) + 0.72, 0.5], [x - 0.1, Math.floor(y) + 0.66, 0.9], [x - 0.36, Math.floor(y) + 0.4, 1.2], [x, Math.floor(y) + 0.5, 1.45], [x + 0.3, Math.floor(y) + 0.55, 1.2]], 0.05, i, 5, true, x + Math.floor(y) + 0.95); }
  });
  for (const [n, X] of rail) for (let a = 0; a < X.length;) {
    let b = a; while (b + 1 < X.length && X[b + 1] === X[b] + 1) b++;
    // (a run of rail: so much of it hers)
    for (let x = X[a]; x <= X[b];) { const long = 2 + Math.floor(2.5 * h2(x, n, 31)), e = mn(X[b] + 1, x + long); if (h2(x, n, 32) < WILD[n] && e - x > 1.4) { railVine(x + 0.15, e - 0.2, WALLS[n].y + 0.82, x * 3 + n, 0.045 + 0.02 * h2(x, n, 33)); if (n === 3) railVine(x + 0.6, mn(X[b] + 0.8, e + 0.6), WALLS[n].y + 0.86, x * 5 + n + 1, 0.04); } x = e; }
    a = b + 1;
  }
  // EVERY NAMED THING OF THE FLOOR
  T.things.forEach(([name, x, y, , kind], i) => {
    if (kind !== 'piece') return;
    const is = (s: string): boolean => name.includes(s), w = wildAt(y);
    if (name.startsWith('a terrace wall') || is("stair's pier") || is('terrace stair')) return;
    const whole = is('nettles') || is('Swan Pavilion') || is('yew cone') || is('garden gate') || is('fountain') || is('boat') || is('feathers') || is('shirt') || is('invitations') || is('trodden') || is('dropped') || is('clippings') || is('across');
    (whole ? (f: () => void): void => f() : (f: () => void): void => together(x + y, f))(() => {
    if (is('Swan Pavilion')) pavilion(x, y);
    else if (is('lantern on a post') && x > 56 && x < 57 && y > 30 && y < 41) willow(x, y, i);
    else if (is('lantern on a post')) { lantern(x, y, lampsLit(y)); if (is('her vine') || (w > 0.55 && i % 3 === 0)) vine([[x + 0.4, y + 0.2, 0], [x + 0.14, y + 0.12, 0.35], [x - 0.12, y + 0.1, 0.65], [x + 0.13, y + 0.1, 0.95], [x - 0.1, y + 0.16, 1.2], [x + 0.22, y + 0.2, 1.5], [x + 0.36, y + 0.3, 1.2]], 0.045, i, 5, true, x + y + 0.2); }
    else if (is('gilt lamp post')) lamppost(x, y, lampsLit(y));
    else if (is('bay tree')) bay(x, y, i, w);
    else if (is('still fountain')) fountain(x, y, 1.62, false, w);
    else if (is('four royals')) fountain(x, y, 1.05, true, 0);
    else if (is('a rose bush')) {
      // (the two beds on the rose terrace are tables now, laid and left)
      if (y < 65) nettle(Math.floor(x), Math.floor(y), 0.56, 0); else roses(x, y, 0.26, 0.42, i, x + y, w);
    } else if (is('box edging')) { const r = [...G.roses, ...G.nettles].find((q) => x > q[0] - 1 && x < q[2] + 1 && y > q[1] - 1 && y < q[3] + 1); boxing(x, y, r ? y < r[1] || y > r[3] : true, w, i); if (is('her vine')) vine([[x + 0.7, y + 0.6, 0], [x + 0.4, y + 0.3, 0.4], [x, y, 0.52], [x - 0.5, y - 0.1, 0.45], [x - 1.1, y + 0.05, 0.5], [x - 1.6, y + 0.3, 0.2], [x - 1.8, y + 0.5, 0]], 0.06, i, 5, true, x + y + 0.35); }
    else if (is('garden gate')) { gatePiers(x, y, false); for (const g of gateLeaves(x, y, false, 1)) A.add(g); }
    else if (is('topiary swan')) topiary(x, y, i);
    else if (is('sundial')) sundial(x, y);
    else if (is('stone swan')) stoneSwan(x, y, y < 65 ? 1 : 0, i);
    else if (is('yew cone')) { cone(x, y, 1.55, 0.44, i); if (is('her vine')) M('yew', Math.floor(y) * layout.w + Math.floor(x), x, y, [0, 1, 2, 3].map((k) => gathered(() => { const l = [1, 0.72, 0.4, 0.16][k], P: V3[] = [[x + 0.1, y + 0.2, 0.75], [x + 0.35, y + 0.5, 0.5 + 0.1 * k], [x + 0.6, y + 0.8, 0.16], [x + 0.5, y + 1.3, 0.12], [x + 0.75, y + 1.8, 0.14], [x + 0.6, y + 2.2, 0.4]]; vine(P.slice(0, mx(2, Math.round(6 * l))), 0.07, 77, 4, true, x + y + 0.8); }))); }
    else if (is('stone bench')) bench(x, y);
    else if (is('sentry box')) sentry(x, y);
    else if (is('trumpets')) trumpets(x, y);
    else if (is('royal coach')) { coach(x, y); vine([[x - 0.9, y + 1.0, 0], [x - 0.6, y + 0.65, 0.5], [x - 0.35, y + 0.5, 1.1], [x + 0.1, y + 0.52, 1.35], [x + 0.5, y + 0.6, 1.75], [x + 0.9, y + 0.55, 1.5]], 0.05, 5, 4.5, true, x + y + 0.6); }
    else if (is('marble statue')) { put((a, b, z) => mn(mx(ab(a - x) - 0.36, ab(b - y) - 0.36, z - 0.5), mx(ab(a - x) - 0.42, ab(b - y) - 0.42, ab(z - 0.52) - 0.05)), MARBLE, [x - 0.45, y - 0.45, 0, x + 0.45, y + 0.45, 0.58], true, x + y); figure(x, y, 0.56, 0.95, 1, x + y + 0.02); }
    else if (is('rose arbour')) arbour(x, y, true, w, i);
    else if (is("gardener's barrow")) barrow(x, y);
    else if (is('clippings')) { heap(x, y, 0.55, YEW, i); put((a, b, z) => { const u = (a - x - 0.4), v = b - y - 0.3; return mx(mn(ab(u * 0.8 + v * 0.6) - 0.03, ab(u * 0.8 - v * 0.6) - 0.03), hy(u, v) - 0.34, z - 0.05); }, IRON, [x, y - 0.1, 0, x + 0.8, y + 0.7, 0.06], false, x + y); }
    else if (is('her vine across')) vine([[x - 1.3, y - 0.2, 0], [x - 0.95, y - 0.05, 0.16], [x - 0.5, y + 0.12, 0.05], [x, y - 0.05, 0.16], [x + 0.5, y + 0.12, 0.05], [x + 1.0, y, 0.14], [x + 1.3, y + 0.1, 0]], 0.07, i, 4, false);
    else if (is('palace railings')) railings(x, y);
    else if (is('urn of roses')) urn(x, y, i, w);
    else if (is('boat at the landing')) landing(x, 27.1, 2.6, 0.98);
    else if (is("swan's nest")) nest(x, y);
    else if (is('swan feathers') || is('nettle shirt') || is('heap of invitations')) for (let k = 0; k < 6; k++) fallen(x + (h2(k, i, 1) - 0.5) * 1.5, y + (h2(k, i, 2) - 0.5) * 1.2, i * 9 + k);
    else if (is('trodden nettles')) heap(x, y, 0.5, NETTLE, i);
    else if (is('dropped fan')) petals(x, y, i, 7);
    else if (is('nettles')) { const tx = Math.floor(x), ty = Math.floor(y); M('nettle', ty * layout.w + tx, x, y, [0, 1].map((k) => gathered(() => nettle(tx, ty, 0.62, k)))); }
    else if (!court(name, x, y, i)) console.log('nothing stands for:', name);
    });
  });
  // TABLES LAID AND LEFT, knee-deep in nettles, in the two beds of the rose terrace that are walked round
  G.roses.filter((r) => r[3] < 65).forEach((r, k) => { const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2; table(cx - 0.1, cy - 0.85, 1.5, 11 + k, true); table(cx + 0.35, cy + 0.75, 1.25, 17 + k, k === 0); chair(cx - 1.9, cy - 0.5, 0.4, false); chair(cx + 1.9, cy + 0.9, 3.6, true); chair(cx - 1.3, cy + 0.9, 0.1, false); });
  // HER LAWN: a landing before the pavilion, benches past the hedge, stones that came down, feathers
  landing(66.5, 27.1, 3.1, -1.05);
  for (const y of BENCHES) if (BENCHES.includes(y + 1)) bench(78.5, y + 1, false);
  for (let k = 0; k < 84; k++) {
    // (they lie in drifts, thick by the water and round where she stands; open grass between)
    const c = Math.floor(k / 6), t = h2(c, 1, 71) * 6.28, q = 0.35 + 0.62 * h2(c, 2, 71), x = ARENA[0] + Math.cos(t) * ARENA[2] * q + (h2(k, 3, 71) - 0.5) * 1.7, y = ARENA[1] + Math.sin(t) * ARENA[3] * q + (h2(k, 4, 71) - 0.5) * 1.3;
    // (two of them made a letter and an arrow out of those beside them)
    if (k === 35 || k === 52) continue;
    if (walk(x, y)) fallen(x, y, 300 + k, k % 6 ? 0.8 + 0.4 * h2(k, 5, 71) : 1.6);
  }
  // (and one or two all the way up the hill: where the eleven have been)
  for (const t of G.terraces) for (let k = 0; k < 9; k++) { const x = t.r[0] + 1 + h2(k, t.r[1], 72) * (t.r[2] - t.r[0] - 2), y = t.r[1] + 1 + h2(k, t.r[1], 73) * (t.r[3] - t.r[1] - 2); if (walk(x, y)) for (let e = 0; e < 3; e++) fallen(x + (h2(e, k, 74) - 0.5) * 0.9, y + (h2(e, k, 75) - 0.5) * 0.7, k * 5 + e + t.r[1]); }
  for (const j of [29, 33.4, 38.6, 43.6]) vine([[78.0, j + 0.3, 0], [78.15, j, 0.5], [78.6, j - 0.4, 0.66], [79.2, j - 0.1, 0.98], [79.8, j + 0.5, 0.95], [79.5, j + 1.1, 0.9]], 0.055, j * 3, 5, true, 78.9 + j);
  // THE HAND in the maze
  hand(41.5, 73.5, 1.15);
  // THE WATER'S EDGE: a kerb, reeds, lilies
  for (const r of [G.lake, POND]) {
    const kerb = (x0: number, y0: number, x1: number, y1: number): void => { const T2 = x1 - x0 > y1 - y0; for (let u = 0; u < (T2 ? x1 - x0 : y1 - y0); u += 2) { const a = T2 ? [x0 + u, y0, mn(x1, x0 + u + 2), y1] : [x0, y0 + u, x1, mn(y1, y0 + u + 2)]; put((x, y, z) => mx(a[0] - x, x - a[2], a[1] - y, y - a[3], z - 0.12), MARBLE, [a[0], a[1], 0, a[2], a[3], 0.13], false, a[0] + a[1], (x, y, z) => (z > 0.115 ? (fr((T2 ? x : y) / 0.9) < 0.05 ? -0.9 : 0) : -0.3)); } };
    kerb(r[0] - 0.02, r[3] - 0.18, r[2] + 0.02, r[3] + 0.04); kerb(r[2] - 0.18, r[1], r[2] + 0.04, r[3]); kerb(r[0] - 0.02, r[1] - 0.1, r[2] + 0.02, r[1] + 0.1); kerb(r[0] - 0.1, r[1], r[0] + 0.12, r[3]);
    for (let k = 0; k < (r[2] - r[0]) * 0.9; k++) { const x = r[0] + 0.6 + h2(k, r[1], 81) * (r[2] - r[0] - 1.2), far = h2(k, r[1], 82) < 0.6, y = far ? r[1] + 0.45 + 0.5 * h2(k, r[1], 83) : r[3] - 0.6 - 0.4 * h2(k, r[1], 83); if (ab(x - 66) < 5 && !far) continue; if (ab(x - 66.5) < 1.6 || ab(x - 31.5) < 1.6) continue; if (h2(k, r[1], 84) < 0.62) reeds(x, y, k, 0.6 + 0.4 * h2(k, r[1], 85)); else lilies(x, y + (far ? 0.7 : -0.7), k); }
  }
  // THE GATES: the one he came in by, and the way on
  const g0 = (layout.ways as any).a1.start.ref, g1 = (layout.ways as any).onward;
  gatePiers(g0.x - 1.4, g0.y + 0.5, false); for (const g of gateLeaves(g0.x - 1.4, g0.y + 0.5, false, 0)) A.add(g);
  gatePiers(g1.x, g1.y, true);
  M('onward', 0, g1.x, g1.y, Array.from({ length: 8 }, (_, k) => gateLeaves(g1.x, g1.y, true, k / 7)));
  // THE HILL'S EDGE, the trees behind the hedges, the next terrace over the lake
  for (let j = 0; j < layout.h; j++) for (let i = 0; i < layout.w; i++) {
    const u = luAt(i, j), r = h2(i, j, 91), X = i + 0.5 + (h2(i, j, 92) - 0.5) * 0.5, Y = j + 0.5 + (h2(i, j, 93) - 0.5) * 0.5;
    if (u === 1) { if (isFloor(i, j - 1) || luAt(i, j - 1) === 1) if (!isFloor(i, j + 1) && luAt(i, j + 1) === NONE) edge(i, j, true, r); if (isFloor(i - 1, j) || luAt(i - 1, j) === 1 || luAt(i - 1, j) === WILDHEDGE) if (!isFloor(i + 1, j) && luAt(i + 1, j) === NONE) edge(i, j, false, r); }
    else if (u === WOODS || u === 8) {
      if (r < 0.5 && (i + j) % 2 === 0 && !(i > 14 && i < 17 && j > 98) && !(j === 107 && i > 3)) { const a = allowed(X, Y, 0.45), h = mn(a, j > 107 ? 1.9 : 9, 2.6 + 2.2 * h2(i, j, 94)); if (h > 1.2) { if (h2(i, j, 95) < 0.62 || h < 2.2) cypress(X, Y, h, i * 7 + j, a < 9); else crown(X, Y, mn(a, 2.7), i * 7 + j, a < 9); } }
    } else if (u === TERRACE && j === 14 && !(i > 72 && i < 78)) {
      put((x, y, z) => mn(mx(x - i - 1, i - x, ab(y - 14.86) - 0.1, ab(z - 1.86) - 0.05), mx(baluster(fr(x * 3) / 3 - 1 / 6, y - 14.86, z - 1.46), i - x, x - i - 1), mx(x - i - 1, i - x, ab(y - 14.86) - 0.18, ab(z - 1.46) - 0.05)), MARBLE, [i, 14.6, 1.4, i + 1, 15.06, 1.94], true, i + 15.4);
      if (i % 5 === 2) vine([[i, 15.12, 0], [i + 0.3, 15.08, 0.6], [i + 0.1, 15.1, 1.2], [i + 0.7, 15.0, 1.8], [i + 1.4, 15.04, 1.9], [i + 2.1, 15.08, 1.5], [i + 2.2, 15.12, 0.9]], 0.05, i, 5, true, i + 15.9);
    } else if (u === TERRACE && j === 12 && i % 2 === 0) cypress(X, 11.8 + r * 0.8, 3.4 + 1.2 * h2(i, 3, 96), i, false);
    // (nettles against the hedges, higher up the hill; crowds may part a hedge: each fifth tile of one that faces him)
    if ((u === HEDGE || u === LOW || (u === WILDHEDGE && r < 0.42)) && wildAt(j) > 0.5 && r < (u === WILDHEDGE ? 1 : 0.3 * wildAt(j)) && (isFloor(i, j + 1) || isFloor(i + 1, j))) { const x1 = isFloor(i + 1, j); nettle(x1 ? i + 0.42 : i, x1 ? j : j + 0.42, 0.6, 0); }
    if ((u === HEDGE || u === MAZE) && isFloor(i, j + 1) && walk(i + 0.5, j + 1.5) && r > 0.86) nestsAt.push([i + 0.5, j + 1.3, 0]);
  }
  for (let x = 20; x < 73; x += 7) if (walk(x, 27.5)) nestsAt.push([x + 0.5, 27.4, 1]);
  nestsAt.push([G.party.x + 0.5, G.party.y + 1.4, 2]);
  for (const p of layout.props as any[]) M('prop', p.i, p.x, p.y, p.kind === 'chest' ? [strongbox(p.x, p.y, false), strongbox(p.x, p.y, true)] : p.kind === 'barrel' ? [cask(p.x, p.y, false), cask(p.x, p.y, true)] : [pot(p.x, p.y, false, p.i), pot(p.x, p.y, true, p.i)]);
  // WHERE THE ELEVEN SIT, terrace by terrace: [x, y, how high, whether it is water]
  const ring = (cx: number, cy: number, rx: number, ry: number, water: number): number[][] => Array.from({ length: 11 }, (_, k) => { const t = k * 0.571 + 0.2, q = 0.86 + 0.3 * h2(k, Math.round(cx), 97); return [cx + Math.cos(t) * rx * q, cy + Math.sin(t) * ry * q, 0, water]; });
  const tops: number[][] = [];
  for (let k = 0; k < 2000 && tops.length < 11; k++) { const x = 41.5 + (h2(k, 1, 98) - 0.5) * 17, y = 73 + (h2(k, 2, 98) - 0.5) * 13, i = Math.floor(x), j = Math.floor(y); if (luAt(i, j) !== MAZE || (ab(i - 41) < 2 && ab(j - 73) < 2) || tops.some((t) => hy(t[0] - i - 0.5, t[1] - j - 0.5) < 1.9)) continue; tops.push([i + 0.5, j + 0.5, A.wallHeight(i, j) * A.ZPX - 2, 0]); }
  const perches = [ring(9.8, 103.4, 2.9, 2.0, 1), ring(35.5, 91.4, 2.7, 2.5, 0), tops, ring(45.5, 55.5, 2.7, 2.5, 0), ring(59.2, 24.6, 3.0, 1.75, 1)];
  if (perches.some((p) => p.length !== 11)) throw new Error('not eleven');
  void props; void noise; void taper; void LAKE;
  A.seal();
  return { movers, more: { hours: hours(), walls: WALLS.map((w) => w.y), pond: POND, lake: G.lake, pavilion: [G.pavilion.x, G.pavilion.y], fountains: G.fountains.map((f) => [f.x, f.y]), arena: ARENA, glint: A.rowOf(18), mist: A.rowOf(17), perches, nests: nestsAt.map((n) => [n[0], n[1], ['hedge', 'water', 'cloth'][n[2]]]) } };
}
