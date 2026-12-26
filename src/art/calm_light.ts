// HOW A PICTURE OF THE RANGER OR THE MAGE IN THE PAINT OF THE OTHER TEN IS LIT (art/ranger_calm.ts, art/mage_calm.ts; behind their switches, off), so that in no move a plane, a sleeve or a skirt of theirs blinks:
//   WHILE ONE STANDS   the first picture of the stand is carried along on the body as it breathes (`Solid7.worn`): every place of it keeps its tone.
//   WHAT GOES ROUND    (a run, the Barrage) every picture has the mean light of eight moments of the round, and each part (a sleeve, a skirt) one shift for the whole of it, so that it is as light as while one stands.
//   A MOVE             each picture has the mean light of itself, the two before it and the two after; and each part has one shift for the whole of the move, so that over all of it it is as light as while one stands.
//   FROM ONE TO THE NEXT  a quarter of a second before and after a moment at which it has the stand's own pose, or comes out of another move or goes over into one (`Asked.anchors`), its light glides into that light, so that no
//                      sleeve and no boot is of another tone from one picture to the next.
//   ITS ENDS           where the pose is the stand's own, the picture is the stand's own, dot for dot; where only what is held differs (the arrow is gone from the string), the body wears that picture.
import { shiftOf } from './anew_solid';
import type { Drawn7, Places, Solid7, Told } from './anew_solid';
import type { Px } from '../engine/px';
import type { Posed, Skeleton } from './skeleton';

/** What the painter is told besides the pose. (`weights`: how much each of `amid` counts; none: all alike.) */
export interface Lit { amid?: readonly Solid7[]; weights?: readonly number[]; shifts?: ReadonlyMap<string, number>; worn?: Solid7['worn'] }
/** A moment at which a move's light is another's: the stand's own, or that of the move it comes out of or goes over into. */
export interface Anchor { at: number; lit: () => Lit }
/** A move as it is asked for here. `round`: from when on it goes round, and where the round ends; `F`: the time from one picture to the next. */
export interface Asked {
  /** Its name, the side it is seen from and what is held in the hand. */
  key: string;
  end: number;
  round: readonly [number, number] | null;
  F: number;
  solid: (t: number) => Solid7;
  told: (t: number, lit: Lit) => { solid: Solid7; told: ReadonlyMap<string, Told> };
  range: ReadonlyMap<string, readonly [number, number]>;
  /** Where its light is another's (in any order). */
  anchors: readonly Anchor[];
  /** The same move with one's own bow or staff, where another is held: the shifts are its, so that the body is of one tone whatever is in the hand (and a bow's own layer holds the bow alone). */
  plain?: Asked;
}
/** What was made last, kept: a list is painted in its order. */
function kept<T>(from: Map<string, T>, key: string, most: number, make: () => T): T {
  let v = from.get(key);
  if (v === undefined) { v = make(); from.set(key, v); if (from.size > most) from.delete(from.keys().next().value as string); }
  return v;
}
const SOLIDS = new Map<string, Solid7>(), ROUNDS = new Map<string, Lit>(), WHOLE = new Map<string, Map<string, number>>();

const amidOf = (a: Asked, ts: readonly number[]): Solid7[] => ts.map((t) => kept(SOLIDS, `${a.key}|${t.toFixed(5)}`, 64, () => a.solid(t)));
/** How long a move's light takes to become another's (seconds). */
const GLIDE = 0.25;
const near = (a: Asked, t: number): number[] => [-2, -1, 0, 1, 2].map((i) => t + i * a.F).filter((u) => u > -1e-6 && u < a.end + 1e-6);
/** By how much each part's light is raised or lowered over these moments together. */
function shiftsOf(a: Asked, all: readonly ReturnType<Asked['told']>[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const [name, want] of a.range) {
    const dots = all.flatMap((o) => o.told.get(name) ?? []);
    if (dots.length >= 8 * all.length) out.set(name, shiftOf(all[0].solid, dots, want));
  }
  return out;
}
/** The light of a moment of a move. */
export function litAt(a: Asked, t: number): Lit {
  if (a.round && t >= a.round[0] - 1e-6) {
    const [from, to] = a.round;
    return kept(ROUNDS, a.key, 12, () => {
      const eight = Array.from({ length: 8 }, (_, i) => from + ((to - from) * i) / 8), amid = eight.map((u) => a.solid(u));
      return { amid, shifts: a.plain ? litAt(a.plain, t).shifts : shiftsOf(a, eight.map((u) => a.told(u, { amid }))) };
    });
  }
  // (over the whole of the move: every other picture of it, at most thirty)
  const o = a.plain ?? a, whole = kept(WHOLE, o.key, 24, () => { const n = Math.min(30, Math.max(3, Math.round(a.end / a.F / 2))); return shiftsOf(o, Array.from({ length: n + 1 }, (_, i) => { const u = Math.min(a.end, Math.round((a.end * i) / n / a.F) * a.F); return o.told(u, { amid: amidOf(o, near(o, u)) }); })); });
  const ramp = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); }, amid = amidOf(a, near(a, t));
  let much = 0, by: Anchor | null = null;
  for (const r of a.anchors) { const v = 1 - ramp(Math.abs(t - r.at) / GLIDE); if (v > much + 1e-6) { much = v; by = r; } }
  if (!by) return { amid, shifts: whole };
  const other = by.lit(), all = other.amid ?? [], sum = all.reduce((n, _, i) => n + (other.weights?.[i] ?? 1), 0) || 1;
  return { amid: [...amid, ...all], weights: [...amid.map(() => (1 - much) / amid.length), ...all.map((_, i) => (much * (other.weights?.[i] ?? 1)) / sum)],
    shifts: new Map([...new Set([...whole.keys(), ...(other.shifts?.keys() ?? [])])].map((k) => [k, (whole.get(k) ?? 0) * (1 - much) + (other.shifts?.get(k) ?? 0) * much])) };
}

/** Whether two figures stand alike: every joint within a twentieth of a dot, every way it looks within half a degree; and, unless `bones` alone are asked for, what is drawn with them the same (an arrow on the string). */
export function oneFigure(a: { q: Posed; s: Skeleton }, b: { q: Posed; s: Skeleton }, bones = false): boolean {
  const flat = (v: unknown): number[] => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : []);
  for (const k of (bones ? ['out', 'gale', 'stow'] : ['draw', 'out', 'gale', 'stow', 'prop', 'pt']) as readonly ('draw' | 'out' | 'gale' | 'stow' | 'prop' | 'pt')[]) if (Math.abs((a.q[k] ?? 0) - (b.q[k] ?? 0)) > 0.02) return false;
  for (const k of Object.keys(a.s) as (keyof Skeleton)[]) {
    const v = flat(a.s[k]), w = flat(b.s[k]), most = v.length > 3 || Math.abs(Math.hypot(...v) - 1) < 0.01 ? 0.009 : 0.05;
    if (v.length !== w.length || v.some((x, i) => Math.abs(x - w[i]) > most)) return false;
  }
  return true;
}

/** A picture as it is worn: for each piece of the solid the places seen of it and the tone each has in `px`. `f`: that picture as it was painted, with the places its dots show. */
export function wornFrom(f: Drawn7 & { places?: Places }, px: Px, solid: Solid7): NonNullable<Solid7['worn']> {
  const { tri, u, v, seam } = f.places!, out = new Map<number, [number, number, number][]>();
  for (let k = 0; k < tri.length; k++) {
    if (tri[k] < 0 || f.stuff[k] < 0 || f.stuff[k] >= 1000 || f.piece[k] < 0 || seam?.[k] === 2) continue;
    const s = solid.stuffs[f.stuff[k]], t = s.ramp.findIndex((c) => c[0] === px.d[k * 4] && c[1] === px.d[k * 4 + 1] && c[2] === px.d[k * 4 + 2]);
    // (the darkest is the line's: no tone of the place's own)
    if (s.paint || t < 1) continue;
    const l = out.get(tri[k]);
    if (l) l.push([u[k], v[k], t]); else out.set(tri[k], [[u[k], v[k], t]]);
  }
  return out;
}
