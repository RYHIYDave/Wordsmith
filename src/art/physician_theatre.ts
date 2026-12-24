// THE PHYSICIAN'S THEATRE (floor 14's great room, 21 by 20 tiles, its table at 46, 174.5): what stands along its two far walls,
// so that one sees, with nobody in it, what is done here: he cuts, and people watch. Laid by quiet_house.ts, of the stuffs of quiet_house_kit.ts.
//   JARS BEFORE THE RAIN: its windows are shelves; the street lamp's honey light comes through row upon row of glass. They glow whatever lamp goes out.
//   BENCHES that rise in three steps round the corner.
//   COATS AND SAWS on hooks; A SKELETON on its stand; curtains on rails over the row of beds; pails.
//   Nothing is on the floor where they fight: the band of tiles it takes is told (`shut`), and house_anew.gd shuts it.
import * as A from './solid/world';
import { capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';
import * as K from './quiet_house_kit';

const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;
const frac = (v: number): number => v - Math.floor(v);
const X0 = 36, Y0 = 164, X1 = 57, Y1 = 184, DOOR = 47;
/** How far a place is from the two far walls, their corner rounded. */
const off = (x: number, y: number): number => { const R = 3.6, a = x - X0, b = y - Y0; return a > R || b > R ? mn(a, b) : R - hy(R - a, R - b); };
/** So far along them (for boards and posts). */
const run = (x: number, y: number): number => (x - X0 < 3.6 && y - Y0 < 3.6 ? Math.atan2(X0 + 3.6 - x, Y0 + 3.6 - y) * -2.6 : x - X0 > y - Y0 ? x - X0 - 3.6 : -(y - Y0 - 3.6) - 4.1);
const BACK = 1.96, DEEP = 0.62, RISE = 0.42, WEST_END = 172.3, NORTH_END = 46.5;

function benches(): void {
  const b = [X0, Y0, 0, NORTH_END + 0.1, WEST_END + 0.1, 2], ends = (x: number, y: number): number => mx(x - NORTH_END, y - WEST_END);
  for (let k = 0; k < 3; k++) {
    const w1 = BACK - DEEP * k, z1 = RISE * (k + 1);
    A.add({ f: (x, y, z) => mx(off(x, y) - w1, z - z1, z1 - RISE - 0.02 - z, ends(x, y)), m: K.OAK, box: b,
      v: (x, y, z) => { const u = frac(run(x, y) / 0.62); return z > z1 - 0.03 ? 0.9 + (off(x, y) > w1 - 0.06 ? 0.9 : 0) - (ab(off(x, y) - w1 + 0.3) < 0.014 ? 0.8 : 0) : -0.35 - (u < 0.05 ? 0.9 : 0); } });
    // (before each step a rail to lean on, worn bright, on turned posts)
    A.add({ f: (x, y, z) => { const w = off(x, y) - w1 + 0.05, p = ab(frac(run(x, y) / 1.24) - 0.5) * 1.24; return mx(mn(mx(ab(w) - 0.04, ab(z - z1 - 0.36) - 0.03), mx(ab(w) - 0.026, p - 0.03, z - z1 - 0.36, z1 - z)), ends(x, y)); }, m: k ? K.OAK : K.BRASS, box: b, v: () => (k ? 1.5 : 0) });
  }
}

/** A window that is shelves: panes `w` wide from `z0` up, and before them rows of jars, no two alike. */
function jars(c: number, w: number, z0: number, rows: number, s: number): void {
  const top = mn(A.wallHeight(Math.floor(c - w / 2), Y0 - 1), A.wallHeight(Math.floor(c), Y0 - 1), A.wallHeight(Math.floor(c + w / 2), Y0 - 1)) - 0.24, h = top - z0, g = h / rows, T = A.onFace('y', Y0), B = (u0: number, w0: number, a: number, u1: number, w1: number, e: number): number[] => A.faceBox('y', Y0, u0, w0, a, u1, w1, e);
  const q: K.Window = { face: 'y', p: Y0, c, z: z0, w, h };
  K.window(q, false);
  // (the case: its sides, its shelves)
  A.add({ f: T((u, o, z) => { const a = ab(u - c); return mn(mx(ab(a - w / 2 - 0.05) - 0.05, o - 0.36, -o, z0 - 0.12 - z, z - top - 0.1), mx(a - w / 2 - 0.12, o - 0.4, -o, ab(z - top - 0.12) - 0.05), mx(a - w / 2, o - 0.34, -o, ab(frac((z - z0) / g + 0.5) - 0.5) * g - 0.026, z0 - 0.06 - z, z - top + 0.06)); }), m: K.OAK, box: B(c - w / 2 - 0.14, 0, z0 - 0.14, c + w / 2 + 0.14, 0.42, top + 0.18), v: () => 0.8, clear: true });
  const step = 0.3, n = Math.floor(w / step), of = (u: number, z: number): [number, number, number] => { const i = Math.floor((u - c + (n * step) / 2) / step), k = Math.floor((z - z0) / g); return [i, k, c - (n * step) / 2 + (i + 0.5) * step]; };
  const shape = (u: number, o: number, z: number, thin: number): number => {
    const [i, k, m] = of(u, z);
    if (i < 0 || i >= n || k < 0 || k >= rows) return 0.06;
    const r = h2(i + s, k, 71);
    if (r < 0.1) return 0.06;
    const rad = 0.085 + 0.05 * h2(i, k + s, 72), high = g * (0.5 + 0.3 * r), zz = z - z0 - k * g - 0.03, e = hy(u - m, o - 0.19);
    return mn(mx(e - rad + thin, -zz, zz - high), mx(e - rad * 0.62, zz - high - 0.05, high - zz)) * 0.8;
  };
  A.add({ f: T((u, o, z) => shape(u, o, z, 0)), box: B(c - w / 2, 0.02, z0, c + w / 2, 0.36, top), clear: true,
    m: (x, _y, z) => { const [i, k, m] = of(x, z), zz = z - z0 - k * g - 0.03, r = h2(i + s, k, 71), high = g * (0.5 + 0.3 * r); if (zz > high - 0.012) return r < 0.5 ? K.BRASS : K.OAK; const kind = h2(i, k + s, 73), u = x - m;
      // (what is kept in it: a dark thing that hangs, curled, or lies at its bottom; the spirit stands to three quarters)
      const thing = kind < 0.3 ? hy(u, (zz - high * 0.42) * 0.7) < 0.05 : kind < 0.55 ? ab(u - 0.03 * Math.sin(zz * 40)) < 0.018 && zz < high * 0.7 : kind < 0.72 ? zz < 0.07 + 0.03 * Math.sin(u * 60) : false;
      return thing ? K.OAK : kind > 0.9 ? K.LAMP : zz > high * 0.8 ? K.GLASS : K.PANE; },
    v: (x, _y, z) => { const [i, k, m] = of(x, z), u = x - m; return (h2(i, k + s, 74) - 0.75) * 2.6 + (u < -0.05 ? 1.4 : u > 0.06 ? -1.2 : 0) + (z > 0 ? 0 : 0); } });
}

function hooks(): void {
  const T = A.onFace('x', X0), z = 2.52, y0 = 167.0, y1 = 172.2, b = A.faceBox('x', X0, y0, 0, 1.3, y1, 0.36, 2.75);
  A.add({ f: T((u, w, h) => mn(mx(ab(u - (y0 + y1) / 2) - (y1 - y0) / 2, w - 0.05, ab(h - z) - 0.075), mx(ab(frac((u - y0) / 0.52) - 0.5) * 0.52 - 0.018, ab(w - 0.1) - 0.07, ab(h - z + 0.02) - 0.02))), m: (x) => (x > X0 + 0.052 ? K.BRASS : K.OAK), box: b, v: () => 0.8 });
  // (three coats of his, waxed, long, empty; a hat over one)
  for (const [c, l, s] of [[167.52, 1.12, 1], [168.56, 1.2, 2], [171.68, 1.05, 3]] as const) A.add({ f: T((u, w, h) => { const d = z - 0.02 - h, r = 0.07 + mn(1, mx(0, d) / 0.22) * 0.13 + mx(0, d - 0.3) * 0.1, a = u - c - 0.02 * Math.sin(h * 7 + s); return mx(hy(a, (w - 0.1) * 1.7) - r - 0.018 * Math.sin(a * 38 + s), d - l - 0.05 * Math.sin(a * 30 + s), -d) * 0.7; }), m: K.IRON, box: b, v: (_x, y, h) => -0.9 + 1.3 * Math.sin((y - c) * 38 + s) * mn(1, mx(0, z - h) * 2) });
  A.add({ f: T((u, w, h) => mn(mx(hy(u - 168.56, w - 0.15) - 0.24, ab(h - z - 0.06) - 0.022), mx(hy(u - 168.56, w - 0.15) - 0.13, ab(h - z - 0.14) - 0.09))), m: K.IRON, box: b, v: () => 0.2 });
  // (what he works with: a great saw in its bow, a broad one, a pair of tongs, a long knife)
  const saw: F3 = (u, h, w) => { const a = u - 169.6, d = z - 0.1 - h; return mx(mn(mx(ab(a) - 0.02, ab(d - 0.45) - 0.45), mx(ab(a + 0.2) - 0.028, ab(d - 0.45) - 0.45), mx(ab(a + 0.1) - 0.13, mn(ab(d - 0.02), ab(d - 0.88)) - 0.026), mx(hy(a + 0.1, d - 1.0) - 0.07, 0.036 - hy(a + 0.1, d - 1.0))), ab(w - 0.09) - 0.022); };
  const flat: F3 = (u, h, w) => { const a = u - 170.12, d = z - 0.1 - h; return mx(mn(mx(ab(a - 0.0) - 0.05 - d * 0.1, ab(d - 0.55) - 0.36), mx(ab(a) - 0.05, ab(d - 0.1) - 0.1)), ab(w - 0.08) - 0.016); };
  const tongs: F3 = (u, h, w) => { const a = u - 170.66, d = z - 0.1 - h; return mx(mn(ab(ab(a) - 0.02 - 0.09 * Math.sin(mn(1, mx(0, d) / 0.55) * 3.14)) - 0.02, mx(hy(a, d - 0.56) - 0.045, 0)), ab(d - 0.45) - 0.45, ab(w - 0.09) - 0.024); };
  const knife: F3 = (u, h, w) => { const a = u - 171.14, d = z - 0.1 - h; return mx(mn(mx(ab(a) - 0.03, ab(d - 0.14) - 0.14), mx(ab(a + 0.01) - 0.052 + mx(0, d - 0.62) * 0.2, ab(d - 0.56) - 0.28)), ab(w - 0.08) - 0.016); };
  A.add({ f: T((u, w, h) => mn(saw(u, h, w), flat(u, h, w), tongs(u, h, w), knife(u, h, w)) * 0.8), box: b, m: (_x, y, h) => { const d = z - 0.1 - h; return (y > 169.9 && y < 170.35 && d < 0.2) || (y > 171 && d < 0.29) || (y < 169.85 && d > 0.92) ? K.BRASS : K.IRON; }, v: (_x, y, h) => 3.4 + (frac((y + h) * 3) < 0.3 ? 1.3 : 0) });
}

/** Between the beds that stand along the wall: brass rails on rods, and on them curtains of linen, drawn back to the wall. */
function curtains(): void {
  const z = 2.12, x1 = X0 + 1.9;
  A.add({ f: (x, y, h) => mx(ab(y - 177.5) - 5.05, oct(x - x1, h - z, 0.026)), m: K.BRASS, box: [x1 - 0.05, 172.4, z - 0.05, x1 + 0.05, 182.6, z + 0.05], lampSafe: true });
  for (let i = 0; i < 6; i++) {
    const c = 172.5 + i * 2, b = [X0, c - 0.24, 0.2, x1 + 0.1, c + 0.24, 2.2];
    A.add({ f: (x, y, h) => mx(oct(y - c, h - z, 0.022), x - x1, X0 - x), m: K.BRASS, box: b, lampSafe: true });
    A.add({ f: (x, y, h) => { const a = x - X0 - 0.42, w = (0.3 - 0.1 * Math.exp(-(((h - 1.05) / 0.2) ** 2))) * (0.85 + 0.15 * h2(i, 3)); return mx(ab(a) - w, ab(y - c - 0.055 * Math.sin(a * 30 + i)) - 0.06, 0.32 + 0.05 * Math.sin(a * 14) - h, h - z + 0.03) * 0.7; }, m: K.LINEN, box: b, v: (x) => -0.8 + 1.1 * Math.sin((x - X0) * 30 + i) });
  }
}

/** The one who has been here longest: a skeleton, hung by the crown on an iron stand, one hand up. */
function skeleton(x: number, y: number): void {
  const L = (g: F3): F3 => { const c = 0.94, s = 0.34; return (a, b, z) => g((a - x) * c - (b - y) * s, (a - x) * s + (b - y) * c, z); }, b = [x - 0.5, y - 0.45, 0, x + 0.5, y + 0.45, 2.15], d = x + y;
  A.add({ f: L((u, v, z) => mn(mx(oct(u + 0.02, v + 0.17, 0.024), z - 2.08), mx(ab(v + 0.08) - 0.1, ab(u + 0.02) - 0.02, ab(z - 2.06) - 0.022), mx(oct(u, v, 0.26 - z * 0.8), z - 0.09))), m: K.IRON, stand: true, d, box: b });
  const J: [number[], number[], number][] = [
    [[0, 0, 0.98], [0, -0.03, 1.64], 0.03], [[-0.19, 0, 1.5], [0.19, 0, 1.5], 0.024],
    [[-0.09, 0, 0.94], [-0.1, 0.03, 0.54], 0.03], [[-0.1, 0.03, 0.52], [-0.1, 0, 0.14], 0.026], [[-0.1, 0, 0.12], [-0.11, 0.13, 0.1], 0.026],
    [[0.09, 0, 0.94], [0.11, 0.04, 0.54], 0.03], [[0.11, 0.04, 0.52], [0.11, 0, 0.14], 0.026], [[0.11, 0, 0.12], [0.13, 0.13, 0.1], 0.026],
    [[-0.2, 0, 1.48], [-0.25, 0.01, 1.2], 0.023], [[-0.25, 0.01, 1.18], [-0.24, 0.08, 0.92], 0.02], [[-0.24, 0.08, 0.9], [-0.24, 0.1, 0.8], 0.03],
    [[0.2, 0, 1.48], [0.34, 0.03, 1.28], 0.023], [[0.34, 0.03, 1.28], [0.38, 0.12, 1.56], 0.02], [[0.38, 0.12, 1.57], [0.39, 0.14, 1.68], 0.03],
  ];
  A.add({ f: L((u, v, z) => {
    let e = 9;
    for (const [p, q, r] of J) e = mn(e, capsule(u, v, z, p, q, r, r));
    // (ribs, five flat hoops, open before; the hips; the skull with its holes)
    if (z > 1.02 && z < 1.56) { const k = Math.round((z - 1.1) / 0.088), h = 1.1 + k * 0.088, r = 0.15 - ab(k - 2.4) * 0.012; if (k >= 0 && k < 5) e = mn(e, mx(ab(hy(u, v * 1.35) - r) - 0.018, ab(z - h + v * 0.12) - 0.02, v - 0.1 + ab(u) * 0.2)); }
    e = mn(e, mx(hy(u, v * 1.4) - 0.14 - (z - 0.95) * 0.3, ab(z - 0.98) - 0.06, 0.07 - hy(u, v - 0.03)));
    const s = mn(hy(u, v, (z - 1.82) * 0.94) - 0.125, mx(ab(u) - 0.062, ab(v - 0.045) - 0.06, ab(z - 1.69) - 0.04));
    return mn(e, mx(s, 0.036 - hy(ab(u) - 0.047, v - 0.12, z - 1.81), 0.018 - hy(u, v - 0.125, z - 1.755))) * 0.85;
  }), m: K.LINEN, stand: true, d: d + 0.01, box: b, v: () => 1.4 });
}

function pail(x: number, y: number, s: number, m = K.IRON): void {
  A.add({ f: (a, b, z) => { const r = hy(a - x, b - y); return mn(mx(r - 0.15 - z * 0.14, z - 0.34, -z, 0.11 + z * 0.14 - r - mx(0, 0.08 - z) * 9), mx(ab(hy(a - x, z - 0.32) - 0.2) - 0.012, ab(b - y - (z - 0.32) * 0.5) - 0.014, 0.32 - z)); }, m, box: [x - 0.24, y - 0.24, 0, x + 0.24, y + 0.24, 0.56], stand: true, d: x + y, v: (_a, _b, z) => (ab(z - 0.26) < 0.02 || ab(z - 0.08) < 0.02 ? 1.6 : 0.5) });
  void s;
}

/** All of it. `shut`: the tiles nobody walks on for it. */
export function layTheatre(): { shut: number[][] } {
  benches();
  // (over the benches, four; beyond the door, two from the wainscot up)
  for (const [c, s] of [[39.2, 1], [41.3, 2], [43.4, 3], [45.5, 4]]) jars(c, 1.8, 1.72, 3, s);
  // (the wall there is lower by the door: as many shelves as go under its head)
  for (const [c, s] of [[52.0, 5], [54.7, 6]]) jars(c, 2.4, 0.62, Math.round((mn(...[-1, 0, 1].map((e) => A.wallHeight(Math.floor(c + e), Y0 - 1))) - 0.86) / 0.42), s);
  hooks();
  curtains();
  skeleton(50.35, 165.35);
  pail(46.75, 165.7, 1); pail(38.35, 172.75, 2); pail(53.4, 164.75, 3); pail(56.4, 166.4, 4, K.TILE);
  const shut: number[][] = [];
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if ((off(x + 0.5, y + 0.5) < BACK + 0.1 && x < DOOR && y < 173) || (y === Y0 && x > 49)) shut.push([x, y]);
  shut.push([50, 165], [56, 166]);
  return { shut };
}
void noise;
