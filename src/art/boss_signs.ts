// WHAT THE FINISHED BOSSES' SIGNS ARE MADE OF (godot/scripts/boss_signs.gd and what stands beside it): the shade of a flung rat, paws spread, and of a swan on the wing; grass laid flat;
// a hoof's print of pale light; what rolls ahead of the Rat King; feathers in the grass. All of it lies on the floor, seen as the floor is (x the floor's x, y its y, a tile 64 by
// 32 dots), a dot at a time, no soft edge. Baked by tools/boss_signs_bake.ts.
import { Px } from '../engine/px';
import { hash } from './kit';

export interface Pic { px: Px; ax: number; ay: number }
type RGB = readonly [number, number, number];
type V = readonly [number, number];
const TAU = Math.PI * 2;
export const WAYS = 16;
const hex = (c: string): RGB => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as RGB;

/** Each dot of a piece of floor `r` tiles about its middle, told where it is along the way `w` (of 16) and to its left; `f` says its colour, or nothing. */
function lie(r: number, w: number, f: (x: number, y: number, sx: number, sy: number) => readonly [RGB, number] | null, grain = 2): Pic {
  const hw = Math.ceil((r * 45.25) / 2) * 2, hh = Math.ceil(hw / 4) * 2, W = hw * 2 + grain, H = hh * 2 + grain, px = new Px(W, H), a = (w / WAYS) * TAU, c = Math.cos(a), s = Math.sin(a);
  for (let y = 0; y < H; y += grain) for (let x = 0; x < W; x += grain) {
    const X = x - hw + grain / 2, Y = y - hh + grain / 2, u = (X / 32 + Y / 16) / 2, v = (Y / 16 - X / 32) / 2, q = f(u * c + v * s, v * c - u * s, X, Y);
    if (!q) continue;
    for (let j = 0; j < grain; j++) for (let i = 0; i < grain; i++) { const o = ((y + j) * W + x + i) * 4; px.d[o] = q[0][0]; px.d[o + 1] = q[0][1]; px.d[o + 2] = q[0][2]; px.d[o + 3] = q[1]; }
  }
  return { px, ax: hw, ay: hh };
}
/** How far (x, y) is from the rod `a` to `b`, `ra` thick at the one end and `rb` at the other; less than nothing inside it. */
const rod = (x: number, y: number, a: V, b: V, ra: number, rb: number): number => {
  const dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / Math.max(1e-6, dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u) - (ra + (rb - ra) * u);
};
const chain = (x: number, y: number, P: readonly V[], ra: number, rb: number): number => { let d = 9; for (let i = 1; i < P.length; i++) d = Math.min(d, rod(x, y, P[i - 1], P[i], ra + ((rb - ra) * (i - 1)) / (P.length - 1), ra + ((rb - ra) * i) / (P.length - 1))); return d; };

const SHADE = hex('#0c0716');
/** THE SHADE OF A RAT IN THE AIR, seen from right over it: snout, two round ears, all four paws flung out with their toes, the tail; it kicks (`f` of 4). About a tile and a half long. */
export const RAT_KICKS = 4;
export function paintRat(w: number, f: number): Pic {
  const k = (f / RAT_KICKS) * TAU, wag = Math.sin(k), kick = Math.cos(k), bend = 0.07 * wag;
  const paws: [V, V, V][] = [];
  for (const s of [1, -1]) {
    const q = kick * s;
    paws.push([[0.1, 0.16 * s], [0.13 + 0.05 * q, 0.37 * s], [0.30 + 0.1 * q, 0.47 * s]]);
    paws.push([[-0.3, 0.2 * s], [-0.38 - 0.05 * q, 0.42 * s], [-0.55 - 0.1 * q, 0.46 * s]]);
  }
  const tail: V[] = Array.from({ length: 8 }, (_, i) => { const u = i / 7; return [-0.45 - 0.68 * u, bend + 0.2 * Math.sin(u * 4.8 + k) * u] as V; });
  return lie(1.7, w, (X, Y) => {
    // (a fifth larger than life: it is near the floor, and a shade is read by its ends)
    const x = X / 1.22, y = Y / 1.22, by = y - bend * Math.max(0, -x * 1.5);
    // (haunches, ribs, neck; the head comes to a point)
    let d = Math.min(rod(x, by, [-0.24, 0], [-0.06, 0], 0.32, 0.27), rod(x, by, [-0.06, 0], [0.24, 0.02 * wag], 0.25, 0.14), rod(x, by, [0.36, 0.02 * wag], [0.74, 0.05 * wag], 0.14, 0.022));
    for (const s of [1, -1]) d = Math.min(d, Math.hypot(x - 0.31, by - 0.215 * s) - 0.12);
    for (const [a, b, c] of paws) {
      d = Math.min(d, rod(x, y, a, b, 0.11, 0.062), rod(x, y, b, c, 0.062, 0.05));
      const out = Math.atan2(c[1] - b[1], c[0] - b[0]);
      for (const t of [-0.8, 0, 0.8]) d = Math.min(d, rod(x, y, c, [c[0] + 0.13 * Math.cos(out + t), c[1] + 0.13 * Math.sin(out + t)], 0.034, 0.02));
    }
    d = Math.min(d, chain(x, y, tail, 0.055, 0.024));
    return d < 0 ? [SHADE, 255] : null;
  }, 1);
}

/** THE SHADE OF A SWAN ON THE WING: the long neck out before it, the wings broad and fingered at their ends, down (`f` 0), level, up. */
export const SWAN_BEATS = 3;
export function paintSwan(w: number, f: number): Pic {
  const fold = [0.8, 1, 0.9][f], back = [0.34, 0.16, 0.05][f];
  return lie(1.75, w, (x, y) => {
    const s = Math.sign(y) || 1, a = Math.abs(y) / fold;
    let d = Math.min(rod(x, y, [-0.42, 0], [0.2, 0], 0.14, 0.19), chain(x, y, [[0.25, 0], [0.62, 0.05], [0.95, -0.02], [1.2, 0.01]], 0.1, 0.058), rod(x, y, [1.2, 0.01], [1.42, 0.02], 0.07, 0.022), rod(x, y, [-0.42, 0], [-0.78, 0], 0.12, 0.2));
    // (a wing: out and forward to its wrist, then swept back to a point; broad by the body; its hind edge in feathers, the last of them apart)
    if (a < 1.55) {
      const lead = a < 0.62 ? 0.16 + 0.26 * Math.sin((a / 0.62) * 1.57) : 0.42 - (0.34 + back) * ((a - 0.62) / 0.93) ** 1.6, deep = 0.5 * (1 - (a / 1.62) ** 2.2) + 0.05, q = a * 9.5 + (s > 0 ? 0 : 0.35), saw = 0.13 * (q % 1) * (0.5 + 0.8 * a);
      if (x < lead && x > lead - deep + saw && !(a > 1.02 && q % 1 > 0.74 && x < lead - 0.1)) d = -1;
    }
    return d < 0 ? [SHADE, 255] : null;
  }, 1);
}

const LAWN: RGB[] = [[20, 32, 52], [27, 45, 65], [37, 60, 76], [51, 77, 84], [68, 95, 86], [90, 111, 92], [116, 131, 97], [152, 157, 102], [206, 197, 130], [238, 228, 176]];
/** GRASS LAID FLAT the way `w`: a handful of long blades out of one root, pressed over side by side, dark where they part, the light lying along their backs; `kind` of 5, none like
 * the next. `f` 1: it has only begun to go over, short, its tips up. */
export const TUFTS = 5;
export function paintTuft(w: number, kind: number, f: number): Pic {
  const n = 6 + (kind % 3), a = (w / WAYS) * TAU, dir: V = [(Math.cos(a) - Math.sin(a)) * 32, (Math.cos(a) + Math.sin(a)) * 16], side: V = [(-Math.sin(a) - Math.cos(a)) * 32, (Math.cos(a) - Math.sin(a)) * 16];
  const W = 121, H = 81, cx = 60, cy = 44, px = new Px(W, H);
  const put = (x: number, y: number, c: RGB): void => { const X = Math.round(x), Y = Math.round(y); if (X < 0 || Y < 0 || X >= W || Y >= H) return; const o = (Y * W + X) * 4; px.d[o] = c[0]; px.d[o + 1] = c[1]; px.d[o + 2] = c[2]; px.d[o + 3] = 255; };
  const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => hash(p, kind, 3) - hash(q, kind, 3));
  for (const pass of [0, 1]) for (const i of order) {
    const h = hash(i, kind, 11), h2 = hash(i, kind, 12), at = (i - (n - 1) / 2) / n, long = (f ? 0.26 : 0.62) * (0.6 + 0.75 * h), bend = (h2 - 0.5) * 0.34 + at * 0.25, wide = 1.1 + 0.9 * h2, up = f ? 7 : 2.5;
    const root = -0.34 + 0.2 * hash(i, kind, 14), steps = 40;
    for (let j = 0; j <= steps; j++) {
      const u = j / steps, x = root + long * u, y = at * 0.44 + bend * u * u, X = cx + dir[0] * x + side[0] * y, Y = cy + dir[1] * x + side[1] * y - up * Math.sin(u * 2.4), th = wide * (u < 0.7 ? 1 : (1 - u) / 0.3);
      if (!pass) { for (let e = -1; e <= th; e++) put(X + e * 0.7, Y + 2 + (e > 0 ? 1 : 0), LAWN[u < 0.3 ? 1 : 2]); continue; }
      const lit = 5 + (h > 0.55 ? 1 : 0) + (u > 0.45 ? 1 : 0) + (u > 0.8 ? 1 : 0);
      put(X, Y, LAWN[lit + (hash(i, kind, 15) > 0.72 ? 1 : 0)]);
      if (th > 1) put(X, Y + 1, LAWN[lit - 2]);
      if (th > 1.6) put(X + 1, Y + 1, LAWN[lit - 1]);
    }
  }
  return { px, ax: cx, ay: cy };
}

/** A HOOF'S PRINT OF PALE LIGHT: a horseshoe's bend sunk into the grass, thick at the toe, open wide behind, broken where a blade stands up in it; the grass in it pressed down and dark,
 * and rime on the blades about it, all lying the way of the wind. No whiter than the lawn's own flowers. `f` 0: new; 1: going out. */
export function paintHoof(w: number, f: number): Pic {
  const C = f ? [hex('#3c5a64'), hex('#5d8088'), hex('#86a8a8')] : [hex('#4f7884'), hex('#86aeb4'), hex('#bcd8d4')], a0 = (w / WAYS) * TAU, wind: V = [Math.cos(0.5 - a0), Math.sin(0.5 - a0)];
  return lie(0.9, w, (x, y, X, Y) => {
    const n = hash(Math.floor(X / 2), Math.floor(Y / 2), 6), u = (x + 0.05) / 0.42, v = y / 0.33, r = Math.hypot(u, v), an = Math.abs(Math.atan2(v, u));
    // (the bend: two arms that run back nearly straight, as a hoof's do, the heels a little in)
    const back = x < -0.05, wall = back ? Math.abs(Math.abs(y) - (0.27 + 0.10 * x)) : Math.abs(r - 0.82) * 0.36, thick = back ? 0.052 : 0.055 + 0.045 * Math.cos(an);
    const on = back ? x > -0.36 - 0.05 * n : an < 1.75;
    if (on && wall < thick) {
      if (n < (f ? 0.45 : 0.13)) return [hex('#2f4a48'), 200];
      return [wall < thick * 0.42 && x > -0.2 ? C[2] : n > 0.45 ? C[1] : C[0], 255];
    }
    if (back ? Math.abs(y) < 0.25 + 0.10 * x && x > -0.34 : r < 0.72) return [hex('#25403c'), f ? 80 : 170];
    // (rime, on a blade here and there, each a stroke the way the wind lays them)
    const s = x * wind[0] + y * wind[1], q = -x * wind[1] + y * wind[0], row = Math.floor(q / 0.055), h = hash(row, Math.floor((s + 0.3 * hash(row, 1, 8)) / 0.22), 9);
    if (!f && r > 1.0 && r < 1.75 && h > 0.72 + 0.16 * (r - 1.0) && ((s + 0.3 * hash(row, 1, 8)) / 0.22) % 1 < 0.7) return [h > 0.93 ? C[1] : C[0], 210];
    return null;
  }, 1);
}

/** ROLLING AHEAD OF THE RAT KING, each a dozen dots: a coin (0, on its edge and flat by turns), a bone (1), a crust (2). */
export const ROLLS = 8;
export function paintRoll(what: number, i: number): Pic {
  const W = 27, c = 13, px = new Px(W, W), t = (i / ROLLS) * Math.PI, put = (x: number, y: number, q: RGB): void => { const o = (y * W + x) * 4; px.d[o] = q[0]; px.d[o + 1] = q[1]; px.d[o + 2] = q[2]; px.d[o + 3] = 255; };
  const GOLD = ['#5a2c1c', '#a05c20', '#e0a030', '#ffdc70', '#fff6c8'].map(hex), BONE = ['#3a2a34', '#7c6456', '#bea888', '#ece0c4'].map(hex), CRUST = ['#33201e', '#6a4028', '#a87040', '#d8a868'].map(hex);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const X = x - c, Y = y - c;
    if (what === 0) {
      const thin = Math.max(0.24, Math.abs(Math.cos(t))), a = 0.35, u = X * Math.cos(a) + Y * Math.sin(a), v = -X * Math.sin(a) + Y * Math.cos(a), r = Math.hypot(u / thin, v), edge = Math.hypot((u - 1.6) / thin, v);
      if (r < 6.6) put(x, y, GOLD[r > 5.2 ? (v < 0 ? 3 : 1) : r < 2.6 ? (v + u > 0 ? 1 : 3) : v < -2 ? 4 : 2 + (v < 1 ? 1 : 0)]); else if (edge < 6.6) put(x, y, GOLD[0]);
    } else if (what === 1) {
      const u = X * Math.cos(t) + Y * Math.sin(t), v = -X * Math.sin(t) + Y * Math.cos(t), n = Math.min(Math.abs(v) - 1.5 - 0.02 * u * u, Math.abs(u) - 8), k = Math.min(...[[-8, 1.9], [-8.4, -1.9], [8.2, 2], [7.8, -1.9]].map(([p, q]) => Math.hypot(u - p, v - q) - 2.5));
      if ((Math.abs(u) < 8 && Math.abs(v) < 1.6 + 0.012 * u * u) || k < 0) put(x, y, BONE[Y - X * 0.15 < -1 ? 3 : (Math.abs(v) > 1 && Y > 0) ? 1 : 2]);
      void n;
    } else {
      const an = Math.atan2(Y, X) + t * 2, r = Math.hypot(X, Y), R = 4.6 + 1.3 * hash(Math.floor((an + 9) * 1.4), 2, 8);
      if (r < R) put(x, y, CRUST[Y - X * 0.2 < -R * 0.35 ? 3 : Y > R * 0.4 ? 1 : 2 - (hash(x >> 1, y >> 1, 4) < 0.18 ? 1 : 0)]);
    }
  }
  // (a dark line under it, so that it lies on whatever it rolls over)
  const d = px.d.slice();
  for (let y = 1; y < W; y++) for (let x = 0; x < W; x++) if (!d[(y * W + x) * 4 + 3] && d[((y - 1) * W + x) * 4 + 3]) put(x, y, hex('#120a18'));
  return { px, ax: c, ay: c + 5 };
}

/** A FEATHER of hers in the grass, fallen the way `w`: its barbs either side of the shaft, a notch in one of them, its down; `kind` of 3. */
export function paintFeather(w: number, kind: number): Pic {
  const C = ['#6f7ba8', '#b0b9d6', '#dde5f1', '#fbfcff'].map(hex), long = [0.42, 0.34, 0.5][kind];
  return lie(0.7, w, (x, y) => {
    const u = (x + long) / (2 * long), b = y - 0.07 * Math.sin(u * 3) * (kind - 1), half = 0.115 * Math.sin(Math.min(1, Math.max(0, u)) ** 0.7 * Math.PI) ** 0.8;
    if (u < -0.18 || u > 1) return null;
    if (Math.abs(b) < 0.02) return [C[u < 0.1 ? 1 : 0], 255];
    if (Math.abs(b) > half || u < 0.06 || (b > 0 && Math.abs(u - 0.62 + b) < 0.035)) return null;
    return [C[b < 0 ? 3 : (Math.floor((u * 9 + b * 14)) & 1) ? 2 : 1], 255];
  }, 1);
}
