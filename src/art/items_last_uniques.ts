// THE UNIQUES OF THE GLADIATOR, THE CANNONEER AND THE NECROMANCER AS THINGS IN THE BAG (godot/scripts/heroes/new_uniques.gd; baked by tools/last_uniques_icons.ts):
// the same bench, light and tones as the first three heroes' (items_new_uniques.ts). Each is one clear thing; what glows is cyan.
import { frame, poly, ramp7, RIMS } from './items_bench';
import type { Frame, P2, Ramp7, Smith, Thing } from './items_bench';
import { BONE, BRASS, BRONZE, CORD, DARKHIDE, INK, IRON, LEATHER, LIGHT, OAK, RED, STEEL, STRAP } from './items_inks';
import { blade, COAT, grip, links, PALE, SILVER, spikes } from './items_new_uniques';

const GUN = ramp7('#0c0a20', '#1a1a38', '#2e3156', '#4a5074', '#717a98', '#a4b0c4', '#eaf4f4');
const FUR = ramp7('#180a14', '#34181e', '#562a26', '#7e4630', '#a66a42', '#cc9660', '#eec890');
const GHOST = ramp7('#0c2c46', '#16506c', '#2a7c94', '#52acb8', '#8cd6d8', '#c6f4f0', '#ffffff');
const GOLD = ramp7('#2e1430', '#5e2c2a', '#96601e', '#cc9426', '#f0c444', '#fce890', '#fffde4');
const LEAF = ramp7('#0e2030', '#1c3c34', '#3a6436', '#688e3a', '#a0b84c', '#d6dc80', '#f8f8cc');
const EMBER_COAT = ramp7('#100a1e', '#22142c', '#3c2238', '#5e3646', '#865254', '#b07c6a', '#dcb496');
const mirror = (p: readonly P2[], g: number): P2[] => p.map(([x, y]) => [x * g, y] as P2);
const flip = (p: readonly P2[], g: number): P2[] => p.map(([u, v]) => [u, v * g] as P2);
/** A round of rows along a frame: [how far along, how thick]. */
const turnedOn = (s: Smith, f: Frame, m: number, rows: readonly P2[], n = 10, nm?: string): void => s.stack(m, (a, h, c) => f.P(h, a, c), rows.map(([h, r]) => [h, r, r]), n, { turn: 18, nm });

// --- THE GLADIATOR'S

/** OLD FAVOURITE: a short sword whose blade parts into the three points of a trident; its grip wound and wound again. */
function oldfavourite(s: Smith): void {
  const f = frame(47, -9, -9.6), metal = s.metal(BRONZE, { gain: 1.9 });
  blade(s, f, [[4, 3.4], [13, 3.8], [17, 2.6], [33, 0]], [[4, -3.4], [13, -3.8], [17, -2.6], [33, 0]], [[4, 0], [13, 0], [17, 0], [33, 0]], STEEL, [5, 2, 6], 1);
  for (const g of [1, -1]) {
    // (a side point: out of the blade, out, and forward to its barb)
    const P = flip([[11, 3], [13, 8], [17, 9.6], [30, 8.4], [19, 6.2], [16.6, 5], [15, 2]], g);
    s.tone(f, s.told(STEEL), P, g > 0 ? 5 : 2, 0.8, 'side');
    s.tone(f, s.told(STEEL), flip([[11, 3], [13, 8], [17, 9.6], [30, 8.4], [18, 8.2], [14.4, 6.6], [12.4, 2.8]], g), g > 0 ? 6 : 4, 1, 'sideedge');
    s.tone(f, s.told(STEEL), flip([[30.4, 8.4], [24, 10.8], [25, 8]], g), g > 0 ? 6 : 4, 1, 'barb');
  }
  s.plate(f, metal, [[5.2, 8], [3, 9.4], [1.4, 5], [1, 0], [1.4, -5], [3, -9.4], [5.2, -8], [5.8, 0]], 1.1, 3.4, 0.6);
  grip(s, f, -8, 1, 2.2, CORD);
  s.plate(f, metal, poly(8, 3.5, 3.5, -10, 0, 22), 1.3, 3.4, 0);
  // (a red rag tied under the guard, its two ends hanging)
  const r = frame(0, -9, -9.6), red = s.mat(RED);
  s.plate(r, red, [[0.4, 1.6], [5.6, -1.4], [9.4, -7.4], [6, -6.4], [3, -2.4], [-0.6, -1]], 0.6, 4, 2.6); s.plate(r, red, [[0, 1], [3, -2], [3.4, -10], [0.8, -7.6], [-1.6, -1]], 0.6, 4.4, 3);
}

/** HEAVY HAUL: a sword with a net slung from it, pulled long by what is in it, lead along its rim. */
function heavyhaul(s: Smith): void {
  const f = frame(20, -13, 7), cord = s.told(CORD), lead = s.metal(IRON, { gain: 2 }), metal = s.metal(BRONZE, { gain: 1.8 });
  blade(s, f, [[4, 2.8], [22, 3.2], [33, 0]], [[4, -2.8], [22, -3.2], [33, 0]], [[4, 0], [22, 0.1], [33, 0]], STEEL, [5, 2, 6], 1);
  grip(s, f, -6, 2, 2, LEATHER);
  s.plate(f, metal, [[1, 6.4], [4, 7], [4.6, 0], [4, -7], [1, -6.4]], 1, 3.2, 0.4); s.plate(f, metal, poly(8, 3, 3, -8, 0, 22), 1.1, 3, 0);
  // (what it has caught: two helmets in the dark of it)
  const g = frame(0, 3, -6), R = (v: number, u: number): P2 => { const w = 5.4 + 8.4 * Math.sin(Math.min(1, v * 1.16) * Math.PI * 0.62); return [u * w + 2.6 * (1 - v), 15.4 + u * 2.6 * (1 - v) - v * 29 - (1 - u * u) * 4 * v]; };
  const edge: P2[] = [...Array.from({ length: 9 }, (_, i) => R(i / 8, -1)), ...Array.from({ length: 5 }, (_, i) => R(1, -1 + ((i + 1) * 2) / 6)), ...Array.from({ length: 9 }, (_, i) => R(1 - i / 8, 1))];
  s.tone(g, s.told(INK), edge, 0, 3.2, 'dark');
  for (const [x, y, k] of [[-4, -4, 1], [5.4, -9.4, 1.1]]) { const e = frame(k > 1 ? -24 : 16, 3 + x, -6 + y, 0, k); s.plate(e, s.metal(BRONZE, { gain: 1.4 }), [[-5, -4], [-5.4, 1], [-3, 5], [1, 6], [4.4, 4], [5.4, 0], [5, -4], [2, -2], [-2, -2]], 1.6, 3.5, 3.3); }
  // the cords: each from the sword down to the rim, hanging as it is pulled, and the other way across
  const line = (P: P2[], t: number, z: number, w = 0.6): void => { for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = frame((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, 3 + a[0], -6 + a[1]); s.tone(e, cord, [[-0.3, w], [l + 0.3, w], [l + 0.3, -w], [-0.3, -w]], t, z, 'cord'); } };
  for (const way of [1, -1]) for (let k = -5; k <= 5; k++) { const P: P2[] = []; for (let i = 0; i <= 12; i++) { const v = i / 12, u = k * 0.4 + way * (v - 0.5) * 1.9; if (Math.abs(u) <= 1) P.push(R(v, u)); } if (P.length > 1) line(P, way > 0 ? 5 : 3, way > 0 ? 4.2 : 4); }
  line(edge, 4, 4.4, 0.9);
  for (const u of [-1, -0.5, 0, 0.5, 1]) { const q = R(1, u); s.plate(g, lead, poly(8, 2.2, 2.2, q[0], q[1], 22), 0.9, 6.4, 4.6); }
}

/** TO THE DEATH: a sword and an iron collar with spikes on it, one chain from the one to the other. */
function tothedeath(s: Smith): void {
  const f = frame(66, -12.4, -4), iron = s.metal(IRON, { gain: 2 }), metal = s.metal(GUN, { gain: 1.9 }), red = s.told(RED), ring = s.metal(SILVER, { gain: 1.6 });
  blade(s, f, [[4, 3.2], [18, 3.6], [27, 0]], [[4, -3.2], [18, -3.6], [27, 0]], [[4, 0], [18, 0.1], [27, 0]], STEEL, [5, 2, 6], 1);
  s.tone(f, red, [[5, 0.9], [16, 0.8], [19, 0], [16, -0.8], [5, -0.9]], 3, 1.3, 'groove');
  grip(s, f, -7, 2, 2, DARKHIDE);
  s.plate(f, metal, [[1, 6.6], [4.4, 7.6], [5, 0], [4.4, -7.6], [1, -6.6]], 1, 3.4, 0.4); s.plate(f, metal, poly(8, 2.7, 2.7, -8.6, 0, 22), 1.1, 3.2, 0);
  // the collar, seen a little from above: its inner far side, its near side broad, a spike on each plate of it
  const c: P2 = [8.6, 1.4], rx = 9.4, ry = 7, P = (a: number, k: number, d = 0): P2 => [c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k + d], N = 12, g = frame(0);
  for (let i = 0; i < N; i++) { const a = ((i * 30 - 15) * Math.PI) / 180, b = a + Math.PI / 6, m = (a + b) / 2, near = Math.sin(m) < 0.2; s.plate(g, iron, [P(a, 1, 2.2), P(b, 1, 2.2), P(b, near ? 1 : 0.94, -2.8), P(a, near ? 1 : 0.94, -2.8)], 0, near ? 6 : 1.6, near ? 5 : 0.6, near ? Math.cos(m) * -0.08 : -0.2); }
  for (let i = 0; i < 8; i++) { const m = ((i * 45 + 22) * Math.PI) / 180, q = P(m, 1, -0.3), near = Math.sin(m) < 0.2, e = frame((Math.atan2(Math.sin(m) * ry, Math.cos(m) * rx) * 180) / Math.PI, q[0], q[1]); s.plate(e, metal, [[-0.6, 2.1], [5.4, 0], [-0.6, -2.1]], 0.8, near ? 8.4 : 1.4, near ? 6 : 0); }
  // the chain: from the pommel down, along, and up to the collar
  links(s, ring, [[-15.8, -12.6], [-13.6, -17.2], [-8.4, -19.4], [-2.8, -19], [2.4, -17], [6, -13], [8, -8.4]], 2.5);
}

/** UPROAR: a roaring lion of bronze, its mane wide, and the blade comes out of its jaws. */
function uproar(s: Smith): void {
  const mane = s.metal(BRONZE, { gain: 1.5, lift: 0.02 }), gold = s.metal(GOLD, { gain: 1.7 }), dark = s.told(INK), lit = s.told(LIGHT, true), bone = s.told(BONE), h = frame(0, 0, 5);
  const up = frame(90, 0, 5); grip(s, up, 11, 17.6, 2.3, RED); s.plate(up, gold, poly(8, 3, 3, 19, 0, 22), 1.1, 3, 0);
  // the mane: a far round of locks and a near one
  for (const [n, r, w, z, d, o] of [[11, 16.6, 4.6, 1.6, -0.1, 0], [10, 13.2, 4.2, 3, 0.04, 17]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * 360 + o; if (a > 244 && a < 296) continue; s.plate(frame(a, 0, 5), mane, [[5, w], [r - 3, w * 0.72], [r, -0.8], [r - 4, -w * 0.8], [5, -w]], 1.3, z, z - 2, d); }
  s.plate(h, gold, [[-9.4, 2], [-8, 7.4], [-3.4, 9.6], [3.4, 9.6], [8, 7.4], [9.4, 2], [8, -5], [5.4, -9.6], [-5.4, -9.6], [-8, -5]], 2.4, 6.6, 2);
  for (const g of [1, -1]) {
    s.plate(h, gold, mirror([[6, 8], [9, 12.4], [11.8, 8.6], [9, 4.6]], g), 1.1, 5.4, 2);
    s.plate(h, gold, mirror([[1.4, 6], [7.4, 7.4], [8, 5.4], [2, 3.4]], g), 0.7, 8, 6.4, 0.05);
    s.tone(h, dark, mirror([[2, 4], [7.4, 5.4], [6.6, 2], [3.4, 1.4]], g), 0, 7, 'eye'); s.tone(h, lit, mirror([[3.4, 3.7], [6.4, 4.6], [5.9, 2.6], [4.2, 2.2]], g), 4, 7.3, 'eye');
  }
  s.plate(h, gold, [[-1.8, 5], [1.8, 5], [3.4, -0.4], [0, -2.2], [-3.4, -0.4]], 1, 9.4, 6.6, 0.07); s.tone(h, dark, [[-2.6, 0], [2.6, 0], [0, -2]], 0, 9.7, 'nose');
  s.tone(h, dark, [[-6.6, -2.6], [0, -2], [6.6, -2.6], [5.6, -10], [-5.6, -10]], 0, 7.4, 'jaws');
  // the blade, down between the fangs
  blade(s, frame(-90, 0, 5), [[3.6, 3.2], [16, 3.8], [25, 0]], [[3.6, -3.2], [16, -3.8], [25, 0]], [[3.6, 0], [16, -0.1], [25, 0]], STEEL, [5, 2, 6], 7.6);
  for (const g of [1, -1]) { s.tone(h, bone, mirror([[3.4, -2], [6.4, -2], [5.2, -7.6]], g), g > 0 ? 5 : 6, 8.8, 'fang'); }
}

/** LAUREL WREATH: two boughs of gold leaves, tied below with red, open above; the youngest leaves lit. */
function laurelwreath(s: Smith): void {
  const gold = s.metal(GOLD, { gain: 1.7 }), lit = s.told(LIGHT, true), red = s.mat(RED), R = 13.4;
  for (const g of [1, -1]) {
    for (let i = 0; i < 8; i++) {
      const a = ((-82 + i * 19.6) * Math.PI) / 180, x = Math.cos(a) * R * g, y = Math.sin(a) * R * 1.02, way = (Math.atan2(Math.cos(a), -Math.sin(a) * g) * 180) / Math.PI, top = i > 5;
      for (const o of [1, -1]) {
        const f = frame(way + o * 30 * 1, x, y, o > 0 ? 2 : 1), L = 8.4 - i * 0.22, P: P2[] = [[-0.6, 0], [2.6, 2.3], [5.4, 1.9], [L, 0], [5.4, -1.9], [2.6, -2.3]];
        if (top) { s.tone(f, lit, [P[0], P[1], P[2], P[3]], o > 0 ? 5 : 4, 2, 'leaf'); s.tone(f, lit, [P[0], P[3], P[4], P[5]], 2, 2, 'leaf'); } else { s.plate(f, gold, P, 1.5, 2.6, 0, o * 0.05); }
      }
    }
  }
  const f = frame(0, 0, -13.4);
  for (const g of [1, -1]) s.plate(f, red, mirror([[0.4, 1.6], [4.4, 0], [6.8, -6.4], [4.4, -5.2], [2.6, -7.4], [0, -1.4]], g), 0.7, 6, 3.4);
  s.plate(f, red, [[-2.9, 2.6], [2.9, 2.6], [3.2, -2], [-3.2, -2]], 1, 7.6, 4);
}

/** SAND SANDALS: a soldier's sandal seen from the side, open at the toe, its thongs to the ankle, sand flying off its heel. */
function sandsandals(s: Smith): void {
  const f = frame(8, 4, -3), hide = s.mat(LEATHER, { gain: 1.8 }), sole = s.mat(OAK, { gain: 1.7 }), brass = s.metal(BRASS), sand = s.told(GOLD), skin = s.told(DARKHIDE);
  s.tone(f, skin, [[-9, 13], [1.4, 13], [2.6, 3], [9, -3.4], [13, -8.6], [-10, -8.6], [-10, 0]], 0, 0.4, 'in');
  // the sole: thick, nailed, turned up a little before
  s.plate(f, sole, [[-12, -7.6], [6, -8], [17, -6.6], [18.4, -8.6], [15, -12.4], [-10.4, -12.4], [-12.6, -10.6]], 1.1, 4, 0);
  for (let i = 0; i < 6; i++) s.tone(f, s.told(STEEL), poly(4, 1.1, 1.3, -8.4 + i * 4.4, -13.2), 5, 4.4, 'nail');
  const thong = (x0: number, y0: number, x1: number, y1: number, w = 1.1, z = 4.6): void => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), q = f.P(x0, y0), c = (8 * Math.PI) / 180; void q; s.plate(frame((a * 180) / Math.PI + 8, 4 + x0 * Math.cos(c) - y0 * Math.sin(c), -3 + x0 * Math.sin(c) + y0 * Math.cos(c)), hide, [[-0.6, w], [l + 0.6, w], [l + 0.6, -w], [-0.6, -w]], 0.6, z, 2.4, 0.03); };
  // the heel's cup; up the back; down the front to between the toes
  s.plate(f, hide, [[-12, -7.8], [-3.6, -7.8], [-6, -3.4], [-10.8, 0.6]], 0.9, 4.2, 0.6); thong(-10.4, 0, -9.4, 14, 1.2); thong(1.2, 14, 2.4, 3.4, 1.2); thong(2.4, 3.4, 13.4, -7, 1.3);
  // across: three round the ankle, three down the foot
  thong(-10, 12.4, 1.4, 12.8, 1.3, 5.4); thong(-10.2, 7, 1.8, 7.8, 1.1, 5.4); thong(-10.4, 1.4, 2.2, 3, 1.1, 5.4); thong(-3.4, -7.4, 4.6, 1, 1.1, 5); thong(3, -7.6, 8.6, -2.6, 1.1, 5); thong(8.4, -7.6, 11.8, -5.4, 1, 5);
  s.plate(f, brass, poly(6, 2, 2, 1.4, 12.8), 0.6, 7, 5.4);
  // the sand: torn off the heel, thick low down and thin above, single grains out of it
  for (const [a, L, w, t] of [[172, 11, 3, 3], [156, 8, 2.6, 4]] as const) s.tone(frame(a, -7.4, -16), sand, [[0, 0.6], [L * 0.5, w * 0.5], [L, 0.2], [L * 0.6, -w * 0.4], [0, -0.8]], t, 1 + t * 0.1, 'sand');
  const g = frame(0, -11, -14); for (const [x, y, r, t] of [[-1, 4, 1.3, 5], [-4.4, 2.6, 1.5, 4], [-7.4, 5.4, 1.2, 5], [-3, 8, 1.1, 5], [-8.6, 1.4, 1.3, 3], [-6, 10.4, 1, 4], [-10.4, 8.4, 1, 5], [-1, 11.6, 0.9, 4]] as const) s.tone(g, sand, poly(4, r, r, x, y), t, 2, 'grain');
}

/** LUCKY SASH: a red sash tied in a broad knot, its ends hanging, a worn coin of the arena on it. */
function luckysash(s: Smith): void {
  const f = frame(0, 0, 4), red = s.mat(RED, { gain: 1.7 }), gold = s.metal(GOLD, { gain: 1.7 }), fold = s.told(RED);
  s.plate(f, red, [[-18, 5.6], [-9, 2.6], [0, 1.6], [9, 2.6], [18, 5.6], [18.6, -2], [9, -5], [0, -6], [-9, -5], [-18.6, -2]], 1.4, 4, 0);
  for (const g of [1, -1]) { s.tone(f, fold, mirror([[5, 0], [17.6, 2.6], [17.8, 1.4], [5, -1.4]], g), 1, 4.2, 'fold'); s.tone(f, fold, mirror([[6, -2.6], [17.6, 0], [17.7, -0.8], [6, -3.6]], g), 2, 4.2, 'fold'); }
  // the ends, one longer
  for (const [P, z] of [[[[-3, -3], [2, -3], [-2, -19], [-9.6, -17]], 5], [[[-1, -3], [4.6, -3], [11.4, -14], [4.6, -16.4]], 6]] as const) s.plate(f, red, P as unknown as P2[], 1, z, z - 3);
  for (const [x, y, a] of [[-8.6, -17.6, -106], [-6.2, -18.4, -104], [-3.6, -19, -102], [5.2, -16.2, -64], [7.8, -15.4, -62], [10.4, -14.4, -60]] as const) s.plate(frame(a, x, 4 + y), gold, [[0, 1], [4.4, 1.2], [4.4, -1.2], [0, -1]], 0.4, 7, 5);
  // the knot
  s.plate(f, red, [[-6.6, 2.4], [-2, 5.4], [4, 4.6], [7, 0], [5, -5.4], [-1.6, -7], [-6.8, -4]], 2.2, 9.4, 4, 0.05);
  s.plate(f, gold, poly(10, 4.9, 4.9, 0.2, -0.8, 18), 0.9, 11.6, 9); s.tone(f, s.told(BRONZE), poly(10, 3.4, 3.4, 0.2, -0.8, 18), 2, 11.9, 'coin');
  s.tone(f, s.told(GOLD), [[-0.5, -3.6], [0.9, -3.6], [0.9, 2], [-0.5, 2]], 5, 12.2, 'mark'); s.tone(f, s.told(GOLD), [[-2.3, 1.9], [-1.3, 1.9], [-1.3, 0], [1.7, 0], [1.7, 1.9], [2.7, 1.9], [2.7, -1], [-2.3, -1]], 5, 12.2, 'mark');
}

// --- THE CANNONEER'S

/** A cannon along its frame from -18 (the tiller's end) to 17 (the lip): the iron, its hoops, its black mouth with the match in it. */
function cannon(s: Smith, f: Frame, iron: number, trim: number, o: { k?: number; lip?: number; hoops?: readonly number[]; tiller?: Ramp7; open?: boolean } = {}): void {
  const k = o.k ?? 1, lip = (o.lip ?? 8) * k;
  turnedOn(s, f, s.mat(o.tiller ?? CORD), [[-19, 1.6], [-18, 2.4], [-11, 2.4]]);
  turnedOn(s, f, iron, [[-12, 3 * k], [-10.6, 6 * k], [-7.6, 7.4 * k], [0, 6.9 * k], [9, 5.9 * k], [13.4, 6.6 * k]]);
  for (const h of o.hoops ?? [-6, 4]) turnedOn(s, f, trim, [[h - 1.4, 7 * k], [h - 1.2, 8 * k], [h + 1.2, 8 * k], [h + 1.4, 7 * k]]);
  turnedOn(s, f, trim, [[12.6, 6.4 * k], [14, lip], [17, lip * 1.06], [17.4, lip * 0.8]]);
  if (o.open === false) return;
}

/** A mouth looking a little this way at the end of a cannon: an oval rim, the black in it, the light at its bottom. */
function muzzle(s: Smith, x: number, y: number, deg: number, rx: number, ry: number, trim: number, z = 10, glow = true): Frame {
  const f = frame(deg, x, y);
  s.plate(f, trim, poly(14, rx, ry), 0.8, z + 1, z - 2); s.tone(f, s.told(INK), poly(14, rx * 0.76, ry * 0.78), 0, z + 1.4, 'bore');
  if (glow) s.tone(f, s.told(LIGHT, true), poly(8, rx * 0.3, ry * 0.34, -rx * 0.12, 0), 3, z + 1.7, 'match');
  return f;
}

/** BEAR HUG: a cannon with the head of a bear: its jaws are the muzzle, its two paws hold it from below. */
function bearhug(s: Smith): void {
  const f = frame(40, -3.4, -4.4), iron = s.metal(GUN, { gain: 1.7, lift: -0.27 }), brass = s.metal(BRASS), fur = s.mat(FUR, { gain: 1.8 }), tan = s.mat(CORD, { gain: 1.7 }), claw = s.told(BONE), dark = s.told(INK);
  turnedOn(s, f, s.mat(CORD), [[-22, 1.8], [-21, 2.6], [-16, 2.6]]); turnedOn(s, f, iron, [[-17, 4], [-15.4, 7.8], [-11, 9], [2, 8.6], [10, 8]], 12); for (const q of [-12.6, 3]) turnedOn(s, f, brass, [[q - 1.3, 8.4], [q - 1.2, 10], [q + 1.2, 10], [q + 1.3, 8.4]], 12);
  // the head, looking this way: ears, brow, the broad ring of its jaws
  const h = frame(-6, 8, 7.4, 0, 0.84);
  for (const g of [1, -1]) { s.plate(h, fur, mirror(poly(9, 4.4, 4.4, 9, 9.4), g), 1.2, 8, 4); s.plate(h, tan, mirror(poly(7, 2.3, 2.3, 8.8, 9), g), 0.5, 8.8, 7.6, -0.08); }
  s.plate(h, fur, [[-13, 1], [-11, 7.6], [-5, 11.8], [5, 11.8], [11, 7.6], [13, 1], [12, -6], [7, -11.4], [-7, -11.4], [-12, -6]], 2.8, 10, 4);
  s.plate(h, brass, poly(14, 8.4, 7.6, 0, -3), 1.1, 13, 9); s.tone(h, dark, poly(14, 6.6, 5.9, 0, -3), 0, 13.3, 'bore'); s.tone(h, s.told(GUN), [[-4.6, -4.8], [0, -3.4], [4.6, -4.8], [3, -7.4], [-3, -7.4]], 1, 13.4, 'deep');
  for (const g of [1, -1]) { s.tone(h, claw, mirror([[2.4, 2.8], [4.9, 1.2], [3.2, -1.6]], g), 6, 13.8, 'fang'); s.tone(h, claw, mirror([[2, -8.8], [4.4, -7.4], [2.9, -5.2]], g), 5, 13.8, 'fang'); s.tone(h, dark, mirror([[3.6, 7.6], [7.4, 6.8], [6.6, 4.8], [4, 5.2]], g), 0, 10.4, 'eye'); s.tone(h, s.told(GOLD), mirror([[4.6, 6.8], [6.4, 6.4], [5.8, 5.4], [4.7, 5.6]], g), 5, 10.7, 'eye'); }
  s.plate(h, s.mat(DARKHIDE), [[-3, 8], [3, 8], [2.2, 4.8], [-2.2, 4.8]], 0.9, 14, 10.4);
  // the paws, one from above and one from below, clasped over the iron
  for (const [u, g] of [[-6.6, 1], [-2, -1]] as const) { const p = frame(40, -3.4, -4.4); s.plate(p, fur, flip([[u - 3.4, 12.4], [u - 4, 6], [u - 3.8, 1], [u - 2, -1.4], [u + 2.4, -1.4], [u + 4.2, 1], [u + 4.2, 6], [u + 3.6, 12.4], [u, 14]], g), 1.6, 15.4, 11, g > 0 ? 0.05 : -0.04); for (const v of [-2.9, -0.9, 1.1, 3.1]) s.tone(p, claw, flip([[u + v - 0.95, -0.6], [u + v + 0.95, -0.6], [u + v + 0.2, -5.4]], g), g > 0 ? 6 : 5, 15.8, 'claw'); }
}

/** LEAKY KEG: a cannon whose breech is a powder keg with a stave stove in; black powder runs out of it and away along the floor, lit at its end. */
function leakykeg(s: Smith): void {
  const f = frame(24, -3.4, 4.4), iron = s.metal(GUN, { gain: 1.7, lift: -0.26 }), hoop = s.metal(IRON, { gain: 1.9 }), oak = s.b.stuff({ ramp: OAK, gain: 1.6, lift: -0.04, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0.5 });
  turnedOn(s, f, oak, [[-15.4, 8], [-9, 11], [-5, 11.6], [-1, 11], [5.4, 8]], 12);
  for (const h of [-12.6, 2.6]) turnedOn(s, f, hoop, [[h - 1.5, 9], [h - 1.4, 10.6], [h + 1.4, 10.6], [h + 1.5, 9]], 12);
  turnedOn(s, f, iron, [[5, 5.6], [10, 5.4], [12, 6.4], [13.4, 8], [16.4, 8.6], [16.8, 6.6]]); turnedOn(s, f, hoop, [[7, 5.6], [7.2, 6.8], [9, 6.8], [9.2, 5.6]]);
  muzzle(s, 11.8, 11.2, 24, 3.2, 8.2, iron, 9, false);
  for (const v of [-4.6, 0.6, 5.8]) s.tone(f, s.told(OAK), [[-11, v * 0.92 + 0.4], [-5, v + 0.4], [1, v * 0.92 + 0.4], [1, v * 0.92 - 0.4], [-5, v - 0.4], [-11, v * 0.92 - 0.4]], 1, 11.8, 'seam');
  // the hole: splinters round it
  const g = frame(0), dust = s.told(GUN), lit = s.told(LIGHT, true), ink = s.told(INK);
  s.tone(g, ink, [[-13.6, 0], [-11, 2.4], [-9.4, 1], [-6.4, 2.6], [-4.6, -1], [-5.8, -5], [-9, -4], [-12.4, -5]], 0, 12.4, 'hole');
  s.tone(g, s.told(OAK), [[-11, 2.4], [-9.4, 1], [-10, -2.4]], 5, 12.6, 'splinter'); s.tone(g, s.told(OAK), [[-6.4, 2.6], [-4.6, -1], [-7.6, -1.4]], 4, 12.6, 'splinter');
  // the powder: it falls in a loose stream that widens, a few grains of it alight
  s.tone(g, ink, [[-11.6, -3], [-6, -3], [-6.6, -8], [-7.4, -11], [-11.4, -11], [-12, -7]], 0, 12.8, 'runs');
  for (const [x, y, r, c] of [[-10.4, -5, 1, 3], [-8, -6, 1.1, 2], [-9.8, -8, 1, 4], [-7.6, -9, 1, 3], [-11, -11, 1.3, 2], [-8.6, -12, 1.4, 3], [-5.6, -13, 1.2, 2], [-12.4, -14, 1.3, 3], [-9.6, -15.4, 1.3, 2], [-6.6, -16.4, 1.4, 3], [-3.4, -16, 1.1, 2], [-14, -17.4, 1.2, 2], [-11.2, -18.6, 1.3, 3], [-7.8, -19.6, 1.2, 2], [-4.4, -19.4, 1.2, 3], [-1, -18.8, 1, 2]] as const) s.tone(g, dust, poly(5, r, r, x, y), c, 13, 'grain');
  for (const [x, y] of [[-13, -11], [-7, -13.8], [-2.4, -13.4], [-9.6, -20.6]]) s.tone(g, lit, poly(4, 1.3, 1.3, x, y), 5, 13.4, 'spark');
}

/** BIG MOUTH: a stub of a cannon, all mouth, iron teeth round it, a keg stuck in its throat. */
function bigmouth(s: Smith): void {
  const f = frame(40, -3, -3), iron = s.metal(GUN, { gain: 1.7, lift: -0.27 }), brass = s.metal(BRASS), teeth = s.metal(SILVER, { gain: 1.7 });
  turnedOn(s, f, s.mat(CORD), [[-17, 1.6], [-16, 2.4], [-10, 2.4]]);
  turnedOn(s, f, iron, [[-11, 3.4], [-9.6, 6.4], [-5, 7.4], [0, 8.4], [6, 12.6]], 12); turnedOn(s, f, brass, [[-5.4, 7], [-5.2, 8.6], [-2.6, 9], [-2.4, 7.6]], 12);
  const c: P2 = [3.8, 3.8], m = frame(40, c[0], c[1]);
  s.plate(m, brass, poly(16, 9.6, 14.4), 1.2, 15, 9); s.tone(m, s.told(INK), poly(16, 7.8, 12), 0, 15.3, 'throat');
  // the keg in it: its lid, one hoop round it, the fuse
  const k = frame(40, c[0] - 0.6, c[1] - 0.5); s.plate(k, s.metal(IRON, { gain: 1.9 }), poly(14, 5.4, 7.6), 0.6, 16.2, 15.4); s.plate(k, s.mat(OAK, { gain: 1.7 }), poly(14, 4.5, 6.4), 0.5, 17, 15.6);
  for (const v of [-2.6, 0, 2.6]) s.tone(k, s.told(OAK), [[-3.6, v + 0.3], [3.6, v + 0.3], [3.6, v - 0.3], [-3.6, v - 0.3]], 1, 17.3, 'seam');
  const e = frame(0, c[0], c[1]); s.tone(e, s.told(CORD), [[-0.6, -0.6], [0.8, -0.6], [3, 2.8], [1.6, 3.4]], 5, 17.6, 'fuse'); s.tone(e, s.told(LIGHT, true), poly(6, 1.7, 1.7, 2.8, 4), 5, 17.9, 'spark');
  // the teeth, pointing in
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI + 0.2, p = (r: number, t: number): P2 => [Math.cos(t) * 8.8 * r, Math.sin(t) * 13.4 * r]; s.plate(m, teeth, [p(1.04, a - 0.17), p(1.04, a + 0.17), p(0.72, a)], 0.3, 18, 16.6); }
}

/** SWIVEL GUN: a stout iron gun in an iron fork, and round its foot the turn it takes, marked in light. */
function swivelgun(s: Smith): void {
  const f = frame(22, 0.6, 6), iron = s.metal(GUN, { gain: 1.7, lift: -0.27 }), brass = s.metal(BRASS), post = s.metal(IRON, { gain: 2.1 }), lit = s.told(LIGHT, true);
  cannon(s, f, iron, brass, { k: 1.04, lip: 9, hoops: [-8.6, 7.4] });
  muzzle(s, 16.4, 12.4, 22, 3.6, 8.8, brass, 10, false);
  // the fork: its two horns, the near one before the gun, the pin through it
  const g = frame(0, 0.6, 0);
  s.plate(g, post, [[-9, 10], [-6.4, 10.6], [-5.4, 2], [-2, -3.4], [-5, -5.4], [-8.6, -0.6]], 0.8, 3, 0, -0.08);
  s.plate(g, post, [[1.4, 8.4], [6, 7.6], [6.6, 0], [3.6, -6.6], [-3.4, -7], [-2, -3.6], [1.4, 0]], 1, 12, 8); s.plate(g, brass, poly(8, 2.6, 2.6, 3.8, 5.2, 22), 1, 14, 11);
  s.plate(g, post, [[-3.4, -5.4], [3.6, -5.4], [3, -12], [-3, -12]], 0.9, 8, 3); s.plate(g, brass, [[-4.6, -6], [4.8, -6], [4.8, -8.4], [-4.6, -8.4]], 0.8, 13, 9);
  s.plate(g, post, [[-5, -11], [5, -11], [8.4, -15.4], [-8.4, -15.4]], 1, 9, 4);
  const P = (a: number, r: number): P2 => [Math.cos(a) * 17 * r, -13.4 + Math.sin(a) * 5 * r], A = (i: number): number => ((130 + i * 13.4) * Math.PI) / 180;
  for (let i = 0; i < 20; i++) { const a = A(i), b = A(i + 1), w = 0.05 + i * 0.006; s.tone(g, lit, [P(a, 1 + w), P(b, 1 + w), P(b, 1 - w), P(a, 1 - w)], i > 12 ? 5 : i > 6 ? 4 : 3, Math.sin(a) < 0 ? 10 : 0, 'turn'); }
  const e = P(A(20), 1); s.tone(g, lit, [[e[0] + 3.4, e[1] - 2], [e[0] - 4, e[1] - 0.6], [e[0] - 0.6, e[1] + 5]], 6, 1.4, 'head');
}

/** GHOST SHIP: a cannon of pale drowned planks, three lit ports in its side, a mast on it with a torn sail. */
function ghostship(s: Smith): void {
  const f = frame(14, -1, -8), hull = s.b.stuff({ ramp: GHOST, gain: 1.5, lift: -0.1, steps: [0, 1, 2, 2, 3, 4, 5], seam: 0.5, whole: 4, takes: 0.5 }), trim = s.metal(SILVER, { gain: 1.6 }), sail = s.told(GHOST), dark = s.told(INK), lit = s.told(LIGHT, true);
  // the hull a cannon: high at its stern, its mouth the bow
  s.plate(f, hull, [[-18, 9], [-12, 8.4], [-10.6, 5], [6, 4.4], [13, 5.4], [14, -5.4], [6, -6.4], [-8, -8], [-15, -5]], 2, 7, 0);
  for (const v of [2.4, -0.8, -4]) s.tone(f, sail, [[-14.6, v + 0.4], [12, v * 0.86 + 0.4], [12, v * 0.86 - 0.3], [-14.6, v - 0.3]], 1, 7.2, 'plank');
  for (const u of [-10, -3.6, 2.8]) { s.tone(f, dark, [[u - 2, 1.9], [u + 2, 1.9], [u + 2, -2.5], [u - 2, -2.5]], 0, 7.4, 'port'); s.tone(f, lit, poly(6, 1.3, 1.3, u, -0.4), 4, 7.7, 'light'); }
  turnedOn(s, f, trim, [[8.6, 6.2], [8.8, 7.2], [10.8, 7.2], [11, 6.2]]); turnedOn(s, f, trim, [[13, 6], [14, 7.6], [16.4, 7.8]]);
  muzzle(s, 15.4, -4, 14, 3, 7.4, trim, 9);
  // the mast, its yard, the sail torn below
  const g = frame(0, -3.4, -2);
  s.plate(g, trim, [[-1, 0], [1, 0], [0.8, 23], [-0.8, 23]], 0.5, 1.4, -1);
  s.tone(g, sail, [[-10.4, 20], [9.4, 21.4], [11, 13], [9.4, 6.4], [6.6, 9], [4.4, 3.4], [1, 7.4], [-2.4, 2.6], [-5, 7], [-9, 3.4], [-8.6, 11]], 4, 2, 'sail');
  s.tone(g, sail, [[-10.4, 20], [-2, 20.6], [-4, 13], [-5, 7], [-9, 3.4], [-8.6, 11]], 5, 2.2, 'sail'); s.tone(g, sail, [[6, 21], [9.4, 21.4], [11, 13], [9.4, 6.4], [6.6, 9], [7.4, 15]], 3, 2.2, 'sail');
  s.tone(g, dark, [[1, 16.4], [4.6, 14], [3.6, 11.4], [1.6, 12.6]], 0, 2.5, 'tear');
  s.plate(g, trim, [[-11.4, 21], [10.4, 22.4], [10.4, 20.6], [-11.4, 19.2]], 0.4, 3.4, 2.4);
}

/** NINEPINS: a low cannon, and come out of its mouth one great iron ball, scarred, the floor scored behind it. */
function ninepins(s: Smith): void {
  const f = frame(26, -6, 5), iron = s.metal(GUN, { gain: 1.7, lift: -0.27 }), brass = s.metal(BRASS), ball = s.metal(ramp7('#0a0a1c', '#1c1d38', '#343654', '#555876', '#8084a0', '#b6bccc', '#f4f8fa'), { gain: 1.9, lift: -0.16 }), lit = s.told(LIGHT, true);
  cannon(s, f, iron, brass, { k: 0.96, lip: 9, hoops: [-7, 4] });
  muzzle(s, 9, 12.4, 26, 3.6, 8.6, brass, 9, false);
  const c: P2 = [8, -7.4], g = frame(0, c[0], c[1]), r = 11.6;
  s.plate(g, ball, poly(18, r, r, 0, 0, 10), 2, 13, 9); s.plate(g, ball, poly(18, r * 0.84, r * 0.84, 0, 0, 10), 2.4, 15.8, 13); s.plate(g, ball, poly(12, r * 0.62, r * 0.62, 0, 0, 15), 3, 17.4, 15.8);
  // (the seam it was cast with, and one long scar)
  const S = Array.from({ length: 9 }, (_, i): P2 => { const a = ((-64 + i * 16) * Math.PI) / 180; return [Math.sin(a) * r * 0.96, -2.4 - Math.cos(a) * 4.4]; });
  for (let i = 0; i + 1 < S.length; i++) s.tone(g, s.told(IRON), [[S[i][0], S[i][1] + 0.6], [S[i + 1][0], S[i + 1][1] + 0.6], [S[i + 1][0], S[i + 1][1] - 0.6], [S[i][0], S[i][1] - 0.6]], 1, 18, 'seam');
  s.tone(g, s.told(SILVER), [[-6.6, 3.4], [-3.4, 7.2], [-1.4, 6.8], [-5, 2.8]], 6, 18.2, 'shine'); s.tone(g, s.told(IRON), [[2, 6.4], [6.4, 1.6], [5.6, 1.4], [1.4, 5.8]], 1, 18.2, 'scar');
  for (const [y, x0, t] of [[-7.4, -20, 4], [-10.4, -25, 5], [-4.4, -15, 3]] as const) s.tone(g, lit, [[x0, y], [-8, y + 0.9], [-7.4, y - 0.9]], t, 8, 'score');
}

/** SLOW MATCH: a ring of cord wound round and round, its end standing up and glowing. */
function slowmatch(s: Smith): void {
  const cord = s.b.stuff({ ramp: CORD, gain: 1.7, lift: -0.06, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.5, whole: 4, takes: 0.5 }), brass = s.metal(BRASS), lit = s.told(LIGHT, true), smoke = s.told(SILVER);
  const c: P2 = [0, -5.6], r = 11, n = 20;
  // (the cord: short slanting turns, one over the next)
  for (let i = 0; i < n; i++) { const a = (i / n) * 360, g = frame(a, c[0], c[1]); s.plate(g, cord, [[r - 2.8, -2.6], [r + 2.6, -0.8], [r + 2.8, 1.7], [r - 2.6, 0.2]], 0.9, 4 + (i % 2) * 0.5, 0, Math.sin((a * Math.PI) / 180) * 0.08 * (i % 2 ? 1 : 0.4)); }
  // the clasp, and the match out of it
  const t = frame(0, 0, r + c[1]);
  s.plate(t, brass, [[-5.4, 1.8], [-3.4, 3.8], [3.4, 3.8], [5.4, 1.8], [4.8, -3.6], [-4.8, -3.6]], 1.2, 8, 3);
  const P: P2[] = [[0, 3], [1.6, 6], [0.4, 9.4], [-2, 12]];
  for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0), g = frame((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, x0, y0 + r + c[1]); s.plate(g, cord, [[-0.5, 1.8], [l + 0.5, 1.8], [l + 0.5, -1.8], [-0.5, -1.8]], 0.8, 6.4, 4, i % 2 ? 0.08 : -0.02); }
  const e = frame(0, -2.6, r + c[1] + 13);
  s.tone(e, lit, [[-3, 0.4], [-1.6, 3], [0, 6.6], [1.8, 3.2], [3, 0], [1.6, -2], [-1.6, -2]], 3, 7, 'fire'); s.tone(e, lit, [[-1.5, 0.4], [0, 3.6], [1.5, 0.2], [0, -1.2]], 6, 7.4, 'fire');
  void smoke;
}

/** SCORCHED COAT: a captain's heavy coat, buttoned shut, high of collar, burnt ragged below, sparks still in the cloth. */
function scorchedcoat(s: Smith): void {
  const f = frame(0, 0, 1), cloth = s.mat(EMBER_COAT, { gain: 1.9 }), gold = s.metal(GOLD, { gain: 1.7 }), char = s.told(INK), lit = s.told(LIGHT, true), red = s.mat(RED, { gain: 1.6 });
  // the sleeves, held a little off
  for (const g of [1, -1]) { s.plate(f, cloth, mirror([[7, 12.6], [12, 11], [17.4, -1], [18.6, -7], [12.4, -8.4], [10.6, -2], [7, 4]], g), 1.5, 4, 0, g > 0 ? -0.06 : 0.02); s.plate(f, red, mirror([[12, -4.6], [18.8, -3], [19.6, -8.4], [12, -10]], g), 1, 6, 3); s.plate(f, gold, mirror([[6, 14], [12.6, 12.4], [14.4, 8.8], [7, 10.6]], g), 0.9, 8, 5); }
  // the body: one broad bell, its hem burnt away in tongues
  s.plate(f, cloth, [[-8.4, 13.4], [8.4, 13.4], [9.4, 4], [8, -1], [12, -12], [10.4, -16], [7.4, -13], [4.6, -18.6], [1.6, -14.4], [-2, -19], [-5, -14], [-8.4, -17.4], [-12, -12.6], [-8, -1], [-9.4, 4]], 2.2, 6.4, 0);
  s.tone(f, char, [[12, -12], [10.4, -16], [7.4, -13], [4.6, -18.6], [1.6, -14.4], [-2, -19], [-5, -14], [-8.4, -17.4], [-12, -12.6], [-9, -10.6], [-6, -12.4], [-3, -9.8], [0, -12.4], [3.4, -10], [6.4, -12], [9, -9.6]], 0, 6.7, 'char');
  for (const [x, y, r] of [[-9, -11.8, 1], [-3, -10.8, 1.2], [3.4, -11, 1.1], [8.8, -10.8, 1], [-6, -13.6, 0.8], [0.4, -13.8, 0.9]]) s.tone(f, lit, poly(5, r, r, x, y), 4, 7, 'spark');
  // (two holes burnt in it)
  for (const [x, y] of [[-5.4, -4.4], [6, 1.2]]) { s.tone(f, lit, poly(7, 2.3, 2.1, x, y), 2, 7, 'hole'); s.tone(f, char, poly(7, 1.6, 1.4, x, y), 0, 7.3, 'hole'); }
  // the collar, the front closed over with two rows of buttons, the belt
  s.plate(f, red, [[-7, 12], [-5, 18], [0, 15.6], [5, 18], [7, 12], [2.4, 9.4], [0, 11.4], [-2.4, 9.4]], 1, 9, 5);
  s.tone(f, char, [[-3, 15.4], [0, 14.6], [3, 15.4], [0, 11.8]], 0, 9.3, 'neck');
  s.tone(f, s.told(EMBER_COAT), [[2.6, 9], [3.4, 9], [4.4, -9], [3.4, -9]], 1, 7, 'seam');
  for (const y of [7, 3.2, -4.2, -8]) for (const x of [-1.8, 2]) s.plate(f, gold, poly(6, 1.15, 1.15, x, y), 0.4, 8.4, 6.6);
  s.plate(f, s.mat(LEATHER, { gain: 1.6 }), [[-9, 1], [9, 1], [8.8, -2.4], [-8.8, -2.4]], 0.7, 8, 5); s.plate(f, gold, [[-3, 1.8], [3, 1.8], [3, -3.2], [-3, -3.2]], 0.8, 9.4, 7); s.tone(f, char, [[-1.5, 0.3], [1.5, 0.3], [1.5, -1.7], [-1.5, -1.7]], 0, 9.7, 'buckle');
}

const U = (build: (s: Smith) => void): Thing => ({ rim: RIMS[3], build });
/** In the order of new_uniques.gd LAST. */
export const LAST_UNIQUES: Record<string, Thing> = {
  glold: U(oldfavourite), glhaul: U(heavyhaul), gldeath: U(tothedeath), gluproar: U(uproar), gllaurel: U(laurelwreath), glsand: U(sandsandals), glsash: U(luckysash),
  cabear: U(bearhug), caleaky: U(leakykeg), camouth: U(bigmouth), caswivel: U(swivelgun), caghost: U(ghostship), canine: U(ninepins), camatch: U(slowmatch), cacoat: U(scorchedcoat),
};
void [COAT, PALE, LEAF, spikes];
