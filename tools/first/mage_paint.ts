// WHO PAINTS THE MAGE FOR THE BAKE: art/first/mage.ts, on what hangs loose by art/first/mage_loose.ts.
//   A MOVE THAT GOES ON FROM ANOTHER IS SWUNG AS ONE FILM WITH IT (`after`), so that hair, hat and robe never jump between two.
import { RUN, STAND } from '../../src/art/first/mage_bones';
import type { MageKey, MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import type { MageFrame } from '../../src/art/first/mage_loose';
import { paintMage } from '../../src/art/first/mage';
import { MOVES, told } from '../../src/art/first/mage_moves';
import type { Move } from '../../src/art/first/mage_moves';
import type { SIDES } from '../../src/art/first/mage_bare';
import type { Shot } from './bake';

export type Side = (typeof SIDES)[number];
export const NAME: Record<Side, SideName> = { front: 'se', back: 'ne', toward: 's', frontL: 'sw', sideL: 'w', backL: 'nw', away: 'n', side: 'e' };
export const CANVAS = { w: 380, h: 300, ax: 190, ay: 200 };
const LOOPS: Record<string, [MageMove, number]> = { stand: [STAND, 15], run: [RUN, 30] };

/** `m` with all it goes on from before it, and how many pictures (30 a second) those take. */
function chain(m: Move): { film: MageMove; before: number } {
  const row: { m: Move; till: number }[] = [{ m, till: Math.round(m.long * 30) }];
  for (let a = m.after?.(); a; a = a.m.after?.()) row.unshift({ m: a.m, till: a.f });
  const keys: MageKey[] = [];
  let t = 0;
  for (const { m: q, till } of row) { for (const k of told(q).keys) if (k.at <= till / 30 + 1e-6) keys.push({ ...k, at: t + k.at }); t += till / 30; }
  return { film: { name: m.name, rest: STAND.rest, keys, long: t }, before: Math.round(t * 30) - Math.round(m.long * 30) };
}
const FILMS = new Map<string, MageFrame[]>();
/** The pictures of a list of hers. */
export function filmFor(name: string): MageFrame[] {
  let f = FILMS.get(name);
  if (!f) {
    const m = MOVES[name];
    if (m) { const { film, before } = chain(m), all = filmOf(film).slice(before), each = 30 / m.fps; f = each === 1 ? all : all.filter((_, i) => i % each === 0); }
    else { const [l, fps] = LOOPS[name]; f = filmOf(l, fps); }
    FILMS.set(name, f);
  }
  return f;
}
export function paintedMage(name: string, i: number, side: Side): Shot {
  const F = filmFor(name), p = paintMage(F[Math.min(F.length - 1, i)], NAME[side], CANVAS);
  return { w: CANVAS.w, h: CANVAS.h, d: p.px.d, ax: CANVAS.ax, ay: CANVAS.ay };
}
