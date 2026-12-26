// THE KEEP ANEW: floor 19, made solid (solid/world.ts knows how; this file knows only the keep). ONE GOLD DOOR AT THE FAR END: a clouded night, a whole
// castle in deep royal blue, and one far, low light out of the dying King's hall: it comes in through every window, arch and slit that looks his way,
// always from the same side, and lies in long bands over courts and stairs; every shadow points away from him. THE VIGIL: his knights kneel along the
// way on terraces nobody walks, turned to the light. What is lit lies in rows of colour of its own (`Skin.gold`): as he rises the colours alone put it
// out (godot/scripts/keep_anew.gd). Its knights are in keep_vigil.ts; what stands on its floor, keep_things.ts.
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { gate } from './solid/openings';
import { swan, FLAG, GLASS, GOLD, IRON, MIST, OAK, PLATE, ROYAL, SHROUD, ASHLAR, LINEN, HONEY, GREEN, MOSS, RUSSET, SUN, AMBER, VERT, PALE, banner, setBack, thing, propSteps, portSteps, birdSteps } from './keep_things';
import type { Step } from './keep_things';
import { knight, POSES } from './keep_vigil';
import { aisleAt, atColumn, hallFloor, layHall, loftFloor } from './keep_hall';
import { noWindows, stained } from './keep_glass';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;

// --- the stuffs: royal blue that never goes black; the light on them is another matter (LAMP) ---
export const STUFFS: Stuff[] = [];
// THE END OF A DAY BY THE SEA: stone that is grey and violet in the shade and cream where the sun is on it; nothing goes to black, and nothing is blue but the sea and the King's own cloth.
const T = (a: string): RGB[] => a.split(' ').map((c) => [1, 3, 5].map((i) => parseInt(('#' + c).slice(i, i + 2), 16)) as RGB);
STUFFS[FLAG] = { warm: true, sun: SUN, tones: T('2c2a40 46465f 666880 85869a a3a2b0 bfbcc2 d6d0ce e8e1d6 f6f0e2') };
STUFFS[ASHLAR] = { warm: true, sun: SUN, tones: T('2a283c 464150 6a6268 8c817f aa9d95 c5b8ab dacfc0 eae1d0 f7f0e0') };
STUFFS[PLATE] = { warm: true, sun: SUN, tones: T('24273c 3c4258 5b647a 7f8a9c a3adb9 c1c8ce d9dcdc ebebe6 fbfaf2') };
STUFFS[ROYAL] = { warm: true, sun: SUN, tones: T('181c44 212b62 2d3d80 3e5398 556eae 7690c2 9db1d2 c4d0e0 e4e8ec') };
STUFFS[GOLD] = { warm: true, sun: SUN, tones: T('2c2234 4c3a3c 765a40 a27e46 c69f52 deb969 eed28a f8e6b4 fff6da') };
STUFFS[OAK] = { warm: true, sun: SUN, tones: T('241a2c 3b2a38 584041 77584c 967258 b28e6c cbab88 e0c8a8 f2e2c8') };
STUFFS[IRON] = { tones: T('191a2c 262a3e 383e54 50586e 6e778c 929bab b6bdc6 d6d9db f2f2ec') };
STUFFS[LINEN] = { warm: true, sun: SUN, tones: T('38344e 57536c 7c788e a09cac bdb9c0 d3cfcd e4dfd6 f1ece0 fbf8ee') };
STUFFS[HONEY] = { steady: true, tones: T('54363a 7a5434 a2762f c69a3a e2b851 f0cd70 f8df98 fcecbe fff8e0') };
STUFFS[MIST] = { tones: T('1d2b48 26395a 314a6c 42607f 5a7b92 7b97a2 a3b0a8 e0b478 fbe0a4') };
STUFFS[GREEN] = { warm: true, sun: SUN, tones: T('1a2a34 243c44 325354 456c68 5e877e 7fa396 a5bfae cad8c6 e9eedc') };
STUFFS[MOSS] = { warm: true, sun: SUN, tones: T('1e2832 2c3b3a 425540 5c7048 7a8c58 9ba872 bac294 d6dabc eeeedc') };
STUFFS[RUSSET] = { warm: true, sun: SUN, tones: T('2c1c30 482a36 6b3f3a 8f5840 b0754c cb9566 deb58a edd4b2 faeed8') };
STUFFS[SUN] = { steady: true, tones: T('5a4454 78595c 9a7664 bc966e d6b47e e8cb94 f3deae faecca fff8e6') };
STUFFS[AMBER] = { steady: true, tones: T('46262e 6e3a2e 98542c bc7430 d6944a e6b06c f0c890 f7deb4 fdf2da') };
STUFFS[VERT] = { steady: true, tones: T('1e2e2a 304630 486438 648448 84a05e a4b87e c0cc9e d8deBE eef0de') };
STUFFS[PALE] = { steady: true, tones: T('26304e 3a4c6e 547090 7494ac 96b2c2 b2c8d0 cad8da dee6e2 f2f5ec') };
const TORCH: RGB[] = T('2c1a30 502c36 7c4634 a86634 cc8a40 e4aa58 f4c97e fbe2aa fff6da');
// --- the plan ---
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
export type Told = { things: [string, number, number, number, number][]; zones: string };
export const ZONE = { Bailey: 0, Walk: 1, Gate: 2, Hall: 3, Throne: 4, Barracks: 5, Armoury: 6, Chamber: 7 };
let L0: Layout, zones = '', runs = new Map<number, number>();
let ledge = new Uint8Array(0), rise = new Float32Array(0), tagged = new Uint8Array(0), merlon = new Uint8Array(0);
const HALL = { x: 44, y: 20, w: 19, h: 21 };
export const LEDGE = 0.36;
const isF = (i: number, j: number): boolean => i >= 0 && j >= 0 && i < L0.w && j < L0.h && L0.tiles[j * L0.w + i] === 1;
const zoneAt = (i: number, j: number): number => (isF(i, j) ? Number(zones[j * L0.w + i]) : 3);
const at0 = (i: number, j: number): number => j * L0.w + i;
/** A stretch of terrace: whose room, along which wall, from where to where (tiles). */
type Terrace = { room: number; face: 'x' | 'y'; x0: number; y0: number; x1: number; y1: number };
let terraces: Terrace[] = [];

/** THE TERRACES: behind the line of a room's two far walls, where the map is nothing but wall, the wall stands two or three tiles further back, and before
 *  it lies a step as high as a knee: nobody walks there today, nobody will. Then what is left of the map's walls: two tiles thick, the night behind. */
function plan(): Layout {
  const w = L0.w, h = L0.h, n = w * h;
  ledge = new Uint8Array(n); terraces = [];
  const free = (i0: number, j0: number, i1: number, j1: number): boolean => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i < 2 || j < 2 || i >= w - 2 || j >= h - 2 || isF(i, j) || ledge[at0(i, j)]) return false; return true; };
  for (const r of L0.rooms as Room[]) for (const face of ['y', 'x'] as const) {
    const depth = r.kind === 'boss' ? 4 : 3, a0 = face === 'y' ? r.x : r.y, a1 = a0 + (face === 'y' ? r.w : r.h);
    if (zoneAt(r.x + 2, r.y + 2) === ZONE.Walk && face === 'x') continue;
    if (r.kind === 'boss' && face === 'y') continue; // (the throne's own wall)
    let from = -1;
    for (let a = a0; a <= a1; a++) {
      const ok = a < a1 && (face === 'y' ? free(a - 1, r.y - depth - 2, a + 1, r.y - 1) : free(r.x - depth - 2, a - 1, r.x - 1, a + 1));
      if (ok && from < 0) from = a;
      if (!ok && from >= 0) {
        if (a - from >= 3) terraces.push(face === 'y' ? { room: r.id, face, x0: from, y0: r.y - depth, x1: a, y1: r.y } : { room: r.id, face, x0: r.x - depth, y0: from, x1: r.x, y1: a });
        from = -1;
      }
    }
    for (const t of terraces) for (let j = t.y0; j < t.y1; j++) for (let i = t.x0; i < t.x1; i++) ledge[at0(i, j)] = 1;
  }
  const tiles = L0.tiles.slice(), open = (i: number, j: number): boolean => isF(i, j) || (i >= 0 && j >= 0 && i < w && j < h && ledge[at0(i, j)] === 1);
  rise = new Float32Array(n); tagged = new Uint8Array(n); merlon = new Uint8Array(n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = at0(i, j);
    if (open(i, j)) continue;
    let by = false;
    for (let b = -2; b <= 2 && !by; b++) for (let a = -2; a <= 2; a++) if (open(i + a, j + b)) { by = true; break; }
    // (one tile thick over the night; two or three where another room lies behind it)
    if (by) {
      let next = false;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (open(i + a, j + b)) next = true;
      const to = (a: number, b: number): boolean => { for (let q = 1; q <= 3; q++) if (open(i + a * q, j + b * q)) return true; return false; };
      if (!next && !((to(1, 0) && to(-1, 0)) || (to(0, 1) && to(0, -1)) || (to(1, 1) && to(-1, -1)) || (to(1, -1) && to(-1, 1)))) by = false;
    }
    // (the wall walk: nothing west of its battlements but the city, far down)
    if (!by || (i < 24 && j > 82 && j < 105)) { tiles[c] = 0; continue; }
    let k = 1;
    for (; k <= 12; k++) if (isF(i - k, j - k) || isF(i - k, j - k + 1) || isF(i - k + 1, j - k)) break;
    let faces = false;
    for (let q = 1; q <= 2; q++) if (open(i + q, j) || open(i, j + q)) faces = true;
    const most = k > 12 ? 4.9 : (k - 1) / 1.225 + 0.4;
    rise[c] = !faces || most < 2.4 ? 1.5 : most < 3.5 ? 2.4 : most < 4.8 ? 3.5 : 4.9;
    const z = [zoneAt(i + 1, j), zoneAt(i - 1, j), zoneAt(i, j + 1), zoneAt(i, j - 1), zoneAt(i - 1, j - 1), zoneAt(i + 1, j + 1)];
    if (z.some((q) => q === ZONE.Bailey || q === ZONE.Walk)) merlon[c] = isF(i, j - 1) || isF(i, j - 2) || open(i, j + 1) ? 1 : isF(i - 1, j) || isF(i - 2, j) || open(i + 1, j) ? 2 : 3;
  }
  // (no wall's head goes up and down tile by tile: the lowest of three)
  const was = rise.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const c = at0(i, j); if (was[c] > 1.5) for (const o of [1, -1, w, -w]) if (was[c + o] > 1.5) rise[c] = mn(rise[c], was[c + o]); }
  // (THE THRONE HALL's own two far walls stand on these: keep_hall.ts)
  for (let j = HALL.y - 2; j < HALL.y; j++) for (let i = 38; i < 65; i++) if (tiles[at0(i, j)] === 2) rise[at0(i, j)] = 1.5;
  for (let j = HALL.y - 2; j < HALL.y + HALL.h; j++) for (const i of [38, 39]) if (tiles[at0(i, j)] === 2) rise[at0(i, j)] = 1.5;
  for (let j = HALL.y; j < HALL.y + HALL.h + 3; j++) for (let i = 44; i < 65; i++) { const a = aisleAt(i, j), c = at0(i, j); if (!a || isF(i, j)) continue; tiles[c] = 2; if (a < 1) ledge[c] = 1; else rise[c] = a; }
  return { ...L0, tiles };
}

// --- how its floor and its stone are worked ---
// (TODAY'S SIZES AGAINST THE HERO, docs/audit/2026-12-23/scale/THE_SCALE.md: paving half a tile, cobbles 14 dots by 7, a wall's blocks 10 dots high. What is large here is the light.)
/** The paving: stones of half a tile, one in six of a whole one; `c` below 0.5: cobbles, row by row. */
function flags(px: number, py: number, c: number, calm: number): void {
  const j = Math.floor(py / c), cob = c < 0.4, x = px / c + (cob ? (j & 1) * 0.5 + (h2(j, 3, 6) - 0.5) * 0.2 : 0), i0 = Math.floor(x), two = !cob && h2(i0 >> 1, j, 8) < 0.16, i = two ? (i0 >> 1) * 2 : i0;
  const fx = (x - i) * c, fy = py - j * c, w = two ? 2 * c : c, s = h2(i, j, 3), ed = mn(fx, fy, w - fx, c - fy), joint = cob ? 0.022 : 0.018;
  let v = cob ? (s - 0.5) * 0.5 : s < 0.06 ? -0.6 : s > 0.94 ? 0.55 : (s - 0.5) * 0.12;
  v *= calm;
  // (some stones' joints are lost in the wear)
  if (ed < joint) v -= cob ? 1.0 : noise(px * 0.6, py * 0.6, 7) > 0.68 ? 0.3 : 0.95 * calm;
  else if (w - fx < joint + 0.032 || fy < joint + 0.032) v += (cob ? 0.15 : 0.5) * calm; // (the edge toward the lamp)
  else if (!cob && s > 0.42 && s < 0.46) { const cr = ab(fy - c * 0.5 - (noise(px * 5, i, 5) - 0.5) * 0.4 - (fx - w / 2) * (s - 0.44) * 30); if (cr < 0.014) v -= 0.9; }
  S.m = FLAG; S.v = v;
}
/** The King's runner, blue cloth with a gold thread along it: how far across it a place is (9: not on it). */
function runner(px: number, py: number, i: number, j: number): number {
  let b = 9;
  for (const [a, q] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const v = runs.get(at0(i + a, j + q));
    if (v === undefined) continue;
    const across = v >= 2 ? ab(px - i - a - 0.5) : ab(py - j - q - 0.5), along = v >= 2 ? q : a;
    if (!along) b = mn(b, across);
  }
  return b;
}
let traps: number[][] = [];
function floorSkin(px: number, py: number, i: number, j: number): void {
  const z = zoneAt(i, j);
  if (z === ZONE.Chamber) {
    const c = Math.floor(py / 0.2), fv = py / 0.2 - c, len = 1.7, q = px / len + h2(c, 3, 9), b = Math.floor(q), fu = (q - b) * len;
    S.m = OAK; S.v = (h2(b, c, 4) - 0.5) * 0.9 - (fv < 0.13 || fu < 0.03 ? 1.0 : fv < 0.3 ? -0.35 : 0) + (noise(px * 1.3, py * 13, 5) - 0.5) * 0.5;
  } else flags(px, py, z === ZONE.Bailey || z === ZONE.Gate ? 0.22 : 0.5, z === ZONE.Throne ? 0.7 : 1);
  if (z === ZONE.Throne) hallFloor(px, py);
  const r = z === ZONE.Throne && py > 26.5 ? 9 : runner(px, py, i, j), torn = 0.47 + 0.03 * noise((px + py) * 6, 3, 8) - (noise(px * 0.9, py * 0.9, 12) > 0.8 ? 0.1 : 0);
  if (r < torn) { const g = ab(r - 0.37) < 0.028 && noise(px * 2, py * 2, 9) < 0.72; S.m = g ? GOLD : ROYAL; S.v = g ? 0.4 : -0.45 + (r > 0.41 ? -0.3 : 0) + (noise(px * 0.8, py * 0.8, 10) - 0.5) * 0.7; S.gloss = 0; }
  // (a trapdoor: oak in an iron rim, let into the flags)
  for (const [tx, ty] of traps) {
    const a = ab(px - tx), b = ab(py - ty), e = mx(a, b);
    if (e > 0.46) continue;
    if (e > 0.4) (S.m = IRON), (S.v = 0.3);
    else { S.m = OAK; S.v = ab(((py - ty) / 0.2 + 20.5) % 1 - 0.5) > 0.42 ? -1.6 : -0.2; if (ab(a - 0.22) < 0.035) (S.m = IRON), (S.v = 0.2); if (ab(Math.hypot(px - tx, py - ty - 0.22) - 0.07) < 0.022) (S.m = IRON), (S.v = 1.2); }
    S.gloss = 0;
  }
}
function stoneSkin(px: number, py: number, pz: number, u: number, _nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  if (nz > 0.75 && what === 2 && pz < 0.7 && pz > 0) { flags(px, py, 0.5, 0.8); S.v += 0.35; return; }
  if (nz > 0.75 && what === 2 && aisleAt(Math.floor(px), Math.floor(py)) > 1) { loftFloor(px, py); return; }
  if (what !== 3 && !Number.isNaN(u) && pz < -0.45 && pz > -1.2) {
    // (deep down in the outer walls a small window here and there, somebody still awake)
    const q = u / 1.7, b = Math.floor(q), a = ab(q - b - 0.5) * 1.7;
    if (h2(b, ny > 0.5 ? 7 : 8, 27) < 0.3 && a < 0.12 && pz > -1.02 && pz < -0.56) { if (a < 0.08 && pz > -0.98 && pz < -0.6) { S.m = GLASS; S.v = 0; S.glow = 4; return; } S.v = -1.4; return; }
  }
  if (what !== 3 && !Number.isNaN(u) && pz < -1.25 - 0.55 * noise(u * 0.7, 3, 28) - (noise(u * 3, 5, 29) > 0.6 ? 0.2 : 0)) {
    // THE ROCK the castle stands on: great broken faces, their upper edges in the light
    const q = pz * 1.15 + 0.55 * noise(u * 0.55, pz * 0.4, 30) + u * 0.22, c = Math.floor(q), len = 1.1 + 1.0 * h2(c, 31), w = u / len + h2(c, 32) + 0.25 * (noise(pz * 2, c, 33) - 0.5), b = Math.floor(w), fv = q - c, fu = w - b, s = h2(b, c, 34);
    S.m = FLAG; S.v = (s < 0.3 ? -0.7 : s > 0.72 ? 0.75 : 0) + (fv > 0.86 ? 0.8 : fv < 0.07 ? -0.8 : 0) + (fu < 0.05 ? -0.8 : fu > 0.93 ? 0.4 : 0) + (ny > 0.5 ? 0 : 0.35);
    return;
  }
  if (what !== 3 && !Number.isNaN(u)) {
    // ROUGH ASHLAR: courses ten dots high, each block's lit edge, a few of another tone
    const deep = pz < 0, ch = deep ? 0.34 : 0.27, c = Math.floor(pz / ch), len = (deep ? 0.7 : 0.58) + 0.34 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q), fu = (q - b) * len, fv = pz - c * ch, e = mn(fu, len - fu, fv, ch - fv), s = h2(b, c, 13);
    v += s < 0.07 ? -0.6 : s > 0.93 ? 0.55 : (s - 0.5) * 0.15;
    if (e < 0.015) v -= noise(u * 0.5, pz * 0.8, 14) > 0.7 ? 0.35 : 1.0;
    else if (ch - fv < 0.045) v += 0.5;
    else if (fv < 0.042) v -= 0.3;
    else if (ny > 0.5 ? len - fu < 0.045 : fu < 0.045) v += 0.35;
  } else if (nz > 0.75 && what === 2) {
    // (a wall's head: great coping stones)
    const i = Math.floor(px * 2), j = Math.floor(py * 2), e = mn(px * 2 - i, i + 1 - px * 2, py * 2 - j, j + 1 - py * 2);
    v += (h2(i, j, 21) - 0.5) * 0.16 + 0.12 - (e < 0.035 ? 0.7 : 0);
  } else v += 0.15;
  S.v = v;
}
const SKIN: Skin = {
  water: MIST, mist: MIST, worked: [ASHLAR, FLAG], floor: floorSkin, stone: stoneSkin, gold: true, fineRim: true, crisp: true, kerb: true,
  other: (m, x, y, z, nz) => {
    if (m === GLASS) S.glow = 5;
    else if (m === ROYAL) S.v = (noise((x + y) * 7, (x - y) * 7 + z * 0.8, 25) - 0.5) * 1.5 - 0.1;
    else if (m === SHROUD) S.v = (noise((x + y) * 5, (x - y) * 5 + z * 0.6, 26) - 0.5) * 1.2 - 0.55;
    else if (m === OAK) S.v = (noise((x - y) * 13, z * 2.2 + (x + y) * 2, 23) - 0.5) * 1.4;
    else if (m === PLATE) (S.gloss = 0.5), (S.v = nz > 0.6 ? 0.4 : 0);
    else if (m === GOLD) (S.gloss = 0.6), (S.v = 0.9);
    else if (m === IRON) (S.gloss = 0.3), (S.v = -0.1);
  },
  ripple: () => 0,
  // (its rock goes down into the evening's haze, and into the sea: no flat bands)
  foot: (k, x, y, _z, nx) => { const u = nx > 0.5 ? y : x, e = k + 0.05 * (noise(u * 1.6, 7, 35) - 0.5); return e > 0.655 ? -1 : e > 0.625 ? 5 : e > 0.6 ? 2 : 9; },
  stain: stained,
  air: (x, y) => x > 40 && x < 65 && y > 20 && y < 44, airTop: 7.6, airSteps: [[1.7, 1.55], [0.35, 0.95]], airWarm: 1.7,
  // (the heads of the walls are cut off for the eye: no light lies on them)
  within: (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), h = i > 0 && j > 0 && i < L0.w && j < L0.h && !isF(i, j) && !ledge[at0(i, j)] ? rise[at0(i, j)] : 9; return z < h - 0.17 && (z > -0.05 || isF(i, j)); },
  // (a wall's head: a coping; over the courts and the wall walk merlons on it)
  head: (c, x, y, z, p, h) => {
    let e = mn(mx(p, z - h), mx(p - 0.03, ab(z - h + 0.045) - 0.045));
    const i = c % A.W, j = Math.floor(c / A.W);
    if (i < L0.w && j < L0.h && merlon[at0(i, j)] && h > 1) {
      // (one row of them, along the wall's outer edge; at a corner one block)
      const k = merlon[at0(i, j)], q = (k === 2 ? y : x) / 0.8, f = k === 3 ? ab((k === 3 ? x - i : 0) - 0.5) - 0.1 : ab(q - Math.floor(q) - 0.5) * 0.8;
      const edge = k === 1 ? (merlon[at0(i, j + 1)] ? 1 : 0.66 - (y - j)) : k === 2 ? (merlon[at0(i + 1, j)] ? 1 : 0.66 - (x - i)) : 0.35 - mn(x - i, y - j);
      e = mn(e, mx(p, z - h - 0.34, f - 0.23, edge * 0.9));
    }
    return e;
  },
};

// --- what is of the walls ---
type Put = (f: F3, m: A.Obj['m'], u0: number, w0: number, z0: number, u1: number, w1: number, z1: number, more?: { glass?: boolean; low?: boolean }) => void;
/** A pointed window's outline: how far outside it (u from its middle, z). */
const lancet = (u: number, z: number, r: number, z0: number, z1: number): number => { const sp = z1 - r * 1.5; return mx(ab(u) - r, z0 - z, z > sp ? Math.hypot(ab(u) + r * 0.7, (z - sp)) - r * 1.7 : -1); };
/** Its stonework in the light: one mullion, or two, and bars across. */
const barred = (u: number, z: number, r: number, z0: number, z1: number): boolean => {
  const n = r > 1.2 ? 3 : 2, q = ((u + r) / (2 * r)) * n, f = ab(q - Math.round(q)) * ((2 * r) / n);
  if (f < 0.085 && Math.round(q) > 0 && Math.round(q) < n) return true;
  const zz = (z - z0) / 1.15;
  return ab(zz - Math.round(zz)) * 1.15 < 0.055 && z > z0 + 0.4 && z < z1 - 0.5;
};
type Win = { p: number; c: number; r: number; z0: number; z1: number; tag: number };
/** ONE GREAT LIGHT, and in the wall what lets it in: two or three lancets side by side, each as tall as a door; in the throne's wall two rows of them. */
function windowIn(q: Win): void {
  const { p, c, r, z0, z1, tag } = q, T = A.onFace('y', p), B = (u0: number, w0: number, a: number, u1: number, w1: number, b: number): number[] => A.faceBox('y', p, u0, w0, a, u1, w1, b);
  const stand = !A.isTall(Math.floor(c), p - 1), d = c + p + 0.3, n = r > 0.95 ? 3 : 2, step = (2 * r) / n, hw = mn(0.3, step / 2 - 0.1), low = mn(z1 - z0, 1.9);
  const rows: [number, number][] = z1 - z0 > 3.7 ? [[z0, z0 + 1.95], [z0 + 2.3, mn(z1 + 0.1, z0 + 3.9)]] : [[z0, z0 + low]];
  for (const [a, b] of rows) {
    for (let k = 0; k < n; k++) {
      const m = c - r + (k + 0.5) * step;
      A.carve(T((u, w, z) => mx(lancet(u - m, z, hw, a, b), -w - 0.3)), B(m - hw - 0.1, -0.4, a - 0.1, m + hw + 0.1, 0.2, b + 0.2));
      A.add({ f: T((u, w, z) => mx(lancet(u - m, z, hw + 0.02, a - 0.02, b + 0.02), ab(w + 0.28) - 0.03)), m: GLASS, stand, d, tag, box: B(m - hw, -0.32, a, m + hw, -0.24, b) });
      A.add({ f: T((u, w, z) => { const s = (z - a) / 0.42; return mx(lancet(u - m, z, hw, a, b), ab(w + 0.2) - 0.035, mn(ab(u - m) - 0.025, ab(s - Math.round(s)) * 0.42 - 0.02)); }), m: IRON, stand, d: d + 0.02, tag, box: B(m - hw, -0.24, a, m + hw, -0.16, b) });
      A.add({ f: T((u, w, z) => mx(ab(lancet(u - m, z, hw + 0.045, a - 0.045, b + 0.045)) - 0.045, w - 0.05, -w - 0.08)), m: ASHLAR, stand, d: d + 0.04, tag, box: B(m - hw - 0.1, -0.08, a - 0.1, m + hw + 0.1, 0.05, b + 0.15) });
    }
    A.add({ f: T((u, w, z) => mx(ab(u - c) - r - 0.05, ab(z - a + 0.09) - 0.045, w - 0.1, -w - 0.08)), m: ASHLAR, stand, d: d + 0.05, tag, box: B(c - r - 0.06, -0.08, a - 0.15, c + r + 0.06, 0.1, a) });
  }
  A.open(gate('y', p, c - r, c + r, z0, z1, (u, z) => lancet(u - c, z, r, z0, z1) < 0 && !barred(u - c, z, r, z0, z1)));
}
/** An arch over a way three tiles wide in a far wall (its middle `c`, its line `p`): half as tall again as he is. The light goes over and through it. */
const wayHole = (u: number, z: number, sp: number): number => mx(ab(u) - 1.5, z > sp ? (Math.hypot(ab(u) + 0.6, (z - sp) * 1.5) - 2.1) * 0.8 : -1);
function mouth(face: 'x' | 'y', p: number, c: number, great: boolean): void {
  const T = A.onFace(face, p), B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1), r = 1.5;
  if (great && face === 'y' && p === 44) return hallDoor(p, c);
  const sp = great ? 1.15 : 0.95, hw = 0.2, top = sp + 1.62;
  for (const s of [-1, 1]) {
    const u0 = c + s * (r + hw);
    A.add({ f: T((u, w, z) => mn(mx(ab(u - u0) - hw, ab(w + 0.3) - 0.22, z - top), mx(ab(u - u0) - hw - 0.05, ab(w + 0.3) - 0.28, z - 0.26), mx(ab(u - u0) - hw - 0.04, ab(w + 0.3) - 0.26, ab(z - sp) - 0.055), mx(ab(u - u0) - hw - 0.05, ab(w + 0.3) - 0.28, ab(z - top) - 0.06))), m: ASHLAR, stand: true, clear: true, d: u0 + p - 0.3, box: B(u0 - hw - 0.06, -0.6, 0, u0 + hw + 0.06, 0, top + 0.08) });
  }
  A.add({ f: T((u, w, z) => mx(ab(u - c) - r, ab(w + 0.3) - 0.18, z - top + 0.02, sp - 0.05 - z, -wayHole(u - c, z, sp))), m: ASHLAR, stand: true, clear: true, d: c + p - 0.2, box: B(c - r, -0.5, sp - 0.1, c + r, -0.1, top) });
  if (great) A.add({ f: T((u, w, z) => mx(ab(wayHole(u - c, z, sp) - 0.05) - 0.045, w + 0.06, -w - 0.2)), m: GOLD, stand: true, clear: true, d: c + p - 0.1, box: B(c - r - 0.12, -0.2, 0, c + r + 0.12, -0.05, sp + 1.5) });
}
/** THE GOLD DOOR, the one the whole keep looks to: its two leaves thrown open against the wall, a swan on each, gold round the arch and a swan over it. */
function hallDoor(p: number, c: number): void {
  const T = A.onFace('y', p), B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox('y', p, u0, w0, z0, u1, w1, z1), sp = 1.25, r = 1.5, top = 3.05;
  const put = (f: F3, m: A.Obj['m'], d: number, box: number[]): void => { A.add({ f: T(f), m, stand: true, clear: true, d: c + p + d, box }); };
  put((u, w, z) => mx(ab(u - c) - r - 0.42, ab(w + 0.32) - 0.24, z - top, -wayHole(u - c, z, sp)), ASHLAR, -0.2, B(c - r - 0.45, -0.6, 0, c + r + 0.45, 0, top));
  put((u, w, z) => mx(ab(u - c) - r - 0.48, ab(w + 0.32) - 0.3, ab(z - top) - 0.07), ASHLAR, -0.18, B(c - r - 0.5, -0.65, top - 0.1, c + r + 0.5, 0, top + 0.1));
  put((u, w, z) => mx(ab(wayHole(u - c, z, sp) - 0.08) - 0.065, w - 0.02, -w - 0.2), GOLD, 0.1, B(c - r - 0.18, -0.2, 0, c + r + 0.18, 0.02, sp + 1.6));
  put((u, w, z) => mx(swan((u - c) / 0.62, (z - top - 0.02) / 0.62) * 0.62, ab(w + 0.25) - 0.06) * 0.8, GOLD, 0.12, B(c - 0.5, -0.35, top, c + 0.5, -0.15, top + 0.65));
  for (const s of [-1, 1]) {
    const u0 = c + s * (r + 0.62), bands = (u: number, z: number): boolean => ab(ab(u - u0) - 0.36) < 0.045 || ab(z - 0.1) < 0.06 || ab(z - 1.15) < 0.04;
    A.add({ f: T((u, w, z) => { const h = z > sp ? (Math.hypot(mx(0, (u - u0) * s + 0.4) * 1.9 + 0.6, (z - sp) * 1.5) - 2.1) * 0.7 : -1; return mx(ab(u - u0) - 0.4, h, ab(w - 0.07) - 0.035 - (bands(u, z) ? 0.025 : 0), 0.03 - z) * 0.85; }),
      m: (x, _y, z) => (bands(x, z) || swan(((x - u0) * -s) / 0.5, (z - 0.4) / 0.5) < 0 ? GOLD : ROYAL), stand: true, d: u0 + p + 0.25, box: B(u0 - 0.42, 0, 0, u0 + 0.42, 0.14, 2.62) });
  }
}
/** Every light of the keep that no window shows: ways through, and what comes over or through the walls that are cut low for the eye. */
const WAYS: [number, number, number, number][] = [ // (its line, from, to, how high)
  [120, 37, 40, 4.6], [104, 25, 28, 4.4], [82, 25, 28, 4.4], [56, 26, 29, 4.6], [41, 30, 33, 3.6], [51, 44, 47, 4.6], [51, 54, 57, 4.4],
];
const SLITS: [number, number, number, number, number][] = [ // (toward x: its line, from, to, from how high, to how high)
  [30, 62.2, 64.4, 0.8, 4.2], [30, 68.4, 70.2, 0.9, 4], [30, 73.6, 76, 0.8, 4.2], [48, 55, 57.2, 0.9, 4], [48, 60.4, 62.6, 0.9, 4.2], [41, 108.6, 110, 0.9, 3.6], [59, 44.4, 46, 1, 3.8], [33, 107.4, 109, 0.8, 3.9], [39, 46, 48, 1, 3.8], [48, 123.2, 125.4, 1, 4.2], [48, 128.6, 130.4, 1, 3.6],
  [30, 64.6, 67.8, 2.4, 6.4], [30, 78.4, 80.6, 0.8, 4.2], [33.4, 58, 60.4, 1, 4.6], [48, 64.4, 66.6, 0.9, 4.2], [62, 57, 59, 0.9, 4], [75, 47.4, 49.6, 0.9, 4.2], [75, 52, 54.4, 0.9, 4],
];
const MOUTHS: ['x' | 'y', number, number, boolean?][] = [['y', 123, 38.5, true], ['y', 107, 26.5], ['y', 84, 26.5], ['y', 61, 27.5], ['y', 45, 31.5], ['y', 44, 49.5, true], ['y', 20, 48.5], ['y', 54, 45.5], ['y', 55, 55.5], ['x', 36, 110.5], ['x', 42, 47.5], ['x', 65, 48.5], ['x', 24, 74.5], ['x', 42, 65.5]];

function dressWalls(): void {
  const wallAt = (i: number, j: number): number => (A.kindAt(i, j) === 2 && !ledge[at0(i, j)] ? rise[at0(i, j)] : 0), foot = (i: number, j: number): boolean => isF(i, j) || (i < L0.w && j < L0.h && ledge[at0(i, j)] === 1);
  for (let j = 3; j < L0.h; j++) for (let i = 1; i < L0.w; i++) {
    // (a straight run of one height, faced to the lower left)
    const is = (q: number): boolean => wallAt(q, j - 1) >= 2.4 && foot(q, j) && wallAt(q, j - 1) === wallAt(i, j - 1) && ledge[at0(q, j)] === ledge[at0(i, j)];
    if (!is(i) || (is(i - 1) && wallAt(i - 1, j - 1) === wallAt(i, j - 1))) continue;
    let e = i;
    while (is(e)) e++;
    const n = e - i, h = wallAt(i, j - 1), g = ledge[at0(i, j)] ? LEDGE : 0;
    if (h > 6) {
      // THE THRONE'S WALL: five lights, the greatest over him
      for (const [c, r, a, b] of [[53.5, 1.15, 2.7, 6.1], [56.9, 1.0, 1.1, 5.5], [60.1, 1.0, 1.1, 5.0]]) windowIn({ p: j, c, r, z0: a, z1: b, tag: 1 });
      continue;
    }
    if (n < 2) continue;
    const many = mx(1, Math.floor(n / 3)), wide = n / many;
    for (let q = 0; q < many; q++) {
      const c = i + (q + 0.5) * wide, s = h2(i + q * 7, j, 31), r = n < 3 ? 0.6 : 0.72 + 0.3 * h2(i + q, j, 32), z0 = g + (h < 3 ? 0.6 : 0.8);
      if (many > 2 && s < 0.26) { banner('y', j, c, h, g, false); continue; }
      windowIn({ p: j, c, r, z0, z1: mn(h - 0.4, z0 + 3.6), tag: 0 });
    }
  }
  // the walls faced to the lower right: buttresses, the King's banners, dark stairs' mouths, slits
  for (let i = 3; i < L0.w; i++) for (let j = 1; j < L0.h; j++) {
    const is = (q: number): boolean => wallAt(i - 1, q) >= 2.4 && foot(i, q) && wallAt(i - 1, q) === wallAt(i - 1, j) && ledge[at0(i, q)] === ledge[at0(i, j)];
    if (!is(j) || is(j - 1)) continue;
    let e = j;
    while (is(e)) e++;
    const n = e - j, h = wallAt(i - 1, j), g = ledge[at0(i, j)] ? LEDGE : 0;
    if (n < 3) continue;
    const many = mx(1, Math.round(n / 2.3)), wide = n / many, T = A.onFace('x', i);
    for (let q = 1; q < many; q++) { const c = j + q * wide; A.add({ f: T((u, w, z) => mn(mx(ab(u - c) - 0.15, w - 0.16 + mx(0, z - h + 0.6) * 0.3, -w - 0.1, z - h + 0.06), mx(ab(u - c) - 0.2, w - 0.22, -w - 0.1, z - g - 0.26))), m: ASHLAR, stand: !A.isTall(i - 1, Math.floor(c)), d: c + i, box: A.faceBox('x', i, c - 0.22, -0.1, 0, c + 0.22, 0.24, h) }); }
    for (let q = 0; q < many; q++) {
      const c = j + (q + 0.5) * wide, s = h2(j + q * 5, i, 41);
      if (s < 0.5) banner('x', i, c, h, g, h2(j + q, i, 42) < 0.3);
      else if (s < 0.72) {
        // (a stair that goes up in the wall: its mouth, dark, worn at the foot)
        A.carve(T((u, w, z) => mx(ab(u - c) - 0.4, -w - 0.9, g - z, z > g + 1.25 ? Math.hypot(u - c, z - g - 1.25) - 0.4 : -1)), A.faceBox('x', i, c - 0.6, -1.15, g, c + 0.6, 0.2, g + 1.9));
        A.add({ f: T((u, w, z) => mx(ab(u - c) - 0.4, w + 0.1, -w - 0.9, z - g - 0.14 * (1 + Math.floor((-w - 0.1) / 0.17)))), m: FLAG, stand: false, box: A.faceBox('x', i, c - 0.55, -1.1, g, c + 0.55, -0.1, g + 1.2) });
      } else if (h > 3) A.carve(T((u, w, z) => mn(mx(ab(u - c) - 0.05 - mx(0, 0.1 + w) * 0.6, ab(z - g - 1.35) - 0.36), mx(ab(u - c) - 0.17, ab(z - g - 1.35) - 0.045)) - 0.01 + (w < -0.5 ? 1 : 0)), A.faceBox('x', i, c - 0.5, -0.6, g + 0.9, c + 0.5, 0.2, g + 2.3));
    }
  }
}

// --- the vigil ---
export type Kneels = { x: number; y: number; hall: boolean; i: number };
function vigil(movers: Mover[]): Kneels[] {
  const out: Kneels[] = [];
  let i = 0, fell = -3;
  for (const t of terraces) {
    const alongY = t.face === 'x', len = alongY ? t.y1 - t.y0 : t.x1 - t.x0, deep = alongY ? t.x1 - t.x0 : t.y1 - t.y0, hall = t.room === 7;
    const room = (L0.rooms as Room[]).find((r) => r.id === t.room)!;
    if (room.kind === 'treasure') continue;
    const ranks = deep - 1;
    for (let k = 0; k < ranks; k++) for (let a = 0.5 + 0.35 * h2(t.x0, k, 52) + (k & 1) * 0.7; a < len - 0.4; a += alongY ? 1.5 : 1.4) {
      const s = Math.round(a * 100) + t.x0 * 131 + t.y0 * 17 + k * 7;
      if (h2(s, 1) < 0.1) { a += 0.5 * h2(s, 2); continue; }
      if (hall && atColumn(t.x1 - 0.5 - k * 1.12, t.y0 + a)) continue;
      const o = 0.5 + k * 1.12 + 0.14 * (h2(s, 3) - 0.5), b = a + 0.16 * (h2(s, 4) - 0.5);
      const X = alongY ? t.x1 - o : t.x0 + b, Y = alongY ? t.y0 + b : t.y1 - o, pose = i - fell > 9 && h2(s, 5) < 0.3 ? POSES - 1 : Math.floor(h2(s, 6) * (POSES - 1)), turn = (h2(s, 7) - 0.5) * 0.35;
      if (pose === POSES - 1) fell = i;
      const steps = [0, 1, 2].map((n) => [knight(X, Y, LEDGE, pose, turn, n)]);
      A.add({ ...steps[0][0], ghost: true, stand: true });
      movers.push({ kind: 'vigil', i, x: X, y: Y, steps: pose === POSES - 1 ? [steps[0]] : steps });
      if (pose < POSES - 1) out.push({ x: X, y: Y, hall, i });
      i++;
    }
  }
  return out;
}

export type Mover = { again?: number[]; kind: string; i: number; steps: (Step[] | null)[]; well?: Parameters<typeof A.withWell>[0]; x: number; y: number };
export type Laid = { movers: Mover[]; more: Record<string, unknown> };
export function layKeep(layout: Layout, told: Told, ports: { x: number; y: number; n: number; alongX: boolean }[], bird: { x: number; y: number }): Laid {
  L0 = layout; zones = told.zones;
  noWindows();
  A.setLight(0.7, 1.45, 8.7, -5.2, 8.4);
  A.colours(STUFFS, TORCH, (c) => c, { below: { ramp: TORCH, mix: [0, 0.3, 0.9] } });
  runs = new Map(told.things.filter((t) => t[0] === 'the royal runner').map((t) => [at0(Math.floor(t[1]), Math.floor(t[2])), t[4]]));
  traps = [[31.5, 111.6], [28.6, 78.6], [36.6, 54], [43.2, 62.5], [73, 57.2], [18.5, 75.6], [45.4, 133], [57.4, 49.8]];
  const L = plan();
  A.begin(L, SKIN, 1.5, undefined, (_k, i, j) => {
    if (i >= L0.w || j >= L0.h) return [1.5, true];
    if (ledge[at0(i, j)]) return [LEDGE, true];
    let k = 1;
    const h = rise[at0(i, j)] || 1.5;
    for (; k <= 12; k++) if (isF(i - k, j - k) || isF(i - k, j - k + 1) || isF(i - k + 1, j - k)) break;
    return [h, !tagged[at0(i, j)] && k - 1 > h * 1.3];
  });
  A.setTags((c) => { const i = c % A.W, j = Math.floor(c / A.W); return i < L0.w && j < L0.h ? tagged[at0(i, j)] : 0; });
  for (const [face, p, c, great] of MOUTHS) mouth(face, p, c, !!great);
  dressWalls();
  layHall();
  for (const [p, a, b, h] of WAYS) A.open(gate('y', p, a, b, 0, h));
  for (const [p, a, b, z0, z1] of SLITS) A.open(gate('x', p, a, b, z0, z1, (u, z) => lancet(u - (a + b) / 2, z, (b - a) / 2, z0, z1) < 0 && ab(u - (a + b) / 2) > 0.07));
  // (the bailey: over the wall by the gate, onto where he comes in; the hall: down the whole of its long terrace, between posts)
  A.open(gate('y', 120, 42.9, 46.4, 2.7, 4.8, (u) => ab(u - 44.6) > 0.16));
  // (the far armoury: over its wall, between posts)
  A.open(gate('y', 44, 67.4, 73.6, 1.4, 4.9, (u, z) => { const q = (u - 67.4) / 2.07; return lancet((q - Math.floor(q) - 0.5) * 2.07, z, 0.86, 1.4, 4.9) < 0; }));
  // (the wall walk: over its parapet, between the merlons)
  A.open(gate('x', 29, 80, 103, 1.05, 4.3, (u, z) => { const q = (u + 0.4) / 2.1; return (z > 1.75 || ab(q - Math.floor(q) - 0.5) * 2.1 > 0.62) && !(u > 95.4 && u < 97.8); }));
  const movers: Mover[] = [];
  const kneels = vigil(movers);
  setBack((x, y, face) => { const T = terraces.find((q) => q.face === face && (face === 'x' ? ab(q.x1 - x) < 0.1 && y > q.y0 && y < q.y1 : ab(q.y1 - y) < 0.1 && x > q.x0 && x < q.x1)); const o = T ? (face === 'x' ? T.x1 - T.x0 : T.y1 - T.y0) : 0, i = Math.floor(face === 'x' ? x - o - 0.5 : x), j = Math.floor(face === 'y' ? y - o - 0.5 : y); return [o, A.wallHeight(i, j) < 2.3 ? -1 : T ? LEDGE + 0.3 : 0]; });
  for (const t of told.things) thing(t[0], t[1], t[2], t[4]);
  for (const p of layout.props) movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: propSteps(p.kind, p.x, p.y) });
  ports.forEach((q, i) => movers.push({ kind: 'port', i, x: q.x + (q.alongX ? q.n / 2 : 0.5), y: q.y + (q.alongX ? 0.5 : q.n / 2), steps: portSteps(q) }));
  movers.push({ kind: 'bird', i: 0, x: bird.x, y: bird.y, steps: birdSteps(bird.x, bird.y) });
  for (const [x, y] of [[layout.ways.way.x, layout.ways.way.y], [layout.ways.onward.x, layout.ways.onward.y]] as [number, number][]) A.add({ f: (a, b, c) => mn(mx(oct(a - x, b - y, 0.98), c - 0.07), mx(oct(a - x, b - y, 0.84), c - 0.14)), m: ASHLAR, box: [x - 1, y - 1, 0, x + 1, y + 1, 0.15] });
  A.seal();
  return { movers, more: { kneels: kneels.map((k) => [Math.round(k.x * 100) / 100, Math.round(k.y * 100) / 100, k.hall ? 1 : 0, k.i]), rows: A.rowsNow(), suns: [SUN, HONEY, AMBER, VERT, PALE].map((m) => A.rowOf(m)), sea: A.rowOf(MIST) } };
}
