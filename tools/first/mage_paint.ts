// WHO PAINTS THE MAGE FOR THE BAKE, and her stand and run in the same hand as her casts. Until her painter stands (art/first/mage.ts) it is the bare jointed figure.
import { GUARD, MAGE_BUILD, RUN, STAND, poseAt } from '../../src/art/first/mage_bones';
import type { MageMove, More } from '../../src/art/first/mage_bones';
import { mageAt, tools } from '../../src/art/first/mage_moves';
import type { Move, P } from '../../src/art/first/mage_moves';
import { Bare, SPIN, bareMage } from '../../src/art/first/mage_bare';
import type { SIDES } from '../../src/art/first/mage_bare';
import { solve } from '../../src/art/skeleton';
import { sweepOf } from '../../src/art/first/mage_sweep';
import type { Shot } from './bake';

const T = tools(MAGE_BUILD, GUARD);
/** A move of art/first/mage_bones.ts as mine are told: a key at every so many of its moments, her hands from her own floor. */
function mine(m: MageMove, name: string, fps: number, keys: number): Move {
  const at = (f: number): P => {
    const { q, more } = poseAt(m, f / 30), s = solve(MAGE_BUILD, q), o: P = { ...(q as unknown as P), ...(more as More) };
    delete (o as Record<string, unknown>).from; delete (o as Record<string, unknown>).to; delete (o as Record<string, unknown>).lh2; delete (o as Record<string, unknown>).rh2; delete (o as Record<string, unknown>).mixK;
    return { ...o, rhIn: 2, rhx: s.handR[0], rhy: s.handR[1], rhz: s.handR[2], lhIn: 2, lhx: s.handL[0], lhy: s.handL[1], lhz: s.handL[2] };
  };
  const long = m.long * 30, k = Array.from({ length: keys + 1 }, (_, i) => T.at((i / keys) * long, at((i / keys) * long - (i === keys ? long : 0))));
  return T.move(name, k, { round: true, fps, ...(m.pace ? { travel: (t: number): number => m.pace! * t } : {}) });
}
export const standMove = mine(STAND, 'stand', 15, 12);
export const runMove = mine(RUN, 'run', 30, 20);

export const CANVAS = { w: 340, h: 260, ax: 170, ay: 176 };
const EDGE = [28, 130, 150, 110];
export function paintedMage(m: Move, i: number, side: (typeof SIDES)[number]): Shot {
  const o = mageAt(m, i / m.fps), g = new Bare(CANVAS.w, CANVAS.h, CANVAS.ax, CANVAS.ay, SPIN[side]);
  bareMage(g, MAGE_BUILD, o.s, o.hang, o.staff);
  const d = g.px, rim: number[] = [];
  for (let y = 1; y < g.h - 1; y++) for (let x = 1; x < g.w - 1; x++) { const k = (y * g.w + x) * 4; if (!d[k + 3] && (d[k - 1] || d[k + 7] || d[k + 3 - g.w * 4] || d[k + 3 + g.w * 4])) rim.push(k); }
  for (const k of rim) d.set(EDGE, k);
  // (the light her crystal swept: before her where it is nearer the eye)
  const sw = sweepOf(m, i, SPIN[side], CANVAS);
  if (sw) for (let k = 0; k < g.w * g.h; k++) if (sw.d[k * 4 + 3] && (d[k * 4 + 3] < 255 || sw.z[k] > g.d[k])) d.set(sw.d.subarray(k * 4, k * 4 + 4), k * 4);
  return { w: g.w, h: g.h, d, ax: CANVAS.ax, ay: CANVAS.ay };
}
