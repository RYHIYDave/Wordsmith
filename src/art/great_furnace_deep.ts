// WHAT LIES OUTSIDE THE GREAT FURNACE'S WALLS (solid/deep.ts: two pictures that repeat every 1536 by 768 dots and slide under the floor): NIGHT, and in it the works
// that go on without end: roofs, flues, chimneys standing up out of the dark, a few of their windows and mouths alight, very small, far down. No red from below.
import type { Deep } from './solid/deep';
import { PH, PW } from './solid/deep';
import { h2, noise } from './solid/shapes';

const mx = Math.max, mn = Math.min, ab = Math.abs, wr = (v: number, n: number): number => ((v % n) + n) % n;
type Stack = { x: number; y: number; r: number; h: number; s: number };
/** Chimneys and flues as they stand in a picture: their foot, half their breadth, their height; the nearest drawn last. */
const near: Stack[] = [], far: Stack[] = [];
for (let i = 0; i < 9; i++) near.push({ x: (i * 171 + 60 + 90 * h2(i, 1)) % PW, y: 210 + ((i * 317) % 560), r: 15 + 13 * h2(i, 2), h: 190 + 170 * h2(i, 3), s: i });
for (let i = 0; i < 22; i++) far.push({ x: (i * 71 + 40 * h2(i, 11)) % PW, y: 90 + ((i * 211) % 680), r: 7 + 7 * h2(i, 12), h: 70 + 90 * h2(i, 13), s: i + 50 });
near.sort((a, b) => a.y - b.y); far.sort((a, b) => a.y - b.y);
/** Where the near chimneys' mouths are, for the sparks (great furnace's own script): x, y in the picture, how broad. */
export const MOUTHS = near.map((q) => [Math.round(q.x), Math.round(wr(q.y - q.h, PH)), Math.round(q.r)]);
/** Roofs: rows of long sheds in the floor's own slant, each a lit side, a dark side, a ridge. */
function roofs(x: number, y: number, g: number, s: number): number {
  // (along the slant: a, across: b; both whole numbers of them to a picture)
  const a = x / 2 + y, b = x / 2 - y, A0 = g * 3, B0 = g * 1, i = Math.floor(a / A0), j = Math.floor(b / B0), n1 = PH / A0, m = wr(i, n1 * 1), n = wr(j, PH / B0);
  const id = h2(m, n, s), fa = wr(a, A0) / A0, fb = wr(b, B0) / B0;
  if (id < 0.34) return 0;
  if (fa < 0.05 || fb < 0.1) return 0;
  return fb < 0.5 ? 1 : 2;
}
function dot(x: number, y: number, isFar: boolean): number {
  const L = isFar ? far : near;
  // (0 nothing: the far one shows through)
  let v = isFar ? 0.1 : -1;
  
  for (const q of L) for (const dx of [-PW, 0, PW]) for (const dy of [-PH, 0, PH]) {
    const u = x - q.x - dx, t = q.y + dy - y;
    if (ab(u) > q.r * 1.5 || t > q.h + 14 || t < -46) continue;
    const k = mn(1, mx(0, t / q.h)), r = q.r * (1.18 - 0.24 * k), rim = t > q.h - 9 && t < q.h - 1, band = !rim && wr(t, 58) < 6;
    if (ab(u) > (rim ? r + 4 : band ? r + 2 : r)) continue;
    // (its mouth, an oval; its foot lost in the dark)
    if (t > q.h - 3) { const e = (u / r) ** 2 + ((t - q.h + 3) / (r * 0.45)) ** 2; if (e > 1) continue; v = e < 0.6 ? 0.2 : 2.6; continue; }
    if (t < 18 && noise(u * 0.09 + q.s, t * 0.09, 7) > 0.35 + t / 30) continue;
    const side = u / r;
    v = (isFar ? 0.6 : 1.0) + (side < -0.35 ? (isFar ? 0.6 : 1.15) : side > 0.5 ? -0.6 : 0.3) + (rim || band ? 0.5 : 0) + (k < 0.3 ? -0.5 : 0);
    v = mx(0, v);
  }
  return v;
}
/** (warm small lights far down: numbers of the brick's lit row, told by the place) */
export const FURNACE_DEEP: Deep = { top: 5, moon: null, shafts: [], near: () => 9, dot: (sx, sy, isFar) => { const v = dot(sx, sy, isFar); return v < 0 ? 0 : 1 + mx(0, mn(8, Math.round(v))); } };
