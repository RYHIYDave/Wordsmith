// THE CRACKS IN THE MIST WOLF'S ICE (tools/wolf_lake_bake.ts bakes them; godot/scripts/snow/wolf_ice.gd lets them run): where a piece of the fall has struck the lake (`struck`), and
// those that run up the frozen fall as he howls (`risen`); and what his claws tear in it as he slashes by (`torn`). A crack is A DARK SLIT, broad where the blow fell, thinner and thinner as it runs; it goes straight, turns sharply, and forks at
// sharp angles; one looks into it: its far wall is ice, going down into the dark; its near lip is lit. On the lake it lies flat, as the lake does (half as high as it is wide); on the
// fall it stands. Where the blow fell the ice is crushed into plates, and splinters lie beside the first of each crack.
import { hash } from './snow_kit';
import { PIC, ink, mix, vn } from './wolf_lake';
import { CHUNKS, inside, rowOf } from './wolf_fall_ice';

/** Its inks (0: nothing there), and how far from the blow each dot of it is, 1 to 255 of `far` dots: so far it has run when it comes to it; and which pieces of the fall it goes with. */
export interface Crack { w: number; h: number; ax: number; ay: number; far: number; ink: Uint8Array; when: Uint8Array; by: Uint8Array }
type P2 = readonly [number, number];
/** One arm: its corners (across, and toward us as it lies), how broad it is where it begins, where along the whole it begins, how long it is till it is a hair. */
interface Arm { at: P2[]; wide: number; from: number }
const D = Math.PI / 180;

/** An arm that goes off at `a` degrees from `p`: straight runs, a sharp turn after each, to one side and the other; at some of them it forks. */
function grow(out: Arm[], s: number, p: P2, a: number, wide: number, long: number, from: number, deep = 0): void {
  const at: P2[] = [p]; let d = 0, side = hash(s, 1, 301) < 0.5 ? 1 : -1, q = p;
  for (let i = 0; d < long; i++) {
    const run = Math.min(long - d + 1, (13 + 25 * hash(s, i, 302)) * (deep ? 0.72 : 1)), b = (a + side * (9 + 25 * hash(s, i, 303))) * D, w = wide * (1 - d / long);
    if (i && w > 1.6 && deep < 2 && hash(s, i, 304) < (deep ? 0.3 : 0.62)) grow(out, s * 7 + i + 1, q, a - side * (26 + 26 * hash(s, i, 305)), w * 0.62, (long - d) * (0.34 + 0.34 * hash(s, i, 306)), from + d, deep + 1);
    q = [q[0] + Math.cos(b) * run, q[1] + Math.sin(b) * run]; at.push(q); d += run; side = hash(s, i, 307) < 0.82 ? -side : side;
  }
  out.push({ at, wide, from });
}
const lenOf = (at: readonly P2[]): number => at.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - at[i - 1][0], p[1] - at[i - 1][1]) : 0), 0);

/** The arms cut into the ice: `flat` how high it is seen for its depth (0.5: it lies; 1: it stands). Which dots are open, and how far along each is. */
function cut(arms: readonly Arm[], W: number, H: number, ax: number, ay: number, flat: number, s: number): { on: Uint8Array; far: Float32Array } {
  const on = new Uint8Array(W * H), far = new Float32Array(W * H).fill(1e9);
  arms.forEach((q, n) => {
    const L = lenOf(q.at), m = q.at.length, wd = (i: number, d: number): number => Math.max(0.55, q.wide * (1 - d / L) ** 0.85 * (0.78 + 0.44 * hash(s + n, i, 311))) / 2;
    let d = 0; const side: [P2, P2, number][] = q.at.map((p, i) => {
      const a = q.at[Math.max(0, i - 1)], b = q.at[Math.min(m - 1, i + 1)], u = i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]], v = i < m - 1 ? [b[0] - p[0], b[1] - p[1]] : u, lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1;
      if (i) d += lu; const nx = -u[1] / lu - v[1] / lv, ny = u[0] / lu + v[0] / lv, ln = Math.hypot(nx, ny) || 1, k = wd(i, d) / Math.max(0.55, ln / 2), o = [nx / ln * k, ny / ln * k];
      return [[(p[0] + o[0]), (p[1] + o[1]) * flat], [(p[0] - o[0]), (p[1] - o[1]) * flat], d];
    });
    for (let i = 1; i < m; i++) {
      const [A, B, d0] = side[i - 1], [C, E, d1] = side[i], P = [A, C, E, B], x0 = Math.floor(Math.min(...P.map((p) => p[0]))), x1 = Math.ceil(Math.max(...P.map((p) => p[0]))), y0 = Math.floor(Math.min(...P.map((p) => p[1]))), y1 = Math.ceil(Math.max(...P.map((p) => p[1])));
      const a = q.at[i - 1], b = q.at[i], ux = b[0] - a[0], uy = b[1] - a[1], l2 = ux * ux + uy * uy || 1;
      const mark = (x: number, y: number): void => { const X = x + ax, Y = y + ay; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) return; const u = Math.min(1, Math.max(0, ((x - a[0]) * ux + (y / flat - a[1]) * uy) / l2)), k = Y * W + X; on[k] = 1; far[k] = Math.min(far[k], q.from + mix(d0, d1, u)); };
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let c = false; for (let j = 0, k = 3; j < 4; k = j++) if (P[j][1] > y !== P[k][1] > y && x < ((P[k][0] - P[j][0]) * (y - P[j][1])) / (P[k][1] - P[j][1]) + P[j][0]) c = !c; if (c) mark(x, y); }
      // (a hair of it is a dot broad, everywhere)
      const n1 = Math.ceil(Math.max(Math.abs(ux), Math.abs(uy) * flat)) || 1; for (let e = 0; e <= n1; e++) mark(Math.round(a[0] + ux * e / n1), Math.round((a[1] + uy * e / n1) * flat));
    }
  });
  return { on, far };
}
/** Painted: its far wall going down into the dark, its near lip lit, broken here and there; the light goes out of the lip toward its end. */
const painted = (arms: readonly Arm[], W: number, H: number, ax: number, ay: number, flat: number, s: number, reach: number): Crack => { const { on, far } = cut(arms, W, H, ax, ay, flat, s); return shown(on, far, W, H, ax, ay, s, reach); };
function shown(on: Uint8Array, far: Float32Array, W: number, H: number, ax: number, ay: number, s: number, reach: number): Crack {
  const out = new Uint8Array(W * H), when = new Uint8Array(W * H), is = (k: number): boolean => on[k] > 0, at = (d: number): number => Math.max(1, Math.min(255, Math.round(1 + 254 * d / reach)));
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const k = y * W + x;
    if (is(k)) {
      let up = 0, dn = 0, lf = 0, rt = 0; while (up < 9 && is(k - (up + 1) * W)) up++; while (dn < 9 && is(k + (dn + 1) * W)) dn++; while (lf < 9 && is(k - lf - 1)) lf++; while (rt < 9 && is(k + rt + 1)) rt++;
      const tall = up + dn + 1, broad = lf + rt + 1, thin = Math.min(tall, broad);
      out[k] = 1 + (thin <= 2 ? ink('ice', 0) : up === 0 ? ink('fall', 4.4) : up === 1 && tall > 3 ? ink('fall', 2.6) : up === 2 && tall > 5 ? ink('fall', 1.4) : lf === 0 && broad > 4 ? ink('fall', 1.4) : ink('ice', 0));
      when[k] = at(far[k]);
    } else {
      const over = is(k - W) ? k - W : is(k - 1) ? k - 1 : is(k - W - 1) ? k - W - 1 : -1; if (over < 0) continue;
      const u = far[over] / reach; if (u > 0.9 || hash(x, y, 313 + s) < 0.10 + 0.25 * u) continue;
      out[k] = 1 + ink('snow', u < 0.62 ? 7 : 6); when[k] = at(far[over]);
    }
  }
  return { w: W, h: H, ax, ay, far: reach, ink: out, when, by: new Uint8Array(W * H) };
}

/** A slab stuck up out of the ice: two corners, one higher, the other broken off short; it leans; its lit face, its shaded one, its edge; a blue foot. */
function slab(put: (x: number, y: number, v: number, w: number) => void, X: number, Y: number, w: number, h: number, s: number, id: number, when: number): void {
  const t = 1.5 * (hash(s, id, 346) - 0.5), up = hash(s, id, 349) < 0.5, k0 = 0.16 + 0.2 * hash(s, id, 348), k1 = 0.62 + 0.24 * hash(s, id, 350), a0 = up ? 1 : 0.35 + 0.35 * hash(s, id, 351), a1 = up ? 0.35 + 0.35 * hash(s, id, 351) : 1;
  for (let e = 0; e < w; e++) {
    const g = e / w, top = h * (g < k0 ? mix(0.15, a0, g / k0) : g < k1 ? mix(a0, a1, (g - k0) / (k1 - k0)) : mix(a1, 0.1, (g - k1) / (1 - k1))); put(X + e + 1, Y + 1, ink('snow', 1), when); if (w > 9) put(X + e + 2, Y + 2, ink('snow', 2), when);
    for (let y = 0; y <= top; y++) put(X + e + t * y, Y - y, ink('fall', y > top - 1.5 ? 8.6 : (g < k1 ? 5.7 : 3.2) - 1.4 * (1 - y / Math.max(1, top))), when);
  }
}

/** WHERE A PIECE HAS STRUCK THE LAKE, `n` ways of it: five or six cracks out from under its broad foot, two of them long, no two alike; under it they run on into one another, and rubble
 *  of it lies there when it is gone. */
export function struck(n: number): Crack {
  const W = 440, H = 214, ax = 220, ay = 102, arms: Arm[] = [], s = 900 + n * 53, k = 5 + (n % 2), a0 = 360 * hash(n, 0, 321), heart: P2 = [26 * (hash(s, 1, 326) - 0.5), 22 * (hash(s, 2, 326) - 0.5)], second: P2 = [heart[0] + (hash(s, 3, 326) < 0.5 ? -1 : 1) * 19, heart[1] + 8 * (hash(s, 4, 326) - 0.5)];
  for (let i = 0; i < k; i++) {
    // (none runs straight up the picture: a crack that does looks like a bare tree that stands there)
    let a = (((a0 + (360 / k) * (i + 0.7 * (hash(s, i, 322) - 0.5))) % 360) + 360) % 360; if (a > 222 && a < 318) a = a < 270 ? 222 - (a - 222) * 0.4 : 318 + (318 - a) * 0.4;
    const long = (i === n % k || i === (n + 2) % k ? 124 : 48) + 44 * hash(s, i, 323), wide = (long > 100 ? 13 : 8.5) + 3 * hash(s, i, 324), root: P2 = [Math.cos(a * D) * 50, Math.sin(a * D) * 40];
    grow(arms, s + i * 11, root, a, wide, long, 0);
    // (and in, under it, to where the others are)
    const to = Math.hypot(root[0] - heart[0], root[1] - heart[1]) < Math.hypot(root[0] - second[0], root[1] - second[1]) ? heart : second, m: P2 = [mix(root[0], to[0], 0.5) + 11 * (hash(s, i, 327) - 0.5), mix(root[1], to[1], 0.5) + 11 * (hash(s, i, 328) - 0.5)];
    arms.push({ at: [[root[0], root[1]], m, to], wide: wide * 0.9, from: 1 });
  }
  arms.push({ at: [heart, second], wide: 7, from: 1 });
  const q = painted(arms, W, H, ax, ay, 0.5, n, 175), put = (x: number, y: number, v: number, w: number): void => { const X = Math.round(x) + ax, Y = Math.round(y) + ay; if (X > 0 && Y > 0 && X < W && Y < H) { q.ink[Y * W + X] = v + 1; q.when[Y * W + X] = w; } };
  // (splinters beside the first of each crack, and rubble in the middle: plates on edge, one side lit, a blue foot; those before others last)
  const lie: [number, number, number, number, number][] = [];
  arms.filter((q0) => !q0.from).forEach((q0, i) => { for (let j = 0; j < 2 + (i % 2); j++) {
    const u = 0.3 + 0.8 * hash(s, i * 5 + j, 341), a = q0.at[0], b = q0.at[1], sd = j % 2 ? 1 : -1;
    lie.push([mix(a[0], b[0], u) + sd * (10 + 9 * hash(s, i * 5 + j, 342)), (mix(a[1], b[1], u) + sd * (8 + 6 * hash(s, i * 5 + j, 343))) * 0.5, 4 + 6 * hash(s, i * 5 + j, 344), 3 + 5 * hash(s, i * 5 + j, 345), i * 5 + j]);
  } });
  for (let j = 0; j < 13; j++) { const a = j * 2.39996 + n, r = Math.sqrt((j + 0.6) / 13), z = hash(s, j, 347) ** 1.6; lie.push([Math.cos(a) * 40 * r - 4, Math.sin(a) * 15 * r + 2, 6 + 15 * z, 4 + 11 * z, 60 + j]); }
  for (const [X, Y, w, h, id] of lie.sort((p, r) => p[1] - r[1])) slab(put, X, Y, w, h, s, id, 14);
  return q;
}

/** THOSE THAT RUN THROUGH THE FALL as he howls the first time and the second: they burst out of the ice behind his muzzle, broad there, and run up, along its ledges and down, between the
 *  pieces that will come (wolf_fall_ice.ts CHUNKS). No trunk from the ground (that is a tree), no line closed round a piece (that is a noose). [across, how high over its foot]. */
const RISEN: Record<1 | 2, { at: P2[]; wide: number; from?: number }[]> = {
  1: [
    { at: [[45, 146], [38, 196], [37, 244], [22, 262], [27, 298]], wide: 14 },
    { at: [[45, 146], [72, 139], [101, 150], [130, 144], [156, 148]], wide: 11.5 },
    { at: [[101, 150], [95, 206], [92, 250], [102, 284], [104, 318], [114, 346]], wide: 10, from: 58 },
    { at: [[45, 146], [20, 139], [-8, 141], [-25, 150], [-20, 196], [-27, 228]], wide: 11 },
    { at: [[45, 146], [60, 112], [48, 82], [60, 50]], wide: 9.5 }, { at: [[-8, 141], [-22, 112], [-10, 86]], wide: 5, from: 55 },
    { at: [[37, 244], [4, 252], [-32, 245], [-66, 251]], wide: 6, from: 99 }, { at: [[92, 250], [114, 253], [132, 239], [154, 245]], wide: 5, from: 160 },
    { at: [[101, 150], [116, 120], [106, 98]], wide: 4.5, from: 58 },
  ],
  2: [
    { at: [[-41, 97], [-47, 140], [-35, 168], [-44, 194]], wide: 12.5 }, { at: [[-41, 97], [-50, 54], [-42, 34]], wide: 11 },
    { at: [[-50, 54], [-78, 46], [-104, 58], [-130, 52]], wide: 7, from: 44 }, { at: [[-47, 140], [-84, 134], [-116, 130], [-142, 145]], wide: 6.5, from: 43 },
    { at: [[-41, 97], [-70, 104], [-88, 92]], wide: 5 },
    { at: [[40, 100], [28, 136], [38, 160], [30, 186]], wide: 12.5 }, { at: [[40, 100], [46, 62], [57, 46], [51, 32]], wide: 11 },
    { at: [[46, 62], [72, 45], [102, 49], [118, 38]], wide: 7, from: 39 }, { at: [[28, 136], [60, 141], [92, 144], [116, 157]], wide: 6.5, from: 38 },
    { at: [[40, 100], [68, 92], [84, 102]], wide: 5 },
    { at: [[152, 74], [164, 108], [158, 138], [172, 160]], wide: 10.5 }, { at: [[152, 74], [157, 48], [150, 32]], wide: 9 }, { at: [[157, 48], [186, 40], [208, 52]], wide: 5.5, from: 26 },
  ],
};
export function risen(howl: 1 | 2, hall: Uint8Array): Crack {
  const x0 = -170, x1 = 240, top = 366, W = x1 - x0, H = top + 12, ax = -x0, ay = top, arms: Arm[] = [], s = 700 + howl * 31;
  // (each run between two of its corners broken again into short straight ones, to one side and the other; out of some a hair goes off)
  RISEN[howl].forEach((q, n) => {
    const at: P2[] = [[q.at[0][0], -q.at[0][1]]], L = lenOf(q.at); let d = 0;
    for (let i = 1; i < q.at.length; i++) {
      const a = q.at[i - 1], b = q.at[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 19));
      for (let j = 1; j <= m; j++) {
        const u = j / m, o = j < m ? (j % 2 ? 1 : -1) * (4 + 5.5 * hash(s + n, i * 9 + j, 351)) : 0, x = mix(a[0], b[0], u) - (b[1] - a[1]) / l * o, h = mix(a[1], b[1], u) + (b[0] - a[0]) / l * o; at.push([x, -h]);
        const w = q.wide * (1 - (d + l * u) / L); if (j < m && w > 2.2 && hash(s + n, i * 9 + j, 352) < 0.5) { const out = o > 0 ? 1 : -1, an = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / D - out * (34 + 24 * hash(s + n, i * 9 + j, 353)); grow(arms, s + n * 40 + i * 9 + j, [x, -h], an, w * 0.5, 14 + 26 * hash(s + n, i * 9 + j, 354), (q.from ?? 0) + d + l * u, 2); }
      }
      d += l;
    }
    arms.push({ at, wide: q.wide, from: q.from ?? 0 });
  });
  const c = painted(arms, W, H, ax, ay, 1, s, 400);
  // (only where there is ice, down to where the snow of the bank lies against it; and it goes with the pieces beside it as they come down)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!c.ink[k]) continue; const x = i - ax, h = ay - j, v = hall[rowOf(h) * PIC.w + x + PIC.x] - 1, ice = v >= ink('fall', 0) && v <= ink('fall', 9) || v >= ink('snow', 0) && v <= ink('snow', 7);
    if (!ice || h < 34) { c.ink[k] = 0; continue; }
    const near = CHUNKS.map((q, n) => ({ n, d: q.howl === howl ? inside(q, x, h, 0) : -1e9 })).filter((q) => q.d > -5).sort((p, q) => q.d - p.d); c.by[k] = (near[0] ? near[0].n + 1 : 0) + 16 * (near[1] ? near[1].n + 1 : 0);
  }
  return c;
}

/** WHAT HIS CLAWS TEAR IN THE ICE AS HE SLASHES BY: four grooves close together, bowed as his paw goes (it comes down beside him and is dragged across before him as he runs on), each thick in its
 *  middle, a point at both its ends; torn ice stands along them and lies heaped where they come out. He runs toward `way` of `WAYS` round the lake (0 to the right, on toward us); `side` 1: his left
 *  paw. Its 0, 0 is where the paw is half way through: `TORN` tiles before him and beside him. */
export const WAYS = 16, TORN = { fore: 2.45, beside: 0.78 } as const;
export function torn(way: number, side: 1 | -1): Crack {
  const W = 210, H = 140, ax = 105, ay = 70, T = 45.25, a = way / WAYS * Math.PI * 2, F: P2 = [Math.cos(a), Math.sin(a)], L: P2 = [F[1] * side, -F[0] * side], s = 500 + way * 2 + (side > 0 ? 1 : 0);
  // (its middle line: where the paw comes down, on across, and out)
  const mid = (u: number): P2 => { const f = 2.16 + 1.5 * u - 1.24 * u * u, l = 1.80 - 2.0 * u; return [f - TORN.fore, l - TORN.beside]; }, on = new Uint8Array(W * H), far = new Float32Array(W * H).fill(1e9);
  const lines = [0, 1, 2, 3].map((k) => {
    // (the outer claws bite later and let go sooner; none quite beside the next)
    const u0 = [0.16, 0.02, 0.06, 0.2][k] + 0.05 * hash(s, k, 361), u1 = [0.86, 0.97, 1, 0.9][k] - 0.05 * hash(s, k, 362), wide = [6, 7.4, 7.2, 5.6][k], n = 150;
    return Array.from({ length: n + 1 }, (_, i) => {
      const v = i / n, u = mix(u0, u1, v), p = mid(u), q = mid(u + 0.01), d = Math.hypot(q[0] - p[0], q[1] - p[1]), o = (k - 1.5) * 0.285 * (0.92 + 0.16 * v), f = p[0] + (q[1] - p[1]) / d * -o, l = p[1] + (q[0] - p[0]) / d * o;
      const w = wide * Math.sin(Math.PI * v ** 0.86) ** 0.72 * (0.86 + 0.28 * vn(v * 11, k, 363)); return { x: (F[0] * f + L[0] * l) * T, y: (F[1] * f + L[1] * l) * T, w, u, tx: F[0] * (q[0] - p[0]) / d + L[0] * (q[1] - p[1]) / d, ty: F[1] * (q[0] - p[0]) / d + L[1] * (q[1] - p[1]) / d };
    });
  });
  for (const ln of lines) for (const p of ln) for (let e = -p.w / 2; e <= p.w / 2; e += 0.4) { const X = Math.round(p.x - p.ty * e) + ax, Y = Math.round((p.y + p.tx * e) * 0.5) + ay; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const k = Y * W + X; on[k] = 1; far[k] = Math.min(far[k], p.u * 100); }
  const q = shown(on, far, W, H, ax, ay, s, 112), put = (x: number, y: number, v: number, w: number): void => { const X = Math.round(x) + ax, Y = Math.round(y) + ay; if (X > 0 && Y > 0 && X < W && Y < H) { q.ink[Y * W + X] = v + 1; q.when[Y * W + X] = w; } };
  // (torn ice: small plates on edge along them, and more, and larger, heaped where they come out)
  const lie: [number, number, number, number, number, number][] = [];
  lines.forEach((ln, k) => { for (let j = 0; j < 1; j++) { const p = ln[Math.floor((0.35 + 0.4 * hash(s, k * 4 + j, 371)) * 150)], sd = hash(s, k * 4 + j, 372) < 0.5 ? -1 : 1, o = p.w / 2 + 2 + 2 * hash(s, k * 4 + j, 373); lie.push([p.x - p.ty * o * sd, (p.y + p.tx * o * sd) * 0.5, 3 + 3 * hash(s, k * 4 + j, 374), 2 + 3 * hash(s, k * 4 + j, 375), k * 4 + j, p.u]); } });
  for (let j = 0; j < 7; j++) { const p = lines[j % 4][150], o = 3 + 13 * hash(s, j, 376), z = hash(s, j, 377); lie.push([p.x + p.tx * o + 8 * (hash(s, j, 378) - 0.5), (p.y + p.ty * o + 8 * (hash(s, j, 379) - 0.5)) * 0.5, 4 + 6 * z, 3 + 5 * z, 40 + j, 1]); }
  for (const [X, Y, w, h, id, u] of lie.sort((p, r) => p[1] - r[1])) slab(put, X, Y, w, h, s, id, Math.max(1, Math.round(1 + 254 * Math.min(1, u * 100 / 112))));
  return q;
}
