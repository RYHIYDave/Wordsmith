// THE UNIQUE ARMS: each is told from its plain kind by its OUTLINE and by one colour of its own, after its name and what it does.
import { frame, poly, ramp7, V } from './items_bench';
import type { Frame, P2, Ramp7, Smith, V3 } from './items_bench';
import { wrench, wraps } from './items_anew';
import { boards, talons } from './items_arms';
import { AMBER, BLUE, BONE, BRASS, BRONZE, CORD, D, DARKHIDE, EMBER, GARNET, ICE, INK, IRON, LEATHER, LIGHT, LINEN, OAK, PEAT, RED, STEEL, STRAP } from './items_inks';

type U = (s: Smith) => void;
export const flip = (p: readonly P2[]): P2[] => p.map(([u, v]) => [u, -v] as P2);
const both = (p: readonly P2[]): readonly (readonly P2[])[] => [p, flip(p)];
// --- colours of their own
const VENOM = ramp7('#0a1c1c', '#123420', '#1e5424', '#38822a', '#66b43a', '#a6de62', '#eafcb8');
const TEAL = ramp7('#0a1c38', '#0e3654', '#125a74', '#1a8894', '#38b8b4', '#86e2d2', '#e2fff4');
const RUST = ramp7('#200c1c', '#401a22', '#6c2e24', '#9c4a28', '#c87038', '#e8a060', '#fcd8a8');
const COAL = ramp7('#0a0816', '#141124', '#221d36', '#36304c', '#524a68', '#80789a', '#c8c2d8');
const BLOODY = ramp7('#1c0414', '#3a081c', '#640e24', '#96182a', '#c42c34', '#e85a50', '#ffb09a');
const STONE = ramp7('#1a1832', '#2e2c4a', '#4a4864', '#6c6a82', '#9492a2', '#bebcc2', '#eceae4');
const PALEWOOD = ramp7('#2a1c30', '#4c3440', '#7c5850', '#a88064', '#cca880', '#e8cea4', '#fff2d4');
const LEAF = ramp7('#0e1c30', '#143a34', '#1e5c34', '#34863a', '#60b04a', '#a0d470', '#e4f6b4');
const VIOLET = ramp7('#160a30', '#28124e', '#401e74', '#5c2e9c', '#7e4cc0', '#a87ee0', '#dcc4f8');

// ---------------------------------------------------------------------------------------------------- what they share
/** A turned rod along the frame. */
export const rod = (s: Smith, f: Frame, m: number, rows: readonly (readonly number[])[], bend = 0, n = 6): void => s.stack(m, (a, h, c) => f.P(h, a + bend * Math.sin(h * 0.3), c), rows, n);
const grip = (s: Smith, f: Frame, r: Ramp7, u0: number, u1: number, w: number): void => rod(s, f, s.mat(r), [[u0, w, w], [u1, w, w]]);
/** A broad blade of two planes and a ground edge: its back over the middle, its belly under it. */
function blade(s: Smith, f: Frame, r: Ramp7, top: readonly P2[], low: readonly P2[], z = 0.8, lit: readonly [number, number, number] = [4, 2, 6]): void {
  const m = s.told(r), mid = top.map(([u], i) => [u, (top[i][1] + (low[i] ?? low[low.length - 1])[1]) / 2 - 0.4] as P2);
  for (let i = 0; i + 1 < top.length; i++) {
    s.tone(f, m, [top[i], top[i + 1], mid[i + 1], mid[i]], lit[0], z, 'blade'); s.tone(f, m, [mid[i], mid[i + 1], low[i + 1], low[i]], lit[1], z, 'blade');
    const e = (p: P2): P2 => [p[0], p[1] - 1.1]; s.tone(f, m, [top[i], top[i + 1], e(top[i + 1]), e(top[i])], lit[2], z + 0.3, 'edge');
  }
}
/** A hoop lying in the frame. */
export function hoop(s: Smith, f: Frame, m: number, x: number, y: number, r: number, th: number, z = 0, from = 0, to = 360, ry = r): void {
  const n = Math.max(6, Math.round((to - from) / 26));
  s.b.loft(s.name('hoop'), m, Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * D, p = (d: number, h: number): V3 => f.P(x + Math.cos(a) * (r + d), y + Math.sin(a) * (ry + d), z + h); return [p(th, 0), p(0, th * 1.2), p(-th, 0), p(0, -th)]; }), { cap: [true, true] });
}
/** A torn tongue of fire, its foot at (x, y), three tones. */
export function flame(s: Smith, f: Frame, r: Ramp7, x: number, y: number, w: number, h: number, z: number, lean = 0): void {
  const m = s.told(r, true), P = (k: number): P2[] => [[x - w * k, y], [x - w * k * 1.05, y + h * k * 0.34], [x - w * 0.5 * k + lean * 0.4, y + h * k * 0.62], [x + lean, y + h * k], [x + w * 0.34 * k + lean * 0.6, y + h * k * 0.6], [x + w * k + lean * 0.2, y + h * k * 0.7], [x + w * k, y + h * k * 0.26], [x + w * 0.8 * k, y]];
  s.tone(f, m, P(1), 3, z); s.tone(f, m, P(0.68), 4, z + 0.4); s.tone(f, m, P(0.38), 6, z + 0.8);
}
export const drop = (s: Smith, f: Frame, m: number, x: number, y: number, r: number, z: number): void => { s.tone(f, m, [[x, y + r * 2], [x + r, y], [x + r * 0.6, y - r], [x - r * 0.6, y - r], [x - r, y]], 4, z); s.tone(f, m, [[x, y + r * 1.6], [x, y - r * 0.6], [x - r * 0.7, y - r * 0.1]], 6, z + 0.2); };
/** A coin with a hole or a boss. */
export const coin = (s: Smith, f: Frame, x: number, y: number, r: number, z: number, m = BRASS): void => { s.plate(f, s.metal(m), poly(10, r, r, x, y), r * 0.3, z + 1.6, z); s.tone(f, s.told(m), poly(4, r * 0.4, r * 0.4, x, y, 45), 1, z + 1.8); };
/** A chain laid along points, links broadside and on edge by turns. */
export function chain(s: Smith, m: number, P: readonly P2[], w: number, z: number): void {
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, g = frame(Math.atan2(b[1] - a[1], b[0] - a[0]) / D, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + (i % 2)); if (i % 2) s.plate(g, m, [[-l - 1, w * 0.45], [l + 1, w * 0.45], [l + 1, -w * 0.45], [-l - 1, -w * 0.45]], 0.4, 2, 0); else hoop(s, g, m, 0, 0, l + 0.4, w * 0.34, 0, 0, 360, w * 0.8); }
}

export const ARMS: Record<string, U> = {
  // ---------------------------------------------------------------- great swords
  /** Millstone: he spins as long as he likes: a whole millstone sits on the blade's root. */
  millstone: (s) => {
    const f = frame(45, -9, -9), st = s.mat(STONE, { gain: 1.6 }), d = s.told(STONE);
    blade(s, f, STEEL, [[4, 5], [26, 5], [32, 0]], [[4, -5], [26, -5], [32, 0]]);
    s.plate(f, st, poly(12, 11, 11, 5, 0, 15), 1.8, 5.6, 1.6);
    for (let i = 0; i < 6; i++) { const a = i * 60 * D, p = (r: number, k: number): P2 => [5 + Math.cos(a + k) * r, Math.sin(a + k) * r]; s.tone(f, d, [p(4, 0), p(8.6, 0.24), p(8.6, 0.42), p(4, 0.34)], 1, 5.8); }
    s.plate(f, s.metal(IRON), poly(6, 3, 3, 5, 0), 1, 7.6, 5.6); grip(s, f, LEATHER, -13, -5.4, 2); s.plate(f, s.metal(IRON), poly(6, 3.2, 3.2, -14, 0), 1.2, 3, 0);
  },
  /** Undertow: it drags them in: a blade like a breaking wave, its crest curled back; an anchor's arms for a guard. */
  undertow: (s) => {
    const f = frame(45, -13, -13), foam = s.told(TEAL);
    blade(s, f, TEAL, [[6, 5], [16, 5.6], [25, 8.4], [33, 8], [37, 3.6]], [[6, -4], [16, -3.6], [25, -2.6], [31, -1], [33.6, 1.4]], 0.8, [4, 2, 6]);
    s.tone(f, foam, [[27, 8.4], [33, 8.2], [37.6, 3.6], [36.4, -1.6], [32, -4.4], [28, -2.6], [31.6, -1.6], [33.4, 1], [32, 4], [27, 5]], 5, 1.6); s.tone(f, foam, [[33, 8], [37.6, 3.6], [36.4, -1.6], [35, 0], [35.4, 3.4], [32, 6.4]], 6, 2);
    s.plate(f, s.metal(IRON), [[7, 1.6], [6.4, 5.6], [2.4, 10], [7.4, 9.6], [10.6, 5.6], [10, 0], [10.6, -5.6], [7.4, -9.6], [2.4, -10], [6.4, -5.6], [7, -1.6]], 1.3, 3.6, 0.8);
    grip(s, f, BLUE, -4, 6, 2); hoop(s, f, s.metal(IRON), -7, 0, 2.6, 1.2);
  },
  /** Barn Door: a door off its barn, on a haft. */
  barndoor: (s) => {
    const f = frame(45, -11, -11), w = s.mat(OAK, { gain: 1.5 }), iron = s.metal(IRON);
    for (const [v, dk] of [[6.6, 0.05], [2.2, -0.02], [-2.2, -0.08], [-6.6, -0.16]]) s.plate(f, w, [[7, v + 2.2], [32 + (v > 0 ? 1.4 : -1), v + 2.2], [32 + (v > 0 ? 1.4 : -1), v - 2.2], [7, v - 2.2]], 0.7, 3, 0.6, dk);
    for (const u of [11, 26]) s.plate(f, iron, [[u, 9.6], [u + 3.4, 9.6], [u + 3.4, -9.6], [u, -9.6]], 0.9, 4.6, 2.4);
    hoop(s, frame(45, -11, -11, 4), iron, 19.6, -4, 2.6, 0.9); grip(s, f, LEATHER, -7, 7, 2.2); s.plate(f, iron, poly(6, 3.2, 3.2, -8, 0), 1.2, 3, 0);
  },
  /** Whetted Edge: a long razor, one edge ground to white, folded out of its red handle. */
  whettededge: (s) => {
    const f = frame(45, -13.4, -13.4);
    blade(s, f, STEEL, [[7, 6.6], [32, 6.6], [39, 6.4]], [[7, -2.6], [32, -2.6], [35, -2.4]], 0.8, [5, 2, 6]);
    s.tone(f, s.told(STEEL), [[34, 6.6], [39.4, 6.4], [35.4, -2.6], [32, -2.6]], 3, 1.2);
    s.plate(f, s.mat(RED, { gain: 1.6 }), [[8, 3], [2, 3.4], [-6, 1.2], [-8.6, -3], [-5, -4.4], [2, -1.8], [8, -2.4]], 1.4, 4, 0.8);
    for (const u of [5.4, -3.6]) s.plate(f, s.metal(BRASS), poly(6, 1.5, 1.5, u, u > 0 ? 0.2 : -1.6), 0.5, 5, 4);
  },
  // ---------------------------------------------------------------- bows
  rainwalker: (s) => { const f = bowOf(s, { wood: ramp7('#0c1438', '#14265a', '#1e4080', '#3264ac', '#5890d0', '#94c0ee', '#e0f2ff'), trim: STEEL, grip: BLUE }); const m = s.told(LIGHT, true); for (const [u, v, r] of [[-15, -8, 2.2], [-5, -10.4, 2.6], [6, -8.6, 2.2]] as const) { const p = f.P(u, v); drop(s, frame(0), m, p[0], up(p) - 2, r, 1); } },
  /** Threefold: three arrows on the string at once. */
  fan: (s) => { const f = bowOf(s, { wood: ramp7('#200c2a', '#3e1638', '#6a2440', '#9c3a44', '#cc6048', '#f09a66', '#fee0b0'), trim: BRASS, grip: LEATHER }); for (const a of [-24, 0, 24]) arrow(s, frame(135 + a, f.P(0, -6)[0], up(f.P(0, -6)), 3), 22, LIGHT, LIGHT); },
  /** The Poacher's Bow: it leaves a trap: the jaws of one are its grip. */
  poachersbow: (s) => { const f = bowOf(s, { wood: ramp7('#120c1e', '#221630', '#3a2638', '#583c40', '#7e5a4a', '#ac8660', '#e0c090'), trim: IRON, grip: DARKHIDE }), m = s.metal(STEEL); const c = f.P(0, 9); hoop(s, frame(45, c[0], up(c), 3), m, 0, 0, 7.4, 1.4); for (let i = 0; i < 8; i++) { const g = frame(45 + i * 45 + 22, c[0], up(c), 3); s.plate(g, m, [[6.6, 1.7], [2.4, 0], [6.6, -1.7]], 0.5, 1.8, 0.4); } },
  /** The Fledgling: a young bird's bow: a leaf-green branch, a tuft of down at each tip. */
  fledgling: (s) => { const f = bowOf(s, { wood: LEAF, trim: PALEWOOD, grip: STRAP }); for (const g of [1, -1]) { const p = f.P(g * 20, -2.4), c = frame(45 + (g > 0 ? 40 : 230), p[0], up(p), 2); for (const [d, l] of [[-30, 9], [0, 12], [30, 9]]) feather(s, frame(45 + (g > 0 ? 60 : 210) + d, p[0], up(p), 3 - Math.abs(d) / 30), PALEWOOD, l, 2.6); void c; } },
  /** Runner's Bow: it runs: a white wing swept back from its grip. */
  runnersbow: (s) => { const f = bowOf(s, { wood: BLUE, trim: BRASS, grip: LEATHER }), p = f.P(0, 9.4); for (const [i, l] of [[0, 17], [1, 17], [2, 14], [3, 10]] as const) feather(s, frame(106 + i * 25, p[0], up(p), 4 - i), LINEN, l, 3); s.plate(frame(0, p[0], up(p), 5), s.metal(BRASS), poly(6, 3.2, 3.2), 1.1, 2.4, 0); },
  /** Long Shot: straight and very long, one arrow as long as the bow. */
  longshot: (s) => { bowOf(s, { wood: RED, trim: IRON, grip: DARKHIDE, deep: 8 }); arrow(s, frame(135, 11, -9, 3), 34, STEEL, GARNET); },
  // ---------------------------------------------------------------- staffs
  shepherdscrook: (s) => { const f = frame(58, -9, -15), w = s.mat(PALEWOOD), a = pole(s, f, w, 26, 1.9); void a; hoop(s, f, w, 26, -6, 6, 1.9, 0, 90, -150); s.b.ball('orb', s.told(LIGHT, true), f.P(25, -6, 1), V(3.6, 0), V(0, 0, 3.6), V(0, 3.6), 3, 7); lastTone(s, 5); grip(s, f, LEAF, 6, 12, 2.6); },
  /** Ebb and Flow: a wave that goes out and one that comes home, round each other. */
  tide: (s) => { const f = frame(54, -12, -17), w = s.mat(PALEWOOD); pole(s, f, w, 22, 1.8); const m = s.metal(TEAL); s.plate(f, m, [[20, 2], [24, 8.6], [31, 10.6], [38, 7], [39.4, 0.6], [35.4, 4.6], [30.6, 5.4], [27.6, 2]], 1.6, 4, 0.4); s.plate(f, m, [[21, -2], [26, -7.4], [32, -7.8], [35, -4], [34, 0.4], [31.6, -3], [28, -3.4], [25.6, 0]], 1.4, 3.4, 0, -0.12); s.gem(f, s.told(LIGHT, true), poly(6, 3, 3, 31, 0.8), 1, 1.4, 3); grip(s, f, BLUE, 6, 12, 2.5); },
  /** Resonance: a great tuning fork. */
  tuningstaff: (s) => { const f = frame(54, -13, -18), m = s.metal(VIOLET, { lift: -0.06 }), g = s.metal(BRASS); rod(s, f, m, [[-3, 1.7, 1.7], [18, 2, 2]]); for (const p of both([[18, 0], [18.6, 5], [22, 7.8], [40, 7.8], [40, 3.8], [24, 3.8], [22, 0]])) s.plate(f, m, p, 1.3, 3.6, 0.4); s.plate(f, g, [[15, 3.4], [19, 3.4], [19, -3.4], [15, -3.4]], 1, 4.6, 1); for (const p of [[36, 1.6, 5], [30, 1.2, 4]]) for (const v of [-1, 1]) s.tone(f, s.told(LIGHT, true), [[p[0] - 1, v * p[1]], [p[0] + 1, v * p[1]], [p[0] + 1, v * 0.4], [p[0] - 1, v * 0.4]], p[2], 1.6); s.plate(f, g, poly(6, 2.8, 2.8, -4, 0), 1, 3, 0); },
  /** The Kindling Rod: a charred branch, its head alight. */
  kindlingrod: (s) => { const f = frame(56, -10, -16), w = s.mat(COAL, { lift: 0 }); pole(s, f, w, 22, 2.2); s.plate(f, w, [[8, 1.6], [13, 6.6], [14.6, 5.6], [11.4, 0.6]], 0.8, 2, 0); const p = f.P(19, 0); flame(s, frame(-14), EMBER, p[0], up(p) - 3, 7.4, 21, 3, 1); },
  /** Icicle: one long spear of ice, and two that grow beside it. */
  icicle: (s) => { const f = frame(54, -11, -17), m = s.told(ICE); pole(s, f, s.mat(ramp7('#0c1438', '#142a5c', '#1e4680', '#3470a8', '#5c9ccc', '#9cccec', '#e8f8ff')), 18, 1.8); for (const [d, l, w, z] of [[28, 15, 3, 1], [-30, 13, 2.8, 1], [0, 28, 4.6, 3]]) { const p = f.P(14, 0), g = frame(54 + d, p[0], up(p), z); s.tone(g, m, [[0, w], [l * 0.5, w * 0.7], [l, 0], [l * 0.45, 0.4], [0, 0]], 5, 1); s.tone(g, m, [[0, 0], [l * 0.45, 0.4], [l, 0], [l * 0.5, -w * 0.7], [0, -w]], 2, 1); } },
  /** Walking Stick: a plain knobbed stick, a leather loop. */
  walkingstick: (s) => { const f = frame(62, -8, -17), w = s.mat(OAK); rod(s, f, w, [[-2, 1.5, 1.4], [8, 2, 2], [11, 2.8, 2.5], [14, 2, 2], [26, 2.5, 2.4], [30, 4.6, 4.2], [34, 5, 4.6], [38, 3, 3]], 1); s.plate(f, w, [[10, -1.4], [13, -5], [15, -4], [14.6, -1]], 0.7, 2, 0); hoop(s, f, s.mat(LEATHER), 24, -6.4, 5, 1, -1); s.plate(f, s.metal(IRON), [[-5, 0], [-2, 2.2], [1, 2.2], [1, -2.2], [-2, -2.2]], 0.7, 2.4, 0); },
  // ---------------------------------------------------------------- wrenches
  /** The Second Whistle: a brass whistle as big as the jaw hangs on it. */
  secondwhistle: (s) => { wrench(s, 0, { main: STEEL, grip: RED, trim: STEEL }); const m = s.metal(BRASS), f = frame(24, 9.4, -9.6, 5); chain(s, s.metal(IRON), [[1.4, 0], [4, -2.4], [6.4, -5]], 2.6, 6); s.plate(f, m, [[-16, 5.4], [1, 5.4], [7.6, 5], [10.4, 0], [7.6, -5.4], [2, -7.4], [-3.4, -5], [-5, 0], [-16, 0.6]], 1.8, 5, 0); s.tone(f, s.told(INK), [[-6, 5.6], [-1.4, 5.6], [-3.4, 1.6], [-5, 1.6]], 0, 5.4); },
  /** Tarwrench: its jaw drowned in tar that hangs in ropes. */
  stickywrench: (s) => { wrench(s, 0, { grip: DARKHIDE }); const m = s.mat(VENOM, { gain: 1.7 }), f = frame(0, 0, 0, 5); s.plate(f, m, [[-3, 7], [-1, 13], [3, 17.4], [8, 18.6], [9.6, 14], [8, 9.6], [12, 6.6], [17, 7.4], [16.6, 3], [13.6, 1.6], [13, -6.4], [11.4, -8.4], [10, -6.4], [9.4, 0.4], [6.4, 1], [6, -3.6], [4.4, -5], [3, -3], [2.4, 2]], 1.7, 3, 0); drop(s, f, s.told(VENOM), 11.4, -14, 2, 2); },
  /** The Foreman's Wrench: the biggest in the shop: a gauge in its neck, yellow bands. */
  foremanswrench: (s) => { wrench(s, 0, { main: COAL, grip: AMBER, trim: BRASS }); const f = frame(0, 1.4, 1.6, 6); s.plate(f, s.metal(BRASS), poly(12, 7.4, 7.4), 1.5, 3, 0); s.tone(f, s.told(LINEN), poly(12, 5, 5), 5, 3.2); s.tone(f, s.told(RED), [[-0.8, -1], [3.4, 3.4], [0.8, -0.8]], 3, 3.6); },
  /** The Borrowed Spanner: a ring at one end, a jaw at the other, its owner's tag still on it. */
  borrowedspanner: (s) => {
    const f = frame(45, 0, 0), m = s.metal(STEEL);
    s.plate(f, m, [[-14, 2.4], [14, 2.4], [14, -2.4], [-14, -2.4]], 1, 2.4, 0); hoop(s, f, m, -17, 0, 5, 2.2);
    s.plate(f, m, [[12, 3], [15, 7.6], [20, 8.4], [23, 5.4], [18.6, 3], [17.4, 0], [18.6, -3], [23, -5.4], [20, -8.4], [15, -7.6], [12, -3]], 1.5, 3.6, 0.2);
    const t = frame(-64, 3, -2, 4); s.plate(t, s.mat(CORD), [[0, 0.7], [6, 0.7], [6, -0.7], [0, -0.7]], 0.2, 0.8, 0); s.plate(t, s.mat(ramp7('#22183a', '#4a3030', '#80563c', '#b48448', '#dcb468', '#f6dc9c', '#fffbe0')), [[5, 0], [8.4, 4.6], [19, 4.6], [19, -4.6], [8.4, -4.6]], 0.9, 2, 0); s.tone(t, s.told(INK), poly(6, 1.1, 1.1, 8.4, 0), 0, 2.4);
  },
  /** Rusty Wrench: eaten through, a bite out of its jaw. */
  rustywrench: (s) => { wrench(s, 0, { main: RUST, grip: RUST, trim: RUST }); const m = s.told(RUST), f = frame(0, 0, 0, 5); for (const [x, y, r] of [[4.4, 13.4, 1.8], [11, 5.4, 1.6], [-3, -2.6, 1.6], [2.2, 3.6, 1.4]]) { s.tone(f, m, poly(6, r + 0.8, r + 0.6, x, y), 2, 0); s.tone(f, m, poly(5, r * 0.8, r * 0.7, x, y), 0, 0.3); } },
  /** Gold-Plated Wrench: gold from end to end, two cut stones. */
  goldplatedwrench: (s) => { wrench(s, 2, { main: BRASS, grip: VIOLET, trim: BRASS }); const f = frame(52, -12.6, -17.6); s.gem(f, s.told(GARNET), poly(6, 3, 3, 24.4, 0), 1, 1.4, 4.4); s.gem(f, s.told(TEAL), poly(6, 2.4, 2.4, 13.6, 0), 0.9, 1, 2.6); },
  // ---------------------------------------------------------------- wraps
  /** The Last Round: the blow that burns: fire stands on its knuckles. */
  lastround: (s) => { wraps(s, 0, { grip: RED }); const f = frame(-24, 0.4, 0.6); for (const [x, w, h] of [[-9, 4, 13], [0.6, 5, 18], [9.4, 4, 12]]) flame(s, f, EMBER, x, 9.6, w, h, 15, 1.4); },
  /** The Fourth Globe: four lights over four knuckles. */
  fourthglobe: (s) => { wraps(s, 0, { grip: DARKHIDE }); const f = frame(-24, 0.4, 0.6); [LIGHT, RED, VENOM, AMBER].forEach((r, i) => { const x = -11 + i * 7.4, y = 19 + (i === 1 || i === 2 ? 3 : 0), m = s.told(r, true); s.tone(f, m, poly(8, 3.8, 3.8, x, y, 22), 3, 16); s.tone(f, m, poly(7, 2.6, 2.4, x - 0.6, y + 0.8), 5, 16.4); }); },
  /** Hot Streak: each blow hotter: the linen glows from the wrist up, three streaks fly off behind. */
  winningstreak: (s) => { wraps(s, 1, { main: ramp7('#2c0c24', '#5c1a28', '#983228', '#d0562c', '#f08a40', '#fcc070', '#fff0c8'), grip: BRASS, trim: BRASS }); const f = frame(20, 0, 0, -2), m = s.told(EMBER, true); for (const [y, l] of [[9, 24], [1, 27], [-7, 23]]) { s.tone(f, m, [[-8, y + 2.2], [-l * 0.7, y + 1.4], [-l, y], [-l * 0.7, y - 1.2], [-8, y - 2.2]], 3, 0); s.tone(f, m, [[-8, y + 1], [-l * 0.8, y], [-8, y - 1]], 5, 0.4); } },
  /** Taped Knuckles: nothing but tape, wound broad and white over fist and wrist, an end torn loose. */
  tapedknuckles: (s) => { const W = ramp7('#1c1838', '#3c3a60', '#6c6c90', '#a0a4c0', '#d0d6e4', '#f2f6fa', '#ffffff'); wraps(s, 0, { main: W, grip: RED, sole: W }); const m = s.mat(W, { gain: 1.6 }), f = frame(-24, 0.4, 0.6); s.plate(f, m, [[6, -12], [13, -14], [12, -20], [19, -23.6], [20, -19], [17, -16], [18.4, -9], [9, -7]], 1.3, 4, 0); },
  /** Butcher's Wraps: red to the wrist, his hook hung from them. */
  butcherswraps: (s) => { wraps(s, 0, { main: ramp7('#280a20', '#521626', '#8a2c30', '#c05a4c', '#e09a80', '#f4d0b0', '#fff4e0'), grip: BLOODY }); const f = frame(0, 10.6, -7, 16), m = s.metal(STEEL); hoop(s, f, m, 0, -7, 6, 1.7, 0, 20, -200); s.plate(f, m, [[4.2, -5.4], [7.6, -5.4], [7.6, 4], [4.2, 4]], 0.8, 2.4, 0); s.plate(f, m, [[-7.8, -6], [-4.2, -6], [-6.4, 0.4]], 0.6, 2, 0); },
  /** Brass Knuckles: four rings of brass in one bar, a bar in the palm. */
  brassknuckles: (s) => { const f = frame(28), m = s.metal(BRASS, { lift: -0.12 }); for (let i = 0; i < 4; i++) { const u = -15 + i * 10, v = [1, 4, 4, 1][i]; hoop(s, f, m, u, v, 5, 2.4, 0); s.plate(f, m, [[u - 4.4, v + 5.4], [u + 4.4, v + 5.4], [u, v + 13]], 1.8, 3.4, 0); } s.plate(f, m, [[-13, -3], [-9, -1.4], [9, -1.4], [13, -3], [15.6, -9], [11, -14], [4, -12.6], [-4, -12.6], [-11, -14], [-15.6, -9]], 2.2, 4, 0); s.tone(f, s.told(BRASS), [[-9, -5], [9, -5], [8, -9.4], [-8, -9.4]], 2, 4.2); },
  // ---------------------------------------------------------------- tomes (shut, no page seen)
  /** The Ledger of Debts: a green account-book locked with a chain, a coin for its seal. */
  ledgerofdebts: (s) => { const f = boards(s, ramp7('#0a1a20', '#10302c', '#184a36', '#246a44', '#3c9058', '#78bc80', '#c8ecc0'), BRASS), m = s.metal(IRON, { lift: 0 }); chain(s, m, [[-16, 9], [-9, 6], [-2, 3], [5, 0], [12, -3], [17, -5]].map(([x, y]) => { const p = f.P(x, y); return [p[0], up(p)] as P2; }), 3.4, 7); coin(s, f, 0, 2, 6.4, 10); },
  /** The Restless Tome: it will not stay in the hand: two wings of hide beat at its sides. */
  restlesstome: (s) => { const w = s.mat(ramp7('#160a24', '#2a123a', '#481c4e', '#702c5e', '#9c4868', '#c87c80', '#f4c4b0'), { gain: 1.6 }), f = frame(0, 0, 0, -2); for (const g of [1, -1]) { const p = ([[8, 4], [15, 17], [25, 21], [30, 12], [27.6, 13], [26, 4.4], [22.6, 7.4], [19, -2.4], [16, 3], [9, -7]] as P2[]).map(([x, y]) => [x * g, y] as P2); s.plate(f, w, p, 1.6, 3, 0, g > 0 ? -0.12 : 0.02); s.plate(f, w, ([[8, 4], [15, 17.6], [25, 21.4], [23.4, 18.6], [16, 14.6], [10, 3]] as P2[]).map(([x, y]) => [x * g, y] as P2), 0.8, 5, 3); } const b = boards(s, BLOODY, IRON); s.tone(b, s.told(LIGHT, true), [[-4.6, 1], [0.4, 5], [5.4, 1], [0.4, -3]], 4, 6); s.tone(b, s.told(INK), [[-0.8, 1], [0.4, 4.4], [1.6, 1], [0.4, -2.4]], 0, 6.4); },
  /** The Burning Verse: black boards, fire standing out of the top of them. */
  burningverse: (s) => { const f = boards(s, COAL, IRON); for (const [x, w, h] of [[-8, 5, 15], [1, 6, 21], [9, 4.6, 14]]) flame(s, f, EMBER, x, 14, w, h, 1, 1.4); const m = s.told(EMBER, true); for (const p of [[[-6, 10], [-3.4, 10], [0, -1], [-2, -1]], [[0, 11], [2.4, 11], [5.4, 3], [3.4, 3]], [[-2, -3], [0.2, -3], [3, -11], [1, -11]], [[4.4, 0], [6.6, 0], [8.6, -7], [6.8, -7]]] as P2[][]) s.tone(f, m, p, 4, 5.6); },
  /** The Hornbook: a paddle with a handle, a sheet of clear horn on it, a ram's horn for its sign. */
  hornbook: (s) => { const f = frame(-8, 0, 2), w = s.mat(OAK, { gain: 1.5 }), m = s.metal(BRASS); s.plate(f, w, [[-12, 17], [12, 17], [12.6, -9], [4.6, -12], [4, -21], [-4, -21], [-4.6, -12], [-12.6, -9]], 1.8, 3, 0); s.plate(f, s.mat(ramp7('#2c1a30', '#5c3a38', '#94683e', '#c89a50', '#e8c878', '#faeab4', '#fffce8'), { lift: -0.12 }), [[-9, 13.6], [9, 13.6], [9, -6.6], [-9, -6.6]], 1, 4.4, 3); const h = s.mat(BONE); s.tube(h, Array.from({ length: 13 }, (_, i) => { const a = (150 - i * 38) * D, r = 7.4 * (1 - i / 16); return [Math.cos(a) * r - 0.6, 6 + Math.sin(a) * r, 6, 2.4 * (1 - i / 14)]; }), 6); for (const [x, y] of [[-9, 13.6], [9, 13.6], [-9, -6.6], [9, -6.6]]) s.plate(f, m, poly(5, 1.7, 1.7, x, y), 0.6, 6, 4); },
  /** The Penny Dreadful: a cheap red thriller: a skull on it, a penny stuck in its corner. */
  pennydreadful: (s) => { const f = boards(s, RED, COAL), b = s.mat(BONE, { gain: 1.6, lift: -0.02 }), d = s.told(INK); s.plate(f, b, [[-7, 6], [-4.6, 11], [1, 13], [6.6, 11], [9, 6], [8, 0.4], [4.6, -2], [4.4, -6], [-2.4, -6], [-2.6, -2], [-6, 0.4]], 2.2, 9.6, 5.4); for (const [x, y] of [[-2.8, 4.4], [4.8, 4]]) s.tone(f, d, poly(8, 2.4, 2.5, x, y), 0, 10); s.tone(f, d, [[1, 1.6], [2.2, -1.4], [0, -1.4]], 0, 10); for (const x of [-0.6, 1.6]) s.tone(f, d, [[x, -3], [x + 0.7, -3], [x + 0.7, -6], [x, -6]], 0, 10); coin(s, f, 9.4, -12, 5, 8, ramp7('#2a0e20', '#52202a', '#8a3e2e', '#c0683a', '#e89c60', '#ffd4a0', '#fff6e0')); },
  /** Bloodstained Primer: pale boards, blood run down from its head. */
  bloodstainedprimer: (s) => { const f = boards(s, LINEN, IRON), m = s.mat(BLOODY, { gain: 1.7 }); s.plate(f, m, [[-13.4, 17.4], [12.4, 17.4], [12.4, 7], [10, 5], [8.4, 8], [6.6, 7.6], [6, -4], [4, -6.4], [2, -4], [1.6, 5], [-1, 6.6], [-2.6, 1], [-4.6, 0], [-6, 2], [-7, 8], [-9.6, 7], [-10.6, -7.4], [-12, -8.6], [-13.4, -7]], 1.2, 8.4, 6.4); drop(s, f, s.told(BLOODY), 4, -13, 2, 6.4); },
  // ---------------------------------------------------------------- battle axes
  gyre: (s) => { const f = frame(52, -10, -15), m = s.metal(STEEL); haft(s, f, ramp7('#1e2038', '#30344e', '#4a506c', '#6c748c', '#9aa2b4', '#c8ced8', '#f4f6fa'), BLUE, 30); for (let i = 0; i < 4; i++) { const p = f.P(24, 0), g = frame(52 + i * 90, p[0], up(p), 1 + (i % 2)); s.plate(g, m, [[1, 2.6], [8, 7.4], [14.6, 6.4], [17, 0], [12, 2], [7, 0.6], [2, -2.4]], 1.7, 3, 0); s.tone(g, s.told(LIGHT, true), [[8, 7.4], [14.6, 6.4], [17, 0], [15.2, 2], [13.4, 5], [8.4, 5.8]], i < 2 ? 5 : 3, 2.4); } s.plate(f, s.metal(IRON), poly(8, 4, 4, 24, 0, 22), 1.4, 6, 3); },
  /** Red Tithe: one great bearded blade gone red, dripping; the tithe's coin on a cord. */
  redtithe: (s) => { const f = frame(56, -7, -17), m = s.metal(BLOODY, { gain: 1.7 }); haft(s, f, DARKHIDE, RED, 34); s.plate(f, m, [[25, 1], [33, 1], [36, 9], [34, 16.4], [26, 18], [16, 16], [8, 10], [13, 9.4], [19, 7.4]], 2.6, 4, 0.6); s.tone(f, s.told(STEEL), [[36, 9], [34, 16.4], [26, 18], [16, 16], [8, 10], [16.6, 14], [26, 15.8], [32.6, 14.4]], 5, 3); const p = f.P(9, 11.6); drop(s, frame(0), s.told(BLOODY), p[0] + 0.6, up(p) - 8, 2, 3); const c = f.P(26, -7.6); coin(s, frame(0), c[0], up(c), 5, 3); },
  /** Widowfall: a black crescent moon for a blade. */
  widowfall: (s) => { const f = frame(54, -12, -16), m = s.metal(ramp7('#0a0618', '#160e2e', '#281a4a', '#3e2a6a', '#5c4490', '#8c74c0', '#d4c4f4'), { gain: 1.7 }); haft(s, f, COAL, VIOLET, 34); const O: P2[] = [[42, 5], [40, 13], [33, 19], [24, 20.4], [15, 17], [9, 9], [16, 12.4], [24, 12.6], [30, 9.6], [33, 4]]; s.plate(f, m, O, 2.2, 4, 0.6); s.tone(f, s.told(LIGHT, true), [[42, 5], [40, 13], [33, 19], [24, 20.4], [15, 17], [9, 9], [16, 15.4], [24.4, 18.4], [32, 17], [38, 11.6]], 4, 2.6); s.plate(f, m, [[21, 2], [23, 12.6], [27, 12], [29, 2]], 1.2, 4, 0.6); s.plate(f, s.mat(LINEN), [[20, -1], [17, -6], [8, -8.4], [10, -11.6], [20, -9], [24, -3]], 0.8, 2, -1); },
  /** The Rot Axe: its iron eaten to green lace, dripping. */
  rotaxe: (s) => { const f = frame(54, -9, -16), m = s.metal(VENOM, { gain: 1.7 }), d = s.told(INK); haft(s, f, ramp7('#0e1426', '#1c2230', '#343a38', '#545a40', '#7e8450', '#b0b474', '#e4e4b0'), DARKHIDE, 33); s.plate(f, m, [[23, 1], [32, 1], [36.4, 8], [33, 11], [35, 15.4], [28, 18], [25, 15], [20, 17.4], [14, 13], [17, 10], [13, 6], [19, 5]], 2.2, 4, 0.6); for (const [u, v, r] of [[27, 8.6, 2.2], [21.6, 11, 1.6], [30.6, 12.4, 1.4]]) s.tone(f, d, poly(7, r, r * 1.1, u, v), 0, 4.4); s.plate(f, m, [[24, -1], [31, -1], [33, -8], [28, -10.4], [22, -7]], 1.6, 3.6, 0.4, -0.12); const p = f.P(15, 12); for (const [x, y, r] of [[0, -8, 2], [5, -13.6, 1.6]]) drop(s, frame(0), s.told(VENOM), p[0] + x, up(p) + y, r, 3); },
  // ---------------------------------------------------------------- warhammers
  /** Deadweight: a crude block bigger than any head should be, bound in chain. */
  deadweight: (s) => { const f = frame(56, -9, -16), m = s.metal(COAL, { gain: 1.7, lift: -0.06 }); haft(s, f, OAK, DARKHIDE, 24); s.plate(f, m, [[13, 13], [17, 16], [33, 16], [37, 12.6], [37, -13], [34, -16], [16, -16], [12.4, -12]], 3.4, 7, 0.4); const c = s.metal(STEEL); chain(s, c, [-18, -9, 0, 9, 18].map((v) => { const p = f.P(25, v); return [p[0], up(p)] as P2; }), 5.4, 7); hoop(s, f, s.metal(IRON), 40, 0, 3, 1.4, 1); },
  /** Starbreaker: a rough lump fallen from the sky, still burning in its cracks. */
  starbreaker: (s) => { const f = frame(56, -10, -17), m = s.mat(COAL, { gain: 1.8 }), e = s.told(EMBER, true); haft(s, f, DARKHIDE, RED, 24); s.plate(f, m, [[14, 6], [17, 13], [25, 15.4], [33, 12], [37.4, 4], [35, -6], [36, -12], [28, -14.6], [19, -12], [13, -5]], 4.4, 8, 0.4); s.tone(f, e, [[14.6, 3], [20, 4], [24, 1], [29, 4.6], [36.6, 3], [36.6, 0.6], [29.4, 2], [25, -2], [27, -8], [25.4, -14], [22.8, -13.6], [23.4, -7.4], [21.6, -1], [14, 0]], 4, 8.4); s.tone(f, e, [[19, 2.6], [24, 0.2], [29, 3.2], [25, -1], [22.6, -1.4]], 6, 8.8); s.tone(f, e, [[24.4, 0.6], [21.6, 9], [23.4, 14.6], [25, 14.6], [23.4, 9], [26, 1]], 4, 8.4); const p = f.P(35, 6); flame(s, frame(-30, p[0], up(p), 0), EMBER, 0, -3, 5, 12, 0, 2); },
  /** The Tenderizer: a cook's mallet, its face all points. */
  tenderizer: (s) => { const f = frame(54, -10, -16), m = s.metal(STEEL, { lift: -0.24 }); haft(s, f, PALEWOOD, RED, 24); s.plate(f, m, [[15, 12], [33, 12], [33, -12], [15, -12]], 1.6, 6, 0.4); for (const g of [1, -1]) for (const u of [18, 24, 30]) s.plate(f, s.metal(STEEL), [[u - 3, g * 12], [u, g * 18.6], [u + 3, g * 12]], 1.4, 4.6, 0.6, g > 0 ? 0.03 : -0.1); for (const u of [19.6, 28.4]) for (const v of [-7.4, 0, 7.4]) s.gem(f, s.told(STEEL), [[u - 4, v - 3.4], [u + 4, v - 3.4], [u + 4, v + 3.4], [u - 4, v + 3.4]], 2.7, 2.4, 6); },
  // ---------------------------------------------------------------- talons
  dmcollectors: (s) => { talons(s, 2, { plate: ramp7('#0a1a20', '#10302c', '#184a36', '#246a44', '#3c9058', '#78bc80', '#c8ecc0'), claw: BRASS, hide: DARKHIDE }); const p = frame(40, -7, -7).P(3.6, 0.4); coin(s, frame(0), p[0], up(p), 5.4, 7); },
  dmlongburn: (s) => { talons(s, 0, { plate: COAL, claw: COAL, hide: DARKHIDE }); const f = frame(40, -7, -7); for (const [u, v, a] of [[24, 13, 24], [27, 2, 6], [24, -9, -14]] as const) { const p = f.P(u, v); flame(s, frame(-20 + a, p[0], up(p), 0), LIGHT, 0, -3, 3.6, 12, 4, 1); } s.tone(f, s.told(LIGHT, true), [[-2, 1.6], [5, 3], [10, 1], [5, -1.6]], 4, 8); },
  /** The Unsigned Pair: bare bone, tied with a cord and an unbroken seal of wax. */
  dmunsigned: (s) => { talons(s, 0, { plate: BONE, claw: BONE, hide: RED }); const p = frame(40, -7, -7).P(-6, -8), f = frame(0, p[0], up(p), 5); s.plate(f, s.mat(RED), [[-2, 0], [2, 0], [4, -12], [1, -9.6], [-2, -12.6]], 0.7, 1.4, 0); s.plate(f, s.mat(BLOODY, { gain: 1.7 }), poly(9, 5, 4.8), 1.3, 3.6, 1); s.tone(f, s.told(BLOODY), poly(6, 2.4, 2.4), 1, 3.8); },
};

/** A point's height in the picture (the bench's own up). */
export function up(p: V3): number { return p[1] * -0.5 + p[2] * (Math.sqrt(3) / 2); }
function lastTone(s: Smith, t: number): void { const g = s.b.tris[s.b.tris.length - 1].g; for (const x of s.b.tris) if (x.g === g) (x.uv as unknown as number[]).fill(t); }
const pole = (s: Smith, f: Frame, m: number, L: number, w: number): void => rod(s, f, m, [[-3, w * 0.7, w * 0.7], [2, w, w], [8, w * 0.85, w * 0.85], [12, w * 1.15, w], [L, w * 1.05, w]], 0.7);
const haft = (s: Smith, f: Frame, w: Ramp7, g: Ramp7, L: number): void => { rod(s, f, s.mat(w), [[-1, 1.7, 1.7], [L, 1.8, 1.8]]); grip(s, f, g, 0, 9, 2.4); s.plate(f, s.metal(IRON), poly(6, 2.9, 2.9, -2, 0), 1, 2.6, 0); };
export function feather(s: Smith, f: Frame, r: Ramp7, L: number, w: number): void { const m = s.told(r); s.tone(f, m, [[0, 0.6], [L * 0.3, w], [L * 0.8, w * 0.8], [L, 0], [0, 0]], 5, 1); s.tone(f, m, [[0, 0], [L, 0], [L * 0.74, -w * 0.9], [L * 0.6, -w * 0.5], [L * 0.3, -w * 0.9], [0, -0.6]], 3, 1); }
export function arrow(s: Smith, f: Frame, L: number, head: Ramp7, vane: Ramp7): void { s.plate(f, s.mat(PALEWOOD), [[0, 0.9], [L - 4, 0.9], [L - 4, -0.9], [0, -0.9]], 0.4, 1.4, 0); const h = s.told(head), v = s.told(vane); s.tone(f, h, [[L - 5, 3], [L + 1, 0], [L - 4, 0]], 6, 1.6); s.tone(f, h, [[L - 5, -3], [L - 4, 0], [L + 1, 0]], 3, 1.6); s.tone(f, v, [[0, 0.8], [-2, 3], [4, 3], [6, 0.8]], 5, 1.6); s.tone(f, v, [[0, -0.8], [-2, -3], [4, -3], [6, -0.8]], 2, 1.6); }
/** A bow of its own stuffs, drawn up and to the left as the Ranger's (art/items_anew.ts), its string his light. */
function bowOf(s: Smith, o: { wood: Ramp7; trim: Ramp7; grip: Ramp7; deep?: number }): Frame {
  const f = frame(45, -1.5, 1.5), wood = s.mat(o.wood, { bold: 1.3 }), trim = s.metal(o.trim), deep = o.deep ?? 13.4;
  const at = (t: number): P2 => [t * 24.5, deep * (1 - Math.pow(Math.abs(t), 1.9)) - 5 + (Math.abs(t) > 0.86 ? (Math.abs(t) - 0.86) * 26 : 0)];
  s.tone(f, s.told(LIGHT, true), [[-22, at(0.93)[1] - 0.2], [22, at(0.93)[1] - 0.2], [22, at(0.93)[1] - 1.4], [-22, at(0.93)[1] - 1.4]], 4, -0.5);
  for (const g of [1, -1]) {
    s.b.loft(`limb${g}`, wood, [0.02, 0.22, 0.42, 0.6, 0.76, 0.88, 1].map((t) => { const [u, v] = at(g * t), [u1, v1] = at(g * (t + 0.02)), l = Math.hypot(u1 - u, v1 - v), n: P2 = [(-(v1 - v) / l) * g, ((u1 - u) / l) * g], w = t > 0.9 ? 1.3 : 2.9 - 1.1 * t; return [f.P(u + n[0] * w, v + n[1] * w, 0), f.P(u, v, 2), f.P(u - n[0] * w, v - n[1] * w, 0), f.P(u, v, -1.4)]; }), { cap: [true, true] });
    s.plate(f, trim, poly(6, 2.3, 2.3, ...at(g * 0.98)), 0.8, 2.6, 0.4);
  }
  s.plate(f, s.mat(o.grip), [[-4.6, deep - 1.8], [4.6, deep - 1.8], [4.6, deep - 8.4], [-4.6, deep - 8.4]], 1.3, 3.4, 0.4);
  return f;
}
