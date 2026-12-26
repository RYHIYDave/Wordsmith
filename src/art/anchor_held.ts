// THE ANCHOR IN HIS HANDS: the shore's own (shore_things.ts), painted by the shore's own painter, put into the Chained One's picture dot by dot by which of the two is nearer to the
// eye: so his fists close round its shank, and his head stands before its arms (src/art/anchor_moves.ts; tools/anchor_fight_bake.ts).
import * as A from './solid/world';
import { bareShore, SAND, WEED, WET } from './ship_shore';
import * as T from './shore_things';
import type { Px } from '../engine/px';
import type { V3 } from './skeleton';
/** Of his painter's measures to a tile, as large as the game shows him. */
export const TILE_U = 32 / Math.sqrt(2 / 3) / 1.2;
export interface Held { /** its middle, his space */ mid: V3; /** along its shank, crown to ring */ u: V3; /** 4 wet clods and weed on it, 3 bare, and on down */ size?: number }
export interface Shot { w: number; h: number; ax: number; ay: number; c: Uint8Array; z: Float32Array; /** 1: on its edge toward the light */ e: Uint8Array }
/** (its stock: src/art/shore_things.ts) */
export const isOak = (n: number): boolean => { const o = A.rowOf(WEED, 1); return n >= o && n < o + 9; };
let ready = false;
const open = (): void => {
  if (ready) return;
  ready = true;
  const n = 60;
  bareShore({ w: n, h: n, tiles: new Array(n * n).fill(1), cut: [], height: [], stair: [], walk: [], doors: [], rooms: [], props: [], stairs: [], ways: {} } as never);
};
const O: T.V = [24.5, 24.5, 3], have = new Map<string, Shot>();
/** The anchor seen by itself (`flat`: its arms level, else broad to the eye; `arms`: the way its first arm goes, told), its shank the way `u` (the world's own ways): each dot's colour of the shore's list, and how high over its middle what is seen there is (tiles). */
export function shot(u: V3, size = 3, flat = false, arms?: V3): Shot {
  open();
  const q = 24, l = Math.hypot(...u), k = u.map((v) => Math.round((v / l) * q) / q), key = `${k.join()}|${size}|${flat}|${arms?.map((v) => v.toFixed(2)).join() ?? ''}`, old = have.get(key);
  if (old) return old;
  const things = T.anchor(O, k as unknown as T.V, size, false, flat ? [-k[1], k[0], 0] : arms as T.V | undefined, flat ? -1.45 : 1, 1.3); // (level, the long half of its stock is up: nothing of it hangs toward the sand)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of things) { const b = t.box; x0 = Math.min(x0, (b[0] - b[4]) * 32); x1 = Math.max(x1, (b[3] - b[1]) * 32); y0 = Math.min(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = Math.max(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); }
  x0 = Math.floor(x0); y0 = Math.floor(y0);
  const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, c = new Uint8Array(w * h), z = new Float32Array(w * h);
  const lit = (m: number, r: number): number => A.rowOf(m, r);
  const L = lit(SAND, 2), D = lit(SAND, 0), W = lit(WET, 2);
  A.withThings(things, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = A.look(x0 + i, y0 + j, false);
    let n = o.c;
    // (wet sand has no hard lights and no black in it: else a clod is a stone)
    if (n > L + 6 && n <= L + 8) n = L + 6; else if (n >= D && n < D + 5) n = D + (n < D + 3 ? 4 : 5); else if (n > W + 5 && n <= W + 8) n = W + 5;
    c[j * w + i] = n; z[j * w + i] = o.z - O[2];
  } }, true);
  // (its edge toward the light, upper left, is a thin line of the sky's: black iron over dark sand, he who looks must see it at once)
  const e = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (c[j * w + i] && (!i || !j || !c[j * w + i - 1] || !c[(j - 1) * w + i])) e[j * w + i] = 1;
  const s = { e, w, h, ax: Math.round((O[0] - O[1]) * 32) - x0, ay: Math.round((O[0] + O[1]) * 16 - O[2] * A.ZPX) - y0, c, z };
  have.set(key, s);
  return s;
}
/** The way its first arm goes when it is buried to the crown, its shank `u`: one arm deep in the sand, the other up out of it, and as broad to the eye as that lets it be. */
export function buried(u: V3): V3 {
  const n = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, x = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let w = n(x(u, T.EYE as V3)); if (w[2] < 0) w = [-w[0], -w[1], -w[2]];
  const h = Math.hypot(u[0], u[1]), up: V3 = [(-u[0] / h) * u[2], (-u[1] / h) * u[2], h]; // (over its shank, in the upright plane it stands in)
  return n([w[0] + 1.2 * up[0], w[1] + 1.2 * up[1], w[2] + 1.2 * up[2]]);
}
/** The shore's colours by day; the light edge is the iron's alone, its oak has none. */
export const colour = (n: number, edge = 0): readonly number[] => { open(); const c = A.NIGHT[n]; return edge && !isOak(n) ? c.map((v, i) => Math.round(v * (1 - 0.7 * edge) + [150, 166, 204][i] * 0.7 * edge)) : c; };
/** From his own ways (before him, to his left, up) to the world's, for a view told by its rows (skin.ts viewOf). */
export function toWorld(rows: readonly (readonly number[])[]): (v: V3) => V3 {
  const k = (x: number, y: number): [number, number] => { const d = x / 32, s = y / 16; return [(d + s) / 2, (s - d) / 2]; };
  const f = k(rows[0][0], rows[1][0]), l = k(rows[0][1], rows[1][1]), n = Math.hypot(...f);
  return (v) => [(f[0] * v[0] + l[0] * v[1]) / n, (f[1] * v[0] + l[1] * v[1]) / n, v[2]];
}
/** Put into a picture of his (`z`: how near each of its dots is, his painter's; `back`: the view's way back): larger if it must be. Nothing of it under the sand. */
export function put(p: { px: Px; ax: number; ay: number; z: Float32Array }, rows: readonly (readonly number[])[], back: readonly (readonly number[])[], held: Held, deep = -0.02): { px: Px; ax: number; ay: number } {
  const s = shot(toWorld(rows)(held.u), held.size ?? 3), on = (v: V3): [number, number] => [0, 1].map((i) => rows[i][0] * v[0] + rows[i][1] * v[1] + rows[i][2] * v[2]) as [number, number];
  const [mx, my] = on(held.mid), midZ = held.mid[2] / TILE_U, W0 = p.px.w, H0 = p.px.h;
  const X = Math.round(p.ax + mx) - s.ax, Y = Math.round(p.ay + my) - s.ay;
  const l = Math.max(0, -X), t = Math.max(0, -Y), W = Math.max(W0 + l, X + l + s.w), H = Math.max(H0 + t, Y + t + s.h);
  const d = new Uint8ClampedArray(W * H * 4), z = new Float32Array(W * H).fill(-1e9);
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const i = y * W0 + x, j = (y + t) * W + x + l;
    if (!p.px.d[i * 4 + 3]) continue;
    for (let q = 0; q < 4; q++) d[j * 4 + q] = p.px.d[i * 4 + q];
    let n = p.z[i];
    // (his rim, painted round him after: as near as what it runs round)
    if (!Number.isFinite(n)) for (const q of [i - 1, i + 1, i - W0, i + W0]) if (q >= 0 && q < p.z.length && Number.isFinite(p.z[q])) n = Math.max(Number.isFinite(n) ? n : -1e9, p.z[q]);
    if (!Number.isFinite(n)) continue;
    const vx = x + 0.5 - p.ax, vy = y + 0.5 - p.ay;
    z[j] = (back[2][0] * vx + back[2][1] * vy + back[2][2] * n) / TILE_U;
  }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const i = y * s.w + x, n = s.c[i], up = s.z[i] + midZ;
    if (!n || up < deep) continue;
    const j = (y + Y + t) * W + x + X + l;
    if (z[j] > up) continue;
    z[j] = up;
    const c = colour(n, s.e[i]);
    d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255;
  }
  return { px: { w: W, h: H, d } as unknown as Px, ax: p.ax + l, ay: p.ay + t };
}
