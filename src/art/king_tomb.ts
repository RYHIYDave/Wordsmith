// THE KING'S TOMB ANEW: floor 1 as one place under one moon (behind PRISON_ANEW, godot/scripts/prison_anew.gd; baked by
// tools/godot_king_tomb.ts). The map is the game's own (layout.json: its walls, its floor, its cut corners); what stands on it is a
// solid thing with a shape, and every dot of the picture is found by following the eye's line till it meets one.
//   THE LIGHT: the moon stands outside, upper left. What it passes (a grate, a fallen vault with roots in it, a cracked dome) is drawn
//     once, as a mask on the floor's own plane (`HOLES`): a dot is lit if, followed down the light's way, it lands in an open piece of
//     the mask, and nothing solid stands between it and the moon. So the bars and the branches lie on the floor, climb the walls, and
//     every pillar, tomb and king throws a sharp shadow: none of them is drawn.
//   THE TONES: nine a material, the colour turning to violet as it darkens; a torch's warmth pulls a dot toward a second ramp. A dot is
//     one number: its material and warmth x 9 + its tone + 1; 0 is nothing (the deep is seen there).
//   Units: a tile is 1; a height of 1 is ZPX dots. A dot (sx, sy) is what is at ((x - y) * 32, (x + y) * 16 - z * ZPX).

export const ZPX = 39.2;
const K = ZPX / 32; // x and y gained for each unit of height along the eye's line
/** The light's way over the floor for each unit it falls: to the lower right. */
export let AX = 1.25, AY = -0.52;
let LX = 0, LY = 0, LZ = 1; // toward the moon
let TOP = 5.3;
let FOOT = -5.2;
/** Another floor's light and reach: the light's way over the floor for each unit it falls; how high and how deep anything stands. */
export function setLight(ax: number, ay: number, top = 5.3, foot = -5.2): void {
  AX = ax; AY = ay; TOP = top; FOOT = foot;
  const l = Math.hypot(AX, AY, 1);
  LX = -AX / l; LY = -AY / l; LZ = 1 / l;
}
setLight(AX, AY);
/** WHAT ANOTHER FLOOR DOES ITS OWN WAY (null: the king's tomb). `walls`: how high each wall is, and all that is built on it. `top`: the
 * shape of a wall's head. `skin`: what a dot is made of and its drawing, before the light. `sky`: open sky, no mask; the tone of the
 * sky in standing water. */
export type Skin = { what: number; o: Obj | null; tile: number; px: number; py: number; pz: number; nx: number; ny: number; nz: number; m: number; v: number; gloss: number };
export type Own = {
  walls: (L: Layout) => void;
  thing: (t: Thing) => void;
  top: (c: number, x: number, y: number, z: number, p: number, h: number) => number;
  skin: (q: Skin) => void;
  sky: (px: number, py: number, rip: number) => number;
  more?: (L: Layout) => void; // what else is built, after the walls
};
let own: Own | null = null;
export const setOwn = (o: Own | null): void => { own = o; };

// --- numbers from places ---
export function h2(i: number, j: number, s = 0): number {
  let n = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 15), 1911520717);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function noise(x: number, y: number, s = 0): number {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v;
}

// --- the stuffs ---
export type RGB = [number, number, number];
export const FLAG = 0, MARBLE = 1, BARK = 2, MOSS = 3, BRONZE = 4, IRON = 5, CLOTH = 6, BONE = 7, WATER = 8, WOOD = 9, FIRE = 10, MIST = 11;
export const RAMPS: RGB[][] = [
  /* flag   */ [[18, 18, 44], [26, 29, 64], [36, 43, 88], [50, 62, 112], [70, 88, 140], [102, 124, 170], [146, 168, 200], [194, 212, 226], [236, 244, 242]],
  /* marble */ [[22, 18, 46], [34, 29, 68], [49, 44, 94], [68, 65, 120], [94, 96, 150], [130, 136, 182], [174, 180, 208], [216, 218, 226], [248, 245, 236]],
  /* bark   */ [[24, 16, 38], [40, 25, 54], [60, 37, 66], [84, 54, 76], [112, 78, 86], [146, 110, 102], [184, 152, 126], [218, 196, 162], [242, 230, 202]],
  /* moss   */ [[16, 24, 42], [20, 37, 54], [28, 54, 62], [40, 74, 66], [60, 98, 68], [92, 130, 76], [122, 148, 112], [162, 182, 146], [208, 218, 190]],
  /* bronze */ [[16, 26, 46], [22, 41, 62], [31, 60, 76], [44, 86, 90], [62, 116, 106], [94, 152, 128], [126, 170, 144], [168, 196, 162], [212, 222, 192]],
  /* iron   */ [[18, 16, 36], [25, 24, 50], [35, 35, 66], [48, 50, 84], [66, 70, 104], [92, 98, 132], [132, 140, 168], [184, 192, 210], [234, 240, 248]],
  /* cloth  */ [[28, 14, 44], [46, 20, 60], [70, 28, 72], [98, 38, 80], [128, 52, 84], [158, 76, 92], [190, 110, 110], [216, 154, 142], [238, 200, 182]],
  /* bone   */ [[32, 25, 50], [50, 41, 70], [74, 63, 92], [102, 92, 114], [134, 124, 134], [168, 158, 156], [200, 192, 178], [228, 222, 202], [250, 246, 228]],
  /* water  */ [[16, 20, 48], [20, 30, 66], [27, 42, 86], [38, 60, 110], [56, 86, 138], [88, 124, 172], [136, 170, 206], [192, 216, 232], [242, 250, 252]],
  /* wood   */ [[26, 16, 36], [42, 25, 48], [62, 37, 56], [86, 52, 62], [114, 74, 70], [146, 102, 84], [180, 138, 108], [212, 180, 144], [238, 220, 186]],
  /* fire   */ [[70, 24, 40], [120, 36, 36], [176, 58, 32], [222, 92, 34], [246, 136, 46], [254, 180, 76], [255, 214, 122], [255, 238, 178], [255, 252, 232]],
  /* mist   */ [[28, 29, 66], [33, 35, 76], [39, 42, 88], [46, 51, 101], [55, 62, 115], [67, 76, 130], [82, 93, 147], [102, 115, 166], [130, 144, 188]],
];
const WARM: RGB[] = [[40, 18, 40], [68, 28, 44], [102, 42, 44], [140, 62, 46], [178, 90, 52], [212, 124, 64], [236, 164, 88], [250, 204, 128], [255, 238, 184]];
/** (material, warmth 0 to 2) -> its row; built with the list of colours. */
const ROW: number[][] = [];
export const COLOURS: RGB[] = [];
/** The same dots with a cloud before the moon: what was lit falls back, a torch's warmth stays. */
export const CLOUDED: RGB[] = [];
/** The list of colours from a floor's stuffs (its own nine tones for each of the twelve). */
export function mix(ramps: RGB[][]): void {
 COLOURS.length = CLOUDED.length = 0;
 COLOURS.push([0, 0, 0]);
 CLOUDED.push([0, 0, 0]);
 ramps.forEach((r, m) => {
  ROW[m] = [];
  const own = m === FIRE || m === MIST || m === WATER || m === MOSS;
  for (let w = 0; w < 3; w++) {
    if (own && w) { ROW[m][w] = ROW[m][0]; continue; }
    ROW[m][w] = COLOURS.length;
    r.forEach((c, i) => {
      const k = w === 0 ? 0 : w === 1 ? 0.3 : 0.76, base = r[4], g = (base[0] + base[1] + base[2]) / 330;
      COLOURS.push([0, 1, 2].map((q) => Math.round(Math.min(255, c[q] * (1 - k) + WARM[i][q] * (0.75 + 0.25 * g) * k))) as RGB);
    });
    const at0 = ROW[m][w], keep = m === FIRE || m === MIST ? 1 : w === 2 ? 0.8 : w === 1 ? 0.5 : 0.26;
    r.forEach((_, i) => { const t = i < 4 ? i : 4 + (i - 4) * keep, a = Math.floor(t), b = Math.min(8, a + 1); CLOUDED.push([0, 1, 2].map((q) => Math.round(COLOURS[at0 + a][q] * (1 - t + a) + COLOURS[at0 + b][q] * (t - a))) as RGB); });
  }
 });
 if (COLOURS.length > 256) throw new Error(`too many colours: ${COLOURS.length}`);
}
mix(RAMPS);

// --- the map ---
export type Layout = { w: number; h: number; tiles: number[]; cut: number[]; height: number[]; walk: number[]; doors: any[]; rooms: any[] };
export type Thing = { what: string; x: number; y: number };
export let W = 0, H = 0;
export let kind: Uint8Array; // 0 nothing, 1 floor, 2 wall
let cut: Uint8Array;
let raised: Uint8Array;
export let wh: Float32Array; // a wall's height
export let tall: Uint8Array; // a wall nobody can stand behind: it is of the ground's picture
export let sunk: Uint8Array; // floor under water
export const RAISE = 0.41;

export type F3 = (x: number, y: number, z: number) => number;
export type Obj = { f: F3; m: number | ((x: number, y: number, z: number) => number); x0: number; y0: number; x1: number; y1: number; z0: number; z1: number; stand: boolean; d: number; id: number; soft?: number; paint?: number };
export let objs: Obj[] = [];
export let carves: { f: F3; x0: number; y0: number; x1: number; y1: number; z1: number }[] = [];
let cells: Obj[][] = [];
let ccells: typeof carves[] = [];
export type Lamp = { x: number; y: number; z: number; r: number; k: number; dark?: boolean }; // (dark: light with no flame of its own)
export let lamps: Lamp[] = [];
/** Where a waypoint lies (it glows by itself: prison_anew.gd). */
export let marks: number[][] = [];
let lcells: Lamp[][] = [];
type Brass = { x: number; y: number; alongX: boolean; k: number };
let brasses: Brass[] = [];
const NONE: Obj[] = [];

export function add(o: Partial<Obj> & { f: F3; box: number[]; m: Obj['m'] }): Obj {
  const [x0, y0, z0, x1, y1, z1] = o.box;
  const q: Obj = { f: o.f, m: o.m, x0, y0, z0, x1, y1, z1, stand: !!o.stand, d: o.d ?? x0 + y0, id: objs.length + 1 + W * H, paint: o.paint };
  objs.push(q);
  return q;
}

// --- shapes: flat pieces with edges ---
const mx = Math.max, mn = Math.min, ab = Math.abs;
export const box = (x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): number => mx(ab(x - cx) - rx, ab(y - cy) - ry, ab(z - cz) - rz);
export const oct = (x: number, y: number, r: number): number => mx(ab(x), ab(y), (ab(x) + ab(y)) * 0.7071) - r;
/** A box standing on z0, wide (rx, ry) at its foot and k of that at its top. */
export const taper = (x: number, y: number, z: number, z0: number, z1: number, rx: number, ry: number, k: number): number => {
  const t = (z - z0) / (z1 - z0), s = 1 + (k - 1) * mn(1, mx(0, t));
  return mx(mx(ab(x) - rx * s, ab(y) - ry * s, (ab(x) / rx + ab(y) / ry - 1.45 * s) * mn(rx, ry) * 0.75) * 0.9, z0 - z, z - z1);
};
export function capsule(x: number, y: number, z: number, a: number[], b: number[], ra: number, rb: number): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz + 1e-9)));
  return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - (ra + (rb - ra) * t);
}

/** A KING OF STONE, standing: (u across, w out of the wall, z up from his feet), 1.75 high; `bone`: dead in his armour. */
export function king(u: number, w: number, z: number, s: number): number {
  const a = ab(u);
  // robe in three folds, a mantle, shoulders
  const fold = 0.028 * (ab(((u * 9 + 20) % 1) - 0.5) * 4 - 1);
  let d = taper(u, w, z, 0, 0.95, 0.29, 0.19, 0.72) + (z < 0.9 ? fold * (w > 0 ? 1 : 0) : 0);
  d = mn(d, taper(u, w, z, 0.85, 1.32, 0.25, 0.17, 1.12));
  d = mn(d, mx(ab(z - 1.29) - 0.06, a - 0.34 + mx(0, z - 1.27) * 1.2, ab(w) - 0.17));
  // mantle hanging from the shoulders at both sides
  d = mn(d, box(a, w, z, 0.31, -0.04, 0.72, 0.055, 0.15, 0.6));
  // arms bent to the sword's hilt
  d = mn(d, capsule(a, w, z, [0.33, 0.0, 1.22], [0.3, 0.13, 0.98], 0.07, 0.065));
  d = mn(d, capsule(a, w, z, [0.3, 0.13, 0.98], [0.03, 0.25, 0.96], 0.062, 0.05));
  // sword, point down
  d = mn(d, box(u, w, z, 0, 0.27, 0.5, 0.038, 0.018, 0.5), box(u, w, z, 0, 0.27, 0.88, 0.15, 0.028, 0.026), box(u, w, z, 0, 0.27, 1.03, 0.03, 0.03, 0.035));
  // head, beard, crown
  const hw = w - 0.03;
  d = mn(d, mx(ab(u) - 0.1, ab(hw) - 0.11, ab(z - 1.49) - 0.135, (ab(u) + ab(hw)) * 0.7071 - 0.12));
  if (!s) d = mn(d, mx(a - 0.085 + mx(0, 1.42 - z) * 0.5, ab(hw - 0.1) - 0.045, ab(z - 1.36) - 0.12));
  const pt = 0.055 * (ab(((u * 11 + 20.5) % 1) - 0.5) * 2);
  d = mn(d, mx(oct(u, hw, 0.135), -oct(u, hw, 0.1), 1.56 - z, z - 1.66 - pt));
  // the eyes' hollows and the mouth
  d = mx(d, -box(a, hw, z, 0.045, 0.12, 1.5, 0.026, 0.05, 0.02));
  return d;
}
/** A KING LYING on his tomb: u along him (feet at -1, head at +1), w across, z up from the lid. */
function lying(u: number, w: number, z: number): number {
  const a = ab(w);
  const fold = 0.02 * (ab(((w * 10 + 20) % 1) - 0.5) * 4 - 1);
  const wide = u < 0.1 ? 0.2 + 0.05 * -u : 0.24;
  let d = mx(ab(u + 0.2) - 0.68, a - wide, z - 0.17 + a * 0.35 + (u < 0.05 ? fold : 0)) * 0.85;
  d = mn(d, mx(ab(u - 0.36) - 0.13, a - 0.29, z - 0.2 + a * 0.3) * 0.9);
  d = mn(d, box(u, a, z, -0.86, 0.09, 0.1, 0.07, 0.065, 0.14));
  d = mn(d, capsule(u, a, z, [0.3, 0.27, 0.12], [0.02, 0.05, 0.22], 0.06, 0.05));
  d = mn(d, box(u, w, z, -0.25, 0, 0.215, 0.42, 0.03, 0.02), box(u, w, z, 0.13, 0, 0.22, 0.028, 0.13, 0.024));
  d = mn(d, mx(ab(u - 0.68) - 0.17, a - 0.24, z - 0.09));
  d = mn(d, mx(ab(u - 0.66) - 0.12, a - 0.1, ab(z - 0.19) - 0.11, (ab(u - 0.66) + a) * 0.7071 - 0.13));
  d = mn(d, mx(ab(u - 0.8) - 0.045, a - 0.13, ab(z - 0.19) - 0.13));
  d = mn(d, box(u, w, z, 0.5, 0, 0.2, 0.07, 0.05, 0.05));
  return d;
}
/** A chain from a to b, sagging: links turned by turns. */
export function chain(x: number, y: number, z: number, a: number[], b: number[], r: number): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], l = Math.hypot(ux, uy, uz);
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const t = mn(l, mx(0, (px * ux + py * uy + pz * uz) / l)), qx = px - (ux * t) / l, qy = py - (uy * t) / l, qz = pz - (uz * t) / l;
  const step = r * 3.1, i = Math.floor(t / step), f = t / step - i - 0.5;
  const flat = Math.hypot(qx, qy), up = ab(qz);
  const wide = i & 1 ? mx(flat - r, up - r * 0.45) : mx(flat - r * 0.45, up - r);
  return mx(wide, (ab(f) - 0.47) * step * 0.6);
}

// --- laying it all out ---
export const at = (i: number, j: number): number => (i < 0 || j < 0 || i >= W || j >= H ? 0 : kind[j * W + i]);
const isFloor = (i: number, j: number): boolean => at(i, j) === 1;

/** Everything that stands on the map `L`; `things`: what stands there today and where (from the look of today). */
export function lay(L: Layout, things: Thing[], ways: { up?: { x: number; y0: number; y1: number }; boss?: { x: number; y0: number; y1: number } }): void {
  // (twelve tiles more past its far edges, so that what stands there has room for its foot)
  W = L.w + 12; H = L.h + 12;
  const wide = (a: number[]): Uint8Array => { const o = new Uint8Array(W * H); for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) o[j * W + i] = a[j * L.w + i]; return o; };
  kind = wide(L.tiles); cut = L.cut ? wide(L.cut) : new Uint8Array(W * H); raised = L.height ? wide(L.height) : new Uint8Array(W * H);
  wh = new Float32Array(W * H); tall = new Uint8Array(W * H); sunk = new Uint8Array(W * H);
  objs = []; carves = []; lamps = []; brasses = []; marks = [];
  // (HOW HIGH A WALL MAY STAND: as high as it can without hiding a tile he may walk on)
  if (own) own.walls(L);
  else for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (at(i, j) !== 2 && !cut[j * W + i]) continue;
    let k = 1;
    for (; k <= 6; k++) if (isFloor(i - k, j - k) || isFloor(i - k, j - k + 1) || isFloor(i - k + 1, j - k)) break;
    const h = k >= 6 ? 3.9 : k >= 5 ? 3.1 : 2;
    tall[j * W + i] = h > 2 ? 1 : 0;
    wh[j * W + i] = h > 2 ? h + (Math.floor(noise(i * 0.55, j * 0.55, 5) * 3) - 1) * 0.42 : h;
    // (WHERE THE FLOOR BREAKS OFF: a near wall with nothing but the deep before it, fallen for a stretch)
    if (h <= 2 && (isFloor(i - 1, j) || isFloor(i, j - 1))) {
      let open = true;
      for (let q = 1; q <= 7 && open; q++) for (let s = -2; s <= 2; s++) if (at(i + q + (s > 0 ? s : 0), j + q + (s < 0 ? -s : 0)) || (isFloor(i - 1, j) && at(i + q, j)) || (isFloor(i, j - 1) && at(i, j + q))) { open = false; break; }
      const run = isFloor(i - 1, j) ? j : i, line = isFloor(i - 1, j) ? i : j + 1000;
      const br = noise(run / 4.2, line * 3.7, 9);
      if (open && br > 0.42) wh[j * W + i] = br > 0.52 ? 0.02 : 0.95;
    }
  }
  const run = (i: number, j: number, face: 'x' | 'y'): boolean => {
    if (!tall[j * W + i] || at(i, j) !== 2 || cut[j * W + i]) return false;
    return face === 'y' ? isFloor(i, j + 1) : isFloor(i + 1, j);
  };
  // (THE TALL WALLS IN BAYS: a pier, then what stands between two piers)
  if (!own) for (const face of ['x', 'y'] as const) {
    const outer = face === 'y' ? H : W, inner = face === 'y' ? W : H;
    for (let o = 0; o < outer; o++) for (let q = 0; q < inner; q++) {
      const is = (n: number): boolean => (face === 'y' ? run(n, o, 'y') : run(o, n, 'x'));
      if (!is(q)) continue;
      let e = q;
      while (e < inner && is(e)) e++;
      bays(face, o + 1, q, e);
      q = e;
    }
  }
  if (ways.up) gateUp(ways.up);
  if (ways.boss) bossGate(ways.boss);
  own?.more?.(L);
  for (const t of things) (own ? own.thing : thing)(t);
  if (!own) for (const r of L.rooms) if (r.w >= 14 && r.h >= 14) roomFloor(r);
  // (the lists by tile)
  cells = Array.from({ length: W * H }, () => NONE);
  ccells = Array.from({ length: W * H }, () => []);
  lcells = Array.from({ length: W * H }, () => []);
  const over = (b: { x0: number; y0: number; x1: number; y1: number }, g: number, f: (c: number) => void): void => {
    for (let j = mx(0, Math.floor(b.y0 - g)); j <= mn(H - 1, Math.floor(b.y1 + g)); j++) for (let i = mx(0, Math.floor(b.x0 - g)); i <= mn(W - 1, Math.floor(b.x1 + g)); i++) f(j * W + i);
  };
  for (const o of objs) over(o, 0.9, (c) => { if (cells[c] === NONE) cells[c] = []; cells[c].push(o); });
  for (const o of carves) over(o, 0.1, (c) => ccells[c].push(o));
  for (const l of lamps) over({ x0: l.x - l.r, y0: l.y - l.r, x1: l.x + l.r, y1: l.y + l.r }, 0, (c) => lcells[c].push(l));
}

/** (u along the wall, w out of it) to the map, for a face at `p`. */
export const uw = (face: 'x' | 'y', p: number) => (f: F3): F3 => (face === 'y' ? (x, y, z) => f(x, y - p, z) : (x, y, z) => f(y, x - p, z));
export const ubox = (face: 'x' | 'y', p: number, u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] =>
  face === 'y' ? [u0, p + w0, z0, u1, p + w1, z1] : [p + w0, u0, z0, p + w1, u1, z1];

function bays(face: 'x' | 'y', p: number, a: number, b: number): void {
  const T = uw(face, p), n = mx(1, Math.round((b - a) / 3.6)), wide = (b - a) / n;
  const put = (f: F3, m: Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, paint = 0): Obj => add({ f: T(f), m, box: ubox(face, p, u0, w0, z0, u1, w1, z1), paint });
  const hAt = (u: number): number => (face === 'y' ? wh[(p - 1) * W + mn(b - 1, Math.floor(u))] : wh[mn(b - 1, Math.floor(u)) * W + p - 1]);
  // a plinth all along, a string course above the niches
  put((u, w, z) => mx(ab(u - (a + b) / 2) - (b - a) / 2, w - 0.12 + mx(0, z - 0.3) * 0.8, -w - 0.3, z - 0.42), MARBLE, a, 0, 0, b, 0.12, 0.42);
  put((u, w, z) => {
    if (h2(Math.floor(u * 1.5), p, 31) < 0.2) return 0.2;
    return mx(ab(u - (a + b) / 2) - (b - a) / 2, w - 0.05 - mx(0, z - 2.66) * 0.6, -w - 0.3, ab(z - 2.78) - 0.11);
  }, MARBLE, a, 0, 2.6, b, 0.17, 2.92);
  for (let i = 0; i <= n; i++) {
    const c = a + i * wide;
    const top = mn(hAt(mx(a, c - 0.5)), hAt(mn(b - 1, c + 0.5))) + 0.15;
    if (i > 0 && i < n) {
      put((u, w, z) => {
        const g = u - c;
        let d = mx(ab(g) - 0.27, w - 0.2, -w - 0.2, z - top, (ab(g) + w) * 0.7071 - 0.3);
        d = mn(d, mx(ab(g) - 0.36, w - 0.3, -w - 0.2, z - 0.52 + mx(0, w - 0.2) * 0.8));
        d = mn(d, mx(ab(g) - 0.29 - mx(0, z - 2.5) * 0.35, w - 0.23 - mx(0, z - 2.5) * 0.35, -w - 0.2, ab(z - 2.72) - 0.22));
        return d;
      }, MARBLE, c - 0.45, 0, 0, c + 0.45, 0.4, top);
      // (the vault's rib springs from it and is broken off)
      if (top > 3.4) put((u, w, z) => {
        const r = Math.hypot(w - 2.1, z - 2.7);
        return mx(ab(u - c) - 0.13, ab(r - 2.0) - 0.15, w - 0.5 - h2(i, p, 3) * 0.45, 2.8 - z) * 0.9;
      }, MARBLE, c - 0.15, 0, 2.8, c + 0.15, 1.1, 5.2);
    }
  }
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * wide, r = h2(Math.round(c), p, face === 'y' ? 17 : 23);
    const kindOf = wide < 2.6 ? 'plain' : r < 0.36 ? 'king' : r < 0.56 ? 'tomb' : r < 0.72 ? 'bone' : r < 0.86 ? 'banner' : 'root';
    const flip = face === 'x' ? -1 : 1;
    if (kindOf === 'king' || kindOf === 'bone') {
      const nw = 0.62;
      carves.push({ f: T((u, w, z) => mx(ab(u - c) - nw, -w - 0.62, 0.5 - z, z > 1.85 ? Math.hypot(u - c, z - 1.85) - nw : -1)), ...bb(ubox(face, p, c - 0.7, -0.7, 0.4, c + 0.7, 0.2, 2.6)) });
      put((u, w, z) => mx(ab(Math.hypot(mx(0, ab(u - c)), z > 1.85 ? z - 1.85 : 0) - nw - 0.09) - 0.09, w - 0.08, -w - 0.1, 0.5 - z, z - 2.6), MARBLE, c - 0.85, 0, 0.5, c + 0.85, 0.1, 2.6);
      const bone = kindOf === 'bone' ? 1 : 0;
      put((u, w, z) => king((u - c) * flip, w + 0.24, z - 0.5, bone), bone ? (x, y, z) => (z > 1.86 && z < 2.05 ? BONE : z > 2.05 ? BRONZE : z > 1.45 || z < 0.9 ? IRON : BONE) : MARBLE, c - 0.45, -0.5, 0.5, c + 0.45, 0.2, 2.3);
      // (the Warden's iron: every king is chained where he stands)
      put((u, w, z) => mn(chain(u, w, z, [c - 0.6, 0.06, 1.75], [c + 0.34, 0.03, 1.22], 0.055), chain(u, w, z, [c + 0.6, 0.06, 1.6], [c - 0.34, 0.03, 1.02], 0.055)), IRON, c - 0.7, -0.1, 0.9, c + 0.7, 0.2, 1.9);
    } else if (kindOf === 'tomb') {
      const nw = 1.28;
      carves.push({ f: T((u, w, z) => mx(ab(u - c) - nw, -w - 0.85, 0.12 - z, z > 1.0 ? Math.hypot(u - c, (z - 1.0) * 1.05) - nw : -1)), ...bb(ubox(face, p, c - 1.4, -0.9, 0.1, c + 1.4, 0.2, 2.5)) });
      put((u, w, z) => mx(ab(Math.hypot(ab(u - c), z > 1 ? (z - 1) * 1.05 : 0) - nw - 0.11) - 0.11, w - 0.1, -w - 0.1, 0.42 - z, z - 2.6), MARBLE, c - 1.6, 0, 0.4, c + 1.6, 0.12, 2.6);
      put((u, w, z) => mn(mx(box(u, w, z, c, -0.3, 0.42, 1.12, 0.36, 0.42), -mx(ab(((u - c) * 1.8 + 20) % 1 - 0.5) / 1.8 - 0.19, 0.03 - w, ab(z - 0.4) - 0.22)), box(u, w, z, c, -0.3, 0.86, 1.18, 0.42, 0.05)), MARBLE, c - 1.2, -0.8, 0, c + 1.2, 0.14, 0.95);
      put((u, w, z) => lying((u - c) * flip, w + 0.3, z - 0.91), MARBLE, c - 1, -0.7, 0.9, c + 1, 0.1, 1.35);
      put((u, w, z) => { let d = 9; for (const g of [-0.5, 0.08]) d = mn(d, chain(u, w, z, [c + g * flip, -0.66, 1.0], [c + (g + 0.05) * flip, -0.3, 1.21], 0.05), chain(u, w, z, [c + (g + 0.05) * flip, -0.3, 1.21], [c + g * flip, 0.15, 0.86], 0.05), chain(u, w, z, [c + g * flip, 0.16, 0.86], [c + (g + 0.03) * flip, 0.17, 0.05], 0.05)); return d; }, IRON, c - 0.8, -0.8, 0, c + 0.8, 0.25, 1.3);
    } else if (kindOf === 'banner') {
      const cw = 0.62;
      put((u, w, z) => {
        const g = u - c, tear = 1.0 + 0.32 * noise(u * 7, p, 3) + (h2(Math.floor(u * 9), p, 4) < 0.25 ? 0.35 : 0);
        return mx(ab(g) - cw, ab(w - 0.12 - 0.035 * Math.sin(g * 11 + z * 1.2) * mn(1, 2.7 - z)) - 0.02, z - 2.62, tear - z) * 0.75;
      }, CLOTH, c - 0.7, 0, 1, c + 0.7, 0.22, 2.7, 1);
      put((u, w, z) => mx(ab(u - c) - 0.75, oct(w - 0.13, z - 2.64, 0.04)), BRONZE, c - 0.8, 0, 2.5, c + 0.8, 0.2, 2.75);
    } else if (kindOf === 'root') {
      rootFall(face, p, c);
    }
  }
}
export const bb = (b: number[]): { x0: number; y0: number; x1: number; y1: number; z1: number } => ({ x0: b[0], y0: b[1], x1: b[3], y1: b[4], z1: b[5] });

/** ROOTS, thick as a man, through the wall's head and down over it; they fork, and end along its foot. */
export type Limb = { a: number[]; b: number[]; ra: number; rb: number };
function rootFall(face: 'x' | 'y', p: number, c: number): void {
  const T = uw(face, p);
  const L: Limb[] = [];
  const go = (u: number, w: number, z: number, r: number, du: number, seed: number, depth: number, ends: number): void => {
    let ra = r;
    for (let i = 0; i < 16 && ra > 0.035; i++) {
      const down = z > 0.22, sway = Math.sin(i * 1.15 + seed) * 0.24;
      const nu = u + (down ? du * 0.24 + sway : du * (0.42 + 0.12 * h2(i, seed, 1)));
      const nz = down ? mx(0.02 + ra * 0.2, z - 0.4 - h2(i, seed, 2) * 0.16) : mx(-0.02, ra * 0.25);
      const nw = down ? mx(w - 0.1, 0.05 + ra * 0.55 + (z < 1 ? (1 - z) * 0.22 : 0)) : mn(0.95, w + (h2(i, seed, 4) - 0.42) * 0.34);
      const rb = ra * (down ? 0.94 : 0.8);
      L.push({ a: [u, w, z], b: [nu, nw, nz], ra, rb });
      if (depth < 3 && z < ends && z > 0.3 && h2(i, seed, 5) < 0.75) go(nu, nw, nz, rb * 0.72, (h2(i, seed, 6) < 0.5 ? -1 : 1) * (0.9 + h2(i, seed, 7)), seed * 7 + i + 1, depth + 1, z);
      u = nu; w = nw; z = nz; ra = rb;
    }
  };
  const s = Math.round(c * 13 + p * 7);
  go(c - 0.5, -0.35, 4.3, 0.3, 0.55, s, 0, 2.1);
  go(c + 0.75, -0.3, 4.0, 0.2, -0.7, s + 5, 0, 2.9);
  go(c + 0.2, -0.2, 3.6, 0.11, 0.3, s + 9, 2, 1.6);
  let x0 = 1e9, x1 = -1e9, w1 = 0;
  for (const l of L) (x0 = mn(x0, l.a[0], l.b[0])), (x1 = mx(x1, l.a[0], l.b[0])), (w1 = mx(w1, l.a[1], l.b[1]));
  // (cut into stretches of a tile, so that a dot asks only those near it)
  for (let q = Math.floor(x0 - 0.4); q <= x1 + 0.4; q++) {
    const N = L.filter((l) => mn(l.a[0], l.b[0]) - l.ra < q + 1 && mx(l.a[0], l.b[0]) + l.ra > q);
    if (!N.length) continue;
    add({ f: T((u, w, z) => limbs(N, u, w, z)), m: BARK, box: ubox(face, p, q - 0.2, -0.6, 0, q + 1.2, w1 + 0.3, 4.7) });
  }
}
function limbs(N: Limb[], u: number, w: number, z: number): number {
  let d = 9;
  for (const l of N) {
    const ux = l.b[0] - l.a[0], uy = l.b[1] - l.a[1], uz = l.b[2] - l.a[2], px = u - l.a[0], py = w - l.a[1], pz = z - l.a[2];
    const q = ux * ux + uy * uy + uz * uz + 1e-9, t = mn(1, mx(0, (px * ux + py * uy + pz * uz) / q));
    const ex = px - ux * t, ey = py - uy * t, ez = pz - uz * t, r = l.ra + (l.rb - l.ra) * t;
    let e = Math.hypot(ex, ey, ez) - r;
    // (sinews that wind round it: ridges, not a tube)
    if (e < 0.12 && r > 0.06) {
      const an = Math.atan2(ey, ab(uz) > 0.3 * Math.sqrt(q) ? ex : ez) + t * 0.9;
      e += r * 0.26 * ab((((an / 6.2832) * 6 + 50) % 1) - 0.5) * 2 - r * 0.08;
    }
    if (e < d) d = e;
  }
  return d * 0.8;
}

function gateUp(g: { x: number; y0: number; y1: number }): void {
  const X = g.x, c = (g.y0 + g.y1) / 2, r = (g.y1 - g.y0) / 2;
  // the steps up to the town, behind the arch
  add({ f: (x, y, z) => { const n = Math.floor((X - 0.25 - x) / 0.42) + 1; const zt = mx(0, n) * 0.27; return mx(ab(y - c) - r, x - X + 0.25, X - 5 - x, z - zt) * 0.6; }, m: MARBLE, box: [X - 5, g.y0, 0, X, g.y1, 3.3] });
  add({ f: (x, y, z) => mx(box(x, y, z, X - 0.45, c, 1.8, 0.45, r + 0.75, 1.8), -mx(ab(y - c) - r, z > 1.7 ? Math.hypot(y - c, z - 1.7) - r : -1)), m: MARBLE, box: [X - 0.9, g.y0 - 0.8, 0, X, g.y1 + 0.8, 3.7] });
  add({ f: (x, y, z) => mx(ab(Math.hypot(ab(y - c), z > 1.7 ? z - 1.7 : 0) - r - 0.12) - 0.13, ab(x - X) - 0.1, z - 3.6), m: MARBLE, box: [X - 0.1, g.y0 - 0.4, 0, X + 0.1, g.y1 + 0.4, 3.6] });
  for (const s of [-1, 1]) {
    const y0 = c + s * (r + 0.62);
    add({ f: (x, y, z) => mn(taper(x - X - 0.12, y - y0, z, 0, 0.5, 0.34, 0.34, 0.9), king(-(y - y0), x - X - 0.12, z - 0.5, 0)), m: MARBLE, box: [X - 0.4, y0 - 0.45, 0, X + 0.5, y0 + 0.45, 2.3], stand: s > 0, d: X + y0 });
    torch(X + 0.02, y0 - s * 0.42, 1.75, 'x');
  }
}
export function torch(x: number, y: number, z: number, face: 'x' | 'y'): void {
  const dx = face === 'x' ? 0.24 : 0, dy = face === 'y' ? 0.24 : 0;
  add({ f: (a, b, c) => mn(capsule(a, b, c, [x, y, z - 0.42], [x + dx, y + dy, z - 0.08], 0.035, 0.05), mx(oct(a - x - dx, b - y - dy, 0.09), ab(c - z + 0.05) - 0.05)), m: IRON, paint: 9, box: [x - 0.1, y - 0.1, z - 0.5, x + dx + 0.1, y + dy + 0.1, z + 0.02] });
  lamps.push({ x: x + dx, y: y + dy, z: z + 0.12, r: 3.4, k: 1 });
}

/** THE WARDEN'S GATE: an arch of iron-bound stone, his mauls crossed over it, the portcullis down. Seen from its outside. */
function bossGate(g: { x: number; y0: number; y1: number }): void {
  const X = g.x, c = (g.y0 + g.y1) / 2, r = (g.y1 - g.y0) / 2;
  const hole: F3 = (x, y, z) => mx(ab(y - c) - r, z > 1.9 ? Math.hypot(y - c, z - 1.9) - r : -1);
  for (const s of [-1, 1]) {
    const y0 = c + s * (r + 0.5);
    add({ f: (x, y, z) => { const a = x - X, b = y - y0; let d = mx(ab(a) - 0.5, ab(b) - 0.5, z - 4.0, (ab(a) + ab(b)) * 0.7071 - 0.62); d = mn(d, mx(ab(a) - 0.64, ab(b) - 0.62, z - 0.5)); d = mn(d, mx(ab(a) - 0.62 + mx(0, 4.05 - z) * 0.6, ab(b) - 0.62 + mx(0, 4.05 - z) * 0.6, ab(z - 4.02) - 0.18)); return d; }, m: MARBLE, box: [X - 0.65, y0 - 0.65, 0, X + 0.65, y0 + 0.65, 4.22], stand: true, d: X + y0 });
    for (const zb of [0.95, 2.35, 3.5]) add({ f: (x, y, z) => mn(mx(ab(x - X) - 0.54, ab(y - y0) - 0.54, ab(z - zb) - 0.1, (ab(x - X) + ab(y - y0)) * 0.7071 - 0.65), Math.hypot(x - X - 0.54, ((y - y0) * 3 + 30.5) % 1 / 3 - 0.16, z - zb) - 0.06), m: IRON, box: [X - 0.55, y0 - 0.55, zb - 0.1, X + 0.61, y0 + 0.55, zb + 0.1], stand: true, d: X + y0 });
    // a spiked crown on each pier
    add({ f: (x, y, z) => { let d = mx(oct(x - X, y - y0, 0.36), ab(z - 4.27) - 0.07); for (let i = 0; i < 6; i++) d = mn(d, mx(oct(x - X - Math.cos(i * 1.047) * 0.29, y - y0 - Math.sin(i * 1.047) * 0.29, 0.085 * (1 - (z - 4.25) / (i & 1 ? 0.5 : 0.85))), 4.25 - z) * 0.8); return d; }, m: IRON, box: [X - 0.42, y0 - 0.42, 4.2, X + 0.42, y0 + 0.42, 5.15], stand: true, d: X + y0 });
    lamps.push({ x: X + 0.86, y: y0, z: 2.95, r: 3.9, k: 1.35 });
    add({ f: (x, y, z) => mn(capsule(x, y, z, [X + 0.45, y0, 2.35], [X + 0.86, y0, 2.62], 0.045, 0.055), mx(oct(x - X - 0.86, y - y0, 0.17 - mx(0, 2.74 - z) * 0.5), ab(z - 2.7) - 0.09)), m: IRON, paint: 9, box: [X + 0.4, y0 - 0.2, 2.25, X + 1.05, y0 + 0.2, 2.8], stand: true, d: X + y0 + 0.4 });
  }
  add({ f: (x, y, z) => mx(ab(x - X) - 0.4, ab(y - c) - r - 0.05, z - 4.45 + ab(y - c) * 0.34, 1.9 - z, -hole(x, y, z)), m: MARBLE, box: [X - 0.42, g.y0, 1.9, X + 0.42, g.y1, 4.5], stand: true, d: X + c + 0.2 });
  add({ f: (x, y, z) => mx(ab(Math.hypot(y - c, z > 1.9 ? z - 1.9 : 0) - r - 0.1) - 0.11, ab(x - X) - 0.47, 1.4 - z), m: IRON, box: [X - 0.5, g.y0 - 0.2, 1.4, X + 0.5, g.y1 + 0.2, 3.7], stand: true, d: X + c + 0.22 });
  // his mauls, crossed over the arch
  add({ f: (x, y, z) => { const v = z - 3.75; let d = 9; for (const s of [-1, 1]) { const along = (y - c) * 0.82 * s + v * 0.57, off = -(y - c) * 0.57 * s + v * 0.82; d = mn(d, mx(ab(along) - 1.15, ab(off) - 0.06, ab(x - X - 0.47) - 0.06), mx(ab(along - 1.1) - 0.24, ab(off) - 0.33, ab(x - X - 0.5) - 0.15), mx(ab(ab(along - 1.1) - 0.2) - 0.035, ab(off) - 0.36, ab(x - X - 0.5) - 0.18)); } return d; }, m: IRON, box: [X + 0.3, c - 1.5, 2.6, X + 0.72, c + 1.5, 5.0], stand: true, d: X + c + 0.3 });
  add({ f: (x, y, z) => { let d = 9; if (hole(x, y, z) > 0.03) return 0.3; const u = ab(((y - c) / 0.42 + 40.5) % 1 - 0.5) * 0.42, v = ab(((z - 0.15) / 0.55 + 40.5) % 1 - 0.5) * 0.55; d = mx(u - 0.055, ab(x - X) - 0.055); d = mn(d, mx(v - 0.05, ab(x - X) - 0.045)); d = mn(d, mx(mx(u, v) - 0.085, ab(x - X) - 0.085)); return mx(d, z - 3.4, 0.03 - z); }, m: IRON, box: [X - 0.1, g.y0, 0, X + 0.1, g.y1, 3.4], stand: true, d: X + c });
}

/** What stands there today, made anew where it stands. */
export function thing(t: Thing): void {
  const { x: X, y: Y, what } = t, s = Math.round(X * 31 + Y * 17);
  const d = X + Y;
  if (what === 'pillar') {
    const hh = 2.7 + (h2(s, 1) < 0.35 ? -0.9 : h2(s, 2) * 0.35), broken = h2(s, 1) < 0.35;
    add({ f: (x, y, z) => {
      const a = x - X, b = y - Y;
      let q = mx(oct(a, b, 0.29 + 0.018 * (ab((((a - b) * 6 + 30) % 1) - 0.5) * 4 - 1)), z - hh - (broken ? 0.4 * noise(x * 4, y * 4, s) : 0));
      q = mn(q, mx(ab(a) - 0.44, ab(b) - 0.44, z - 0.2), mx(oct(a, b, 0.4), z - 0.36));
      if (!broken) q = mn(q, mx(oct(a, b, 0.3 + mx(0, z - hh + 0.42) * 0.42), hh - 0.45 - z, z - hh), mx(ab(a) - 0.46, ab(b) - 0.46, ab(z - hh - 0.08) - 0.09));
      else q = mn(q, mx(oct(a, b, 0.33), ab(z - 1.2) - 0.06));
      return q * 0.92;
    }, m: MARBLE, box: [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.5, hh + 0.5], stand: true, d });
    if (h2(s, 3) < 0.6) {
      // a root that has climbed round it
      const L: Limb[] = [];
      let an = h2(s, 4) * 6.28, z = hh + 0.1;
      for (let i = 0; z > 0.02 && i < 16; i++) {
        const an2 = an + 0.55, z2 = mx(0.0, z - 0.3), r = 0.05 + 0.055 * (1 - z / hh), k = 0.34, k2 = z2 < 0.4 ? 0.52 : 0.34;
        L.push({ a: [X + Math.cos(an) * (z < 0.4 ? 0.52 : k), Y + Math.sin(an) * (z < 0.4 ? 0.52 : k), z], b: [X + Math.cos(an2) * k2, Y + Math.sin(an2) * k2, z2], ra: r, rb: r + 0.008 });
        an = an2; z = z2;
      }
      add({ f: (x, y, q) => limbs(L, x, y, q), m: BARK, box: [X - 0.65, Y - 0.65, 0, X + 0.65, Y + 0.65, hh + 0.2], stand: true, d: d + 0.02 });
    }
    return;
  }
  if (/tomb|sarcophagus|throne/.test(what) && !/open/.test(what)) {
    const along = /along y/.test(what) ? 'y' : 'x';
    const f = (g: F3): F3 => (along === 'x' ? (x, y, z) => g(x - X, y - Y, z) : (x, y, z) => g(-(y - Y), x - X, z));
    const [rx, ry] = along === 'x' ? [1.2, 0.62] : [0.62, 1.2];
    const b = (z0: number, z1: number): number[] => [X - rx, Y - ry, z0, X + rx, Y + ry, z1];
    add({ f: f((u, w, z) => mn(mx(box(u, w, z, 0, 0, 0.36, 1.05, 0.46, 0.34), -mx(ab((u * 1.9 + 20) % 1 - 0.5) / 1.9 - 0.18, 0.4 - ab(w), ab(z - 0.36) - 0.2), -mx(ab(w) - 0.3, 0.99 - ab(u), ab(z - 0.36) - 0.2)), box(u, w, z, 0, 0, 0.06, 1.16, 0.57, 0.08), box(u, w, z, 0, 0, 0.75, 1.14, 0.55, 0.06))), m: MARBLE, box: b(0, 0.82), stand: true, d });
    add({ f: f((u, w, z) => lying(u, w, z - 0.8)), m: MARBLE, box: b(0.8, 1.25), stand: true, d: d + 0.01 });
    add({ f: f((u, w, z) => { let q = 9; const a = ab(w); for (const g of [-0.62, -0.12, 0.34]) { const h = g < 0 ? 1.05 : 1.07; q = mn(q, chain(u, a, z, [g, 0, h], [g + 0.03, 0.57, 0.84], 0.055), chain(u, a, z, [g + 0.03, 0.59, 0.84], [g, 0.6, 0.08], 0.055)); } q = mn(q, box(u, w, z, -0.12, 0, 1.1, 0.11, 0.09, 0.1)); return q; }), m: IRON, box: b(0, 1.25), stand: true, d: d + 0.02 });
    return;
  }
  if (what === 'cresset') {
    add({ f: (x, y, z) => { const a = x - X, b = y - Y; let q = mx(oct(a, b, 0.045), z - 0.95); for (const k of [0, 1, 2]) q = mn(q, capsule(x, y, z, [X, Y, 0.4], [X + Math.cos(k * 2.1 + 0.6) * 0.27, Y + Math.sin(k * 2.1 + 0.6) * 0.27, 0.02], 0.03, 0.035)); q = mn(q, mx(oct(a, b, 0.24 - mx(0, 1.12 - z) * 0.6), 0.88 - z, z - 1.12), mx(oct(a, b, 0.27), ab(z - 1.1) - 0.03)); return q; }, m: IRON, paint: 9, box: [X - 0.35, Y - 0.35, 0, X + 0.35, Y + 0.35, 1.2], stand: true, d });
    lamps.push({ x: X, y: Y, z: 1.32, r: 4, k: 1.25 });
    return;
  }
  if (/urn|barrel|jar/.test(what)) {
    add({ f: (x, y, z) => { const a = x - X, b = y - Y, r = z < 0.42 ? 0.14 + 0.32 * z : z < 0.62 ? 0.275 - (z - 0.42) * 0.65 : 0.13 + (z > 0.7 ? 0.05 : 0); return mx(oct(a, b, r), z - 0.78) * 0.75; }, m: (x, y, z) => (ab(z - 0.45) < 0.035 || z > 0.7 ? BRONZE : MARBLE), box: [X - 0.32, Y - 0.32, 0, X + 0.32, Y + 0.32, 0.8], stand: true, d });
    return;
  }
  if (what === 'torch') { torch(X, Y, 1.75, Y % 1 === 0 ? 'y' : 'x'); return; }
  if (what === 'rubble') {
    for (let i = 0; i < 4; i++) {
      const a = X + (h2(s, i) - 0.5) * 0.9, b = Y + (h2(s, i, 1) - 0.5) * 0.9, r = 0.07 + 0.1 * h2(s, i, 2) * h2(s, i, 5), k = h2(s, i, 3) - 0.5, t = h2(s, i, 4) * 0.8;
      add({ f: (x, y, z) => { const u = x - a, v = y - b, p = u * Math.cos(t) - v * Math.sin(t), q = u * Math.sin(t) + v * Math.cos(t); return mx(ab(p) - r, ab(q) - r * 0.8, z - r * 0.9 - p * k * 0.6); }, m: MARBLE, box: [a - 0.25, b - 0.25, 0, a + 0.25, b + 0.25, 0.3] });
    }
    return;
  }
  if (what === 'chain') add({ f: (x, y, z) => mn(chain(x, y, z, [X - 0.5, Y - 0.2, 0.04], [X, Y + 0.1, 0.04], 0.055), chain(x, y, z, [X, Y + 0.1, 0.04], [X + 0.5, Y - 0.05, 0.04], 0.055)), m: IRON, box: [X - 0.6, Y - 0.3, 0, X + 0.6, Y + 0.2, 0.1] });
}

/** A room's floor: the water in its sunk corner, the king's brass let into it, where the light falls. */
function roomFloor(r: { id: number; x: number; y: number; w: number; h: number; kind: string }): void {
  const s = r.id * 101 + 7;
  // (the corner nearest the eye's right, low: water has come up there)
  const wx = r.x + r.w - 4.2, wy = r.y + (h2(s, 9) < 0.5 ? r.h * 0.62 : r.h * 0.3);
  if (r.kind !== 'boss') for (let j = r.y; j < r.y + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) {
    if (isFloor(i, j) && Math.hypot((i + 0.5 - wx) / 4.4, (j + 0.5 - wy) / 3.4) < 1.1) sunk[j * W + i] = 1;
  }
  pools.push({ x: wx, y: wy, rx: 3.9, ry: 2.9, s });
  // THE LIGHT: one great slab in the room, a lesser one or two, and one so near the wall toward the moon's left that it climbs it
  const k = Math.floor(h2(s, 2) * 3), big = mn(r.w, r.h) * (r.kind === 'boss' ? 0.27 : 0.25);
  const gx = r.x + r.w * (0.5 + 0.12 * (h2(s, 3) - 0.5)), gy = r.y + r.h * (0.56 + 0.1 * (h2(s, 4) - 0.5));
  holes.push(hole(gx, gy, big, r.kind === 'boss' ? 3 : k === 2 ? 1 : k, s * 13));
  holes.push(hole(r.x + r.w * 0.72, r.y + 0.6, 2.9 + h2(s, 5) * 0.6, (k + 1) % 3, s * 13 + 1));
  if (r.h > 17) holes.push(hole(r.x + r.w * 0.34, r.y + r.h * 0.95, 2.6 + h2(s, 6) * 0.6, (k + 2) % 3, s * 13 + 2));
  if (r.w > 19) holes.push(hole(r.x + r.w * 0.96, r.y + r.h * 0.6, 2.5 + h2(s, 7) * 0.5, 0, s * 13 + 3));
}
type Pool = { x: number; y: number; rx: number; ry: number; s: number };
export let pools: Pool[] = [];
type Hole = { x0: number; y0: number; x1: number; y1: number; f: (x: number, y: number) => boolean };
export let holes: Hole[] = [];
export const clearHoles = (): void => { holes = []; pools = []; };
export const addHole = (cx: number, cy: number, r: number, k: number, s: number): void => { holes.push(hole(cx, cy, r, k, s)); };
export const dropHoles = (x0: number, y0: number, x1: number, y1: number): void => { holes = holes.filter((h) => { const x = (h.x0 + h.x1) / 2, y = (h.y0 + h.y1) / 2; return x < x0 || x > x1 || y < y0 || y > y1; }); };
export const addBrass = (x: number, y: number, alongX: boolean, k = 1.75): void => { brasses.push({ x, y, alongX, k }); };

/** What the light passes: 0 a fallen vault with roots hanging through it, 1 a grate, 2 a vault with its ribs still hanging. */
function hole(cx: number, cy: number, r: number, k: number, s: number): Hole {
  const R = r * 1.5, b = { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R };
  if (k === 1) {
    const rx = r * 1.12, ry = r * 0.8, th = 0.07 + r * 0.013, g = 0.66 + r * 0.13, bent = Math.floor(h2(s, 1) * 5) - 2;
    return { ...b, f: (x, y) => {
      const u = x - cx, v = y - cy;
      if (ab(u) > rx || ab(v) > ry) return false;
      const n = Math.round(u / g), off = n === bent ? 0.28 * Math.sin((v / ry) * 1.6 + 1.2) : 0;
      if (ab(u - n * g - off) < th && !(n === -bent - 1 && v > 0.1)) return false; // (one bent, one broken out)
      return ab(v) > th + 0.01 && ab(ab(v) - ry * 0.55) > th;
    } };
  }
  const V: number[][] = [];
  const N = 26;
  for (let i = 0; i < N; i++) { const a = ((i + 0.6 * h2(i, s)) / N) * 6.2832, q = r * (0.82 + 0.4 * noise(i * 0.42, s, 2) + (h2(i, s, 8) < 0.4 ? 0.13 : 0)); V.push([cx + Math.cos(a) * q * 1.12, cy + Math.sin(a) * q * 0.92]); }
  const B: number[][] = [];
  const grow = (x: number, y: number, a: number, w: number, d: number, sd: number): void => {
    for (let i = 0; i < 7 && w > 0.022; i++) {
      const l = 0.55 + 0.3 * h2(i, sd), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
      B.push([x, y, nx, ny, w, w * 0.86]);
      x = nx; y = ny; w *= 0.86; a += (h2(i, sd, 1) - 0.5) * 0.95;
      if (d < 4 && h2(i, sd, 2) < 0.72) grow(x, y, a + (h2(i, sd, 3) < 0.5 ? -1 : 1) * (0.55 + 0.5 * h2(i, sd, 4)), w * 0.66, d + 1, sd * 5 + i + 1);
    }
  };
  if (k === 2) {
    // (the vault's own ribs still hang there, broken off short; a root or two in the gaps)
    const kx = cx + (h2(s, 21) - 0.5) * r, ky = cy + (h2(s, 22) - 0.5) * r * 0.8;
    for (let i = 0; i < 5; i++) {
      const a = h2(s, 23) * 6 + i * 1.257, to = i === s % 5 ? 0.45 : 1.6;
      let x = cx + Math.cos(a) * r * 1.6, y = cy + Math.sin(a) * r * 1.4;
      const ex = x + (kx - x) * mn(1, to), ey = y + (ky - y) * mn(1, to), bow = (h2(i, s, 24) - 0.5) * 1.1;
      for (let q = 1; q <= 6; q++) { const t = q / 6, b = Math.sin(t * 3.14) * bow, nx = cx + Math.cos(a) * r * 1.6 * (1 - t) + (ex - cx) * t - Math.sin(a) * b, ny = cy + Math.sin(a) * r * 1.4 * (1 - t) + (ey - cy) * t + Math.cos(a) * b; B.push([x, y, nx, ny, 0.15, 0.13]); x = nx; y = ny; }
    }
  }
  const C: number[][] = [];
  if (k === 3) for (let i = 0; i < 4; i++) {
    // (the Warden's chains hang in it: each falls across the floor the way the light goes, a shackle at its end)
    const l = r * [1.45, 0.75, 1.65, 1.0][i], ay = cy + (i - 1.6) * r * 0.42 + (h2(i, s, 32) - 0.5) * 0.7;
    C.push([cx + r * 1.7, ay - r * 0.55, cx + r * 1.7 - l * 1.7, ay - r * 0.55 + l * 1.7 * (-AY / AX), 1]);
  }
  const a0 = h2(s, 3) * 6.28;
  if (k !== 2 && k !== 3) grow(cx + Math.cos(a0) * r * 1.2, cy + Math.sin(a0) * r, a0 + 3.14 + 0.35, 0.2, 0, s + 1);
  grow(cx + Math.cos(a0 + 2) * r * 1.2, cy + Math.sin(a0 + 2) * r, a0 + 5.1, 0.13, 1, s + 2);
  return { ...b, f: (x, y) => {
    let inn = false;
    for (let i = 0, j = N - 1; i < N; j = i++) if (V[i][1] > y !== V[j][1] > y && x < ((V[j][0] - V[i][0]) * (y - V[i][1])) / (V[j][1] - V[i][1]) + V[i][0]) inn = !inn;
    if (!inn) return false;
    for (const q of C) {
      const ux = q[2] - q[0], uy = q[3] - q[1], l = Math.hypot(ux, uy), t = ((x - q[0]) * ux + (y - q[1]) * uy) / l, off = ((x - q[0]) * -uy + (y - q[1]) * ux) / l;
      if (t < 0 || t > l + 0.9) continue;
      if (t > l) { const e = Math.hypot(t - l - 0.42, off); if (e < 0.46 && e > 0.28) return false; continue; }
      const g = t / 0.6, n = Math.floor(g), f = (g - n - 0.5) * 0.6, w = n & 1 ? 0.085 : 0.23, e = Math.hypot(mx(0, ab(f) - 0.17), off);
      if (e < w && !(w > 0.1 && e < 0.1)) return false;
    }
    for (const q of B) {
      const ux = q[2] - q[0], uy = q[3] - q[1], t = mn(1, mx(0, ((x - q[0]) * ux + (y - q[1]) * uy) / (ux * ux + uy * uy)));
      if (Math.hypot(x - q[0] - ux * t, y - q[1] - uy * t) < q[4] + (q[5] - q[4]) * t) return false;
    }
    return true;
  } };
}
const MG = 32;
let mask: Uint8Array, mw = 0, mh = 0, m0 = [0, 0];
/** The mask over a stretch of the floor's plane (tiles), 32 dots a tile. */
export function light(x0: number, y0: number, x1: number, y1: number): void {
  m0 = [x0, y0]; mw = (x1 - x0) * MG; mh = (y1 - y0) * MG;
  mask = new Uint8Array(mw * mh);
  for (const h of holes) for (let j = mx(0, Math.floor((h.y0 - y0) * MG)); j < mn(mh, (h.y1 - y0) * MG); j++) for (let i = mx(0, Math.floor((h.x0 - x0) * MG)); i < mn(mw, (h.x1 - x0) * MG); i++)
    if (!mask[j * mw + i] && h.f(x0 + (i + 0.5) / MG, y0 + (j + 0.5) / MG)) mask[j * mw + i] = 1;
}
const open = (x: number, y: number, z: number): number => {
  if (own) return 1;
  const i = Math.floor((x + AX * z - m0[0]) * MG), j = Math.floor((y + AY * z - m0[1]) * MG);
  return i < 0 || j < 0 || i >= mw || j >= mh ? 0 : mask[j * mw + i];
};

// --- how far the nearest thing is ---
let hit: Obj | null = null, hitTile = -1, hitWhat = 0; // 1 the floor and its foot, 2 a wall, 3 a thing
function part(i: number, j: number, x: number, y: number, wall: boolean): number {
  const c = cut[j * W + i], fx = x - i, fy = y - j;
  let d = mx(ab(fx - 0.5), ab(fy - 0.5)) - 0.5;
  if (c && (wall || kind[j * W + i] !== 1)) {
    const s = c === 1 || c === 5 ? fx + fy - 1 : c === 2 || c === 6 ? 1 - fx - fy : c === 4 ? fy - fx : fx - fy;
    d = mx(d, s * 0.7071);
  }
  return d;
}
function near(x: number, y: number, z: number, ground: boolean): number {
  const i = Math.floor(x), j = Math.floor(y);
  hit = null; hitWhat = 0;
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return 0.9;
  const here = j * W + i;
  let d = 0.9;
  const kh = kind[here] || cut[here] ? part(i, j, x, y, kind[here] !== 1) : 1;
  if (kh <= 0) {
    let zf = z;
    if (raised[here]) zf = z - RAISE;
    d = mn(d, zf); hitWhat = 1; hitTile = here;
  } else for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const c = here + b * W + a;
    if (!kind[c] && !cut[c]) continue;
    const e = mx(part(i + a, j + b, x, y, kind[c] !== 1), z, FOOT - z);
    if (e < d) { d = e; hitWhat = 1; hitTile = c; }
  }
  if (z < TOP - 0.6) {
    let dw = 9, tw = -1;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const c = here + b * W + a, h = wh[c];
      if (h === 0 || (ground && !tall[c])) continue;
      const p = part(i + a, j + b, x, y, true);
      let e = mx(p, z - h);
      if (own) e = own.top(c, x, y, z, p, h);
      else if (h < 1.9) e = brokenWall(i + a, j + b, x, y, z, p, h);
      else if (!tall[c]) e = mn(e, mx(p - 0.05, ab(z - h + 0.07) - 0.07));
      if (e < dw) { dw = e; tw = c; }
    }
    if (dw < 0.7) for (const c of ccells[here]) { const e = -c.f(x, y, z); if (e > dw) dw = e; }
    if (dw < d) { d = dw; hitWhat = 2; hitTile = tw; }
  }
  const L = cells[here];
  for (let q = 0; q < L.length; q++) {
    const o = L[q];
    if ((ground && o.stand) || (lampsAway && o.paint === 9)) continue;
    const e0 = mx(o.x0 - x, x - o.x1, o.y0 - y, y - o.y1, o.z0 - z, z - o.z1);
    if (e0 > 0.25) { if (e0 < d) { d = e0; hitWhat = 3; hit = o; } continue; }
    const e = o.f(x, y, z);
    if (e < d) { d = e; hitWhat = 3; hit = o; }
  }
  return d;
}
/** A wall that has fallen: what is left of its courses, block by block. */
function brokenWall(i: number, j: number, x: number, y: number, z: number, p: number, h: number): number {
  let d = 9;
  for (let q = 0; q < 4; q++) {
    const u = i + 0.25 + 0.5 * (q & 1), v = j + 0.25 + 0.5 * (q >> 1), r = h2(i * 2 + (q & 1), j * 2 + (q >> 1), 41);
    const top = h < 0.1 ? (r < 0.5 ? 0 : r < 0.75 ? 0.24 : 0.5) : 0.5 * Math.round(1 + r * 2);
    if (top) d = mn(d, mx(ab(x - u) - 0.24, ab(y - v) - 0.24, z - top + (x - u) * (r - 0.5) * 0.3));
  }
  return mx(d, p);
}

let mt = 0;
let lampsAway = false; // (a torch's light is not stopped by what holds it)
function march(x: number, y: number, z: number, dx: number, dy: number, dz: number, far: number, ground: boolean): boolean {
  let t = 0;
  for (let n = 0; n < 220 && t < far; n++) {
    const d = near(x + dx * t, y + dy * t, z + dz * t, ground);
    if (d < 0.0035) { mt = t; return true; }
    t += mx(d * 0.92, 0.0035);
  }
  return false;
}
/** Whether the moon sees this place. */
export function moon(x: number, y: number, z: number, nx: number, ny: number, nz: number): boolean {
  if (!open(x, y, z)) return false;
  const px = x + nx * 0.02 + LX * 0.012, py = y + ny * 0.02 + LY * 0.012, pz = z + nz * 0.02 + LZ * 0.012;
  return !march(px, py, pz, LX, LY, LZ, mx(0.1, (TOP - 0.4 - pz) / LZ), false);
}

// --- the floor's slabs: of two and three tiles, cut by halving ---
const slabs = new Map<number, Int16Array>();
const M = 6;
function slab(i: number, j: number): Int16Array {
  const bi = Math.floor(i / M), bj = Math.floor((j + (bi & 1) * 3) / M), key = bi * 4096 + bj;
  let g = slabs.get(key);
  if (!g) {
    const G = (g = new Int16Array(M * M * 4));
    const go = (x: number, y: number, w: number, h: number, s: number): void => {
      if (w <= 3 && h <= 3 && w * h <= 6 && (w * h > 2 || h2(s, key) < 0.9)) {
        for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) G.set([x, y, w, h], (b * M + a) * 4);
        return;
      }
      const v = w === h ? h2(s, key, 1) < 0.5 : w > h, l = v ? w : h, c = l <= 2 ? 1 : l === 3 ? 1 + Math.floor(h2(s, key, 2) * 2) : 2 + Math.floor(h2(s, key, 2) * (l - 3));
      if (v) (go(x, y, c, h, s * 2), go(x + c, y, w - c, h, s * 2 + 1)); else (go(x, y, w, c, s * 2), go(x, y + c, w, h - c, s * 2 + 1));
    };
    go(0, 0, M, M, 1);
    slabs.set(key, g);
  }
  return g;
}

/** THE KING'S BRASS: let into the floor, four tiles long: his outline, his crown, his sword, a chain cut across him. -> [on, tone] */
function brass(u: number, v: number): [number, number] {
  const a = ab(v);
  if (ab(u) > 2.0 || a > 0.95) return [0, 0];
  if (ab(u) > 1.88 || a > 0.83) return [1, 0.2];
  if (ab(u) > 1.8 || a > 0.75) return [2, -1.2];
  // (u: feet -1.7, crown +1.6)
  const robe = u < 0.55 ? 0.3 + (0.55 - u) * 0.075 : 0.42 - mx(0, u - 0.7) * 0.9;
  const body = u > -1.65 && u < 0.98 && a < robe;
  const head = Math.hypot((u - 1.16) * 0.95, v) < 0.2;
  const crown = u > 1.3 && u < 1.5 + 0.12 * ab(((v * 7 + 20.5) % 1) - 0.5) * 2 && a < 0.24;
  if (!body && !head && !crown) {
    const arch = Math.hypot(mx(0, u - 0.9), v);
    return ab(arch - 0.62) < 0.035 && u > -1.6 ? [1, 0] : [2, -0.5];
  }
  if (crown) return [1, 0.9];
  if (head) return ab(u - 1.2) < 0.028 && a > 0.045 && a < 0.11 ? [2, -1.6] : ab(u - 1.07) < 0.02 && a < 0.06 ? [2, -1.6] : u < 1.12 && a > 0.13 ? [1, -0.4] : [1, 0.6];
  const sword = a < 0.045 && u < 0.5, guard = ab(u - 0.42) < 0.045 && a < 0.2, hands = ab(u - 0.56) < 0.075 && a < 0.13;
  if (sword || guard) return [1, 1.2];
  if (hands) return [1, 0.8];
  const f = ab(((v * (5 - u * 0.6) + 20) % 1) - 0.5);
  if (f < 0.07 && u < 0.3) return [2, -1.4];
  return [1, f > 0.38 && u < 0.3 ? 0.55 : -0.1];
}

// --- a dot ---
/** What a dot is: its number (0 nothing), whether it stands, whose it is and how deep it sorts. */
export type Dot = { c: number; stand: boolean; id: number; d: number; z: number };
const out: Dot = { c: 0, stand: false, id: 0, d: 0, z: 0 };
const par = (sx: number, sy: number): number => (sx + sy) & 1;
const tone = (v: number, sx: number, sy: number): number => { const i = Math.floor(v); return mx(0, mn(8, v - i > 0.4 + 0.2 * par(sx, sy) ? i + 1 : i)); };
const pack = (m: number, w: number, v: number, sx: number, sy: number): number => ROW[m][w] + tone(v, sx, sy);

/** The eye's line of the dot (sx, sy), from high up down to the foot of everything. `ground`: only what lies or can never hide him. */
export function look(sx: number, sy: number, ground: boolean): Dot {
  const X = sx + 0.5, Y = sy + 0.5;
  const at0 = (z: number): [number, number] => { const s = (Y + ZPX * z) / 16, d = X / 32; return [(s + d) / 2, (s - d) / 2]; };
  const [x, y] = at0(TOP);
  const n = Math.sqrt(2 * K * K + 1), dx = -K / n, dy = -K / n, dz = -1 / n;
  out.c = 0; out.stand = false; out.id = 0;
  if (!march(x, y, TOP, dx, dy, dz, (TOP - FOOT) * n, ground)) return out;
  const t = mt, px = x + dx * t, py = y + dy * t, pz = TOP + dz * t;
  near(px, py, pz, ground);
  const what = hitWhat, o = hit, tile = hitTile;
  out.stand = what === 3 ? o!.stand : what === 2 ? !tall[tile] : false;
  out.id = what === 3 ? o!.id : tile + 1;
  out.d = what === 3 ? o!.d : (tile % W) + Math.floor(tile / W) + 1;
  out.z = pz;
  shade(px, py, pz, what, o, tile, ground, sx, sy, false);
  return out;
}

const Q: Skin = { what: 0, o: null, tile: 0, px: 0, py: 0, pz: 0, nx: 0, ny: 0, nz: 0, m: 0, v: 0, gloss: 0 };
function shade(px: number, py: number, pz: number, what: number, o: Obj | null, tile: number, ground: boolean, sx: number, sy: number, mirrored: boolean): number {
  const e = 0.011;
  let nx = near(px + e, py, pz, ground) - near(px - e, py, pz, ground), ny = near(px, py + e, pz, ground) - near(px, py - e, pz, ground), nz = near(px, py, pz + e, ground) - near(px, py, pz - e, ground);
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  let m = what === 3 ? (typeof o!.m === 'number' ? o!.m : o!.m(px, py, pz)) : what === 2 ? MARBLE : FLAG;
  let v = 0, gloss = 0, bx = nx, by = ny, bz = nz;
  const up = nz > 0.75;
  if (own) {
    Object.assign(Q, { what, o, tile, px, py, pz, nx, ny, nz, m, v: 0, gloss: 0 });
    own.skin(Q);
    m = Q.m; v = Q.v; gloss = Q.gloss;
    if (what === 1 && up && pz > -0.05 && !mirrored) {
      let k = 9;
      if (sunk[tile]) for (const p of pools) k = mn(k, Math.hypot((px - p.x) / p.rx, (py - p.y) / p.ry) + (noise(px * 1.1, py * 1.1, p.s) - 0.5) * 0.5);
      if (k < 1) return water(px, py, k, sx, sy, ground);
      if (k < 1.14) { v -= 0.8; gloss = 0.7; }
    }
  } else if (what === 1 && up && pz > -0.05) {
    // THE FLOOR
    const i = Math.floor(px), j = Math.floor(py);
    const bi = Math.floor(i / M), jj = j + (bi & 1) * 3, bj = Math.floor(jj / M), g = slab(i, j), q = ((jj - bj * M) * M + (i - bi * M)) * 4;
    const ax = bi * M + g[q], ay = bj * M + g[q + 1] - (bi & 1) * 3, w = g[q + 2], h = g[q + 3], fx = px - ax, fy = py - ay;
    const s = h2(ax, ay, 3), ed = mn(fx, fy, w - fx, h - fy);
    const chip = 0.03 + 0.05 * mx(0, noise(px * 3.1, py * 3.1, 7) - 0.62) * 4;
    v += (s - 0.5) * 0.85 + (noise(px * 0.45, py * 0.45, 2) - 0.5) * 0.9;
    if (ed < chip) { v -= 1.35; if (noise(px * 0.7, py * 0.7, 8) > 0.78) m = MOSS, (v += 0.7); }
    else if (fx < chip + 0.035 || h - fy < chip + 0.035) v += 0.75; // (the edge toward the moon)
    else if (w - fx < chip + 0.03 || fy < chip + 0.03) v -= 0.55;
    else {
      // worn hollow
      v += ((fx / w - 0.5) * 0.7 - (fy / h - 0.5) * 0.45) * 0.9;
      if (s > 0.8) { const cr = ab(fy - h * 0.5 - (noise(px * 2.3, ax, 5) - 0.5) * 0.9 - (fx - w / 2) * (s - 0.9) * 6); if (cr < 0.018) v -= 1.5; else if (cr < 0.045) v += 0.5; }
      const pit = h2(Math.floor(px * 23), Math.floor(py * 23), 6);
      if (pit > 0.988) v -= 0.8;
    }
    for (const b of brasses) {
      const [u, c] = b.alongX ? [px - b.x, py - b.y] : [-(py - b.y), px - b.x], k = brass(u / b.k, c / b.k);
      if (k[0]) { m = k[0] === 1 ? BRONZE : IRON; v = k[1] * 1.2 + (noise(px * 2, py * 2, 3) - 0.5) * 0.7 + (k[0] === 1 ? -0.55 : -2.2); gloss = 0; }
    }
    const wet = noise(px * 0.38 + 9, py * 0.38, 12);
    if (wet > 0.6 && m === FLAG) { v -= 0.3; gloss = 0.5; }
    if (sunk[j * W + i] && !mirrored) {
      let k = 9;
      for (const p of pools) k = mn(k, Math.hypot((px - p.x) / p.rx, (py - p.y) / p.ry) + (noise(px * 1.1, py * 1.1, p.s) - 0.5) * 0.5);
      if (k < 1) return water(px, py, k, sx, sy, ground);
      if (k < 1.12) { v -= 0.9; gloss = 0.6; }
    }
  } else if (m === MARBLE || m === FLAG) {
    // DRESSED STONE: courses, each block's edges
    const flat = ab(nx) > 0.9 ? py : ab(ny) > 0.9 ? px : ab(nx) > 0.5 && ab(ny) > 0.5 ? (nx * ny > 0 ? (px - py) * 0.7071 : (px + py) * 0.7071) : NaN;
    if (what !== 3 && !Number.isNaN(flat)) {
      const deep = pz < 0, ch = deep ? 0.86 : 0.62, c = Math.floor(pz / ch), len = (deep ? 1.9 : 1.25) + 0.7 * h2(c, tile > 0 ? 3 : 1, 11), q = flat / len + h2(c, 5, 12), b = Math.floor(q);
      const fu = (q - b) * len, fv = pz - c * ch, s = h2(b, c, 13);
      v += (s - 0.5) * 0.9;
      const j = 0.022 + 0.05 * mx(0, noise(flat * 3, pz * 3, 14) - 0.66) * 3;
      if (mn(fu, len - fu, fv, ch - fv) < j) v -= 1.3;
      else if (ch - fv < j + 0.04) v += 0.8;
      else if (fv < j + 0.035) v -= 0.5;
      else if (ny > 0.5 ? fu < j + 0.03 : len - fu < j + 0.03) v += 0.45;
      else if (h2(Math.floor(flat * 21), Math.floor(pz * 21), 15) > 0.985) v -= 0.8;
      // water has run down it: dark streaks, moss where they end
      const st = noise(flat * 2.6, 3.3, 16) * 0.75 + noise(flat * 8, pz * 0.4, 17) * 0.25;
      if (st > 0.66) { v -= 0.55; gloss = 0.4; if (pz < 0.55 + st * 0.6 && noise(flat * 5, pz * 5, 18) > 0.58) (m = MOSS), (v += 0.6); }
    } else {
      v += (noise(px * 5 + pz * 3, py * 5 - pz * 4, 19) - 0.5) * 0.7 + 0.25;
      if (up && noise(px * 2.1, py * 2.1, 20) > 0.8) (m = MOSS), (v -= 0.2);
    }
    if (up && what === 2) { v += 0.3 + (h2(Math.floor((px + py) * 0.8), Math.floor(px - py), 21) - 0.5) * 0.7; if (noise(px * 1.1, py * 1.1, 22) + (noise(px * 7, py * 7, 26) - 0.5) * 0.6 > 0.86) (m = MOSS), (v += (noise(px * 9, py * 9, 28) - 0.4) * 1.6); }
  } else if (m === BARK || m === WOOD) {
    v += (noise((px - py) * 15 + noise(pz * 2, px, 27) * 3, pz * 2.4 + (px + py) * 2, 23) - 0.5) * 2.1;
    if (nz > 0.5 && noise(px * 3, py * 3 + pz, 24) > 0.74) (m = MOSS), (v += 0.2);
  } else if (m === CLOTH) {
    // a crown over a bar, faded in the weave
    v += (noise(px * 4 + py * 4, pz * 2.2, 25) - 0.5) * 1.1;
    if (ab(pz - 1.42) < 0.05 || ab(pz - 2.4) < 0.04) (m = BONE), (v -= 0.5);
  } else gloss = 0.6;
  // edges and hollows, from the shape itself: an edge catches light, a hollow holds the dark
  const r1 = 0.055, cx = near(px + nx * r1, py + ny * r1, pz + nz * r1, ground) / r1;
  const r2 = 0.24, c2 = near(px + nx * r2, py + ny * r2, pz + nz * r2, ground) / r2;
  let ao = mn(1, 0.42 + 0.58 * mn(1, cx * 0.45 + c2 * 0.62));
  if (what === 1 && up && pz > -0.05) { const c3 = near(px, py, pz + 0.62, ground) / 0.62; ao = mn(ao, 0.5 + 0.5 * mn(1, c3 * 1.05)); }
  const inn = -near(px - nx * 0.045, py - ny * 0.045, pz - nz * 0.045, ground);
  const edge = what === 1 && up ? 0 : mx(0, 1 - inn / 0.045 - 0.12);
  // what the night itself gives: from above and from the left most
  let amb = 0.68 + 1.35 * mx(0, bz) + 0.95 * mx(0, by) - 0.35 * mx(0, bx) + 0.25 * mx(0, -by);
  v = (v * 0.8 + amb + edge * 1.1) * ao + 0.25;
  // THE MOON
  const face = bx * LX + by * LY + bz * LZ;
  const lit = face > 0.02 && moon(px, py, pz, nx, ny, nz);
  if (lit) v += (what === 1 ? 1.62 : 2.0) + 2.85 * Math.sqrt(face) + (gloss ? gloss * 0.9 : 0);
  else if (!own) {
    // (its light thrown back up from the floor it falls on)
    let near0 = 0;
    for (const [a, b] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [1.7, 1.2], [-1.5, 1.3]]) near0 += open(px + a + nx * 0.8, py + b + ny * 0.8, 0);
    v += near0 * 0.13 * (pz < 2.4 ? 1 : 0.4);
  }
  // THE AIR between the eye and it, where the light goes through
  if (!mirrored && !own) {
    let air = 0;
    const z1 = mx(0, pz) + 0.25;
    for (let q = 0; q < 12; q++) { const z = z1 + (q + h2(sx, sy, 1) * 0.6) * 0.36; if (z > 4.4) break; air += open(px + K * (z - pz), py + K * (z - pz), z) * (1 - z / 5.2); }
    v += mn(1.5, air * 0.27);
  }
  // THE TORCHES
  let warm = 0;
  const li = Math.floor(py) * W + Math.floor(px), Ls = lcells[li];
  if (Ls) for (const l of Ls) {
    const ax = l.x - px, ay = l.y - py, az = l.z - pz, q = Math.hypot(ax, ay, az);
    if (q > l.r) continue;
    const f = (ax * nx + ay * ny + az * nz) / q;
    let k = (l.k * 3.6 * mx(0, 0.18 + 0.82 * f)) / (1 + (q * q) / 1.1) * mn(1, (l.r - q) / 0.9);
    if (k > 0.25 && q > 0.45) { lampsAway = true; if (march(px + nx * 0.02, py + ny * 0.02, pz + nz * 0.02, ax / q, ay / q, az / q, q - 0.35, ground)) k *= 0.15; lampsAway = false; }
    warm += k;
  }
  v += warm * 1.1;
  const cold = lit ? 3 : 0.55, wf = warm / (warm + cold), pw = par(sx, sy) * 0.06;
  const dz0 = (h2(sx, sy, 33) - 0.5) * 0.1, w = wf > 0.6 + pw + dz0 ? 2 : wf > 0.34 + pw + dz0 ? 1 : 0;
  // THE FOOT OF IT ALL goes down into the mist
  if (pz < -0.12) {
    const k = -pz / -FOOT;
    if (k > 0.55 + 0.4 * h2(sx >> 1, sy >> 1, 2) * (0.6 + 0.8 * par(sx, sy))) return (out.c = 0);
    v = v * (1 - k * 0.9) + 1.5 * k;
    if (k > 0.3 + 0.12 * par(sx, sy)) return (out.c = pack(MIST, 0, v + 0.6, sx, sy));
  }
  return (out.c = pack(m, w, mx(0, v), sx, sy));
}

/** STANDING WATER: what is above it, upside down, broken by rings; the light that falls on it. */
function water(px: number, py: number, k: number, sx: number, sy: number, ground: boolean): number {
  const sy2 = (px + py) * 16, br = noise((px - py) * 0.9, (px + py) * 5, 51);
  let ring = 0;
  for (const p of pools) { const q = Math.hypot(px - p.x - 0.6, py - p.y + 0.4); if (q < 1.7) ring += Math.sin(q * 15) * (1 - q / 1.7); }
  const rip = (br > 0.66 && Math.floor(sy2 / 2) % 3 === 0 ? 1 : 0) + ring * 0.8;
  const n = Math.sqrt(2 * K * K + 1), wob = rip * 0.012;
  const lit = moon(px, py, 0, 0, 0, 1);
  if (march(px, py, 0.03, -K / n + wob, -K / n - wob, 1 / n, 6 * n, ground)) {
    const t = mt, qx = px + (-K / n + wob) * t, qy = py + (-K / n - wob) * t, qz = 0.03 + t / n;
    near(qx, qy, qz, ground);
    const what = hitWhat, o = hit, tile = hitTile;
    const c = shade(qx, qy, qz, what, o, tile, ground, sx, sy, true);
    const tn = (c - 1) % 9;
    return (out.c = pack(WATER, 0, mx(0.6, tn * 0.82 + (lit ? 2.6 : 0) + (k > 0.92 ? 0.8 : 0)), sx, sy));
  }
  if (own) return (out.c = pack(WATER, 0, own.sky(px, py, rip) + (k > 0.93 ? 0.9 : 0), sx, sy));
  return (out.c = pack(WATER, 0, (lit ? 5.4 : 1.7) + rip * (lit ? 1.1 : 0.35) + (k > 0.93 ? 0.9 : 0), sx, sy));
}
/** For what moves (godot): how the floor is lit, 8 to a tile: moon 0 or 1, and how warm; and whether it is water. */
export function floorAt(x: number, y: number): [number, number, number] {
  const i = Math.floor(x), j = Math.floor(y);
  if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || kind[j * W + i] !== 1) return [0, 0, 0];
  let warm = 0;
  for (const l of lcells[j * W + i]) { const q = Math.hypot(l.x - x, l.y - y, 1); if (q < l.r) warm += (l.k * 1.6) / (1 + (q * q) / 1.4) * mn(1, (l.r - q) / 0.9); }
  let w = 0;
  if (sunk[j * W + i]) for (const p of pools) if (Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) + (noise(x * 1.1, y * 1.1, p.s) - 0.5) * 0.5 < 1) w = 1;
  return [moon(x, y, 0.01, 0, 0, 1) ? 1 : 0, mn(1, warm), w];
}
export const rowOf = (m: number, w = 0): number => ROW[m][w];
export const lampList = (): Lamp[] => lamps;
