// THE MILLRACE ANEW: floor 13, the bleaching fields (behind places_anew.gd, off), made with the prison's tool (art/solid/world.ts: a solid
// world, one light, every dot found along the eye's line). The map is the game's own; this file says what stands on it and what it is made of.
// Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and millrace_anew.gd.
//   WHAT IT IS: a fulling and bleaching mill. Every coat, flag and shop sign's cloth of the city is carted here, beaten under the hammers till no
//     colour is left in it, and hung out white. No paper anywhere.
//   THE LIGHT: the sun is low, BEHIND the linen: it comes toward the eye. So the sheets glow (world.ts `thin`), whoever stands behind one is a sharp
//     shadow on it (Godot's), and everything throws its long blue shadow toward us over gold stubble.
//   THE WAY: open fields and one line of washing; then more; before the hall, lanes of it. EVERY PIECE OF CLOTH IS IN ONE LIST, `LINES`, and
//     what shapes there are in another, `SHAPES`: change those and nothing else.
//   THE SIZES are the old look's, against the hero (docs/audit/2026-12-23/scale/THE_SCALE.md): setts, slates, planks, wheel, walls. A line of washing is one
//     and a half times as high as he is; only the great row and the last sheet are larger, that the two may be seen on them whole.
//   A SHEET IS NO WALL: it lifts for whoever comes near, and stays up while there is a fight (its steps: the first SWAYS hang, the rest fly up).
//   THE WATER runs by its colours alone: a dot of it says at which of nine beats it is, and Godot moves the colours on (`FLOWS`).
import * as A from './solid/world';
import { isFloor } from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
type Dir = 'x' | 'y';
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const fr = (v: number): number => v - Math.floor(v);

export const STUB = 0, EARTH = 1, CORN = 2, LINEN = 3, WOOD = 4, STONE = 5, LEAF = 6, MADDER = 7, WOAD = 8, WELD = 9, MOSSY = 10, SLATE = 11, IRON = 12, LIME = 13, FIRE = 14, RUN = 15, RUND = 16, RED = 17, REDD = 18, YEL = 19, YELD = 20;
/** Nine tones a stuff: blue violet where the sun does not come, gold where it does. */
const RAMPS: RGB[][] = [
  /* stubble */ [[34, 32, 66], [46, 44, 84], [62, 58, 101], [86, 74, 112], [104, 85, 108], [138, 108, 94], [186, 145, 84], [218, 174, 94], [246, 214, 138]],
  /* earth   */ [[32, 26, 54], [44, 36, 70], [60, 48, 82], [80, 62, 88], [98, 74, 90], [118, 88, 86], [150, 112, 86], [180, 140, 98], [216, 182, 132]],
  /* corn    */ [[38, 28, 52], [56, 40, 66], [82, 56, 72], [114, 78, 70], [152, 106, 64], [190, 138, 62], [224, 172, 74], [246, 206, 104], [255, 234, 158]],
  /* linen   */ [[78, 62, 108], [104, 80, 124], [138, 100, 134], [178, 124, 134], [214, 152, 128], [240, 186, 132], [252, 216, 156], [255, 236, 194], [255, 250, 230]],
  /* wood    */ [[28, 22, 48], [42, 32, 62], [60, 44, 72], [82, 58, 76], [108, 76, 78], [140, 100, 82], [178, 134, 98], [212, 174, 128], [240, 214, 174]],
  /* stone   */ [[36, 34, 66], [50, 48, 84], [68, 66, 102], [90, 86, 118], [114, 108, 130], [132, 122, 134], [156, 144, 142], [190, 174, 158], [240, 226, 196]],
  /* leaf    */ [[24, 34, 54], [32, 48, 64], [42, 64, 72], [58, 84, 76], [82, 106, 76], [114, 130, 74], [152, 156, 80], [194, 186, 104], [230, 220, 150]],
  /* madder  */ [[46, 20, 52], [70, 26, 60], [100, 34, 64], [132, 44, 64], [164, 60, 62], [194, 84, 66], [220, 118, 82], [238, 158, 112], [250, 204, 160]],
  /* woad    */ [[24, 26, 66], [32, 38, 90], [42, 54, 114], [54, 74, 138], [70, 98, 158], [96, 128, 176], [132, 160, 190], [174, 192, 200], [216, 222, 214]],
  /* weld    */ [[52, 36, 58], [78, 52, 64], [110, 74, 64], [146, 100, 60], [182, 130, 58], [212, 162, 64], [234, 192, 86], [248, 218, 126], [255, 240, 178]],
  /* mossy   */ [[24, 36, 58], [32, 52, 72], [40, 72, 84], [50, 94, 94], [68, 118, 104], [98, 142, 114], [136, 166, 128], [178, 192, 150], [216, 220, 186]],
  /* slate   */ [[30, 30, 62], [42, 42, 80], [56, 58, 98], [76, 76, 114], [100, 96, 126], [130, 122, 136], [166, 150, 146], [202, 184, 164], [236, 220, 194]],
  /* iron    */ [[24, 22, 48], [36, 34, 66], [50, 48, 84], [70, 66, 102], [94, 88, 118], [124, 114, 132], [162, 148, 150], [204, 188, 176], [244, 232, 212]],
  /* lime    */ [[58, 54, 94], [78, 72, 114], [100, 92, 132], [126, 114, 146], [154, 138, 154], [184, 164, 160], [214, 194, 172], [238, 222, 194], [252, 244, 222]],
  /* fire    */ [[96, 44, 44], [142, 66, 44], [190, 96, 44], [226, 132, 52], [248, 168, 72], [255, 200, 104], [255, 224, 146], [255, 240, 192], [255, 252, 232]],
  /* running water, by its beat: in the sun, in the shade; the same two for the red of the dye in it, and the yellow */
  ...['3a5490 34508a 2c4880 28427a 2e4c84 4668a0 7f9fbe fff0c4 a8b8c4', '222c62 202a5e 1d2658 1b2454 1f2a5c 2a3a70 3e5488 6f86ae 34487c', '8c3a48 843644 78303f 702c3c 7c3442 a04c50 cc8068 ffe2b4 d09a80', '4a2050 461e4c 401c48 3c1a46 44204c 5a2c58 78445e a87880 663a60', 'b48c40 ac863e 9e7a3a 967438 a48040 c8a050 e4c470 fff4cc e2cc88', '544058 503c56 4a3852 463450 4e3c54 665060 88706c b8a088 726062']
    .map((q) => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB)),
];
/** The water's stuffs: Godot moves each one's nine colours on. */
export const FLOWS = [RUN, RUND, RED, REDD, YEL, YELD];

// --- the cloth: what there is of it, and where ---
/** (widths and places by quarters of a tile: two sheets of one kind are then one picture, and are kept once)
 *  What hangs: how wide, how long, how low its foot is at a place along it (0 to 1; 1 its whole length), and where it begins at the sides. */
export const SHAPES: Record<string, { w: number; l: number; foot?: (t: number) => number; side?: (r: number) => number }> = {
  sheet: { w: 2.25, l: 2 },
  broad: { w: 3.25, l: 2.05 },
  /** (the great ones) */
  great: { w: 4, l: 2.8 },
  runner: { w: 1, l: 2 },
  /** (a shop's sign cloth or a flag, its foot cut in two) */
  flag: { w: 1.25, l: 1.8, foot: (t) => 0.72 + 0.56 * ab(t - 0.5) },
  /** (a coat, its sleeves hanging) */
  coat: { w: 1.5, l: 1.3, foot: (t) => (ab(t - 0.5) < 0.27 ? 1 : 0.62), side: (r) => (r > 0.5 && r < 0.62 ? 0.06 : 0) },
};
const HANGS = ['sheet', 'broad', 'sheet', 'runner', 'sheet', 'flag', 'broad', 'coat'];
/** A line of washing: where it begins, which way it runs, what hangs on it one after another. */
export type Line = { x: number; y: number; along: Dir; hangs: string[]; big?: boolean };
export let LINES: Line[] = [];
/** The last sheet of all, across the lane to the beating floor: the two stand behind it, and it is torn away. */
const LAST: Line = { x: 78.5, y: 37.5, along: 'x', hangs: ['great', 'great'], big: true };
const GREAT: Line = { x: 71.5, y: 52.5, along: 'x', hangs: ['great', 'great', 'great'], big: true };
/** Those laid by hand; the rest are dealt by `deal`, more and more of them toward the hall. */
const BY_HAND: Line[] = [
  // (the mill's own drying green: six short lines where the map has them)
  ...([[33, 28.5], [37, 28.5], [27, 31.5], [25, 34.5], [26, 37.5], [29, 40.5]] as const).map(([x, y], i) => ({ x, y, along: 'x' as Dir, hangs: ['sheet'] })),
  // (the first he sees, coming in)
  { x: 28.5, y: 100.5, along: 'x', hangs: ['broad', 'sheet'] },
  { x: 35.5, y: 104.5, along: 'x', hangs: ['sheet'] },
  // (behind the hall, whole rows; and the last sheet of all, before it)
  { x: 82.5, y: 16, along: 'x', hangs: ['broad', 'flag', 'broad'] },
  { x: 77.25, y: 20.5, along: 'y', hangs: ['broad', 'sheet'] },
  { x: 80, y: 12.5, along: 'x', hangs: ['sheet', 'broad', 'runner', 'sheet'] },
  // (the great row before the hall: here the two are seen best)
  GREAT,
  LAST,
];
const GAP = 0.25, topOf = (l: Line): number => (l.big ? 3.05 : 2.3);
export const SWAYS = 3, LIFTS = 4;
/** Where each piece begins along its line, and where its poles stand: every pole in the middle of a tile (which Godot then shuts), one after every second piece. */
export function spread(l: Line): { from: number[]; poles: number[]; long: number } {
  const from: number[] = [], poles = [0];
  let u = GAP;
  l.hangs.forEach((h, i) => { if (i && i % 2 === 0) { const c = Math.ceil(u); poles.push(c); u = c + GAP; } from.push(u); u += SHAPES[h].w + GAP; });
  const long = Math.ceil(u - 0.01);
  poles.push(long);
  return { from, poles, long };
}
const lengthOf = (l: Line): number => spread(l).long;

/** (the tiles somebody begins on: no pole there) */
let begins = new Set<string>();
let L0: Layout, land: any, LU = new Uint8Array(0), rowsX = new Uint8Array(0), shutThings: { x: number; y: number }[] = [], willowsAt: { x: number; y: number }[] = [];
let riverAt: (x: number, y: number) => number[], raceAt: (x: number, y: number) => number[], trackAt: (x: number, y: number) => number;
const RIVER = 0.86, RACE = 0.42;
const FIELD = 0, GRASS = 1, CUT = 2, WET = 3, WALLED = 4;
const HALL = [88.5, 28.5];

/** How far a place is from a bent line, on which side, and how far along it. */
function bent(P: number[][]): (x: number, y: number) => number[] {
  const at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1] + hy(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return (x, y) => {
    let d = 1e9, s = 0, w = 0;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], ux = P[i][0] - ax, uy = P[i][1] - ay, n = hy(ux, uy), t = mn(1, mx(0, ((x - ax) * ux + (y - ay) * uy) / (n * n))), qx = x - ax - ux * t, qy = y - ay - uy * t, e = hy(qx, qy);
      if (e < d) (d = e), (s = at[i - 1] + n * t), (w = Math.sign(ux * qy - uy * qx) * e);
    }
    return [d, w, s];
  };
}
/** How far on he is, 0 where he comes in to 1 at the hall. */
const onward = (x: number, y: number): number => mn(1, mx(0, ((x - 32) * 56.5 + (y - 109) * -80.5) / (56.5 ** 2 + 80.5 ** 2)));

/** THE REST OF THE WASHING: where a line may hang (clear of water, tracks' bridges, all that is shut, the hall), dealt thicker toward the hall. */
function deal(): Line[] {
  const out = BY_HAND.slice(), W = L0.w, H = L0.h, tile = (x: number, y: number): number => L0.tiles[Math.floor(y) * W + Math.floor(x)];
  const mid = (l: Line): number[] => { const n = lengthOf(l) / 2; return l.along === 'x' ? [l.x + n, l.y] : [l.x, l.y + n]; };
  const spots: { p: number; l: Line }[] = [];
  for (let j = 6; j < H - 6; j += 1) for (let i = 6; i < W - 6; i += 1) {
    const along: Dir = h2(i, j, 5) < 0.62 ? 'x' : 'y', t = onward(i, j), n = 1 + Math.floor(h2(i, j, 6) * (1.5 + 1.2 * t));
    const l: Line = { x: i + 0.5, y: j + 0.5, along, hangs: Array.from({ length: n }, (_, k) => HANGS[Math.floor(h2(i, j, 7 + k) * HANGS.length)]) }, len = lengthOf(l);
    if (n === 1 && SHAPES[l.hangs[0]].w < 2) l.hangs = ['broad'];
    let ok = true, floor = 0, all = 0;
    for (let u = -0.4; u <= len + 0.4 && ok; u += 0.5) {
      const x = along === 'x' ? l.x + u : l.x, y = along === 'x' ? l.y : l.y + u;
      if (riverAt(x, y)[0] < 2.6 || raceAt(x, y)[0] < 2 || hy(x - HALL[0], y - HALL[1]) < 14.5 || trackAt(x, y) < 0.9 || hy(x - 31.5, y - 108.5) < 6) ok = false;
      if (x > 34 && x < 47 && y > 29 && y < 44) ok = false; // (the mill's yard)
      for (const s of shutThings) if (ab(s.x - x) < 1.3 && ab(s.y - y) < 1.3) { ok = false; break; }
      all++; if (tile(x, y) === 1) floor++;
    }
    for (const p of spread(l).poles) if (begins.has(along === 'x' ? `${i + p},${j}` : `${i},${j + p}`)) ok = false;
    // (wholly on the open ground, or wholly behind its far edge and in sight of it; never half of each)
    if (!ok || (floor > 0 && floor < all)) continue;
    if (!floor) { const [x, y] = mid(l); if (!(tile(x + 1.5, y + 1.5) === 1 || tile(x + 2.5, y + 2.5) === 1) || tile(x + 0.5, y + 0.5) === 1) continue; }
    spots.push({ p: h2(i, j, 4) + (floor ? 0 : 0.25), l });
  }
  spots.sort((a, b) => b.p - a.p);
  for (const { l } of spots) {
    const [x, y] = mid(l), t = onward(x, y), r = 12.6 - 6 * t;
    if (out.every((o) => { const [a, b] = mid(o); const du = ab(x - a - (y - b)) / 1.7, dv = ab(x - a + y - b) / 1.15; return hy(du, dv) > (o === GREAT ? 15 : r) * (o.along === l.along ? 0.93 : 1.05); })) out.push(l);
  }
  return out;
}

const put = (f: F3, m: Obj['m'], b: number[], stand = true, d = (b[0] + b[1] + b[3] + b[4]) / 2, v?: F3): Obj => A.add({ f, m, box: b, stand, d, v });

/** One piece of cloth at one of its steps, in strips, each sorted for itself. `k` below SWAYS: it hangs and moves a little; above: it flies up. */
function cloth(l: Line, from: number, name: string, k: number, seed: number): Put[] {
  const q = SHAPES[name], T = l.along === 'x', out: Put[] = [], n = mx(2, Math.round(q.w / 0.75)), lift = k < SWAYS ? 0 : (k - SWAYS + 1) / LIFTS;
  const beat = k < SWAYS ? k * 2.09 : k * 0.9, up = [0, 0.42, 0.9, 1.32, 1.6][lift ? k - SWAYS + 1 : 0];
  const f = (x: number, y: number, z: number): number => {
    const u = (T ? x - l.x : y - l.y) - from, w = T ? y - l.y : x - l.x, t = u / q.w, top = topOf(l) - 0.3 * t * (1 - t);
    const r = hy(w, top - z), rr = r / q.l, a = Math.atan2(w, top - z);
    // (it flies from its foot up: the foot first, its middle after it; folds run through it)
    const th = up * (0.55 + 0.45 * mn(1, rr * 1.1)) + (0.05 + 0.1 * lift) * Math.sin(u * 2.4 + beat + seed) * mn(1, rr * 1.6) + 0.035 * Math.sin(u * 8.5 + seed * 3) * mn(1, rr * 2) + lift * 0.16 * Math.sin(rr * 5 + u * 1.3 + beat);
    const foot = q.l * (q.foot ? q.foot(t) : 1) + 0.03 * Math.sin(u * 5 + seed) , side = q.side ? q.side(t) : 0;
    return mx(ab(a - th) * r - 0.024, r - foot, ab(u - q.w / 2) - q.w / 2 + side + 0.02 * Math.sin(r * 5 + seed)) * 0.58;
  };
  const v = (x: number, y: number, z: number): number => {
    const u = (T ? x - l.x : y - l.y) - from, w = T ? y - l.y : x - l.x, t = u / q.w, r = hy(w, topOf(l) - 0.3 * t * (1 - t) - z), rr = r / (q.l * (q.foot ? q.foot(t) : 1));
    const rim = mn(u, q.w - u, (1.02 - rr) * q.l), fold = fr(u * (1.1 + 0.25 * h2(seed, 3)) + 0.1 * Math.sin(r * 2.2 + seed) + h2(seed, 1)), deep = mn(1, 0.35 + rr);
    // (warm white in its middle, gold and rose to its edges; three or four long folds from the line down; a doubled hem)
    const e = mn(rim / 0.62, 1) + 0.18 * Math.sin(u * 3 + r * 2 + seed);
    let s = e > 0.95 ? 0.6 : e > 0.62 ? -0.25 : e > 0.3 ? -1.1 : -1.9;
    s -= fold < 0.1 ? 1.9 * deep : fold < 0.24 ? 0.85 * deep : fold > 0.9 ? -0.35 : 0;
    if (rr > 0.94) s -= 0.7;
    if (r < 0.1) s -= 1.6;
    return s;
  };
  for (let i = 0; i < n; i++) {
    const a = from + (q.w * i) / n, b = from + (q.w * (i + 1)) / n, reach = lift ? q.l + 0.12 : 0.45, TOPZ = topOf(l);
    const bx = T ? [l.x + a, l.y - 0.45, 0.05, l.x + b, l.y + reach, TOPZ + 0.25] : [l.x - 0.45, l.y + a, 0.05, l.x + reach, l.y + b, TOPZ + 0.25];
    out.push({ f: T ? (x, y, z) => mx(f(x, y, z), bx[0] - x, x - bx[3]) : (x, y, z) => mx(f(x, y, z), bx[1] - y, y - bx[4]), m: LINEN, v, thin: true, stand: true, d: l.x + l.y + (a + b) / 2 + (lift ? 0.25 * lift : 0), box: bx });
  }
  return out;
}
/** A line's poles and its rope. */
function posts(l: Line): void {
  const T = l.along === 'x', ends = spread(l).poles, TOPZ = topOf(l);
  const at = (q: number): number[] => (T ? [l.x + q, l.y] : [l.x, l.y + q]);
  ends.forEach((q) => {
    const [X, Y] = at(q), lean = (h2(Math.round(X * 9), Math.round(Y * 9), 3) - 0.5) * 0.12;
    put((x, y, z) => { const a = x - X - lean * (z - 1), b = y - Y; return mn(mx(oct(a, b, 0.045 - z * 0.005), z - TOPZ - 0.12), capsule(a, b, z, [0, 0, TOPZ], [T ? 0.02 : 0.13, T ? 0.13 : 0.02, TOPZ + 0.2], 0.035, 0.03), mx(oct(a, b, 0.11), z - 0.1)); }, WOOD, [X - 0.35, Y - 0.35, 0, X + 0.35, Y + 0.35, TOPZ + 0.3], true, X + Y);
  });
  const A0 = 0.1;
  for (let i = 0; i < ends.length - 1; i++) {
    const [ax, ay] = at(ends[i]), [bx, by] = at(ends[i + 1]);
    put((x, y, z) => { const t = T ? (x - ax) / (bx - ax) : (y - ay) / (by - ay), h = TOPZ + 0.02 - 0.3 * t * (1 - t); return mx(hy(T ? y - ay : x - ax, z - h) - 0.022, -t, t - 1); }, WOOD, [ax - (T ? 0 : A0), ay - (T ? A0 : 0), TOPZ - 0.2, bx + (T ? 0 : A0), by + (T ? A0 : 0), TOPZ + 0.1], true, (ax + ay + bx + by) / 2);
  }
}

// --- the land beside the way ---
/** What a tile past the open ground is: standing corn in rows, a bleaching green, a field cut; and which way its rows run. */
function lie(): void {
  const { W, H } = A;
  LU = new Uint8Array(W * H); rowsX = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i + 0.5, y = j + 0.5, a = Math.floor((x + 2.2 * noise(x * 0.09, y * 0.09, 71) + (Math.floor(y / 9) % 2) * 5) / 11), b = Math.floor((y + 2 * noise(x * 0.09, y * 0.09, 72)) / 9), r = h2(a, b, 73);
    LU[j * W + i] = r < 0.62 ? FIELD : r < 0.8 ? GRASS : CUT;
    rowsX[j * W + i] = h2(a, b, 74) < 0.5 ? 1 : 0;
    if (riverAt(x, y)[0] < 2.1 || raceAt(x, y)[0] < 1.05) LU[j * W + i] = WET;
  }
  for (let j = 15; j < 22; j++) for (let i = 91; i < 101; i++) LU[j * W + i] = GRASS; // (round the way on)
  for (const t of willowsAt) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const c = (Math.floor(t.y) + j) * W + Math.floor(t.x) + i; if (hy(i, j) < 2.3 && LU[c] === FIELD) LU[c] = GRASS; }
  for (let j = 111; j < 117; j++) for (let i = 26; i < 32; i++) LU[j * W + i] = GRASS; // (round the gate he came in by)
  // (under and before a line of washing behind the edge: a green, so that it is seen to its foot)
  for (const l of LINES) for (let u = -0.6; u <= lengthOf(l) + 0.6; u += 0.5) for (let k = -0.6; k < 4; k += 0.5) {
    const x = (l.along === 'x' ? l.x + u : l.x) + k, y = (l.along === 'x' ? l.y : l.y + u) + k, c = Math.floor(y) * W + Math.floor(x);
    if (LU[c] !== WET) LU[c] = GRASS;
  }
}
function high(k: number, i: number, j: number): [number, boolean] {
  const u = LU[j * A.W + i];
  if (u === WET) return [0, true];
  if (u === FIELD) return [k <= 1 ? 0.72 : k === 2 ? 0.98 : 1.24, k > 1];
  const rim = isFloor(i + 1, j) || isFloor(i, j + 1) || isFloor(i - 1, j) || isFloor(i, j - 1) || isFloor(i + 1, j + 1) || isFloor(i - 1, j - 1);
  return rim ? [0.14, k > 1] : [0, true];
}
/** The top of what grows: corn in rows, each a ridge of ears; or the ragged grass of a green's edge. */
function head(c: number, x: number, y: number, z: number, p: number, h: number): number {
  if (p > 0.5) return p;
  if (h < 0.5) return mx(p, z - h * (0.5 + 1.1 * noise(x * 1.1, y * 1.1, 81)) - 0.05 * ab(fr((x - y) * 4.6) - 0.5)) * 0.8;
  // (thin ears, upright, half as wide as a hand, close together; the rows only a slow swell under them)
  const a = (rowsX[c] ? y : x) + 0.25 * noise(x * 0.4, y * 0.4, 85), row = ab(fr(a / 0.56) - 0.5) * 2, gi = Math.floor((x - y) / 0.13), gj = Math.floor((x + y) / 0.24 + h2(gi, 1, 82)), u = ab(fr((x - y) / 0.13) - 0.5) * 2, w = ab(fr((x + y) / 0.24 + h2(gi, 1, 82)) - 0.5) * 2;
  const top = h + 0.5 * (corn(x, y) - 0.45) - 0.07 * row * row - 0.08 * mx(u * 0.8, w) + 0.09 * h2(gi, gj, 86);
  return mx(p + 0.03 * u, z - top) * 0.42;
}
/** How the corn stands over a field: high here, laid by the wind there. */
const corn = (x: number, y: number): number => noise(x * 0.42, y * 0.42, 83) * 0.7 + noise(x * 1.1, y * 1.1, 86) * 0.3;

// --- what stands there, by name ---
/** A heap of coats: folded and flung pieces laid round a mound, every colour of the city; few and large. */
function coats(X: number, Y: number, r: number, h: number, seed: number, z0 = 0, d = X + Y): void {
  const n = Math.round(9 + r * 9), P: number[][] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.sqrt((i + 0.5) / n), a = i * 2.4 + seed, z = h * (1 - t * t);
    P.push([X + Math.cos(a) * r * t, Y + Math.sin(a) * r * t, z0 + z, a, 0.2 + 0.24 * h2(i, seed, 1) + r * 0.08, 0.17 + 0.12 * h2(i, seed, 2), (t * h) / r * 1.1, Math.floor(h2(i, seed, 3) * 6)]);
  }
  const one = (q: number[], x: number, y: number, z: number): number => {
    const ca = Math.cos(q[3]), sa = Math.sin(q[3]), u = (x - q[0]) * ca + (y - q[1]) * sa, w = -(x - q[0]) * sa + (y - q[1]) * ca, s = Math.sin(mn(1.1, q[6])), c = Math.cos(mn(1.1, q[6])), e = z - q[2], uu = u * c - e * s, zz = u * s + e * c;
    return mx(ab(uu) - q[4], ab(w) - q[5] - 0.05 * Math.sin(uu * 14), ab(zz + 0.05 * Math.sin(w * 13 + q[3])) - 0.055);
  };
  put((x, y, z) => { let e = mx(hy(x - X, y - Y) / r * h * 0.5 + (z - z0) * 0.6 - h * 0.52, z0 - z); for (const q of P) e = mn(e, one(q, x, y, z)); return e * 0.75; },
    (x, y, z) => { let e = 9, m = 0; for (const q of P) { const g = one(q, x, y, z); if (g < e) (e = g), (m = q[7]); } return [MADDER, WOAD, WELD, MOSSY, LINEN, MADDER][m] === LINEN ? LIME : [MADDER, WOAD, WELD, MOSSY, LIME, MADDER][m]; },
    [X - r - 0.45, Y - r - 0.45, z0, X + r + 0.45, Y + r + 0.45, z0 + h + 0.3], true, d, (x, y, z) => { let e = 9, k = 0; P.forEach((q, i) => { const g = one(q, x, y, z); if (g < e) (e = g), (k = i); }); return h2(k, seed, 5) * 1.2 - 0.2; });
}
function basket(X: number, Y: number, broken: boolean): Put[] {
  const s = Math.round(X * 31 + Y * 17), M = [MADDER, WOAD, WELD, MOSSY], c1 = M[s & 3], c2 = M[(s + 1 + (s % 3)) & 3], b0 = [X - 0.55, Y - 0.55, 0, X + 0.55, Y + 0.55, 0.95];
  if (broken) return [{ f: (x, y, z) => { let q = 9; for (let i = 0; i < 6; i++) { const a = x - X - (h2(i, s) - 0.5) * 0.7, b = y - Y - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(a * Math.cos(t) + b * Math.sin(t)) - 0.2, ab(b * Math.cos(t) - a * Math.sin(t)) - 0.09, z - 0.04 - 0.05 * h2(i, s, 4))); } return q; }, m: (x, y) => (noise(x * 4, y * 4, s) > 0.55 ? c1 : noise(x * 4, y * 4, s + 1) > 0.5 ? c2 : WOOD), stand: false, d: X + Y, box: b0 }];
  return [{
    f: (x, y, z) => { const a = x - X, b = y - Y, r = 0.27 + 0.13 * z; return mn(mx(oct(a, b, r), z - 0.5), mx(oct(a, b, r + 0.035), ab(z - 0.48) - 0.045), mx(oct(a, b, 0.33 - mx(0, z - 0.6) * 0.9), z - 0.74 - 0.12 * Math.sin(a * 7 + s) * Math.cos(b * 6), 0.45 - z), box(a, b, z, 0.3, 0.12, 0.4, 0.075, 0.12, 0.2)) * 0.8; },
    m: (x, y, z) => { const a = x - X, b = y - Y; return (a > 0.23 && ab(b - 0.12) < 0.13 && z < 0.61 && z > 0.18 && hy(a, b) > 0.35) ? c2 : z < 0.53 ? WOOD : a * 0.7 + b * ((s & 4) ? 1 : -1) > 0.04 ? c1 : c2; },
    v: (x, y, z) => (z < 0.5 && (Math.floor(z / 0.1) + Math.floor(Math.atan2(y - Y, x - X) * 3)) & 1 ? 0.7 : 0.1), stand: true, d: X + Y, box: b0,
  }];
}
function strongbox(X: number, Y: number, open: boolean): Put[] {
  const f = (a: number, b: number, z: number): number => mn(mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9), open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.72 + b * b * 2.4));
  return [{ f: (x, y, z) => f(x - X, y - Y, z), m: (x, _y, z) => { const a = x - X; return ab(ab(a) - 0.3) < 0.05 || ab(z - 0.46) < 0.035 || (ab(a) < 0.09 && ab(z - 0.4) < 0.1) || ab(a) > 0.41 ? IRON : WOOD; }, stand: true, d: X + Y, box: [X - 0.55, Y - 0.75, 0, X + 0.55, Y + 0.45, 1.0] }];
}
/** Folded linen, bolt on bolt. */
function bolts(X: number, Y: number, n: number, seed: number): void {
  put((x, y, z) => { let e = 9; for (let i = 0; i < n; i++) { const r = (h2(i, seed) - 0.5) * 0.14; e = mn(e, box(x, y, z, X + r, Y - r, 0.12 + i * 0.2, 0.42 - i * 0.02, 0.32, 0.092)); } return mn(e, box(x, y, z, X, Y, 0.02, 0.5, 0.4, 0.03)); }, (_x, _y, z) => (z < 0.05 ? WOOD : LIME), [X - 0.55, Y - 0.5, 0, X + 0.55, Y + 0.5, 0.25 + n * 0.2], true, X + Y, (_x, _y, z) => (fr((z - 0.02) / 0.2) < 0.25 ? -0.8 : 0.4));
}
function tub(X: number, Y: number, r: number, h: number, dye: number): void {
  put((x, y, z) => { const a = oct(x - X, y - Y, r + 0.05 * (1 - z / h)); return mn(mx(a, z - h, -mx(oct(x - X, y - Y, r - 0.09), h - 0.14 - z)), mx(a - 0.035, mn(ab(z - h * 0.25), ab(z - h * 0.75)) - 0.04)); },
    (x, y, z) => (hy(x - X, y - Y) < r - 0.04 && z > h - 0.2 && z < h - 0.1 ? dye : ab(z - h * 0.25) < 0.045 || ab(z - h * 0.75) < 0.045 ? IRON : WOOD), [X - r - 0.1, Y - r - 0.1, 0, X + r + 0.1, Y + r + 0.1, h], true, X + Y, (x, y, z) => (z > h - 0.2 && hy(x - X, y - Y) < r - 0.08 ? (noise(x * 4, y * 4, 9) > 0.6 ? 1.6 : 0.4) : (Math.floor((Math.atan2(y - Y, x - X) + 4) * r * 5) & 1) * 0.5));
}
const spokes = (u: number, z: number, r: number, n: number, wide: number): number => { const q = hy(u, z), s = Math.atan2(z, u) / (6.28318 / n), k = (s - Math.round(s)) * (6.28318 / n); return mx(ab(Math.sin(k) * q) - wide, q - r); };
/** A cart, heaped with coats. */
function cart(X: number, Y: number, along: Dir, big: number, seed: number): void {
  const T = along === 'x', l = 0.75 * big, w = 0.4 * big;
  put((x, y, z) => {
    const u = T ? x - X : y - Y, v = T ? y - Y : x - X;
    let e = mn(mx(ab(u) - l, ab(v) - w, ab(z - 0.55) - 0.06), mx(ab(u) - l, ab(ab(v) - w) - 0.035, ab(z - 0.72) - 0.17), mx(ab(ab(u) - l) - 0.035, ab(v) - w, ab(z - 0.7) - 0.14));
    e = mn(e, mx(ab(u) - l * 1.0, ab(ab(v) - w - 0.1) - 0.045, mn(ab(hy(u, z - 0.42) - 0.38) - 0.05, spokes(u, z - 0.42, 0.38, 8, 0.03))));
    return mn(e, mx(ab(ab(v) - 0.22) - 0.035, ab(u - l - 0.35) - 0.36, ab(z - 0.5 + (u - l) * 0.45) - 0.04));
  }, WOOD, T ? [X - l - 0.1, Y - w - 0.2, 0, X + l + 0.75, Y + w + 0.2, 0.95] : [X - w - 0.2, Y - l - 0.1, 0, X + w + 0.2, Y + l + 0.75, 0.95], true, X + Y - 0.02);
  coats(X, Y, 0.5 * big, 0.55 * big, seed, 0.62, X + Y + 0.02);
}
/** A coat on a leaning stake to keep the birds off, a rag tied where its mouth would be: its arms hang. */
function scarecrow(X: number, Y: number, seed: number): void {
  const M = [MADDER, WOAD, WELD, MOSSY][seed & 3], s = seed & 4 ? 1 : -1;
  const o = put((x, y, z) => {
    const a = x - X - 0.1 * s * (z - 0.6), b = y - Y + 0.05 * (z - 0.6), g = (a - b) * 0.7071, k = (a + b) * 0.7071, ag = ab(g);
    let e = mx(oct(a, b, 0.045), z - 1.75);
    e = mn(e, mx(ag - 0.19 - mx(0, 1.35 - z) * 0.16, ab(k) - 0.1, z - 1.42 + ag * 0.5, 0.42 + 0.13 * Math.sin(g * 17) - z));
    for (const q of [-1, 1]) e = mn(e, capsule(g, k, z, [q * 0.2, 0, 1.3], [q * (q === s ? 0.52 : 0.4), 0.04, q === s ? 0.98 : 0.7], 0.075, 0.1));
    return mn(e, mx(ab(g) - 0.13 + mx(0, z - 1.72) * 0.6, ab(k) - 0.12, ab(z - 1.64) - 0.18), mx(hy(a - 0.03, b) - 0.05 - 0.12 * ab(fr(Math.atan2(b, a) * 1.6) - 0.5) - mx(0, z - 1.8) * 0.5, ab(z - 1.86) - 0.1 - 0.1 * ab(fr(Math.atan2(b, a) * 1.1) - 0.5))) * 0.8;
  }, (x, y, z) => { const a = x - X - 0.1 * s * (z - 0.6), b = y - Y + 0.05 * (z - 0.6); return z > 1.8 ? CORN : z > 1.44 ? (z < 1.6 && z > 1.5 ? LIME : EARTH) : z < 0.35 || hy(a, b) < 0.05 ? WOOD : M; }, [X - 0.75, Y - 0.75, 0, X + 0.75, Y + 0.75, 2.1], true, X + Y, (_x, _y, z) => (z > 1.44 && z < 1.8 ? 0.9 : 0.3));
  o.hangs = true;
}
/** A pollard willow: a short thick trunk, its head a knuckled fist, and straight thin rods standing up out of it like a brush, some bent by the wind. */
function willow(X: number, Y: number, seed: number): void {
  const lean = (h2(seed, 1) - 0.5) * 0.3, HZ = 1.4, hx = X + lean * HZ;
  put((x, y, z) => {
    const a = x - X - lean * z, b = y - Y, an = Math.atan2(b, a), r = hy(a, b);
    let e = mx(r - 0.21 - 0.09 * mx(0, 1 - z * 2.2) - 0.04 * mx(0, z - 0.7) - 0.03 * Math.sin(an * 5 + z * 2), z - HZ);
    for (let i = 0; i < 7; i++) { const t = i * 0.9 + seed, q = i ? 0.2 : 0; e = mn(e, hy(x - hx - Math.cos(t) * q, y - Y - Math.sin(t) * q, z - HZ - 0.05 * (i % 3)) - 0.15 - 0.03 * (i & 1)); }
    return e * 0.85;
  }, WOOD, [X - 0.6, Y - 0.6, 0, X + 0.6, Y + 0.6, HZ + 0.35], true, X + Y, (x, y, z) => (fr((x - y) * 4 + z * 0.6) < 0.35 ? -0.7 : 0.3));
  const R: number[][] = Array.from({ length: 34 }, (_, i) => { const t = i * 2.4 + seed, q = Math.sqrt((i + 0.5) / 34), l = 0.8 + 0.5 * h2(i, seed, 2), wind = i % 5 === 0 ? 0.5 : 0.12; return [hx + Math.cos(t) * q * 0.24, Y + Math.sin(t) * q * 0.24, HZ + 0.08, hx + Math.cos(t) * q * 0.62 + wind, Y + Math.sin(t) * q * 0.62 + wind * 0.4, HZ + l * (1.15 - 0.35 * q)]; });
  put((x, y, z) => { let e = 9; for (const q of R) e = mn(e, capsule(x, y, z, [q[0], q[1], q[2]], [q[3], q[4], q[5]], 0.036, 0.026)); return e; }, (_x, _y, z) => (z > HZ + 0.42 ? LEAF : WELD), [X - 1.1, Y - 1.1, HZ, X + 1.4, Y + 1.2, HZ + 1.55], true, X + Y + 0.05, (_x, _y, z) => (z - HZ) * 1.6);
}
function hedge(X: number, Y: number, seed: number): void {
  // (five bushes grown into one another, clipped by nobody)
  const T = h2(seed, 9) < 0.5, P = Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.55 + 0.15 * h2(i, seed, 1), (h2(i, seed, 2) - 0.5) * 0.3, 0.42 + 0.2 * h2(i, seed, 3), 0.7 + 0.5 * h2(i, seed, 4)]);
  put((x, y, z) => { const u = T ? x - X : y - Y, w = T ? y - Y : x - X; let e = 9; for (const q of P) { const a = u - q[0], b = w - q[1], r = hy(a, b), l = 0.1 * ab(fr(Math.atan2(b, a) * 1.6 + z * 1.7 + q[3] * 5) - 0.5) * 2; e = mn(e, (hy(r / q[2], z / q[3]) - 1) * q[2] + l); } return mx(e, -z) * 0.6; }, LEAF, T ? [X - 1.7, Y - 0.85, 0, X + 1.7, Y + 0.85, 1.3] : [X - 0.85, Y - 1.7, 0, X + 0.85, Y + 1.7, 1.3], false, X + Y, (x, y, z) => z * 1.3 - 0.3 + (fr((x - y) * 4.4 + noise(x * 3, y * 3, 4)) < 0.38 ? -0.9 : 0.35));
}
/** Sheaves set up against each other in a cut field. */
function stook(X: number, Y: number, s: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, r = hy(a, b), an = Math.atan2(b, a), waist = 0.13 + ab(z - 0.72) * 0.5; return mx(r - waist * s - 0.06 * ab(fr(an * 1.6) - 0.5), z - (1.12 + 0.14 * ab(fr(an * 2.7) - 0.5)) * s) * 0.7; }, (_x, _y, z) => (ab(z - 0.72 * s) < 0.04 ? MADDER : CORN), [X - 0.75, Y - 0.75, 0, X + 0.75, Y + 0.75, 1.3 * s], false, X + Y, (x, y, z) => (z > 0.8 ? 1.4 : 0) + (fr(Math.atan2(y - Y, x - X) * 3.2) < 0.35 ? -0.9 : 0.3));
}
/** A farm bell under its little roof; `wrapped`: cloth tied round it. Its bell is a mover. */
function bellPost(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y, g = (a - b) * 0.7071, k = (a + b) * 0.7071; return mn(mx(ab(ab(g) - 0.36) - 0.055, ab(k) - 0.06, z - 1.95), mx(ab(g) - 0.45, ab(k) - 0.05, ab(z - 1.84) - 0.06), mx(ab(g) - 0.58, ab(k) - 0.3, ab(z - 2.12 + ab(k) * 0.8) - 0.045)); }, (_x, _y, z) => (z > 1.9 ? SLATE : WOOD), [X - 0.7, Y - 0.7, 0, X + 0.7, Y + 0.7, 2.2], true, X + Y - 0.05);
}
function bellAt(X: number, Y: number, z1: number, r: number, swing: number, wrapped: boolean): Put[] {
  return [{ f: (x, y, z) => { const g0 = (x - X - y + Y) * 0.7071, k = (x - X + y - Y) * 0.7071, c = Math.cos(swing), s = Math.sin(swing), e = z - z1, g = g0 * c + e * s, zz = -g0 * s + e * c, q = hy(g, k), h = r * 2.1; return mn(mx(q - r * (0.5 + 0.5 * mn(1, mx(0, -zz / h)) ** 2) - (zz < -h * 0.86 ? 0.05 : 0), zz, -h - zz), wrapped ? mx(ab(q - r * 0.86) - 0.09, ab(zz + h * 0.62) - 0.13) : hy(g, k, zz + h + 0.02) - 0.055) * 0.8; },
    m: (_x, _y, z) => (wrapped && z < z1 - r * 0.95 && z > z1 - r * 1.75 ? LIME : WELD), stand: true, d: X + Y, box: [X - r * 2, Y - r * 2, z1 - r * 2.6, X + r * 2, Y + r * 2, z1 + 0.05] }];
}
/** THE MILL: field stone below, limewashed boards above, a deep slate roof; the loft open, wet cloth hanging out of it. */
function mill(): void {
  const x0 = 40, x1 = 44, y0 = 34, y1 = 37, ym = 35.5, d = x0 + y1 + 2.2;
  put((x, y, z) => {
    const e = mx(ab(x - 42) - 1.95, ab(y - ym) - 1.45, z - 2.3 - mx(0, 1.45 - ab(y - ym)) * 1.02), door = mx(ab(x - 41.1) - 0.42, y1 - 0.35 - y, z - 1.25), loft = mx(ab(x - 42.7) - 0.62, y1 - 0.4 - y, ab(z - 1.95) - 0.3), win = mx(ab(y - 35.0) - 0.26, x1 - 0.3 - x, ab(z - 1.4) - 0.3);
    return mx(e, -door, -loft, -win);
  }, (x, y, z) => (y < y1 - 0.2 && x < x1 - 0.2 ? (ab(z - 1.4) < 0.32 && x > 43 ? FIRE : EARTH) : z < 0.95 ? STONE : (ab(x - 42) > 1.8 && ab(y - ym) > 1.28) || ab(z - 1.0) < 0.07 || ab(z - 2.24) < 0.06 || ab(fr((x + y) / 0.98) - 0.5) < 0.05 ? WOOD : LIME), [x0, y0, 0, x1, y1, 3.9], true, d);
  put((x, y, z) => mx(ab(x - 42) - 2.2, ab(y - ym) - 1.85, ab(z - 3.88 + ab(y - ym) * 1.02) - 0.075), SLATE, [x0 - 0.2, y0 - 0.4, 1.9, x1 + 0.2, y1 + 0.4, 4.0], true, d + 0.02, (x, y) => (fr(ab(y - ym) / 0.15) < 0.24 ? -0.8 : fr(x / 0.2 + (Math.floor(ab(y - ym) / 0.15) & 1) * 0.5) < 0.16 ? -0.5 : (h2(Math.floor(x / 0.2 + (Math.floor(ab(y - ym) / 0.15) & 1) * 0.5), Math.floor(ab(y - ym) / 0.15), 3) > 0.84 ? 0.9 : 0.1)));
  put((x, y, z) => mx(ab(x - 40.7) - 0.24, ab(y - 35) - 0.24, z - 4.3), STONE, [40.4, 34.7, 3, 41, 35.3, 4.3], true, d + 0.03);
  put((x, y, z) => { const e = y - y1 - 0.1 - 0.05 * Math.sin(x * 11 + z); return mx(ab(x - 42.7) - 0.5, ab(e) - 0.03, z - 1.72, 0.72 + 0.12 * Math.sin(x * 9) - z) * 0.7; }, (x) => (x < 42.55 ? MADDER : x < 42.95 ? WOAD : WELD), [42.1, y1, 0.5, 43.3, y1 + 0.3, 1.8], true, d + 0.04);
}
/** The great wheel in its race, high as a house, at one of its steps. */
const WX = 44.55, WY = 35.5, WZ = 0.95, WR = 1.35;
export const TURNS = 6;
function wheel(n: number): Put[] {
  const t0 = (n / TURNS) * (6.28318 / 12), C = Math.cos(t0), Sn = Math.sin(t0);
  return [{ f: (x, y, z) => { const u0 = y - WY, z0 = z - WZ, u = u0 * C - z0 * Sn, w = u0 * Sn + z0 * C, q = hy(u, w), g = ab(x - WX); return mn(mx(ab(q - WR + 0.1) - 0.065, ab(g - 0.3) - 0.055), mx(spokes(u, w, WR - 0.1, 6, 0.04), ab(g - 0.3) - 0.04), mx(spokes(u, w, WR + 0.08, 12, 0.03), WR - 0.3 - q, g - 0.34), mx(q - 0.17, g - 0.5)); }, m: WOOD, stand: true, d: WX + WY + 1.6, box: [WX - 0.55, WY - WR - 0.1, 0.02, WX + 0.55, WY + WR + 0.1, WZ + WR + 0.1] }];
}
/** Tenterhooks that spring out of the boards by the wheel, where the wet cloth was stretched. */
function hooks(q: any, k: number): Put[] {
  const top = [0.09, 0.16, 0.24, 0.45, 0.7, 0.85, 0.9][k], out: Put[] = [];
  for (let j = q.y; j < q.y + q.h; j++) for (let i = q.x; i < q.x + q.w; i++) out.push({ f: (x, y, z) => { const a = ab(fr((x - i) * 3) - 0.5) / 3, b = ab(fr((y - j) * 3) - 0.5) / 3; return mx(mx(a, b) - 0.07 * mx(0.05, 1 - (z / top) * 0.95), z - top, x - i - 1, i - x, y - j - 1, j - y) * 0.7; }, m: IRON, v: (_x, _y, z) => (z / top) * 1.4, stand: true, d: i + j + 1, box: [i, j, 0, i + 1, j + 1, top + 0.02] });
  return out;
}
const byWheel = (q: any): boolean => hy(q.x - WX, q.y - WY) < 3;
/** The fulling hammers over a stretch he walks through: up, shaking, down. */
function hammers(h: any, k: number): Put[] {
  const T = h.w >= h.h, n = T ? h.w : h.h, z = [1.55, 1.47, 1.62, 1.0, 0.45, 0.05, 0.0][k];
  const X = h.x + h.w / 2, Y = h.y + h.h / 2, out: Put[] = [];
  for (let i = 0; i < n; i++) { const a = T ? h.x + i + 0.5 : X, b = T ? Y : h.y + i + 0.5; out.push({ f: (x, y, q) => mn(mx(ab(x - a) - 0.27, ab(y - b) - 0.27, ab(q - z - 0.21) - 0.21), mx(oct(x - a, y - b, 0.055), z + 0.3 - q, q - 2.2)), m: (_x, _y, q) => (q < z + 0.12 ? IRON : WOOD), v: (_x, _y, q) => (q > z + 0.5 ? 0 : 0.6), stand: true, d: a + b + 0.35, box: [a - 0.4, b - 0.4, z, a + 0.4, b + 0.4, 2.2] }); }
  return out;
}
function hammerFrame(h: any): void {
  const T = h.w >= h.h, X = h.x + h.w / 2, Y = h.y + h.h / 2, l = (T ? h.w : h.h) / 2 + 0.12;
  put((x, y, z) => { const u = T ? x - X : y - Y, w = T ? y - Y : x - X; return mn(mx(ab(ab(u) - l) - 0.09, ab(w) - 0.1, z - 2.2), mx(ab(u) - l - 0.15, ab(w) - 0.11, ab(z - 2.1) - 0.08)); }, WOOD, T ? [X - l - 0.2, Y - 0.15, 0, X + l + 0.2, Y + 0.15, 2.7] : [X - 0.15, Y - l - 0.2, 0, X + 0.15, Y + l + 0.2, 2.7], true, X + Y + 0.45);
  put((x, y, z) => mx(ab(x - X) - h.w / 2 + 0.05, ab(y - Y) - h.h / 2 + 0.05, z - 0.05), WOOD, [h.x, h.y, 0, h.x + h.w, h.y + h.h, 0.06], false, X + Y, (x, y) => (fr((T ? x : y) * 5) < 0.15 ? -1.2 : -0.5));
}
function lantern(X: number, Y: number): void {
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(oct(a, b, 0.05), z - 1.6), mx(oct(a, b, 0.16 - mx(0, z - 1.95) * 0.7), ab(z - 1.85) - 0.24), mx(oct(a, b, 0.13), z - 0.12)); }, (x, y, z) => (z > 1.66 && z < 1.98 && mn(ab(ab(x - X) - 0.13), ab(ab(y - Y) - 0.13)) > 0.025 ? FIRE : IRON), [X - 0.25, Y - 0.25, 0, X + 0.25, Y + 0.25, 2.1], true, X + Y);
}
function jars(X: number, Y: number, n: number, seed: number): void {
  for (let i = 0; i < n; i++) { const x0 = X + (h2(i, seed) - 0.5) * 0.55, y0 = Y + (h2(i, seed, 1) - 0.5) * 0.55, r = 0.13 + 0.05 * h2(i, seed, 2); put((x, y, z) => { const t = z / 0.5, q = oct(x - x0, y - y0, r * (t < 0.65 ? 0.75 + 0.5 * t : 1.08 - (t - 0.65) * 1.6)); return mn(mx(q, z - 0.46), mx(oct(x - x0, y - y0, r * 0.7), ab(z - 0.48) - 0.035)); }, i % 3 ? EARTH : WOAD, [x0 - 0.25, y0 - 0.25, 0, x0 + 0.25, y0 + 0.25, 0.52], true, x0 + y0, () => 0.5); }
}
/** The way on, at the hall's far end: a postern in an old wall, its door swung in as the two have fallen. */
const ON = { x: 95.5, y: 19.45 };
function postern(): void {
  put((x, y, z) => { const a = ab(x - ON.x), b = y - ON.y; return mn(mx(a - 2.5, ab(b) - 0.3, z - 1.75 + 0.35 * noise(x * 1.3, 2, 6) + mx(0, a - 1.2) * 0.35, -mx(a - 0.48, z > 1.2 ? hy(a, z - 1.2) - 0.48 : -1)), mx(a - 0.95, ab(b) - 0.38, z - 2.35 + a * 0.3, -mx(a - 0.48, z > 1.2 ? hy(a, z - 1.2) - 0.48 : -1))); }, STONE, [ON.x - 2.5, ON.y - 0.4, 0, ON.x + 2.5, ON.y + 0.4, 2.4], true, ON.x + ON.y, (x, y, z) => { const row = Math.floor(z / 0.25), u = x / 0.55 + (row & 1) * 0.5; void y; return fr(z / 0.25) < 0.14 || fr(u) < 0.07 ? -1.0 : (h2(Math.floor(u), row, 8) - 0.5) * 0.7; });
}
function leaf(k: number): Put[] {
  const t = k * 1.45, C = Math.cos(t), Sn = Math.sin(t);
  return [{ f: (x, y, z) => { const a = x - ON.x + 0.47, b = y - ON.y - 0.1, u = a * C - b * Sn, w = a * Sn + b * C; return mx(ab(u - 0.47) - 0.47, ab(w) - 0.05, z - 1.2 - Math.sqrt(mx(0, 0.23 - (u - 0.47) ** 2))); }, m: (_x, _y, z) => (ab(z - 0.35) < 0.05 || ab(z - 1.1) < 0.05 ? IRON : WOOD), v: (x, y) => (fr(((x - ON.x) * C - (y - ON.y) * Sn) / 0.2) < 0.15 ? -1 : 0.3), stand: true, d: ON.x + ON.y - 0.02 - k * 0.4, box: [ON.x - 0.6, ON.y - 1.1, 0, ON.x + 0.6, ON.y + 0.25, 1.75] }];
}
/** Cloth lying where the wind left it: one piece, crooked, in folds. */
function fallen(X: number, Y: number, seed: number): void {
  const t = h2(seed, 1) * 3, c = Math.cos(t), s = Math.sin(t), w = 0.55 + 0.35 * h2(seed, 2), l = 0.35 + 0.25 * h2(seed, 3);
  put((x, y, z) => { const a = x - X, b = y - Y, u = a * c + b * s + 0.12 * Math.sin((b * c - a * s) * 6 + seed), v = b * c - a * s + 0.1 * Math.sin(u * 5 + seed); return mx(ab(u) - w, ab(v) - l + 0.1 * Math.sin(u * 9), z - 0.05 - 0.035 * Math.sin(u * 7 + v * 4 + seed)) * 0.7; }, LIME, [X - 1.2, Y - 1.2, 0, X + 1.2, Y + 1.2, 0.12], false, X + Y, (x, y) => { const a = x - X, b = y - Y, u = a * c + b * s; return fr(u * 1.7 + 0.2 * Math.sin(b * 5) + seed * 0.3) < 0.22 ? -1.5 : 0.1; });
}
function thing(name: string, X: number, Y: number, i: number): void {
  const is = (s: string): boolean => name.includes(s);
  if (is('the paper mill')) mill();
  else if (is('headgate')) put((x, y, z) => mn(mx(ab(ab(y - Y) - 0.5) - 0.09, ab(x - X) - 0.1, z - 1.7), mx(ab(y - Y) - 0.7, ab(x - X) - 0.12, ab(z - 1.62) - 0.08), mx(ab(y - Y) - 0.42, ab(x - X) - 0.04, ab(z - 0.95) - 0.35), mx(ab(ab(y - Y) - 0.12) - 0.03, ab(x - X) - 0.03, z - 1.6)), WOOD, [X - 0.2, Y - 0.75, 0, X + 0.2, Y + 0.75, 1.75], true, X + Y);
  else if (is('mill bell')) { put((x, y, z) => { const a = x - X, b = y - Y, g = (a - b) * 0.7071, k = (a + b) * 0.7071; return mn(mx(ab(ab(g) - 0.42) - 0.08, ab(k) - 0.09, z - 2.6), mx(ab(g) - 0.55, ab(k) - 0.07, ab(z - 2.45) - 0.08), mx(ab(g) - 0.72, ab(k) - 0.4, ab(z - 2.86 + ab(k) * 0.8) - 0.05), mx(ab(g) - 0.55, ab(k) - 0.4, z - 0.3)); }, (_x, _y, z) => (z > 2.54 ? SLATE : z < 0.31 ? STONE : WOOD), [X - 0.8, Y - 0.8, 0, X + 0.8, Y + 0.8, 2.95], true, X + Y - 0.05); }
  else if (is('mould and deckle')) {
    // (what the quest is about: on a flat stone, the one rag no hammer could bleach)
    put((x, y, z) => mx(taper(x - X, y - Y, z, 0, 0.5, 0.42, 0.36, 0.86), z - 0.47 + 0.05 * (x - X)), STONE, [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, 0.55], true, X + Y);
    put((x, y, z) => { const a = x - X, b = y - Y, over = mx(ab(a) - 0.24 - 0.04 * Math.sin(b * 12), ab(b - 0.02) - 0.3, ab(z - 0.5 - 0.03 * Math.sin(a * 13)) - 0.035), hang = mx(ab(a - 0.02) - 0.2 + 0.05 * Math.sin(z * 14), ab(b - 0.37 - 0.02 * Math.sin(a * 16)) - 0.035, ab(z - 0.33) - 0.19); return mn(over, hang) * 0.7; }, (x, _y, z) => (fr((x - X) * 3.2 + z) < 0.24 ? WELD : MADDER), [X - 0.35, Y - 0.4, 0.1, X + 0.35, Y + 0.5, 0.62], true, X + Y + 0.05, () => 1.7);
  } else if (is('vat of pulp')) { tub(X, Y, 0.47, 0.72, i % 2 ? WOAD : LIME); }
  else if (is('reams') || is('blank paper')) bolts(X, Y, is('reams') ? 4 : 3, i);
  else if (is('emptied jars')) jars(X, Y, 4, i);
  else if (is('millstone')) put((x, y, z) => { const a = x - X + (z - 0.4) * 0.35, b = y - Y; return mx(hy(b, z - 0.44) - 0.44, ab(a) - 0.09, 0.09 - hy(b, z - 0.44)); }, STONE, [X - 0.4, Y - 0.5, 0, X + 0.4, Y + 0.5, 0.9], true, X + Y);
  else if (is('lantern')) lantern(X, Y);
  else if (is('spilled pulp')) put((x, y, z) => { const r = hy(x - X, (y - Y) * 1.3), e = 0.55 + 0.35 * noise(x * 2.2, y * 2.2, i); return mx(r - e, z - 0.02) * 0.6; }, WOAD, [X - 1, Y - 1, 0, X + 1, Y + 1, 0.03], false, X + Y, (x, y) => (noise(x * 3, y * 6, i + 1) > 0.62 ? 1.2 : -0.7));
  else if (is('blown into the corn')) fallen(X, Y, i);
  else if (is('farm bell')) bellPost(X, Y);
  else if (is('hay wain')) cart(X, Y, 'x', 1.55, i);
  else if (is("carters' cart")) cart(X, Y, i % 2 ? 'x' : 'y', 0.72, i);
  else if (is('scarecrow')) scarecrow(X, Y, i);
  else if (is('willow')) willow(X, Y, i);
  else if (is('a hedge')) hedge(X, Y, i);
  else if (is('rubble')) coats(X, Y, 0.62, 0.75, i);
  else if (is('screw press')) { put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(ab(a) - 0.38) - 0.075, ab(b) - 0.1, z - 1.75), mx(ab(a) - 0.5, ab(b) - 0.13, ab(z - 1.66) - 0.1), mx(ab(a) - 0.42, ab(b) - 0.34, z - 0.24), mx(ab(a) - 0.3, ab(b) - 0.3, ab(z - 0.86) - 0.06), mx(oct(a, b, 0.07), ab(z - 1.4) - 0.6), mx(ab(b) - 0.55, ab(a) - 0.035, ab(z - 1.95) - 0.035)); }, WOOD, [X - 0.52, Y - 0.58, 0, X + 0.52, Y + 0.58, 2.05], true, X + Y); put((x, y, z) => box(x, y, z, X, Y, 0.52, 0.28, 0.27, 0.27), LIME, [X - 0.3, Y - 0.3, 0.24, X + 0.3, Y + 0.3, 0.8], true, X + Y + 0.01, (_x, _y, z) => (fr(z / 0.11) < 0.25 ? -1 : 0.4)); }
  else if (is("Order's ink")) { tub(X - 0.14, Y - 0.12, 0.24, 0.66, WOAD); tub(X + 0.2, Y + 0.2, 0.2, 0.5, MADDER); }
  else if (is('rack of jars')) { put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(ab(a) - 0.42) - 0.045, ab(b) - 0.16, z - 1.25), mx(ab(a) - 0.45, ab(b) - 0.17, ab(fr(z / 0.4 + 0.3) - 0.5) * 0.4 - 0.03, z - 1.25)); }, WOOD, [X - 0.5, Y - 0.2, 0, X + 0.5, Y + 0.2, 1.3], true, X + Y); for (let k = 0; k < 6; k++) { const a = X - 0.26 + (k % 3) * 0.26, z0 = 0.17 + 0.4 * Math.floor(k / 3); put((x, y, z) => mx(oct(x - a, y - Y, 0.09 - mx(0, z - z0 - 0.15) * 0.5), ab(z - z0 - 0.12) - 0.12), k % 2 ? EARTH : WELD, [a - 0.1, Y - 0.1, z0, a + 0.1, Y + 0.1, z0 + 0.25], true, X + Y + 0.02); } }
  else if (is('crate of stolen')) { put((x, y, z) => mn(mx(box(x, y, z, X, Y, 0.24, 0.42, 0.34, 0.24), -box(x, y, z, X, Y, 0.4, 0.35, 0.27, 0.3)), mx(mx(ab(x - X) - 0.45, ab(y - Y) - 0.37), ab(z - 0.36) - 0.05, -mx(ab(x - X) - 0.36, ab(y - Y) - 0.28))), WOOD, [X - 0.46, Y - 0.4, 0, X + 0.46, Y + 0.4, 0.5], true, X + Y); jars(X, Y, 3, i); }
  else if (is('field gate')) put((x, y, z) => { const a = x - X, b = y - Y - 0.3; return mn(mx(ab(ab(a) - 1.45) - 0.08, ab(b) - 0.08, z - 1.2), mx(ab(a + 1.0) - 0.4, ab(b - (a + 1.45) * 1.1) - 0.05, ab(fr(z / 0.32) - 0.5) * 0.32 - 0.05, z - 0.98)); }, WOOD, [X - 1.6, Y, 0, X + 1.6, Y + 1.5, 1.2], true, X + Y + 0.3);
}

// --- the ground ---
/** Which of the water's colours, and its beat: long broken streaks that run with it. */
function running(d: number, w: number, s: number, half: number, wave: number, dyed: boolean, px: number, py: number): void {
  const sun = A.sees(px, py, 0, 0, 0, 1), t = w / half + 0.13 * Math.sin(s * 1.3) + 0.08 * Math.sin(s * 3.1);
  const band = Math.floor(w / 0.105 + 40 + 0.9 * Math.sin(s * 0.7) + 0.5 * Math.sin(s * 1.9 + 1)), own = h2(band, 3, 91), slow = noise(s * 0.35, band * 3.1, 92) * 0.8;
  S.m = dyed ? (t < -0.33 ? (sun ? RED : REDD) : t > 0.33 ? (sun ? YEL : YELD) : sun ? RUN : RUND) : sun ? RUN : RUND;
  // (the beat goes back as one goes with the stream, so that the colours, moved on, carry it down)
  S.glow = Math.floor(fr(own + slow + (s - 0.5 * ab(w)) / wave) * 9);
  if (d > half - 0.06) S.glow = S.glow < 4 ? 6 : 8;
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  const c = j * A.W + i, floor = isFloor(i, j), br = bridgeOf[c];
  if (br) {
    const u = br === 1 ? px : py, k = Math.floor(u / 0.18);
    S.m = WOOD; S.v = (h2(k, 1, 21) - 0.5) * 0.9 - (fr(u / 0.18) < 0.2 ? 1.0 : 0) + 0.1;
    return;
  }
  const R = riverAt(px, py), Q = raceAt(px, py);
  if (Q[0] < RACE) { running(Q[0], Q[1], Q[2], RACE, 5.2, Q[2] > 11, px, py); return; }
  if (Q[0] < RACE + 0.2) { S.m = STONE; S.v = fr(Q[2] * 1.6) < 0.08 ? -1.6 : (h2(Math.floor(Q[2] * 1.6), 2, 22) - 0.5) * 0.8 + 0.4; return; }
  if (R[0] < RIVER) { running(R[0], R[1], R[2], RIVER, 3.6, py > 40.5, px, py); return; }
  if (R[0] < RIVER + (floor ? 0.42 : 0.8)) {
    // (its bank: the far one a dark step of earth, the near one grass that hangs over)
    const e = mx(0, R[0] - RIVER), n = noise(px * 2.3, py * 2.3, 23) * 0.24;
    if (e < 0.2 + n * 0.5) { S.m = EARTH; S.v = e < 0.1 ? -2.2 : -1; S.gloss = 0; } else { S.m = LEAF; S.v = (noise(px * 3, py * 3, 24) > 0.55 ? 0.5 : -0.6); }
    return;
  }
  if (!floor && LU[c] === GRASS) { S.m = LEAF; S.v = (noise(px * 0.8, py * 0.8, 25) - 0.5) * 1.6 + (noise(px * 3.2, py * 3.2, 26) > 0.68 ? 0.8 : 0) - 0.2; return; }
  const yard = land.yards.some((q: number[]) => px > q[0] + noise(py, 1, 27) - 0.5 && px < q[2] + noise(py, 2, 27) - 0.5 && py > q[1] + noise(px, 3, 27) - 0.5 && py < q[3] + noise(px, 4, 27) - 0.5);
  if (yard && floor) {
    // (the beating floor: small worn setts in courses, as the old look had them; their joints quiet)
    const wob = 0.05 * noise(px * 2.1, py * 2.1, 30), row = Math.floor((py + wob) / 0.26), a = fr((py + wob) / 0.26), u = px / (0.36 + 0.08 * h2(row, 5)) + h2(row, 6), k = Math.floor(u), b = fr(u), r = h2(k, row, 28);
    S.m = STONE; S.v = (r > 0.87 ? 0.65 : r < 0.12 ? -0.65 : (r - 0.5) * 0.25) - 0.35 + (noise(px * 0.5, py * 0.5, 29) - 0.5) * 0.7;
    if (a < 0.13 || b < 0.1) { S.v -= 0.75; if (h2(k, row, 32) < 0.1) (S.m = LEAF), (S.v = -0.8); } else if (a > 0.85) S.v += 0.3;
    return;
  }
  const t = trackAt(px, py);
  if (t < 0.62 && floor) {
    const wob = 0.05 * Math.sin(px * 1.7 + py), e = ab(t - 0.4 + wob);
    S.m = EARTH; S.v = e < 0.13 ? -1.5 : (noise(px * 1.4, py * 1.4, 31) - 0.5) * 0.8 - 0.1;
    if (t < 0.2 && noise(px * 1.8, py * 1.8, 32) > 0.45) (S.m = STUB), (S.v = 0.1);
    return;
  }
  // STUBBLE: broad beds, each cut its own way; in them swaths of cut straw, each a bright rib with a long toothed shadow toward us
  const a = Math.floor((px + 1.6 * noise(px * 0.16, py * 0.16, 33) + (Math.floor(py / 10) & 1) * 5) / 11), b = Math.floor((py + 1.2 * noise(px * 0.16, py * 0.16, 34)) / 10), bed = h2(a, b, 35);
  // (what a bed is: gold stubble, mown green, turned earth; their edges are fields' edges)
  if (floor && bed > 0.76) { S.m = LEAF; const k = (px - py) * 3.1; S.v = -0.45 + (noise(px * 0.2, py * 0.2, 25) - 0.5) * 0.7 + (fr(k) < 0.3 && h2(Math.floor(k), Math.floor((px + py) * 2.2), 26) > 0.78 ? 0.9 : 0); return; }
  if (floor && bed > 0.6) { S.m = EARTH; const f = fr((bed > 0.68 ? px : py) / 0.62 + 0.1 * Math.sin((bed > 0.68 ? py : px) * 0.7)); S.v = f < 0.3 ? -1.2 : f < 0.45 ? 0.5 : -0.1; return; }
  S.m = STUB; S.v = (bed - 0.3) * 0.9 + (noise(px * 0.2, py * 0.2, 36) - 0.5) * 0.6;
  const T = bed < 0.3, u = T ? px : py, v = T ? py : px, wide = 2.1, off = 0.5 * Math.sin(v * 0.23 + bed * 9) , n = Math.floor((u + off) / wide), e = u + off - n * wide - 0.35 * h2(n, 3, 38), there = noise(v * 0.16 + n * 0.9, u * 0.12, 39) > 0.6 && h2(n, 8, 39) > 0.25;
  if (there && floor) {
    // (a row of loose tufts, no two alike, gaps between; each its own long shade)
    const k = Math.floor(v / 0.2 + 0.4 * n), f = ab(fr(v / 0.2 + 0.4 * n) - 0.5) * 2, big = h2(k, n, 40), rib = (0.12 + 0.2 * big) * (1 - 0.6 * f * f), long = rib + (0.2 + 0.4 * big) * (1 - f);
    if (big > 0.2) {
      if (ab(e) < rib) { S.m = CORN; S.v = (e < -rib * 0.3 ? 0.8 : -0.5) + (fr(v / 0.055 + e * 3) < 0.3 ? -0.8 : 0.2); }
      else if (e > 0 && e < long) { S.m = STUB; S.lit = 3; }
    }
  } else if (fr(u / 0.42 + 0.1 * Math.sin(v * 0.8)) < 0.2 && h2(Math.floor(u / 0.42), Math.floor(v / 0.19), 44) > 0.86 - 0.5 * noise(px * 0.4, py * 0.4, 43)) S.v += h2(Math.floor(v / 0.19), n, 45) < 0.5 ? 0.75 : -0.8;
}
function stoneSkin(px: number, py: number, pz: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what !== 2) return;
  const i = Math.floor(px - nx * 0.05), j = Math.floor(py - ny * 0.05), c = j * A.W + i, h = A.wallHeight(i, j);
  if (h < 0.5) { S.m = LEAF; S.v = pz * 2 - 0.2 + (fr((px - py) * 3.1 + noise(px * 2, py * 2, 88)) < 0.35 ? -0.8 : 0.2); return; }
  S.m = CORN;
  // (the light comes through its ears; its foot is in its own shade)
  const hh = h + 0.5 * (corn(px, py) - 0.45), k = (pz - hh + 0.62) / 0.62, side = nz < 0.5;
  S.v = mx(-1.2, mn(2.6, k * 2.9)) - 0.5 + (noise(px * 0.16, py * 0.16, 87) - 0.45) * 2.6;
  if (nz > 0.35 || k > 0.8) {
    // (each ear drawn, four dots wide and eight high, standing in its own column: a lit tip, its body, the gap under it; what is large over them all is
    //  how the field stands: broad lit and shaded stretches, and the rows' soft swell. No edge catches light by itself: that is salt and pepper)
    const X = (px - py) * 32, Y = (px + py) * 16 - pz * A.ZPX, gi = Math.floor(X / 4), e = X - gi * 4, at = (Y + 40 * h2(gi, 1, 82) + 3 * Math.sin(Y * 0.21 + gi * 2.3)) / 8, f = fr(at) * 8, a = rowsX[c] ? py : px;
    const field = (noise(px * 0.16, py * 0.16, 87) - 0.45) * 2.4 + (corn(px, py) - 0.45) * 1.6 - (fr((a + 0.25 * noise(px * 0.4, py * 0.4, 85)) / 0.56) < 0.24 ? 0.7 : 0);
    const ear = f < 1.6 ? (e >= 2 && e < 3 ? 0.9 : -0.9) : e < 1 ? -0.9 : f < 3.2 ? 0.7 : f < 6.2 ? (e >= 3 ? -0.4 : 0.1) : -0.8;
    // (whether the sun is on it is asked over the ears' heads: they do not shade one another, what stands among them does)
    const sun = A.sees(px, py, hh + 0.34, 0, 0, 1);
    S.glow = mx(0, mn(7, (sun ? 4.0 : 1.9) + field * (sun ? 1.35 : 0.5) + ear * (sun ? 1 : 0.7) + (h2(gi, Math.floor(at), 89) > 0.88 ? 0.5 : 0)));
    return;
  }
  if (side) { const u = rowsX[c] ? px - py * 0.3 : py - px * 0.3; S.v += fr((ab(nx) > ab(ny) ? py : px) / 0.15 + 0.2 * Math.sin(pz * 5 + u)) < 0.4 ? -0.8 : 0.35; }
}
let bridgeOf = new Uint8Array(0);
const SKIN: Skin = { water: RUN, mist: RUND, floor: floorSkin, stone: stoneSkin, worked: [CORN, STUB], other: () => {}, ripple: () => 0, sky: () => 4, head, crisp: true, fine: true };
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, steady: m === LINEN || m === FIRE }));

/** The floor laid: its map as the game has it, and every named thing of it (tools/floor13_things.ts). */
export function layMillrace(layout: Layout, T: { things: [string, number, number, number, string][]; land: any }, stand: number[][] = []): Laid {
  A.setLight(2.5, 1.4, 7.2, -0.8, 2.3);
  A.colours(stuffs(), RAMPS[FIRE], (c) => c);
  L0 = layout; land = T.land;
  riverAt = bent(land.river); raceAt = bent(land.race);
  const tr = land.tracks.map(bent); trackAt = (x, y) => mn(...tr.map((f: (x: number, y: number) => number[]) => f(x, y)[0]));
  const L = { ...layout, tiles: layout.tiles.slice(), height: null as any, stair: null as any }, { w, h } = L;
  shutThings = [...T.things.filter((t) => t[3] || t[0].includes('stamping')).map((t) => ({ x: t[1], y: t[2] })), ...(layout as any).hazards.map((q: any) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 }))];
  willowsAt = T.things.filter((t) => t[0].includes('willow')).map((t) => ({ x: t[1], y: t[2] }));
  begins = new Set(stand.map(([x, y]) => `${Math.floor(x)},${Math.floor(y)}`));
  LINES = deal();
  // (what no screen ever shows is not there)
  const seen = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (layout.tiles[j * w + i] === 1 && (layout.tiles[j * w + i + 1] !== 1 || layout.tiles[j * w + i - 1] !== 1 || layout.tiles[(j + 1) * w + i] !== 1 || layout.tiles[(j - 1) * w + i] !== 1)) for (let b = -22; b <= 22; b++) for (let a = -22; a <= 22; a++) if (ab(a - b) <= 22 && ab(a + b) <= 22) { const x = i + a, y = j + b; if (x > 0 && y > 0 && x < w && y < h) seen[y * w + x] = 1; }
  for (let c = 0; c < w * h; c++) if (!seen[c] && L.tiles[c] !== 1) L.tiles[c] = 0;
  A.begin({ ...L, tiles: L.tiles.map(() => 0) }, SKIN); // (its size, for `lie`)
  bridgeOf = new Uint8Array(A.W * A.H);
  for (const b of land.bridges) for (const t of b.tiles) bridgeOf[Math.floor(t / w) * A.W + (t % w)] = b.alongX ? 1 : 2;
  lie();
  A.begin(L, SKIN, 2, undefined, high);
  // the bridges' rails
  for (const b of land.bridges) {
    const X = b.tiles.map((t: number) => t % w), Y = b.tiles.map((t: number) => Math.floor(t / w)), x0 = mn(...X), x1 = mx(...X) + 1, y0 = mn(...Y), y1 = mx(...Y) + 1;
    for (const s of [0, 1]) {
      const p = b.alongX ? (s ? y1 + 0.08 : y0 - 0.08) : s ? x1 + 0.08 : x0 - 0.08, q0 = b.alongX ? x0 : y0, q1 = b.alongX ? x1 : y1;
      for (let u = q0; u < q1; u++) put((x, y, z) => { const a = b.alongX ? x : y, e = b.alongX ? y : x; return mx(mn(mx(ab(e - p) - 0.03, ab(z - 0.46) - 0.035), mx(ab(e - p) - 0.04, ab(a - u - 0.5) - 0.04, z - 0.54)), u - a, a - u - 1); }, WOOD, b.alongX ? [u, p - 0.08, 0, u + 1, p + 0.08, 0.75] : [p - 0.08, u, 0, p + 0.08, u + 1, 0.75], true, u + 0.5 + p);
    }
  }
  const solid = new Set(layout.props.map((p: any) => `${Math.floor(p.x)},${Math.floor(p.y)}`));
  T.things.forEach(([name, x, y, , kind], i) => { if (kind === 'piece' && !solid.has(`${Math.floor(x)},${Math.floor(y)}`) && !name.includes('drying lines') && !name.includes('water wheel') && !name.includes('stamping')) thing(name, x, y, i); });
  // stooks in the cut fields, and hills of coats waiting beside the way
  for (let j = 4; j < h; j += 2) for (let i = 4; i < w; i += 2) { const c = j * A.W + i; if (LU[c] === CUT && !isFloor(i, j) && !isFloor(i - 1, j) && !isFloor(i, j - 1) && !isFloor(i + 1, j) && !isFloor(i, j + 1) && A.kindAt(i, j) && h2(i, j, 61) < 0.42) stook(i + h2(i, j, 62), j + h2(i, j, 63), 0.85 + 0.3 * h2(i, j, 64)); }
  const heaps: number[][] = [];
  for (let j = 6; j < h - 6; j++) for (let i = 6; i < w - 6; i++) {
    if (isFloor(i, j) || LU[j * A.W + i] === WET || h2(i, j, 65) > 0.16 || !(isFloor(i + 2, j + 1) || isFloor(i + 1, j + 2)) || isFloor(i + 1, j + 1)) continue;
    if (heaps.some((q) => hy(q[0] - i, q[1] - j) < 9) || LINES.some((l) => { const n = lengthOf(l), x = mn(mx(i, l.x), l.along === 'x' ? l.x + n : l.x), y = mn(mx(j, l.y), l.along === 'y' ? l.y + n : l.y); return hy(x - i, y - j) < 3.2; })) continue;
    heaps.push([i + 0.5, j + 0.5, 0.95 + 0.55 * h2(i, j, 66)]);
  }
  heaps.forEach(([x, y, r], k) => { coats(x, y, r, r * 0.95, k + 40); });
  const movers: Mover[] = [], M = (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[]): void => { movers.push({ kind: kind as Mover['kind'], i, x, y, steps, own: kind === 'sheet' }); };
  // THE WASHING
  const sheets: (number | string)[][] = [], poles: number[][] = [];
  LINES.forEach((l, li) => {
    posts(l);
    const at = spread(l);
    l.hangs.forEach((name, hi) => {
      const u = at.from[hi];
      const n = sheets.length, q = SHAPES[name], X = l.x + (l.along === 'x' ? u + q.w / 2 : 0), Y = l.y + (l.along === 'y' ? u + q.w / 2 : 0), from = u;
      M('sheet', n, X, Y, Array.from({ length: SWAYS + LIFTS }, (_, k) => cloth(l, from, name, k, (n & 1) * 1.7)));
      // (the last one's shadow is Godot's: it goes as the sheet is torn away)
      if (l !== LAST) for (const g of cloth(l, from, name, 0, (n & 1) * 1.7)) A.add({ ...g, ghost: true });
      sheets.push([li, X, Y, l.along, q.w, q.l]);
    });
    for (const p of at.poles) { const x = Math.floor((l.along === 'x' ? l.x + p : l.x) - (p ? 0.01 : 0)), y = Math.floor(l.along === 'x' ? l.y : l.y + p); if (isFloor(x, y) && layout.walk[y * w + x]) poles.push([x, y]); }
  });
  for (const p of layout.props as any[]) M('prop', p.i, p.x, p.y, p.kind === 'chest' ? [strongbox(p.x, p.y, false), strongbox(p.x, p.y, true)] : [basket(p.x, p.y, false), basket(p.x, p.y, true)]);
  M('wheel', 0, WX, WY, Array.from({ length: TURNS }, (_, k) => wheel(k)));
  for (const g of wheel(0)) A.add({ ...g, ghost: true });
  (layout as any).hazards.forEach((q: any, i: number) => { if (byWheel(q)) put((x, y, z) => mx(ab(x - q.x - q.w / 2) - q.w / 2 + 0.04, ab(y - q.y - q.h / 2) - q.h / 2 + 0.04, z - 0.05), WOOD, [q.x, q.y, 0, q.x + q.w, q.y + q.h, 0.06], false, q.x + q.y, (_x, y) => (fr(y * 3) < 0.12 ? -1.6 : -0.3)); else hammerFrame(q); M('trap', i, q.x + q.w / 2, q.y + q.h / 2, Array.from({ length: 7 }, (_, k) => (byWheel(q) ? hooks(q, k) : hammers(q, k)))); });
  const B = land.bells, swing = [0, 0, 0.34, -0.32, 0]; // (asleep, awake, ringing two ways, hanging still: act2/bells.gd)
  B.bells.forEach((b: any, i: number) => M(`bell${i}`, 0, b.x, b.y, swing.map((s) => bellAt(b.x, b.y, 1.78, 0.2, s, false))));
  M('muffled', 0, B.muffled.x, B.muffled.y, swing.map((s, k) => bellAt(B.muffled.x, B.muffled.y, 2.36, 0.3, s, k === 0)));
  postern();
  M('onward', 0, ON.x, ON.y, Array.from({ length: 8 }, (_, k) => leaf(k / 7)));
  A.seal();
  return { movers, more: { sheets, sways: SWAYS, lifts: LIFTS, turns: TURNS, poles, great: LINES.indexOf(GREAT), corn: A.rowOf(CORN), flows: FLOWS.map((m) => A.rowOf(m)), last: LINES.indexOf(LAST), linen: A.rowOf(LINEN), heaps, lines: LINES } };
}
