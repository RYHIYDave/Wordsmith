// THE GATE WARD ANEW: floor 11 (behind places_anew.gd, off), made with the prison's tool (art/solid/world.ts: a solid world, one light, every dot
// found along the eye's line). The map is the game's own; this file says what stands on it and what it is made of. What stands there and lies there by
// name: ward_things.ts. Baked by tools/godot_solid.ts, drawn by godot/scripts/solid_place.gd and ward_anew.gd.
//   WHAT IT IS: the lower city's first streets behind the broken gate, on the evening the siege broke. Tall timbered houses; hushed.
//   THE LIGHT: the last sun, low and red, comes in from the gate through what is left of the dome: glass in pieces as large as houses that hang over the
//     roofs. So it does not lie everywhere, but in great tilted panes, copper, rose, violet, with clean edges; between them slate-blue dusk. Baked is the
//     whole sun with every shadow; which dot of it lies in a pane just now is Godot's to say (PANES, `panes`: they creep).
//   THE HOUSES: every tile that is no floor is of a house (`plots`): its walls as high as they can be and hide nobody, its roof one with a ridge. Fronts are
//     worked in the skin (timber, plaster, stone, doors); THE WINDOWS are movers (`WINDOW`: shuttered, closing, lit, lit with somebody in it): the
//     city puts out its lights as he comes. ROOFS ARE DARKER AND CALMER THAN THE GROUND (the owner: they could not be told apart).
//   A HOUSE ONE CAN GO INTO has its front and its roof as one thing, `shell`, marked with its number: Godot fades it whole when he is inside.
//   THE CRIER'S SQUARE: small quiet stones, a middle grey, wet: they mirror the fronts.
//   THE SIZES are the old look's, against the hero (docs/audit/2026-12-23/scale/THE_SCALE.md).
import * as A from './solid/world';
import type { Layout, Obj, RGB, Skin, Stuff } from './solid/world';
import { box, h2, noise } from './solid/shapes';
import type { F3 } from './solid/shapes';
import type { Laid, Mover } from './king_tomb';
import * as T from './ward_things';

const { S } = A;
type Put = Parameters<typeof A.add>[0];
export type Face = 'x' | 'y';
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const fr = (v: number): number => v - Math.floor(v);

export const SETT = 0, PLASTER = 1, ROSE = 2, OAK = 3, ASHLAR = 4, TILE = 5, SLATE = 6, GLASS = 7, LAMP = 8, WOOD = 9, RED = 10, CREAM = 11, BLUE = 12, IRON = 13, BRASS = 14, SHARD = 15, INK = 16, STRAW = 17, GREEN = 18;
/** Nine tones a stuff: slate blue where the sun does not come (0 to 4), copper where it does (5 to 8). */
const RAMPS: RGB[][] = ['161a30 242a46 363e60 4c5678 667092 8a7a80 b48c78 d2a580 f0c89a', '282640 3a3854 504e6c 6a6884 868298 b09492 d8ae90 f0caa0 ffe8c4', '2c2036 402e48 5a405a 76546a 926c7a ba8276 dc9e7a f2be8e ffdeb4',
  '16121f 221b2f 30273f 43354e 5a475e 70525a 946a56 ba8a64 e0b484', '1c1e34 2a2e48 3c425e 505874 68708a 92848a bc9c88 deba96 f8dcb4', '1a1022 281730 381f39 4a2942 5c3348 804242 a45644 c6704e e89668', '12162a 1a203a 242c4c 303a5e 3e4a70 5c5c74 7e7076 a48a7e ceb092',
  '0a0e22 101834 1a264a 283a64 3e5482 607094 8c8896 bea89c f0d8b4', '5a2c28 8c4628 be682a e28e36 f6b24e ffce6e ffe296 fff2c4 fffcea', '1e182a 2c2238 3e3046 544252 6c565e 926e5c b88c66 d8ac7c f4d4a6', '281028 3e1632 5a1e3a 7a2840 983644 bc4c44 da684c f09268 ffc49c',
  '3c3858 524e70 6c6888 88829c a49cae ccb2a6 eaceae fae4c4 fff6e0', '10183a 162250 203268 2c4480 3c5894 5c6e9c 8688a2 b4a6a8 e2ceba', '101020 1a1a30 262842 363856 4c4e6c 706878 9a8684 c8ac98 f4dcbe', '261e2c 3a2e36 54443c 705c42 8c764c b49050 d6ae5c f2ce7c ffeeba',
  '3a3260 4e467a 686096 867eb2 a69ecc cc4886 e8609c f98cba ffd2e6', '080812 0c0c1a 121224 1a1a30 26263e 36344c 4e465c 706270 96868c', '2a2434 3e3642 584c4e 746458 907c62 b89868 d8b878 f0d494 ffeebe', '121c2a 1a2a36 243c40 32504a 466652 6c7e54 989c5e c2bc70 e8de9c',
].map((q) => q.split(' ').map((h) => [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)) as RGB));
const WARM = [SETT, PLASTER, ASHLAR, OAK];
export const stuffs = (): Stuff[] => RAMPS.map((tones, m) => ({ tones, warm: WARM.includes(m), steady: m === LAMP || m === SHARD }));

// --- the houses ---
/** A house: its tiles, how high its eaves are, which way its ridge runs, what it is made of. */
type Plot = { x0: number; y0: number; x1: number; y1: number; e: number; ridge: Face; wall: number; roof: number; n: number; lean?: Face };
let plots: Plot[] = [], plotOf = new Int16Array(0), zones: number[] = [], L0: Layout, houses: any[] = [], squares: any[] = [];
/** The house a piece of the dome came down through: its tiles; no walls but what is left of them, its floor still there. */
export const RUIN = { x0: 34, y0: 40, x1: 40, y1: 44 };
export const HALL = { x0: 82, y0: 42, x1: 109, y1: 72 };
const EAVES = [3.45, 3.0, 2.45, 1.9, 1.4, 1.05, 0.8], PITCH = 0.62;
const inRuin = (i: number, j: number): boolean => i >= RUIN.x0 && i < RUIN.x1 && j >= RUIN.y0 && j < RUIN.y1;
const floorL = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < L0.w && j < L0.h && L0.tiles[j * L0.w + i] === 1;
const zoneL = (i: number, j: number): number => (floorL(i, j) ? zones[j * L0.w + i] : -1);
const roofAt = (q: Plot, x: number, y: number): number => {
  // (one that hides nobody only so: highest at its front, falling away behind it)
  if (q.lean) return mx(1.1, q.e + 0.1 - 0.5 * (q.lean === 'y' ? q.y1 - y : q.x1 - x));
  const h = q.ridge === 'x' ? (q.y1 - q.y0) / 2 : (q.x1 - q.x0) / 2, t = q.ridge === 'x' ? ab(y - (q.y0 + q.y1) / 2) : ab(x - (q.x0 + q.x1) / 2);
  return q.e + PITCH * mx(-0.2, h - t);
};
/** How much of the floor (tiles, along the eye's way) a point so high hides. */
const hides = (x: number, y: number, z: number): number => { let n = 0; for (let t = 0; t < z; t += 0.12) if (floorL(Math.floor(x - A.K * t), Math.floor(y - A.K * t))) n++; return n * 0.12 * A.K; };
const worst = (q: Plot, i0: number, j0: number, i1: number, j1: number): number => { let w = 0; for (let y = j0 + 0.02; y <= j1; y += 0.48) for (let x = i0 + 0.02; x <= i1; x += 0.48) w = mx(w, hides(x, y, roofAt(q, x, y))); return w; };

function build(W: number, H: number, seen: Uint8Array): void {
  plots = []; plotOf = new Int16Array(W * H).fill(-1);
  // (behind the map's near edges too: twelve tiles more)
  let all = false; // (the last of them go on past what is ever seen, or its slanting edge cuts them into slivers)
  const free = (i: number, j: number): boolean => i > 0 && j > 0 && i < W && j < H && plotOf[j * W + i] < 0 && !floorL(i, j) && !inRuin(i, j) && !front(i, j) && !gate(i, j) && (all || i >= L0.w || j >= L0.h ? true : !!seen[j * L0.w + i]);
  const front = (i: number, j: number): boolean => houses.some((h) => (h.front.along === 'x' ? j === h.front.at && i >= h.room[0] && i < h.room[2] : i === h.front.at && j >= h.room[1] && j < h.room[3]));
  const make = (x0: number, y0: number, x1: number, y1: number, ridge?: Face, face?: Face): Plot => {
    const n = plots.length, r = h2(x0, y0, 11), s = h2(x0, y0, 12);
    const q: Plot = { x0, y0, x1, y1, e: 0, ridge: ridge ?? (x1 - x0 >= y1 - y0 ? 'x' : 'y'), wall: r < 0.5 ? PLASTER : r < 0.82 ? ROSE : ASHLAR, roof: s < 0.55 ? TILE : SLATE, n };
    const less = h2(x0, y0, 13) < 0.4 ? 0.29 : 0, stands = (e: number, lean?: Face): boolean => { q.e = e - (e > 2 ? less : 0); q.lean = lean; return worst(q, x0, y0, x1, y1) <= 1.25; };
    if (!stands(EAVES[0]) && !(face && (stands(EAVES[0], face) || stands(EAVES[1] + less, face)))) for (const e of EAVES) if (stands(e)) break;
    return q;
  };
  const keep = (q: Plot): void => {
    const { x0, y0, x1, y1, n } = q;
    plots.push(q);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) plotOf[j * W + i] = n;
  };
  const grow = (i: number, j: number, wide: number, deep: number, dx: number, dy: number, edge: (i: number, j: number) => boolean, face?: Face): void => {
    // (along dx or dy as long as the front goes on; then back from it)
    const alongX = dy !== 0;
    let n = 1, q: Plot | null = null; while (n < wide && free(alongX ? i + n : i, alongX ? j : j + n) && edge(alongX ? i + n : i, alongX ? j : j + n)) n++;
    // (a front as wide as it can be and still be tall: its street goes on behind some of them)
    for (const least = mn(n, 2); n >= least; n--) for (let back = deep; back >= (face ? 2 : deep); back--) {
      let d = 1;
      for (; d < back; d++) { let ok = true; for (let u = 0; u < n && ok; u++) ok = free(alongX ? i + u : i + dx * d, alongX ? j + dy * d : j + u); if (!ok) break; }
      const x0 = alongX ? i : mn(i, i + dx * (d - 1)), y0 = alongX ? mn(j, j + dy * (d - 1)) : j, o = make(x0, y0, x0 + (alongX ? n : d), y0 + (alongX ? d : n), alongX ? 'x' : 'y', face);
      if (!q || face || o.e > q.e + 0.5) q = o; // (a low one ends as soon as it can: the next may be tall)
      if (!face || o.e > 2.9) { keep(o); return; }
    }
    keep(q!);
  };
  const pass = (f: (i: number, j: number) => void): void => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (free(i, j)) f(i, j); };
  const wideAt = (i: number, j: number): number => 4 + Math.floor(h2(i, j, 14) * 3);
  // the fronts that look toward the eye; the houses whose backs are to it; then all between
  pass((i, j) => { if (floorL(i, j + 1) || inRuin(i, j + 1)) grow(i, j, wideAt(i, j), 4, 0, -1, (a, b) => floorL(a, b + 1) || inRuin(a, b + 1), 'y'); });
  pass((i, j) => { if (floorL(i + 1, j) || inRuin(i + 1, j)) grow(i, j, wideAt(i, j), 4, -1, 0, (a, b) => floorL(a + 1, b) || inRuin(a + 1, b), 'x'); });
  pass((i, j) => { if (floorL(i, j - 1)) grow(i, j, wideAt(i, j), 4, 0, 1, (a, b) => floorL(a, b - 1)); });
  pass((i, j) => { if (floorL(i - 1, j)) grow(i, j, wideAt(i, j), 4, 1, 0, (a, b) => floorL(a - 1, b)); });
  all = true;
  pass((i, j) => grow(i, j, wideAt(i, j), 4, 0, 1, () => true));
}
/** (the gate's own ground: ward_things.ts builds there) */
const gate = (i: number, j: number): boolean => i >= 9 && i < 13 && j >= 51 && j < 62;
const plotAt = (x: number, y: number): Plot | null => { const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= A.W || j >= A.H) return null; const n = plotOf[j * A.W + i]; return n < 0 ? null : plots[n]; };

/** What is in the front at a tile of wall: a window above, a window below, a door. */
export const upper = (i: number, j: number): boolean => h2(i, j, 21) < 0.74;
export const door = (i: number, j: number): boolean => h2(i, j, 22) < 0.2 && h2(i - 1, j, 22) >= 0.2 && h2(i, j - 1, 22) >= 0.2;
export const lower = (i: number, j: number): boolean => !door(i, j) && h2(i, j, 23) < 0.42;
export const UP = 2.52, LOW = 1.12;

function head(c: number, x: number, y: number, z: number, p: number, h: number): number {
  const n = plotOf[c];
  if (n < 0) return mx(p, z - h);
  const q = plots[n], o = mx(q.x0 - x, x - q.x1, q.y0 - y, y - q.y1), r = roofAt(q, mx(q.x0, mn(q.x1, x)), mx(q.y0, mn(q.y1, y))) - (o > 0 ? 0.62 * o : 0);
  const body = mx(o - (z > 1.76 && q.e > 2.7 ? 0.12 : 0), z - r + 0.03);
  return mn(body, mx(o - 0.2, z - r, r - 0.13 - z)) * 0.84;
}

// --- how it is worked ---
/** Flat stones in rows, their lengths of three sizes, the joints of one row on the halves, of the next on the quarters: each ends in a T. */
function laid(u: number, w: number, deep: number, long: number, seed: number): [number, number, number] {
  const row = Math.floor(w / deep), a = fr(w / deep) * deep, s = u / long + (row & 1 ? 0.37 : 0) + 7;
  const k = Math.floor(s), cut = 0.62 + 0.2 * h2(k, row, seed), f = fr(s), second = f > cut ? 1 : 0, e = mn(ab(f), ab(f - cut), 1 - f) * long;
  return [k * 2 + second, row, mn(e, a, deep - a)];
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  const zone = zoneL(i, j);
  if (zone === 2) {
    // (a room's boards)
    const k = Math.floor(py / 0.24), u = px + 3 * h2(k, 1, 31), n = Math.floor(u / 1.6);
    S.m = OAK; S.v = 1.5 + (h2(k, n, 32) - 0.5) * 0.6 - (fr(py / 0.24) < 0.14 || fr(u / 1.6) < 0.02 ? 0.9 : 0);
    return;
  }
  S.m = SETT;
  const hall = i >= HALL.x0 - 3 && i < HALL.x1 && j >= HALL.y0 && j < HALL.y1;
  let v = 1.0 + (noise(px * 0.22, py * 0.22, 33) - 0.5) * 0.5, wet = hall ? mn(1, mx(0, (px - 79) / 5)) : 0;
  // (along every house's foot a row of flat slabs, damp)
  const near = mn(floorL(i, j - 1) ? 9 : py - j, floorL(i - 1, j) ? 9 : px - i, floorL(i, j + 1) ? 9 : j + 1 - py, floorL(i + 1, j) ? 9 : i + 1 - px);
  if (near < 0.34) {
    const u = !floorL(i, j - 1) || !floorL(i, j + 1) ? px : py, f = fr(u / 0.8);
    S.v = v - 0.45 + (h2(Math.floor(u / 0.8), 1, 34) - 0.5) * 0.4 - (f < 0.045 || near > 0.3 ? 0.9 : 0);
    S.mirror = f < 0.06 || near > 0.29 ? 0 : wet * 0.5;
    return;
  }
  for (const q of squares) {
    // (a ring of small stones round the middle of a square: a tone paler, quiet)
    const d = hy(px - q.x, py - q.y);
    if (d > q.r) continue;
    const ring = Math.floor((q.r - d) / 0.27), a = Math.atan2(py - q.y, px - q.x), n = mx(6, Math.round((d * 6.283) / 0.42)), s = (a / 6.283 + 1) * n + (ring & 1) * 0.5;
    S.v = v + 0.15 + (h2(Math.floor(s), ring, 35) - 0.5) * 0.35 - (fr((q.r - d) / 0.27) < 0.16 || fr(s) < 0.1 ? (ring === 0 ? 1.5 : 1.25) : 0);
    S.mirror = fr((q.r - d) / 0.27) < 0.2 || fr(s) < 0.13 ? 0 : wet * 0.45;
    return;
  }
  // (squares: flags half a tile deep; streets: smaller; the Crier's: the smallest and the calmest)
  const small = hall, [k, row, e] = small ? laid(px, py, 0.42, 1.1, 36) : zone === 1 ? laid(px, py, 0.5, 1.5, 37) : laid(px, py, 0.34, 0.95, 38), r = h2(k, row, 39);
  v += r > 0.92 ? -0.55 : r < 0.05 ? 0.45 : (r - 0.5) * (small ? 0.16 : 0.26);
  if (e < 0.032) v -= small ? 1.25 : 1.4;
  S.v = v;
  if (wet > 0) {
    // (rain stands in the low places, no wider than a stone or two: it holds the fronts, upside down)
    const p = noise(px * 0.62 + 9, py * 0.62, 41) * 0.72 + noise(px * 1.9, py * 1.9, 42) * 0.28;
    // (the joints mirror nothing: what is dark up there would lie in them as black scribbles)
    S.mirror = e < 0.05 ? 0 : wet * 0.42;
    if (p > 0.735 && wet > 0.6) { S.v = v - (p < 0.75 ? 0.25 : 0.7); S.mirror = e < 0.05 ? 0 : 0.92; }
  }
}
/** A front, `u` along it: stone below, a beam, timber and plaster above. */
function frontSkin(q: Plot, u: number, z: number, i: number, j: number, face: Face, eave: number): void {
  const f = fr(u), b = ab(f - 0.5), dim = face === 'x' ? 1.55 : 0.75;
  const stone = (): void => {
    const [k, row, e] = laid(u, z, 0.27, 1.35, 51 + q.n), r = h2(k, row, 52);
    S.m = ASHLAR; S.v = dim + (r > 0.88 ? -0.5 : (r - 0.5) * 0.3) - (e < 0.026 ? 1.15 : 0);
  };
  const timber = (v = 0): void => { S.m = OAK; S.v = dim + 0.15 + v; };
  if (z < 1.72 || q.wall === ASHLAR) stone();
  else { S.m = q.wall; S.v = dim + 0.55 + (noise(u * 1.3, z * 1.6, 53 + q.n) - 0.5) * 0.7 - mx(0, 0.4 - (eave - z)) * 1.6; }
  if (eave < 2.7) { if (q.wall !== ASHLAR && z > 1.72 && (f < 0.07 || f > 0.93)) timber(); return; }
  if (door(i, j) && b < 0.4 && z < 1.66) {
    if (b > 0.33 || z > 1.58) { S.m = OAK; S.v = dim + 0.5; return; }
    S.m = WOOD; S.v = dim - 0.9 - (fr(f * 7) < 0.16 ? 0.8 : 0) + (ab(z - 0.35) < 0.05 || ab(z - 1.25) < 0.05 ? 0.7 : 0);
    if (hy(f - 0.72, z - 0.78) < 0.045) { S.m = BRASS; S.v = dim + 1.6; }
    return;
  }
  const win = (at: number): void => {
    if (b > 0.24 || ab(z - at) > 0.32) return;
    if (b > 0.19 || ab(z - at) > 0.27) { S.m = OAK; S.v = dim + 0.5; return; }
    S.m = GLASS; S.v = dim - 0.3 + (f - 0.5 + z - at > 0.12 ? 0.7 : 0);
    if (b < 0.02 || ab(z - at) < 0.02) { S.m = OAK; S.v = dim - 0.3; }
  };
  if (lower(i, j)) win(LOW);
  if (z < 1.72) return;
  if (z < 1.88) { timber(fr(u * 2) < 0.12 && z < 1.8 ? -1 : 0.35); return; }
  if (q.wall !== ASHLAR) {
    const t = (z - 1.88) / (eave - 1.98);
    if (f < 0.055 || f > 0.945 || ab(z - 2.08) < 0.04 || z > eave - 0.13) timber();
    else if (!upper(i, j) && h2(i, j, 54) < 0.7 && ab((h2(i, j, 55) < 0.5 ? t : 1 - t) - f) < 0.07) timber(-0.15);
  }
  if (upper(i, j)) win(UP);
}
/** A room's wall seen from within. */
function innerSkin(u: number, z: number, face: Face): void {
  const dim = face === 'x' ? 1.7 : 1.0;
  if (z < 0.72) { S.m = OAK; S.v = dim - (fr(u / 0.24) < 0.13 || ab(z - 0.68) < 0.03 ? 0.7 : 0); return; }
  S.m = z > 2.0 && z < 2.16 ? OAK : PLASTER; S.v = dim - 0.1 + (noise(u, z * 1.4, 56) - 0.5) * 0.8 - mx(0, z - 1.6) * 0.9;
}
function roofSkin(q: Plot, x: number, y: number): void {
  // (tiles in courses down the slope, all but alike: calm, and darker than any ground)
  const w = q.lean ? (q.lean === 'y' ? q.y1 - y : q.x1 - x) : q.ridge === 'x' ? y - (q.y0 + q.y1) / 2 : x - (q.x0 + q.x1) / 2, u = q.ridge === 'x' ? x : y, half = q.ridge === 'x' ? (q.y1 - q.y0) / 2 : (q.x1 - q.x0) / 2;
  const row = Math.floor(ab(w) / 0.21), s = u / 0.27 + (row & 1) * 0.5, r = h2(Math.floor(s), row + (w > 0 ? 40 : 0), 61 + q.n);
  S.m = q.roof; S.v = -0.25 + (h2(q.n, 1, 62) - 0.5) * 0.5 + (r > 0.94 ? 0.6 : r < 0.06 ? -0.7 : 0) - (fr(ab(w) / 0.21) > 0.8 ? 0.55 : 0);
  if (ab(w) < 0.09) S.v = 0.75 - (fr(u / 0.36) < 0.12 ? 0.8 : 0);
  if (!q.lean && ab(w) > half + 0.1) S.v -= 0.2;
}
/** (tiles of a house whose front is seen from its room: worked as an inner wall) */
const innerAt = (px: number, py: number, nx: number, ny: number): boolean => { const i = Math.floor(px + nx * 0.4), j = Math.floor(py + ny * 0.4); return zoneL(i, j) === 2 || inRuin(i, j); };
function stoneSkin(px: number, py: number, pz: number, _u: number, nx: number, ny: number, nz: number, what: number): void {
  if (what !== 2) return;
  const q = plotAt(px, py) ?? plotAt(px - 0.25, py) ?? plotAt(px, py - 0.25) ?? plotAt(px - 0.25, py - 0.25) ?? plotAt(px + 0.25, py) ?? plotAt(px, py + 0.25);
  if (!q) { S.m = OAK; S.v = 1; if (nz > 0.7 && inRuin(Math.floor(px), Math.floor(py))) { const k = Math.floor(py / 0.24); S.v = 1.3 + (h2(k, 3, 32) - 0.5) * 0.6 - (fr(py / 0.24) < 0.14 ? 0.9 : 0); } return; }
  const x = mx(q.x0, mn(q.x1, px)), y = mx(q.y0, mn(q.y1, py)), r = roofAt(q, x, y);
  if (nz > 0.6) { roofSkin(q, px, py); return; }
  const face: Face = ab(nx) > ab(ny) ? 'x' : 'y', u = face === 'x' ? py : px;
  if (pz > r - 0.17 && (px > q.x1 + 0.04 || py > q.y1 + 0.04)) { S.m = q.roof; S.v = (face === 'x' ? 1 : 0.6) - (fr(u / 0.27) < 0.16 ? 0.8 : 0); return; }
  if (innerAt(px, py, nx, ny)) { innerSkin(u, pz, face); return; }
  const i = face === 'x' ? q.x1 - 1 : Math.floor(px), j = face === 'x' ? Math.floor(py) : q.y1 - 1;
  frontSkin(q, u, pz, i, j, face, q.e);
  // (a gable: plaster and beams up into its point)
  if (pz > q.e && q.wall !== ASHLAR) { S.m = q.wall; S.v = (face === 'x' ? 1.55 : 0.75) + 0.3; if (r - pz < 0.26 || pz < q.e + 0.1) { S.m = OAK; S.v -= 0.2; } }
}
const SKIN: Skin = { water: GLASS, mist: SLATE, floor: floorSkin, stone: stoneSkin, worked: [ASHLAR, SETT], other: (m) => T.shine(m), ripple: () => 0, sky: () => 4, head, crisp: true, fine: true, fineRim: true, clean: true };

// --- what moves of the houses ---
export const SHUT = 0, HALF = 1, LIT = 2, FOLK = 3; // (3, 4, 5: somebody stands in it)
/** A window's own picture, `u` along the front: its shutters shut, half shut, open and a light in it, somebody there. */
function windowPuts(face: Face, p: number, u: number, z: number, step: number, tint: number): Put[] {
  const out = 0.12 * (z > 1.8 ? 1 : 0), q = A.onFace(face, p + out);
  const pane = (a: number, w: number, c: number): number => box(a, w, c, u, 0.01, z, 0.19, 0.02, 0.26);
  const frame = (a: number, w: number, c: number): number => mx(box(a, w, c, u, 0.03, z, 0.24, 0.05, 0.32), -mx(ab(a - u) - 0.187, ab(c - z) - 0.265));
  const leaf = (a: number, w: number, c: number): number => {
    const s = a - u;
    if (step === SHUT) return box(ab(s), w, c, 0.098, 0.07, z, 0.092, 0.025, 0.265);
    const open = box(ab(s), w, c, 0.335, 0.05, z, 0.088, 0.025, 0.28);
    return step === HALF ? (s < 0 ? box(s, w, c, -0.098, 0.07, z, 0.092, 0.025, 0.265) : mx(ab(s - 0.22 + (w - 0.1) * 0.5) - 0.045, ab(w - 0.12) - 0.1, ab(c - z) - 0.27)) : open;
  };
  const mat = (a: number, w: number, c: number): number => (pane(a, w, c) < mn(frame(a, w, c), leaf(a, w, c)) - 0.002 ? T.lampTone(LAMP, inside(a - u, c - z, step)) : leaf(a, w, c) < frame(a, w, c) ? tint : OAK);
  return [{ f: q((a, w, c) => mn(pane(a, w, c), frame(a, w, c), leaf(a, w, c))), m: q(mat), box: A.faceBox(face, p + out, u - 0.56, -0.03, z - 0.4, u + 0.56, 0.3, z + 0.4), v: q((a, w, c) => (face === 'x' ? 1.2 : 0.4) + (leaf(a, w, c) < frame(a, w, c) ? -(fr((c - z) / 0.1) < 0.3 ? 0.9 : 0) : 0.4)) }];
}
/** The light in a window, and who stands in it: a head and shoulders, still, looking down; tones of the lamp's own, or dark. */
function inside(a: number, c: number, step: number): number {
  if (ab(a) < 0.02 || ab(c) < 0.018) return 0.4;
  const back = 5.2 + (c < -0.1 ? -0.8 : 0) - ab(a) * 2;
  if (step < FOLK) return back + 0.8;
  const w = step - FOLK, x = a * 1.12 - [0.02, -0.05, 0.05][w], top = [0.12, 0.02, 0.17][w], hd = hy(x / 0.075, (c - top) / 0.095), sh = mx(ab(x) - (0.09 + mn(0.09, mx(0, top - 0.07 - c) * 0.9)), c - (top - 0.07));
  return hd < 1 || sh < 0 ? (x < -0.03 && hd < 1 ? 1 : 0) : back;
}

/** The floor laid: its map as the game has it, every named thing of it (tools/floor11_things.ts). */
export function layWard(layout: Layout, D: { things: [string, number, number, number, string][]; land: any }): Laid {
  A.setLight(1.15, -0.62, 6.2, -0.6, 5.6);
  A.colours(stuffs(), RAMPS[LAMP], (c) => c);
  L0 = layout; zones = D.land.zones; houses = D.land.houses; squares = D.land.squares;
  const { w, h } = layout, L = { ...layout, tiles: layout.tiles.slice(), height: null as any, stair: null as any };
  // (what no screen ever shows is not there)
  const seen = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (floorL(i, j) && !(floorL(i + 1, j) && floorL(i - 1, j) && floorL(i, j + 1) && floorL(i, j - 1))) for (let b = -24; b <= 24; b++) for (let a = -24; a <= 24; a++) if (ab(a - b) <= 23 && ab(a + b) <= 24) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < w && y < h) seen[y * w + x] = 1; }
  for (let c = 0; c < w * h; c++) if (!seen[c] && L.tiles[c] !== 1) L.tiles[c] = 0;
  const W = w + 12, H = h + 12;
  build(W, H, seen);
  // (every wall's piece is marked: a roof whose back is to the eye lies in no pane)
  A.setTags(() => 64);
  A.begin(L, SKIN, 2, undefined, (_k, i, j) => {
    if (inRuin(i, j)) return [0.12, true];
    const n = plotOf[j * W + i];
    if (n < 0) return [0, true];
    const q = plots[n];
    return [q.e, worst(q, i, j, i + 1, j + 1) === 0];
  });
  // THE HOUSES ONE CAN GO INTO: front and roof, cut tile by tile so that each sorts by itself, all marked with the house's number
  houses.forEach((H1, n) => {
    const X = H1.front.along === 'x', [r0, s0, r1, s1] = H1.room, a0 = X ? r0 : s0, a1 = X ? r1 : s1, b0 = X ? s0 : r0, at = H1.front.at + 1, [d0, d1] = H1.front.door, mid = (b0 + at) / 2, half = (at - b0) / 2, e = 3.3;
    const roof = (b: number): number => mn(4.75, e + PITCH * mx(-0.2, half - ab(b - mid)));
    const q: Plot = { x0: X ? a0 : b0, y0: X ? b0 : a0, x1: X ? a1 : at, y1: X ? at : a1, e, ridge: X ? 'x' : 'y', wall: n % 2 ? ROSE : PLASTER, roof: n % 3 === 1 ? SLATE : TILE, n: 300 + n };
    const f = (a: number, b: number, z: number): number => {
      const o = mx(a0 - a, a - a1), r = roof(b), out = z > 1.76 ? 0.12 : 0;
      const wall = mx(o, b - at - out, at - 0.55 - b, z - r + 0.03), hole = mx(ab(a - (d0 + d1) / 2) - 0.72, z - 1.62);
      const ends = mx(ab(a - (a0 + a1) / 2) - (a1 - a0) / 2, (a1 - a0) / 2 - 0.12 - ab(a - (a0 + a1) / 2), b0 - b, b - at, z - r);
      return mn(mx(wall, -hole), mx(o - 0.15, b0 - b, b - at - 0.2, ab(z - r + 0.07) - 0.07), ends) * 0.84;
    };
    const F = (x: number, y: number, z: number): number => (X ? f(x, y, z) : f(y, x, z)), face: Face = X ? 'y' : 'x';
    A.add({ f: F, m: ASHLAR, box: X ? [a0 - 0.2, b0, 0, a1 + 0.2, at + 0.25, 5] : [b0, a0 - 0.2, 0, at + 0.25, a1 + 0.2, 5], stand: true, d: a0 + at - 0.1, tag: 2 * (n + 1), slice: (x, y) => mx(0, mn(a1 - a0 - 1, Math.floor((X ? x : y) - a0))),
      paint: (x, y, z, nx, ny, nz) => {
        const a = X ? x : y, b = X ? y : x, r = roof(b);
        if (nz > 0.6 && z > 2.5) { roofSkin(q, x, y); return; }
        if (z > r - 0.17 && b > at + 0.04) { S.m = q.roof; S.v = 0.8 - (fr(a / 0.27) < 0.16 ? 0.8 : 0); return; }
        // (its ends: plaster and beams; what is seen from within, dark)
        if ((X ? nx : ny) > 0.5 && ab(a - a1) < 0.06) { frontSkin({ ...q, wall: q.wall === ASHLAR ? PLASTER : q.wall }, b, z, 1, 3, X ? 'x' : 'y', e); if (z > e && z < r - 0.2) S.m = q.wall; return; }
        if ((X ? ny : nx) < 0.5) { S.m = OAK; S.v = 0.2; return; }
        frontSkin(q, a, z, X ? Math.floor(x) : at - 1, X ? at - 1 : Math.floor(y), face, e);
        // (the doorway's frame; no painted door beside it)
        const g = ab(a - (d0 + d1) / 2);
        if (z < 1.74 && g < 0.86) { S.m = OAK; S.v = 1.5; }
      } } as Put);
  });
  const movers: Mover[] = [], M = (kind: string, i: number, x: number, y: number, steps: (Put[] | null)[], own = true, like?: string): void => { movers.push({ kind, i, x, y, steps, own, like } as Mover); };
  // THE WINDOWS of every front that looks toward the eye
  const windows: (number | string)[][] = [];
  const frontOf = (i: number, j: number, face: Face): boolean => { const n = plotOf[j * W + i], out = face === 'y' ? zoneL(i, j + 1) : zoneL(i + 1, j); return n >= 0 && plots[n].e > 2.7 && (out === 0 || out === 1); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (const face of ['x', 'y'] as Face[]) {
    if (!frontOf(i, j, face)) continue;
    const p = face === 'y' ? j + 1 : i + 1, u = (face === 'y' ? i : j) + 0.5, tint = h2(plotOf[j * W + i], 5, 24) < 0.5 ? GREEN : BLUE;
    for (const [has, z] of [[upper(i, j), UP], [lower(i, j), LOW]] as [boolean, number][]) if (has) {
      const n = windows.length, x = face === 'y' ? u : p, y = face === 'y' ? p : u;
      M('win', n, x, y, Array.from({ length: 6 }, (_, k) => windowPuts(face, p, u, z, k, tint)), true, `${face} ${z} ${tint}`);
      windows.push([x, y, z, face]);
    }
  }
  T.stand(layout, D, { M, roofs: plots.filter((q) => q.e > 2.4 && !q.lean).map((q) => ({ x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2, z: roofAt(q, (q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2), ridge: q.ridge, long: q.ridge === 'x' ? q.x1 - q.x0 : q.y1 - q.y0, n: q.n })), wallAt: (i, j) => plotOf[j * W + i] >= 0, eave: (i, j) => plots[plotOf[j * W + i]]?.e ?? 0 });
  A.seal();
  return { movers, more: { windows, houses: houses.map((q) => ({ room: q.room, front: q.front })), birds: birds(), lamp: A.rowOf(LAMP), glass: A.rowOf(SHARD), warmed: WARM.map((m) => A.rowOf(m, 1)), panes: T.PANES, hall: [HALL.x0, HALL.y0, HALL.x1, HALL.y1] } };
}
/** Where the pigeons sit: the ridge of the house that stands in the ward beside the way. */
function birds(): number[] {
  const q = plots.filter((o) => o.e > 2.4 && !o.lean).sort((a, b) => hy((a.x0 + a.x1) / 2 - 41, (a.y0 + a.y1) / 2 - 52.5) - hy((b.x0 + b.x1) / 2 - 41, (b.y0 + b.y1) / 2 - 52.5))[0], x = (q.x0 + q.x1) / 2, y = (q.y0 + q.y1) / 2;
  return [x, y, roofAt(q, x, y), q.ridge === 'x' ? 1 : 0, q.ridge === 'x' ? q.x1 - q.x0 : q.y1 - q.y0];
}
/** THE PANES' PICTURE for Godot, four bytes to an eighth of a tile: how far inside a pane a place is (128 its edge, 32 to a tile) and the pane's colour, for each of the
 *  two sheets. Each pane is of broken glass: cracks of dusk run through it, and its pieces are not all as clear. */
export const PANE_FINE = 8, PANE_W = 121 * PANE_FINE, PANE_H = 102 * PANE_FINE;
export function paneDot(X: number, Y: number): number {
  const c = X & 3, sheet = c >> 1, x = ((X >> 2) + 0.5) / PANE_FINE, y = (Y + 0.5) / PANE_FINE;
  let best = -9, hue = 0;
  T.PANES.forEach(([px, py, w, h, turn, col, sh, c0, c1, c2, c3], n) => {
    if (sh !== sheet || ab(px - x) > 12 || ab(py - y) > 12) return;
    const t = (turn * Math.PI) / 180, u = (x - px) * Math.cos(t) + (y - py) * Math.sin(t), v = -(x - px) * Math.sin(t) + (y - py) * Math.cos(t), a = w / 2, b = h / 2;
    // (four sides, one of them slanting; its corners broken off, each its own way)
    let d = mn(a - ab(u), b - ab(v) + u * 0.09), piece = 0;
    [[-1, -1, c0], [1, -1, c1], [1, 1, c2], [-1, 1, c3]].forEach(([su, sv, k], i) => { if (k) { const g = i & 1 ? 0.5 : 0.85, n1 = hy(1, g); d = mn(d, (a + g * b - k * (a + b) * 0.55 - (su * u + g * sv * v)) / n1); } });
    // (the cracks all run out from where it was struck)
    const ou = (h2(n, 1, 66) - 0.5) * a * 1.1, ov = (h2(n, 2, 66) - 0.5) * b * 1.1, th = Math.atan2(v - ov, u - ou) + 9.42, r = hy(u - ou, v - ov);
    let e = 9;
    for (let k = 0; k < 4; k++) { const at = h2(n, 3, 66) * 1.5 + k * 1.57 + (h2(n, 4 + k, 66) - 0.5) * 0.7; let g = (th - at) % 6.2832; if (g > 3.1416) g -= 6.2832; if (ab(g) < 1.57) e = mn(e, ab(Math.sin(g)) * r); if (g > 0) piece = k; }
    d = mn(d, e - 0.055 - 0.012 * r);
    if (d > best) (best = d), (hue = col * 100 + (h2(n, 20 + piece, 66) < 0.4 ? 30 : 0));
  });
  return c & 1 ? hue : Math.round(mx(1, mn(255, 128 + best * 32)));
}
export type { Obj };
