// ONE PICTURE OF ONE OF THE SHORE'S MOBS (src/art/shore_mobs.ts), a byte a dot: the number of its colour, 0 nothing, RIM the enemy's edge round it. Shared by the sheet to look at
// (shore_mobs_sheet.ts) and the bake (shore_mobs_bake.ts). Blocks of eight dots no part comes near are not looked at.
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import * as M from '../src/art/shore_mobs';
export const O: M.V = [24.5, 24.5, 0], OY = 49 * 16, RIM = 255;
export type Pic = { w: number; h: number; x0: number; y0: number; c: Uint8Array };
const n0 = 60;
export const ready = (): void => M.ready({ w: n0, h: n0, tiles: new Array(n0 * n0).fill(1), cut: [], height: [], stair: [], walk: [], doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout);
/** `rim`: the enemy's edge round it: round all of it, or not round the sand about it. */
export function pic(T: Parameters<typeof A.withThings>[0], rim: 'all' | 'him' = 'all'): Pic {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, top = 0;
  for (const t of T) { const b = t.box; x0 = Math.min(x0, (b[0] - b[4]) * 32); x1 = Math.max(x1, (b[3] - b[1]) * 32); y0 = Math.min(y0, (b[0] + b[1]) * 16 - b[5] * A.ZPX); y1 = Math.max(y1, (b[3] + b[4]) * 16 - b[2] * A.ZPX); top = Math.max(top, b[5]); }
  x0 = Math.floor(x0 / 8) * 8 - 8; y0 = Math.floor(y0 / 8) * 8 - 8; const w = Math.ceil((x1 - x0) / 8) * 8 + 16, h = Math.ceil((y1 - y0) / 8) * 8 + 16, c = new Uint8Array(w * h);
  const near = (sx: number, sy: number): boolean => { for (let z = top + 0.2; z > -0.15;) { const s = (sy + A.ZPX * z) / 16, d = sx / 32, x = (s + d) / 2, y = (s - d) / 2; let e = 9; for (const t of T) { const b = t.box, q = Math.max(b[0] - x, x - b[3], b[1] - y, y - b[4], 0); if (q < 0.3) e = Math.min(e, t.f(x, y, z)); else e = Math.min(e, q); } if (e < 0.26) return true; z -= Math.max(0.04, (e - 0.24) / 2.02); } return false; };
  A.withThings(T, () => { for (let j = 0; j < h; j += 8) for (let i = 0; i < w; i += 8) if (near(x0 + i + 4, y0 + j + 4)) for (let v = j; v < j + 8; v++) for (let u = i; u < i + 8; u++) { const o = A.look(x0 + u, y0 + v, false); if (o.c && o.z >= 0.014) c[v * w + u] = o.c; } }, true);
  { const edge: number[] = [], was = c.map((n) => (rim === 'him' && M.isSand(n) ? 0 : n)); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!c[i] && !was[i] && (was[i - 1] || was[i + 1] || was[i - w] || was[i + w])) edge.push(i); } for (const i of edge) c[i] = RIM; }
  return { w, h, x0, y0, c };
}
export const colour = (n: number): [number, number, number] => (n === RIM ? M.RIMMED : (A.NIGHT[n] as [number, number, number]));
