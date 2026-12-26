// HOW THE LOBSTER AND THE CRANE MOVE (floor 13): their lists together, for the bake (tools/pair_bake.ts) and for looking at them (tools/pair_look.ts).
// The poses themselves: art/lobster_moves.ts, art/crane_moves.ts.
import type { PaintView } from './skin';
import { paintLb } from './lobster';
import type { Painted7 } from './lobster';
import { paintCr } from './crane';
import { LB, LB_FINGER } from './lobster_moves';
import { CR } from './crane_moves';
import type { Move } from './lobster_moves';
import { CR_IN, LB_IN, entrancePainted } from './pair_entrance';
import type { Side } from './pair_entrance';

export type Who = 'lb' | 'cr';
export const MOVES: Record<Who, Record<string, Move<unknown>>> = { lb: LB as Record<string, Move<unknown>>, cr: CR as Record<string, Move<unknown>> };
/** (`f_` before a list of his: the finger alone, drawn over what he holds) */
export const LISTS: Record<Who, readonly string[]> = { lb: [...Object.keys(LB), ...LB_FINGER.map((l) => `f_${l}`), ...Object.keys(LB_IN)], cr: [...Object.keys(CR), ...Object.keys(CR_IN)] };
/** The lists of their entrance (art/pair_entrance.ts): each painted from one side only. */
const IN: Record<Who, Record<string, Move<unknown> & { view: Side }>> = { lb: LB_IN as never, cr: CR_IN as never };
export const oneSide = (who: Who, list: string): Side | null => IN[who][list]?.view ?? null;
export const moveOf = (who: Who, list: string): Move<unknown> => IN[who][list] ?? MOVES[who][list.replace(/^f_/, '')];
/** The picture shown for picture `i`: two go together but where every one is its own. */
export function shownFor(m: Move<unknown>, i: number): number {
  const t = (k: number): boolean => (m.fine ?? []).some(([a, b]) => k / m.fps >= a - 1e-6 && k / m.fps <= b + 1e-6);
  return t(i) || i === m.n - 1 || i % 2 === 0 ? i : i - 1;
}
export function pairPainted(who: Who, list: string, i: number, view: PaintView): Painted7 {
  const m = moveOf(who, list), t = i / m.fps;
  if (oneSide(who, list)) return entrancePainted(who, list, i);
  return who === 'lb' ? paintLb(LB[list.replace(/^f_/, '')].pose(t), view, null, list.startsWith('f_') ? 'finger' : undefined) : paintCr(CR[list].pose(t), view);
}
