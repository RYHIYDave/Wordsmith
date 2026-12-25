// THE FACE OF THE HUSHED, and what goes out of it: one hand for all of them, whoever paints the rest (art/city_folk.ts, city_two.ts,
// palace_folk.ts, palace_soldiers.ts). The owner's picks of 18 to 30 October, as October's painters had them (art/hushed.ts, hushed_watch.ts):
// people of the city, their words stolen: the face drained grey, the mouth hanging open, grey breath leaking out of it; the watch wear the
// Order's black gag, the breath seeping round it.
//
// THE RULES OF THIS FACE: it is never dark (its deepest tone is a slate violet, in any shade), there is no white in any eye, nothing red and
// no cloth on any mouth but the watch's black one; and it is a grown, worn, grieving face: long, the cheeks fallen in, the brow heavy.
import { TAU, clamp01, hash, lerp, mod } from './desert_kit';
import { lay, rgb } from './cult_light';
import type { Lit } from './cult_light';
import type { V3 } from './skeleton';

/** THE SKIN, drained: seven tones, the deepest a slate violet. */
export const DRAINED = ['#5a5474', '#6f6883', '#887e92', '#a0959f', '#b8adb1', '#cdc3c2', '#ddd5d0'] as const;
/** The same of those who worked in the sun: a breath of it left. */
export const DRAINED_TAN = ['#564d6a', '#6d6278', '#877b87', '#9f9296', '#b6a9a7', '#cbbfb8', '#dbd1c8'] as const;
/** The dark an eye lies in, the dull pink in it; the open mouth, and its depth; the shade under a cheekbone. Asleep; and once it has left him. */
export const MARKS = { deep: '#40385e', pink: '#c23f78', brow: '#7a6f88', bag: '#766c8b', gap: '#3a3154', gape: '#2a2242', hollow: '#93899a', nose: '#d5cbc8', under: '#978d9d' } as const;

/** A CLOTH'S COLOURS a third quieter (they had grown too loud for people whose words were stolen): the light of each tone stays, its colour goes back. */
export const quiet = <T extends readonly string[]>(tones: T, by = 0.36): T => tones.map((h, i) => {
  const [r, g, b] = rgb(h), y = 0.3 * r + 0.55 * g + 0.15 * b, k = i < 2 ? by * 0.5 : by, dim = i < 2 ? 1 : 0.94;
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, (v + (y - v) * k) * dim))).toString(16).padStart(2, '0')).join('');
}) as unknown as T;

type Ell = (m: number, piece: string, c: V3, r: V3, b?: number, carve?: boolean) => void;
type Cone = (m: number, piece: string, a: V3, b: V3, ra: number, rb: number, bl?: number) => void;
/** THE HEAD AS A SOLID, in the head's own lengths (forward, left, up; the neck's top at 47.4): three planes, a brow, two cheekbones, a long jaw
 *  that hangs. `jaw` 0 shut to 1 wide open. */
export function headSolid(E: Ell, Co: Cone, m: number, o: { jaw: number; ears?: boolean; broad?: number }): void {
  const w = o.broad ?? 1, j = o.jaw;
  E(m, 'face', [-0.5, 0, 53.9], [4.3, 3.8 * w, 4.3], 1);
  E(m, 'face', [1.5, 0, 50.0 - 0.4 * j], [2.9, 2.35 * w, 3.5 + 0.7 * j], 1.5);
  Co(m, 'face', [3.2, -0.5 * w, 47.2 - 0.9 * j], [3.2, 0.5 * w, 47.2 - 0.9 * j], 1.2, 1.2, 1.0);
  Co(m, 'face', [4.0, 0, 54.0], [5.1, 0, 51.7], 0.65, 0.9, 0.5);
  for (const s of [1, -1]) {
    Co(m, 'face', [3.9, s * 0.8, 55.2], [2.8, s * 3.2 * w, 54.9], 0.85, 0.8, 0.4);
    E(m, 'face', [2.8, s * 2.6 * w, 52.0], [1.25, 1.1, 0.8], 0.6);
    if (o.ears !== false) E(m, 'ear' + s, [-0.5, s * 3.9 * w, 52.4], [1.1, 0.7, 1.7], 0.2);
  }
}
/** WHAT IS DRAWN ON IT: the two sunk eyes with a dull pink dot in each, the open mouth (not under a gag), the fallen cheek. `at` gives a point of the
 *  head on the floor's own lengths; `right`: he looks to the picture's right. Gives back where his eyes are. */
export function drawFace(L: Lit, at: (f: number, l: number, u: number) => V3, o: { right: boolean; jaw: number; eyes: number; dead: boolean; gagged?: boolean; broad?: number; gaunt?: boolean }): [number, number][] {
  const eyes: [number, number][] = [], w = o.broad ?? 1;
  const x = (l: number): number => L.at(at(3.6, l, 53))[0];
  const r = o.right, side = x(1) < x(-1) === r ? 1 : -1;
  for (const s of [1, -1]) {
    const near = s === side, p = at(near ? 3.5 : 3.9, s * (near ? 2.15 : 1.4) * w, 53.3);
    lay(L, p, o.eyes < 0.3 ? ['..', 'dd', 'ss'] : r ? ['bb', 'dp', 'ss'] : ['bb', 'pd', 'ss'], { d: MARKS.deep, p: o.dead ? MARKS.deep : MARKS.pink, b: MARKS.brow, s: MARKS.bag }, 2.4);
    const q = L.at(p);
    if (o.eyes > 0.3 && !o.dead) eyes.push([q[0], q[1]]);
    // (a broad face more: the bone of the cheek lit, the cheek fallen in under it on either side)
    if (o.gaunt) lay(L, at(near ? 2.5 : 3.1, s * 2.7 * w, 51.0), r === near ? ['cc.', 'hh.', '.hh', '..h'] : ['.cc', '.hh', 'hh.', 'h..'], { c: MARKS.nose, h: MARKS.hollow }, 1.8);
    else if (near && !o.gagged) lay(L, at(2.7, s * 2.6 * w, 50.6), r ? ['h.', '.h'] : ['.h', 'h.'], { h: MARKS.hollow }, 1.6);
  }
  // (the nose: one lit edge, its shadow beside and under it)
  lay(L, at(5.4, 0, o.gagged ? 52.6 : 51.9), o.gagged ? ['n'] : r ? ['.n', '.n', 'u.'] : ['n.', 'n.', '.u'], { n: MARKS.nose, u: MARKS.under }, 2.6);
  if (!o.gagged) {
    const j = o.jaw;
    lay(L, at(4.0, side * 0.4, 49.3 - 0.4 * j), j > 0.75 ? ['gg', 'kk', 'kk'] : j > 0.45 ? ['gg', 'kk'] : j > 0.12 ? ['gg', 'gg'] : ['gg'], { g: MARKS.gap, k: MARKS.gape }, 3);
  }
  return eyes;
}

// ------------------------------------------------------------------------------------------------ THE BREATH
const PALE = ['#625b82', '#7f789f', '#9c95ba', '#b6b0cc', '#cbc6dc'].map(rgb);
/** (for a check: painted without it) */
export const MUTE = { on: false };
/** (for the pictures to look at: where the last mouth painted was) */
export const MOUTH = { x: 0, y: 0 };
/** THE GREY BREATH out of the mouth at `x`, `y`: one rolling wisp, out before the lips and up past the brow, thinning away. `size` 1 as he stands,
 *  2 a burst, 3 all that was in him. `side` the way he looks on the picture (1 right, -1 left); `jet` it is blown out before him (where to, on the
 *  picture) and not let go. `t` its moment: 0 to 1 is once round, without a seam. */
export function breathOut(L: Lit, x: number, y: number, z: number, size: number, side: number, t: number, seed: number, jet: readonly [number, number] | null = null): void {
  MOUTH.x = x; MOUTH.y = y;
  if (size < 0.08 || MUTE.on) return;
  const { px } = L, big = Math.max(0, size - 1), small = Math.min(1, size);
  const N = Math.round(12 + 9 * big), rise = (11 + 7 * small + 12 * big), out = 7.6 + 2.0 * small + 2.2 * big;
  const puffs: { x: number; y: number; r: number; l: number; n: number }[] = [];
  for (let i = 0; i < N; i++) {
    const l = mod(i / N + t, 1);
    if (l > 0.35 + 0.65 * small) continue;
    const e = 1 - (1 - l) ** 2.6, h = hash(i, seed, 881) - 0.5, h2 = hash(i, seed, 883) - 0.5;
    // (it rolls: over to one side and back as it climbs, each heap of it a little otherwise)
    const roll = Math.sin(l * 6.2 + seed) * (0.3 + 1.7 * l) * (1 + 0.8 * big) + h * l * 3.4 * (1 + 1.6 * big);
    const r = (0.35 + 1.2 * Math.sin(Math.min(1, l * 1.35 + 0.06) * 2.3)) * (0.7 + 0.3 * small + 0.95 * big) * (1 + 0.5 * h2) * (big > 0.5 && !jet ? 0.45 + 0.55 * Math.min(1, l * 3.4) : 1);
    if (jet) {
      const q = Math.hypot(jet[0], jet[1]) || 1, long = 9 + 8 * size, ej = 1 - (1 - l) ** 1.7;
      puffs.push({ x: x + (jet[0] / q) * long * ej + (-jet[1] / q) * roll * 0.9, y: y + (jet[1] / q) * long * ej - l * l * 13 + roll * 1.1, r: Math.max(1.3, r * (0.55 + 0.4 * l)) * (0.8 + 0.7 * hash(i, seed, 887)), l: l * 0.8, n: i });
    } else puffs.push({ x: x + side * out * e + roll, y: y + 0.6 - rise * l ** 1.25, r, l, n: i });
  }
  const thin = jet ? 0.12 : big > 0.5 ? 0.45 : 0.42;
  const R = Math.ceil(rise + 34 + 12 * size);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = Math.round(x) + i, Y = Math.round(y) + j;
    if (X < 0 || Y < 0 || X >= px.w || Y >= px.h || L.z[Y * px.w + X] > z) continue;
    let best = 0, lit = 0;
    for (const p of puffs) {
      const dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy) / p.r;
      if (d >= 1.12) continue;
      const f = 1.12 - d;
      // (blown out it is spray and not a rope: its edges are loose from the lips on)
      if (jet && d > 0.55 && hash(X, Y * 5 + p.n, seed + 7) < 0.3 + 0.5 * p.l) continue;
      // (towards its end it goes in holes)
      if (p.l > thin && hash(X * 3 + p.n, Y, seed) < ((p.l - thin) / (1 - thin)) * 0.95) continue;
      if (f > best) { best = f; lit = 0.8 - p.l * 0.68 - (dx * 0.5 + dy * 0.8) / p.r * 0.2; }
    }
    if (best <= 0) continue;
    const c = PALE[Math.max(0, Math.min(4, Math.floor(lit * 5)))];
    px.d.set([c[0], c[1], c[2], 255], (Y * px.w + X) * 4);
  }
}

// ------------------------------------------------------------------------------------------------ WHEN HE BREATHES IT
/** What the breath, the mouth and its moment are at frame `f` of a list: always there as he stands and goes; HELD IN through the warning, the mouth
 *  shut on it; BURSTING OUT with the blow and after it; in death it leaves him in one great breath (the lists' own `hush` tells that). */
/** (as he stands in a picture that is of no list) */
export const AT_REST = { hush: 1, jaw: 0.3 } as const;
export interface Breathing { hush: number; jaw: number; flick: number; way?: readonly [number, number] }
export function breathing(list: string, f: number, c: { frames: number; fps: number; loop?: boolean; hit?: number }, was: Breathing & { dead: number }, voice = Math.max(1, Math.round(c.frames / c.fps / 1.4))): Partial<Breathing> {
  const u = f / c.frames;
  if (c.loop) {
    const asleep = list === 'doze' || list === 'abed';
    // (his lips try a word, two or three times a round; no sound comes)
    const tries = Math.max(0, Math.sin(u * TAU * Math.max(1, Math.round(voice)) + 0.6));
    return { hush: asleep ? 0.55 : 1, jaw: asleep ? 0.2 : 0.26 + 0.4 * tries, flick: mod(u * voice, 1) };
  }
  if (list === 'die' || list === 'fly') return { hush: was.hush > 0 ? was.hush * (list === 'die' ? 1.15 : 1) : f === 0 ? 0.8 : 0, jaw: was.dead > 0.5 && was.hush < 0.1 ? 0.3 : Math.max(was.jaw, 0.4) };
  if (list === 'reel') return { hush: Math.max(1, was.hush * 1.4), jaw: 0.3 + 0.7 * clamp01(1 - f / 9) };
  if (list === 'wake') return { hush: clamp01(0.5 + f / 12), jaw: f < 3 ? 0.2 : 0.7 - 0.4 * clamp01((f - 4) / 8), flick: mod(f / 30, 1) };
  if (c.hit === undefined) return { hush: 1, jaw: 0.35, flick: mod(f / (c.fps * 1.4), 1) };
  const flick = mod((f - c.hit) / 16, 1);
  if (f < c.hit) return { hush: Math.max(0.06, 1 - f / 4), jaw: 0.34 * clamp01(1 - f / 4), flick };
  const a = f - c.hit;
  return a < 11
    ? { hush: 2.1 - a * 0.07, jaw: 1, flick: clamp01(0.3 + a / 14), way: [1, -0.32] }
    : { hush: lerp(1.3, 1, clamp01((a - 11) / 8)), jaw: lerp(0.8, 0.35, clamp01((a - 11) / 12)), flick };
}
