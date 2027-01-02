// WHO PAINTS THE MAGE FOR THE BAKE: art/first/mage.ts, on what hangs loose by art/first/mage_loose.ts.
//   A MOVE THAT GOES ON FROM ANOTHER IS SWUNG AS ONE FILM WITH IT (`after`), so that hair, hat and robe never jump between two.
import { RUN, RUN_HOLD, RUN_TOWN, STAND, STAND_TOWN } from '../../src/art/first/mage_bones';
import type { MageKey, MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import type { MageFrame } from '../../src/art/first/mage_loose';
import { paintMage, paintMove } from '../../src/art/first/mage';
import { told } from '../../src/art/first/mage_moves';
import { MOVES } from '../../src/art/first/mage_more';
import type { Move } from '../../src/art/first/mage_moves';
import { SPIN } from '../../src/art/first/mage_bare';
import type { SIDES } from '../../src/art/first/mage_bare';
import { sweepOf } from '../../src/art/first/mage_sweep';
import type { Shot } from './bake';

export type Side = (typeof SIDES)[number];
export const NAME: Record<Side, SideName> = { front: 'se', back: 'ne', toward: 's', frontL: 'sw', sideL: 'w', backL: 'nw', away: 'n', side: 'e' };
export const CANVAS = { w: 380, h: 300, ax: 190, ay: 200 };
const LOOPS: Record<string, [MageMove, number]> = { stand: [STAND, 12.5], run: [RUN, 30], run_hold: [RUN_HOLD, 30], town_stand: [STAND_TOWN, 10], town_run: [RUN_TOWN, 30] };

/** `m` with all it goes on from before it, and how many pictures (30 a second) those take. */
function chain(m: Move): { film: MageMove; before: number } {
  const row: { m: Move; till: number }[] = [{ m, till: Math.round(m.long * 30) }];
  for (let a = m.after?.(); a; a = a.m.after?.()) row.unshift({ m: a.m, till: a.f });
  const keys: MageKey[] = [];
  let t = 0;
  for (const { m: q, till } of row) { for (const k of told(q).keys) if (k.at <= till / 30 + 1e-6) keys.push({ ...k, at: t + k.at }); t += till / 30; }
  return { film: { name: m.name, rest: STAND.rest, keys, long: t, ...(m.round ? { loops: true } : {}) }, before: Math.round(t * 30) - Math.round(m.long * 30) };
}
const FILMS = new Map<string, MageFrame[]>();
/** The pictures of a list of hers. */
export function filmFor(name: string): MageFrame[] {
  let f = FILMS.get(name);
  if (!f) {
    const m = MOVES[name];
    if (m) { const { film, before } = chain(m), all = filmOf(film, 30, /walk|^run/.test(name) ? RUN : STAND).slice(before), each = 30 / m.fps; f = each === 1 ? all : all.filter((_, i) => i % each === 0); }
    else { const [l, fps] = LOOPS[name]; f = filmOf(l, fps); }
    FILMS.set(name, f);
  }
  return f;
}
const ROUND = new Set(['stand', 'run', 'run_hold', 'town_stand', 'town_run', 'big_walk', 'big_walk1', 'big_walk3']), KEPT = new Map<string, ReturnType<typeof paintMove>>();
export function paintedMage(name: string, i: number, side: Side): Shot {
  const F = filmFor(name), of = (p: ReturnType<typeof paintMage>): Shot => ({ w: CANVAS.w, h: CANVAS.h, d: p.px.d, ax: CANVAS.ax, ay: CANVAS.ay });
  if (!ROUND.has(name)) return of(paintMage(F[Math.min(F.length - 1, i)], NAME[side], CANVAS));
  // (what goes round is painted as a whole, so that no plane of it blinks as she breathes)
  const k = `${name} ${side}`;
  if (!KEPT.has(k)) { KEPT.clear(); KEPT.set(k, paintMove(F, NAME[side], true, CANVAS)); }
  return of(KEPT.get(k)![i]);
}
/** What flies over her in a blow: the light her crystal swept, where nothing of her is before it. */
export function strokeFor(name: string, i: number, side: Side): Shot | null {
  const m = MOVES[name], sw = m ? sweepOf(m, i, SPIN[side], CANVAS) : null;
  if (!sw) return null;
  const F = filmFor(name), p = paintMage(F[Math.min(F.length - 1, i)], NAME[side], CANVAS), d = new Uint8ClampedArray(sw.d), her = p.px.d;
  for (let k = 0; k < CANVAS.w * CANVAS.h; k++) if (d[k * 4 + 3] && her[k * 4 + 3] === 255 && p.z[k] > sw.z[k] - 0.5) d[k * 4 + 3] = 0;
  return { w: CANVAS.w, h: CANVAS.h, d, ax: CANVAS.ax, ay: CANVAS.ay };
}
