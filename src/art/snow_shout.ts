// A FROZEN SHOUT, THREE WAYS, for one question: what does a shout look like that froze in front of the mouth it left? Each is a solid of
// ice hung in the air along `way` from the mouth, sculpted as the army is, so that it hides and shades and is hidden truly.
//   word    the word itself, CHARGE, in the game's own capitals (engine/font.ts), growing as it leaves him
//   breath  his breath: a torn plume, and the rings that ran out through it
//   voice   THE SOUND ITSELF: blades of ice, short and tall and short, as a voice rises and falls; as long as the rank it was meant for
import type { Ramp } from './kit';
import { add, cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import type { Hit } from '../dev/sculpt';
import { Fig, TAU, hash, shadeOf } from './snow_kit';
import type { Canvas } from './snow_kit';
import { ICE, LYING, vnoise } from './snow_army';
import type { Shot } from './snow_army';

export const SHOUT_CANVAS: Canvas = { w: 460, h: 300, ax: 110, ay: 200 };
/** Ice one can see into: violet deep, rose where the evening goes through it. */
const DEEP: Ramp = ['#28246c', '#443e9c', '#766ed8', '#beb2f8', '#fff4ea'];
const ROSE: Ramp = ['#5a3478', '#94508e', '#cc7c94', '#f4b09c', '#ffeccc'];
const GLYPH: Readonly<Record<string, readonly string[]>> = {
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'], E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
};
export type Way = 'word' | 'breath' | 'voice';

/** One of the three, from a mouth `up` high, along `f` of a figure turned `yaw`. */
export function shout(kind: Way, yaw: number, up: number, C: Canvas = SHOUT_CANVAS): Shot {
  const g = new Fig(yaw);
  const icy = (r: Ramp, snow = 1): number => g.sc.mat({ ramp: r, crease: 0.12, paint: (h: Hit) => {
    if (snow && h.n[2] > 0.72) return shadeOf(LYING, h.tone + 0.4);
    // (flaws in it: pale planes, and a rose light in its depth)
    const q = g.own(h);
    const v = vnoise([q[0], q[1], q[2] * 0.7], 7, 17), w = vnoise(q, 4, 23);
    return Math.abs(v - 0.5) < 0.022 ? shadeOf(ICE, h.tone + 1) : w > 0.72 ? shadeOf(r, h.tone + 1) : v < 0.27 ? shadeOf(ROSE, h.tone) : null;
  } });
  const ice = icy(DEEP);
  const clear = icy(ICE, 0);
  if (kind === 'word') {
    let x = 9;
    'CHARGE'.split('').forEach((c, n) => {
      const s = 3.7 + n * 0.62, z0 = up - s * 3.6 + n * 4.2;
      GLYPH[c].forEach((row, j) => row.split('').forEach((v, i) => {
        if (v !== '#') return;
        g.box(ice, 'l' + n, [x + (i + 0.5) * s, 0, z0 + (6.5 - j) * s], [s * 0.53, s * 0.62, s * 0.53], 0.25, 0.05);
      }));
      for (let i = 0; i < 5; i++) if (GLYPH[c][6][i] === '#' && hash(n, i, 3) < 0.75) g.cone(clear, 'd' + n + i, [x + (i + 0.5) * s, 0, z0], [x + (i + 0.5) * s, 0, z0 - 4 - hash(n, i, 4) * 11], 1.3, 0.15, 0.1);
      x += s * 6.1;
    });
  } else if (kind === 'breath') {
    // THE PLUME: torn tongues of it, out from the mouth and up a little, wider as it goes
    // (billows drawn out along its way, small and tight at his lips, great and torn at its end)
    for (let n = 0; n < 74; n++) {
      const k = ((n + hash(n, 1, 5)) / 74) ** 0.8, f = 4 + k * 146, a = hash(n, 2, 5) * TAU, wide = 1 + f * 0.2;
      const q = wide * Math.sqrt(hash(n, 3, 5)), r = 1.6 + f * 0.05 * (0.6 + hash(n, 4, 5) * 0.9);
      const c: V3 = [f, Math.cos(a) * q, up + f * 0.12 + Math.sin(a) * q];
      const way = norm([1, Math.cos(a) * 0.3, 0.12 + Math.sin(a) * 0.36]), side = norm(cross(way, [0, 0, 1]));
      g.ellOn(ice, 'plume' + (n % 5), c, mul(way, r * (1.9 + hash(n, 5, 5) * 1.6)), mul(side, r), mul(cross(side, way), r * 0.85), 2.4);
      // (wisps off its edge)
      if (q > wide * 0.72 && k > 0.2) g.rod(clear, 'wisp' + n, [c, add(c, mul(way, 12 + f * 0.09)), add(add(c, mul(way, 21 + f * 0.16)), [0, 0, Math.sin(a) * 6])], [r * 0.55, r * 0.35, 0.3], 0.6);
    }
    // THE RINGS of the sound, running out through it
    [[30, 13], [62, 23], [102, 34], [148, 46]].forEach(([f, R], n) => {
      const N = 22;
      const at = (i: number): V3 => { const a = (i / N) * TAU, q = R * (1 + 0.05 * Math.sin(a * 5 + n)); return [f + Math.cos(a * 3 + n) * 1.4, Math.cos(a) * q, up + f * 0.12 + Math.sin(a) * q]; };
      for (let i = 0; i < N; i++) {
        if (n === 3 && (i === 3 || i === 4)) continue;
        g.cone(clear, 'ring' + n, at(i), at(i + 1), 1.5 + n * 0.25, 1.5 + n * 0.25, 0.3);
        if (Math.sin((i / N) * TAU) < -0.1 && hash(i, n, 6) < 0.6) g.cone(clear, 'ring' + n, at(i), add(at(i), [0, 0, -3 - hash(i, n, 7) * 9]), 1.3, 0.12, 0.2);
      }
    });
  } else {
    // THE VOICE: three cries, each louder; blades strung on a thread of breath
    const loud = [6, 12, 20, 13, 7, 12, 24, 36, 27, 14, 9, 18, 34, 50, 56, 41, 24, 12, 6];
    const thread: V3[] = [];
    let x = 8;
    loud.forEach((h, n) => {
      const w = 3.0 + h * 0.05;
      const c: V3 = [x, 0, up + x * 0.12];
      thread.push(c);
      const lean = (hash(n, 1, 8) - 0.5) * 0.08;
      const tip = add(c, [h * lean + h * 0.12, 0, h]), low = add(c, [-h * lean + h * 0.05, 0, -h * 0.86]);
      // (a blade with four faces, its edge to the eye)
      const e: readonly V3[] = [[w, 0, 0], [0, w * 1.2, 0], [-w, 0, 0], [0, -w * 1.2, 0]];
      for (let i = 0; i < 4; i++) { const p = add(c, e[i]), q = add(c, e[(i + 1) % 4]); g.tri(n % 5 === 3 ? clear : ice, 'v' + n, p, q, tip, 0.35, 0.05); g.tri(ice, 'v' + n, p, q, low, 0.35, 0.05); }
      x += 8.6 + h * 0.06;
    });
    g.rod(clear, 'thread', thread, thread.map(() => 0.9), 0.3);
  }
  void norm; void cross; void mul;
  return { d: draw(g.sc, 'front', C.ax, C.ay, C), g, mouth: [0, 0, up], tip: [0, 0, up] };
}

export interface Bit { x: number; y: number; near: number; c: readonly [number, number, number] }
/** STRUCK at (`hx`, `hy`) of its picture: broken along its own flaws, the near pieces flung furthest, turned as they go; what is past
 *  `reach` still hangs whole. */
export function burst(s: Shot, hx: number, hy: number, reach: number, force: number, seed: number, C: Canvas = SHOUT_CANVAS): Bit[] {
  const { px, z } = s.d;
  const G = 17, out: Bit[] = [];
  const seedOf = (i: number, j: number): [number, number] => [(i + hash(i, j, seed)) * G, (j + hash(i, j, seed + 1)) * G];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
    const k = y * px.w + x;
    if (!px.d[k * 4 + 3]) continue;
    let best = 1e9, bi = 0, bj = 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const i = Math.floor(x / G) + a, j = Math.floor(y / G) + b, [cx, cy] = seedOf(i, j);
      const q = (x - cx) ** 2 + (y - cy) ** 2;
      if (q < best) { best = q; bi = i; bj = j; }
    }
    const [cx, cy] = seedOf(bi, bj);
    const dx = cx - hx, dy = cy - hy, r = Math.hypot(dx, dy) || 1;
    const p = Math.max(0, 1 - r / reach);
    const go = force * p ** 0.8 * (0.5 + hash(bi, bj, seed + 2) * 0.9);
    const spin = p * (hash(bi, bj, seed + 3) - 0.5) * 4.2;
    // (the blow came from below and the left: up and away with it)
    const ux = (dx / r) * 0.8 + 0.6, uy = (dy / r) * 0.8 - 0.1;
    // (the ink round it stays behind: a flung piece carries none of its own)
    if (p > 0 && !Number.isFinite(z[k])) continue;
    const n = Number.isFinite(z[k]) ? z[k] : 1.5 * (y - C.ay);
    const lx = x - cx, ly = y - cy, co = Math.cos(spin), si = Math.sin(spin);
    const c = [px.d[k * 4], px.d[k * 4 + 1], px.d[k * 4 + 2]] as const;
    for (const e of p > 0 ? [0, 0.5] : [0]) out.push({ x: cx + ux * go + (lx + e) * co - ly * si, y: cy + uy * go + (lx + e) * si + ly * co, near: n + (p > 0 ? 12 : 0), c });
  }
  return out;
}
export type { V3 };
