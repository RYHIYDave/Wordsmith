// THINGS SOMEBODY MADE, for the three towns (town_things.ts stands them on their squares): each by its own trade's rules, so that it is told apart at the game's own size and still worth a look
// at three times that. A barrel of staves, no two of a width, in hoops; a chest bound in iron; the mystic's counter under its cloth; the shelf the smith sells from; pillars shot off;
// what people who camp in a ruin set down; what hangs on the hall's walls; the boards over the stairs.
import * as A from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { CANVAS, EMBER, FLAG, IRON, LEAF, PURPLE, SNOW, STONE, TEAL, WOOD, asOne, at, light } from './town_things';
import { heightOf } from './town_walls';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, PI2 = Math.PI * 2;
const mod = (v: number, n: number): number => ((v % n) + n) % n;
/** Wood along `u`: its grain, now and then a knot; `s`: whose piece it is. */
const grain = (u: number, w: number, s: number): number => { const n = noise(u * 2.2, w * 24 + s * 7, 500); return (h2(s, 1, 501) - 0.5) * 0.9 + (n > 0.68 ? -0.75 : n < 0.24 ? 0.45 : 0); };
/** A stuff set, and how much lighter or darker. */
const of = (m: number, v: number): number => { S.m = m; return v; };
type Flat = (u: number, z: number) => number;

// --- staves ---
/** A BARREL: `k` how large. Thirteen staves, flat each, no two of a width; four hoops of iron, one of them slipped or gone; its head sunk in, of three boards. */
export function staved(X: number, Y: number, k = 1, d = 0, z0 = 0): void {
  const s = Math.round(X * 13 + Y * 29), N = 13, turn = h2(s, 1, 510) * PI2, H = 0.72, gone = h2(s, 2, 510) < 0.5 ? 1 : 2;
  const which = (a: number, b: number): [number, number] => { const q = mod((Math.atan2(b, a) + turn) / PI2, 1) * N, w = q + 0.28 * Math.sin(q * 2.4 + s), i = Math.floor(w); return [i, w - i]; };
  const wide = (t: number): number => 0.262 - (t - 0.36) ** 2 * 0.4, HOOPS = [0.075, 0.235, 0.485, 0.645].map((h, i) => h + (h2(s, i, 511) - 0.5) * 0.03);
  const put = at(X, Y);
  put((a0, b0, zz) => {
    const a = a0 / k, b = b0 / k, z = (zz - z0) / k, q = Math.hypot(a, b), [i, f] = which(a, b), r = q * Math.cos(((f - 0.5) * PI2) / N) - wide(z) - 0.006 * (h2(i, s, 512) - 0.5), c = H + 0.012 * (h2(i, s, 513) - 0.5);
    let e = mx(r, z - c, -z, -mx(q - wide(H) + 0.035, 0.655 - z));
    HOOPS.forEach((h, n) => { if (n !== gone) e = mn(e, mx(q - wide(z) - 0.016, wide(z) - 0.03 - q, ab(z - h) - 0.026)); });
    return e * k * 0.9;
  }, (a0, b0, zz) => { const a = a0 / k, b = b0 / k, z = (zz - z0) / k; return Math.hypot(a, b) > wide(z) - 0.006 && HOOPS.some((h, n) => n !== gone && ab(z - h) < 0.028) ? IRON : WOOD; }, 0.3 * k, z0 + 0.75 * k, { d, z0, v: (a0, b0, zz) => {
    const a = a0 / k, b = b0 / k, z = (zz - z0) / k, [i, f] = which(a, b), q = Math.hypot(a, b);
    if (S.m === IRON) { const n = HOOPS.findIndex((h) => ab(z - h) < 0.03), w = z - HOOPS[n]; return ab(f - 0.5) < 0.17 && i === (n * 4 + s) % N ? 2.4 : w > 0.012 ? 1.5 : 0.1 + (noise(i * 3 + f * 3, n, 514) - 0.5) * 1.2; }
    if (z > 0.6 && q < wide(H) - 0.03) { const w = a * 0.8 + b * 0.6; return -0.9 + (ab(ab(w) - 0.07) < 0.012 ? -1.3 : 0) + grain(a * 0.6 - b * 0.8, w, Math.round(w / 0.14)); } // (its head)
    if (z > H - 0.02) return 1.2;
    if (mn(f, 1 - f) < 0.07) return -1.7;
    const bare = ab(z - HOOPS[gone]) < 0.03; // (where the lost hoop sat)
    return grain(z, f * 0.1, i + s) + (bare ? 1.0 : 0) + (z < 0.05 ? -0.9 : 0) + (f < 0.2 ? 0.45 : 0);
  } });
}

/** THE CHEST that holds what he owns: oak in iron, a round lid of six slats; it does not quite shut on what is in it. */
export function chest(X: number, Y: number): void {
  const put = at(X, Y), L = 0.43, W = 0.27, H = 0.35, slat = (b: number, z: number): [number, number] => { const q = (Math.atan2(z - H, b) / Math.PI) * 6, i = mn(5, mx(0, Math.floor(q))); return [i, mn(1, mx(0, q - i))]; };
  const lid = (b: number, z: number): number => { const [, f] = slat(b, z); return mx(Math.hypot(b * 0.98, (z - H) * 1.2) * Math.cos(((f - 0.5) * Math.PI) / 6) - W - 0.008, H + 0.018 - z); };
  const band = (a: number): boolean => ab(ab(a) - 0.3) < 0.042;
  put((a, b, z) => mn(mx(ab(a) - L, ab(b) - W, ab(z - 0.2) - 0.15), mx(ab(ab(a) - 0.3) - 0.05, ab(b) - W + 0.03, z - 0.05), mx(ab(a) - L - 0.012, lid(b, z)), mx(ab(ab(a) - 0.3) - 0.04, mn(mx(ab(b) - W - 0.018, ab(z - 0.2) - 0.15), lid(b, z) - 0.018)), mx(ab(a) - 0.075, ab(b - W - 0.012) - 0.02, ab(z - 0.31) - 0.085)) * 0.92, WOOD, 0.5, 0.64, { v: (a, b, z) => {
    if (ab(a) < 0.08 && b > W && z < 0.4) return ab(a) < 0.024 && ab(z - 0.3) < 0.034 ? light(TEAL, 8) : of(IRON, ab(ab(a) - 0.055) < 0.014 && ab(ab(z - 0.31) - 0.062) < 0.014 ? 2.4 : 0.6);
    if (band(a)) return of(IRON, z > H + 0.02 ? (mod(slat(b, z)[1], 1) > 0.36 && slat(b, z)[1] < 0.64 && ab(ab(a) - 0.3) < 0.016 ? 2.4 : 0.5) : ab(ab(a) - 0.3) < 0.016 && ab(mod(z, 0.14) - 0.07) < 0.018 ? 2.2 : 0.2);
    if (z < H && (L - ab(a) < 0.05 && W - ab(b) < 0.05)) return of(IRON, z < 0.1 || z > 0.3 ? 0.9 : 0.3); // (its corners)
    if (z > H - 0.002 && z < H + 0.03) return -2.4;
    if (z > H) { const [i, f] = slat(b, z); return mn(f, 1 - f) < 0.08 ? -1.4 : grain(a, f * 0.2, i + 40) + (a > L ? -0.3 : 0) + (noise(a * 6, i, 520) > 0.74 ? 0.9 : 0); }
    const i = Math.floor(z / 0.105); return mod(z, 0.105) < 0.014 ? -1.5 : grain(b > W - 0.02 ? a : b, z, i + 50) + (z < 0.09 ? -0.5 : 0);
  } });
  // (a sleeve of something caught in it; a ring to lift it by)
  put((a, b, z) => mx(ab(a + 0.17 + (H - z) * 0.18) - 0.055 - (H - z) * 0.16, ab(b - W - 0.022 - 0.02 * Math.sin(a * 40)) - 0.012, z - H - 0.02, 0.2 + 0.05 * Math.sin((a + 0.2) * 30) - z) * 0.8, PURPLE, 0.5, 0.4, { z0: 0.1, d: 0.01, v: (a, _b, z) => (z < 0.225 ? of(CANVAS, 0.4) : Math.sin(a * 40) > 0.3 ? 0.9 : 0.1) });
  put((a, b, z) => mx(ab(Math.hypot(b, (z - 0.21) * 0.9) - 0.075) - 0.014, ab(a - L - 0.03) - 0.016), IRON, 0.52, 0.32, { z0: 0.1, d: 0.01, v: () => 1.2 });
}

// --- cloth ---
/** THE MYSTIC'S COUNTER, under a cloth to the floor that is heavier than the wind: folds that open downward, a hem of gold, tassels; a runner over it, its end hung before; one square of
 *  another cloth sewn over a hole. `half`: how far it reaches to each side. */
export function counter(X: number, Y: number, half: number, H: number): void {
  const put = at(X, Y), k = half / 1.26;
  const fold = (u: number, z: number): number => { const t = 1 - z / H, w = u * 15 + 1.6 * Math.sin(u * 4.1 + 1) + (h2(Math.floor(u * 2.4), 3, 530) - 0.5) * 1.2 * t; return (0.008 + 0.034 * t) * Math.sin(w); };
  const side = (a: number, b: number, z: number): number => (ab(b) - 0.34 > ab(a) - half ? a : b + 7);
  const hem = (u: number): number => 0.045 + 0.022 * Math.sin(u * 3.1 + 2) + 0.012 * Math.sin(u * 15);
  put((a, b, z) => { const u = side(a, b, z), f = fold(u, mn(z, H)); return mn(mx(ab(a) - half - f, ab(b) - 0.34 - f, z - H, hem(u) - z), mx(ab(a) - half + 0.05, ab(b) - 0.3, z - H)) * 0.8; }, PURPLE, half + 0.12, H + 0.02, { ry: 0.45, v: (a, b, z) => {
    if (z > H - 0.012) return -0.1 + (mn(half - ab(a), 0.34 - ab(b)) < 0.03 ? 0.7 : 0) + (noise(a * 3, b * 5, 531) > 0.66 ? -0.4 : 0);
    if (z < 0.03) return -2.4;
    const u = side(a, b, z), h = z - hem(u), t = 1 - z / H, w = u * 15 + 1.6 * Math.sin(u * 4.1 + 1) + (h2(Math.floor(u * 2.4), 3, 530) - 0.5) * 1.2 * t, c = Math.sin(w), g = Math.cos(w);
    // (a crescent worked in gold in every other fold)
    if (h > 0.07 && h < 0.1) return of(WOOD, c > -0.2 ? 2.2 : 0.8);
    if (h < 0.045) return of(WOOD, mod(u * 13, 1) < 0.3 ? -1.4 : 1.3 + c * 0.5);
    const q = mod(u + 0.21, 0.42) - 0.21, m = Math.hypot(q, z - 0.36);
    if (b > 0.2 && m < 0.05 && Math.hypot(q - 0.022, z - 0.375) > 0.042) return of(WOOD, 2);
    if (b > 0.2 && ab(a - 0.78 * k) < 0.095 && ab(z - 0.27) < 0.085) return ab(ab(a - 0.78 * k) - 0.08) < 0.012 || ab(ab(z - 0.27) - 0.07) < 0.011 ? of(CANVAS, mod((a + z) * 20, 1) < 0.5 ? 0.8 : -2) : of(TEAL, 0.2 + c * 0.4);
    return (c > 0.62 ? 0.75 : c < -0.5 ? -1.25 : g > 0 ? 0.1 : -0.45) * (0.55 + 0.6 * t);
  } });
  // (the runner: undyed, two stripes; its end cut to a point, a tassel on it)
  const R = -0.24 * k, over = (a: number, b: number, z: number): number => mn(mx(ab(a - R) - 0.2, ab(b) - 0.35, ab(z - H - 0.008) - 0.012), mx(ab(a - R) - 0.2, ab(b - 0.372 - fold(a, z) * 0.6) - 0.014, z - H - 0.018, H - 0.3 + ab(a - R) * 0.55 - z));
  put((a, b, z) => over(a, b, z) * 0.85, CANVAS, half + 0.12, H + 0.03, { ry: 0.45, z0: 0.3, d: 0.02, v: (a, b, z) => { const e = 0.2 - ab(a - R), low = z - (H - 0.3 + ab(a - R) * 0.55); return e < 0.022 || (b > 0.35 && low < 0.028) ? of(WOOD, 1.6) : ab(e - 0.055) < 0.014 || (b > 0.35 && ab(low - 0.07) < 0.012) ? of(TEAL, 0.2) : (b > 0.35 ? -0.5 : -0.9) + (Math.sin(a * 34) > 0.5 ? 0.5 : 0); } });
  put((a, b, z) => mx(ab(a - R) - 0.018 - mx(0, H - 0.32 - z) * 0.2, ab(b - 0.39) - 0.018, z - H + 0.29, H - 0.42 - z), WOOD, half + 0.12, H, { ry: 0.45, z0: 0.3, d: 0.03, v: (_a, _b, z) => (ab(z - H + 0.33) < 0.012 ? 2.4 : 1.2) });
}

// --- what the smith sells ---
const steel = (v: number, u: number, z: number): number => v + (noise(u * 9, z * 9, 540) - 0.5) * 0.9;
/** The things on his shelves, by their own shapes: [across, up from the board, its outline, what it is made of]. Told apart by outline alone. */
export type Ware = { w: number; z: number; f: Flat; deep: number; v: (u: number, z: number) => number; r: number; h: number };
export const WARES: Ware[] = [
  // (above: a kettle hat with its wide brim; a helm with a nose piece, its comb of horsehair)
  { w: -0.23, z: 1.445, r: 0.2, h: 0.21, deep: 0.13, f: (u, z) => mn(mx(ab(u) - 0.2, ab(z - 0.035 + ab(u) * 0.08) - 0.02), mx(Math.hypot(u, (z - 0.03) * 0.72) - 0.118, 0.02 - z)), v: (u, z) => (z < 0.06 - ab(u) * 0.08 ? of(IRON, u > 0.05 ? 0.3 : 2) : z < 0.075 ? of(WOOD, -1) : of(IRON, ab(u) < 0.014 ? 2.4 : u < -0.02 ? 1.2 : -0.6)) },
  { w: 0.22, z: 1.445, r: 0.17, h: 0.33, deep: 0.11, f: (u, z) => mn(mx(Math.hypot(u, mx(0, z - 0.13)) - 0.125, -z, -mx(ab(ab(u) - 0.05) - 0.032, ab(z - 0.115) - 0.022), -mx(ab(u) - 0.06, z - 0.06)), mx(ab(u) - 0.035 - 0.5 * mx(0, z - 0.25), ab(z - 0.275) - 0.055)), v: (u, z) => (z > 0.25 ? of(PURPLE, ab(u) < 0.02 ? 2 : 0.6) : ab(u) < 0.018 && z < 0.18 ? of(IRON, 2.6) : ab(z - 0.165) < 0.014 ? of(EMBER, -1) : of(IRON, u < 0 ? 1.1 : -0.5)) },
  // (below: a breastplate with its ridge; a round shield, quartered, a bite out of its rim)
  { w: -0.24, z: 1.045, r: 0.2, h: 0.36, deep: 0.1, f: (u, z) => mx(ab(u) - 0.165 + 0.6 * mx(0, 0.11 - z), -z, z - 0.345 + mx(0, 0.075 - ab(u)) * 1.2, -Math.hypot(ab(u) - 0.2, z - 0.25) + 0.07), v: (u, z) => (ab(u) < 0.014 ? of(IRON, 2.6) : z < 0.045 || ab(z - 0.105) < 0.012 ? of(WOOD, -1.4) : of(IRON, u < 0 ? 1.2 : -0.7)) },
  { w: 0.23, z: 1.045, r: 0.2, h: 0.4, deep: 0.05, f: (u, z) => mx(Math.hypot(u, z - 0.185) - 0.182, -(Math.hypot(u - 0.155, z - 0.32) - 0.05)), v: (u, z) => { const q = Math.hypot(u, z - 0.185); return q > 0.157 ? of(IRON, 1.4) : q < 0.05 ? of(IRON, u < 0 ? 2.8 : 0.4) : ab(u) < 0.012 || ab(z - 0.185) < 0.012 ? of(WOOD, -1.4) : (u > 0) !== (z > 0.185) ? of(TEAL, 0.9) : of(CANVAS, -0.8); } },
];

// --- shot to pieces ---
/** A PILLAR SHOT OFF: drums of stone, each turned a little on the last; what is left of it ends in a broken face. `tall`: where. */
export function stump(X: number, Y: number, tall: number, way: number): void {
  const put = at(X, Y), s = Math.round(X * 7 + Y * 3), c = Math.cos(way), q = Math.sin(way), D = [0.26, 0.62, 0.99, 1.38, 1.75], drum = (z: number): number => D.filter((d) => d < z).length;
  const head = (a: number, b: number): number => tall + (a * c + b * q) * 1.25 + 0.13 * noise(a * 9 + s, b * 9, 550) - 0.1 * h2(Math.floor((a + 1) * 7), Math.floor((b + 1) * 7), 551);
  const eight = (a: number, b: number, z: number): number => { const n = drum(z), t = (h2(n, s, 552) - 0.5) * 0.14, u = a * Math.cos(t) - b * Math.sin(t) + (h2(n, s, 553) - 0.5) * 0.02, w = a * Math.sin(t) + b * Math.cos(t); return oct(u, w, 0.152); };
  put((a, b, z) => { const j = mn(...D.map((d) => ab(z - d))), chip = 0.05 * mx(0, noise((a - b) * 7, z * 6, 554) - 0.72) * 3; return mn(mx(eight(a, b, z) + chip + mx(0, 0.014 - j) * 1.2, (z - head(a, b)) * 0.55), mx(oct(a, b, 0.245 + 0.02 * mx(0, 0.1 - z)), z - 0.13), mx(oct(a, b, 0.2 - mx(0, z - 0.16) * 0.6), ab(z - 0.18) - 0.06)) * 0.9; }, STONE, 0.32, tall + 0.45, { v: (a, b, z) => {
    if (z > head(a, b) - 0.035 && z > 0.3) return 0.35 + (noise(a * 13, b * 13, 555) > 0.56 ? -0.9 : 0.3); // (the broken face, pale)
    const j = mn(...D.map((d) => ab(z - d))), n = drum(z), u = b > a ? a : b;
    if (j < 0.016 && z > 0.24) return -1.6;
    if (z < 0.24) return ab(z - 0.13) < 0.016 ? 0.8 : -0.1 + (noise(u * 9, z * 9, 556) > 0.7 ? -0.8 : 0);
    // (a crack from the break downward; hollows weather has made)
    if (ab(u - 0.02 - 0.05 * Math.sin(z * 9 + s)) < 0.011 && z > tall - 0.62) return -1.8;
    return (h2(n, s, 557) - 0.5) * 0.9 + 0.5 + (noise(u * 8 + n, z * 6, 558) > 0.74 ? -0.8 : 0) + (z - (D[n - 1] ?? 0.24) < 0.05 ? 0.35 : 0);
  } });
}
/** One drum of it, lying where it rolled to: round, its joint face to us, the hole for the iron pin in it. */
export function drum(X: number, Y: number, way: number, d: number): void {
  const c = Math.cos(way), s = Math.sin(way), put = at(X, Y), R = 0.158;
  put((a, b, z) => { const u = a * c + b * s, w = b * c - a * s, chip = 0.06 * mx(0, noise(u * 7, w * 7 + z * 5, 560) - 0.7) * 3; return mx(oct(w, z - R + 0.005, R) + chip, ab(u) - 0.2 + 0.4 * mx(0, (w - z) * 0.7 - 0.05)) * 0.9; }, STONE, 0.34, 0.34, { d, v: (a, b, z) => {
    const u = a * c + b * s, w = b * c - a * s, r = Math.hypot(w, z - R);
    if (ab(u) > 0.185) return r > 0.125 ? 1.2 : 0.6 + (noise(w * 12, z * 12, 561) > 0.62 ? -0.6 : 0);
    return ab(mod(Math.atan2(z - R, w) * 2.55, 1) - 0.5) > 0.42 ? -0.7 : (noise(u * 8, w * 8, 562) > 0.72 ? -0.7 : 0.15);
  } });
  // (two pieces that came off it)
  for (const [i, e, g] of [[0, 0.26, 0.055], [1, -0.05, 0.04]]) put((a, b, z) => { const p = a - e * c - 0.2 * s * (i ? 1 : 0.7), q = b - e * s + 0.2 * c * (i ? 1.05 : 0.6); return mx(ab(p) + ab(q) * 0.6 - g * 1.4, ab(q) - g, z - g * 1.1 - p * 0.4) * 0.8; }, STONE, 0.45, 0.12, { d, v: () => 0.2 });
}
/** A CANDLE, burnt down on its own wax: on (X, Y) at height z. */
export function candle(X: number, Y: number, z0: number, d: number): void {
  const put = at(X, Y);
  put((a, b, z) => mn(mx(oct(a, b, 0.034), z - z0 - 0.15 + a * 0.5), mx(oct(a - 0.02, b + 0.01, 0.075 - mx(0, z - z0) * 1.1), z - z0 - 0.045), capsule(a, b, z, [0.03, 0.03, z0 + 0.1], [0.06, 0.06, z0 - 0.06], 0.014, 0.018)) * 0.85, CANVAS, 0.14, z0 + 0.18, { z0: z0 - 0.1, d, safe: true, v: (_a, _b, z) => (z > z0 + 0.12 ? light(EMBER, 7) : z > z0 + 0.08 ? 3 : 1.2) });
  put((a, b, z) => mx(oct(a, b, 0.026 * mn(1, mx(0.1, (z0 + 0.3 - z) / 0.09))), z0 + 0.17 - z, z - z0 - 0.3), EMBER, 0.06, z0 + 0.31, { z0: z0 + 0.15, d: d + 0.01, safe: true, clear: true, v: (_a, _b, z) => light(EMBER, z < z0 + 0.23 ? 8 : 6) });
  A.lamp(X, Y, z0 + 0.36, 1.9, 0.42, { fall: 1.2, dark: true });
}

// --- what people who camp in a ruin set down ---
/** FIREWOOD for the forge: split logs piled three high, a pale cut face to each, no two alike; last night's snow still on the end the fire does not reach; one rolled off. */
export function firewood(X: number, Y: number): void {
  const put = at(X, Y);
  // (across, up, how thick, how far out its end stands, how it was split: 0 round, 1 halved, 2 quartered; which way the flat lies)
  const L: [number, number, number, number, number, number][] = [[-0.29, 0.1, 0.1, 0.02, 0, 0], [-0.08, 0.095, 0.108, -0.03, 1, 1.7], [0.13, 0.1, 0.1, 0.04, 2, 0.9], [0.31, 0.085, 0.088, 0, 0, 0], [-0.2, 0.265, 0.1, 0.05, 2, 2.4], [0.02, 0.275, 0.105, 0, 0, 0], [0.22, 0.255, 0.095, 0.02, 1, 1.2], [-0.1, 0.44, 0.1, 0.03, 1, 1.5], [0.11, 0.43, 0.092, -0.02, 0, 0]];
  const split = (p: number, q: number, r: number, how: number, t: number): number => (how ? mx(p * Math.cos(t) + q * Math.sin(t) - r * 0.25, how > 1 ? q * Math.cos(t + 0.25) - p * Math.sin(t + 0.25) - r * 0.3 : -9) : -9);
  L.forEach(([w, h, r, out, how, t], i) => put((a, b, z) => { const p = a - w, q = z - h; return mx(mx(ab(p), ab(q), (ab(p) + ab(q)) * 0.72) - r * (1 + 0.1 * noise(b * 5, i, 570)), split(p, q, r, how, t), ab(b - out) - 0.25) * 0.9; }, WOOD, 0.44, 0.58, { ry: 0.36, d: i * 0.002, v: (a, b, z) => {
    const p = a - w, q = z - h, e = Math.hypot(p, q);
    if (b - out > 0.238) return e > r * 0.82 ? -1.2 : 1.7 + (h2(i, 1, 575) - 0.5) * 0.8 - (e > r * 0.4 && e < r * 0.55 ? 0.8 : 0) - (ab(p * 0.8 - q * 0.5) < 0.008 ? 1.3 : 0); // (its cut face: a ring, a check from the heart)
    return split(p, q, r, how, t) > -0.012 ? 1.0 + (noise(b * 4, p * 40, 577) > 0.6 ? -0.8 : 0) : -0.9 + (noise(b * 7, e * 60 + p * 30, 578) > 0.6 ? 0.7 : 0);
  } }));
  put((a, b, z) => { const h = a < -0.3 ? 0.2 : a < 0.24 ? 0.53 - 0.25 * ab(a) : 0.35; return mx(ab(a - 0.03) - 0.3, b + 0.02 + 0.07 * Math.sin(a * 13), -0.24 - b, ab(z - h - 0.03) - 0.05 * (0.6 + 0.6 * noise(a * 8, b * 8, 580))) * 0.6; }, SNOW, 0.44, 0.66, { ry: 0.36, z0: 0.3, d: 0.03, v: (_a, b) => (b > -0.06 ? -0.5 : 0.7) });
  put((a, b, z) => { const u = (a - 0.05) * 0.86 - (b - 0.36) * 0.5, w = (a - 0.05) * 0.5 + (b - 0.36) * 0.86; return mx(oct(w, z - 0.07, 0.072), ab(u) - 0.2, w * 0.6 + (z - 0.07) * 0.8 - 0.03) * 0.9; }, WOOD, 0.44, 0.16, { ry: 0.56, d: 0.05, v: (a, b, z) => (ab((a - 0.05) * 0.86 - (b - 0.36) * 0.5) > 0.185 ? 1.6 : z > 0.09 ? 1.1 : -0.7) });
}
/** A BUCKET: staves, two hoops, a rope for a handle; water in it with a skin of ice, a ladle left standing in that. */
export function bucket(X: number, Y: number): void {
  const put = at(X, Y), N = 11, r = (z: number): number => 0.15 + z * 0.13;
  put((a, b, z) => { const q = Math.hypot(a, b), f = mod(((Math.atan2(b, a) / PI2) * N), 1), e = q * Math.cos(((f - 0.5) * PI2) / N) - r(z); return mn(mx(e, z - 0.36, -z, -mx(q - r(z) + 0.025, 0.27 - z)), mx(q - r(z) - 0.014, r(z) - 0.02 - q, mn(ab(z - 0.08), ab(z - 0.26)) - 0.018), mx(e - 0.004, ab(a) - 0.035, ab(z - 0.36) - 0.055, r(0.3) - 0.03 - q)) * 0.9; }, WOOD, 0.24, 0.43, { v: (a, b, z) => {
    const q = Math.hypot(a, b), w = (Math.atan2(b, a) / PI2) * N, f = mod(w, 1);
    if (q < r(z) - 0.02 && z < 0.29) return of(SNOW, noise(a * 9 + 2, b * 9, 581) > 0.62 ? 1.6 : 0.2);
    if (q > r(z) + 0.004 && mn(ab(z - 0.08), ab(z - 0.26)) < 0.02) return of(IRON, mod(w, 5) < 0.4 ? 2.2 : 0.6);
    return z > 0.35 ? 1.2 : mn(f, 1 - f) < 0.08 ? -1.5 : grain(z, f * 0.1, Math.floor(w) + 60) + (z < 0.05 ? -0.8 : 0);
  } });
  // (its rope lies over to one side; the ladle's long handle)
  put((a, b, z) => { const t = mn(1, mx(-1, a / 0.19)), h = 0.38 - 0.1 * (1 - t * t), w = 0.21 * Math.sqrt(mx(0, 1 - t * t)); return mx(Math.hypot(b - w, z - h) * 0.7 - 0.014, ab(a) - 0.2); }, CANVAS, 0.26, 0.44, { z0: 0.2, d: 0.02, v: (a) => (mod(a * 26, 1) < 0.4 ? -1.2 : 0.4) });
  put((a, b, z) => mn(capsule(a, b, z, [0.02, -0.02, 0.26], [-0.13, -0.09, 0.66], 0.014, 0.017), Math.hypot(a + 0.15, b + 0.085, z - 0.665) - 0.022), WOOD, 0.24, 0.7, { z0: 0.26, d: 0.03, v: () => 1.4 });
}
/** A PAIR OF BOOTS put out to dry, tall ones with their tops turned down, one a step before the other; a striped sock over the edge of the nearer. */
export function boots(X: number, Y: number): void {
  const put = at(X, Y);
  // (u: from the heel to the toe, across the screen; w: toward the eye; z: up)
  const boot = (u: number, w: number, z: number): number => mn(
    mx(ab(u + 0.02 * Math.sin(z * 9)) - 0.082 - mx(0, z - 0.24) * 0.06, ab(w) - 0.07, 0.03 - z, z - 0.42 - u * 0.12), // (its leg, a crease at the ankle)
    mx(-0.09 - u, u - 0.26 + mx(0, z - 0.07) * 0.8, ab(w) - 0.078 + mx(0, u - 0.17) * 0.35, z - 0.15 + mx(0, u - 0.06) * 0.24, 0.03 - z),
    mx(-0.1 - u, u - 0.27, ab(w) - 0.086 + mx(0, u - 0.17) * 0.35, ab(z - 0.02) - 0.02, u > 0.0 && u < 0.05 ? 0.02 - z + 0.0 : -1), // (sole and heel)
    mx(ab(u) - 0.112, ab(w) - 0.096, ab(z - 0.385 - u * 0.12) - 0.048));
  const skin = (u: number, w: number, z: number): number => (z < 0.038 ? -1.9 : z > 0.335 + u * 0.12 ? (z < 0.35 + u * 0.12 ? -1.2 : 1.3) : u > 0.2 ? 1.2 : ab(z - 0.155 + mx(0, u) * 0.1) < 0.013 ? -1.2 : ab(z - 0.215 - u * 0.3) < 0.01 && u < 0.05 ? -0.9 : 0.35 + (u < -0.05 ? -0.6 : 0) + (noise(u * 12, z * 9 + w * 7, 590) > 0.68 ? -0.6 : 0));
  [[-0.05, -0.13, 0.95, 0.3], [0.03, 0.12, 1, -0.12]].forEach(([p, q, k, t], i) => {
    const T = (a: number, b: number, z: number): [number, number, number] => { const u0 = (a - b) * 0.7071, w0 = (a + b) * 0.7071, u = u0 - p, w = w0 - q; return [(u * Math.cos(t) + w * Math.sin(t)) / k, (w * Math.cos(t) - u * Math.sin(t)) / k, z / k]; };
    put((a, b, z) => boot(...T(a, b, z)) * 0.8, WOOD, 0.42, 0.52, { d: i * 0.02, v: (a, b, z) => skin(...T(a, b, z)) + (i ? 0 : -0.5) });
    if (i) put((a, b, z) => { const [u, w, q0] = T(a, b, z); return mx(ab(u + 0.045) - 0.04 - mx(0, 0.3 - q0) * 0.12, ab(w - 0.108) - 0.014, ab(q0 - 0.32) - 0.12) * 0.8; }, CANVAS, 0.42, 0.52, { z0: 0.1, d: 0.03, v: (a, b, z) => (ab(mod(T(a, b, z)[2] * 13, 1) - 0.5) < 0.22 ? of(PURPLE, 0.6) : -0.3) });
  });
}
/** A WASHTUB under the line, low and wide; the ribbed board stands in it, the paddle lies across; suds. */
export function washtub(X: number, Y: number): void {
  const put = at(X, Y), N = 15, r = (z: number): number => 0.27 + z * 0.12;
  put((a, b, z) => { const q = Math.hypot(a, b), f = mod((Math.atan2(b, a) / PI2) * N, 1), e = q * Math.cos(((f - 0.5) * PI2) / N) - r(z); return mn(mx(e, z - 0.27, -z, -mx(q - r(z) + 0.028, 0.2 - z)), mx(q - r(z) - 0.015, r(z) - 0.02 - q, mn(ab(z - 0.06), ab(z - 0.19)) - 0.02)) * 0.9; }, WOOD, 0.34, 0.3, { v: (a, b, z) => {
    const q = Math.hypot(a, b), w = (Math.atan2(b, a) / PI2) * N, f = mod(w, 1);
    if (q < r(z) - 0.024 && z < 0.23) { const n = noise(a * 11, b * 11, 591); return n > 0.6 ? of(CANVAS, n > 0.72 ? 2.4 : 1) : of(TEAL, -0.2); }
    if (q > r(z) + 0.004 && mn(ab(z - 0.06), ab(z - 0.19)) < 0.022) return of(IRON, mod(w, 7) < 0.4 ? 2 : 0.5);
    return z > 0.258 ? 1.2 : mn(f, 1 - f) < 0.07 ? -1.4 : grain(z, f * 0.1, Math.floor(w) + 80);
  } });
  const T = (a: number, b: number, z: number): [number, number, number] => { const u = (a + b) * 0.7071 + 0.06, w = (b - a) * 0.7071, q = (z - 0.12) * 0.94 + u * 0.34; return [w, u * 0.94 - (z - 0.12) * 0.34, q]; };
  put((a, b, z) => { const [w, d, q] = T(a, b, z); return mn(mx(ab(w) - 0.1, ab(d) - 0.016 - 0.006 * Math.sin(q * 90), ab(q - 0.22) - 0.13), mx(ab(ab(w) - 0.115) - 0.018, ab(d) - 0.022, ab(q - 0.17) - 0.24), mx(ab(w) - 0.13, ab(d) - 0.022, ab(q - 0.385) - 0.03)) * 0.85; }, WOOD, 0.36, 0.62, { z0: 0.1, d: 0.02, v: (a, b, z) => { const [w, , q] = T(a, b, z); return ab(w) < 0.095 && q < 0.35 ? of(IRON, mod(q * 17, 1) < 0.45 ? -0.9 : 1.6) : 0.7; } });
}
/** A POT WITH A PLANT, each its own: `kind` 0 a young bay tree tied to a stick, in a tub; 1 a fern that has outgrown its pot, the pot cracked and held with two iron cramps. */
export function potted(X: number, Y: number, kind: number): void {
  const put = at(X, Y);
  if (kind === 0) {
    put((a, b, z) => { const q = mx(ab(a), ab(b)), r = 0.165 + z * 0.09; return mn(mx(q - r, z - 0.3, 0.03 - z, -mx(q - r + 0.03, 0.25 - z)), mx(q - r - 0.012, r - 0.03 - q, mn(ab(z - 0.09), ab(z - 0.255)) - 0.02), mx(ab(ab(a) - 0.12) - 0.03, ab(ab(b) - 0.12) - 0.03, z - 0.05)) * 0.9; }, WOOD, 0.24, 0.32, { v: (a, b, z) => (z > 0.24 && mx(ab(a), ab(b)) < 0.15 ? -2 : mn(ab(z - 0.09), ab(z - 0.255)) < 0.022 && z < 0.28 ? of(IRON, 0.9) : mod((b > a ? a : b) * 9 + 0.5, 1) < 0.1 ? -1.4 : 0.1) });
    put((a, b, z) => mn(capsule(a, b, z, [0, 0, 0.24], [0.03, -0.02, 0.62], 0.022, 0.018), capsule(a, b, z, [0.03, -0.02, 0.62], [-0.02, 0.01, 0.95], 0.018, 0.012), capsule(a, b, z, [0.07, 0.04, 0.22], [0.05, 0.02, 0.86], 0.011, 0.01)), WOOD, 0.14, 1, { z0: 0.22, d: 0.01, v: (a, b) => (a + b > 0.07 ? 1.6 : -0.4) });
    // (its leaves in five bunches, narrow, each blade its own way; two lie on the floor)
    const B = [[-0.02, 0.01, 1.06, 0.2], [0.13, -0.05, 0.92, 0.15], [-0.14, 0.06, 0.88, 0.16], [0.03, 0.13, 0.78, 0.13], [-0.03, -0.12, 0.8, 0.13]];
    put((a, b, z) => { let q = 9; for (const [x, y, h, r] of B) q = mn(q, Math.hypot(a - x, b - y, (z - h) * 1.1) - r * (0.72 + 0.5 * ab(Math.sin(Math.atan2(b - y, a - x) * 4 + z * 13)) * ab(Math.cos(z * 17 + a * 6)))); return q * 0.6; }, LEAF, 0.36, 1.3, { z0: 0.6, d: 0.02, v: (a, b, z) => { const n = h2(Math.floor((a - b) * 21), Math.floor(z * 26 + (a + b) * 9), 592); return (n > 0.72 ? 1.5 : n < 0.34 ? -1.3 : 0) + (z - 0.9) * 1.4; } });
    return;
  }
  // (the fern)
  const s = 5, H = 0.33;
  put((a, b, z) => mn(mx(oct(a, b, 0.13 + z * 0.2), z - H, -z, -mx(oct(a, b, 0.1 + z * 0.2), H - 0.05 - z)), mx(oct(a, b, 0.222), ab(z - H + 0.03) - 0.036, -oct(a, b, 0.165)), mx(ab(b - 0.13 - z * 0.2 - 0.012) - 0.014, ab(a - 0.05) - 0.055, mn(ab(z - 0.21), ab(z - 0.11)) - 0.013)) * 0.9, WOOD, 0.26, H + 0.02, { v: (a, b, z) => {
    if (b > 0.13 + z * 0.2 && ab(a - 0.05) < 0.06 && mn(ab(z - 0.21), ab(z - 0.11)) < 0.016 && z < 0.27) return of(IRON, ab(ab(a - 0.05) - 0.045) < 0.012 ? 2.4 : 1.2);
    if (b > a && ab(a - 0.05 - 0.05 * Math.sin(z * 26)) < 0.009 && z < 0.3) return -2.4;
    return z > H - 0.012 && oct(a, b, 0.16) < 0 ? -1.8 : z > H - 0.07 ? 1.3 : 0.45 + (z < 0.05 ? -0.8 : 0) + (noise(a * 9 + b * 9, z * 8, 593) > 0.7 ? 0.5 : 0);
  } });
  // (long narrow leaves that bow over, each with a light rib; the lowest hang to the pot's foot, one has been bent)
  const LEAVES = Array.from({ length: 10 }, (_, i) => ({ w: (i / 10) * PI2 + 0.5 * h2(i, s, 594), l: 0.17 + 0.13 * h2(i, s, 595), h: 0.2 + 0.24 * h2(i, s, 597), t: 0.5 * h2(i, s, 598) }));
  const leaf = (a: number, b: number, z: number): [number, number, number] => { let q = 9, n = 0, m = 0; LEAVES.forEach((g, i) => { const u = a * Math.cos(g.w) + b * Math.sin(g.w), v = b * Math.cos(g.w) - a * Math.sin(g.w), t = mn(1, mx(0, u / g.l)), top = H + g.h * Math.sin(t * (2.3 + g.t)) - 0.02, e = mx(ab(v) - 0.012 - 0.042 * Math.sin(mn(1, t * 1.05 + 0.12) * Math.PI), ab(z - top + ab(v) * 0.5) - 0.014, u - g.l, -u) * 0.62; if (e < q) (q = e), (n = i), (m = ab(v)); }); return [q, n, m]; };
  put((a, b, z) => leaf(a, b, z)[0], LEAF, 0.4, 0.86, { z0: 0.1, d: 0.01, v: (a, b, z) => { const [, n, m] = leaf(a, b, z); return (h2(n, s, 596) - 0.5) * 1.4 + (m < 0.01 ? 1.1 : 0) + (z - 0.55) * 1.8; } });
}
/** THE MYSTIC'S STOCK behind her tent (only seen through its cloth): a crate of bottles in straw; it lies in the floor's own picture. */
export function stock(X: number, Y: number): void {
  const put = at(X, Y);
  put((a, b, z) => mx(ab(a) - 0.24, ab(b) - 0.2, z - 0.26, -mx(ab(a) - 0.2, ab(b) - 0.16, 0.2 - z)), WOOD, 0.26, 0.28, { lies: true, v: (_a, _b, z) => (mod(z, 0.09) < 0.014 ? -1.5 : 0.2) });
  put((a, b, z) => { const i = mn(1, mx(-1, Math.round(a / 0.13))), j = b > 0 ? 0.075 : -0.075, q = Math.hypot(a - i * 0.13, b - j); return mn(mx(q - 0.045, z - 0.28), mx(q - 0.018, z - 0.4)); }, TEAL, 0.24, 0.42, { lies: true, z0: 0.15, d: 0.01, v: (_a, _b, z) => (z > 0.37 ? of(WOOD, 1.2) : z > 0.27 ? 1.5 : 0.4) });
}

// --- on the hall's walls ---
/** What is hung or stuck there, against the wall, where nobody walks. */
export function tales(): void {
  // THE CASTLE'S OWN BANNER, left of the window: a wine red gone brown, its key; burnt from below, one loop of its rod off the nail
  const lean = 0.12, X = 6.86, Z = 2.34, rod = (x: number): number => Z + (x - X) * lean;
  const cloth = (x: number, z: number): number => { const u = x - X, w = rod(x) - z, low = 0.98 + 0.34 * noise(u * 6.5 + 2, 1, 600) - 0.5 * mx(0, u - 0.05) - 0.24 * mx(0, 0.5 - ab(u + 0.24) * 9); return mx(ab(u - w * 0.03) - 0.37 + 0.03 * noise(w * 6, u > 0 ? 1 : 2, 601), w - low, -w - 0.02, 0.028 - Math.hypot((u + 0.16) * 0.8, w - 0.62), 0.02 + 0.03 * mx(0, w - 0.5) - ab(u - 0.12 - 0.05 * Math.sin(w * 7)) - (w < 0.5 ? 9 : 0)); };
  A.add({ f: (x, y, z) => mx(cloth(x, z), ab(y - 6.055 - 0.024 * Math.sin((x - X) * 17 + (rod(x) - z) * 2) * mn(1, (rod(x) - z) * 2)) - 0.013) * 0.75, m: PURPLE, box: [X - 0.45, 6, 0.9, X + 0.45, 6.14, Z + 0.1], v: (x, _y, z) => {
    const u = x - X, w = rod(x) - z, e = -cloth(x, z), c = Math.sin(u * 17 + w * 2), k = (a: number, b: number): number => Math.hypot(u - a, w - b);
    if (w > 0.45 && e < 0.03) return -2.6; // (charred)
    if (ab(k(-0.17, 0.3) - 0.085) < 0.024 || (ab(w - 0.3) < 0.022 && u > -0.08 && u < 0.26) || (w > 0.3 && w < 0.42 && mn(ab(u - 0.23), ab(u - 0.13)) < 0.022)) return of(CANVAS, -1.1 + c * 0.4); // (its key, lying)
    if (ab(ab(u - w * 0.03) - 0.325) < 0.012 && w > 0.03) return of(CANVAS, -1.8);
    return (c > 0.5 ? 0.9 : c < -0.45 ? -0.7 : 0.25) - (w > 0.75 ? 0.7 : 0) + (noise(u * 7, w * 7, 602) > 0.72 ? -0.5 : 0);
  } });
  A.add({ f: (x, y, z) => mn(mx(Math.hypot(y - 6.07, z - rod(x) - 0.012) - 0.026, ab(x - X) - 0.45), mx(ab(ab(x - X) - 0.45) - 0.03, Math.hypot(y - 6.07, z - rod(x) - 0.012) - 0.04), capsule(x, y, z, [X + 0.3, 6.06, rod(X + 0.3)], [X + 0.2, 6.02, 2.62], 0.012, 0.012), capsule(x, y, z, [X - 0.36, 6.07, rod(X - 0.36)], [X - 0.4, 6.05, rod(X - 0.36) - 0.24], 0.012, 0.01), Math.hypot(x - X - 0.2, y - 6.04, z - 2.62) - 0.03, Math.hypot(x - X + 0.26, y - 6.04, z - 2.6) - 0.028), m: (x, _y, z) => (ab(ab(x - X) - 0.45) < 0.035 || z > 2.59 ? IRON : ab(z - rod(x) - 0.012) < 0.03 ? WOOD : CANVAS), box: [X - 0.5, 5.98, 1.9, X + 0.5, 6.14, 2.7], v: () => 0.6 });
  // THE CASTLE'S BELL, on a nail by the smith: green with age, its lip chipped, its rope an end of harness
  const BX = 18.72, BZ = 2.26;
  A.add({ f: (x, y, z) => { const a = x - BX, b = y - 6.2, t = (z - BZ) / 0.34, q = Math.hypot(a, b), r = t < 0.12 ? 0.182 - t * 0.35 : t < 0.8 ? 0.14 - (t - 0.12) * 0.075 : 0.089 - (t - 0.8) * 0.3; return mn(mx(q - r, BZ - z, z - BZ - 0.34, -mx(q - r + 0.022, z - BZ - 0.24), -(Math.hypot(a + 0.13, b - 0.1, z - BZ) - 0.045)), mx(ab(Math.hypot(a, z - BZ - 0.385) - 0.04) - 0.013, ab(b) - 0.014), Math.hypot(a - 0.02, b, z - BZ + 0.015) - 0.035, capsule(x, y, z, [BX, 6.24, BZ + 0.43], [BX, 5.98, BZ + 0.4], 0.018, 0.024)) * 0.85; }, m: (x, y, z) => (z > BZ + 0.342 || Math.hypot(x - BX - 0.02, y - 6.2, z - BZ + 0.015) < 0.05 ? IRON : TEAL), box: [BX - 0.22, 5.95, BZ - 0.08, BX + 0.22, 6.42, BZ + 0.5], v: (x, y, z) => {
    if (S.m === IRON) return 1.2;
    const t = (z - BZ) / 0.34, u = x - BX - (y - 6.2), n = noise(u * 7, z * 9, 603);
    // (its bronze worn bright at the lip and the shoulder, where hands and the clapper have been)
    return t < 0.13 || ab(t - 0.79) < 0.05 ? of(WOOD, t < 0.03 ? 0.2 : 1.6) : ab(t - 0.62) < 0.03 || ab(t - 0.3) < 0.025 ? -1.2 : n > 0.6 ? of(WOOD, 0.3) : 0.4 + (n < 0.3 ? 0.8 : 0);
  } });
  A.add({ f: (x, y, z) => mn(capsule(x, y, z, [BX + 0.02, 6.2, BZ - 0.02], [BX + 0.05, 6.16, BZ - 0.32], 0.014, 0.014), mx(ab(x - BX - 0.05) - 0.03, ab(y - 6.16) - 0.012, ab(z - BZ + 0.38) - 0.07)), m: CANVAS, box: [BX - 0.05, 6.1, BZ - 0.48, BX + 0.12, 6.24, BZ], v: () => -0.3 });
}
/** Where a stone has gone out of the wall by the forge; the crack that goes through its place, up to where the head is broken, and down. */
export const GAP = [21.24, 2.04];
const CRACK = [[[21.24, 2.04], [21.1, 2.36], [21.2, 2.6], [20.98, 2.92], [21.03, 3.4]], [[21.24, 2.04], [21.46, 1.74], [21.38, 1.42], [21.58, 1.12], [21.54, 0.86]], [[21.38, 1.42], [21.2, 1.22]], [[21.1, 2.36], [20.86, 2.44]]];
/** On that wall: what has happened to a dot of it (9: nothing). `gone`: the stone that is out. */
export function wound(u: number, z: number, gone: { u0: number; u1: number; z0: number; z1: number }): number {
  const a = u - gone.u0, b = gone.u1 - u, c = z - gone.z0, d = gone.z1 - z;
  // (its bed: the dark, the ledge below and the side that is turned to the fire a little lit; crumbs of mortar on the ledge)
  if (mn(a, b, c, d) > 0.008) return c < 0.05 + 0.03 * noise(u * 16, 1, 605) ? (noise(u * 19, z * 19, 606) > 0.5 ? 0.6 : -0.6) : b < 0.055 ? 0.1 : d < 0.03 ? -1.9 : -3.6;
  let q = 9, below = false;
  CRACK.forEach((L, n) => { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = L[i], [c, d] = L[i + 1], X = c - a, Y = d - b, t = mn(1, mx(0, ((u - a) * X + (z - b) * Y) / (X * X + Y * Y))), w = u - a - X * t + 0.03 * (noise(z * 14, u * 14, 607) - 0.5), v = z - b - Y * t, e = Math.hypot(w, v) - (0.02 - 0.004 * i - (n > 1 ? 0.007 : 0)); if (e < q) (q = e), (below = w > 0); } });
  return q < 0.004 ? -2.8 : q < 0.018 && below ? 0.9 : 9;
}
/** ICICLES, where the warm air from below has met the snow on a wall's head: a few to a place, long ones and short ones together, none at even distances. `side`: which way the wall looks. */
export function icicles(side: 1 | 2, p: number, at0: number, wide: number, seed: number, long = 0.34): void {
  for (let i = 0; i < 9; i++) {
    const u = at0 + (h2(i, seed, 610) + h2(i, seed, 611) - 1) * wide, top = heightOf(side, p, u), near = 1 - ab(u - at0) / wide, l = long * (0.25 + 0.85 * near * h2(i, seed, 612) ** 0.7), r = 0.02 + 0.055 * l;
    if (top < 0 || h2(i, seed, 613) < 0.2) continue;
    const w = 0.025, X = side === 2 ? u : p + w, Y = side === 2 ? p + w : u;
    A.add({ f: (x, y, z) => { const t = (top + 0.03 - z) / l; return mx(oct(x - X, y - Y, r * mx(0.12, 1 - t * 0.95) * (1 + 0.16 * Math.sin(z * 60))), z - top - 0.03, top + 0.03 - l - z) * 0.8; }, m: SNOW, clear: true, box: [X - 0.08, Y - 0.08, top - l, X + 0.08, Y + 0.08, top + 0.05], v: (x, y, z) => ((x - X) * (side === 2 ? 1 : -1) > 0.004 ? 2.6 : 0.8) + (z < top - l * 0.75 ? 1 : 0) });
  }
}

// --- the boards over the stairs ---
/** THE STAIRS DOWN, boarded over in a hurry with what came to hand (`x0` to `x1`, `y0` to `y1` the hole): no two boards of a width, a length or a wood; one a cell's door with its little barred window; one split; one just painted, and
 *  somebody has walked over it. In place of what portal_anew.ts lays there. */
export function boarded(x0: number, y0: number, x1: number, y1: number): void {
  for (const o of A.objsNow()) if (o.x0 > x0 - 0.9 && o.x1 < x1 + 0.9 && o.y0 > y0 - 0.9 && o.y1 < y1 + 0.9 && o.z0 > 0.05 && o.z1 < 0.32) { o.f = () => 9; o.x0 = o.x1 = o.y0 = o.y1 = -40; }
  const W = [0.3, 0.42, 0.22, 0.34, 0.52, 0.26, 0.38, 0.2, 0.36, 0.3], sum = W.reduce((s, w) => s + w, 0), k = (x1 - x0 + 0.42) / sum, ym = (y0 + y1) / 2;
  const WHITE = 6, DOOR = 4, foot = (u: number, v: number): number => mn((u / 0.07) ** 2 + ((v - 0.07) / 0.105) ** 2, (u / 0.056) ** 2 + ((v + 0.115) / 0.055) ** 2);
  // (his steps: the first in the wet paint, the next ones paler and paler on the boards after it)
  const wet = x0 - 0.21 + W.slice(0, WHITE).reduce((s, w) => s + w, 0) * k + (W[WHITE] * k) / 2, STEPS: [number, number, number][] = [[wet, ym - 0.08, 0], [wet + 0.42, ym + 0.2, 1], [wet + 0.82, ym - 0.04, 2]];
  const print = (x: number, y: number): number => { for (const [a, b, n] of STEPS) { const u = (y - b) * 0.98 + (x - a) * 0.2, v = (x - a) * 0.98 - (y - b) * 0.2; if (foot(u * (n & 1 ? -1 : 1), v) < 1) return n; } return -1; };
  let at0 = x0 - 0.21;
  W.forEach((w0, i) => {
    const w = w0 * k, c = at0 + w / 2, a = 0.075 * (h2(i, 361) - 0.5), sh = 0.2 * (h2(i, 362) - 0.5), z0 = 0.135 + (i === DOOR ? 0.06 : i % 3 === 1 ? 0.03 : 0), half = w / 2 - 0.014 + (i % 3 === 1 ? 0.03 : 0), L = (y1 - y0) / 2 + 0.1 + 0.16 * h2(i, 363), tip = (h2(i, 364) - 0.5) * 0.05, y = ym + sh;
    at0 += w;
    const loc = (px: number, py: number): [number, number] => { const v = py - y; return [px - c - a * v, v]; };
    const f: F3 = (px, py, z) => {
      const [u, v] = loc(px, py), end = i === 2 ? 0.34 * mx(0, v) * (noise(u * 26, 1, 365) > 0.5 ? 1 : 0.4) : 0.05 * noise(u * 15 + i, v > 0 ? 1 : 0, 366), split = i === 8 ? ab(u - 0.03 - 0.03 * Math.sin(v * 6)) - 0.012 * mx(0, v + 0.3) : 9;
      return mx(ab(u) - half, ab(v) - L + end, ab(z - z0 - 0.028 - u * tip) - 0.03, -split) * 0.92;
    };
    A.add({ f, m: WOOD, stand: false, box: [c - half - 0.2, y - L - 0.05, z0 - 0.03, c + half + 0.2, y + L + 0.05, z0 + 0.1], v: (px, py, z) => {
      const [u, v] = loc(px, py), e = half - ab(u), n = noise(v * 1.7, u * 19 + i * 9, 367);
      if (z < z0 + 0.03) return -1.6;
      if (i === DOOR) {
        // (the door: its planks, two straps, the window with three bars, a hole where the lock was)
        if (ab(v + 0.5) < 0.15 && ab(u) < 0.13) return ab(ab(v + 0.5) - 0.135) < 0.018 || ab(ab(u) - 0.115) < 0.018 ? of(IRON, 0.8) : ab(mod(v + 0.5 + 0.04, 0.08) - 0.04) < 0.014 ? of(IRON, 1.4) : -3.4;
        if (ab(ab(v - 0.1) - 0.52) < 0.05) return of(IRON, ab(mod(u, 0.13) - 0.065) < 0.02 && ab(ab(v - 0.1) - 0.52) < 0.02 ? 2.6 : 0.5);
        if (Math.hypot(u - half + 0.09, v - 0.12) < 0.03) return -3;
        return -1.1 + (mod(u + 0.02, 0.15) < 0.016 ? -1 : 0) + (n > 0.64 ? -0.6 : 0.1) + (e < 0.02 ? 0.7 : 0);
      }
      // (nails: two at each end, one more, and one that went in crooked)
      const nail = mn(...[-1, 1].flatMap((s) => [-1, 1].map((t) => Math.hypot(u - t * mn(0.09, half * 0.55) - (h2(i, s + t * 2, 368) - 0.5) * 0.04, v - s * ((y1 - y0) / 2 + 0.05) + sh - (h2(i, s * 3 + t, 369) - 0.5) * 0.06))));
      if (nail < 0.02) return of(IRON, 2);
      if (nail < 0.036) return -1.8;
      const p = print(px, py);
      if (i === WHITE) return p === 0 ? of(WOOD, -1.6) : of(CANVAS, -0.7 + (mod(u * 21, 1) < 0.24 ? -0.5 : 0) + (e < 0.02 ? 0.5 : 0) + (ab(v) > L - 0.16 - 0.1 * noise(u * 20, 2, 370) ? ((S.m = WOOD), 0.4) : 0));
      if (p > 0 && noise(px * 21, py * 21, 371) > 0.16 + p * 0.18) return of(CANVAS, -0.3 - p * 0.5);
      const own = [-0.9, -0.1, -1.4, -0.6, 0, -1.2, 0, -0.3, -1.0, 0.1][i];
      return own - 0.5 + (n > 0.66 ? -0.8 : n < 0.25 ? 0.45 : 0) + (e < 0.022 ? 0.65 : 0) + (i === 5 && Math.hypot(u - 0.03, (v - 0.3) * 0.6) < 0.035 ? -1.4 : 0) + (i === 1 && ab(v + 0.2) < 0.22 && ab(mod((u + v) * 7, 1) - 0.5) < 0.1 ? of(PURPLE, 0) : 0);
    } });
  });
  // (two battens over them the other way, neither straight; the second in two lengths)
  for (const [y, n] of [[y0 + 0.34, 0], [y1 - 0.4, 1]]) for (const s of n ? [0, 1] : [0]) {
    const c = n ? (s ? x1 - 0.62 : x0 + 0.82) : (x0 + x1) / 2 - 0.12, h = n ? (s ? 0.8 : 1.0) : (x1 - x0) / 2 + 0.02, t = n ? (s ? 0.09 : -0.04) : 0.035, z0 = 0.25 + (s ? 0.045 : 0), yy = y + (s ? -0.05 : 0);
    A.add({ f: (px, py, z) => { const u = px - c, v = py - yy - t * u; return mx(ab(u) - h + 0.05 * noise(v * 30, u > 0 ? 1 : 0, 372), ab(v) - 0.062 + 0.01 * Math.sin(u * 5), ab(z - z0) - 0.026) * 0.92; }, m: WOOD, stand: false, box: [c - h - 0.05, yy - 0.2, z0 - 0.04, c + h + 0.05, yy + 0.2, z0 + 0.05], v: (px, py, z) => { const u = px - c, v = py - yy - t * u; return z < z0 + 0.015 ? -1.2 : Math.hypot(mod(u + 0.16, 0.33) - 0.165, v - 0.015) < 0.02 ? of(IRON, 2.2) : 0.1 + (noise(u * 2, v * 30 + n, 373) > 0.62 ? -0.8 : 0.2) + (0.062 - ab(v) < 0.018 ? 0.5 : 0); } });
  }
  void STONE; void FLAG;
}

// --- what a caravan carries ---
/** A SACK, tied at its neck: it sits as what is in it lets it, folds run up to the string, its mouth stands up out of it in two ears; one is patched, one bears its owner's mark. */
export function sacking(X: number, Y: number, g: number, k: number, d = 0, lies = true): void {
  const s = Math.round(X * 31 + Y * 17 + k * 40), lx = (h2(s, 1, 700) - 0.5) * 0.22, ly = (h2(s, 2, 700) - 0.5) * 0.22, t0 = h2(s, 3, 700) * PI2, N = 7;
  const r = (z: number): number => (z < 0.08 ? 0.2 + z * 0.75 : z < 0.26 ? 0.26 + 0.02 * Math.sin((z - 0.08) * 17) : z < 0.43 ? 0.26 - ((z - 0.26) / 0.17) ** 1.5 * 0.185 : 0.075 + (z - 0.43) * 0.75);
  const turn = (a: number, b: number): number => Math.atan2(b, a) + t0;
  const shape: F3 = (a0, b0, z0) => { const z = (z0 - g) / k, a = a0 / k - lx * z, b = b0 / k - ly * z, w = turn(a, b), up = mn(1, mx(0, (z - 0.12) / 0.3)), q = Math.hypot(a, b); return mx(q - r(z) * (1 + 0.1 * up * Math.sin(w * N) + 0.05 * Math.sin(w * 2 + s)), z - 0.53 - 0.03 * Math.sin(w * 2), -z) * k * 0.72; };
  at(X, Y)((a, b, z) => mn(shape(a, b, z), mx(Math.hypot(a / k - lx * 0.43, b / k - ly * 0.43) - 0.098, ab((z - g) / k - 0.43) - 0.022) * k * 0.8), CANVAS, 0.36 * k, g + 0.58 * k, { z0: g, d, lies, v: (a0, b0, z0) => {
    const z = (z0 - g) / k, a = a0 / k - lx * z, b = b0 / k - ly * z, w = turn(a, b), u = b > a ? a : b;
    if (ab(z - 0.43) < 0.024) return of(WOOD, 1.4);
    if (h2(s, 5, 700) > 0.62 && ab(u - 0.02) < 0.06 && ab(z - 0.2) < 0.055 && mx(a, b) > 0) return ab(ab(u - 0.02) - 0.05) < 0.012 || ab(ab(z - 0.2) - 0.045) < 0.012 ? -1.8 : of([TEAL, PURPLE, WOOD][s % 3], 0.2);
    if (h2(s, 5, 700) < 0.36 && mx(a, b) > 0 && (ab(Math.hypot(u, z - 0.2) - 0.055) < 0.012 || (ab(u) < 0.011 && ab(z - 0.2) < 0.055))) return of(PURPLE, -1.2);
    const c = Math.sin(w * N);
    return -0.45 + (z > 0.12 ? (c > 0.55 ? 0.8 : c < -0.6 ? -1.1 : 0) * mn(1, (z - 0.12) * 5) : 0) + (z < 0.05 ? -0.8 : 0) + (noise(u * 30, z * 30, 701) > 0.68 ? -0.45 : 0);
  } });
}
/** A CRATE knocked together from boards: four posts, three boards to a side with gaps one looks through, nails, its lid of three, one of them sprung. */
export function boxed(X: number, Y: number, g: number, s: number, d = 0, lies = true): void {
  const id = Math.round(X * 23 + Y * 41), n = 3, H = 2 * s, sprung = h2(id, 1, 710) > 0.5 ? 1 : -1, lost = Math.floor(h2(id, 2, 710) * 7);
  at(X, Y)((a, b, z0) => {
    const z = z0 - g, q = mx(ab(a), ab(b)), row = mn(n - 1, mx(0, Math.floor((z / (H - 0.02)) * n))), f = z - ((row + 0.5) * (H - 0.02)) / n, side = b > a ? 0 : 1, gone = side * 3 + row === lost ? 0.05 : 0, tip = 0.01 * (h2(id, row + side * 3, 711) - 0.5);
    const boards = mx(q - s + 0.014 + gone + tip, ab(f) - (H - 0.02) / n / 2 + 0.008, s - 0.05 - q), core = mx(q - s + 0.06, z - H + 0.03, 0.02 - z), posts = mx(ab(ab(a) - s + 0.028) - 0.028, ab(ab(b) - s + 0.028) - 0.028, z - H + 0.01, -z);
    const l = mn(1, mx(-1, Math.round(b / ((2 * s) / 3)))), lid = mx(ab(a) - s - 0.012, ab(b - (l * 2 * s) / 3) - s / 3 + 0.007, ab(z - H - 0.004 - (l === sprung ? mx(0, a * sprung + s * 0.2) * 0.13 : 0)) - 0.016);
    return mn(boards, core, posts, lid) * 0.88;
  }, WOOD, s + 0.05, g + H + 0.07, { z0: g, d, lies, v: (a, b, z0) => {
    const z = z0 - g, q = mx(ab(a), ab(b)), u = b > a ? a : b;
    if (z > H - 0.014) { const l = Math.round(b / ((2 * s) / 3)); return ab(ab(a) - s + 0.05) < 0.014 && ab(b - (l * 2 * s) / 3) < s * 0.17 && ab(ab(b - (l * 2 * s) / 3) - s * 0.13) < 0.016 ? of(IRON, 1.4) : grain(a, b, l + id) + (l === sprung ? 0.5 : 0); }
    if (q < s - 0.045) return -2.6;
    const row = Math.floor((z / (H - 0.02)) * n), f = z - ((row + 0.5) * (H - 0.02)) / n;
    if (s - ab(u) < 0.056) return 0.6 + (ab(f) < 0.014 ? -1.8 : 0);
    if (h2(id, 3, 710) > 0.55 && row === 1 && b > a && ab(ab(u) - 0.03) < 0.05 && ab(f) < H * 0.12 && (ab(u + 0.045) < 0.013 || ab(f + (u - 0.02) * 0.8) < 0.012)) return -2.2; // (branded)
    return grain(u, f, row + id * 3) + ((H - 0.02) / n / 2 - ab(f) < 0.024 ? (f > 0 ? 0.5 : -0.6) : 0);
  } });
}
/** A BALE OF HAY, two strings drawn tight round it, so that it bulges between them; its stalks lie along it, some stand out at the ends and hang from its edge. */
export function bale(X: number, Y: number, z0: number, alongY: boolean): void {
  const s = Math.round(X * 9 + Y * 5 + z0 * 7);
  const strand = (h: number, w: number): number => Math.floor((ab(w) > 0.235 ? h : w) * 30 + 40);
  at(X, Y)((a, b, z) => { const u = alongY ? b : a, w = alongY ? a : b, h = z - z0 - 0.205, tie = 0.045 * mx(0, 1 - ab(ab(u) - 0.17) / 0.09), n = strand(h, w); return mn(mx(ab(u) - 0.41 - 0.05 * h2(n, u > 0 ? 1 : 2, 720), mx(ab(w) - 0.25, ab(h) - 0.2, (ab(w) + ab(h)) * 0.7071 - 0.262) + tie), mx(ab(u) - 0.4, ab(w - 0.262) - 0.012, ab(h + 0.02) - 0.16 * h2(Math.floor(u * 21), s, 721), ab(mod(u * 21, 1) - 0.5) * 0.047 - 0.016)) * 0.72; }, WOOD, 0.5, z0 + 0.45, { z0, d: z0 * 0.1, v: (a, b, z) => {
    const u = alongY ? b : a, w = alongY ? a : b, h = z - z0 - 0.205;
    if (ab(ab(u) - 0.17) < 0.013) return -1.5;
    if (ab(u) > 0.4) return (h2(Math.floor(w * 22), Math.floor(h * 22), 722) > 0.42 ? 1.7 : -0.7); // (cut ends)
    const n = strand(h, w), k = h2(n, Math.floor(u * 2.6 + 3 * h2(n, 3, 723)), 724);
    return 1.7 - 1.1 * mx(0, 1 - ab(ab(u) - 0.17) / 0.07) + (k > 0.8 ? 0.8 : k < 0.24 ? -1.1 : 0);
  } });
}
/** A TENT ON TWO POLES that has been slept in for a long time: its cloth hangs between them, creased from the poles outward, sewn from lengths, mended with what there was; pegged, and stones on its hem where a peg is lost. `lit`: a light in it. */
export const tented = (X: number, Y: number, alongY: boolean, m: number, lit: boolean, long = 1.15): void => asOne(() => pitched(X, Y, alongY, m, lit, long));
function pitched(X: number, Y: number, alongY: boolean, m: number, lit: boolean, long: number): void {
  const T = (f: F3): F3 => (alongY ? (a, b, z) => f(b, a, z) : f), put = (f: F3, k: number | F3, o: Parameters<ReturnType<typeof at>>[4] = {}): void => at(X, Y)(T(f), typeof k === 'number' ? k : T(k), long + 0.45, 1.98, { ry: long + 0.45, ...o, v: o.v && T(o.v) }), s = Math.round(X * 3 + Y);
  // (`crease`: folds that begin at the two poles' heads and run down and in)
  const crease = (u: number, z: number): number => { const e = u > 0 ? long - u : long + u, q = Math.atan2(e + 0.05, 1.72 - z); return Math.sin(q * 17 + (u > 0 ? 2 : 4) + s) * mn(1, mx(0, 1.1 - e)) * 0.9; };
  const slope = (w: number, z: number, u: number): number => ab(w) * 0.86 + (z - 1.62 + 0.1 * (1 - (u / long) ** 2)) * 0.52 + 0.05 * Math.sin(mx(0, mn(1, (1.6 - z) / 1.6)) * Math.PI) * (1 - 0.6 * (u / long) ** 2) - 0.012 * crease(u, z);
  // (its patches: where along it, how high, how wide, how high, how crooked, of what)
  const P = Array.from({ length: 4 }, (_, i) => ({ u: (h2(i, s, 730) - 0.5) * long * 1.5, z: 0.35 + 0.95 * h2(i, s, 731), a: 0.1 + 0.11 * h2(i, s, 732), b: 0.1 + 0.1 * h2(i, s, 733), t: (h2(i, s, 734) - 0.5) * 0.9, w: h2(i, s, 735) > 0.4 ? 1 : -1, m: [TEAL, PURPLE, CANVAS, WOOD][(i + s) % 4] }));
  const LEN = 0.47;
  put((u, w, z) => mx(ab(slope(w, z, u)) - 0.026, ab(u) - long - 0.03 * Math.sin(z * 9), 0.05 + 0.05 * noise(u * 5, w > 0 ? 1 : 2, 736) - z) * 0.85, m, { v: (u, w, z) => {
    for (const p of P) if (p.w > 0 === w > 0) { const a = (u - p.u) * Math.cos(p.t) + (z - p.z) * Math.sin(p.t), b = (z - p.z) * Math.cos(p.t) - (u - p.u) * Math.sin(p.t), e = mx(ab(a) - p.a, ab(b) - p.b, ab(a) + ab(b) - (p.a + p.b) * 0.88); if (e < 0) return p.m === m ? (e > -0.02 ? -1.5 : 0.8) : e > -0.022 ? of(m, mod((a + b) * 11, 1) < 0.45 ? 1.4 : -1.4) : of(p.m, 0.1 + 0.5 * crease(u, z)); }
    const f = mod(u + 0.13 + 0.03 * Math.sin(z * 3 + s), LEN), c = crease(u, z);
    if (f < 0.018) return -1.3;
    if (f < 0.045) return 0.6;
    return (c > 0.45 ? 0.75 : c < -0.45 ? -0.75 : 0) + (z < 0.24 + 0.09 * noise(u * 4, 1, 737) ? -0.85 : 0) + (h2(Math.floor((u + 0.13) / LEN), s, 738) - 0.5) * 0.7 + (z > 1.5 ? 0.5 : 0);
  } });
  // (its far end shut; its mouth's two flaps tied back, the dark within)
  put((u, w, z) => mx(ab(u + long - 0.05) - 0.03, slope(w, z, -long), 0.04 - z), m, { v: () => -0.6 });
  put((u, w, z) => { const back = 0.12 + mx(0, 1.35 - z) * 0.26 + 0.05 * mx(0, 1 - ab(z - 0.72) / 0.18); return mx(ab(u - long + 0.03 - 0.03 * Math.sin(ab(w) * 22)) - 0.022, slope(w, z, long), 0.05 - z, back - ab(w)); }, m, { v: (_u, w, z) => (ab(z - 0.72) < 0.022 && ab(w) < 0.42 ? of(WOOD, 1) : Math.sin(ab(w) * 22) > 0.2 ? 0.8 : -0.2) });
  put((u, w, z) => mn(mx(oct(u - long - 0.04, w, 0.035), z - 1.9), mx(oct(u + long + 0.04, w, 0.035), z - 1.86), mx(oct(u - long - 0.04, w, 0.05), ab(z - 1.6) - 0.035)), WOOD, { v: (_u, _w, z) => (ab(z - 1.6) < 0.036 ? of(CANVAS, mod(z * 40, 1) < 0.45 ? -1 : 0.9) : z > 1.88 ? 1.4 : noise(z * 3, 2, 739) > 0.62 ? -0.8 : 0.2) });
  // (its cords and pegs, before and along the side)
  put((u, w, z) => mn(...[1, -1].map((k) => capsule(u, w, z, [long + 0.04, 0, 1.6], [long + 0.3, k * 0.86, 0.06], 0.012, 0.012))), CANVAS, { clear: true, v: () => 0.6 });
  put((u, w, z) => { let q = 9; for (const [a, b] of [[long + 0.31, 0.88], [long + 0.31, -0.88], [long * 0.55, 1.03], [-long * 0.1, 1.04], [-long * 0.72, 1.02]]) q = mn(q, capsule(u, w, z, [a, b, 0], [a + 0.02, b + (b > 0 ? 0.05 : -0.05), 0.15], 0.026, 0.02)); return q; }, WOOD, { v: () => 1.1 });
  put((u, w, z) => { let q = 9; for (let i = 0; i < 4; i++) { const a = (h2(i, s, 740) - 0.5) * long * 1.7, r = 0.07 + 0.05 * h2(i, s, 741); q = mn(q, mx(ab(u - a) + ab(w - 0.99) * 0.5 - r * 1.3, ab(w - 0.99) - r, z - r * 1.1 + (u - a) * 0.3)); } return q * 0.8; }, STONE, { v: () => 0.2 });
  put((u, w, z) => mx(ab(u - long * 0.1) - long * 0.8, ab(w) - 0.36, z - 0.14), PURPLE, { v: (u) => (mod(u * 3, 1) < 0.2 ? of(CANVAS, 0) : 0.3) });
  if (lit) A.lamp(X + (alongY ? 0 : long * 0.35), Y + (alongY ? long * 0.35 : 0), 0.7, 2.4, 0.9, { fall: 1.6, dark: true });
}
/** A HANDCART: two wheels in iron tyres, a bed of boards between stakes, a tailboard on two hooks, its shafts worn pale where hands hold them; loaded or not. `turn`: how far its wheels have gone round. */
export const handcart = (X: number, Y: number, way: number, load: number, turn = 0): void => asOne(() => carted(X, Y, way, load, turn));
function carted(X: number, Y: number, way: number, load: number, turn: number): void {
  const c = Math.cos(way), s = Math.sin(way), T = (f: F3): F3 => (a, b, z) => f(a * c + b * s, b * c - a * s, z), id = Math.round(X * 5 + Y * 3), put = (f: F3, m: number, v?: F3): void => at(X, Y)(T(f), m, 1.9, 1.7, { v: v && T(v) });
  const wheel = (u: number, w: number, z: number): [number, number, number] => { const q = Math.hypot(u, z - 0.42), an = Math.atan2(z - 0.42, u) + turn / 4; return [q, an, ab(w)]; };
  const wf = (u: number, w0: number, z: number): number => { const [q, an, w] = wheel(u, w0, z); return mx(mn(ab(q - 0.36) - 0.05, mx(ab(Math.sin(an * 4)) * q * 0.27 - 0.018 - q * 0.02, q - 0.36), mx(q - 0.095, ab(w - 0.57) - 0.09)), ab(w - 0.57) - (q < 0.1 ? 0.09 : 0.036)); };
  const bed = (u: number, w: number, z: number): number => mn(mx(ab(u) - 0.82, ab(w) - 0.45, ab(z - 0.585) - 0.03), mx(ab(ab(w) - 0.455) - 0.022, ab(u) - 0.82, ab(ab(z - 0.765) - 0.09) - 0.078), mx(ab(ab(u) - 0.8) - 0.022, ab(w) - 0.455, ab(ab(z - 0.765) - 0.09) - 0.078), mx(ab(ab(w) - 0.485) - 0.02, mn(ab(u + 0.55), ab(u), ab(u - 0.55)) - 0.03, ab(z - 0.78) - 0.24), mx(Math.hypot(u, z - 0.42) - 0.035, ab(w) - 0.62), mx(ab(ab(w) - 0.36) - 0.035, ab(u) - 0.8, ab(z - 0.52) - 0.04));
  const shaft = (u: number, w: number, z: number): number => mn(capsule(u, ab(w), z, [0.72, 0.37, 0.56], [1.3, 0.35, 0.42], 0.038, 0.034), capsule(u, ab(w), z, [1.3, 0.35, 0.42], [1.78, 0.29, 0.1], 0.034, 0.028));
  put((u, w, z) => mn(wf(u, w, z), bed(u, w, z), shaft(u, w, z)) * 0.92, WOOD, (u, w, z) => {
    const f = wf(u, w, z), b = bed(u, w, z);
    if (shaft(u, w, z) < mn(f, b)) return u > 1.55 ? 1.8 : u > 1.28 && u < 1.34 ? of(IRON, 0.8) : grain(u, w, id) + 0.3;
    if (f < b) { const [q, an] = wheel(u, w, z); return q > 0.385 ? of(IRON, 0.5 + (mod(an * 2.5, 1) < 0.09 ? 1.6 : 0)) : q < 0.1 ? (q < 0.045 ? of(IRON, 1.6) : -0.2) : q > 0.31 ? (mod((an / PI2) * 4, 1) < 0.03 ? -1.8 : 0.5) : -0.1; }
    if (ab(ab(w) - 0.485) < 0.022 && mn(ab(u + 0.55), ab(u), ab(u - 0.55)) < 0.032) return z > 0.96 ? 1.3 : 0.7;
    if (z > 0.6 && ab(w) < 0.43 && ab(u) < 0.77) return z < 0.63 ? (mod(w * 6, 1) < 0.1 ? -2 : -0.7) : -0.9;
    const row = z > 0.765 ? 1 : 0, long = ab(w) > 0.43, nail = long ? mn(ab(ab(u) - 0.76), ab(u - 0.03)) < 0.014 && ab(ab(z - 0.765) - 0.09) < 0.016 : false;
    return nail ? of(IRON, 2) : grain(long ? u : w, z, row + (long ? (w > 0 ? 3 : 5) : 7) + id) + (ab(ab(z - 0.765) - 0.165) < 0.014 ? 0.7 : 0) + (z > 0.6 && ab(z - 0.765) < 0.016 ? -2 : 0);
  });
  for (let i = 0; i < load; i++) {
    const u0 = -0.47 + (i % 3) * 0.46, z0 = 0.62 + Math.floor(i / 3) * 0.36, w0 = i % 2 ? 0.06 : -0.05, px = X + u0 * c - w0 * s, py = Y + u0 * s + w0 * c;
    if (i % 2) boxed(px, py, z0, 0.18, X + Y - px - py + 0.03 + i * 0.01, false); else sacking(px, py, z0, 0.86, X + Y - px - py + 0.03 + i * 0.01, false);
  }
}
