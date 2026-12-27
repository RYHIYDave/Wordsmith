// WHO PAINTS THE MAGE FOR THE BAKE: art/first/mage.ts, on what hangs loose by art/first/mage_loose.ts, and the light her crystal swept by art/first/mage_sweep.ts.
//   HER THREE CASTS ARE SWUNG AS ONE FILM: each as it comes out of those before it (the next begins at the 14th picture of the one before), so that hair, hat and robe never jump between two.
import { RUN, STAND } from '../../src/art/first/mage_bones';
import type { MageKey, MageMove, SideName } from '../../src/art/first/mage_bones';
import { filmOf } from '../../src/art/first/mage_loose';
import type { MageFrame } from '../../src/art/first/mage_loose';
import { paintMage } from '../../src/art/first/mage';
import { NEXT, TAPS, told } from '../../src/art/first/mage_moves';
import { sweepOf } from '../../src/art/first/mage_sweep';
import { SPIN } from '../../src/art/first/mage_bare';
import type { SIDES } from '../../src/art/first/mage_bare';
import type { Shot } from './bake';

type Side = (typeof SIDES)[number];
const NAME: Record<Side, SideName> = { front: 'se', back: 'ne', toward: 's', frontL: 'sw', sideL: 'w', backL: 'nw', away: 'n', side: 'e' };
export const CANVAS = { w: 360, h: 280, ax: 180, ay: 190 };

/** The casts up to number `n`, one after the other, each but the last only till the next may begin. */
function chain(n: number): MageMove {
  const keys: MageKey[] = [];
  let at = 0;
  for (let k = 0; k <= n; k++) {
    const m = told(TAPS[k]), end = k < n ? NEXT / 30 : m.long;
    for (const q of m.keys) if (q.at <= end + 1e-6) keys.push({ ...q, at: at + q.at });
    at += end;
  }
  return { name: `casts to ${n + 1}`, rest: STAND.rest, keys, long: at };
}
const FILMS = new Map<string, MageFrame[]>();
/** The pictures of a list of hers. */
export function filmFor(name: string): MageFrame[] {
  let f = FILMS.get(name);
  if (!f) {
    const k = TAPS.findIndex((t) => t.name === name);
    f = k >= 0 ? filmOf(chain(k)).slice(k * NEXT) : filmOf(name === 'run' ? RUN : STAND, name === 'run' ? 30 : 15);
    FILMS.set(name, f);
  }
  return f;
}
export function paintedMage(name: string, i: number, side: Side): Shot {
  const p = paintMage(filmFor(name)[i], NAME[side], CANVAS), d = p.px.d, m = TAPS.find((t) => t.name === name);
  // (the light her crystal swept: before her where it is nearer the eye)
  const sw = m ? sweepOf(m, i, SPIN[side], CANVAS) : null;
  if (sw) for (let k = 0; k < CANVAS.w * CANVAS.h; k++) if (sw.d[k * 4 + 3] && (d[k * 4 + 3] < 255 || sw.z[k] > p.z[k])) for (let q = 0; q < 4; q++) d[k * 4 + q] = sw.d[k * 4 + q];
  return { w: CANVAS.w, h: CANVAS.h, d, ax: CANVAS.ax, ay: CANVAS.ay };
}
