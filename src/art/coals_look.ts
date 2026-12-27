// THE COALS ALONE, to look at (tools/godot_solid.ts coals heaps --at=9,9): heaps of every heat on a bare floor. Nothing of it is in the game.
import * as A from './solid/world';
import type { Layout, Skin } from './solid/world';
import { Heap } from './coals';
import * as G from './great_furnace_kit';
import { h2, noise } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs;
const SKIN: Skin = {
  water: G.SOOT, mist: G.SOOT, worked: [G.BRICK, G.SOOT], clean: true, kerb: true, ripple: () => 0, sky: () => 0,
  floor: (x, y) => { S.m = G.SOOT; S.v = (h2(Math.floor(x), Math.floor(y), 4) - 0.5) * 0.5 - (mn(x % 1, y % 1) < 0.03 ? 0.8 : 0); },
  stone: (x, y, z) => { S.m = G.BRICK; S.v = (noise((x + y) * 2, z * 4, 3) - 0.5) * 0.8; },
  other: () => { S.v = 0; },
  light: G.light, takes: G.takes,
};
export function layCoals(): { movers: never[]; more: Record<string, unknown> } {
  const W = 26, H = 26, tiles = Array.from({ length: W * H }, (_, c) => { const i = c % W, j = Math.floor(c / W); return i > 1 && j > 1 && i < W - 2 && j < H - 2 ? 1 : 0; });
  const Z = new Array(W * H).fill(0), L = { w: W, h: H, tiles, cut: Z, height: Z, stair: Z, walk: tiles, doors: [], rooms: [], props: [], stairs: [], ways: {} } as unknown as Layout;
  G.colours(); A.roof(5.3, -1); A.begin(L, SKIN, 2); G.dark();
  const hill = (cx: number, cy: number, rx: number, ry: number, high: number, heat: number, seed: number, size: number, ash: number): void => {
    const e = (x: number, y: number): number => Math.hypot((x - cx) / rx, (y - cy) / ry) * (1 + (noise(x * 1.7, y * 1.7, seed) - 0.5) * 0.35);
    const q = new Heap({ x0: cx - rx * 1.2, y0: cy - ry * 1.2, x1: cx + rx * 1.2, y1: cy + ry * 1.2, seed, size, ash, high: (x, y) => { const t = e(x, y); return t > 1 ? 0 : high * (1 - t ** 1.7) ** 0.9; }, hot: (x, y, z) => mx(0, mn(1, heat * (1.25 - e(x, y) * 0.95) + (heat > 0.05 ? 0.12 * (1 - z / high) : 0))) });
    A.add({ f: q.f, m: G.COAL, box: q.box(), stand: true, d: cx + cy, paint: q.paint });
    if (heat > 0.1) G.rim({ x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry, d: (x, y) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * mn(rx, ry), r: 0.5 + heat * 1.2, k: 1, z: high * 0.4 });
  };
  hill(9.5, 7.5, 2.6, 2.2, 1.7, 1.0, 11, 1, 0.3);
  hill(13.6, 12.4, 1.7, 1.7, 0.9, 0.62, 12, 0.9, 0.5);
  hill(6.2, 12.8, 1.8, 1.5, 1.0, 0.3, 13, 1, 0.75);
  hill(16, 8, 1.9, 1.9, 1.3, 0.0, 14, 1.1, 0.1);
  hill(11, 16, 0.9, 0.8, 0.35, 0.85, 15, 0.7, 0.3);
  A.seal();
  void ab;
  return { movers: [], more: {} };
}
