// THE DROWNED AS PICKED (floor 10; behind MOUNTAIN_TWO_ANEW, in place of the man with the hat). HIS PICKS ARE THE DESIGN: “Drowned cultists in rotting robes”; “The
// knight's height, hunched”; “Eyes glowing the Eye's gold”, burning out of their drowned faces; both arms lunge, it grabs and wrenches you; it collapses into
// water and weed; “Not a cartoon zombie”. THE BODY IS OCTOBER'S (drowned.ts, action_f9_fen.ts): the same solids at the same poses. HERE IS ONLY THE PAINT
// (picked_paint.ts), in the inks of his father's picture and of floor 10: the cult's violet robe sodden and dark, hanging in folds from his bent shoulders,
// rotted to rags at its hem; the fen's mud soaked up into it; weed over cowl and shoulders; the skin of the drowned, grey green and swollen, never white.
import { FROST_DROWNED } from './action_f9_fen';
import type { Mob, Moment } from './new_mobs3';
import { Figure, c01, cross, dot, fbm, h3, listOf, noise, paintFigure, step } from './picked_paint';
import type { Dot, Look, Painted } from './picked_paint';
import { stage, wornOn } from './skin';
import type { PaintView, Ring } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const INKS = {
  ink: Array.from({ length: 7 }, () => [14, 12, 36] as const),
  robe: [[22, 14, 38], [34, 22, 55], [50, 34, 74], [70, 49, 95], [95, 70, 118], [128, 101, 145], [172, 146, 178]],
  cowl: [[17, 11, 31], [26, 17, 45], [39, 27, 62], [56, 40, 81], [78, 59, 103], [109, 86, 130], [152, 128, 162]],
  stole: [[36, 14, 36], [58, 21, 46], [86, 32, 60], [114, 47, 74], [142, 67, 88], [172, 98, 108], [202, 138, 136]],
  skin: [[24, 29, 44], [38, 50, 60], [58, 74, 78], [82, 99, 94], [109, 124, 108], [138, 150, 124], [172, 178, 146]],
  mud: [[20, 20, 34], [31, 35, 40], [48, 52, 45], [70, 74, 52], [97, 99, 63], [130, 128, 80], [172, 164, 112]],
  weed: [[18, 28, 42], [24, 42, 46], [34, 61, 50], [51, 86, 56], [78, 114, 64], [112, 142, 80], [158, 174, 110]],
  dark: [[11, 8, 24], [16, 12, 33], [22, 18, 42], [30, 26, 52], [40, 36, 62], [52, 50, 74], [70, 68, 90]],
  gold: [[122, 40, 52], [186, 74, 48], [232, 122, 52], [252, 172, 80], [255, 210, 120], [255, 236, 176], [255, 250, 226]],
  water: [[34, 42, 66], [52, 68, 84], [78, 100, 104], [112, 134, 128], [152, 170, 156], [196, 206, 186], [236, 238, 220]],
  rime: [[50, 56, 84], [78, 88, 114], [112, 124, 146], [148, 160, 176], [184, 194, 202], [216, 222, 224], [244, 246, 242]],
  wet: [[92, 84, 124], [112, 104, 142], [134, 128, 160], [158, 152, 178], [184, 180, 198], [210, 208, 216], [238, 236, 234]],
  bog: [[12, 9, 20], [22, 17, 28], [36, 29, 36], [54, 45, 42], [78, 66, 50], [110, 96, 66], [150, 136, 92]],
  flame: [[96, 14, 58], [166, 26, 84], [234, 62, 120], [255, 130, 92], [255, 188, 84], [255, 228, 146], [255, 250, 224]],
  hand: [[42, 52, 58], [72, 86, 88], [104, 120, 114], [136, 152, 140], [164, 176, 162], [192, 202, 186], [222, 228, 212]],
  moss: [[18, 22, 26], [30, 37, 26], [48, 58, 28], [70, 82, 36], [96, 110, 46], [128, 142, 66], [166, 176, 102]],
} as const;
export const LIST = listOf(INKS);
export const inkOf = LIST.ink;
const SEAM = inkOf('ink', 0), TAU = Math.PI * 2;
export const CANVAS = { w: 220, h: 200, ax: 104, ay: 150 } as const;
export const VIEWS: readonly PaintView[] = ['front', 'rear', 'frontL', 'rearL'];
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// --- the stuffs' own drawing ---
const skinLook = (seed: number) => (d: Dot): Look => ({ s: 'skin', o: 1.6 * fbm(d.p[0] * 0.5 + seed, d.p[1] * 0.5, d.p[2] * 0.5) - 0.1, wet: 0.6 });
const weedLook = (d: Dot): Look => ({ s: 'weed', o: 1.8 * noise(d.v * 5 + d.p[0] * 0.2, d.p[2] * 0.7, 2) + 0.5 });
/** A ring's edge at `u` round (0 its front, a quarter its left). */
const onRing = (r: Ring, u: number): V3 => {
  if (r.pts) { const n = r.pts.length, q = (((u % 1) + 1) % 1) * n, i = Math.floor(q); return mix3(r.pts[i], r.pts[(i + 1) % n], q - i); }
  return add(r.c, add(mul(r.u, Math.cos(u * TAU)), mul(r.v, Math.sin(u * TAU))));
};
/** A length of cloth through rings: `at` (round, along), eased from ring to ring; its folds `fold` (how far out, in lengths). */
export function clothOf(rings: readonly Ring[], fold: (u: number, v: number) => number): (u: number, v: number) => V3 {
  const L = [0];
  for (let i = 1; i < rings.length; i++) L.push(L[i - 1] + Math.hypot(...sub(rings[i].c, rings[i - 1].c)) + 0.01);
  const whole = L[L.length - 1];
  return (u, v) => {
    const s = v * whole;
    let i = 0;
    while (i < rings.length - 2 && s > L[i + 1]) i++;
    const k = c01((s - L[i]) / (L[i + 1] - L[i])), P = [Math.max(0, i - 1), i, i + 1, Math.min(rings.length - 1, i + 2)].map((j) => onRing(rings[j], u)), q = [0, 1, 2].map((a) => 0.5 * (2 * P[1][a] + (P[2][a] - P[0][a]) * k + (2 * P[0][a] - 5 * P[1][a] + 4 * P[2][a] - P[3][a]) * k * k + (3 * P[1][a] - P[0][a] - 3 * P[2][a] + P[3][a]) * k * k * k)) as unknown as V3;
    const c = mix3(rings[i].c, rings[i + 1].c, k), out = norm(sub(q, c));
    return add(q, mul(out, fold(u, v)));
  };
}
/** HIS ROBE'S FOLDS: heavy and few, hung from his shoulders and dragging to the ground, each its own width; `x` where across a fold a place is (0 and 1 its
 *  valleys, the middle its ridge), `i` which. */
const FOLDS = [0, 0.085, 0.215, 0.315, 0.43, 0.535, 0.625, 0.755, 0.86, 1];
function foldAt(u: number, v: number, sway: number): { x: number; i: number } {
  const w = u + 0.022 * v * Math.sin(u * TAU * 2 + 1.1) + 0.012 * Math.sin(v * 7 + u * 25) * v + 0.006 * sway * v, q = ((w % 1) + 1) % 1;
  let i = 0;
  while (i < FOLDS.length - 2 && q >= FOLDS[i + 1]) i++;
  return { x: (q - FOLDS[i]) / (FOLDS[i + 1] - FOLDS[i]), i };
}
const robeFold = (u: number, v: number, sway: number): number => { const { x, i } = foldAt(u, v, sway), k = 0.25 + 1.45 * step(0.1, 0.95, v); return k * (1 - Math.abs(2 * x - 1) ** 1.7 - 0.62) * (0.8 + 0.4 * h3(i, 2, 1)); };
/** How much of his hem is rotted away, round it: tongues, no two alike. */
const rag = (u: number): number => { const n = 15, q = u * n, i = Math.floor(q), f = Math.abs(q - i - 0.5) * 2, deep = 0.05 + 0.16 * h3(i, 3, 7); return deep * f ** 1.4 + 0.045 * h3(Math.floor(u * 46), 1, 9); };

/** THE DROWNED at a moment of a move, from one of his four sides. */
export function paintDrowned(m: Moment, side: number, mob: Mob = FROST_DROWNED): Painted & { eyes: { p: readonly [number, number]; k: number }[] } {
  const st = stage(VIEWS[side], CANVAS.ax, CANVAS.ay, CANVAS), { s, q } = m, F = new Figure(), bits = mob.bits(st, m), glare = (1 - c01(q.out)) * (1 + 0.9 * c01(m.glint)), ph = m.wind * TAU;
  const under = mob.under?.(m) ?? false;
  // THE ROBE
  const torn = (deep: number) => (d: Dot): boolean => d.v > 1 - rag(d.u) * deep;
  // (his hands pale to frost as he grabs)
  let strand = 0, clump = 0;
  const cold = m.move === mob.attack.name ? 1.5 * c01((m.t - 0.35) / 0.2) * c01((1.05 - m.t) / 0.25) : 0;
  type Rod = { a: V3; b: V3; ra: number; rb: number };
  const groups = new Map<string, Rod[]>();
  let last: { of: string; g: Rod[] } | null = null;
  for (const b of bits) {
    const sh = b.shape;
    if (b.piece === 'robe' && sh.k === 'cloth') {
      const gone = torn(1), at = clothOf(sh.rings, (u, v) => robeFold(u, v, 0.35 * Math.sin(ph)) + 0.9 * step(0.8, 0.9, v));
      F.grid('robe', 'robe', 84, 46, at, (d) => {
        if (gone(d)) return null;
        // (worn through above the hem in two places)
        for (const [u0, v0, r] of [[0.11, 0.8, 0.05], [0.62, 0.74, 0.045]] as const) if (Math.hypot((d.u - u0) * 1.4, d.v - v0) < r * (0.7 + 0.6 * noise(d.u * 40, d.v * 40, 1))) return d.inside ? { s: 'dark', o: 0 } : null;
        if (d.inside) return { s: 'dark', o: -0.6 };
        const a = d.u * TAU, big = fbm(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6, d.v * 4), fine = fbm(Math.cos(a) * 5, Math.sin(a) * 5 + 3, d.v * 13), { x, i } = foldAt(d.u, d.v, 0.35 * Math.sin(ph)), run = noise(Math.cos(a) * 9, Math.sin(a) * 9, 4);
        // (torn in two places, the dark in it; a frayed light edge to the side)
        for (const [u0, v0, hu, hv] of [[0.47, 0.46, 0.02, 0.075], [0.3, 0.64, 0.016, 0.06], [0.88, 0.6, 0.016, 0.07]] as const) { const e = Math.hypot((d.u - u0 - 0.1 * (d.v - v0)) / hu, (d.v - v0) / hv); if (e < 0.85) return { s: 'dark', o: 0, own: 1 }; if (e < 1.35 && d.u > u0) return { s: 'robe', o: 1.6, hard: true }; }
        // (the bog soaked up into it from below, higher up some folds, run down it in streaks; a splash of it dried on his back)
        const soak = d.v + 0.1 * big + 0.24 * Math.max(0, run) + 0.04 * fine;
        if (soak > 0.84) return { s: 'mud', o: 1.3 * fine - 0.4 + (x < 0.1 ? -1.4 : 0), hard: true };
        if ((run > 0.17 && d.v > 0.36 + 0.3 * h3(i, 7, 7) && fine > -0.25) || Math.hypot((d.u - 0.56) * 5, d.v - 0.3) < 0.055 + 0.05 * fine) return { s: 'mud', o: -0.9, hard: true };
        // (a strand of weed stuck flat to it)
        for (const [u0, v0, v1, b] of [[0.41, 0.12, 0.44, 0.03], [0.66, 0.2, 0.62, -0.03]] as const) if (d.v > v0 && d.v < v1 && Math.abs(d.u - u0 - b * Math.sin((d.v - v0) * 11)) < 0.0095) return { s: 'weed', o: 0.4 + fine };
        // (its seams: down the middle of his back, and across under the shoulders; the stitches gone here and there)
        const seam = (Math.abs(d.u - 0.5) < 0.0075 && d.v > 0.2) || (Math.abs(d.v - 0.2 - 0.02 * Math.cos(a)) < 0.011 && Math.cos(a) < 0.2);
        if (seam && h3(Math.floor(d.v * 34), Math.floor(d.u * 40), 3) > 0.25) return { s: 'robe', o: -1.5, hard: true };
        // (each fold: a line of dark in its valley, a hard side, its ridge, along which the water shines in thin broken streaks)
        const deep = step(0.1, 0.3, d.v), valley = x < 0.09 || x > 0.94, ridge = Math.abs(x - 0.44) < 0.075 && d.v > 0.24;
        return { s: 'robe', o: (valley ? -2.1 * deep : 0) + (x > 0.6 && x <= 0.94 ? -0.75 * deep : 0) + (fine > 0.42 ? 0.6 : fine < -0.45 ? -0.7 : 0) - (soak > 0.74 ? 0.8 : 0), hard: true, streak: ridge && noise(d.v * 13 + i * 3, i, 6) > 0.12 };
      }, true, true, true);
    } else if (b.piece === 'sleeveL' || b.piece === 'sleeveR') {
      // (dragged tight over the arm by its own weight: creases across it, few, slanting)
      const arm = (v: number, a: number, k: number): NonNullable<Look> => { const c = ((v * 3.1 + 0.42 * Math.sin(a + 0.6) + k) % 1 + 1) % 1; return { s: 'robe', o: c < 0.13 ? -1.9 : c > 0.62 ? -0.6 : 0, hard: true, streak: Math.abs(c - 0.36) < 0.09 && noise(a * 1.7, v * 6, 8) > 0.1 }; };
      if (sh.k === 'rod') F.limb(b.piece, b.piece, [sh.a, sh.b], [sh.ra, sh.rb], (d) => arm(d.v, d.u * TAU, b.piece === 'sleeveL' ? 0.1 : 0.55), [0, 0, 1], 14);
      if (sh.k === 'cloth') {
        const k = b.piece === 'sleeveL' ? 0 : 0.4, at = clothOf(sh.rings, (u, v) => 0.32 * v * Math.sin(u * TAU * 5 + k * 9));
        F.grid(b.piece, b.piece, 40, 12, at, (d) => (d.v > 1 - 1.5 * rag(d.u + k) ? null : d.inside ? { s: 'dark', o: -0.4 } : d.v > 0.7 + 0.2 * noise(d.u * 12, k * 9, 2) ? { s: 'mud', o: -0.6, hard: true } : arm(d.v * 0.7 + 0.2, d.u * TAU, k)), true, true, true);
      }
    } else if (sh.k === 'ball' && b.piece === 'slime') {
      // THE WREATH OF WEED round his skirts, as full and as green as October's: a clump at each of its places, and strands that hang out of it
      const n = ++clump, c = sh.c, X = sh.ax, big = 1.28;
      F.ball('robe', 'wreath', c, [mul(X[0], big), mul(X[1], big), mul(X[2], 1.5)], (d) => { const f = Math.sin(d.p[2] * 2.6 + 2.2 * Math.sin((d.p[0] - d.p[1]) * 0.9 + n)); return d.v > 0.72 + 0.22 * noise(d.u * 14, n, 1) ? null : { s: 'moss', o: 0.9 + 1.2 * f + 0.8 * noise(d.p[0], d.p[1], d.p[2]), hard: true }; }, (q0) => 1 + 0.22 * noise(q0[0] * 3 + n, q0[1] * 3, q0[2] * 3));
      const out = norm([c[0] - s.pelvis[0] * 0.6, c[1] - s.pelvis[1] * 0.6, 0], [1, 0, 0]);
      for (const e of [-1, 1]) if (h3(n, e, 4) > 0.3) { const p0 = add(c, [-out[1] * e * 1.1 + out[0] * 0.9, out[0] * e * 1.1 + out[1] * 0.9, -0.4]), L = 2.2 + 2.6 * h3(n, e, 5); if (p0[2] > L) F.limb('robe', 'wreath', [p0, add(p0, [out[0] * 0.5, out[1] * 0.5, -L * 0.5]), add(p0, [out[0] * 0.3 + 0.4 * Math.sin(ph + n), out[1] * 0.3, -L])], [0.75, 0.6, 0.25], () => ({ s: 'moss', o: 0.6 }), [0, 0, 1], 6); }
    } else if (sh.k === 'rod') {
      // (rods end to end are one limb)
      const same = last && last.of === `${b.part}:${b.piece}` && last.g[last.g.length - 1].b === sh.a;
      if (!same) { last = { of: `${b.part}:${b.piece}`, g: [] }; groups.set(`${last.of}:${++strand}`, last.g); }
      last!.g.push(sh);
    } else if (sh.k === 'ball' && b.piece.startsWith('hand')) {
      // (his palm: swollen, broad at the knuckles, a tendon to each finger)
      F.ball(b.part, b.part, sh.c, [mul(sh.ax[0], 1.12), mul(sh.ax[1], 1.1), mul(sh.ax[2], 1.35)], (d) => ({ s: 'hand', o: 0.7 + cold + 0.9 * Math.sin(d.v * 22) + 1.2 * fbm(d.p[0], d.p[1], d.p[2]), wet: 0.6 }));
    }
  }
  // (limbs that were many rods, now each one: weed, stole, fingers, feet, forearms)
  for (const [key, g] of groups) {
    const [part, piece] = key.split(':');
    if (piece === 'cowl' || part === 'heap') continue;
    const pts = [g[0].a, ...g.map((r) => r.b)], r = [g[0].ra, ...g.map((x) => x.rb)];
    if (piece.startsWith('finger')) {
      // (his fingers: long, swollen at the knuckle, spread from one another, each lit apart from the next)
      const palm = bits.find((b) => b.part === part && b.shape.k === 'ball')!.shape as { c: V3; ax: readonly [V3, V3, V3] }, side = norm(palm.ax[2]), away = dot(sub(pts[0], palm.c), side), nth = Math.round(away / 0.5), wide = (x: V3, k: number): V3 => add(x, mul(side, dot(sub(x, palm.c), side) * k));
      const P3 = [wide(pts[0], 0.35), wide(pts[1], 0.75), wide(add(pts[2], mul(sub(pts[2], pts[1]), 0.5)), 1.0)];
      F.limb(part, part, P3, [r[0] * 1.05, r[1] * 1.15, r[2]], (d) => ({ s: 'hand', o: cold + (d.v > 0.8 ? -0.6 : 0.8) + (nth % 2 ? 0.9 : -0.5), wet: 0.4 }), [0, 0, 1], 7);
      continue;
    }
    if (piece === 'stole') { F.limb('stole', 'stole', pts, r, (d) => (d.v > 0.9 + 0.09 * Math.sin(d.u * 30) ? null : { s: 'stole', o: 1.8 * noise(d.v * 9, d.u * 3, strand) + 0.7 * Math.sin(d.v * 24) * 0.6 - 0.8 * step(0.6, 1, d.v) + 0.3, wet: 0.5 }), [0, 0, 1], 9); continue; }
    if (piece === 'weed') { F.limb(part === 'weed' ? 'weed' : part, 'weed', pts, r.map((x, i) => x * (0.95 + 0.45 * Math.sin(i * 2.1 + strand)) + 0.12), weedLook, [0, 0, 1], 7); continue; }
    F.limb(part, part, pts, r, part.startsWith('arm') ? (d) => ({ s: 'hand', o: 0.4 + 0.8 * cold + 1.6 * fbm(d.p[0] * 0.5, d.p[1] * 0.5, d.p[2] * 0.5), wet: 0.6 }) : skinLook(part.length + (part.endsWith('L') ? 1 : 4)), [0, 0, 1], 10);
  }

  // WHAT IS LEFT OF HIM: his robe fallen empty, flat, in folds that run every way, over the water that ran out of him; his stole across it, weed, the cowl lying open
  const slump = m.dying ? c01(q.gale) : 0;
  if (slump > 0.02) {
    const c: V3 = [s.pelvis[0] * 0.3, s.pelvis[1] * 0.3, 0], g = c01(slump * 1.3), edge = (a: number, k: number): number => 1 + 0.17 * Math.sin(a * 3 + 1 + k) + 0.11 * Math.sin(a * 7 + 2 * k) + 0.06 * Math.sin(a * 13);
    F.grid('pool', 'pool', 48, 6, (u, v) => { const a = u * TAU, r0 = (7 + 12 * slump) * v * edge(a, 0.4); return [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0, 0.12]; }, (d) => ({ s: 'water', o: 0.2 + 1.5 * step(0.86, 0.97, d.v) + (Math.sin(d.p[0] * 0.8 + 2 * Math.sin(d.p[1] * 0.35)) > 0.86 ? 1.6 : 0), own: 1 }), true, false);
    const lie = (x: number, y: number): number => 1.1 * Math.sin(x * 0.75 + 1.8 * Math.sin(y * 0.4)) + 0.8 * Math.sin(y * 0.9 + x * 0.5 + 2);
    F.grid('heap', 'heap', 60, 18, (u, v) => { const a = u * TAU, r0 = (4 + 9.5 * g) * v * edge(a, 1.7), x = Math.cos(a) * r0 * 1.1, y = Math.sin(a) * r0 * 0.95; return [c[0] + x, c[1] + y, Math.max(0.2, (1 - v ** 3) * (1.6 + 2.0 * g + 0.75 * lie(x, y)))]; }, (d) => {
      if (d.v > 0.8 + 0.18 * Math.abs(Math.sin(d.u * TAU * 8 + 1.5 * Math.sin(d.u * TAU * 3)))) return null;
      const f = lie(d.p[0] - c[0], d.p[1] - c[1]), big = fbm(d.p[0] * 0.22 + 3, d.p[1] * 0.22, 1);
      return d.v > 0.62 + 0.25 * big ? { s: 'mud', o: 0.8 * f, wet: 0.5 } : { s: 'robe', o: 1.0 * f + 1.4 * big - (f < -1.1 ? 1.4 : 0), wet: 0.7 };
    }, true, true);
    const hood = add(c, [5.5 * g, 4.5 * g, 1.2 + 1.2 * g]);
    F.ball('heap', 'hood', hood, [[4.4, 0, 0], [0, 4.0, 0], [0, 0, 1.6 + 1.2 * g]], (d) => { const w = sub(d.p, hood), o = Math.hypot(w[0] - 1.6, w[1] - 0.4); return o < 2.3 ? { s: 'dark', o: 0 } : { s: 'cowl', o: (o < 3 ? 1.4 : 0) + 1.3 * Math.sin(o * 3.1 + w[1]), wet: 0.7 }; });
    F.limb('heap', 'stole', [[-2, -3], [-5, -2], [-8, -4.5], [-12, -4]].map(([x, y]): V3 => add(c, [x * g, y * g, 3.2 - 0.23 * Math.abs(x) * g])), [1, 1.1, 1, 0.8], () => ({ s: 'stole', o: 0.5 }));
    for (let n = 0; n < 5; n++) { const a = n * 1.31 + 0.6, L = 8 + 5 * h3(n, 1, 3); F.limb('heap', 'weed', [0.25, 0.55, 0.8, 1.1].map((k, i): V3 => add(c, [Math.cos(a + 0.35 * Math.sin(i * 2 + n)) * L * k * g * 1.25, Math.sin(a + 0.35 * Math.sin(i * 2 + n)) * L * k * g * 1.1, Math.max(0.5, 3.4 - 3.2 * k)])), [0.8, 0.9, 0.7, 0.3], weedLook, [0, 0, 1], 6); }
  }

  // HIS HEAD: the cowl, deep, sodden, sagging off his crown; in it the face of a drowned man
  const [ff, fl, fu] = wornOn(st, s, 12), hc = add(s.head, add(ff, fu)), hr: V3 = [5.8, 5.4, 6.0], cam = (Math.atan2(dot(st.eye, fl), dot(st.eye, ff)) * 180) / Math.PI, toward = c01((110 - Math.abs(cam)) / 40);
  // (as October has it: he looks a little toward whoever sees him)
  const mid = (Math.max(-40, Math.min(40, cam * 0.8)) * toward * Math.PI) / 180, od = norm(add(mul(ff, Math.cos(mid)), mul(fl, Math.sin(mid)))), ol = norm(cross(fu, od)), living = !m.dying || q.gale < 0.72;
  if (living) {
    const open = (n: V3): number => Math.hypot(dot(n, ol) / 0.74, (dot(n, fu) + 0.12) / 0.86) + (dot(n, od) < 0 ? 9 : 0);
    F.ball('cowl', 'cowl', hc, [mul(od, hr[0]), mul(ol, hr[1]), mul(fu, hr[2])], (d) => {
      const n = norm(sub(d.p, hc)), o = open(n);
      if (o < 0.93) return null;
      if (d.inside) return { s: 'dark', o: -0.5 };
      // (its rim: the cloth turned over, thick, standing off him; its folds running back from it round the crown; the seam over the top; mud and moss below)
      if (o < 1.1) return { s: 'cowl', o: 0.5 + 0.5 * noise(n[0] * 6, n[1] * 6, n[2] * 6), hard: true };
      const big = fbm(dot(n, ff) * 1.4, dot(n, fl) * 1.4 + 4, dot(n, fu) * 1.4), up = dot(n, fu), f = Math.sin(o * 5.2 + 2.4 * big + 0.8 * up), low = -up + 0.5 * big;
      if (low > 0.62) return { s: 'mud', o: f };
      // (round the face its folds run with the opening; behind they fall from the crown into the neck)
      const behind = dot(n, od) < -0.1, c = (((behind ? Math.atan2(dot(n, ol), -dot(n, od)) * 1.15 + 0.5 * big + 0.62 + 0.25 * up : o * 0.95 + 0.35 * big + 0.1 * up) % 1) + 1) % 1;
      return { s: 'cowl', o: (c < 0.16 ? -1.7 : c > 0.66 ? -0.6 : 0) + (Math.abs(dot(n, fl)) < 0.07 && up > 0.1 && o > 1.5 ? -1.3 : 0) - 0.3, hard: true, streak: Math.abs(c - 0.4) < 0.09 && noise(n[0] * 5, n[1] * 5, n[2] * 5) > 0.1 };
    }, (q0) => 1 + 0.045 * Math.sin(5.2 * Math.hypot(q0[1] / 0.74, q0[2] / 0.86) + 1), 1.8);
    F.ball('cowl', 'cowl', add(add(hc, mul(ff, -2.6)), mul(fu, -3.4)), [mul(ff, 4.0), mul(fl, 4.8), mul(fu, 3.6)], (d) => ({ s: 'cowl', o: 1.3 * Math.sin(d.p[2] * 1.7 + d.u * 6) * 0.7 + fbm(d.p[0] * 0.4, d.p[1] * 0.4, d.p[2] * 0.4), wet: 0.8 }));
    const tip = [...groups].filter(([k]) => k.startsWith('cowl:cowl')).flatMap(([, g]) => g);
    if (tip.length) F.limb('cowl', 'cowl', [tip[0].a, ...tip.map((r) => r.b)], [tip[0].ra, ...tip.map((r) => r.rb)], (d) => ({ s: 'cowl', o: 0.8 * Math.sin(d.v * 16) }), [0, 0, 1], 9);
    // (in it nothing but the dark)
    F.ball('face', 'face', add(add(hc, mul(od, 0.6)), mul(fu, -0.7)), [mul(od, 4.0), mul(ol, 4.3), mul(fu, 5.0)], () => ({ s: 'dark', o: 0, own: 1 }));
  }
  const seen = dot(od, st.eye) > 0.15 && living, fires = seen && glare > 0.2 ? [{ p: add(hc, add(mul(od, 6.5), mul(fu, -0.6))), r: 3.4, k: 1.2 * glare }] : [];
  const P = paintFigure(F, st, CANVAS, inkOf, SEAM, { fires, rim: !m.dying, colours: LIST.pal, ...(under ? { floor: 0 } : {}) }), eyes: { p: readonly [number, number]; k: number }[] = [];
  // HIS HEAD AS OCTOBER HAS IT, dot for dot: the hollow of the hood black, no face in it, and in that dark two round lamps well apart, the Eye's gold, as big and
  // as bright and in the same places. The paint is only in how they burn: a white heart to the upper left, the gold round it, an ember where the ring turns away.
  if (seen) {
    const level = norm([od[0], od[1], od[2] * 0.4]), e = P.at(add(add(hc, mul(level, hr[0] * 0.9)), [0, 0, -0.6])), X = Math.floor(e[0]) - 6, Y = Math.floor(e[1]) - 4, hot = glare > 1.2 ? 1 : 0, lit = glare > 0.05;
    const HOLLOW = ['..kkkkkkkk..', '.kkkkkkkkkk.', 'kkggkkkkggkk', 'kgWhgkkgWhgk', 'kghhekkghhek', 'kkgekkkkgekk', 'kkkkkkkkkkkk', '.kkkkkkkkkk.', '..kkkkkkk...'];
    HOLLOW.forEach((row, y) => [...row].forEach((ch, x) => {
      const k = (Y + y) * P.w + X + x;
      if (ch === '.' || !['cowl', 'face'].includes(P.name[k] ?? '')) return;
      P.d[k] = ch === 'k' || !lit ? inkOf('dark', 0) : inkOf('gold', ch === 'W' ? 6 : ch === 'h' ? 5 + hot : ch === 'g' ? (glare > 0.5 ? 3 : 2) + hot : 2 + hot);
    }));
    // (each lamp its own small light: the hollow round them stays black)
    if (lit) for (const x of [3, 9]) eyes.push({ p: [X + x, Y + 4], k: glare });
  }
  // THE BOG OUT OF HIM: a thick rope of it, black, its upper side catching the light, tearing into gouts as it falls; weed in it
  if (m.move === FROST_DROWNED.more!.retch.name) {
    const pour = m.t < 0.8 || m.t > 1.5 ? 0 : c01((m.t - 0.8) / 0.08) * c01((1.5 - m.t) / 0.25), mouth = add(s.head, add(mul(s.face[0], 5.2), mul(s.face[2], -1.6)));
    const dab = (p: V3, st0: string, tone: number): void => { const pt = P.at(p), x = Math.floor(pt[0]), y = Math.floor(pt[1]), k = y * P.w + x; if (x >= 0 && y >= 0 && x < P.w && y < P.h && !(P.name[k] && P.near(p) < P.z[k] - 1.5)) P.d[k] = inkOf(st0, tone); };
    if (pour > 0) for (let u = 0; u < 1; u += 0.006) {
      const go = 2 + 31 * u, w = (0.9 + 2.6 * Math.sqrt(u)) * (0.75 + 0.5 * noise(u * 9 - m.t * 22, 1, 1)) * pour, z = mouth[2] - 13 * u - 16 * u * u + 1.2;
      if (z < 0.6 || noise(u * 14 - m.t * 26, 5, 2) < -0.62 + 0.75 * u - 0.3 * pour) continue;
      const sway = 1.4 * Math.sin(u * 6 - m.t * 16) * u;
      for (let a = -w; a <= w; a += 0.45) for (let e = -w * 0.7; e <= w * 0.7; e += 0.5) if ((a / w) ** 2 + (e / (w * 0.7)) ** 2 <= 1) dab([mouth[0] + go, mouth[1] + a + sway, z + e], noise(u * 20 - m.t * 22, a, e) > 0.34 ? 'weed' : 'bog', 2.1 + 2.6 * (e / w) - 0.8 * (a / w) + 1.6 * noise(u * 26 - m.t * 24, a * 0.8, 3));
    }
  }
  // --- what is on the wing: water, frost, bog: each drop a dot ---
  const drops: [V3, string][] = [...(mob.grains?.(st, m) ?? []).map((g): [V3, string] => [g[0], g[1]]), ...bits.flatMap((b): [V3, string][] => (b.shape.k === 'mote' ? [[b.shape.p, b.shape.c]] : []))];
  for (const [p, c] of drops) {
    if (under && p[2] < 0) continue;
    const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16), l = (r * 0.3 + g * 0.59 + b * 0.11) / 255, pt = P.at(p), x = Math.floor(pt[0]), y = Math.floor(pt[1]);
    if (x < 0 || y < 0 || x >= P.w || y >= P.h || (P.name[y * P.w + x] && P.near(p) < P.z[y * P.w + x] - 1.5)) continue;
    // (the frost lies on his hands in grains: his skin is seen between them)
    const at = y * P.w + x, rimy = b > r + 6 || (r > 200 && b > 90 && g < 160);
    const on = P.name[at] ?? '', nearHand = [-2, -1, 1, 2].some((q) => /^(hand|arm)/.test(P.name[at + q] ?? '') || /^(hand|arm)/.test(P.name[at + q * P.w] ?? ''));
    if (rimy && on && (!/^(hand|arm)/.test(on) || h3(x, y, 5) < 0.72)) continue;
    if (rimy && !on && nearHand && h3(x, y, 6) < 0.7) continue;
    if (rimy && P.name[at]) { P.d[at] = inkOf('rime', 1.5 + 3 * l); continue; }
    P.d[y * P.w + x] = r > 200 && b > 90 && g < 160 ? inkOf('rime', 6) : b > r + 6 ? inkOf('rime', 1 + 5.4 * l) : l < 0.45 && r > b ? inkOf(g > r ? 'weed' : 'bog', 1 + 7 * l) : inkOf('water', 1.2 + 4 * l);
  }
  return { ...P, eyes };
}
