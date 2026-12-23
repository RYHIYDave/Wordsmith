// THE PYRAMID'S OWN MONSTERS (the desert's fourth floor): WHAT ALL FIVE ARE BUILT WITH, over the desert's kit (art/desert_kit.ts: the
// parts, the joints, the poses). Behind the desert's switch, off; nothing of the game imports this but their bake and their pictures.
//
// THE FLOOR THEY STAND ON is dark: brown stone in a dim purple air, a torch's or a sunbeam's light on one side. So each of them carries
// something pale or gilded on what it is known by: the mummies' bone and old linen, the light on a beetle's back, the cobra's gold hood,
// the priest's headcloth round his black head, the guardian's sunlit stone. What burns in them is the enemy's pink and gold.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import type { Hit } from '../dev/sculpt';
import { Fig, STILL, TAU, dot3, hash, len3, lerp, lerp3, mod, shadeOf } from './desert_kit';

/** Old linen, tea-brown: never clean, never white. */
export const LINEN: Ramp = ['#24161e', '#573a34', '#92694a', '#d8ac74', '#fce6b4'];
/** The older layer under it. */
export const UNDER: Ramp = ['#1a1018', '#3a2628', '#664634', '#94694a', '#bf9366'];
export const BONES: Ramp = ['#3a2830', '#7c6458', '#bca588', '#ead9b4', '#fff6da'];
export const HOLLOW: Ramp = ['#0c0712', '#120a18', '#1a0f20', '#24152a', '#301c32'];
export const GILT: Ramp = ['#4e2030', '#8c4a20', '#d28a26', '#f8c846', '#fff4b4'];
export const LAPIS: Ramp = ['#12143c', '#1b2668', '#2a45a6', '#4468cc', '#86a4ec'];
export const REDDLE: Ramp = ['#3a101e', '#6c1e26', '#a6382c', '#cc5c3c', '#ea9064'];

/** How far along its rod a painted point of a rod lies, and how far round it (its own lengths; for what is wound round a limb). */
export function wound(h: Hit): number {
  const p = h.prim;
  if (p.k === 'cone') {
    const ab = sub(p.b, p.a);
    const l = len3(ab) || 1;
    const d = mul(ab, 1 / l);
    const v = sub(h.p, p.a);
    const s = dot3(v, d);
    const side = norm(cross(d, [0.31, 0.2, 0.93]), [1, 0, 0]);
    return s + dot3(v, side) * 0.42;
  }
  return h.p[2] + (h.p[0] - h.p[1]) * 0.22;
}
/** LINEN WOUND ROUND A THING: a dark edge under every turn of it, turns of unlike age, some of them frayed through. */
export const linen = (r: Ramp, wide = 2.9, seed = 1) => (h: Hit): string | null => {
  const s = wound(h) / wide;
  const n = Math.floor(s);
  const k = s - n;
  if (k < 0.27) return shadeOf(r, h.tone - 1.6);
  const age = hash(n, seed, 3);
  if (age < 0.16) return shadeOf(UNDER, h.tone);
  if (hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 6 + seed) < 0.07) return shadeOf(r, h.tone - 1);
  return age > 0.8 ? shadeOf(r, h.tone + 0.7) : null;
};
/** A LIMB IN LAYERS: cuffs of cloth one over the other's edge, some of them gone, so that its outline is stepped and torn. */
export function layers(g: Fig, m: number, piece: string, a: V3, b: V3, ra: number, rb: number, n: number, seed: number, gone = 0.15): void {
  for (let i = 0; i < n; i++) {
    if (hash(i, seed, 11) < gone) continue;
    const r = lerp(ra, rb, (i + 0.5) / n) * (0.92 + hash(i, seed, 12) * 0.24);
    const o: V3 = [(hash(i, seed, 13) - 0.5) * r * 0.24, (hash(i, seed, 14) - 0.5) * r * 0.24, 0];
    g.cone(m, piece, add(lerp3(a, b, i / n), o), add(lerp3(a, b, (i + 0.92) / n), o), r * 0.84, r * 1.1, 0.35, 'wrap');
  }
}
/** A LOOSE END OF A BAND: from `root`, thrown along `way` and falling as it goes, waving, turning on itself; never under the floor. */
export function trail(g: Fig, m: number, piece: string, root: V3, way: V3, long: number, wide: number, fall: number, wave: number, ph: number, torn = 3): void {
  const N = Math.max(6, Math.round(long / 4));
  const pts: V3[] = [];
  const w: number[] = [];
  const ac: V3[] = [];
  const d = norm(way);
  const side = norm(cross(d, [0, 0, 1]), [0, 1, 0]);
  const up = norm(cross(side, d), [0, 0, 1]);
  for (let j = 0; j <= N; j++) {
    const k = j / N;
    const p = add(add(root, mul(d, long * k)), add(mul(up, Math.sin(k * 7 + ph) * wave * k), add(mul(side, Math.cos(k * 5 + ph * 1.7) * wave * 0.7 * k), [0, 0, -fall * k * k])));
    pts.push([p[0], p[1], Math.max(0.7, p[2])]);
    w.push(wide * (0.8 + 0.35 * hash(j, ph, 4)));
    const t = Math.sin(k * 4.4 + ph) * 0.9 + 0.5;
    ac.push(norm(add(mul(side, Math.cos(t)), mul(up, Math.sin(t)))));
  }
  g.strip(m, piece, pts, w, ac, 0.42, torn, 'band');
}
/** AN OPEN HAND: the way it goes on from the wrist, the way its palm faces; fingers bent `curl` (0 flat to 1 a claw), `spread` apart, `long`. */
export function openHand(g: Fig, m: number, piece: string, wrist: V3, way: V3, palm: V3, k: number, curl: number, spread: number, long: number, thumb: 1 | -1, tip = m): void {
  const f = norm(way);
  const n = norm(sub(palm, mul(f, dot3(palm, f))), [0, 0, -1]);
  const s = cross(n, f);
  const mid = add(wrist, mul(f, 3 * k));
  g.cone(m, piece, wrist, mid, 1.5 * k, 1.9 * k, 0.8 * k);
  g.ellOn(m, piece, mid, mul(f, 2.9 * k), mul(s, 2.7 * k), mul(n, 1.25 * k), 0.8 * k);
  const bow = (a: number, d: V3): V3 => add(mul(d, Math.cos(a)), mul(n, Math.sin(a)));
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * 1.32;
    const d = norm(add(f, mul(s, (i - 1.5) * 0.26 * spread)));
    const l = long * [0.82, 1, 0.96, 0.74][thumb > 0 ? 3 - i : i] * k;
    const a = add(add(mid, mul(f, 2.1 * k)), mul(s, o * k));
    const b = add(a, mul(bow(curl * 0.5, d), l * 0.5));
    const c = add(b, mul(bow(curl * 1.5, d), l * 0.55));
    g.cone(m, piece + 'f' + i, a, b, 0.82 * k, 0.72 * k, 0.25 * k, 'finger');
    g.cone(tip, piece + 'f' + i, b, c, 0.72 * k, 0.36 * k, 0.25 * k, 'finger');
  }
  const a = add(mid, mul(s, thumb * 2.1 * k));
  const b = add(a, mul(norm(add(add(f, mul(s, thumb * 1.1)), mul(n, 0.4 + curl * 0.4))), long * 0.42 * k));
  g.cone(m, piece + 't', a, b, 0.95 * k, 0.75 * k, 0.4 * k, 'finger');
  g.cone(tip, piece + 't', b, add(b, mul(norm(add(f, mul(n, curl))), long * 0.34 * k)), 0.75 * k, 0.4 * k, 0.25 * k, 'finger');
}
/** THE TOMB'S OWN SIGNS, nobody's writing: a stroke, a chevron, a bar, a dotted hook, in a cell one wide and one high (`x`, `y` 0 to 1). */
export function sign(n: number, x: number, y: number): boolean {
  if (x < 0.12 || x > 0.88 || y < 0.1 || y > 0.9) return false;
  switch (Math.floor(mod(n, 6))) {
    case 0: return Math.abs(x - 0.5) < 0.12 || (y > 0.68 && Math.abs(x - 0.5) < 0.36);
    case 1: return Math.abs(y - 0.3 - Math.abs(x - 0.5)) < 0.13;
    case 2: return Math.abs(y - 0.28) < 0.1 || Math.abs(y - 0.7) < 0.1;
    case 3: return (x < 0.34 && y > 0.2) || (y > 0.66 && x < 0.8);
    case 4: return Math.abs(Math.hypot(x - 0.5, (y - 0.5) * 0.9) - 0.27) < 0.1;
    default: return Math.abs(y - 0.5 - Math.sin(x * TAU) * 0.2) < 0.12;
  }
}
/** A smooth way through points, `t` 0 to 1 (its body, a cord). */
export function along(S: readonly V3[], t: number): V3 {
  const x = Math.max(0, Math.min(S.length - 1.0001, t * (S.length - 1)));
  const i = Math.floor(x);
  const k = x - i;
  const p = (j: number): V3 => S[Math.max(0, Math.min(S.length - 1, j))];
  return [0, 1, 2].map((n) => {
    const [a, b, d, e] = [p(i - 1)[n], p(i)[n], p(i + 1)[n], p(i + 2)[n]];
    return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k ** 3);
  }) as unknown as V3;
}
/** ALL OF A FIGURE `k` TIMES ITS SIZE about its floor point, once it is built: its dots stay the picture's own, and it is painted in the
 *  lengths it was built in. */
export function grow(g: Fig, k: number): void {
  const m = (v: V3): V3 => mul(v, k);
  g.sc.prims.forEach((p, i) => {
    const c = { ...p, blend: p.blend * k, ...(p.cuts ? { cuts: p.cuts.map((q) => ({ n: q.n, o: q.o * k })) } : {}) };
    if (c.k === 'cone') Object.assign(c, { a: m(c.a), b: m(c.b), ra: c.ra * k, rb: c.rb * k });
    else if (c.k === 'tri') Object.assign(c, { a: m(c.a), b: m(c.b), c: m(c.c), thick: c.thick * k });
    else Object.assign(c, { c: m(c.c), axes: c.axes.map(m), ...(c.k === 'box' ? { round: c.round * k } : {}) });
    g.sc.prims[i] = c;
  });
  const was = g.whole ?? STILL;
  g.whole = { to: (q) => m(was.to(q)), way: (v) => m(was.way(v)), back: (p) => was.back(mul(p, 1 / k)) };
}
