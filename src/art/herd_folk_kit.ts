// WHO LIVES ON THE WALKING HERD (the jungle's second floor): what their painters share. Nothing of the game imports these files: tools/herd_folk.ts
// bakes from them, godot/scripts/jungle/folk_*.gd shows them.
// A side is a number, 0 to 7: 0 looks to the right of the picture, 2 at the eye, 4 to the left, 6 away; each is truly turned, none is a mirror.
// Two painters, one sun (from the upper left): the herders, the lice and the hornets are solids of flat pieces (anew_solid.ts), measured in
// picture dots, x before it, y to its left, z up; the moss crab and the calf are painted as the great beasts are (beasts_ink.ts), in tiles.
import { Px } from '../engine/px';
import { Solid7, paint7 } from './anew_solid';
import type { Stage } from './skin';
import type { V3 } from './skeleton';

export const RIM = '#ff4f8a';
export interface Pic { w: number; h: number; ox: number; oy: number; d: Uint8ClampedArray }
export interface Clip { frames: number; fps: number; loop?: boolean; /** these sides only */ sides?: readonly number[]; /** the enemy's edge of light: not on the fallen, nor on what hides */ rim?: boolean }
export interface Folk { clips: Record<string, Clip>; paint: (clip: string, frame: number, side: number, rim: boolean) => Pic; /** its shade on the ground: half its length and half its breadth, dots */ shade: readonly [number, number] }

/** The picture's own ways for a figure turned to `side`: right, toward the eye along the ground, up. */
export function stage(side: number, W: number, H: number, ox: number, oy: number, big = 1): Stage {
  const a = (side * Math.PI) / 4, c = Math.cos(a) * big, s = Math.sin(a) * big;
  const to = (p: V3): V3 => [c * p[0] + s * p[1], s * p[0] - c * p[1], p[2] * big];
  return {
    under: new Px(W, H), over: new Px(W, H),
    at: (p: V3) => { const q = to(p); return [ox + q[0], oy + q[1] * 0.5 - q[2] * 0.866] as never; },
    near: (p: V3) => { const q = to(p); return q[1] * 0.866 + q[2] * 0.5; },
  } as unknown as Stage;
}
/** The figure painted. `glass`: these stuffs let what is behind them through (wings): `behind` is the same figure without them. */
export function shot(make: (glass: boolean) => Solid7, side: number, W: number, H: number, ox: number, oy: number, rim: boolean, glass: readonly number[] = [], big = 1): Pic {
  const p = paint7(make(true), stage(side, W, H, ox, oy, big), [], W, H, rim ? RIM : null);
  const d = new Uint8ClampedArray(p.px.d);
  if (glass.length) {
    const q = paint7(make(false), stage(side, W, H, ox, oy, big), [], W, H, rim ? RIM : null);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (glass.includes(p.stuff[k]) ? p.tone[k] < 6 && (x + y) & 1 : p.stuff[k] < 0 && q.px.d[k * 4 + 3]) for (let i = 0; i < 4; i++) d[k * 4 + i] = q.px.d[k * 4 + i];
    }
  }
  return { w: W, h: H, ox, oy, d };
}

// ---- a pose is a list of numbers, and between two poses lies every pose between them ----
export type Pose = Record<string, number | readonly number[]>;
export const ease = (k: number): number => k * k * (3 - 2 * k);
export function between<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return ((a as number) + ((b as unknown as number) - (a as number)) * k) as unknown as T;
  if (Array.isArray(a)) return (a as unknown[]).map((v, i) => between(v, (b as unknown as unknown[])[i], k)) as unknown as T;
  return Object.fromEntries(Object.entries(a as object).map(([n, v]) => [n, between(v, (b as Record<string, unknown>)[n], k)])) as T;
}
/** Keys: [frame, pose, how it is come to]: 'in' slow then fast, 'out' fast then slow, 'line'. */
export type Key<T> = readonly [number, T, ('in' | 'out' | 'line')?];
export function posed<T>(keys: readonly Key<T>[], f: number): T {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= f) i++;
  if (i + 1 >= keys.length) return keys[keys.length - 1][1];
  const [f0, a] = keys[i], [f1, b, how] = keys[i + 1], k = Math.max(0, (f - f0) / (f1 - f0));
  return between(a, b, how === 'in' ? k * k : how === 'out' ? 1 - (1 - k) * (1 - k) : how === 'line' ? k : ease(k));
}
/** Always the same number for the same place. */
export const chance = (n: number, m = 0): number => { const v = Math.sin(n * 12.9898 + m * 78.233) * 43758.5453; return v - Math.floor(v); };
