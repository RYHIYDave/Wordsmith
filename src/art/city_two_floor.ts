// THE CITY'S SECOND HALF ANEW, WHAT THEIR BLOWS LEAVE: the watchman's burning oil (its smash, the fire, its dying down), paving that gives under a
// mallet or a marble head (slabs tip toward the blow, dust runs out low), the furrow of slabs a halberd splits open along the way it fell, the wreck's
// dust, and the whip's crack (a rag of torn air, a line cut into the ground). Baked by tools/godot_bake_city_two.ts; shown by city_two.gd.
// The fire is laid as art/small-trolls lays its own (src/art/troll_cult.ts there): low in the middle, higher at the edge, in two halves, so that a
// hero in it is seen; in lamp oil's colours, and burning along the joints of the paving, the stones between bare but for embers.
import { TAU, clamp01, hash, lerp, mod, smooth } from './desert_kit';
import type { Canvas } from './desert_kit';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';
import { light, rgb } from './cult_light';
import type { RGB } from './cult_light';
import { begin, blaze } from './cult_anew';
import { CT, SHEET } from './city_two';
import type { CTone } from './city_two';
import { vnoise } from './city_folk';
import type { Strip } from './city_two_loose';
import type { Px } from '../engine/px';

const dotOn = (px: Px, x: number, y: number, c: RGB): void => { const X = Math.round(x), Y = Math.round(y); if (X >= 0 && Y >= 0 && X < px.w && Y < px.h) px.d.set([c[0], c[1], c[2], 255], (Y * px.w + X) * 4); };
/** A place of the picture as the floor's own tiles (the game's axes). */
const tile = (x: number, y: number): readonly [number, number] => [(x / 32 + y / 16) / 2, (y / 16 - x / 32) / 2];

// ================================================================================================ THE OIL
/** (the rules' own pool, godot/scripts/act2/watch.gd POOL and pool_edge: 1.9 tiles, its edge ragged) */
const POOL = 1.9;
const edgeOf = (a: number): number => POOL * (1 + 0.09 * Math.sin(a * 5 + 0.7) + 0.06 * Math.sin(a * 11 + 2.1) + 0.03 * Math.sin(a * 17));
export const OIL: Canvas = { w: 224, h: 176, ax: 112, ay: 112 };
export const OIL_ROW = [['burst', 9], ['burn', 8], ['low', 8]] as const;
// (the cult's fire, tone for tone, as lamp oil burns: rust, amber, straw)
const TINT = new Map<number, RGB>([['#6a0f5a', '#4a1a1c'], ['#c0206a', '#86301a'], ['#ff4f8a', '#c4581c'], ['#ff8c5a', '#ec8a2c'], ['#ffc070', '#ffbc50'], ['#fff0a0', '#ffe494'], ['#ffffff', '#fff8dc']].map(([a, b]) => { const c = rgb(a); return [(c[0] << 16) | (c[1] << 8) | c[2], rgb(b)] as const; }));
const WET = ['#1c1420', '#33201e', '#5a3420', '#8e5626'].map(rgb), EMBER = ['#7a2c1c', '#c45a20', '#f0a040'].map(rgb), GLASS = ['#6c6458', '#b8ac90', '#f4ecd0'].map(rgb);
/** Where the oil has run to: a pool about the lantern, and out of it one long tongue down a joint, from which the rest fills. */
const ran = (wx: number, wy: number, k: number): boolean => {
  const a = Math.atan2(wy, wx), r = Math.hypot(wx, wy) / edgeOf(a);
  const pool = smooth(clamp01(k * 1.05)), along = smooth(clamp01(k * 2.4));
  return r < Math.max(0.16, pool) || (wx > 0 && r < along && Math.abs(wy) < 0.13 + 0.55 * pool);
};
export function paintOil(what: 'burst' | 'burn' | 'low', i: number, front: boolean): Px {
  const { fig: g, stuff } = begin(45), L = light(g.sc, stuff, OIL.ax, OIL.ay, OIL.w, OIL.h, null, { rim: false }), px = L.px, k = what === 'burst' ? (i + 0.7) / 9 : 1, dying = what === 'low';
  const joint = (wx: number, wy: number): number => { const row = Math.floor(wy * 2), u = mod(wx * 2 + (row % 2) * 0.5, 1), v = mod(wy * 2, 1); return Math.min(Math.min(u, 1 - u), Math.min(v, 1 - v)) / 2; };
  if (!front) for (let y = -52; y <= 52; y++) for (let x = -104; x <= 104; x++) {
    const [wx, wy] = tile(x, y);
    if (!ran(wx, wy, k)) continue;
    const a = Math.atan2(wy, wx), r = Math.hypot(wx, wy) / edgeOf(a), j = joint(wx, wy), n = vnoise(x / 9 + 30, y / 5 + 30, 61), h = hash(Math.floor(x / 2), y, 63);
    if (r > 0.97 && h > 0.6) continue;
    // (in some of the joints it stands, dark and wet, and burns; over the stones there is a film of it here and there)
    const patch = vnoise(x / 17 + 11, y / 9 + 11, 83);
    if (j < 0.035 && patch > 0.44 + 0.1 * (1 - r)) { const glow = vnoise(x / 6 + i * 0.9, y / 4, 65) + (patch - 0.55) * 0.5; dotOn(px, OIL.ax + x, OIL.ay + y, glow > (dying ? 0.78 : 0.62) ? EMBER[glow > 0.76 ? 2 : 1] : WET[1 + (h > 0.6 ? 1 : 0)]); }
    else if (n > 0.52 + 0.1 * (1 - r) && ((x + y) % 2 === 0 || n > 0.7)) dotOn(px, OIL.ax + x, OIL.ay + y, WET[n > 0.66 ? 0 : h > 0.86 ? 3 : 1]);
    else if (hash(Math.floor(x / 2), Math.floor(y / 2), 67) > (dying ? 0.985 : 0.972)) dotOn(px, OIL.ax + x, OIL.ay + y, EMBER[Math.floor(3 * hash(i, Math.floor(x / 2) + 7 * Math.floor(y / 2), 69))]);
  }
  const T: { x: number; y: number; s: number; w: readonly [number, number]; n: number }[] = [];
  const at = (wx: number, wy: number, s: number, n: number, w: readonly [number, number] = [0.3 * (hash(n, 4, 71) - 0.5), -1]): void => { T.push({ x: (wx - wy) * 32, y: (wx + wy) * 16, s, w, n }); };
  const z = dying ? 0.45 : 1;
  // (along the edge: unequal, in knots, with gaps)
  for (let n = 0; n < 40; n++) { const a = (n / 40) * TAU + 0.12 * hash(n, 1, 73), r = edgeOf(a) * (0.84 + 0.12 * hash(n, 2, 73)), knot = vnoise(Math.cos(a) * 2.6 + 9, Math.sin(a) * 2.6 + 9, 75); if (knot < 0.33) continue; const wx = Math.cos(a) * r, wy = Math.sin(a) * r; if (ran(wx, wy, k)) at(wx, wy, (0.45 + 1.0 * knot * hash(n, 3, 73) + 0.35 * knot) * z, n); }
  // (within: only small ones, on the joints)
  for (let n = 0; n < 26; n++) { const row = Math.floor(hash(n, 1, 77) * 7) - 3, wy = row / 2, wx = (hash(n, 2, 77) - 0.5) * 3, r = Math.hypot(wx, wy) / edgeOf(Math.atan2(wy, wx)); if (r < 0.8 && ran(wx, wy, k)) at(wx, wy, (0.26 + 0.24 * hash(n, 3, 77)) * z, n + 60); }
  if (what === 'burst') {
    // (the smash: a rag of fire thrown up and on, the tongue's head alight, the glass flying)
    if (i < 5) for (let n = 0; n < 6; n++) at(0.12 * (n - 2), 0.1 * (n % 2) - 0.05, [2.2, 2.9, 2.3, 1.5, 0.9][i] * (1 - 0.13 * Math.abs(n - 2.5)), n + 100, [(n - 1.6) * 0.42, -1 + 0.09 * n]);
    const h = edgeOf(0) * smooth(clamp01(k * 2.4)); for (let n = 0; n < 4; n++) at(h * (0.94 - n * 0.17), 0.05 * (n % 2 ? 1 : -1), (1.5 - n * 0.22) * (1 - 0.5 * k), n + 120, [0.7, -0.75]);
  }
  T.sort((a, b) => a.y - b.y);
  for (const t of T) if (t.y > 4 === front) blaze(L, OIL.ax + t.x, OIL.ay + t.y, 1, t.s, t.w, mod((what === 'burst' ? i / 6 : i / 8) + hash(t.n, 5, 79), 1), t.n);
  for (let o = 0; o < px.d.length; o += 4) if (px.d[o + 3]) { const c = TINT.get((px.d[o] << 16) | (px.d[o + 1] << 8) | px.d[o + 2]); if (c) px.d.set(c, o); }
  // (glass: flung, then lying about the place it broke)
  for (let n = 0; n < 16; n++) {
    const a = hash(n, 1, 81) * TAU, d = 0.25 + 0.95 * hash(n, 2, 81), q = what === 'burst' ? clamp01((i + 1) / 7) : 1, wx = Math.cos(a) * d * q, wy = Math.sin(a) * d * q, up = 26 * hash(n, 3, 81) * 4 * q * (1 - q), Y = (wx + wy) * 16;
    if (Y > 4 !== front) continue;
    const X = OIL.ax + (wx - wy) * 32; dotOn(px, X, OIL.ay + Y - up, GLASS[2]); dotOn(px, X + 1, OIL.ay + Y - up, GLASS[1]); if (n % 2) dotOn(px, X, OIL.ay + Y - up + 1, GLASS[0]); if (n % 3 === 0) dotOn(px, X + 1, OIL.ay + Y - up - 1, GLASS[1]);
  }
  return px;
}

// ================================================================================================ DUST, AND PAVING THAT GIVES
export const STONE_DUST = ['#3c3850', '#5c586e', '#827d8e', '#aaa5ae'].map(rgb), EARTH = ['#43353a', '#6a5644', '#927a5a', '#bca67e'].map(rgb);
/** A low roll of dust going out over the floor to `R` tiles: `k` 0 to 1 its life. Torn, thickest at its front, gone inside; never higher than a shin. */
function dust(px: Px, C: Canvas, R: number, k: number, seed: number, cols: readonly RGB[], to = 1): void {
  const go = R * (0.3 + 0.7 * (1 - (1 - k) ** 2.2)), thick = R * (0.46 - 0.2 * k);
  for (let y = -R * 23 - 8; y <= R * 23 + 4; y++) for (let x = -R * 46 - 4; x <= R * 46 + 4; x++) {
    const [wx, wy] = tile(x, y), r = Math.hypot(wx, wy), a = Math.atan2(wy, wx), d = (r - (go - thick)) / thick;
    if (d < 0 || d > 1.12) continue;
    const drift = go * 0.72, n = vnoise((x - Math.cos(a) * drift * 34) / 8 + 50, (y - Math.sin(a) * drift * 17) / 4.6 + 50, seed) * 0.68 + vnoise(x / 3 + 70, y / 2.2 + 70, seed + 3) * 0.32;
    if (n < 0.4 + 0.52 * k ** 1.3 + (1 - Math.min(1, d * 1.4)) * 0.34 + Math.max(0, d - 0.86) * 1.6) continue;
    if (to < 1 && hash(x, y, seed) > to) continue;
    const up = (n - 0.4) * 11 * (1 - 0.6 * k), t = clamp01((n - 0.4) * 1.5 + (y < 0 ? 0.12 : 0) + 0.2 * (1 - k));
    dotOn(px, C.ax + x, C.ay + y - up, cols[Math.min(3, Math.floor(t * 4))]);
  }
}
const FLOORC: Canvas = { w: 172, h: 108, ax: 86, ay: 58 };
type G = ReturnType<typeof begin>['fig'];
/** THE FLOOR'S OWN SLABS, in their rows, each heaved: at `c` it stands as high as `lift` says there, and leans the way that says (toward the blow). */
function heave(g: G, tones: readonly number[], reach: number, lift: (x: number, y: number) => { z: number; gx: number; gy: number } | null, seed: number): void {
  const LX = 19.6, LY = 13.06, n = Math.ceil(reach / 12) + 1;
  for (let r = -n; r <= n; r++) for (let q = -n; q <= n; q++) {
    const h = (a: number): number => hash(q + 40, r + 40, seed + a), x = (q + (r % 2 ? 0.5 : 0)) * LX, y = r * LY, l = lift(x, y);
    if (!l) continue;
    const gx = l.gx + (h(1) - 0.5) * 0.14, gy = l.gy + (h(2) - 0.5) * 0.14, sx = 0.43 * (0.9 + 0.12 * h(3)), sy = 0.42 * (0.88 + 0.14 * h(4)), tw = (h(5) - 0.5) * 0.24;
    g.boxOn(tones[Math.floor(h(6) * tones.length)], `slab${q},${r}`, [x, y, l.z], [LX * sx, LX * sx * tw, LX * sx * gx], [-LY * sy * tw, LY * sy, LY * sy * gy], [-gx * 1.3, -gy * 1.3, 1.3], 0.4, 0);
  }
}
const paves = (kind: 'slam' | 'dint'): Strip => ({ C: FLOORC, n: 10, draw: (i) => {
  const { fig: g, stuff, of } = begin(45), st = (t: CTone, least: number): number => of({ tones: CT[t], hollow: 0.2, least });
  const A = st('pave', 0.1), B = st('pavel', 0.02), m = st('marble', 0.3), pit = st('black', 0);
  const up = [0.5, 1.25, 1.1, 1][Math.min(3, i)], big = kind === 'slam' ? 1.15 : 1;
  // (the hole, and round it the paving's own slabs, each tipped down toward the blow, the nearest the most)
  const R = 33 * big;
  g.ellOn(pit, 'pit', [0, 0, -0.3], [R * 0.5, 0, 0], [0, R * 0.46, 0], [0, 0, 0.7], 0);
  heave(g, [A, A, B], R, (x, y) => { const r = Math.hypot(x, y) || 1, edge = R * (0.8 + 0.3 * hash(Math.round(x), Math.round(y), 90)); if (r > edge || r < 5) return null; const f = 1 - r / edge, m1 = (0.08 + 0.26 * f) * up; return { z: 0.2 + 1.5 * Math.sin(Math.min(1, r / edge) * Math.PI) * up, gx: (x / r) * m1, gy: (y / r) * m1 }; }, 91);
  for (let q = 0; q < (kind === 'dint' ? 15 : 9); q++) { const a = hash(q, 1, 101) * TAU, far = 14 + 26 * hash(q, 2, 101), f = clamp01((i + 1) / 5), z = 40 * f * (1 - f) * hash(q, 3, 101), s = 0.9 + 1.4 * hash(q, 4, 101); g.boxOn(kind === 'dint' ? m : B, 'chip' + q, [Math.cos(a) * far * f, Math.sin(a) * far * f, z + s * 0.5], mul([Math.cos(q), Math.sin(q), 0.3], s * 1.4), mul([-Math.sin(q), Math.cos(q), 0], s), [0, 0, s * 0.8], 0.2, 0); }
  const L = light(g.sc, stuff, FLOORC.ax, FLOORC.ay, FLOORC.w, FLOORC.h, null, { rim: false });
  if (i < 9) dust(L.px, FLOORC, kind === 'slam' ? 1.5 : 1.6, (i + 0.4) / 9, kind === 'slam' ? 7 : 17, STONE_DUST);
  return L.px;
} });
const ROLL: Strip = { C: FLOORC, n: 9, draw: (i) => { const { fig: g, stuff } = begin(45), L = light(g.sc, stuff, FLOORC.ax, FLOORC.ay, FLOORC.w, FLOORC.h, null, { rim: false }); dust(L.px, FLOORC, 1.5, (i + 0.4) / 9, 27, STONE_DUST); return L.px; } };

// ================================================================================================ WHAT RUNS A WAY: nine ways of sixteen (the others turned over)
/** Way `k` of the nine: the game's own angle 45 + 22.5 k; as a figure's yaw. */
export const WAYS9 = 9;
const yawOf = (k: number): number => 45 - (45 + 22.5 * k);
/** THE SPLIT: from the bite on along the way the blade fell, two tiles, slabs heaved up on either side of a gap, each tipped down into it. Two pictures a way. */
const SPLIT: Strip = { C: { w: 214, h: 124, ax: 107, ay: 64 }, n: WAYS9 * 2, draw: (j) => {
  const { fig: g, stuff, of } = begin(45), st = (t: CTone, least: number): number => of({ tones: CT[t], hollow: 0.2, least });
  const A = st('pave', 0.1), B = st('pavel', 0.02), pit = st('black', 0), a = -(45 + 22.5 * Math.floor(j / 2)) * (Math.PI / 180), dx = Math.cos(a), dy = Math.sin(a), long = j % 2 ? 76 : 34;
  const mid = (u: number): number => 2.4 * Math.sin(u * 0.13 + 0.6) + 1.3 * Math.sin(u * 0.31), at = (u: number, v: number): V3 => [dx * u - dy * v, dy * u + dx * v, 0.3];
  for (let u = -6; u < long; u += 5) { const w = (u0: number): number => Math.max(0.3, 3.4 * (1 - (u0 + 6) / (long + 10))); g.tri(pit, 'gap', at(u, mid(u) - w(u)), at(u, mid(u) + w(u)), at(u + 5.4, mid(u + 5) + w(u + 5)), 0.4, 0); g.tri(pit, 'gap', at(u, mid(u) - w(u)), at(u + 5.4, mid(u + 5) + w(u + 5)), at(u + 5.4, mid(u + 5) - w(u + 5)), 0.4, 0); }
  heave(g, [A, A, B], 84, (x, y) => {
    const u = x * dx + y * dy, v = -x * dy + y * dx - mid(u), f = 1 - (u + 8) / (long + 16), wide = 9 + 13 * f, d = Math.abs(v);
    if (u < -10 || u > long + 4 || d > wide || d < 2.2 + 2.4 * f || hash(Math.round(x), Math.round(y), 110) < 0.06) return null;
    const m = (0.14 + 0.34 * f) * Math.sign(v); return { z: 0.3 + d * Math.abs(m) * 0.6, gx: -dy * m, gy: dx * m };
  }, 111);
  return light(g.sc, stuff, 107, 64, 214, 124, null, { rim: false }).px;
} };
/** THE WHIP'S CRACK: 0 and 1 a rag of torn air at the lash's end; from 1 on a line cut in the ground, dust standing off it, low, and settling. Eight pictures a way. */
export const LASH_FRAMES = 8;
const LASHMARK: Strip = { C: { w: 78, h: 58, ax: 39, ay: 36 }, n: WAYS9 * LASH_FRAMES, draw: (j) => {
  const i = j % LASH_FRAMES, { fig: g, stuff } = begin(yawOf(Math.floor(j / LASH_FRAMES))), L = light(g.sc, stuff, 39, 36, 78, 58, null, { rim: false }), p = (x: number, y: number, z: number): readonly [number, number, number] => L.at(g.W([x, y, z]));
  const long = [5, 13, 17, 18, 18, 18, 18, 18][i];
  for (let q = -long; q <= long * 0.6; q += 0.35) { const e = p(q, 0.9 * Math.sin(q * 0.5), 0), taper = 1 - Math.abs(q + long * 0.2) / (long * 0.95); if (taper < 0.06 || hash(Math.round(q * 2), 1, 121) > taper * 2.4) continue; dotOn(L.px, e[0], e[1], rgb('#2a1e2c')); if (taper > 0.45) dotOn(L.px, e[0], e[1] + 1, rgb('#4a3638')); if (taper > 0.3) dotOn(L.px, e[0], e[1] - 1, EARTH[2]); }
  if (i >= 1) { const k = (i - 1) / 6; for (let q = 0; q < 460; q++) { const x = lerp(-long, long * 0.6, hash(q, 1, 123)), s = hash(q, 2, 123) - 0.5, z = hash(q, 3, 123); const n = vnoise(x / 3.4 + 20, z * 3 + k * 1.5 + 20, 125); if (n < 0.42 + 0.5 * k) continue; const e = p(x, s * (5 + 9 * k), z * z * (9 + 5 * k) * (1 - 0.35 * k)); dotOn(L.px, e[0], e[1], EARTH[Math.min(3, Math.floor((n - 0.3) * 4 + z))]); } }
  if (i < 2) {
    // (the air: a short ragged leaf, bent, white where it broke)
    const r = i ? 0.62 : 1;
    for (let u = -1; u <= 1; u += 0.02) for (let v = -1; v <= 1; v += 0.05) { const half = (1 - u * u) * 2.3 * r, n = vnoise(u * 5 + 30, v * 2 + 30, 127); if (n < 0.34 + 0.24 * Math.abs(v) + 0.2 * (1 - r)) continue; const e = p(u * 13, 1.5 * u, 6 + 3 * u + 1.8 * (1 - u * u) + v * half); dotOn(L.px, e[0], e[1], SHEET[Math.min(3, Math.floor(Math.abs(v) * 2.2 + (1 - n) * 1.2 + (i ? 0.8 : 0)))]); }
  }
  return L.px;
} };
export const FLOOR: Record<string, Strip> = { slam: paves('slam'), dint: paves('dint'), roll: ROLL, split: SPLIT, lash: LASHMARK };
