// WHAT TODAY'S SCULPTOR SHAPES, PAINTED BY THE NEW LIGHT (art/anew_solid.ts): a form that has to stay as it is to the dot (the Warrior's helm), or a
// thing already sculpted (his axes and hammers). The old sculptor (dev/sculpt.ts) finds its skin, dot by dot; the light, its shadow and its tones
// are the new tool's.
import { draw } from '../dev/sculpt';
import type { Hit, Sculpt } from '../dev/sculpt';
import { ramp7, ring } from './anew_solid';
import type { RGB, SkinDot, Solid7 } from './anew_solid';
import type { PaintView, Stage } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const mix = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k)) as unknown as RGB;
/** Seven tones from one of the kit's five: a deeper dark toward indigo, a paler light. */
export function seven(r: readonly string[]): readonly RGB[] {
  const c = ramp7(...r);
  return [mix(c[0], [18, 10, 44], 0.45), c[0], c[1], c[2], c[3], c[4], mix(c[4], [255, 252, 240], 0.55)];
}

/** The skin of `sc` laid into `b`, each piece of it a part named `pre` and its own name. `stage`: turned to his side. `each` gives a dot its stuff, may
 * turn the way it faces, may set its tone; it is told the colour the old stuff gave there of its own, if it did, and how many tones it was lifted. */
export function marched(b: Solid7, sc: Sculpt, view: PaintView, st: Stage, ax: number, ay: number, size: { w: number; h: number }, pre: string, each: (d: SkinDot, hit: Hit, mat: number, own: string | null, lift: number) => void): void {
  const got = new Map<number, SkinDot>();
  sc.mats.forEach((m, i) => {
    const old = m.paint;
    m.paint = (hit) => {
      const c = old?.(hit) ?? null, at = c ? m.ramp.indexOf(c) : -1;
      const d: SkinDot = { x: hit.x, y: hit.y, z: st.near(hit.p), n: hit.n, p: hit.p, name: `${pre}${i}:${hit.prim.piece}`, m: 0 };
      each(d, hit, i, c && at < 0 ? c : null, at >= 0 ? at - hit.tone : 0);
      got.set(hit.y * size.w + hit.x, d);
      return '#000000';
    };
  });
  draw(sc, view, ax, ay, size);
  b.skins.push(...got.values());
}

/** The solids of a sculpture for the light alone, a little within themselves: the shadow it throws. */
export function ghostOf(b: Solid7, sc: Sculpt): void {
  const quad = (p: V3, q: V3, r: V3, s: V3): void => { b.ghosts.push([p, q, r], [p, r, s]); };
  for (const p of sc.prims) {
    if (p.k === 'cone') {
      const t = norm(sub(p.b, p.a)), x = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y = cross(t, x);
      const A = ring(p.a, mul(x, p.ra * 0.8), mul(y, p.ra * 0.8), 7), B = ring(p.b, mul(x, p.rb * 0.8), mul(y, p.rb * 0.8), 7);
      for (let i = 0; i < 7; i++) quad(A[i], B[i], B[(i + 1) % 7], A[(i + 1) % 7]);
    } else if (p.k === 'tri') b.ghosts.push([p.a, p.b, p.c]);
    else {
      const [x, y, z] = p.axes, k = p.k === 'box' ? 0.8 : 0.62;
      const at = (a: V3, i: number, c: V3, j: number, e: V3, l: number): V3 => add(p.c, add(mul(a, i * k), add(mul(c, j * k), mul(e, l * k))));
      for (const [a, c, e] of [[x, y, z], [y, z, x], [z, x, y]]) for (const l of [1, -1]) quad(at(a, -1, c, -1, e, l), at(a, 1, c, -1, e, l), at(a, 1, c, 1, e, l), at(a, -1, c, 1, e, l));
    }
  }
}
