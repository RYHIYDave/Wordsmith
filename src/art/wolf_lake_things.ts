// WHAT STANDS ON THE MIST WOLF'S LAKE (src/art/wolf_lake.ts has the place itself; tools/wolf_lake_bake.ts bakes both). Everything here froze in as it was:
//   the plates of ice he howls on, pushed up by the lake; the icicles that broke off the fall and lie at its foot;
//   FIVE LEES, each another thing: a boat's bow that stands upright, a boulder the frost split, a fallen fir with its roots up, a ridge of broken plates, a landing stage;
//   the old rowing boat; nine kinds of fir, in groups with gaps.
// The light comes from behind, over the fall: tops and the rims that look at it are bright, what looks at us is blue shade.
import { hash } from './snow_kit';
import { LEES, bankOf, clamp, crag, fbm, footOf, ink, mix, step, vn } from './wolf_lake';

/** A picture of a thing: its inks, and where its foot is in it. */
export interface Thing { w: number; h: number; ax: number; ay: number; ink: Uint8Array }
/** A thing given by how high it is over each spot of the floor (NaN: nothing there), painted by `tone` (h, how it slopes to the right, how toward us, how far under its top). */
function relief(w: number, up: number, down: number, high: (x: number, g: number) => number, tone: (x: number, g: number, h: number, sx: number, sg: number, face: number) => number): Thing {
  const ax = w >> 1, h = up + down, out = new Uint8Array(w * h);
  for (let i = 0; i < w; i++) {
    const x = i - ax;
    for (let g = -up; g < down; g += 0.5) {
      const H = high(x, g); if (!(H > 0.2)) continue;
      const q = (a: number, b: number): number => { const v = high(a, b); return v > 0 ? v : 0; }, sx = (q(x + 1, g) - q(x - 1, g)) / 2, sg = (q(x, g + 1) - q(x, g - 1)) / 2;
      const y = Math.round(g - H) + up, y1 = Math.min(h - 1, Math.round(g) + up);
      for (let Y = Math.max(0, y); Y <= y1; Y++) { const v = tone(x, g, H, sx, sg, Y - y); if (v >= 0) out[Y * w + i] = v + 1; }
    }
  }
  return { w, h, ax, ay: up, ink: out };
}
/** A sheet to draw on, its foot at 0, 0. */
interface Sheet extends Thing { put: (x: number, y: number, v: number) => void; at: (x: number, y: number) => number }
function sheet(w: number, up: number, down: number): Sheet {
  const ax = w >> 1, h = up + down, out = new Uint8Array(w * h);
  return { w, h, ax, ay: up, ink: out, put: (x, y, v) => { const X = Math.round(x) + ax, Y = Math.round(y) + up; if (X >= 0 && Y >= 0 && X < w && Y < h) out[Y * w + X] = v + 1; }, at: (x, y) => { const X = Math.round(x) + ax, Y = Math.round(y) + up; return X >= 0 && Y >= 0 && X < w && Y < h ? out[Y * w + X] - 1 : -1; } };
}
type Knot = readonly [number, number, number];
/** A LIMB: a trunk, a root, a post, a rope: along its knots [x, y, how thick]; `tone` by how far across (-1 its upper or left edge, 1 the other), how far along, and the spot. */
function limb(c: Sheet, k: readonly Knot[], tone: (u: number, s: number, x: number, y: number) => number): void {
  let run = 0; const all = k.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - k[i][0], p[1] - k[i][1]), 0) || 1;
  for (let i = 0; i + 1 < k.length; i++) {
    const [ax, ay, ar] = k[i], [bx, by, br] = k[i + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, R = Math.max(ar, br) + 1, flip = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : dy > 0 ? -1 : 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.max(ay, by) + R; y++) for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R; x++) {
      const t = ((x - ax) * dx + (y - ay) * dy) / (L * L), q = clamp(t), r = mix(ar, br, q), d = Math.hypot(x - ax - q * dx, y - ay - q * dy); if (d > Math.max(0.5, r)) continue;
      const side = ((y - ay) * dx - (x - ax) * dy) / L * flip, v = tone(clamp(side / Math.max(0.7, r), -1, 1), (run + q * L) / all, x, y); if (v >= 0) c.put(x, y, v);
    }
    run += L;
  }
}
/** Icicles under an edge that runs from `a` to `b`. */
function drips(c: Sheet, ax: number, ay: number, bx: number, by: number, long: number, seed: number): void {
  const n = Math.max(1, Math.round(Math.abs(bx - ax) / 3.4));
  for (let i = 0; i <= n; i++) { const L = long * hash(seed, i, 61) ** 1.8, x = Math.round(mix(ax, bx, i / n)), y = mix(ay, by, i / n), w = L > long * 0.45 ? 1 : 0; for (let q = 0; q < L; q++) for (let e = 0; e <= (q < L * 0.5 ? w : 0); e++) c.put(x + e, y + q, ink('fall', q > L - 2 ? 9 : e ? 4.2 : 6.6)); }
}
/** Snow heaped against its foot: `half` as wide, `high`; its top edge is lit. */
function foot(c: Sheet, x0: number, y0: number, half: number, high: number, seed: number): void {
  for (let x = -half; x <= half; x++) { const e = high * (1 - (x / half) ** 2) ** 0.8 * (0.62 + 0.6 * vn(x / 13, seed, 62)), low = 5 * Math.sqrt(1 - (x / half) ** 2); for (let y = -e; y < low; y++) c.put(x0 + x, y0 + y, ink('snow', y < -e + 1.6 ? 5.3 : 3.9 - 1.5 * clamp((y + e) / (e + low)) + 0.7 * (vn(x / 11, y / 4, seed) - 0.5))); }
}

// ------------------------------------------------------------------------------------------------ ICE
/** PLATES OF ICE pushed over one another: [x, g, half as long, half as deep (floor), how it is turned, how high its middle, how thick, how it rises to the right, how toward us]. */
type Plate = readonly [number, number, number, number, number, number, number, number, number];
function plates(w: number, up: number, down: number, P: readonly Plate[], seed: number): Thing {
  const on = (i: number, x: number, g: number): number => {
    const [px, pg, l, d, turn, z, , sx, sg] = P[i], X = x - px, Y = (g - pg) * 2, c = Math.cos(turn), s = Math.sin(turn), u = (X * c + Y * s) / l, v = (Y * c - X * s) / (d * 2);
    // (its outline broken, no side a ruler's line)
    const e = 1 - 0.13 * crag(v * 1.9 + 3, i, seed) - 0.07 * vn(v * 7, i, seed + 1), f = 1 - 0.20 * crag(u * 2.3 + 5, i, seed + 2) - 0.10 * vn(u * 8, i, seed + 3), cut = Math.abs(u) + Math.abs(v) - ((Math.abs(P[i][7]) > 0.9 ? 1.66 : 1.42) + 0.24 * hash(i, u > 0 ? 1 : 2, seed + (v > 0 ? 5 : 6)));
    return Math.abs(u) > e || Math.abs(v) > f || cut > 0 ? 0 : z + sx * X + sg * (g - pg); };
  const deep = P.map((p) => p[6] * Math.sqrt(1 + p[7] * p[7]));
  const who = (x: number, g: number): [number, number] => { let k = -1, m = 0; for (let i = 0; i < P.length; i++) { const v = on(i, x, g); if (v > m) { m = v; k = i; } } return [k, m]; };
  return relief(w, up, down, (x, g) => who(x, g)[1], (x, g, h, _sx, _sg, face) => {
    const k = who(x, g)[0], p = P[k], z = h - face, flat = Math.hypot(p[7], p[8]);
    if (face < 1.5 + flat) {
      // (its top: clear ice, snow only where it can lie)
      const lies = fbm(x / 26 + k * 9, g / 9, seed + 7, 2) > 0.34 + flat * 0.62; if (lies && face < 1.5) return ink('snow', 5.1 + 0.9 * (vn(x / 15, g / 5, seed + 8) - 0.5) * 2 - (on(k, x - 3, g) > 0 && on(k, x, g - 2) > 0 ? 0 : 0.9));
      const wh = vn((x + g * 3) / 9, (x - g) / 60, seed + 9); return ink('fall', 6.0 - 1.5 * Math.max(0, p[7]) * 0.5 + 1.2 * (wh - 0.5) * 2 + (wh > 0.86 ? 2 : 0));
    }
    // (which plate is it, so far down?)
    let who_ = -1, top = 0; for (let i = 0; i < P.length; i++) { const v = on(i, x, g); if (v > 0 && z <= v && z >= v - deep[i] && v > top) { top = v; who_ = i; } }
    if (who_ < 0) return z < 5 + 5 * vn(x / 9, k, seed + 10) ? ink('snow', 2.7 - 0.9 * clamp(1 - z / 6)) : ink('fall', 0.2 + 0.7 * vn(x / 6, z / 5, seed + 11));
    const v = (top - z) / deep[who_], X = x + z * 0.3, m = crag(X / 17, who_ * 3 + z / 60, seed + 12), split = Math.floor(X / 17) !== Math.floor((X + 1) / 17) && vn(z / 7, X / 17, seed + 13) > 0.35;
    if (z < 3 + 5 * vn(x / 10, 3, seed + 14)) return ink('snow', 2.9);
    // (its edge: bright on top, layer under layer, clear and deep in the middle)
    return ink('fall', (v < 0.13 ? 8.4 : 5.2 - 2.9 * Math.sin(Math.PI * clamp(v * 0.95)) + 2.2 * (m - 0.5)) + (split ? 1.6 : 0) + (Math.abs(v - 0.42 - 0.1 * vn(x / 14, who_, seed + 15)) < 0.05 ? 1.2 : 0));
  });
}
/** WHERE HE HOWLS: the lake has pushed its own ice up there; his forepaws come down on the highest plate, his hind paws on the one behind; one stands steep. */
export const slab = (): Thing => plates(300, 130, 52, [[-4, 12, 106, 31, -0.10, 19, 19, 0.05, 0.05], [80, -20, 27, 15, 0.16, 58, 21, 1.15, -0.7], [-50, -4, 60, 21, 0.12, 37, 19, 0.08, -0.10], [30, 17, 60, 24, -0.14, 50, 21, 0.09, -0.08], [50, 35, 52, 11, -0.09, 26, 17, 0.05, 0], [-84, 35, 34, 9, 0.34, 13, 16, -0.30, 0.1], [94, 33, 24, 8, -0.4, 12, 15, 0.42, 0]], 95);
const ridge = (): Thing => plates(170, 118, 40, [[-22, -14, 30, 11, 0.2, 46, 19, 0.95, -1.1], [22, -9, 33, 11, -0.16, 52, 20, 0.62, -1.6], [-38, 2, 21, 9, 0.1, 25, 16, 0.7, -0.5], [44, 3, 20, 9, -0.2, 34, 17, -0.95, -0.5], [2, 8, 30, 9, 0.12, 21, 16, 0.42, -0.3], [-44, 14, 17, 6, 0.4, 9, 13, -0.4, 0], [44, 16, 15, 6, -0.3, 8, 12, 0.35, 0]], 195);
/** AN ICICLE that broke off the fall, as long as he is, half snowed in; `tip` to the right (1) or the left (-1). */
export function icicle(seed: number, long: number, r: number, turn: number, tip: 1 | -1): Thing {
  const c = Math.cos(turn), s = Math.sin(turn), gap = 0.42 + 0.3 * hash(seed, 1, 63), at = (x: number, g: number): [number, number, number] => {
    const X = x * tip, Y = g * 2, a = X * c + Y * s + long / 2, b = Y * c - X * s, u = a / long; if (u < 0 || u > 1) return [0, u, 0];
    const past = u > gap ? 7 : 0, R = r * (1 - u) ** 0.92 * (0.96 + 0.05 * Math.sin(a / 3.4) + 0.10 * (vn(a / 13, 1, seed) - 0.5)) + 0.8, B = b + (past ? 5 * (hash(seed, 2, 63) - 0.3) : 0) ; if (Math.abs(u - gap - 0.012 * (b / 4)) * long < 2 + 2 * vn(b / 5, 4, seed)) return [0, u, 0];
    return Math.abs(B) < R ? [Math.sqrt(R * R - B * B) * 1.1 + 0.75 * R, u, B / R] : [0, u, 0]; };
  const bury = (x: number, g: number): number => { const e = 1 - (x / (long * 0.56)) ** 2 - ((g - 1) / 12) ** 2, n = e <= 0 ? 0 : (-5 + 27 * vn(x / 19 + seed, g / 15, seed + 5) ** 1.4) * e ** 0.6; return n > 2.4 ? n : 0; };
  return relief(Math.ceil(long * 1.3) + 12, 44, 26, (x, g) => Math.max(at(x, g)[0], bury(x, g)), (x, g, h, _sx, sg, face) => {
    const [H, u, b] = at(x, g); if (H < bury(x, g) || H === 0) return ink('snow', 4.4 + clamp(sg * -0.8, -1.4, 1.2) - (face > 2 ? 1 : 0));
    if (u < 0.045) return ink('fall', 1.6 + 1.6 * vn(x / 3, face / 3, seed) + (face < 2 ? 5 : 0)); // (the broken end, ring in ring)
    if (b < -0.1 && fbm(x / 13, g / 5, seed + 6, 2) > 0.5) return ink('snow', 5.4);
    return ink('fall', 6.4 - 0.13 * face - 2.6 * clamp(b * 0.9 + 0.1) + 1.4 * (vn(x / 4, b * 3, seed + 7) - 0.5) + (Math.abs(b + 0.35) < 0.13 && vn(x / 9, 2, seed + 8) > 0.4 ? 2.6 : 0) - (Math.sin(((x * tip) * c + g * 2 * s + long / 2) / 3.4) < -0.55 ? 0.8 : 0) - (h < 4 ? 1 : 0));
  });
}

// ------------------------------------------------------------------------------------------------ STONE
type Face = { a: number; b: number; c: number; id: number };
/** A BOULDER: flat faces cut round it, snow on what lies back. `split`: the frost has burst it from top to foot, the halves have sunk apart, and in the cleft stands the ice that did it. */
export function boulder(seed: number, wide: number, tall: number, split = 0): Thing {
  const F: Face[] = [{ a: 0.26 * (hash(seed, 1, 3) - 0.5), b: 0.30 + 0.2 * hash(seed, 2, 3), c: tall, id: 0.5 }], n = 8;
  for (let i = 0; i < n; i++) { const w = (i + 0.7 * hash(seed, i, 4)) / n * Math.PI * 2, s = 3.4 + 5.0 * hash(seed, i, 5), R = wide / 2 * (0.80 + 0.24 * hash(seed, i, 6)); F.push({ a: -Math.cos(w) * s, b: -Math.sin(w) * s * 2, c: s * R, id: hash(seed, i, 7) }); }
  for (let i = 0; i < 6; i++) { const w = (i + 0.8 * hash(seed, i, 8)) / 6 * Math.PI * 2, s = 1.0 + 1.3 * hash(seed, i, 9); F.push({ a: -Math.cos(w) * s, b: -Math.sin(w) * s * 2, c: tall * 0.97 + s * wide * (0.10 + 0.26 * hash(seed, i, 10)), id: hash(seed, i, 11) }); }
  const cleft = (g: number, z: number): number => 6 + 0.10 * z * 1 + 3 * (crag(z / 14, 1, seed + 9) - 0.5) * 2 - g * 0.5, wide_ = (z: number): number => split * (0.35 + 0.65 * clamp(z / tall));
  // (each half has fallen away from the cleft: moved aside, tipped outward, one sunk deeper)
  const back = (x: number, g: number): [number, number, number] => { if (!split) return [x, 0, 0]; const m = cleft(g, tall * 0.5), side = x < m ? -1 : 1; return [x - side * split * 0.5, side, side < 0 ? 0 : -tall * 0.17]; };
  const who = (x: number, g: number): number => { const X = back(x, g)[0]; let m = 1e9, k = 0; F.forEach((f, i) => { const v = f.a * X + f.b * g + f.c; if (v < m) { m = v; k = i; } }); return k; };
  const at = (x: number, g: number): number => { const [X, side, sink] = back(x, g), f = F[who(x, g)], v = f.a * X + f.b * g + f.c; if (!split) return v; const m = cleft(g, tall * 0.5), d = Math.abs(x - m); if (d < split * 0.5) return v > 12 ? -1 : 0; return v > 0 ? Math.max(0, v + sink * clamp(v / 20) - side * (x - m) * 0.20 * clamp(v / 20)) : 0; };
  const ice = (x: number, g: number): number => { const f = 0.42 * tall * (0.8 + 0.5 * vn(x / 3, g / 6, seed + 12)) + g * 0.8; return Math.max(3, f); };
  const flat = (x: number, g: number): number => { const f = F[who(x, g)]; return Math.hypot(f.a, f.b / 2); };
  return relief(wide + 40 + split, tall + 34, Math.round(wide * 0.36) + 12, (x, g) => { const v = at(x, g); if (split && v < 0) return ice(x, g); if (v <= 0) return 0; return v + (flat(x, g) < (split ? 1.35 : 1.9) ? 7 * (0.6 + 0.7 * vn(x / 9, g / 5, seed)) * clamp(v / 14) : 0); }, (x, g, h, _sx, _sg, face) => {
    if (split && at(x, g) < 0) return ink('fall', 5.6 - face * 0.10 + 1.8 * (vn(x / 2, g / 9, seed + 13) - 0.5) + (face < 1.5 ? 2.4 : 0));
    const k = who(x, g), f = F[k], s = flat(x, g);
    if (s < (split ? 1.35 : 1.9)) return face < 1 && s < 0.5 ? ink('snow', 6) : face > 6 && h > 8 ? ink('snow', 2.6) : ink('snow', 4.7 - 0.5 * s + f.b * 0.35 + 0.7 * (vn(x / 13, g / 6, seed + 1) - 0.5) * 2);
    const edge = who(x + 1.4, g) !== k || who(x, g - 1) !== k, low = clamp(1 - h / 13);
    // (what looks away from us, at the fall, is bright; toward us it is dark)
    const t = 2.2 - Math.abs(f.b) * 0.22 * (f.b < 0 ? 1 : -1) + (f.id - 0.5) * 1.5 + (edge ? 1.3 : 0) + 0.6 * (crag(x / 9, (h + g) / 13, seed + 2) - 0.5) * 2;
    if (low > 0.35 + 0.4 * vn(x / 11, 1, seed + 3)) return ink('snow', 3.2 - 0.9 * low);
    // (the faces it burst along are fresh, and lit by the ice between)
    const burst = split && Math.abs(x - cleft(g, tall * 0.5)) < split * 0.5 + 3; return ink('rock', t + 1.5 + (burst ? 1.6 : 0));
  });
}

// ------------------------------------------------------------------------------------------------ WOOD
const bark = (seed: number) => (u: number, s: number, x: number, y: number): number => ink('wood', 1.9 - 1.5 * u + 1.3 * (vn(x / 4, y / 9 + s, seed) - 0.5) * 2 - (vn(x / 2.4, y / 17, seed + 1) > 0.72 ? 1.2 : 0));
/** THE BOW OF A SECOND BOAT, standing upright: it went down by the stern, and the lake shut on it. One looks into it: ribs, a bench with snow on it, a plank stove in; the rope of its anchor still goes down through the ice. */
export function prow(): Thing {
  const c = sheet(160, 128, 24), T = 112, W = (h: number): number => 36 * Math.max(0, 1 - Math.max(0, (h - 8) / (T - 8)) ** 2.3) ** 0.62, mid = (h: number): number => 6 + 0.13 * h + 5 * (h / T) ** 2, side = (h: number): number => 17 * Math.max(0, 1 - (h / (T - 3)) ** 1.7) ** 0.8;
  for (let h = -6; h <= T; h++) {
    const m = mid(h), w = W(h), o = side(h);
    // (its left side from without: planks that run up to the stem, each lapping over the next)
    for (let x = Math.floor(m - w - o); x < m - w + 2; x++) { const u = (m - w - x) / Math.max(1, o), n = u * 3.4, k = Math.floor(n), f = n - k; c.put(x, -h, ink('wood', f > 0.80 ? 0 : 1.5 + (f < 0.22 ? 1 : 0) + 0.9 * (hash(k, Math.floor((h + k * 19) / 41), 72) - 0.5) * 2 - ((h + k * 19) % 41 === 0 ? 1.4 : 0) + 0.6 * (vn(h / 19, n, 74) - 0.5))); }
    // (within: planks on both sides of the keel, ribs across, deeper and darker toward the middle)
    for (let x = Math.floor(m - w); x <= m + w; x++) {
      const u = (x - m) / Math.max(1, w), a = Math.abs(u), rim = w - Math.abs(x - m) < 4.6 || h > T - 7; if (a > 1) continue;
      const rib = ((h + 13 * a * a + 60) % 19), n = a * 4.3, seam = n - Math.floor(n) < 0.13;
      let v = (u < 0 ? 0.5 : 1.7) + 0.9 * a + 0.5 * (vn(h / 17, n * 2 + (u < 0 ? 9 : 0), 73) - 0.5) * 2; if (seam) v = 0; if (rib < 4.4) v = (u < 0 ? 1.8 : 3.0) - (rib < 1.1 ? 1.6 : 0) + (rib > 3.3 ? 0.8 : 0); if (Math.abs(x - m) < 2.3) v = x < m ? 2.9 : 1.2;
      // (the plank that is gone: one sees through it)
      const hx = (x - m - w * 0.56) / (6 + 2 * vn(h / 4, 1, 75)), hy = (h - 63) / (12 + 6 * vn(x / 3, 2, 75)); let q = ink('wood', v); if (hx * hx + hy * hy < 1) q = hx < -0.6 ? ink('wood', 3.8) : ink('snow', 1.4);
      if (rim) q = ink('wood', (u < 0 ? 3.3 : 4.2) - (w - Math.abs(x - m) > 3.4 ? 1.6 : 0));
      c.put(x, -h, q);
    }
  }
  // (the bench, one end of it broken off, snow on it)
  for (const [h, from, to] of [[36, -1, 0.99], [80, -1, 0.35]] as const) { const m = mid(h), w = W(h) - 3; for (let x = Math.round(m + from * w); x < m + to * w; x++) { const n = 5 * Math.sin(Math.PI * clamp((x - m + w) / (2 * w))) ** 0.5 * (0.6 + 0.7 * vn(x / 9, h, 76)); for (let q = 0; q < 8; q++) c.put(x, -h + q, ink('wood', q < 2 ? 4 : q > 6 ? 0 : 2.6)); for (let q = 0; q < n; q++) c.put(x, -h - q - 1, ink('snow', q > n - 1.7 ? 6 : 4.2)); } drips(c, m - w + 4, -h + 8, m + to * w - 3, -h + 8, 15, 330 + h); }
  // (its stem, a ring in it; the rope hangs from the ring, iced, and goes under)
  limb(c, [[mid(T - 9), -T + 9, 3.6], [mid(T), -T - 7, 3.2]], (u) => ink('wood', u < 0 ? 4 : 1.6));
  const rx = mid(96) - W(96) - 7; for (let a = 0; a < 6.3; a += 0.12) c.put(rx + 4.2 * Math.cos(a), -91 + 5 * Math.sin(a), ink('rock', 5));
  const rope: Knot[] = []; for (let i = 0; i <= 14; i++) { const s = i / 14; rope.push([rx - 44 * s, -88 + 94 * s ** 1.35, 1.5]); } limb(c, rope, (u, s) => (u < 0 ? ink('snow', 5.6) : ink('wood', s * 90 % 4 < 1.5 ? 1 : 3.4)));
  for (let i = 2; i < 13; i++) drips(c, rope[i][0] - 1, rope[i][1] + 2, rope[i][0] + 3, rope[i][1] + 2, 14, 300 + i);
  // (snow on the rims that look up)
  for (let h = 30; h < T; h++) { const m = mid(h), w = W(h), o = side(h), n = 1 + 4 * step(40, 100, h) * (0.5 + vn(h / 9, 5, 76)); for (let q = 0; q < n; q++) { c.put(m - w - o - q * 0.4, -h - q, ink('snow', q > n - 1.6 ? 6 : 4.4)); c.put(m + w + q * 0.4, -h - q, ink('snow', q > n - 1.6 ? 6.4 : 4.8)); } }
  for (let x = -6; x < 7; x++) for (let q = 0; q < 6 - Math.abs(x) * 0.6; q++) c.put(mid(T) + x, -T - 8 - q, ink('snow', q > 3 ? 6 : 4.6));
  foot(c, 6, 4, 54, 21, 77); foot(c, -32, 9, 26, 10, 78);
  return c;
}
/** A FALLEN FIR: the storm threw it, its roots stand up with the earth in them, its trunk lies away from the wind, half under. */
export function rootplate(): Thing {
  const c = sheet(260, 104, 34), mid: Knot = [-6, -40, 0];
  // (the trunk, going off to the right; stubs, and boughs that still carry needles)
  const trunk: Knot[] = [[-2, -30, 11], [40, -22, 9], [84, -12, 7], [122, -3, 4.4]];
  for (const [x, y, dx, dy, s] of [[34, -30, 12, -26, 1], [58, -22, -9, -20, 2], [76, -18, 14, -17, 3], [98, -11, 6, -15, 4], [50, -14, 14, 15, 5], [88, -6, 13, 10, 6]] as const) {
    limb(c, [[x, y, 2.6], [x + dx * 0.6, y + dy * 0.7, 1.8], [x + dx, y + dy, 0.9]], bark(s + 80));
    if (s === 1 || s === 3 || s > 4) for (let q = 0; q < 26; q++) { const u = 0.3 + 0.7 * hash(q, s, 81), l = 5 + 8 * hash(q, s, 82), w = q % 2 ? 1 : -1; for (let e = 0; e < l; e++) c.put(x + dx * u + w * e * 0.8, y + dy * u + e * 0.62, ink(e < 2 && dy < 0 ? 'snow' : 'fir', e < 2 && dy < 0 ? 4.4 : 1 + 2 * (e / l))); }
  }
  limb(c, trunk, bark(83));
  for (let x = 8; x < 126; x++) { const i = x < 40 ? 0 : x < 84 ? 1 : 2, [ax, ay, ar] = trunk[i], [bx, by, br] = trunk[i + 1], u = (x - ax) / (bx - ax), y = mix(ay, by, u) - mix(ar, br, u), n = 3 + 5 * vn(x / 17, 1, 84) + 2 * vn(x / 5, 2, 84); for (let q = -2; q < n; q++) c.put(x, y - q + 1, ink('snow', q > n - 1.8 ? 5.9 : q < 0 ? 2.8 : 4.1)); }
  // (the plate of roots: earth and stones, roots out of it on every side, crooked, thinner and thinner)
  for (let i = 0; i < 19; i++) {
    const a = -Math.PI * (0.03 + 0.95 * (i + 0.5 * hash(i, 1, 85)) / 19) + (i > 15 ? Math.PI * 1.16 : 0), long = 34 + 27 * hash(i, 2, 85), k: Knot[] = []; let x = mid[0] + 10 * Math.cos(a), y = mid[1] + 13 * Math.sin(a), d = a;
    for (let q = 0; q <= 6; q++) { k.push([x, y, (5.6 - q * 0.85) * (0.7 + 0.5 * hash(i, 3, 85))]); d += (hash(i, q, 86) - 0.5) * 1.1; x += Math.cos(d) * long / 7 * 0.86; y += Math.sin(d) * long / 7; }
    limb(c, k, (u, s, X, Y) => ink('wood', 1.8 - 1.6 * u + (s > 0.6 ? 0.6 : 0) + 0.8 * (vn(X / 5, Y / 5, 87) - 0.5)));
    if (Math.sin(a) < -0.25) for (let q = 1; q < 5; q++) { const [kx, ky, kr] = k[q]; if (hash(i, q, 88) > 0.36) for (let e = -4; e <= 4; e++) for (let z = 0; z < 3.4 - Math.abs(e) * 0.7; z++) c.put(kx + e, ky - kr - z + 0.5, ink('snow', z > 1.4 ? 5.8 : 4.3)); }
    else if (Math.abs(Math.cos(a)) > 0.8) { const [kx, ky, kr] = k[4]; drips(c, kx - 4, ky + kr, kx + 4, ky + kr, 12, 400 + i); }
  }
  for (let y = -30; y <= 31; y++) for (let x = -23; x <= 23; x++) { const e = (x / (19 + 5 * vn(y / 7, 1, 89))) ** 2 + (y / (25 + 6 * vn(x / 7, 2, 89))) ** 2; if (e > 1) continue; const st = crag(x / 7, y / 6, 90); c.put(mid[0] + x, mid[1] + y, st > 0.80 && e < 0.8 ? ink('rock', 3.2 + (y < 0 ? 0.9 : 0)) : ink('wood', 1.1 + 1.5 * (st - 0.4) - 0.9 * e - (y > 8 ? 0.6 : 0) + (e > 0.75 && y < 0 ? 1.2 : 0))); }
  foot(c, -8, 6, 46, 20, 91); foot(c, 74, 12, 62, 11, 92);
  return c;
}
/** THE POSTS OF A LANDING STAGE, ice on their ropes; somebody's line is still in the water. */
export function stage(): Thing {
  const c = sheet(170, 112, 32), post = (x: number, y: number, h: number, r: number, lean: number, s: number): void => {
    limb(c, [[x, y, r], [x + lean, y - h, r - 0.6]], (u, q, X, Y) => ink('wood', (u < -0.62 ? 3.9 : 2.1 - 1.7 * u) + 1.1 * (vn(X / 2.6, Y / 15, s) - 0.5) * 2 - (Math.abs(q - 0.55) < 0.02 ? 1.4 : 0)));
    for (let e = -r - 2; e <= r + 2; e++) for (let q = 0; q < (r * 1.1 + 2) * Math.sqrt(1 - (e / (r + 2.4)) ** 2); q++) c.put(x + lean + e, y - h - q + 2, ink('snow', q > r ? 6 : 4.2 + (e < 0 ? 0.6 : 0)));
    // (a collar of ice where the lake holds it)
    for (let e = -r - 5; e <= r + 5; e++) for (let q = 0; q < (9 + 6 * hash(s, e + 40, 65)) * (1 - (e / (r + 6)) ** 2); q++) c.put(x + e, y + 3 - q, ink('fall', 3.6 + (e < -r ? 2.6 : 0) + (q > 7 ? 2 : 0) + 1.5 * (vn(e / 2, q / 5, s) - 0.5)));
  };
  // back row; what is left of its beam and planks; front row
  post(-44, -18, 54, 4.6, -3, 101); post(2, -22, 66, 4.8, 2, 102); post(46, -16, 44, 4.4, 9, 103);
  limb(c, [[-52, -52, 3], [10, -58, 3]], (u, _s, X) => ink('wood', u < -0.2 ? 3.3 : 1.2 + 0.7 * (vn(X / 11, 1, 104) - 0.5)));
  for (const [x, y, dx, dy, s] of [[-46, -56, 25, 24, 1], [-33, -58, 24, 23, 2], [-19, -59, 27, 27, 3], [-3, -60, 13, 12, 4]] as const) { limb(c, [[x, y, 4.8], [x + dx, y + dy, 4.8]], (u, q, X, Y) => (u < -0.86 ? ink('snow', 5) : vn(X / 9, Y / 9, 105 + s) > 0.40 + 0.3 * q ? ink('snow', 4.4 + 0.8 * vn(X / 7, Y / 6, 106)) : ink('wood', 2.7 - 1.1 * u + (s === 4 && q > 0.8 ? -1.5 : 0)))); drips(c, x + dx - 3, y + dy + 4, x + dx + 5, y + dy + 4, 15, 500 + s); }
  post(-26, 8, 46, 5.4, -2, 107); post(22, 12, 78, 5.6, 4, 108); post(54, 6, 30, 5, -5, 109);
  // (ropes from post to post, sagging under their ice)
  for (const [ax, ay, bx, by, sag, s] of [[-28, -32, 25, -52, 21, 1], [25, -50, 50, -20, 14, 2], [4, -78, 25, -58, 9, 3], [-47, -60, -28, -34, 9, 4]] as const) {
    const k: Knot[] = []; for (let i = 0; i <= 14; i++) { const u = i / 14; k.push([mix(ax, bx, u), mix(ay, by, u) + sag * 4 * u * (1 - u), 1.7]); }
    limb(c, k, (u, q, X) => (u < -0.1 ? ink('snow', 5.2) : Math.round(X * 0.9 + q * 9) % 4 === 0 ? ink('wood', 0.6) : ink('wood', 3))); for (let i = 1; i < 14; i++) drips(c, k[i][0] - 2, k[i][1] + 1, k[i][0] + 2, k[i][1] + 1, 17 * Math.sin(Math.PI * i / 14) + 3, 520 + s * 20 + i);
  }
  for (const [x, y] of [[-28, -31], [25, -51], [50, -20]] as const) for (let q = 0; q < 6; q++) for (let e = -6; e <= 6; e++) c.put(x + e, y + q, ink('wood', q % 2 ? 1 : 3.6 - (e > 2 ? 1.6 : 0)));
  // (the rod, leaning on the tall post, its line down into a hole long frozen over)
  limb(c, [[40, 14, 1.5], [18, -62, 1], [3, -100, 0.6]], (u) => ink('wood', u < 0 ? 4 : 2)); for (let y = -100; y < 20; y++) { const u = (y + 100) / 120; if (y % 5 || y > 0) c.put(3 - 6 * u + 3 * Math.sin(u * 3), y, ink('snow', 5)); }
  for (let a = -9; a <= 9; a++) for (let b = -4; b <= 4; b++) if ((a / 9) ** 2 + (b / 4) ** 2 < 1) c.put(-2 + a, 22 + b, (a / 7) ** 2 + (b / 2.8) ** 2 < 1 ? ink('ice', b < -1 ? 2 : 5) : ink('snow', 6));
  foot(c, -34, 11, 22, 8, 110); foot(c, 24, 15, 24, 9, 111); foot(c, 54, 9, 18, 7, 112);
  return c;
}
/** THE OLD ROWING BOAT, frozen in up to its rim, its oars still out. */
export function boat(): Thing {
  const c = Math.cos(-0.34), s = Math.sin(-0.34), L = 78, half = (u: number): number => (u > 0.96 || u < -1 ? -1 : 25 * (u < -0.55 ? 0.80 + 0.2 * (u + 1) / 0.45 : u < 0.1 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.1) / 0.9) ** 2.1))));
  const oar = (x: number, g: number, side: number): number => { // (from its lock out over the ice, down to its blade)
    const y = g * 2, a = x * c + y * s - (side > 0 ? 4 : -2), b = (-x * s + y * c) * side, o = side > 0 ? 0.42 : 0.18, u = a * Math.sin(o) + b * Math.cos(o), v = a * Math.cos(o) - b * Math.sin(o);
    if (u < -16 || u > 104) return 0; const w = u > 76 ? 5.5 - 0.02 * (u - 88) ** 2 : 1.9; return Math.abs(v) < w ? Math.max(1.6, 10 - 0.1 * (u + 4)) : 0; };
  const hull = (x: number, g: number): [number, number] => {
    const y = g * 2, a = x * c + y * s, b = -x * s + y * c, u = a / L, w = half(u); if (w < 0 || Math.abs(b) > w) return [0, 0];
    const rim = 6 + 6 * Math.max(0, u) ** 2 + 2 * Math.max(0, -u), in_ = w - Math.abs(b);
    if (in_ < 4.2 || u < -0.945) return [rim, 1];
    for (const k of [-0.62, -0.08, 0.42]) if (Math.abs(u - k) < 0.075) return [rim - 2.5, 2];
    // (the snow that blew in lies at its lee end)
    const snow = 6 * step(-0.1, 0.75, u + 0.25 * (vn(b / 9, a / 14, 7) - 0.5)) + 4 * vn(a / 13, b / 11, 8) - 1.5; return snow > 2 ? [Math.max(1, snow), 3] : [1, 4]; };
  return relief(300, 90, 86, (x, g) => { const q = hull(x, g); return Math.max(q[0], oar(x, g, 1), oar(x, g, -1)); }, (x, g, h, _sx, _sg, face) => {
    const q = hull(x, g), o = Math.max(oar(x, g, 1), oar(x, g, -1)), y = g * 2, a = x * c + y * s, b = -x * s + y * c;
    if (q[0] === 0 && o === 0) return ink('snow', 3);
    if (o > q[0]) return face < 1 ? ink('snow', 4.6) : ink('wood', face < 3 ? 3.4 : 1);
    if (q[1] === 1) return face < 1 && vn(a / 17, b / 20, 9) > 0.36 ? ink('snow', 5.4) : face < 2 ? ink('wood', 4) : ink('wood', (face % 5 === 4 ? 0.4 : 2.3) + 0.8 * (vn(a / 24, face / 5, 10) - 0.5));
    if (q[1] === 2) return face < 1 ? ink('snow', 4.4) : ink('wood', face < 4 ? 3.1 : 0.6);
    if (q[1] === 3) return ink('snow', 3.0 + 0.9 * vn(a / 11, b / 9, 12) - (h > 5 ? 0 : 0.5));
    return ink('wood', Math.abs(((b + 40) % 8) - 4) < 0.7 ? 0 : 0.9 + 0.5 * vn(a / 20, b / 6, 11));
  });
}

// ------------------------------------------------------------------------------------------------ THE FIRS
interface Fir { /** how far its top hangs over */ bow?: number; /** the whole of it leans, by so much of its height */ lean?: number; /** snapped off so far up */ snap?: number; /** dead: no needles, stubs of boughs */ bare?: boolean; /** standing in snow so far up */ deep?: number; /** how wide, against a young one */ wide?: number; /** boughs torn away, one in so many */ torn?: number; dx?: number }
/** Draws a fir on `c`, its foot at `dx`. */
function grow(c: Sheet, seed: number, tall: number, o: Fir): void {
  const bow = o.bow ?? 0, wide = o.wide ?? 1, X0 = o.dx ?? 0, end = tall * (o.snap ?? 1), from = tall * (o.deep ?? 0), lean = (H: number): number => X0 + (o.lean ?? 0) * H + bow * (H / tall) ** 2.6, dip = (H: number): number => from + Math.abs(bow) * 0.55 * Math.max(0, H / tall - 0.62) ** 1.5 * 2.6 + Math.abs(o.lean ?? 0) * H * 0.2, thick = (H: number): number => (1.3 + tall * 0.026 * (1 - H / tall)) * (0.6 + 0.4 * wide);
  const k: Knot[] = []; for (let i = 0; i <= 12; i++) { const H = mix(from, end, i / 12); k.push([lean(H) + (o.bare ? 3 * (hash(seed, i, 28) - 0.5) * 2 : 0), -H + dip(H), thick(H)]); } limb(c, k, (u, s, x, y) => ink('wood', (o.bare ? 2.3 : 1.2) + 1.2 * u + 0.9 * (vn(x / 3, y / 13 + s, seed + 3) - 0.5) * 2 + (u > 0.6 ? 0.9 : 0)));
  if (o.snap) { // (its top gone, the splinters stand)
    const x0 = lean(end), y0 = -end + dip(end), r = thick(end); for (let e = -r; e <= r; e++) { const n = 3 + 17 * hash(seed, Math.round(e / 1.4) + 30, 29) * (1 - Math.abs(e) / (r + 2)) + (e > 0 ? 5 : 0); for (let q = 0; q < n; q++) c.put(x0 + e + q * 0.08, y0 - q, ink('wood', q > n - 3 ? 4 : 3 + (e > 0 ? 0.6 : -0.6))); }
    for (let q = 0; q < 7; q++) for (let e = -r - 1; e < r * 0.2; e++) if (q < 4 + 2 * Math.sin(e)) c.put(x0 + e, y0 - q + 1, ink('snow', q > 3 ? 5.8 : 4.2));
  }
  if (o.bare) {
    const n = Math.round(tall / 9); for (let i = 0; i < n; i++) { const H = tall * (0.16 + 0.80 * i / n); if (H > end || H < from) continue; const w = i % 2 ? 1 : -1, l = tall * 0.24 * (1 - H / tall) ** 0.7 * (0.25 + 0.95 * hash(seed, i, 31)), x = lean(H), y = -H + dip(H), rise = -l * (0.1 + 0.3 * hash(seed, i, 32)), p: Knot[] = [[x, y, 2.4], [x + w * l * 0.5, y + rise + l * 0.16, 1.7], [x + w * l, y + rise * 0.4 + l * 0.34, 0.7]]; limb(c, p, (u) => ink(u < -0.35 ? 'snow' : 'wood', u < -0.35 ? 5 : 1.8 - u)); if (l > 14) { const [mx, my] = p[1]; limb(c, [[mx, my, 1.2], [mx + w * l * 0.26, my + l * 0.34, 0.6]], () => ink('wood', 1.4)); } if (hash(seed, i, 33) > 0.5) drips(c, x + w * l * 0.3, y + rise * 0.6 + l * 0.12, x + w * l * 0.8, y + rise * 0.5 + l * 0.3, 10, seed * 40 + i); }
    return;
  }
  // (whorl over whorl of boughs, each bent down by a thick load; the lower ones first, so that the upper hang over them)
  const tiers = Math.round(tall / (15 + 3 * wide));
  for (let i = 0; i < tiers; i++) {
    const H = tall * (0.15 + 0.83 * (i / tiers) ** 0.9); if (H > end - (o.snap ? 34 : 6) || H < from - 8 || (wide > 1.2 && hash(seed, i, 35) < 0.16)) continue;
    const q0 = 1 - H / tall, W = (tall * 0.30 * q0 ** 0.8 + 6) * (0.78 + 0.44 * hash(seed, i, 21)) * wide, cx = lean(H), cy = -H + dip(H), n = 5 + Math.round(W / 14);
    const all = Array.from({ length: n }, (_, j) => { const a = ((j + 0.8 * hash(seed + i, j, 22)) / n) * Math.PI * 2; return { a, z: Math.sin(a), j }; }).sort((p, q) => p.z - q.z);
    for (const { a, z, j } of all) {
      if (o.torn && hash(seed + i, j, 34) < o.torn) { if (z > -0.3) limb(c, [[cx, cy, 2.6], [cx + Math.cos(a) * W * 0.3, cy + z * W * 0.12 + 5, 1.3]], (u) => ink(u < -0.3 ? 'snow' : 'wood', u < -0.3 ? 4.4 : 1.6)); continue; }
      const len = W * (0.70 + 0.5 * hash(seed + i, j, 23)), dx = Math.cos(a) * len, dg = z * len * 0.40, fall = len * (0.36 + 0.40 * hash(seed + i, j, 24)) * (wide > 1.2 ? 0.72 : 1), load = 0.55 + 0.75 * hash(seed + i, j, 25), m = Math.max(4, Math.ceil(Math.abs(dx) + Math.abs(dg) + fall) + 2), blob = 0.30 + 0.45 * hash(seed + i, j, 27);
      const way = (u: number): [number, number] => [cx + dx * u, cy + dg * u + fall * u ** (wide > 1.2 ? 2.3 : 1.6)];
      for (let q = 0; q <= m; q++) { const u = q / m, [x, y] = way(u), need = 3.5 + (3.5 + 5 * hash(Math.round(x / 2), i + j, 26)) * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2)) ** 0.6 * Math.sqrt(wide); for (let e = 0; e < need; e++) c.put(x, y + e, ink('fir', (z > 0 ? 1.7 : 0.8) + (e > need - 1.7 ? 1 : 0) - (e < 3 ? 1 : 0))); }
      // (the load: one long heap, thickest where the bough bends)
      for (let q = 0; q <= m; q++) { const u = q / m, [x, y] = way(u), s = Math.min(10 + 4 * (wide - 1), W * 0.3) * load * (Math.exp(-(((u - blob) / 0.34) ** 2)) + 0.2) * (u > 0.93 ? 0.4 : 1); for (let e = -1; e < s; e++) c.put(x, y - e + 1, ink('snow', e < s * 0.34 ? 2.2 + (z > 0 ? 0.5 : 0) : e > s - 1.4 ? 5.6 : 3.6 + (z > 0 ? 0.6 : 0))); }
    }
  }
  if (!o.snap) for (let q = 0; q < 9; q++) for (let e = -1 - q * 0.2; e <= 1 + q * 0.2; e++) c.put(lean(tall) + e, -tall * 0.985 + dip(tall * 0.985) - 3 + q, ink('snow', e > 0 ? 3.6 : 5));
}
function fir(seed: number, tall: number, o: Fir = {}, two?: readonly [number, number, Fir]): Thing {
  const c = sheet(Math.round(tall * 0.9 * (o.wide ?? 1) + Math.abs(o.bow ?? 0) * 2 + Math.abs(o.lean ?? 0) * tall * 2 + (two ? 60 : 0)) | 1, Math.round(tall * (1 - (o.deep ?? 0))) + 16, 20);
  if (two) grow(c, two[0], two[1], two[2]); grow(c, seed, tall, o);
  if (o.deep) foot(c, 0, 6, Math.round(tall * 0.26), Math.round(tall * 0.17), seed); else foot(c, o.dx ?? 0, 2, Math.round(9 + tall * 0.05), 7, seed);
  return c;
}

// ------------------------------------------------------------------------------------------------ THE HALL, LAID
export interface Put { k: string; x: number; g: number }
export const KINDS: Readonly<Record<string, () => Thing>> = {
  prow, split: () => boulder(27, 90, 64, 12), rootplate, ridge, stage, boat, small1: () => boulder(41, 52, 26), small2: () => boulder(46, 66, 32),
  whole1: () => fir(1, 172), whole2: () => fir(4, 128, { bow: 9 }), bowed: () => fir(3, 186, { bow: -40 }), snapped: () => fir(12, 224, { snap: 0.56, wide: 1.1 }), leaning: () => fir(9, 168, { lean: 0.30, torn: 0.12 }), dead: () => fir(17, 178, { bare: true, lean: -0.05 }), dead2: () => fir(23, 132, { bare: true, snap: 0.8, lean: 0.12 }),
  twins: () => fir(6, 176, { dx: 15, lean: 0.07 }, [14, 150, { dx: -13, lean: -0.10 }]), buried: () => fir(19, 170, { deep: 0.46 }), buried2: () => fir(26, 120, { deep: 0.4, lean: 0.12 }), old: () => fir(31, 318, { wide: 1.36, torn: 0.24, lean: -0.03 }), young: () => fir(8, 78), young2: () => fir(11, 58, { bow: 7 }),
};
/** The icicles at the fall's foot: they are part of the ground. */
export const FALLEN: readonly (readonly [() => Thing, number, number])[] = [[() => icicle(5, 88, 10, -0.34, 1), -128, -240], [() => icicle(3, 142, 15, 0.42, -1), -212, -226], [() => icicle(14, 50, 7, -0.5, 1), -150, -215], [() => icicle(9, 122, 13, 0.10, 1), 214, -238], [() => icicle(11, 64, 9, 0.85, -1), 156, -219]];
export const THINGS: readonly Put[] = ((): Put[] => {
  const out: Put[] = [...LEES, { k: 'boat', x: 452, g: 24 }, { k: 'small1', x: -470, g: -118 }, { k: 'small2', x: 560, g: -96 }, { k: 'small2', x: -640, g: 40 }, { k: 'small1', x: 330, g: 236 }];
  // GROUPS, each made up of its own, with open snow between them: [where, how far from the rock's foot, or (`bank`) from the near bank, who stands in it: kind, x, g]
  type Group = readonly [number, 'rock' | 'bank', number, readonly (readonly [string, number, number])[]];
  const G: readonly Group[] = [
    [-412, 'rock', 20, [['young', -34, 14], ['dead2', 22, 0], ['buried2', 64, 22]]],
    [-560, 'rock', 18, [['old', -18, 0], ['whole2', 74, 26], ['young', -96, 40], ['young2', 30, 46]]],
    [-792, 'rock', 22, [['twins', 0, 0], ['snapped', 92, 6], ['buried', -88, 30], ['whole1', -150, 4]]],
    [-1050, 'rock', 20, [['whole1', 0, 0], ['leaning', 92, 26], ['bowed', -110, 8], ['dead', 44, 48], ['whole2', -60, 60]]],
    [-1300, 'rock', 24, [['old', 0, 0], ['twins', 110, 34], ['whole1', -90, 40]]],
    [430, 'rock', 20, [['snapped', 40, 0], ['young2', -20, 22], ['buried2', 92, 26]]],
    [640, 'rock', 22, [['twins', 0, 4], ['dead', 80, 0], ['young', 40, 42]]],
    [850, 'rock', 20, [['old', 30, 0], ['bowed', -70, 22], ['buried', 116, 38], ['young', -20, 54]]],
    [1110, 'rock', 22, [['whole1', 0, 0], ['leaning', -96, 18], ['whole2', 70, 32], ['snapped', 140, 10]]],
    [1330, 'rock', 22, [['old', 0, 0], ['twins', -100, 40]]],
    // (the near bank: low before the middle, tall at both sides)
    [-960, 'bank', 60, [['old', 0, 0], ['leaning', 120, 20], ['whole2', -90, 40]]], [-690, 'bank', 66, [['dead', 0, 0], ['buried', 74, 30], ['whole1', -96, 34]]], [-452, 'bank', 86, [['snapped', 0, 30], ['young', 62, 0], ['young2', 96, 26]]], [-236, 'bank', 88, [['young2', 0, 0], ['buried2', -46, 34]]],
    [168, 'bank', 92, [['young', 0, 10], ['young2', 38, 0]]], [430, 'bank', 82, [['twins', 34, 46], ['young', -30, 6]]], [688, 'bank', 60, [['leaning', 0, 0], ['buried', 116, 34], ['young', -52, 30]]], [964, 'bank', 56, [['old', 20, 0], ['whole1', -84, 26], ['dead2', 116, 10]]],
  ];
  for (const [x, by, d, who] of G) for (const [k, dx, dg] of who) out.push({ k, x: x + dx, g: Math.round((by === 'rock' ? footOf(x + dx) : bankOf(x + dx)) + d + dg) });
  // (behind them, out in the dark: a loose row, so that the hall has an end)
  for (let i = 0, x = -1390; x < 1400; i++, x += 74 + 92 * hash(i, 1, 92)) { const mid = Math.abs(x) < 430; if (hash(i, 4, 92) > 0.2) out.push({ k: (mid ? ['young', 'whole2', 'buried2', 'dead2'] : ['whole1', 'bowed', 'whole2', 'dead', 'twins'])[Math.floor(hash(i, 3, 91) * (mid ? 4 : 5))], x: Math.round(x), g: Math.round(bankOf(x) + (mid ? 206 : 140) + 60 * hash(i, 6, 92)) }); }
  return out;
})();
