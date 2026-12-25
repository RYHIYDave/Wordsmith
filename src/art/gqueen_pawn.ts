// THE QUEEN OF GLASS'S PIECES (her new fight: art/gqueen_fight.ts): a chess pawn as high as his shoulder, of dark clear glass: what is behind it is
// seen through it, one hard light runs down one edge, the other edge is dark, and where the glass is thick (its foot, its collar) it is nearly black.
import { Px, rgba } from '../engine/px';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import { QA_CANVAS, qaStage } from './gqueen_anew';
import { hash } from './kit';
import type { PaintView } from './skin';
import type { V3 } from './skeleton';

const K = 1.24, D = Math.PI / 180;
const PROFILE: readonly (readonly [number, number])[] = [[0, 15], [4, 15.5], [6, 12.5], [9, 12], [13, 8.6], [22, 5.8], [31, 4.8], [33, 9], [35.5, 9], [37, 4.6], [39, 6.6], [42, 8.6], [46, 9.2], [50, 8.2], [53, 5.2], [54.6, 0.6]];
/** How far it leans, picture by picture: standing, back before it goes, and over. */
export const LEANS = [0, -7, -12, 14, 34, 58, 80] as const;
const T7 = ramp7('#05061a', '#0a0e2e', '#141c4a', '#24346e', '#4866a8', '#a8c4f4', '#ffffff');
const GLASS = ['#05061a', '#0b1034', '#16204e', '#24346e', '#4c6cb0', '#b8d0fa', '#ffffff'].map((c) => rgba(c));
const SEEN = [0.8, 0.66, 0.56, 0.6, 0.8, 0.92, 1];
export function paintPawn(lean: number, view: PaintView): { px: Px; ax: number; ay: number } {
  const { w: W, h: H, ax, ay } = QA_CANVAS, st = qaStage(view), b = new Solid7(), a = lean * D, c = Math.cos(a), n = Math.sin(a), foot = (lean >= 0 ? 15 : -15) * K;
  const at = (p: V3): V3 => { const x = p[0] * K - foot, z = p[2] * K; return [foot + x * c + z * n, p[1] * K, Math.max(0.4, z * c - x * n)]; };
  const m = b.stuff({ ramp: T7, gain: 1.9, lift: -0.16, gloss: 0.88, shine: 2, edge: true });
  b.loft('pawn', m, PROFILE.map(([z, r]) => ring([0, 0, z], [r, 0, 0], [0, r, 0], 9).map(at)), { cap: [true, true], dk: (i, j) => 0.26 * (hash(i, j, 7) - 0.5) });
  const d = paint7(b, st, [], W, H, null), px = new Px(W, H), has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && d.px.d[(y * W + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (has(x, y)) {
    const k = y * W + x, i = k * 4;
    let t = 0, near = 1e9;
    for (let q = 0; q < 7; q++) { const e = Math.abs(T7[q][0] - d.px.d[i]) + Math.abs(T7[q][1] - d.px.d[i + 1]) + Math.abs(T7[q][2] - d.px.d[i + 2]); if (e < near) { near = e; t = q; } }
    // (clear glass gives back little: only what looks straight at the light blazes, and that on one side of it)
    t = [0, 0, 0, 1, 2, 3, has(x - 9, y) ? 4 : 6][t];
    const l = !has(x - 1, y), r = !has(x + 1, y), u = !has(x, y - 1), v = !has(x, y + 1);
    let col = GLASS[t], al = SEEN[t];
    if (l || (u && !r)) { col = GLASS[6]; al = 1; } else if (r || v) { col = GLASS[0]; al = 1; } else if (!has(x - 2, y) && !has(x - 1, y - 1)) { col = GLASS[5]; al = 0.9; } else if (!has(x + 2, y)) { col = GLASS[1]; al = 0.92; }
    px.d[i] = col[0]; px.d[i + 1] = col[1]; px.d[i + 2] = col[2]; px.d[i + 3] = Math.round(255 * al);
  }
  return { px, ax, ay };
}
