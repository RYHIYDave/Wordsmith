// THE QUEEN OF GLASS'S PIECES (her new fight: art/gqueen_fight.ts): a chess pawn as high as he is, white glass cut in flats, blue where it is turned from the light: the drawn
// page's own (docs/audit/2026-12-23/gqueen-fight/fight_drawn.png, tools/gqueen_fight_drawn.ts PAWN). It lives, so it has the enemy's edge.
import type { Px } from '../engine/px';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import { QA_CANVAS, qaStage } from './gqueen_anew';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';
import type { V3 } from './skeleton';

const K = 1, D = Math.PI / 180;
const PROFILE: readonly (readonly [number, number])[] = [[0, 15], [4, 15.5], [6, 12.5], [9, 12], [13, 8.6], [22, 5.8], [31, 4.8], [33, 9], [35.5, 9], [37, 4.6], [39, 6.6], [42, 8.6], [46, 9.2], [50, 8.2], [53, 5.2], [54.6, 0.6]];
/** How far it leans, picture by picture: standing, back before it goes, and over. */
export const LEANS = [0, -7, -12, 14, 34, 58, 80] as const;
const WHITE = ramp7('#1a1c48', '#30386c', '#4c5c98', '#7488c4', '#a8bce8', '#dce8ff', '#ffffff');
export function paintPawn(lean: number, view: PaintView): { px: Px; ax: number; ay: number } {
  const { w: W, h: H, ax, ay } = QA_CANVAS, st = qaStage(view), b = new Solid7(), a = lean * D, c = Math.cos(a), n = Math.sin(a), foot = (lean >= 0 ? 15 : -15) * K;
  const at = (p: V3): V3 => { const x = p[0] * K - foot, z = p[2] * K; return [foot + x * c + z * n, p[1] * K, Math.max(0.4, z * c - x * n)]; };
  const m = b.stuff({ ramp: WHITE, gain: 1.7, lift: -0.06, gloss: 0.82, shine: 2, edge: true });
  b.loft('pawn', m, PROFILE.map(([z, r]) => ring([0, 0, z], [r, 0, 0], [0, r, 0], 10).map(at)), { cap: [true, true], dk: (i, j) => 0.16 * (hash(i, j, 7) - 0.5) });
  const d = paint7(b, st, [], W, H, null);
  edge(d.px, ENEMY_RIM);
  return { px: d.px, ax, ay };
}
