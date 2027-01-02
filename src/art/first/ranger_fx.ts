// WHAT FLIES FROM THE RANGER DRAWN LARGE, AND WHAT IT DOES: his arrow as a lance with the air torn open round it, the rings of wind the loose throws off, the
// punch of it going through somebody, the arrow standing in what stopped it. WIND, not power (the owner: “Can we make the blue effects just like wind instead
// of energy?”): pale, torn, with an edge and a direction; never a smooth band, never a tube, never a star. Painted by his own painter (art/first/ranger_paint.ts),
// as solid things: a ring is a ribbon of air standing round the arrow's line, seen as the eye sees it from every side. Baked by tools/first/ranger_fx_bake.ts.
// Lengths are his: x the way it goes, y to its left, z up; the middle of a picture is where the arrow's middle is (or the bow's grip, or the wound).
import { Form, add, at3, camera, clamp, cross, mul, norm, paint, sub, tones } from './ranger_paint';
import type { Painted, Stuff, V3 } from './ranger_paint';
import { FRIEND_RIM } from '../hero3_knight';

const TAU = Math.PI * 2;
const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** AIR: four tones, the last nearly white. `u` along a ribbon (0 its tail, 1 its head), `v` across it (0 the edge that leads). */
const AIR = tones('#6fb3bf', '#a6d8d8', '#d3f0ea', '#f3fffb', '#ffffff');
const air = (from: number, to: number): Stuff => ({ tones: AIR, shade: (d) => from + (to - from) * d.u + (d.v < 0.4 ? 0.8 : -0.3), glows: true, bold: 1.5, whole: 2 });
const HOT = air(1.6, 4), COOL = air(0.4, 2.8), FAINT = air(-0.3, 1.5);
const WOOD: Stuff = { tones: tones('#5a3040', '#96604a', '#d29a64', '#f6dcaa'), shade: (d) => 0.9 + 2.4 * d.nl, rim: 0.6, bold: 2 };
const STEEL: Stuff = { tones: tones('#2c3a70', '#6c8cb0', '#c6dbe6', '#ffffff'), shade: (d) => 0.7 + 2.9 * d.nl, rim: 0.8, bold: 2 };
const VANE: Stuff = { tones: tones('#0f6f8e', '#22d0e0', '#8af4f0', '#e2fffb'), shade: (d) => 1 + 1.9 * d.nl, rim: 0.7, bold: 1.7, takes: 0 };

/** HIS ARROW, its middle at `c`, the way `way`: a broad leaf of a head, a pale shaft, three cyan vanes. From nock to point 38. */
export function arrowOn(f: Form, c: V3, way: V3, o: { long?: number; name?: string; sunk?: number; thick?: number } = {}): void {
  const w = norm(way), a = norm(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), b = cross(w, a), H = (o.long ?? 38) / 2, n = o.name ?? '', p = (x: number, y = 0, z = 0): V3 => at3(c, w, x, a, y, b, z), end = H - (o.sunk ?? 0), t0 = o.thick ?? 1;
  f.begin(`shaft${n}`, WOOD); f.tube([p(-H), p(Math.min(end, H - 8))], [0.85 * t0, 0.85 * t0], a, 5);
  if (!o.sunk) { f.begin(`head${n}`, STEEL); for (const [y, z] of [[1, 0], [0, 1]] as const) f.flat([[0, 0], [6.5, 2.9], [10.5, 1.5], [10.5, -1.5], [6.5, -2.9]].map(([q, h]) => p(H - q * t0, h * y * t0, h * z * t0))); }
  f.begin(`vanes${n}`, VANE);
  for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU + 0.5, y = Math.cos(t), z = Math.sin(t); f.flat([p(-H + 0.5, 0, 0), p(-H - 2.6, y * 3.6, z * 3.6), p(-H + 5.4, y * 3.1, z * 3.1), p(-H + 9.5, 0, 0)]); }
}
/** A RIBBON OF AIR: along `at` (u 0 to 1), as wide as `wide` says there, its edge that leads clean, the one behind torn; `out`: the way across it. */
function ribbon(f: Form, name: string, s: Stuff, at: (u: number) => V3, out: (u: number) => V3, wide: (u: number) => number, seed: number, n = 26): void {
  f.begin(name, s);
  const rows = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, t = 0.55 + 0.75 * hash(seed + i * 1.7), w = wide(u), c = at(u), o = out(u); return [c, add(c, mul(o, w * 0.5)), add(c, mul(o, w * t))]; });
  f.loft(rows, { open: true, u: [0, 1], hard: true });
}
/** thin at both its ends, broadest nearer its head */
const swell = (u: number, head = 0.62): number => { const k = u < head ? u / head : (1 - u) / (1 - head); return Math.sin((clamp(k) * Math.PI) / 2); };
/** Part of a RING round the arrow's line, `x` along it, `r` wide, from `a0` over `long` degrees; it trails back as it goes round, like a turn of a screw. */
function hoop(f: Form, name: string, s: Stuff, x: number, r: number, a0: number, long: number, wide: number, seed: number, screw = 0): void {
  const an = (u: number): number => ((a0 + long * u) * Math.PI) / 180;
  ribbon(f, name, s, (u) => [x + screw * u, Math.cos(an(u)) * r, Math.sin(an(u)) * r], (u) => { const c = Math.cos(an(u)), z = Math.sin(an(u)); return norm([-0.8, c * 0.6, z * 0.6]); }, (u) => wide * swell(u), seed);
}
/** A TORN STREAK along the arrow's line: from `x0` back to `x1`, off the line by `y`, `z`. */
function streak(f: Form, name: string, s: Stuff, x0: number, x1: number, y: number, z: number, wide: number, seed: number, bend = 0): void {
  ribbon(f, name, s, (u) => [x1 + (x0 - x1) * u, y + bend * Math.sin(u * 5), z + bend * Math.cos(u * 5)], () => (Math.abs(y) > Math.abs(z) ? [0, Math.sign(y) || 1, 0.2] : [0, 0.2, Math.sign(z) || 1]), (u) => wide * Math.min(1, u * 1.6) * (u > 0.93 ? (1 - u) / 0.07 : 1), seed, 20);
}

/** THE TRAIL of a friend: broad and cyan, its middle nearly white (the owner, 30 December 2026: trails big and bright along the whole way, gone in a blink). */
const CYAN = tones('#1287ad', '#1fc2dc', '#74f0f0', '#dcfffb', '#ffffff');
const glow = (from: number, to: number): Stuff => ({ tones: CYAN, shade: (d) => from + (to - from) * (1 - d.v) + 0.4 * d.u, glows: true, bold: 1.5, whole: 2 });
/** A band along the arrow's line from `x0` back to `x1`, as wide as `wide` at its broadest: four blades crossed, so that it is as broad from every side; its edges torn a little. */
function band(f: Form, name: string, s: Stuff, x0: number, x1: number, wide: number, seed: number, ends = true): void {
  for (let m = 0; m < 4; m++) { const o: V3 = m === 0 ? [0, 0, 1] : m === 1 ? [0, 0, -1] : m === 2 ? [0, 1, 0] : [0, -1, 0]; ribbon(f, `${name}${m}`, s, (u) => [x1 + (x0 - x1) * u, 0, 0], () => o, (u) => (wide / 2) * (ends ? Math.min(1, u * 5, (1 - u) * 9) : 1), seed + m * 29, 20); }
}

export type FxName = 'arrow' | 'great' | 'heavy' | 'air' | 'greatair' | 'heavyair' | 'gust' | 'greatgust' | 'punch' | 'greatpunch' | 'stuck' | 'rise' | 'drop' | 'stand' | 'pock' | 'light';
/** Each: how many pictures, how many ways round, its canvas (the middle is the middle). */
export const RF_FX: Readonly<Record<FxName, { n: number; ways: number; w: number; h: number }>> = {
  arrow: { n: 4, ways: 32, w: 220, h: 170 }, great: { n: 4, ways: 32, w: 340, h: 260 }, heavy: { n: 4, ways: 32, w: 460, h: 350 }, gust: { n: 6, ways: 16, w: 190, h: 170 }, greatgust: { n: 8, ways: 16, w: 280, h: 250 },
  // (what stays along its way for a moment: a piece of 44 of it, five pictures; two of them that differ)
  air: { n: 10, ways: 32, w: 130, h: 110 }, greatair: { n: 10, ways: 32, w: 170, h: 150 }, heavyair: { n: 10, ways: 32, w: 190, h: 170 },
  punch: { n: 5, ways: 16, w: 260, h: 210 }, greatpunch: { n: 6, ways: 16, w: 380, h: 300 }, stuck: { n: 4, ways: 16, w: 90, h: 90 },
  // (VOLLEY: one going up, one coming down (three that differ); how each stands in the floor (six), what it throws up; LONGSHOT: the light on its point, three strengths of six)
  rise: { n: 3, ways: 1, w: 60, h: 220 }, drop: { n: 3, ways: 1, w: 70, h: 240 }, stand: { n: 12, ways: 1, w: 80, h: 80 }, pock: { n: 6, ways: 1, w: 90, h: 70 }, light: { n: 18, ways: 1, w: 170, h: 170 },
};
/** One of them as it stands at picture `i`, going the way +x. */
export function fxForm(name: FxName, i: number): Form {
  const f = new Form(), heavy = name.startsWith('heavy'), big = heavy || name.startsWith('great'), k = i / Math.max(1, RF_FX[name].n - 1);
  if (name === 'arrow' || name === 'great' || name === 'heavy') {
    // THE LANCE: the air torn open round its head, wound once round its shaft, and a wake that frays away behind
    const S = heavy ? 2.2 : big ? 1.55 : 1, t = i * 90, W = i === 0 ? 0.12 : i === 1 ? 0.5 : 1;
    arrowOn(f, [0, 0, 0], [1, 0, 0], { long: heavy ? 68 : big ? 54 : 42, thick: heavy ? 2.3 : big ? 1.75 : 1.2 });
    const T = -19 * (heavy ? 1.5 : big ? 1.2 : 1);
    // (the trail begins at its vanes, as broad as it will be)
    band(f, 'band', glow(0.9, 3.2), T + 4, T - 40 * S * W, heavy ? 15 : big ? 10 : 6.5, 200 + i * 7);
    streak(f, 'core', HOT, T - 1, T - 34 * S * W, 0, 0.1, 1.5 * S, 3 + i * 11);
    streak(f, 'under', COOL, T - 2 - hash(i) * 5, T - (46 + 9 * hash(i + 5)) * S * W, 0, -2.6 * S, 1.9 * S, 9 + i * 7, 0.8);
    streak(f, 'over', COOL, T - 3 - hash(i + 2) * 6, T - (38 + 14 * hash(i + 9)) * S * W, 0, 2.7 * S, 1.7 * S, 17 + i * 5, 0.8);
    if (W === 1) streak(f, 'far', FAINT, T - 18 * S, T - (62 + 12 * hash(i + 3)) * S, 2.2, 0.6, 1.5 * S, 31 + i * 3, 1.2);
    hoop(f, 'turn', HOT, 6, 7.6 * S, t, 235, 5 * S, 40 + i, -13 * S);
    hoop(f, 'turn2', HOT, -10 * S, 10 * S, t + 170, 210, 4.6 * S, 50 + i, -14 * S);
    if (big && W === 1) hoop(f, 'turn3', COOL, -27 * S, 12.5 * S, t + 320, 230, 4.2 * S, 60 + i, -16 * S);
    return f;
  }
  if (name === 'air' || name === 'greatair' || name === 'heavyair') {
    // THE WAY IT WENT: for two pictures the whole band of it, bright; then it thins, comes apart and is gone
    const v = Math.floor(i / 5), a = i % 5, W = (heavy ? 15 : big ? 10 : 6.5) * [1, 0.92, 0.6, 0.34, 0.2][a], t = a < 1 ? glow(1.1, 3.9) : a < 2 ? glow(0.8, 3.2) : a < 3 ? glow(0.4, 2.3) : glow(0, 1.2);
    if (a < 3) band(f, 'band', t, 25, -25, W, 300 + v * 41 + a * 5, false);
    else for (const [m, [x0, x1]] of (a < 4 ? [[-24, -7 + 6 * hash(v)], [-3 + 6 * hash(v), 11], [14, 25]] : [[-20, -12], [1 + 5 * hash(v), 9], [17, 22]]).entries()) band(f, `bit${m}`, t, x1, x0, W, 340 + v * 41 + m * 7);
    if (big && v === 1 && a < 4) hoop(f, 'turn', a < 2 ? HOT : COOL, 4, (heavy ? 11 : 8) + 3.4 * a, 60 + 40 * a, 240 - 44 * a, (heavy ? 7 : 5) * (1 - a * 0.2), 380 + a, -6);
    return f;
  }
  if (name === 'gust' || name === 'greatgust') {
    // THE LOOSE: rings of air thrown off across the arrow's way, one after another, each larger and more torn, and gone
    const S = big ? 1.7 : 1, rings = big ? 3 : 2;
    for (let j = 0; j < rings; j++) {
      const q = clamp((i - j * 1.1) / (RF_FX[name].n - 1 - j * 1.1)); if (i < j * 1.1 || q >= 1) continue;
      const r = (7 + 17 * Math.sqrt(q) - j * 2.5) * S, x = (4 + j * 17 + 7 * q) * S, wide = 6.4 * S * (1 - q * 0.86), s = q < 0.3 ? HOT : q < 0.66 ? COOL : FAINT, parts = q < 0.3 ? 2 : 3, long = (q < 0.3 ? 172 : 104 - 58 * q);
      for (let m = 0; m < parts; m++) hoop(f, `ring${j}${m}`, s, x, r, 40 + j * 75 + (m * 360) / parts + 24 * q, long, wide * (0.75 + 0.4 * hash(m + j * 5)), 70 + j * 13 + m * 5 + i, -4 * S);
    }
    if (i < 4) for (let m = 0; m < (big ? 6 : 4); m++) { const a = (m / (big ? 6 : 4)) * TAU + 0.7 * hash(m), r = (3 + 4.5 * hash(m + 7)) * S, x0 = (12 + 13 * i + 10 * hash(m + 3)) * S; streak(f, `line${m}`, i < 2 ? HOT : COOL, x0 + (13 + 9 * hash(m + 9)) * S, x0 - 3, Math.cos(a) * r, Math.sin(a) * r, (2 - 0.35 * i) * S, 90 + m); }
    return f;
  }
  if (name === 'punch' || name === 'greatpunch') {
    // IT GOES THROUGH: the air torn open on the far side of the wound, long splinters of it one longer than the other, and a ring on the near side
    const S = big ? 1.6 : 1, n = big ? 9 : 7;
    for (let m = 0; m < n; m++) {
      const a = (m / n) * TAU + 0.5 * hash(m + 21), open = 0.03 + 0.2 * hash(m + 33) + (m % 4 === 0 ? 0.22 : 0), far = (34 + 46 * hash(m + 5)) * S * (0.45 + 0.55 * Math.sqrt(k)), near = far * clamp(k * 1.25 - 0.12) * 0.92, wide = (4.6 * (1 - k) + 1) * S * (0.6 + 0.6 * hash(m + 8));
      if (far - near < 2) continue;
      const d = norm([1, Math.cos(a) * open, Math.sin(a) * open]), o = norm(cross(d, [Math.sin(a), 0.3, Math.cos(a)]));
      ribbon(f, `splinter${m}`, i === 0 ? HOT : m % 3 === 0 ? COOL : i > n / 2 ? FAINT : HOT, (u) => mul(d, near + (far - near) * u), () => o, (u) => wide * (1 - u) ** 0.8 * Math.min(1, u * 5), 120 + m * 9 + i, 12);
    }
    if (i < 4) for (let m = 0; m < 3; m++) hoop(f, `ring${m}`, i < 1 ? HOT : i < 3 ? COOL : FAINT, -2 * S, (5 + 11 * Math.sqrt(k)) * S, m * 120 + 30 + 20 * k, 96 - 50 * k, (5 - 4 * k) * S, 170 + m + i, -3 * S);
    return f;
  }
  if (name === 'rise' || name === 'drop') {
    // ONE OF THE STORM: straight up, or down out of the sky, its band behind it
    const up = name === 'rise' ? 1 : -1, lean = [0.06, -0.05, 0.02][i], way = norm([lean, lean * 0.5, up]);
    f.begin('none', HOT);
    const o: V3[] = [norm([1, 1, 0]), norm([-1, -1, 0]), norm([1, -1, 0]), norm([-1, 1, 0])];
    for (let m = 0; m < 4; m++) ribbon(f, `band${m}`, glow(0.7, 3.4), (u) => mul(way, -16 - 74 * (1 - u)), () => o[m], (u) => 3.5 * Math.min(1, u * 1.5), 500 + i * 31 + m * 7, 18);
    arrowOn(f, [0, 0, 0], way, { long: 36, thick: 1.15 });
    return f;
  }
  if (name === 'stand') {
    // THE FLOOR BRISTLES: how one stands that came down: six leans, each trembling once
    const v = i % 6, a = v * 1.05 + 0.4, tilt = 0.12 + 0.2 * hash(v + 3), sw = i < 6 ? 0 : 0.14;
    const way = norm([Math.cos(a) * (tilt + sw), Math.sin(a) * (tilt + sw), -1]);
    arrowOn(f, mul(way, -12), way, { long: 32, sunk: 6, thick: 1.15 });
    return f;
  }
  if (name === 'pock') {
    // WHERE IT GOES IN: a small ring of air along the floor and splinters of it upward
    const r = 4 + 12 * Math.sqrt(k), s = i < 2 ? glow(1, 3.4) : i < 4 ? COOL : FAINT;
    for (let m = 0; m < 3; m++) { const a0 = m * 2.1 + 0.3 * i; ribbon(f, `ring${m}`, s, (u) => [Math.cos(a0 + u * 1.7) * r, Math.sin(a0 + u * 1.7) * r, 0.5], (u) => [Math.cos(a0 + u * 1.7) * 0.5, Math.sin(a0 + u * 1.7) * 0.5, 0.7], (u) => 4.4 * (1 - k * 0.85) * swell(u, 0.5), 600 + i * 9 + m, 12); }
    if (i < 4) for (let m = 0; m < 4; m++) { const a = m * 1.6 + 0.5, d = norm([Math.cos(a) * 0.6, Math.sin(a) * 0.6, 1]), far = (7 + 8 * hash(m + 50)) * (0.5 + 0.5 * Math.sqrt(k)); ribbon(f, `up${m}`, s, (u) => mul(d, far * (k + (1 - k) * u)), () => norm([Math.sin(a), -Math.cos(a), 0]), (u) => 2.4 * (1 - u), 640 + m + i, 8); }
    return f;
  }
  if (name === 'light') {
    // IT GATHERS ON THE POINT: a white heart, and splinters of light drawn into it from all round, more and faster with each step of the draw
    const v = Math.floor(i / 6), a = (i % 6) / 6, R = [3.6, 6.2, 9.4][v], many = [7, 12, 18][v], far = [20, 32, 46][v];
    f.begin('heart', { tones: CYAN, shade: (d) => 1.1 + 3.4 * d.nl, glows: true, bold: 1.5, whole: 2 }); f.ball([0, 0, 0], [R * (0.9 + 0.12 * Math.sin(a * TAU)), 0, 0], [0, R * (0.9 + 0.12 * Math.sin(a * TAU)), 0], [0, 0, R * (0.9 + 0.12 * Math.sin(a * TAU))], 6, 10);
    for (let m = 0; m < many; m++) {
      const t = (a + hash(m + v * 13)) % 1, z = 2 * hash(m * 3 + 1) - 1, q = TAU * hash(m * 7 + 2), h = Math.sqrt(1 - z * z), d: V3 = [Math.cos(q) * h, Math.sin(q) * h, z], out = far * (1 - t) + R, long = (11 + 12 * hash(m + 9)) * (0.4 + 0.6 * t);
      ribbon(f, `in${m}`, t > 0.6 ? glow(1.6, 3.6) : glow(0.4, 2), (u) => mul(d, out + long * (1 - u)), () => norm(cross(d, [0.3, 0.2, 1])), (u) => (2.2 + 1.3 * v) * swell(u, 0.7), 700 + m * 3, 8);
    }
    return f;
  }
  // STUCK: its head in what stopped it, trembling
  const sw = [0, 0.16, -0.1, 0.04][i];
  arrowOn(f, mul(norm([1, sw, -0.62 + sw * 0.6]), -13), [1, sw, -0.62 + sw * 0.6], { long: 34, sunk: 6 });
  return f;
}
/** Painted, going `spin` degrees to the left of the way he faces on his side `front` (as art/first/ranger_bones.ts RF_SPIN turns him). */
export function paintFx(name: FxName, i: number, spin: number): Painted {
  const c = RF_FX[name];
  return paint(fxForm(name, i), camera(spin, c.w >> 1, c.h >> 1, c.w, c.h), { rim: name === 'stuck' || name === 'stand' ? FRIEND_RIM : null });
}
void sub;
