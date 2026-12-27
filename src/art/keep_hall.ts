// THE THRONE HALL (floor 19): A KING'S LAST FEAST, in the high hall of his fathers above the sea, at the end of a day. The old song (Goethe, 1774): his dying love left him a
// golden goblet, he drank from it at every feast; old and dying he sat with his knights in the high hall by the sea, drank once more, and threw it into the waves.
//   WHAT STANDS HERE takes no step of floor from anybody: the map's own walls round the hall are three and four tiles thick, and on them it stands. THE AISLE on the left, where his
//   knights kneel, behind a row of columns; THE LONG TABLE on the side toward the sea, behind it a low rail and the water; THE MUSICIANS' GALLERY on the near wall, over the door.
//   THE LIGHT: one low sun behind the two far walls. It comes in by the painted windows and nowhere else (keep_glass.ts), and candles give what light is theirs.
//   The two far walls are things of their own, as high as a hall is; godot takes them away while he is in a room behind them (tags 3 and 4: keep_anew.gd).
import * as A from './solid/world';
import { capsule, chain, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import { cutOf, lancet, windowIn } from './keep_glass';
import type { Win } from './keep_glass';
import { AMBER, ASHLAR, FLAG, GOLD, GREEN, HONEY, IRON, LINEN, MOSS, OAK, PLATE, ROYAL, RUSSET, VERT, swan } from './keep_things';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
export const HALL = { x: 44, y: 20, w: 19, h: 21 };
/** The wall behind the aisle; how high the two far walls stand; how high the aisles lie; the gallery's boards. */
const BACK = 40, HIGH = 7.7, STEP = 0.36, LOFT = 1.15;
/** The columns along the aisle; what stands for them along the sea. */
const ROW = [22.1, 26.0, 29.9, 33.8, 37.7], AISLE = 43.62;
export const atColumn = (x: number, y: number): boolean => x > 42.9 && ROW.some((c) => ab(y - c) < 0.72);
/** Whether a wall's tile is of one of the hall's own aisles, and how high it lies (0: no). */
export function aisleAt(i: number, j: number): number {
  if (i >= 63 && i < 65 && j >= 20 && j < 44) return STEP;
  if (i >= 51 && i < 63 && j >= 41 && j < 44) return LOFT;
  return 0;
}

// --- its floor ---
const C = { x: 53.5, y: 31.1, r: 4.5 };
/** THE GOBLET let into the floor, seen as one comes from the door: how far outside it (u across, v up toward the throne). */
function goblet(u: number, v: number): number {
  const a = ab(u);
  const hw = v < -1.55 || v > 2.55 ? -1 : v < -1.32 ? 0.98 : v < -0.86 ? 0.98 - (v + 1.32) * 1.75 : v < -0.2 ? 0.14 + 0.02 * (v + 0.86) : v < 0.16 ? 0.14 + 0.24 * Math.sin(((v + 0.2) / 0.36) * 3.1416) : v < 0.5 ? 0.16 : v < 2.3 ? 0.18 + 1.12 * Math.sqrt((v - 0.5) / 1.8) : 1.4;
  return hw < 0 ? 9 : (a - hw) * 0.8;
}
/** How worn a place is by three hundred years of feet: from the door to the steps, and round the table (0 to 1). */
function worn(px: number, py: number): number {
  const seg = (ax: number, ay: number, bx: number, by: number): number => { const x = bx - ax, y = by - ay, t = mn(1, mx(0, ((px - ax) * x + (py - ay) * y) / (x * x + y * y))); return Math.hypot(px - ax - x * t, py - ay - y * t); };
  const d = mn(seg(49.5, 41, 52.6, 34), seg(52.6, 34, 53.5, 23), seg(62, 23, 62, 40) + 0.5) + (noise(px * 0.7, py * 0.7, 61) - 0.5) * 1.6;
  return mx(0, mn(1, 1.5 - d * 0.8));
}
/** (`S` holds what the common paving made of it: half a tile a stone, and its joints) */
export function hallFloor(px: number, py: number): void {
  const w = worn(px, py), joint = S.v, u = px - C.x, v = C.y - py, r = Math.hypot(u, v), e = mn(px - HALL.x, py - HALL.y, HALL.x + HALL.w - px, HALL.y + HALL.h - py);
  const line = (d: number, half: number): boolean => ab(d) < half && noise(px * 1.7, py * 1.7, 62) > 0.12 + 0.55 * w;
  // (IN LARGE SHAPES, a whole flag at a time: lighter where the windows are, darker toward the door)
  const cx = Math.floor(px * 2) / 2 + 0.25, cy = Math.floor(py * 2) / 2 + 0.25, day = 0.95 - (cy - HALL.y) * 0.105 + (cx - 53.5) * 0.02 + (noise(cx * 0.2, cy * 0.2, 63) - 0.5) * 1.3 - 0.38;
  S.v = joint * 0.8 + 0.15 * w + mx(-1.25, mn(0.95, day)); S.gloss = 0;
  const base = S.v;
  if (r < C.r) {
    // THE GREAT INLAY: his goblet over the waves
    if (line(r - C.r + 0.07, 0.055) || line(r - C.r + 0.93, 0.05)) { S.m = GOLD; S.v = 0.75 + base * 0.6; S.gloss = 0.3; return; }
    if (r > C.r - 0.9) {
      const q = (Math.atan2(v, u) / 6.2832) * 36 + 36, f = ab(q - Math.floor(q) - 0.5) * 2 * ((r * 6.2832) / 72), s = ab(r - C.r + 0.5);
      S.m = f + s < 0.24 ? FLAG : GREEN; S.v = base * 0.8 + (S.m === FLAG ? 0.45 : 0.25); return;
    }
    const g = goblet(u, v), q = base * 0.75;
    if (g < 0) {
      // (gilded bronze, let in piece by piece: the bowl fluted below, a band of green stones, a broad rim)
      const wide = v > 0.5 ? 0.18 + 1.12 * Math.sqrt((v - 0.5) / 1.8) : 1, t = u / wide, rim = v > 2.22, band = v > 1.5 && v < 1.95, flute = v > 0.5 && v <= 1.5;
      if (band && ab(((u / 0.44 + 40.5) % 1) - 0.5) * 0.44 + ab(v - 1.725) < 0.15) { S.m = GREEN; S.v = q + 1; return; }
      const edge = ab(v - 2.22) < 0.035 || ab(v - 1.95) < 0.03 || ab(v - 1.5) < 0.03 || ab(v + 1.32) < 0.03 || (flute && ab(t * 3 - Math.round(t * 3)) < 0.07);
      S.m = GOLD; S.v = q + (g > -0.045 || edge ? -0.75 : t < -0.35 ? 1.25 : t < 0.2 ? 0.75 : 0.05) + (rim ? 0.35 : 0); S.gloss = 0.25;
      return;
    }
    if (g < 0.06) { S.m = GREEN; S.v = -1; return; }
    // (the sea he threw it into: long low swells, one behind the other)
    const k = v + 4 + 0.13 * Math.sin(u * 1.5 + Math.floor((v + 4) / 0.56) * 2.3), n = Math.floor(k / 0.56), f = k / 0.56 - n;
    if (k < 2.8) { S.m = n % 3 === 2 ? FLAG : GREEN; S.v = q + (n % 3 === 0 ? 1.0 : n % 3 === 1 ? 0.1 : 0.5) + (f > 0.88 ? 0.7 : f < 0.1 ? -0.5 : 0); return; }
    // (and the low sun behind it: rays, the one stone and the other)
    const ray = Math.floor((Math.atan2(v - 1.2, u) / 6.2832) * 20 + 20.5) & 1;
    S.m = ray ? ASHLAR : FLAG; S.v = q + (ray ? 0.55 : 0.3);
    return;
  }
  // (round the hall a broad band of green marble between two lines of old gold; small green stones where four great flags meet)
  if (line(e - 0.52, 0.04) || line(e - 1.44, 0.04)) { S.m = GOLD; S.v = 0.5 + base * 0.6; S.gloss = 0.25; return; }
  if (e > 0.52 && e < 1.44) {
    const a = ab(px - C.x) > ab(py - C.y) * 0.9 + 0.2 ? py : px, q = a / 1.0, f = ab(q - Math.floor(q) - 0.5) + ab(e - 0.98);
    S.m = f < 0.25 && noise(px, py, 64) < 0.75 ? FLAG : GREEN; S.v = base * 0.8 + (S.m === FLAG ? 0.35 : 0.25); return;
  }
  // (great squares, the one stone and the other, a green one let in where four of them meet)
  const a = (px - C.x) / 2, b = (py - C.y) / 2, i = Math.floor(a + 0.5), j = Math.floor(b + 0.5);
  if ((i + j) & 1 && e > 1.44) S.m = ASHLAR, (S.v += 0.12);
  const da = ab(a + 0.5 - Math.round(a + 0.5)) * 2, db = ab(b + 0.5 - Math.round(b + 0.5)) * 2;
  if (e > 1.7 && r > C.r + 0.3 && da + db < 0.27) { S.m = GREEN; S.v = base * 0.7 + (da + db > 0.22 ? -0.5 : 0.35); }
}
/** The gallery's boards, along it; the flags of the aisles. */
export function loftFloor(px: number, py: number): void {
  const c = Math.floor(py / 0.21), fv = py / 0.21 - c, q = px / 1.9 + h2(c, 3, 9), b = Math.floor(q), fu = (q - b) * 1.9;
  S.m = OAK; S.v = (h2(b, c, 4) - 0.5) * 0.7 + 0.2 - (fv < 0.12 || fu < 0.03 ? 1.1 : fv < 0.28 ? -0.35 : 0);
}

// --- its walls ---
/** Great pale courses, wide and quiet: `n` the way the light edge is. */
export function course(u: number, z: number, left: boolean): number {
  const ch = 0.3, c = Math.floor(z / ch), len = 0.7 + 0.36 * h2(c, 3, 11), q = u / len + h2(c, 5, 12), b = Math.floor(q), fu = (q - b) * len, fv = z - c * ch, s = h2(b, c, 13);
  return (s < 0.07 ? -0.45 : s > 0.93 ? 0.45 : (s - 0.5) * 0.22) + (mn(fu, len - fu, fv, ch - fv) < 0.016 ? -0.85 : ch - fv < 0.045 ? 0.4 : (left ? fu : len - fu) < 0.04 ? 0.25 : 0);
}
export type Door = { c: number; r: number; top: number };
/** A far wall that is a thing of its own, a stretch a piece; `how`: its height, how it is faced (else courses over a foot of marble), what else is cut out of it, how thick it is. */
export function farWall(face: 'x' | 'y', p: number, a: number, b: number, tag: number, wins: Win[], doors: Door[], how: { top?: number; deep?: number; face?: A.Paint; bare?: boolean; cut?: (u: number, z: number) => number } = {}): void {
  const TOP = how.top ?? HIGH, deep = (how.deep ?? 0.98) / 2 + 0.02;
  const T = A.onFace(face, p), cuts = wins.map(cutOf), of = (u0: number, u1: number): ((u: number, z: number) => number)[] => cuts.filter((_, i) => wins[i].c + wins[i].r > u0 - 1 && wins[i].c - wins[i].r < u1 + 1);
  const door = (u: number, z: number): number => { let e = 9; for (const d of doors) e = mn(e, lancet(u - d.c, z, d.r, -1, d.top)); return e; };
  for (let u0 = a; u0 < b; u0++) {
    const near = of(u0, u0 + 1), u1 = mn(b, u0 + 1), B = (w0: number, z0: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1), D = p + u0 + 0.5;
    A.add({ f: T((u, w, z) => { let e = mx(ab(w + deep - 0.04) - deep, z - TOP, u0 - u, u - u1, -door(u, z)); for (const f of near) e = mx(e, -f(u, z)); if (how.cut) e = mx(e, -how.cut(u, z)); return e * 0.9; }), m: ASHLAR, stand: true, tag, d: D - 0.6, box: B(-1, 0, 0.05, TOP),
      paint: (x, y, z, nx, ny, nz) => { if (nz > 0.7) { const e = face === 'y' ? y - p : x - p; S.v = e > -0.13 || e < -0.82 ? 0.5 : -0.5 + (noise(x * 3, y * 3, 66) - 0.5) * 0.8; return; } S.v = course(face === 'y' ? x : y, z, face === 'y') + (z > 1.2 ? 0.1 : 0); if (how.face && (face === 'y' ? ny : nx) > 0.6) how.face(x, y, z, nx, ny, nz); } });
    if (how.bare || doors.some((d) => u0 + 1 > d.c - d.r - 0.3 && u0 < d.c + d.r + 0.3)) continue;
    // THE FOOT OF THE WALL in white and green marble, framed, with a moulding over it
    A.add({ f: T((u, w, z) => mn(mx(ab(u - u0 - 0.5) - 0.5, w - 0.085, -w - 0.1, z - 1.12), mx(ab(u - u0 - 0.5) - 0.5, w - 0.13, -w - 0.1, z - 0.2), mx(ab(u - u0 - 0.5) - 0.5, w - 0.14 + ab(z - 1.17) * 0.6, -w - 0.1, ab(z - 1.17) - 0.07))), m: LINEN, stand: true, tag, d: D - 0.5, box: B(-0.1, 0, 0.15, 1.26),
      paint: (x, y, z) => { const u = (face === 'y' ? x : y) - u0; S.v = -0.55; if (z > 0.3 && z < 1.02 && u > 0.09 && u < 0.91) { const e = mn(z - 0.3, 1.02 - z, u - 0.09, 0.91 - u); S.m = e < 0.05 ? GOLD : GREEN; S.v = e < 0.05 ? 0.2 : (noise(u * 5 + z * 9, u0 * 3 + z * 4, 67) - 0.5) * 1.1 + 0.5; } } });
  }
}
/** A COLUMN: a pale core and four green shafts, on a stepped foot; at its head a bell of leaves in two rows; from it the ribs go up toward the vault and are cut off with it. `cut`:
 *  one that stands between the eye and the hall is cut low, and shows what it is made of. `out`: which ways its ribs go. */
type Col = { x: number; y: number; z0: number; top: number; r: number; d?: number; tag?: number; cut?: number; out?: [number, number][] };
export function column(q: Col): void {
  const { x: X, y: Y, z0, r } = q, H = q.cut ?? q.top, d = q.d ?? X + Y, o = { stand: true, tag: q.tag ?? 0, d };
  const shafts: F3 = (x, y, z) => mx(mn(Math.hypot(ab(x - X) - r * 0.7, y - Y), Math.hypot(x - X, ab(y - Y) - r * 0.7)) - r * 0.36, z - H, z0 - z);
  A.add({ ...o, f: (x, y, z) => { const a = x - X, b = y - Y, R = Math.hypot(a, b), h = z - z0; return mn(mx(oct(a, b, r * 1.62), h - 0.13), mx(oct(a, b, r * 1.46), h - 0.2), mx(R - r * 1.4 + ab(h - 0.27) * 0.8, h - 0.36), mx(R - r * 1.22 + ab(h - 0.4) * 0.8, h - 0.47)) * 0.9; }, m: ASHLAR, box: [X - r * 1.7, Y - r * 1.7, z0, X + r * 1.7, Y + r * 1.7, z0 + 0.5], paint: () => { S.v = 0.35; } });
  A.add({ ...o, d: d + 0.01, f: (x, y, z) => mn(shafts(x, y, z), mx(oct(x - X, y - Y, r * 0.72), z - H, z0 - z)) * 0.85, m: (x, y, z) => (shafts(x, y, z) < 0.01 ? GREEN : ASHLAR), box: [X - r * 1.1, Y - r * 1.1, z0, X + r * 1.1, Y + r * 1.1, H],
    paint: (x, y, z, _a, _b, nz) => { const c = z / 0.62; S.v = nz > 0.7 ? (S.m === GREEN ? 0.4 : 1.1) : S.m === GREEN ? 0.75 + (noise(x * 4 + z, y * 4 - z * 2.2, 68) - 0.5) * 0.7 : 0.2 - (ab(c - Math.round(c)) < 0.03 ? 0.8 : 0); S.gloss = 0.4; } });
  if (q.cut !== undefined) return;
  // (a ring of gilded bronze half way up)
  const ring = z0 + (q.top - z0) * 0.47;
  A.add({ ...o, d: d + 0.02, f: (x, y, z) => mx(Math.hypot(x - X, y - Y) - r * 1.24 + ab(z - ring) * 0.5, ab(z - ring) - 0.075) * 0.9, m: GOLD, box: [X - r * 1.3, Y - r * 1.3, ring - 0.09, X + r * 1.3, Y + r * 1.3, ring + 0.09], paint: () => { S.v = 0.9; } });
  const c0 = q.top - 0.82;
  A.add({ ...o, d: d + 0.03, f: (x, y, z) => {
    const a = x - X, b = y - Y, R = Math.hypot(a, b), t = (z - c0) / 0.68, th = (Math.atan2(b, a) / 6.2832) * 8;
    let e = mx(R - r * (1.02 + 0.62 * mx(0, t) ** 2), c0 - z, z - c0 - 0.68);
    for (const k of [0, 1]) { const f = th + 0.5 * k, v = ab(f - Math.floor(f) - 0.5) * 2, h = (z - c0 - 0.02 - k * 0.27) / 0.42; if (h > -0.1 && h < 1.05) { const w = mx(0, 1 - h * h * 0.75), curl = h > 0.72 ? 0.07 : 0.03; e = mn(e, mx(R - r * (1.06 + 0.62 * mx(0, t) ** 2) - curl - 0.05 * mx(0, 1 - v / w), v - w, h - 1, -h, R * -1 + r * 0.6)); } }
    return mn(e, mx(Math.hypot(a, b) - r * 1.2, ab(z - c0) - 0.045), mx(oct(a, b, r * 1.86), ab(z - q.top + 0.07) - 0.07), mx(oct(a, b, r * 1.7), ab(z - q.top + 0.17) - 0.04)) * 0.6;
  }, m: (x, y, z) => (ab(z - c0) < 0.05 ? GOLD : ASHLAR), box: [X - r * 2, Y - r * 2, c0 - 0.06, X + r * 2, Y + r * 2, q.top], paint: () => { S.v = S.m === GOLD ? 0.9 : 0.8; } });
  // THE RIBS
  const R0 = 2.5, zc = q.top - 0.04, zt = 8.35;
  for (const [ux, uy] of q.out ?? []) {
    const l = Math.hypot(ux, uy), a = ux / l, b = uy / l, far = R0 - Math.sqrt(mx(0, R0 * R0 - (zt - zc) ** 2)) + 0.25;
    A.add({ ...o, d: d + 0.04 + 0.4 * (a + b), f: (x, y, z) => { const s = (x - X) * a + (y - Y) * b, w = (y - Y) * a - (x - X) * b, e = Math.hypot(s - R0, mx(0, z - zc)) - R0, k = mx(ab(e) - 0.115, ab(w) - 0.075), roll = Math.hypot(e - 0.11, w) - 0.075; return mx(mn(k, roll), zc - z, z - zt, s - R0) * 0.8; }, m: ASHLAR,
      box: [X + mn(0, a * far) - 0.22, Y + mn(0, b * far) - 0.22, zc, X + mx(0, a * far) + 0.22, Y + mx(0, b * far) + 0.22, zt], paint: (_x, _y, z, _a, _b, nz) => { S.v = nz > 0.8 ? 1 : 0.3 - (ab(z / 0.42 - Math.round(z / 0.42)) < 0.04 ? 0.8 : 0); } });
  }
}

// --- his knights' arms ---
export type Device = 'tower' | 'fish' | 'heron' | 'stag' | 'oak' | 'ship' | 'sheaf' | 'key';
const cap = (u: number, z: number, a: number, b: number, c: number, d: number, r0: number, r1 = r0): number => { const x = c - a, y = d - b, t = mn(1, mx(0, ((u - a) * x + (z - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * t, z - b - y * t) - r0 - (r1 - r0) * t; };
/** Each flat, about 1 wide and 1 high, its middle at 0: how far outside it. */
export const DEVICES: Record<Device, (u: number, z: number) => number> = {
  tower: (u, z) => { const a = ab(u); return mn(mx(a - 0.2 - mx(0, -0.3 - z) * 0.5, ab(z + 0.05) - 0.4), mx(a - 0.28, ab(z - 0.36) - 0.07), mx(ab(ab(u) - 0.19) - 0.07, ab(z - 0.46) - 0.06), mx(a - 0.06, ab(z - 0.46) - 0.06)); },
  fish: (u, z) => { let d = 9; for (const k of [0.32, 0, -0.32]) { const s = k ? 1 : -1, x = u * s; d = mn(d, mx(Math.hypot(x * 0.42, z - k) - 0.105, x - 0.3), mx(ab(z - k) - (-0.12 - x) * 0.55, -0.42 - x, x + 0.15)); } return d; },
  heron: (u, z) => mn(cap(u, z, -0.05, -0.02, 0.18, 0.06, 0.15, 0.1), cap(u, z, 0.18, 0.08, 0.1, 0.3, 0.06, 0.05), cap(u, z, 0.1, 0.3, 0.22, 0.44, 0.05, 0.055), cap(u, z, 0.22, 0.44, 0.44, 0.38, 0.045, 0.01), cap(u, z, -0.05, -0.02, -0.34, -0.12, 0.1, 0.02), cap(u, z, 0.02, -0.12, 0.02, -0.5, 0.028), cap(u, z, 0.02, -0.5, 0.13, -0.5, 0.028)),
  stag: (u, z) => { const a = ab(u); return mn(cap(a, z, 0, -0.02, 0, -0.36, 0.13, 0.07), cap(a, z, 0.1, 0.02, 0.24, 0.04, 0.05, 0.02), cap(a, z, 0.06, 0.06, 0.22, 0.26, 0.04), cap(a, z, 0.22, 0.26, 0.2, 0.5, 0.036, 0.015), cap(a, z, 0.22, 0.26, 0.4, 0.36, 0.036, 0.015), cap(a, z, 0.13, 0.15, 0.06, 0.36, 0.034, 0.015), cap(a, z, 0.3, 0.3, 0.36, 0.5, 0.03, 0.012)); },
  oak: (u, z) => { let d = cap(u, z, 0, -0.5, 0, 0.1, 0.055, 0.04); for (const [x, y, r] of [[0, 0.3, 0.2], [0.24, 0.14, 0.17], [-0.24, 0.14, 0.17], [0.14, -0.06, 0.13], [-0.14, -0.06, 0.13]]) d = mn(d, Math.hypot(u - x, z - y) - r + 0.025 * Math.sin(Math.atan2(z - y, u - x) * 6)); return mn(d, cap(ab(u), z, 0, -0.44, 0.16, -0.5, 0.04, 0.02)); },
  ship: (u, z) => mn(mx(z + 0.12, -0.42 + 0.5 * u * u - z, ab(u) - 0.46 + (z + 0.42) * -0.35), mx(ab(u + 0.02) - 0.03, ab(z - 0.18) - 0.32), mx(ab(u - 0.02) - 0.27 + 0.25 * ab(z - 0.2), ab(z - 0.2) - 0.2)),
  sheaf: (u, z) => { const a = ab(u); return mn(mx(a - 0.07 - ab(z + 0.08) * 0.5, z - 0.22, -0.46 - z), mx(a - 0.13, ab(z + 0.08) - 0.05), cap(a, z, 0, 0.2, 0, 0.46, 0.06, 0.04), cap(a, z, 0.12, 0.18, 0.18, 0.42, 0.055, 0.035), cap(a, z, 0.24, 0.16, 0.35, 0.33, 0.05, 0.03)); },
  key: (u, z) => mn(mx(ab(Math.hypot(u, (z - 0.32) * 1.1) - 0.14) - 0.045), mx(ab(u) - 0.045, ab(z + 0.12) - 0.32), mx(ab(u - 0.12) - 0.1, mn(ab(z + 0.4), ab(z + 0.24)) - 0.04)),
};
/** A HANGING with a knight's arms: cloth that hangs in folds from a rod; the field in two colours, a border, the device; old: its hem frayed, a moth hole. */
export function hanging(face: 'x' | 'y', p: number, c: number, top: number, low: number, half: number, dev: Device, field: [number, number], charge: number, split: 0 | 1 | 2, tag: number, d: number): void {
  const T = A.onFace(face, p), s = Math.round(c * 13 + p), mid = (top + low) / 2 + 0.05, size = half * 1.42, f = DEVICES[dev], flip = face === 'x' ? -1 : 1;
  const hem = (u: number): number => low + 0.1 * noise(u * 9, s, 3) + (h2(Math.floor(u * 11), s, 5) < 0.12 ? 0.16 : 0);
  A.add({ stand: true, tag, d, f: T((u, w, z) => { const q = u - c, k = mn(1, (top - z) * 0.7); return mx(ab(q) - half + 0.012 * Math.sin(z * 9), ab(w - 0.12 - 0.045 * Math.sin(q * 15 + s) * k) - 0.025, z - top, hem(u) - z) * 0.72; }), m: field[0], box: A.faceBox(face, p, c - half - 0.02, 0, low, c + half + 0.02, 0.24, top),
    paint: (x, y, z) => {
      const q = (face === 'y' ? x : y) - c, e = mn(half - ab(q), z - hem(q + c), top - z), g = f((q * flip) / size, (z - mid) / size) * size, fold = Math.cos(q * 15 + s) * 0.7 * mn(1, (top - z) * 0.7), k = split === 0 ? z > mid : split === 1 ? q > 0 : (q * flip + (z - mid) * 0.8) > 0;
      S.m = e < 0.06 ? field[1] : e < 0.1 ? charge : g < 0 ? charge : field[k ? 0 : 1]; S.v = fold + (e >= 0.1 && g < 0 ? 0.9 : 0.35) + (g > 0 && g < 0.028 && e > 0.1 ? -1 : 0); S.gloss = 0;
    } });
  A.add({ stand: true, tag, d: d + 0.01, f: T((u, w, z) => mn(mx(ab(u - c) - half - 0.09, Math.hypot(w - 0.12, z - top) - 0.04), mx(ab(ab(u - c) - half - 0.12) - 0.05, Math.hypot(w - 0.12, z - top) - 0.065))), m: GOLD, box: A.faceBox(face, p, c - half - 0.18, 0, top - 0.08, c + half + 0.18, 0.2, top + 0.08) });
}

// --- the light that burns ---
/** A small flame that is only seen (its light is a lamp of its own). */
export function flame(x: number, y: number, z: number, d: number, tag = 0, k = 1): void {
  A.add({ f: (a, b, c) => mx(Math.hypot(a - x, b - y) - 0.036 * k * mn(1, mx(0.12, (z + 0.16 * k - c) / (0.1 * k))), z - c, c - z - 0.16 * k) * 0.8, m: HONEY, stand: true, clear: true, tag, d, box: [x - 0.05 * k, y - 0.05 * k, z, x + 0.05 * k, y + 0.05 * k, z + 0.17 * k], paint: (_a, _b, c) => { S.glow = c < z + 0.05 * k ? 6 : 8; } });
}
/** A ring of candles, some burnt lower than others: round a column, or hung (`crown`: points between them). */
function ring(x: number, y: number, z: number, r: number, n: number, d: number, tag: number, crown: boolean, m = IRON): void {
  A.add({ f: (a, b, c) => { const R = Math.hypot(a - x, b - y); let e = mx(ab(R - r) - 0.035, ab(c - z) - 0.055); if (crown) { const q = ((Math.atan2(b - y, a - x) / 6.2832) * n + n + 0.5) % 1; e = mn(e, mx(ab(R - r - 0.01) - 0.022, ab(q - 0.5) * ((r * 6.2832) / n) - 0.12 + mx(0, c - z) * 0.55, z - c, c - z - 0.22)); } return e * 0.9; }, m, stand: true, clear: true, lampSafe: true, tag, d, box: [x - r - 0.05, y - r - 0.05, z - 0.06, x + r + 0.05, y + r + 0.05, z + 0.24], paint: () => { S.v = 0.8; } });
  for (let i = 0; i < n; i++) {
    const t = ((i + (crown ? 0.5 : 0.1)) / n) * 6.2832, a = x + Math.cos(t) * r, b = y + Math.sin(t) * r, h = 0.1 + 0.17 * h2(i, Math.round(x * 7 + y), 71), dd = d + 0.02 + 0.3 * (Math.cos(t) + Math.sin(t)) * r;
    A.add({ f: (p, q, c) => mx(oct(p - a, q - b, 0.034), z + 0.03 - c, c - z - 0.05 - h), m: LINEN, stand: true, clear: true, lampSafe: true, tag, d: dd, box: [a - 0.04, b - 0.04, z, a + 0.04, b + 0.04, z + 0.06 + h], paint: () => { S.v = 1.6; } });
    if (h2(i, Math.round(x * 3 + y), 72) < 0.86) flame(a, b, z + 0.05 + h, dd + 0.01, tag, 1.15);
  }
}

/** A stand of candles on three feet, burnt low, and its light. */
export function candles(x: number, y: number, Z: number): void {
  A.add({ f: (a, b, z) => { const u = a - x, w = b - y, h = z - Z; let e = mx(oct(u, w, 0.03), h - 0.9, -h); for (let k = 0; k < 3; k++) e = mn(e, capsule(u, w, h, [0, 0, 0.2], [Math.cos(k * 2.1) * 0.17, Math.sin(k * 2.1) * 0.17, 0.02], 0.025, 0.03)); return mn(e, mx(ab(h - 0.9) - 0.022, ab(u) - 0.2, ab(w) - 0.03), mx(ab(h - 0.9) - 0.022, ab(w) - 0.2, ab(u) - 0.03)); }, m: IRON, stand: true, clear: true, lampSafe: true, d: x + y, box: [x - 0.22, y - 0.22, Z, x + 0.22, y + 0.22, Z + 0.94], paint: () => { S.v = 0.9; } });
  for (const [a, b, h] of [[0.18, 0, 0.16], [-0.18, 0, 0.1], [0, 0.18, 0.13], [0, -0.18, 0.2], [0, 0, 0.24]]) { A.add({ f: (p, q, z) => mx(oct(p - x - a, q - y - b, 0.034), ab(z - Z - 0.9 - h / 2) - h / 2), m: LINEN, stand: true, clear: true, lampSafe: true, d: x + y + 0.02 + (a + b) * 0.3, box: [x + a - 0.04, y + b - 0.04, Z + 0.9, x + a + 0.04, y + b + 0.04, Z + 0.9 + h], paint: () => { S.v = 1.6; } }); flame(x + a, y + b, Z + 0.9 + h, x + y + 0.03 + (a + b) * 0.3, 0, 1.15); }
  A.lamp(x, y + 0.1, Z + 1.25, 3, 0.8, { dark: true });
}

// --- the last feast ---
export type Local = (f: F3, m: A.Obj['m'], b: number[], paint?: A.Paint) => void;
/** Something stood at (X, Y, Z), turned by `t`: local places (u along, w across, z up from it). */
export function local(X: number, Y: number, Z: number, t: number, d: number): Local {
  const c = Math.cos(t), s = Math.sin(t);
  return (f, m, b, paint) => {
    const r = Math.hypot(mx(ab(b[0]), ab(b[3])), mx(ab(b[1]), ab(b[4])));
    A.add({ f: (x, y, z) => f((x - X) * c + (y - Y) * s, (y - Y) * c - (x - X) * s, z - Z), m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) * c + (y - Y) * s, (y - Y) * c - (x - X) * s, z - Z), stand: true, d, box: [X - r, Y - r, Z + b[2], X + r, Y + r, Z + b[5]], paint });
  };
}
/** The same thing so many times as large. */
export const scaled = (f: Local, k: number): Local => (g, m, b, paint) => f((u, w, z) => g(u / k, w / k, z / k) * k, typeof m === 'number' ? m : (u, w, z) => (m as F3)(u / k, w / k, z / k), b.map((v) => v * k), paint);
/** A knight's chair: its high back carved, a pad in his colours. He looks along +u. */
export function chair(X: number, Y: number, Z: number, t: number, pad: number, fallen = false, high = 1.02, wood = OAK): void {
  const put = local(X, Y, Z, t, X + Y - 0.1), turn = (f: F3): F3 => (fallen ? (u, w, z) => f(z - 0.24, w, -u + 0.2) : f);
  const b = fallen ? [-0.9, -0.3, 0, 0.45, 0.3, 0.62] : [-0.32, -0.3, 0, 0.3, 0.3, high + 0.12];
  const back: F3 = (u, w, z) => mx(ab(u + 0.24) - 0.032, mx(ab(w) - 0.25, z - high + (w * w) * 1.6), 0.3 - z);
  put(turn((u, w, z) => mn(mx(ab(ab(u) - 0.22) - 0.035, ab(ab(w) - 0.21) - 0.035, z - 0.42, -z), mx(ab(u) - 0.26, ab(w) - 0.25, ab(z - 0.42) - 0.035), mx(back(u, w, z), -mx(ab(ab(w) - 0.12) - 0.045, ab(z - 0.6) - 0.09)), mx(ab(ab(w) - 0.25) - 0.035, ab(u + 0.24) - 0.045, z - high - 0.07, 0.3 - z))), wood, b);
  put(turn((u, w, z) => mn(mx(ab(u) - 0.21, ab(w) - 0.2, ab(z - 0.475) - 0.035), mx(ab(u + 0.195) - 0.02, ab(w) - 0.17, ab(z - 0.82) - 0.11))), pad, b, () => { S.v = 0.5; });
}
const TABLE = { x: 63.98, w: 0.4, y0: 22.85, y1: 39.4, z: STEP + 0.6 };
function feast(): void {
  const { x: X, w: W, y0, y1, z: Z } = TABLE;
  // THE LONG TABLE under white linen, its hem in folds, wine spilt on it; oak trestles under it
  for (let a = y0; a < y1 - 0.01; a += 1.15) {
    const b = mn(y1, a + 1.15), d = X + a + 0.6;
    A.add({ f: (x, y, z) => { const out = 0.02 + 0.03 * Math.sin(y * 8.3 + Math.sin(y * 2.1) * 2) * mn(1, mx(0, (Z - z) * 3)), low = Z - 0.31 - 0.05 * Math.sin(y * 1.9) - 0.03 * Math.sin(y * 8.3); return mx(mn(mx(ab(x - X) - W - 0.02, ab(z - Z + 0.03) - 0.035), mx(ab(ab(x - X) - W - out) - 0.022, z - Z, low - z)), y0 - 0.03 - y, y - y1 - 0.03, a - y, y - b) * 0.85; }, m: LINEN, stand: true, d, box: [X - W - 0.1, a, Z - 0.42, X + W + 0.1, b, Z + 0.02],
      paint: (x, y, z, _a, _b, nz) => { S.v = nz > 0.7 ? 1.25 + (ab(((y / 1.15 + 40.5) % 1) - 0.5) < 0.012 ? -0.5 : 0) + (noise(x * 4, y * 4, 73) > 0.76 ? -0.8 : 0) : 0.9 + 0.9 * Math.cos(y * 8.3 + Math.sin(y * 2.1) * 2) * mn(1, (Z - z) * 4); } });
    A.add({ f: (x, y, z) => mn(mx(ab(ab(x - X) - 0.2 - mx(0, Z - z) * 0.14) - 0.04, ab(y - a - 0.5) - 0.05, z - Z + 0.04, STEP - z), mx(ab(x - X) - 0.24, ab(y - a - 0.5) - 0.035, ab(z - STEP - 0.2) - 0.04)), m: OAK, stand: true, d: d - 0.02, box: [X - 0.36, a + 0.4, STEP, X + 0.36, a + 0.6, Z] });
  }
  // what is on it: silver, cups, bread, candles burnt low; the further from the king's end, the more has been overthrown
  const on = (y: number, x: number, t: number): Local => local(X + x, y, Z, t, X + y + 0.3 + x * 0.2);
  const cup = (y: number, x: number, m: number, t: number, down: boolean, k = 1.3): void => { const put = on(y, x, t), c: F3 = (u, w, z) => { const r = Math.hypot(u, w); return mn(mx(r - 0.062 * k, z - 0.025), mx(r - 0.018, z - 0.13 * k), mx(ab(r - 0.02 - 0.062 * k * Math.sqrt(mx(0.01, mn(1, (z / k - 0.11) / 0.1)))) - 0.014, 0.1 * k - z, z - 0.25 * k)) * 0.8; };
    put(down ? (u, w, z) => c(z - 0.07 * k, w, u + 0.12) : c, m, down ? [-0.14, -0.1, 0, 0.16, 0.1, 0.17 * k] : [-0.1, -0.1, 0, 0.1, 0.1, 0.26 * k], () => { S.v = 1; }); };
  const plate = (y: number, x: number, m = PLATE): void => on(y, x, 0)((u, w, z) => mx(Math.hypot(u, w) - 0.15 - z * 0.6, z - 0.03, -z, -mx(Math.hypot(u, w) - 0.115, 0.012 - z)), m, [-0.18, -0.18, 0, 0.18, 0.18, 0.03], () => { S.v = 0.9; });
  const candle = (y: number, x: number, h: number): void => { const put = on(y, x, 0); put((u, w, z) => { const r = Math.hypot(u, w); return mn(mx(r - 0.075 + z * 0.8, z - 0.08), mx(r - 0.018, z - 0.22), mx(r - 0.05, ab(z - 0.22) - 0.016)); }, GOLD, [-0.08, -0.08, 0, 0.08, 0.08, 0.25], () => { S.v = 1; }); put((u, w, z) => mx(Math.hypot(u, w) - 0.03, ab(z - 0.23 - h / 2) - h / 2), LINEN, [-0.04, -0.04, 0.2, 0.04, 0.04, 0.26 + h], () => { S.v = 1.8; }); flame(X + x, y, Z + 0.24 + h, X + y + 0.4, 0, 1.15); };
  let n = 0;
  for (let y = y0 + 1.6; y < y1 - 0.4; y += 1.15, n++) {
    const s = (k: number): number => h2(n, k, 74);
    plate(y, -0.2, s(1) < 0.7 ? PLATE : GOLD);
    if (s(2) < 0.8) plate(y + 0.42, 0.21);
    cup(y + 0.27, -0.2, s(3) < 0.5 ? GOLD : PLATE, s(4) * 6, s(5) < 0.45);
    cup(y - 0.24, 0.2, s(6) < 0.5 ? PLATE : GOLD, s(7) * 6, s(8) < 0.55);
    if (n % 3 === 0) on(y + 0.55, 0, 0.3)((u, w, z) => mx(Math.hypot(u * 0.62, w, z * 1.1) - 0.11, -z), RUSSET, [-0.2, -0.13, 0, 0.2, 0.13, 0.12], (x, yy) => { S.v = 1.2 - (ab(((((x + yy) / 0.09) % 1) + 1) % 1 - 0.5) < 0.12 ? 1 : 0); });
    if (n % 3 === 1) candle(y + 0.52, 0, 0.07 + 0.08 * s(9));
    if (n % 3 === 2) { const put = on(y + 0.56, 0, 0); put((u, w, z) => mx(Math.hypot(u, w) - 0.1 - z * 0.7, z - 0.09, -z), PLATE, [-0.18, -0.18, 0, 0.18, 0.18, 0.1], () => { S.v = 0.8; }); put((u, w, z) => { let e = 9; for (let i = 0; i < 6; i++) e = mn(e, Math.hypot(u - 0.075 * Math.cos(i * 1.05), w - 0.075 * Math.sin(i * 1.05), z - 0.12) - 0.048); return mn(e, Math.hypot(u, w, z - 0.18) - 0.05); }, (u, w) => (u + w > 0.02 ? VERT : AMBER), [-0.15, -0.15, 0.06, 0.15, 0.15, 0.25], () => { S.v = 1.6; }); }
  }
  for (const y of [28.6, 34.5]) A.lamp(X, y, Z + 0.5, 2.6, 0.62, { dark: true });
  // HIS KNIGHTS' CHAIRS, pushed back as they rose; two have gone over
  n = 0;
  for (let y = y0 + 1.6; y < y1 - 0.3; y += 1.15, n++) { const s = (k: number): number => h2(n, k, 75); if (s(1) < 0.08) continue; const over = n === 4 || n === 10; chair(over ? 63.36 : 63.28 - 0.06 * s(2), y + 0.12 * (s(3) - 0.5), STEP, (s(4) - 0.5) * 0.9, [ROYAL, MOSS, RUSSET, LINEN][n % 4], over); }
  // (toward the sea a long bench, one stretch of it kicked away)
  for (const [a, b] of [[24.4, 29], [30.8, 33], [34.8, 39.2]]) A.add({ f: (x, y, z) => mn(mx(ab(x - 64.6) - 0.09, ab(y - (a + b) / 2) - (b - a) / 2, ab(z - STEP - 0.27) - 0.03), mx(ab(x - 64.6) - 0.06, ab(ab(y - (a + b) / 2) - (b - a) / 2 + 0.25) - 0.04, z - STEP - 0.27, STEP - z)), m: OAK, stand: true, d: 64.7 + (a + b) / 2, box: [64.48, a, STEP, 64.72, b, STEP + 0.31] });
  // ONE PLACE LAID FOR HER at the head of it, and nothing of it touched: a white chair, a clean plate, the cup upright, a candle never lit, a flower
  chair(X, y0 - 0.42, STEP, 1.5708, LINEN, false, 1.3, LINEN);
  A.add({ f: (x, y, z) => mx(ab(ab(x - X) - 0.27) - 0.035, ab(y - y0 + 0.66) - 0.05, z - STEP - 1.42, STEP + 0.4 - z), m: GOLD, stand: true, d: X + y0 - 0.4, box: [X - 0.32, y0 - 0.72, STEP + 0.4, X + 0.32, y0 - 0.6, STEP + 1.42], paint: () => { S.v = 1; } });
  plate(y0 + 0.24, 0, GOLD); cup(y0 + 0.34, 0.24, GOLD, 0, false, 1.6);
  const w = on(y0 + 0.56, -0.12, 0);
  w((a, b, z) => mn(mx(Math.hypot(a, b) - 0.07 + z * 0.8, z - 0.07), mx(Math.hypot(a, b) - 0.05, ab(z - 0.15) - 0.016), mx(Math.hypot(a, b) - 0.018, z - 0.15)), GOLD, [-0.08, -0.08, 0, 0.08, 0.08, 0.17], () => { S.v = 1; });
  w((a, b, z) => mx(Math.hypot(a, b) - 0.032, ab(z - 0.36) - 0.2), LINEN, [-0.04, -0.04, 0.15, 0.04, 0.04, 0.57], () => { S.v = 2; });
  const fl = on(y0 + 0.62, 0.16, 0);
  fl((a, b, z) => mn(mx(Math.hypot(a, b) - 0.045 - 0.02 * Math.sin(z * 22), z - 0.13), capsule(a, b, z, [0, 0, 0.12], [-0.03, 0.02, 0.32], 0.014, 0.012), capsule(a, b, z, [-0.01, 0, 0.2], [0.07, 0, 0.25], 0.025, 0.006)), (_a, _b, z) => (z < 0.13 ? PLATE : VERT), [-0.1, -0.08, 0, 0.1, 0.08, 0.34], () => { S.v = 0.8; });
  fl((a, b, z) => { const R = Math.hypot(a + 0.03, b - 0.02), t = Math.atan2(b - 0.02, a + 0.03); return mx(R - 0.055 - 0.028 * Math.cos(t * 5), ab(z - 0.33 - R * 0.35) - 0.022); }, LINEN, [-0.14, -0.1, 0.3, 0.09, 0.14, 0.4], () => { S.v = 2.4; });
}
/** A LOW RAIL toward the sea: small columns under a coping; behind it nothing but the water. */
function rail(): void {
  for (let y = 21; y < 44; y++) A.add({ f: (x, yy, z) => { const v = ab((((yy - y) / 0.2 + 40) % 1) - 0.5) * 0.2, h = z - STEP, r = 0.045 + 0.022 * Math.cos((h - 0.24) * 16); return mn(mx(ab(x - 64.88) - 0.085, ab(h - 0.47) - 0.04), mx(ab(x - 64.88) - 0.08, h - 0.07, -h), mx(Math.hypot(x - 64.88, v) - r, h - 0.45, -h)) * 0.85 + mx(0, ab(yy - y - 0.5) - 0.5); }, m: LINEN, stand: true, d: 65 + y + 0.6, box: [64.78, y, STEP, 65, y + 1, STEP + 0.53], paint: () => { S.v = 0.1; } });
}

// --- the musicians' gallery ---
function gallery(): void {
  const Z = LOFT, x0 = 51, x1 = 63, y0 = 41.12;
  // its rail toward the hall: turned posts, a hand rail, a carved beam at their foot
  for (let x = x0; x < x1; x++) A.add({ f: (a, b, z) => { const v = ab((((a - x) / 0.25 + 40) % 1) - 0.5) * 0.25, h = z - Z; return mn(mx(ab(b - y0) - 0.06, ab(h - 0.44) - 0.032), mx(ab(b - y0) - 0.055, h - 0.05, -h), mx(Math.hypot(b - y0, v) - 0.026 - 0.014 * Math.cos((h - 0.22) * 18), h - 0.42, -h)) * 0.85 + mx(0, ab(a - x - 0.5) - 0.5); }, m: OAK, stand: true, d: x + y0 + 0.4, box: [x, y0 - 0.07, Z, x + 1, y0 + 0.07, Z + 0.48], paint: () => { S.v = 0.6; } });
  for (const x of [x0 + 0.06, 55, 59, x1 - 0.06]) A.add({ f: (a, b, z) => mn(mx(ab(a - x) - 0.075, ab(b - y0) - 0.075, z - Z - 0.56, Z - z), mx(Math.hypot(a - x, b - y0, z - Z - 0.63) - 0.085)), m: OAK, stand: true, d: x + y0 + 0.1, box: [x - 0.1, y0 - 0.1, Z, x + 0.1, y0 + 0.1, Z + 0.73], paint: () => { S.v = 0.9; } });
  // A HARP, left standing; a lute on a stool, a lute on the boards; a drum; a horn; the players' stools, one over
  const big = scaled;
  const harp = big(local(54.2, 42.4, Z, 0.35, 54.2 + 42.4), 1.28);
  const neck = (u: number): number => 1.12 - 0.17 * Math.sin((u + 0.34) * 5.2) + u * 0.06;
  harp((u, w, z) => { const t = mn(1, mx(0, z / 1.02)), box = mx(ab(u + 0.32 - t * 0.02 - 0.32 * (1 - t) * 0) - 0.045, ab(w) - 0.045, z - 1.2, -z); void box;
    return mn(capsule(u, w, z, [0.36, 0, 0.06], [0.33, 0, 1.12], 0.036, 0.034), capsule(u, w, z, [0.3, 0, 0.1], [-0.36, 0, 0.98], 0.085, 0.045), mx(ab(z - neck(u)) - 0.045, ab(w) - 0.035, ab(u) - 0.37), mx(ab(u - 0.3) - 0.16, ab(w) - 0.09, z - 0.09, -z), Math.hypot(u - 0.36, w, z - 1.2) - 0.055) * 0.85; }, GOLD, [-0.45, -0.12, 0, 0.5, 0.12, 1.32], () => { S.v = 1; });
  harp((u, w, z) => { const s = (u + 0.3) / 0.085, f = ab(s - Math.round(s)) * 0.085, foot = 0.5 - u * 1.33; return mx(f - 0.007, ab(w) - 0.007, foot - z, z - neck(u), ab(u) - 0.3) * 0.7; }, LINEN, [-0.32, -0.02, 0.1, 0.32, 0.02, 1.2], () => { S.v = 1.8; });
  const lute = (x: number, y: number, z0: number, t: number, lean: number): void => { const put = big(local(x, y, z0, t, x + y + 0.05), 1.45), c = Math.cos(lean), s = Math.sin(lean), f = (g: F3): F3 => (u, w, z) => g(u * c + z * s, w, z * c - u * s);
    put(f((u, w, z) => mn(mx(Math.hypot(u * 0.8 + 0.04, w, (z - 0.02) * 1.3) - 0.19 + mx(0, u) * 0.35, -0.02 - z * 0.2), mx(ab(u - 0.4) - 0.24, ab(w) - 0.028, ab(z - 0.06) - 0.022), capsule(u, w, z, [0.63, 0, 0.06], [0.7, 0, -0.06], 0.035, 0.025)) * 0.85), (u, w, z) => { const a = u * c + z * s, h = z * c - u * s; return h > 0.09 && a < 0.2 ? (Math.hypot(a, w) < 0.055 ? IRON : LINEN) : a > 0.2 ? OAK : RUSSET; }, [-0.8, -0.3, -0.3, 0.8, 0.3, 0.8], () => { S.v = 1; }); };
  const stool = (x: number, y: number, t: number, over: boolean): void => local(x, y, Z, t, x + y)((u, w, z) => { const [a, b, h] = over ? [z - 0.17, w, u + 0.17] : [u, w, z]; return mn(mx(oct(a, b, 0.17), ab(h - 0.33) - 0.03), mx(ab(ab(a) - 0.1) - 0.026, ab(ab(b) - 0.1) - 0.026, h - 0.33, -h)); }, OAK, over ? [-0.2, -0.2, 0, 0.22, 0.2, 0.36] : [-0.2, -0.2, 0, 0.2, 0.2, 0.37], () => { S.v = 0.3; });
  stool(55.2, 42.6, 0.4, false); stool(57.0, 42.3, 0, false); lute(57.0, 42.3, Z + 0.4, 2.5, 0); stool(58.6, 43.0, 0.7, true); lute(59.7, 42.35, Z + 0.06, 0.6, 0.12); stool(60.9, 42.4, 0.2, false);
  const drum = big(local(61.6, 42.6, Z, 0, 61.6 + 42.6), 1.3);
  drum((u, w, z) => mx(Math.hypot(u, w) - 0.27, z - 0.42, -z), (u, w, z) => (z > 0.405 ? LINEN : z > 0.35 || z < 0.07 ? OAK : ab(((Math.atan2(w, u) / 6.2832) * 9 + 20 + (z > 0.21 ? (0.35 - z) : z - 0.07) * 3.5) % 1 - 0.5) < 0.07 ? LINEN : MOSS), [-0.28, -0.28, 0, 0.28, 0.28, 0.43], () => { S.v = 0.9; });
  // (two stands of candles between them, burnt low)
  candles(53, 41.75, Z); candles(58.1, 41.75, Z);
  big(local(56.1, 43.1, Z, 0.25, 56.1 + 43.1), 1.2)((u, w, z) => mx(ab(Math.hypot(w, z - 0.12) - 0.025 - mx(0, u) ** 2 * 0.22) - 0.016, ab(u) - 0.62) * 0.8, GOLD, [-0.64, -0.13, 0, 0.64, 0.13, 0.26], () => { S.v = 1; });
}

// --- the king's end ---
function kingsEnd(): void {
  // THE CANOPY over him, no broader than his throne: behind it, and to both sides of it, stands his window
  const X = 53.5, Y = 20, c0 = 3.42, W = 0.94, D = 1.18;
  A.add({ f: (x, y, z) => { const a = ab(x - X), b = y - Y - 0.12; return mn(mx(a - W, ab(b - D / 2) - D / 2, ab(z - c0 - 0.17) - 0.05), mx(a - W - 0.07, ab(b - D / 2) - D / 2 - 0.05, ab(z - c0 - 0.05) - 0.05), mx(oct(a - W, b - D, 0.05), ab(z - c0 - 0.24) - 0.2), Math.hypot(a - W, b - D, z - c0 - 0.5) - 0.08, mx(oct(a, b - D, 0.045), ab(z - c0 - 0.3) - 0.14), mx(swan((x - X) / 0.62, (z - c0 - 0.36) / 0.62) * 0.62, ab(b - D) - 0.045), mx(ab(a - W + 0.02) - 0.035, ab(b - 0.02) - 0.035, z - c0, 0.42 - z)) * 0.9; }, m: GOLD, stand: true, clear: true, tag: 3, d: X + Y + 0.9, box: [X - W - 0.15, Y, 0.42, X + W + 0.15, Y + D + 0.25, c0 + 0.98], paint: (_x, _y, _z, _a, _b, nz) => { S.v = nz > 0.7 ? -0.2 : 1; } });
  const val = (u: number, z: number): number => mx(z - c0 - 0.02, c0 - 0.2 - 0.09 * ab(Math.cos(u * 8.35)) - z);
  A.add({ f: (x, y, z) => mn(mx(val(x - X, z), ab(y - Y - 0.12 - D) - 0.02, ab(x - X) - W), mx(val(y - Y - 0.12, z), ab(ab(x - X) - W) - 0.02, ab(y - Y - 0.12 - D / 2) - D / 2)) * 0.8, m: ROYAL, stand: true, clear: true, tag: 3, d: X + Y + 0.95, box: [X - W - 0.03, Y + 0.1, c0 - 0.3, X + W + 0.03, Y + D + 0.15, c0 + 0.02],
    paint: (x, y, z, nx) => { const u = ab(nx) > 0.6 ? y - Y - 0.12 : x - X, low = c0 - 0.2 - 0.09 * ab(Math.cos(u * 8.35)); S.m = z - low < 0.045 ? GOLD : ROYAL; S.v = 0.9; } });
}

/** THE HALL, all of it. Called before the place is sealed. */
export function layHall(): void {
  const T3 = 3, T4 = 4;
  const sea: Win[] = [
    { face: 'y', p: 20, c: 45.35, r: 0.92, z0: 1.55, z1: 6.3, lights: 2, pic: 'ship', s: 1 },
    { face: 'y', p: 20, c: 53.5, r: 1.72, z0: 1.3, z1: 7.35, lights: 3, pic: 'goblet', s: 2 },
    { face: 'y', p: 20, c: 58.3, r: 1.1, z0: 1.45, z1: 6.3, lights: 2, pic: 'swan', s: 3 },
    { face: 'y', p: 20, c: 61.6, r: 1.0, z0: 1.55, z1: 6.3, lights: 2, pic: 'tower', s: 4 },
  ];
  const side: Win[] = ([['tree', 24.35], ['fish', 32.15], ['tower', 39.3]] as [Win['pic'], number][]).map(([pic, c], i) => ({ face: 'x', p: BACK, c, r: 0.86, z0: 2.2, z1: 6.3, lights: 2, pic, s: 5 + i }));
  farWall('y', 20, BACK, 65, T3, sea, [{ c: 48.5, r: 1.5, top: 3.1 }]);
  farWall('x', BACK, 20, 41, T4, side, []);
  for (const w of sea) windowIn(w, { stand: true, tag: T3, d: w.c + 20 + 0.12 });
  for (const w of side) windowIn(w, { stand: true, tag: T4, d: w.c + BACK + 0.12 });
  // (the door's own moulding)
  A.add({ f: (x, y, z) => { const e = lancet(x - 48.5, z, 1.5, -1, 3.1); return mn(mx(ab(e - 0.07) - 0.07, y - 20.1, 19.6 - y), mx(ab(e - 0.2) - 0.05, y - 20.16, 19.6 - y)); }, m: LINEN, stand: true, tag: T3, d: 68.45, box: [46.7, 19.6, 0, 50.3, 20.17, 3.5], paint: () => { S.v = 0; } });
  // the columns: along the aisle; against the king's wall; cut low along the sea
  for (const y of ROW) { column({ x: AISLE, y, z0: STEP, top: 5.5, r: 0.31, out: [[1, 0], [-1, 0], [1, 1], [1, -1]] }); ring(AISLE, y, STEP + 1.95, 0.5, 6, AISLE + y + 0.05, 0, false); A.lamp(AISLE + 0.42, y + 0.42, STEP + 2.3, 3.1, 0.8, { dark: true }); }
  for (const x of [46.72, 50.42, 56.6, 59.98]) column({ x, y: 20.28, z0: 0, top: 5.5, r: 0.27, tag: T3, d: x + 20.28, out: [[0, 1], [1, 1], [-1, 1]] });
  for (const y of [26, 29.9, 33.8, 37.7, 41.4]) column({ x: 64.55, y, z0: STEP, top: 1, r: 0.27, cut: STEP + 0.42, d: 64.75 + y });
  // the knights' arms, each another
  const H = (c: number, dev: Device, field: [number, number], charge: number, split: 0 | 1 | 2): void => hanging('x', BACK, c, 4.75, 2.15, 0.56, dev, field, charge, split, T4, BACK + c + 0.15);
  H(27.65, 'fish', [ROYAL, MOSS], LINEN, 1); H(29.15, 'tower', [RUSSET, RUSSET], GOLD, 0); H(35.05, 'heron', [MOSS, MOSS], LINEN, 0); H(36.6, 'stag', [LINEN, RUSSET], OAK, 2);
  hanging('y', 20, 48.5, 5.9, 3.75, 0.95, 'ship', [MOSS, ROYAL], GOLD, 0, T3, 48.5 + 20 + 0.2);
  // THE CROWN OF CANDLES on its chain, before the king's wall: under it nobody is hidden
  const cr = { x: 60.1, y: 23.6, z: 4.7, r: 0.6 }, dc = cr.x + cr.y;
  ring(cr.x, cr.y, cr.z, cr.r, 10, dc, T3, true, GOLD);
  for (let i = 0; i < 3; i++) { const t = i * 2.0944 + 0.4; A.add({ f: (x, y, z) => chain(x, y, z, [cr.x + Math.cos(t) * cr.r, cr.y + Math.sin(t) * cr.r, cr.z], [cr.x, cr.y, cr.z + 0.95], 0.034), m: IRON, stand: true, clear: true, tag: T3, d: dc + 0.05, box: [cr.x - cr.r - 0.05, cr.y - cr.r - 0.05, cr.z, cr.x + cr.r + 0.05, cr.y + cr.r + 0.05, cr.z + 1], paint: () => { S.v = 1; } }); }
  A.add({ f: (x, y, z) => mn(chain(x, y, z, [cr.x, cr.y, cr.z + 0.95], [cr.x, cr.y, 8.6], 0.045), Math.hypot(x - cr.x, y - cr.y, z - cr.z - 0.95) - 0.07), m: IRON, stand: true, clear: true, tag: T3, d: dc + 0.06, box: [cr.x - 0.1, cr.y - 0.1, cr.z + 0.85, cr.x + 0.1, cr.y + 0.1, 8.6], paint: () => { S.v = 1; } });
  A.lamp(cr.x, cr.y, cr.z - 0.3, 6.4, 1.05, { dark: true, fall: 4 });
  kingsEnd(); feast(); rail(); gallery();
  void HONEY;
}
