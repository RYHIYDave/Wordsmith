// WHICH PICTURES OF HER ARE BAKED, AND WHO PAINTS THEM. Until HERO CLERIC, FIGURE's painter is there: her bare jointed figure.
import { CF_SPIN, bareForm } from '../../src/art/first/cleric_bare';
import type { CfSide } from '../../src/art/first/cleric_bare';
import { paint } from '../../src/art/first/cleric_paint';
import type { Cam, Painted } from '../../src/art/first/cleric_paint';
import { FR, MOVES, STAND, poseOf } from '../../src/art/first/cleric_moves';
import type { Move, Pose } from '../../src/art/first/cleric_flail';
export interface Of { of: [string, number][]; loop?: number; hit?: number; stride?: number }
export const SPIN = CF_SPIN;
const ALL: Record<string, Move> = { ...MOVES, stand: STAND }, all = (m: string, shown: (i: number) => number = (i) => i): [string, number][] => Array.from({ length: ALL[m].frames }, (_, i) => [m, shown(i)]);
export const LISTS: Record<string, Of> = {
  stand: { of: all('stand', (i) => i - (i % 3)), loop: 0 },
  tap1: { of: all('tap1'), hit: 8 }, tap2: { of: all('tap2'), hit: 8 }, tap3: { of: all('tap3'), hit: 8 },
};
export const poseIn = (m: string, f: number): Pose => poseOf(ALL[m], f * FR);
export function figure(m: string, f: number, side: CfSide, cam: Cam): Painted {
  const p = poseIn(m, f);
  return paint(bareForm(p.s, { head: p.iron, shield: p.pane.s > 0.3 ? p.shield : null, blow: p.lag.map((v) => v * 1.4) as never, veil: [p.veil[0] - 6, p.veil[1], p.veil[2] - 10] }), cam, { rim: null });
}
void ({} as CfSide);
