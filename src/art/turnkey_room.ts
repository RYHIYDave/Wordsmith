// THE TURNKEY'S ROOM, ROOM TO FIGHT: the last room of floor 2's cell row, fifteen tiles by thirteen, free in the middle, all that is his along its two far walls:
// the warders' bunks, a stove, the great board with every key of the prison, his desk. The map-maker's own layout is left as it is (today's floor is built on
// it); this lays the wider room over it, the same as godot/scripts/turnkey_room.gd does in the game: both read godot/assets/yard_anew/turnkey_room.json.
// It is painted within the row (row_anew.ts layRow).
import data from '../../godot/assets/yard_anew/turnkey_room.json';
import * as A from './solid/world';
import { faceBox as ubox, onFace as uw } from './solid/world';
import type { Layout } from './solid/world';
import { h2, noise, oct } from './solid/shapes';
import { CLOTH, FIRE, IRON, STONE, STRAW, WOOD, planks, put } from './yard_anew';

export const ROOM = data as unknown as { rooms: Record<string, number[]>; blocked: number[][]; bunks: number[][]; stove: number[]; keys: number; desk: number[]; boss: number[] };
const mx = Math.max, mn = Math.min, ab = Math.abs;

/** The layout with his room widened, and the row's block with it. */
export function widerRoom(L: Layout, name: string): Layout {
  const now = ROOM.rooms[name];
  if (!now) return L;
  const [x, y, w, h] = now, cr = (L as any).cellRow, tiles = L.tiles.slice();
  for (let j = y - 1; j < y + h; j++) for (let i = x - 1; i <= x + w; i++) {
    const c = j * L.w + i;
    if (i < x || j < y || i === x + w) { if (tiles[c] !== 1) tiles[c] = 2; } else tiles[c] = 1;
  }
  // (its near wall, on both sides of his gate's way)
  for (let i = x - 1; i <= x + w; i++) if (tiles[(y + h) * L.w + i] !== 1) tiles[(y + h) * L.w + i] = 2;
  const [x0, y0, x1, y1] = cr.rect as number[];
  return { ...L, tiles, rooms: L.rooms.map((r) => (r.id === cr.turnkey ? { ...r, x, y, w, h } : r)), cellRow: { ...cr, rect: [x0, mn(y0, y - 1), mx(x1, x + w), y1] } } as Layout;
}

/** A BUNK of two beds, one over the other, its long side to the wall x = p, from y0 on: four posts, boards, straw sacks, red blankets thrown back, a ladder's rungs at its foot. */
export function bunk(p: number, y0: number, s: number): void {
  const long = 2.5, deep = 0.92, d = p + 0.5 + y0 + long / 2;
  const at = (f: (u: number, w: number, z: number) => number) => (X: number, Y: number, z: number): number => f(X - p, Y - y0, z);
  const box = (z0: number, z1: number): number[] => [p, y0 - 0.06, z0, p + deep + 0.12, y0 + long + 0.06, z1];
  put(at((u, w, z) => {
    let q = mx(ab(ab(u - deep / 2) - deep / 2 + 0.05) - 0.055, ab(ab(w - long / 2) - long / 2 + 0.05) - 0.055, z - 1.92 + 0.05 * (h2(s, Math.round(w)) - 0.5));
    for (const t of [0.42, 1.28]) {
      q = mn(q, mx(ab(u - deep / 2) - deep / 2, ab(w - long / 2) - long / 2, ab(z - t) - 0.045 + planks(0.17)(w)));
      q = mn(q, mx(ab(u - deep + 0.02) - 0.03, ab(w - long / 2) - long / 2, ab(z - t - 0.1) - 0.075));
    }
    // (the rungs)
    if (w > long - 0.62) q = mn(q, mx(ab(u - deep - 0.02) - 0.03, ab(w - long + 0.3) - 0.27, ab(((z + 0.02) / 0.3) % 1 - 0.5) * 0.3 - 0.03, 1.3 - 1.3 * 1 - z, z - 1.3), mx(ab(u - deep - 0.02) - 0.035, ab(w - long + 0.58) - 0.03, z - 1.5));
    return q;
  }), WOOD, box(0, 1.95), true, d);
  for (const [k, t] of [[0, 0.42], [1, 1.28]] as const) {
    const hang = k ? 0.42 : 0.3, from = 0.75 + 0.35 * h2(s, k);
    put(at((u, w, z) => mx(ab(u - 0.45) - 0.4, ab(w - 1.22) - 1.14, ab(z - t - 0.13) - 0.075 + 0.05 * (((w - 1.22) / 1.14) ** 6 + ((u - 0.45) / 0.4) ** 6) + 0.05 * noise(w * 4, u * 4, s + k)) * 0.8), STRAW, box(t, t + 0.34), true, d + 0.02);
    // (his pillow; the blanket, over the edge in folds, its end torn)
    put(at((u, w, z) => (Math.hypot((u - 0.42) / 0.3, (w - 0.36) / 0.23, (z - t - 0.24) / 0.1) - 1) * 0.1), CLOTH, box(t + 0.1, t + 0.4), true, d + 0.03);
    put(at((u, w, z) => {
      const f = 0.02 * Math.sin(w * 11 + s) + 0.015 * Math.sin(w * 23), lie = mx(ab(z - t - 0.235 - 0.03 * noise(w * 3, u * 3, s + 5)) - 0.03, ab(u - 0.5) - 0.46), over = mx(ab(u - deep - 0.015 - f) - 0.026, z - t - 0.25, t + 0.25 - hang - 0.08 * noise(w * 6, k, s) - z);
      return mx(mn(lie, over), from - w, w - 2.28 + 0.1 * noise(z * 5, s, 2)) * 0.6;
    }), CLOTH, box(t - 0.25, t + 0.36), true, d + 0.04);
  }
  // (boots put down under it)
  for (const w0 of [1.0, 1.26]) put(at((u, w, z) => mn(mx(ab(u - 0.86) - 0.16, ab(w - w0) - 0.065, z - 0.1), mx(ab(u - 0.76) - 0.07, ab(w - w0) - 0.065, z - 0.28))), IRON, [p + 0.66, y0 + w0 - 0.08, 0, p + 1.04, y0 + w0 + 0.08, 0.3], true, d + 0.4);
}

/** THE STOVE: cast iron on four feet, its door a grate with the coals behind it, a kettle on it, its pipe up the wall and through it. */
export function stove(X: number, Y: number, p: number): void {
  const d = X + Y;
  put((x, y, z) => {
    const a = x - X, b = y - Y, r = 0.4 + 0.05 * Math.sin(mx(0, z - 0.2) * 4.2);
    let q = mx(oct(a, b, r), ab(z - 0.6) - 0.38);
    q = mn(q, mx(oct(a, b, 0.48), ab(z - 0.99) - 0.035), mx(oct(a, b, 0.47), ab(z - 0.24) - 0.035), mx(ab(ab(a) - 0.27) - 0.05, ab(ab(b) - 0.27) - 0.05, z - 0.24));
    // (its door: a frame, four bars)
    q = mn(q, mx(mx(ab(a) - 0.25, ab(z - 0.6) - 0.21), ab(b - 0.43) - 0.05, -mx(ab(a) - 0.19, ab(z - 0.6) - 0.15)), mx(ab(((a / 0.1 + 40.5) % 1) - 0.5) * 0.1 - 0.016, ab(a) - 0.2, ab(z - 0.6) - 0.16, ab(b - 0.44) - 0.02));
    return q;
  }, IRON, [X - 0.5, Y - 0.5, 0, X + 0.5, Y + 0.52, 1.04], true, d);
  put((x, y, z) => mx(ab(x - X) - 0.19, ab(z - 0.6) - 0.15, ab(y - Y - 0.4) - 0.03), FIRE, [X - 0.2, Y + 0.36, 0.44, X + 0.2, Y + 0.44, 0.76], true, d + 0.01);
  put((x, y, z) => mn(oct(x - X + 0.12, y - Y + 0.12, 0.09), 9) + (z > 2.35 ? 9 : 0), IRON, [X - 0.24, Y - 0.24, 1.0, X, Y, 2.36], true, d + 0.01);
  put((x, y, z) => mn(mx(oct(x - X + 0.12, z - 2.28, 0.095), y - Y + 0.1), mx(oct(x - X + 0.12, z - 2.28, 0.15), ab(y - p - 0.05) - 0.05), mx(oct(x - X + 0.12, y - Y + 0.12, 0.12), ab(z - 1.6) - 0.03)), IRON, [X - 0.3, p, 1.55, X + 0.06, Y, 2.45], true, d + 0.012);
  // (the kettle)
  put((x, y, z) => { const a = x - X - 0.16, b = y - Y - 0.14; return mn((Math.hypot(a, b, (z - 1.13) * 1.15) - 0.13) * 0.8, mx(ab(Math.hypot(a, z - 1.2) - 0.13) - 0.014, ab(b) - 0.02, 1.2 - z), mx(ab(a - 0.17) - 0.06, ab(b) - 0.03, ab(z - 1.15 - (a - 0.17) * 0.9) - 0.03)); }, IRON, [X - 0.02, Y - 0.02, 1.0, X + 0.42, Y + 0.3, 1.36], true, d + 0.02);
  A.lamp(X, Y + 0.75, 0.62, 3.0, 1.0, { dark: true });
}

/** THE GREAT BOARD: every key of the prison on its peg, four rows of them, iron ones and brass ones, large and small; three pegs empty. */
export function board(p: number, c: number): void {
  const V = uw('y', p), W = 2.15, z0 = 0.86, z1 = 2.2, d = c + p + 0.1;
  put(V((u, w, z) => mn(mx(ab(u - c) - W, ab(w - 0.04) - 0.04, ab(z - (z0 + z1) / 2) - (z1 - z0) / 2) + planks(0.24)(z), mx(ab(u - c) - W - 0.07, ab(w - 0.07) - 0.07, mn(ab(z - z0), ab(z - z1)) - 0.05), mx(ab(ab(u - c) - W) - 0.06, ab(w - 0.07) - 0.07, ab(z - (z0 + z1) / 2) - (z1 - z0) / 2 - 0.05))), WOOD, ubox('y', p, c - W - 0.1, 0, z0 - 0.06, c + W + 0.1, 0.16, z1 + 0.06), true, d);
  const rows = [[2.02, 0.44, 9], [1.44, 0.44, 9]] as const, empty = new Set(['0:3', '1:6', '1:1']);
  for (const metal of [0, 1]) put(V((u, w, z) => {
    let q = 9;
    rows.forEach(([top, gap, n], r) => {
      const i = Math.round((u - c) / gap), k = i + (n - 1) / 2;
      if (k < 0 || k >= n) return;
      const a = u - c - i * gap, e = empty.has(`${r}:${k}`);
      if (!metal) q = mn(q, mx(oct(a, z - top, 0.026), w - 0.24));
      if (e || (h2(k, r, 5) < 0.45 ? 1 : 0) !== metal) return;
      const L = 0.3 + 0.16 * h2(k, r, 6), S = h2(k, r, 7) < 0.5 ? 1 : -1, R = 0.085, lean = a - (top - z) * 0.1 * (h2(k, r, 8) - 0.5);
      q = mn(q, mx(ab(Math.hypot(lean, z - top + R * 0.8) - R) - 0.024, ab(w - 0.16) - 0.024), mx(ab(lean) - 0.024, ab(z - top + R * 1.6 + L / 2) - L / 2, ab(w - 0.16) - 0.024),
        mx(ab(lean - S * 0.06) - 0.06, mn(ab(z - top + R * 1.6 + L - 0.04), ab(z - top + R * 1.6 + L - 0.14)) - 0.03, ab(w - 0.16) - 0.022));
    });
    return q;
  }), metal ? STRAW : IRON, ubox('y', p, c - W, 0.08, z0, c + W, 0.25, z1), true, d + 0.01 + metal * 0.005);
}
/** Chests and a coil of chain in a corner: what he took off his prisoners. */
export function corner(X: number, Y: number): void {
  const d = X + Y;
  put((x, y, z) => { const a = x - X, b = y - Y; return mn(mx(ab(a) - 0.4, ab(b) - 0.28, z - 0.42 + planks(0.14)(z)), mx(ab(a) - 0.42, Math.hypot(b, (z - 0.4) * 1.1) - 0.3, 0.42 - z)); }, (x, _y, z) => (ab(ab(x - X) - 0.27) < 0.045 || ab(z - 0.42) < 0.03 ? IRON : WOOD), [X - 0.43, Y - 0.32, 0, X + 0.43, Y + 0.32, 0.72], true, d);
}
void STONE;
