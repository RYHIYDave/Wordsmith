// THE 210 MELDS OF THE SIX WORDS AND FINISHER, EACH ITS OWN PICTURE: the picture is the name, a thing one can point at (Torchlit a torch, Bloodletting a lancet over a
// bowl), drawn by hand, forty-eight to the slab's side, between 5 and 37.6 high, its two words' marks under it. X the first word's light, o the second's, and where a
// thing needs it one more (BONE). What lies in front is told last: a line of bare stone is left round it, so that it is known at twenty-four dots too.
import { arc, at, box, coil, dart, disc, ln, mirror, rope, spoke, star, turn, wave } from './runes_lines';
import type { Light, P2, Part, Rune } from './runes_lines';

export const BONE: Light = ['#140e1e', '#3c3448', '#9c94a4', '#e0d8dc', '#f8f4f0', '#ffffff'];
type Both = (X: Light, o: Light) => Rune;
/** One part: its light, its outline; `b` a broad plane, `t` its brightest step, `in` brighter places in it, `z` places in another light, `cut` what is taken out of it, `gap` the bare line round it. */
interface Lay { l: Light; d: string; b?: boolean; thin?: boolean; t?: number; in?: [string, number][]; z?: [string, Light][]; cut?: string; gap?: number }
const all = (...d: string[]): string => d.join(' ');
/** An outline with a band `w` broad laid along it: what must stay free round a thing that lies in front. */
function grown(d: string, w: number): string {
  const out = [d];
  for (const [, body] of d.matchAll(/M([^M]*)/g)) {
    const q: P2[] = []; let c = 'L';
    for (const [, k, rest] of `L${body}`.matchAll(/([LCZ])([^LCZ]*)/g)) {
      c = k; const n = (rest.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
      if (c === 'L') for (let i = 0; i + 1 < n.length; i += 2) q.push([n[i], n[i + 1]]);
      else if (c === 'C') for (let i = 0; i + 5 < n.length; i += 6) { const p = [q[q.length - 1], [n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]]; for (let j = 1; j <= 5; j++) { const t = j / 5, u = 1 - t, v = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; q.push([0, 1].map((a) => v.reduce((s, f, m) => s + f * p[m][a], 0)) as unknown as P2); } }
    }
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const u = [((b[0] - a[0]) / l) * w, ((b[1] - a[1]) / l) * w], e = 0.45;
      out.push(`M${a[0] - u[0] * e - u[1]} ${a[1] - u[1] * e + u[0]} L${b[0] + u[0] * e - u[1]} ${b[1] + u[1] * e + u[0]} L${b[0] + u[0] * e + u[1]} ${b[1] + u[1] * e - u[0]} L${a[0] - u[0] * e + u[1]} ${a[1] - u[1] * e - u[0]} Z`); }
  }
  return out.join(' ');
}
const pic = (lays: Lay[], dark?: string): Rune => ({ holes: dark ? [dark] : undefined, parts: lays.map((q, i): Part => { const out = [...(q.cut ? [q.cut] : []), ...lays.slice(i + 1).filter((f) => f.gap !== 0).map((f) => grown(f.d, f.gap ?? 1.7))];
  return { light: q.l, d: q.d, broad: q.b, thin: q.thin, top: q.t ?? (q.b ? 4 : 5), in: q.in, zones: q.z, out: out.length ? out : undefined }; }) });

const flame = (x: number, y: number, s = 1): string => at('M0 9 C-5 9 -7.4 6 -7.4 2.6 C-7.4 -0.4 -5 -2.4 -4 -5.4 C-2.4 -4.2 -2 -3 -1.8 -1.8 C-0.6 -4 0.2 -6.8 2.4 -9.4 C2.8 -5.4 7.4 -2 7.4 2.8 C7.4 6.4 4.8 9 0 9 Z', x, y, s);
const drop = (x: number, y: number, r: number): string => at('M0 -1.5 C0.35 -0.8 1 -0.3 1 0.35 C1 1 0.55 1.4 0 1.4 C-0.55 1.4 -1 1 -1 0.35 C-1 -0.3 -0.35 -0.8 0 -1.5 Z', x, y, r);
const heart = (x: number, y: number, s = 1): string => at('M0 15 C-9 8 -14.6 3 -14.6 -4 C-14.6 -9.4 -10.6 -12.4 -6.6 -12.4 C-3.4 -12.4 -1.2 -10.8 0 -8 C1.2 -10.8 3.4 -12.4 6.6 -12.4 C10.6 -12.4 14.6 -9.4 14.6 -4 C14.6 3 9 8 0 15 Z', x, y, s);
const lens = (x: number, y: number, s = 1): string => at('M-16 0 C-10 -10.4 10 -10.4 16 0 C10 10.4 -10 10.4 -16 0 Z', x, y, s);

/** A smooth closed outline through some places, "x y x y!": with a ! the place is a sharp corner. */
const sm = (t: string): string => {
  const q = [...t.matchAll(/(-?[\d.]+) (-?[\d.]+)(!?)/g)].map((m) => ({ x: +m[1], y: +m[2], c: m[3] === '!' })), n = q.length, g = (i: number): typeof q[0] => q[(i + n) % n];
  const pull = (i: number, k: number): string => { const a = g(i), u = g(i - 1), v = g(i + 1), lu = Math.hypot(a.x - u.x, a.y - u.y), lv = Math.hypot(v.x - a.x, v.y - a.y), f = a.c ? 0 : ((k > 0 ? lv : lu) / (lu + lv)) * 0.36 * k; return `${a.x + (v.x - u.x) * f} ${a.y + (v.y - u.y) * f}`; };
  return `M${q[0].x} ${q[0].y} ${q.map((_, i) => `C${pull(i, 1)} ${pull(i + 1, -1)} ${g(i + 1).x} ${g(i + 1).y}`).join(' ')} Z`;
};
/** Straight from place to place. */
const pg = (t: string): string => `M${[...t.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => `${m[1]} ${m[2]}`).join(' L')} Z`;
/** A blade from its root to its point, `w` broad; a tooth or an icicle from its root at `y0` to its point at `y1`. */
const bl = (x0: number, y0: number, x1: number, y1: number, w = 5, k = 0.68): string => { const l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l, h = w / 2, P = (r: number, b: number): string => `${x0 + u * r - v * b} ${y0 + v * r + u * b}`; return `M${P(0, -h)} L${P(l * k, -h)} L${P(l, 0)} L${P(l * k, h)} L${P(0, h)} Z`; };
const tri = (x: number, y0: number, y1: number, w = 4): string => `M${x - w / 2} ${y0} L${x + w / 2} ${y0} L${x} ${y1} Z`, tris = (...t: [number, number, number, number?][]): string => t.map((q) => tri(...q)).join(' ');
/** A chain's links laid from one place to another. */
const chain = (x0: number, y0: number, x1: number, y1: number, r = 2.6, w = 1.9): string => { const l = Math.hypot(x1 - x0, y1 - y0), a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, n = Math.max(2, 2 * Math.round(l / (r * 4.4))), at1 = (i: number): P2 => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n];
  return Array.from({ length: n + 1 }, (_, i) => (i % 2 ? at(turn(pg(`${-r * 1.15} ${-w * 0.62} ${r * 1.15} ${-w * 0.62} ${r * 1.15} ${w * 0.62} ${-r * 1.15} ${w * 0.62}`), a), ...at1(i)) : at(turn(arc(0, 0, r * 1.45 - w / 2, w, 0, 360, w, r - w / 2), a), ...at1(i)))).join(' '); };
/** A skull: its bone, and its dark places. */
const skull = (x: number, y: number, s = 1): [string, string] => [at('M0 -13 C7.4 -13 12 -8.4 12 -2 C12 2 10.4 4.6 8 6 L7.4 11.4 L-7.4 11.4 L-8 6 C-10.4 4.6 -12 2 -12 -2 C-12 -8.4 -7.4 -13 0 -13 Z', x, y, s),
  at(all('M-9 -3.4 L-2 -1.4 C-1.6 2.6 -3.6 4.2 -6 3.8 C-8.4 3.4 -9.4 0.6 -9 -3.4 Z', 'M9 -3.4 L2 -1.4 C1.6 2.6 3.6 4.2 6 3.8 C8.4 3.4 9.4 0.6 9 -3.4 Z', 'M0 2.4 L1.9 6 L-1.9 6 Z', 'M-3.3 8 L-1.7 8 L-1.7 11.6 L-3.3 11.6 Z M1.7 8 L3.3 8 L3.3 11.6 L1.7 11.6 Z'), x, y, s)];
const spear = (x0: number, y0: number, x1: number, y1: number, w = 2.8, h = 12, b = 4.2): string => { const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90, l = Math.hypot(x1 - x0, y1 - y0); return at(turn(`M0 0 L${b} ${h * 0.62} L${w / 2} ${h} L${w / 2} ${l} L${-w / 2} ${l} L${-w / 2} ${h} L${-b} ${h * 0.62} Z`, a), x1, y1); };
const cloud = (x: number, y: number, s = 1): string => at('M-10 7 C-13.6 7 -15.8 5 -15.6 2.4 C-15.4 0 -13.4 -1.4 -11 -1.4 C-10.6 -5.2 -7.4 -7.8 -3.4 -7.6 C-0.6 -7.5 1.6 -6.2 2.8 -4.2 C4 -5 5.4 -5.4 7 -5.2 C9.8 -4.8 11.8 -3.2 12 -1 C14.4 -0.8 16 0.8 15.8 3 C15.6 5.4 13.6 7 11 7 Z', x, y, s);
const bolt = (x: number, y: number, s = 1): string => at('M1 -11 L9 -11 L3.6 -2.6 L10 -2.6 L-7 11.4 L-2.6 1.8 L-9 1.8 Z', x, y, s);
const wisp = (x: number, y: number, s = 1): string => at('M-2 8 C-9 4 0 0 -6 -8 C5 -4 -1 2 4 8 Z', x, y, s);
const both = (d: string): string => `${d} ${mirror(d)}`;
/** What lies in the dark; blood; cold iron. */
const NIGHT: Light = ['#05060e', '#080b18', '#0b1022', '#0f1830', '#1a2a4e', '#35507e'], BLOOD: Light = ['#18040c', '#4a0818', '#96122c', '#d82c40', '#ff7c78', '#ffe0d4'], IRON: Light = ['#0c0e1a', '#262b42', '#566080', '#8c96b8', '#c2cae2', '#f4f7ff'];

/** Turned `deg` round its middle and set down. */
const turnAt = (d: string, deg: number, x: number, y: number, s = 1): string => at(turn(d, deg), x, y, s);

export const NAMED: Record<string, Both> = {
  // --- THE TWELVE
  // (a raven on a dead branch, its head sunk between its wings)
  brooding: (X, o) => pic([
    { l: o, d: all(rope([[4, 35], [14, 32.4], [28, 34.4], [44, 31.4]], 4.4, 2.6), rope([[13, 33], [9, 28], [5, 26]], 2.6, 0.8), rope([[36, 33], [41, 27]], 2.4, 0.8)) },
    { l: X, b: true, d: sm('5.6 19! 9 12.6 15 9.4 20 5.8 27.4 4.8 34 8.4 37.8 15 39.4 23 43 30! 38 29.4! 37 36.4! 32.4 30.6 25.4 31 19.6 28.4 16.4 23 16 18 11 17') },
    { l: BLOOD, d: disc(16.6, 13, 1.9), t: 5, gap: 1 }], all(rope([[24.6, 14], [30.6, 19], [33.4, 28]], 1.6, 0.8), rope([[21, 18], [26, 23], [28, 29]], 1.4, 0.6))),
  // (a dark tower leaning over you, seen from its foot)
  looming: (X, o) => pic([
    { l: o, b: true, d: pg('9 37.4 16.4 17 31.4 15 40.4 37.4'), t: 2 },
    { l: o, b: true, d: pg('6.4 9.4 12.6 8.4 13.6 12 18.6 11 17.8 5.8 26.8 4.6 27.6 9.4 32.8 8.6 32.4 5 39.4 4 40 15 33 20.4 16.6 22.6 8.4 18'), t: 3, in: [[pg('6.4 9.4 12.6 8.4 13.6 12 18.6 11 17.8 5.8 26.8 4.6 27.6 9.4 32.8 8.6 32.4 5 39.4 4 39.6 10.4 7.6 15'), 4]], gap: 1 },
    { l: X, d: all(pg('21.6 25.4 26 25 27 32.4 21.6 33')), t: 5, gap: 1 }], all(box(12.6, 15, 1.6, 4, 0), box(19.4, 15, 1.6, 4.6, 0), box(26.6, 14, 1.6, 4.6, 0), box(33.4, 12.6, 1.6, 4, 0))),
  // (a torch held up, its fire streaming; its head a cup, no bar: with one it was a cross lying down)
  torchlit: (X, o) => pic([
    { l: o, b: true, d: sm('19.6 21 16.6 14 21.4 4.6! 24.4 9.6 29 5.6 35 4.8! 33.6 8.4 37.6 11 42.4 9! 41.6 18 36.4 25 28.6 27.4'), in: [[sm('22 21 20.6 15 23.4 11! 26.6 14.6 30 10.6 33 10! 32.6 14 35.4 16.4 38.4 16! 35.6 21.6 28.6 25.6'), 4], [sm('25 20.4 24.6 17 27 17.4 31.4 14! 31 18.6 33.4 20! 30.6 22.6 27.6 23.4'), 5]] },
    { l: X, b: true, t: 5, d: 'M16.4 18.6 C20 23.6 24.4 27 30.6 29.4 C26.6 30.6 23.4 30.8 20.6 30.2 L12 37.4 L9 34.6 L15.8 25.8 C15.2 23.4 15.4 21 16.4 18.6 Z' }],
  'M14.6 26.2 L20.4 31.4 L19.2 32.6 L13.4 27.6 Z'),
  // (a crown bent and trodden into the dirt)
  scornful: (X, o) => pic([
    { l: X, b: true, d: turnAt('M-16 9 L-19 -8 L-9.6 1 L-8.4 -14 L0 0.4 L6.4 -15 L9.4 0.6 L21 -3.4 L15 9.4 C6 13 -8 13 -16 9 Z', -17, 23.4, 19.6) },
    { l: IRON, b: true, t: 3, d: pg('3.6 37.4 4.6 31 10 32.6 15 29.4 21 32 27 29.6 32 33 38 30.4 44.4 33.6 44 37.4') },
    { l: o, d: all(...[[-9, 3.4], [0.4, 4.4], [10, 3]].map(([x, y]) => turnAt(disc(x, y, 2.3), -17, 23.4, 19.6))), t: 5, gap: 1 }], ln(25, 7.4, 27, 15, 1.6, 0.6)),
  // (a knight's helm, its great plume)
  gallant: (X, o) => pic([
    { l: o, b: true, d: sm('18 10! 20 5 29 3.8 38 7 43 15 42 26 44 34! 38 31 36 22 31 13') },
    { l: X, b: true, d: 'M11 18 C12 11.6 18 8.4 24 9 C31 9.6 34.6 15 34.4 22 L36.6 31 L32 37.4 L17 37.4 L16 32 L4.6 25.4 Z' }],
  all(pg('7.6 21.4 21.4 18.6 21.4 21 6.4 23.8'), rope([[25, 11], [25.6, 24], [17.6, 32]], 1.5, 1), disc(14, 26.4, 1), disc(18, 25.4, 1), disc(17, 29, 1))),
  // (an eye shut up in a block of ice)
  coldeyed: (X, o) => pic([
    { l: o, d: 'M4.6 12.6 L13 5 L43.4 5 L35.4 12.6 Z', b: true, t: 5, in: [['M4 4 L44 4 L44 14 L4 14 Z', 5]], gap: 0 },
    { l: o, d: 'M37 13.6 L43.4 7.4 L43.4 30 L37 37 Z', b: true, t: 2, gap: 0 },
    { l: o, b: true, d: 'M4.6 14.2 L35.4 14.2 L35.4 37.8 L4.6 37.8 Z', t: 3, in: [['M7 17 L10.6 17 L7 24 Z', 5], ['M33 35.6 L29 35.6 L33 28.6 Z', 4]] },
    { l: BONE, d: lens(20, 26, 0.76), b: true, t: 5, gap: 1.2 },
    { l: X, d: disc(20, 26, 5), b: true, t: 4, gap: 0.6 }], 'M20 21.6 L22 26 L20 30.4 L18 26 Z'),
  // (a breastplate, and where the heart should be a hole)
  heartless: (X, o) => pic([
    { l: X, b: true, d: 'M11 5 L17.6 5 C19 9 29 9 30.4 5 L37 5 C37 11 38.6 14.6 42 17 C42 23 40 27 37.4 29.6 L37.4 37.8 L10.6 37.8 L10.6 29.6 C8 27 6 23 6 17 C9.4 14.6 11 11 11 5 Z' },
    { l: o, d: heart(24, 20.4, 0.84), gap: 0 }], all(heart(24, 20.2, 0.62), 'M10 33.2 L38 33.2 L38 34.8 L10 34.8 Z')),
  // (an iron fist, a rose crushed in it)
  callous: (X, o) => pic([
    { l: o, d: all(rope([[14, 15], [9, 9], [5, 10]], 2.2, 1.2), sm('30 10! 36 4.4 44 7! 40 12.6'), pg('34 32 39 30.6 42.4 36 36 37.4')), gap: 0.8 },
    { l: BLOOD, b: true, d: all(sm('13 15 12 9 16 5 23 4.4 31 5.4 34.4 10 32 15.6'), sm('3.8 20! 7.6 21 8 27.4 3.8 26.4'), sm('40.6 18! 43.6 22 41 28 37.6 24.4')) },
    { l: X, b: true, d: pg('9.4 20.6 13 17.6 32.4 17.6 36.6 20.6 35.6 29 32 31.6 33.6 37.4 13 37.4 14.4 31.6 10 29'), gap: 1.2 }],
  all(box(15.8, 17, 1.5, 7.6, 0), box(22, 17, 1.5, 7.6, 0), box(28.2, 17, 1.5, 7.6, 0), rope([[10, 26], [20, 26], [27, 29]], 1.5), rope([[17, 12], [19, 8], [25, 7.6], [28, 11], [24, 13.4], [21.6, 11.4]], 1.4, 1))),
  // (a scorpion's tail, fire at its sting)
  spiteful: (X, o) => pic([
    { l: X, b: true, d: all(rope([[34, 37], [40.6, 31], [40, 21], [33, 12.4], [23, 10]], 9.6, 7.4)) },
    { l: X, d: all(disc(16.4, 10.8, 5.6), sm('12 7 5 13 11 25! 11.6 18 18 14.6')), b: true, gap: 0.8 },
    { l: o, d: flame(12, 30.2, 0.8), b: true, gap: 0.8 }], all(ln(33.4, 29, 46, 32, 1.6), ln(34, 24, 45, 18, 1.6), ln(30, 18, 37, 9, 1.6), ln(24.6, 15, 27, 5, 1.6))),
  // (a lancet over a bowl)
  bloodletting: (X, o) => pic([
    { l: X, b: true, d: 'M6.4 25 L41.6 25 C41 32.6 34.6 36 30 36 L32 37.8 L16 37.8 L18 36 C13.4 36 7 32.6 6.4 25 Z', in: [['M10 27.6 L14 27.6 C15 31 16.6 33 19 34.4 C14 34 11 31.6 10 27.6 Z', 5]] },
    { l: o, b: true, t: 4, d: disc(24, 25, 14.6, 3.2), gap: 0.8 },
    { l: BONE, d: 'M42 5 L38 5.4 L30.4 11.2 L28.4 9.4 L16.4 19.6 L30.4 16.8 L32.6 15 L32.4 13.8 L41 8.4 Z' },
    { l: o, d: drop(13, 17.4, 2.4), gap: 0.8 }]),
  // (a dark sheet of ice, cracked, blood under it)
  blackice: (X, o) => pic([
    { l: o, d: 'M4 17 L12 27.6 L21 30 L37 28 L44 16 L44 23 L37.4 35 L21 37.6 L11 34.6 L4 24 Z', t: 4 },
    { l: o, d: 'M13 6.4 L35 5.4 L44 16 L37 28 L21 30 L12 27.6 L4 17 Z', cut: 'M14.4 8.8 L34 7.8 L41 16.2 L35.6 25.8 L21 27.6 L13.2 25.4 L6.8 17 Z', gap: 0.6 },
    { l: ['#04060e', '#070b18', '#0b1022', '#0f1830', '#1a2a4e', '#35507e'], b: true, d: 'M14.4 8.8 L34 7.8 L41 16.2 L35.6 25.8 L21 27.6 L13.2 25.4 L6.8 17 Z', gap: 0, in: [['M14.4 8.8 L21 8.4 L11 22 L6.8 17 Z', 5]] },
    { l: X, thin: true, gap: 0, d: all(ln(17, 8, 20, 13.4, 1.4, 2.6), ln(19.6, 12.8, 17.4, 19, 2.8), ln(17.6, 18.2, 24, 22, 2.6), ln(23.4, 21.6, 24.4, 28, 2.2, 1), ln(19.8, 13.2, 29, 15, 2.6), ln(28.4, 14.8, 33, 20, 2.4), ln(32.6, 19.4, 39, 20, 2.2, 1), ln(28.4, 15, 33, 10.4, 2.2, 0.8), ln(17.6, 18.6, 9, 20, 2.2, 0.8)) }]),
  // (a hooked, notched knife, poison running off it)
  wicked: (X, o) => pic([
    { l: IRON, d: ln(19, 29.6, 7, 37, 6, 5) },
    { l: X, b: true, d: sm('15.4 24.4! 23 22 27 17.6 26 12 21 8.4 13 7.4! 21 3.8 30 4.6 36.6 9.4! 33.8 11.6! 39.4 14.6! 35.8 17! 40 21! 35.6 22.6! 37.6 27.4! 32.4 27.6! 32 32! 27 31! 22.6 34.4!') },
    { l: o, d: all(drop(13.6, 14.6, 2.5), drop(19.6, 17, 1.8), drop(39, 33, 2.5)), gap: 0.5 }]),
  // (a flail's iron ball, whirling)
  nonstop: (X, o) => pic([
    { l: o, d: arc(27, 20.4, 14.8, 6.4, 118, -130, 0.8) },
    { l: IRON, d: chain(31, 13, 20, 23.4, 3.2, 2.2), gap: 1.2 },
    { l: X, b: true, d: all(disc(13, 29, 6.6), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => spoke(a + 10, 5, 10.4, 2.2, 0.3, [13, 28.6]))), gap: 1 },
    { l: X, d: ln(33, 11.4, 41.6, 4.4, 5.4, 4.4), gap: 1 }]),
  // (a stair that ends in the air)
  abrupt: (X, o) => pic([
    { l: X, b: true, d: 'M4 37.8 L4 33 L12 33 L12 26 L19.4 26 L19.4 19 L26.8 19 L26.8 12 L36 12 L33 16.4 L36.4 20 L32 25 L34 29.6 L29.4 33.4 L30.4 37.8 Z' },
    { l: o, d: 'M4 30 L9.6 30 L9.6 23 L17 23 L17 16 L24.4 16 L24.4 9 L38 9 L36.4 11.6 L27.2 11.6 L27.2 18.6 L19.8 18.6 L19.8 25.6 L12.4 25.6 L12.4 32.6 L4 32.6 Z', gap: 0.5 },
    { l: X, d: all('M38.6 16.6 L43 18.6 L41 23 L37.4 21 Z', 'M36.6 28 L41.6 30 L40.6 35.4 L35 33.8 Z'), gap: 0.6 }]),
  // --- LURKING
  // (iron bars forced apart by what is behind them)
  pentup: (X, o) => pic([
    { l: o, b: true, d: star(24, 21, 14, 9, 0.56) },
    { l: X, d: all(box(5, 5, 38, 4.4), box(5, 33, 38, 4.4), box(6.4, 8, 4, 26, 0), box(37.6, 8, 4, 26, 0), both(rope([[18.6, 8], [14, 21], [18.6, 34]], 3.8))), gap: 1.2 }]),
  // (a heap of ash, the fire alive in it)
  banked: (X, o) => pic([
    { l: X, b: true, t: 3, d: sm('4 37.4! 8 28 15 23.6 20 15 27 13.4 32 20 39 25 44 37.4!') },
    { l: o, d: all(rope([[25, 17], [21, 22.4], [26, 27], [22, 37]], 3, 3.4), rope([[25, 27], [32, 30], [34, 37]], 2.6, 3), rope([[22, 23], [14, 29], [13, 37]], 2.4, 3)), gap: 0.5 },
    { l: o, d: all(drop(17, 9.6, 1.9), drop(29, 7.6, 2.2), drop(37, 15, 1.7)) }]),
  // (a thorn branch sheathed in ice)
  glazing: (X, o) => pic([
    { l: o, b: true, d: tris([10, 13, 28, 6], [17.4, 12, 22, 5], [25, 13, 37.4, 7], [33, 13, 24, 5], [39.6, 11, 31, 6]) },
    { l: X, d: all(rope([[3.6, 15], [14, 10.6], [28, 13], [44.4, 7.4]], 5.4, 4.4), pg('11 10 15 3.6 17 10'), pg('25 11 31 5 30.6 12')), gap: 1 }]),
  // (a storm winding itself up over black peaks)
  brewing: (X, o) => pic([
    { l: IRON, b: true, t: 3, d: pg('4 37.4 11 28.6 16 33 23 26 29 33 35 28 44 37.4') },
    { l: X, d: all(coil(24, 14.6, 10, 1, 1.5, 160, 6, 4.6), ln(14, 16, 3.8, 21, 5.6, 0.8), ln(34, 12, 44.4, 7, 5.6, 0.8)) },
    { l: o, d: all(bolt(9.6, 27, 0.6), bolt(38.4, 22.4, 0.68)), gap: 0.9 }]),
  // (a wound gone bad)
  festering: (X, o) => pic([
    { l: X, b: true, t: 3, d: sm('8 9 18 5 29 6 40 9.6 42.6 20 39 30 30 33 18 32 7 28 5 18') },
    { l: BLOOD, b: true, d: sm('31.4 7.6! 32.4 15 27.4 22 25 30 17.4 33! 15.6 27 19 20 20.4 12.4') , t: 3, gap: 0.6 },
    { l: o, b: true, d: sm('29 11.4! 28 17 23.4 22 23 30 23.4 35 20.6 37.4 18 35 18.6 29 20 22 23 16'), t: 5, gap: 0 },
    { l: o, d: all(drop(31, 27, 2.4), drop(11.6, 19.6, 2)), gap: 0.8 }]),
  // (a stub of black candle on a skull, its flame as large as what is left)
  shortwicked: (X, o) => pic([
    { l: X, b: true, d: skull(24, 26.4, 0.94)[0] },
    { l: IRON, b: true, d: sm('18.4 13.6! 29.6 13.6! 30.4 18 31.4 22.6 28.6 22 27.6 18.6 24.6 19 23 23.6 20.4 22.6 19.6 18.6'), t: 4, gap: 0.9 },
    { l: o, b: true, d: flame(24, 9, 0.66), t: 5, gap: 0.6 }], skull(24, 26.4, 0.94)[1]),
  // (cracked earth, and one drop)
  parched: (X, o) => pic([
    { l: X, b: true, d: all(pg('7 23 17 22 19 27.4 12 30 5 28'), pg('19 22 30 21.6 32 26 21 27.4'), pg('32 21.6 41 23 43.4 28 34 27.4'), pg('4 30 12 32 14.4 37.4 4 37.4'), pg('14 31.4 20.6 29 30 28.6 29 37.4 17 37.4'), pg('32 28.6 43.6 30 44 37.4 31.4 37.4')) },
    { l: o, b: true, d: drop(24, 11.6, 5), in: [[drop(23.4, 12.6, 2.8), 4]] }]),
  // (a spear with two points)
  twofold: (X, o) => pic([
    { l: X, d: turnAt(all(box(-2, 2, 4, 23, 0.4), arc(0, -3, 7.6, 4.4, -6, 186)), 38, 21.4, 21.4) },
    { l: o, d: turnAt(all(pg('-9.6 -5 -11.4 -12 -7 -23 -4.6 -12 -5.4 -5'), pg('9.6 -5 11.4 -12 7 -23 4.6 -12 5.4 -5')), 38, 21.4, 21.4), b: true, t: 5, gap: 1.2 }]),
  // (a spider, waiting)
  patient: (X, o) => pic([
    { l: X, d: both(all(rope([[21, 16], [13, 12], [9, 4.8]], 2.8, 1), rope([[20, 18], [10, 17], [4.4, 22]], 2.8, 1), rope([[20, 20], [10, 25], [6, 34]], 2.8, 1), rope([[21, 22], [15, 29], [14, 37.4]], 2.8, 1))) },
    { l: X, b: true, d: all(disc(24, 26.4, 7.6, 9), disc(24, 14.6, 4.6, 4.2)), gap: 0 },
    { l: o, d: pg('21 22.6 27 22.6 24.8 27 27 31.4 21 31.4 23.2 27'), t: 5, gap: 0.9 },
    { l: o, d: all(disc(22.2, 13.4, 1), disc(25.8, 13.4, 1)), t: 5, gap: 0.5 }]),
  // (molten iron near the boil, in a pot hung on chains)
  simmering: (X, o) => pic([
    { l: X, d: both(chain(8.4, 6.6, 9.6, 16, 2.8, 2)) },
    { l: X, b: true, d: 'M5 18 L43 18 L40 31 C37 36.4 32 37.4 24 37.4 C16 37.4 11 36.4 8 31 Z' },
    { l: o, b: true, d: all(disc(24, 18.4, 16, 4), rope([[33, 20], [34, 25], [33.4, 30]], 4, 3.4)), gap: 0.9 },
    { l: o, d: all(disc(19, 10.4, 3), disc(28, 7.6, 2.2)) }]),
  // (a great helm, somebody awake in it)
  watchful: (X, o) => pic([
    { l: X, b: true, d: 'M11 11 C14 4.6 34 4.6 37 11 L38.6 27 L33 33 L24 37.4 L15 33 L9.4 27 Z' },
    { l: NIGHT, d: pg('11.4 16 24 18.6 36.6 16 36 21.6 24 23.8 12 21.6'), b: true, gap: 0 },
    { l: o, d: both(pg('14 18.2 21.4 19.8 20.8 22.2 15 21')), t: 5, gap: 0 }],
  all(disc(18, 28, 1.2), disc(22, 29.6, 1.2), disc(26, 29.6, 1.2), disc(30, 28, 1.2), box(11, 11.6, 26, 1.4, 0))),
  // (raw meat on a barbed hook)
  baited: (X, o) => pic([
    { l: o, d: chain(31, 5, 31, 11, 2.6, 2) },
    { l: BLOOD, b: true, d: sm('9 23 7 29 10.4 35 18 37.4 25 34 30 29 28 23 22 21 17 24 12.4 20.4'), in: [[sm('12 29 17 27 21 29 18 33 13 33'), 5]] },
    { l: X, d: all(rope([[31, 12], [35, 20], [33, 28], [25, 31.4], [17, 27.6], [15, 17], [15.6, 8]], 5.4, 2.6), pg('15.6 4.4 21.6 15.4 15.6 12.6 10 16')), gap: 1.1 }]),
  // (a great cat's face in the dark)
  stealthy: (X, o) => pic([
    { l: X, b: true, t: 2, d: sm('3.8 37.4! 4.4 26 10 19 9.6 8! 17 11 24 10 31 11 38.4 8! 38 19 43.6 26 44.2 37.4!') },
    { l: X, b: true, d: sm('11 9.6! 17.4 12.6 24 12 30.6 12.6 37 9.6! 36.6 20 33 29 28.4 35 24 36.4 19.6 35 15 29 11.4 20'), t: 3, gap: 0.8 },
    { l: o, d: both(pg('13.4 17 21.6 22 20 24.6 14.8 22.8')), t: 5, gap: 0.8 }], all(pg('20.6 27.6 27.4 27.6 24 31'), box(23.4, 30, 1.2, 3.4, 0))),
  // (a talon, and what it has taken)
  snatched: (X, o) => pic([
    { l: o, b: true, d: pg('17 16 27 18.4 29 27.4 21 34.4 11.6 30.6 10 21'), in: [[pg('17 16 27 18.4 20 23 10 21'), 5]] },
    { l: X, d: all(rope([[33, 11], [20, 6], [8, 11], [4.4, 23]], 6.4, 0.8), rope([[33, 12], [22, 15], [16.4, 24], [18, 33]], 6.4, 0.8), rope([[35, 13], [39, 23], [35, 32], [25, 37]], 6.4, 0.8), ln(43.6, 4, 33, 13, 7.4, 7)), gap: 1.1 }]),
  // (skulls in a heap, higher and higher)
  mounting: (X, o) => pic([
    { l: o, b: true, t: 3, d: pg('3.6 37.4 7 33.6 41 33.6 44.4 37.4') },
    { l: X, b: true, d: all(...[[13.4, 27], [34.6, 27], [24, 12.4]].map(([x, y]) => skull(x, y, 0.74)[0])), gap: 0.9 }],
  all(...[[13.4, 27], [34.6, 27], [24, 12.4]].map(([x, y]) => skull(x, y, 0.74)[1]))),
  // (a goblet running over)
  brimming: (X, o) => pic([
    { l: X, b: true, d: 'M10 11 L38 11 C38.4 20 33 25.4 26.6 26.6 L26.6 31 L34 34 L34 37.4 L14 37.4 L14 34 L21.4 31 L21.4 26.6 C15 25.4 9.6 20 10 11 Z' },
    { l: o, b: true, d: all(sm('8 12.4 13 8.6 19 5.4 24 7.6 30 5 35 8.4 40 12.4 32 15 16 15'), rope([[10, 12], [7.4, 18], [8, 25]], 4.6, 3), rope([[37, 12], [40.6, 17]], 4, 3)), gap: 0.9 },
    { l: o, d: all(drop(7.4, 32.4, 2.5), drop(41, 26, 2.8)), gap: 0.9 }]),
  // (a knife stuck in a plan)
  scheming: (X, o) => pic([
    { l: X, b: true, d: turnAt(all(pg('-15 -9 15 -9 15 10 -15 10'), box(-18, -12, 36, 5, 2), box(-18, 8, 36, 5, 2)), -8, 22.6, 24) },
    { l: o, d: all(bl(31.4, 14, 19.4, 29, 6.2, 0.5)), t: 5, gap: 1.3 },
    { l: BLOOD, d: all(ln(33, 12.4, 39.6, 5.4, 5, 4.6)), gap: 1.1 }], all(ln(9, 22, 15, 21.2, 1.5), ln(10, 27, 16, 26, 1.5), ln(30, 25.6, 35, 24.6, 1.5))),
  // (a skull under the water, its last breath going up)
  breathless: (X, o) => pic([
    { l: o, d: wave(3.8, 44.2, 8.4, 2, 2, 5) },
    { l: X, b: true, d: skull(21, 25, 1)[0] },
    { l: o, b: true, d: all(disc(37.4, 29, 3.6), disc(40, 20, 2.6)), t: 5 }], skull(21, 25, 1)[1]),
  // (a trapdoor sprung over its spikes)
  trapdoor: (X, o) => pic([
    { l: o, b: true, d: pg('11 4.8 37 4.8 39 17 9 17') },
    { l: X, d: pg('9 18.6 39 18.6 44.4 37.4 3.6 37.4'), cut: pg('12 21.4 36 21.4 39.4 34 8.6 34') },
    { l: NIGHT, b: true, d: pg('12 21.4 36 21.4 39.4 34 8.6 34'), gap: 0 },
    { l: BONE, d: tris([14, 34, 23.4, 5], [20.8, 34, 22, 5], [27.4, 34, 22, 5], [34, 34, 23.4, 5]), t: 4, gap: 0 }],
  all(box(19.4, 5, 1.4, 12, 0), box(27.4, 5, 1.4, 12, 0))),
  // (a spade in the heap, and what it has turned up)
  graveside: (X, o) => pic([
    { l: o, d: all(ln(33.6, 10, 27.4, 27, 3.6, 3.4), turnAt(arc(0, 0, 3.6, 2.6, 0, 360, 2.6, 2.8), 20, 34.6, 7), turnAt(pg('-5.6 0 5.6 0 5.6 12 -5.6 12'), 20, 28.6, 21)) },
    { l: BONE, b: true, d: skull(13, 24.4, 0.66)[0], gap: 1 },
    { l: X, b: true, t: 3, d: sm('3.6 37.4! 6 32 13 30.4 19 27.6 26 26.4 33 28 39 32 44.4 37.4!'), gap: 1 }], all(disc(10, 23.6, 2), disc(16, 23.6, 2))),
  // (a bow drawn as far as it goes)
  longdrawn: (X, o) => pic([
    { l: BONE, thin: true, d: all(ln(19, 5.4, 6, 21, 1.5), ln(19, 36.6, 6, 21, 1.5)), gap: 0 },
    { l: X, d: all(rope([[18, 4.8], [28, 8], [34, 14], [35.4, 21]], 2.6, 5.4), rope([[18, 37.2], [28, 34], [34, 28], [35.4, 21]], 2.6, 5.4)) },
    { l: o, d: all(spear(5, 21, 44.6, 21, 2.6, 10, 4.2), pg('4 21 7 17.6 13 17.6 10.4 21 13 24.4 7 24.4')), gap: 1 }]),
  // (a knife in a back)
  backstabbing: (X, o) => pic([
    { l: X, b: true, t: 3, d: all(sm('3.8 37.4! 5 29 13 25 24 23.4 35 25 43 29 44.2 37.4!'), sm('11 20 10.4 11 17 6 23.6 10 23.6 19 18 25.4')) },
    { l: BONE, d: bl(33, 14.4, 25.6, 31.4, 5.6, 0.7), t: 5, gap: 1.2 },
    { l: IRON, d: ln(33.6, 13, 37.4, 4.6, 5, 4.4), gap: 0.8 },
    { l: BLOOD, d: all(rope([[25, 28.6], [24, 33], [25, 37.4]], 4.4, 3.4), drop(31, 34, 1.9)), gap: 0.7 }]),
  // (an arrow in the eye of a skull)
  lethal: (X, o) => pic([
    { l: X, b: true, d: skull(19, 23.4, 1.06)[0] },
    { l: o, d: all(ln(25, 23, 41, 8, 3.2), pg('35 9.6 40 4.6 44.6 4.6 39 10.4'), pg('38.6 14 43.4 9 44.6 13 41 16.6')), gap: 1.2 }], skull(19, 23.4, 1.06)[1]),
  // (a sluice going up, the water under it)
  floodgate: (X, o) => pic([
    { l: X, d: all(box(4.4, 5, 5, 32.4), box(38.6, 5, 5, 32.4), box(8, 5, 32, 4.4, 0), box(12.6, 8, 3.4, 13, 0), box(19, 8, 3.4, 13, 0), box(25.6, 8, 3.4, 13, 0), box(32, 8, 3.4, 13, 0), box(11, 13, 26, 3.2, 0)) },
    { l: o, b: true, d: sm('11 27 15 22.6! 20 25 24 22! 29 25 33 22.6! 37 27 37 34 42 37.4! 6 37.4! 11 34'), in: [[all(rope([[18, 28], [17, 36]], 2), rope([[24, 27], [24, 36]], 2), rope([[30, 28], [31, 36]], 2)), 5]], gap: 1.1 }]),
  // (claws round the edge of a wall, an eye behind it)
  skulking: (X, o) => pic([
    { l: X, b: true, t: 3, d: box(24, 4.8, 20, 32.6, 0.4) },
    { l: o, d: pg('3.8 9.6 19 15.4 16 21 7.4 18.6'), t: 5, gap: 1 },
    { l: BONE, d: all(...[12, 21, 30].map((y) => sm(`14 ${y + 3.6} 21 ${y - 3} 31 ${y - 2.6} 37.6 ${y + 6}! 30 ${y + 3} 24 ${y + 3}`))), t: 5, gap: 1.2 }], pg('10.6 12 13 13 12 20.4 10 20')),
  // (one shield in a corner, spears all about it)
  cornered: (X, o) => pic([
    { l: IRON, t: 3, d: all(box(39.6, 4.8, 4.4, 32.6), box(4.4, 33.4, 39.4, 4)) },
    { l: o, b: true, d: disc(30.4, 24, 7.6), cut: arc(30.4, 24, 4.9, 1.2) },
    { l: X, d: all(spear(4, 27.4, 20.6, 26.6, 2.8, 9, 3.8), spear(6, 7.6, 22.6, 17.4, 2.8, 9, 3.8), spear(27, 4, 29, 14.6, 2.8, 8, 3.8)), gap: 1 }]),
  // (a blade being ground)
  premeditated: (X, o) => pic([
    { l: o, d: all(ln(30, 21, 43.6, 21.6, 3, 0.6), ln(30.6, 25.6, 42.6, 30.6, 3, 0.6), ln(29, 30, 36, 37, 2.6, 0.6)) },
    { l: X, b: true, d: disc(17, 26, 11.4), cut: disc(17, 26, 2.8) },
    { l: BONE, d: bl(33, 9.6, 4, 15.4, 6.4, 0.72), t: 5, gap: 1.2 },
    { l: IRON, d: ln(34.4, 9.4, 44, 7.4, 4.6, 4.2), gap: 0.9 }]),
  // (a vulture's head)
  opportunist: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: pg('16 37.4 14 32 18 32.6 18.6 27.6 24 30 27 24.6 31 27.6 36 23 37 28 43 25.6 41 31 44.4 32.4 42 37.4') },
    { l: o, b: true, d: sm('12 13 18 6 27 5.4 32.6 11 33 18 37 25 33 29 27 26.6 20 30 21 23 16 21.6'), gap: 1.2 },
    { l: X, b: true, d: sm('18 11.4! 9 11 4.4 17 5.4 27.4! 8.6 21.6 17 21.4! 15 16'), gap: 1 }], all(pg('19 11.6 26 14 23 16.6 20.4 15.6'), ln(13, 18.6, 17.6, 18.6, 1.2, 0.4))),
  // (an eye with the old cut through it)
  resentful: (X, o) => pic([
    { l: X, b: true, d: lens(24, 21.6, 1.26), cut: lens(24, 21.6, 0.88) },
    { l: BONE, b: true, d: disc(24, 21.6, 6), t: 3 },
    { l: o, d: all(rope([[33, 4.8], [28, 14], [25, 22], [17, 37.2]], 1.6, 3.6), ln(26, 12, 33.6, 14, 2.4, 1), ln(18, 31.4, 26, 33, 2.4, 1)), gap: 1.2 }]),
  // (a bat)
  sinister: (X, o) => pic([
    { l: X, b: true, d: all(sm('21 12! 24 14 27 12! 28.6 16 33 11 44.6 7! 41.4 15 43 25! 38 23.4 35.6 29! 32 25.4 28.6 30! 26.6 33 24 37.4! 21.4 33 19.4 30! 16 25.4 12.4 29! 10 23.4 5 25! 6.6 15 3.4 7! 15 11 19.4 16'), pg('19.6 15 20 6.6 24 12'), pg('28.4 15 28 6.6 24 12')) },
    { l: o, d: both(pg('19.6 16.6 23 18.6 21 20.6')), t: 5, gap: 0.8 }], both(all(rope([[18, 17], [12, 20], [12.6, 27]], 1.2, 0.6), ln(17, 17, 7, 12, 1.2, 0.5)))),
  // --- DEFIANT
  // (the head of a giant of stone, sunk to its mouth)
  colossal: (X, o) => pic([
    { l: X, b: true, d: 'M9.6 33 L9 17 L12.6 8 L20 4.8 L28 4.8 L35.4 8 L39 17 L38.4 33 Z' },
    { l: o, d: both(pg('13 19.6 21 22 20 25 14 24')), t: 5, gap: 1 },
    { l: IRON, b: true, t: 3, d: pg('3.6 37.4 5 32 12 34 18 31 24 33.4 31 31 37 34 43 31.6 44.4 37.4'), gap: 1.2 }],
  all(pg('11 16.6 22.6 19.4 22.6 21 11.4 18.4'), pg('37 16.6 25.4 19.4 25.4 21 36.6 18.4'), rope([[30, 5], [28, 10], [32, 14]], 1.5, 0.6), pg('22.4 24 20.6 30 27.4 30 25.6 24 25 28.6 23 28.6'))),
  // (a gate in the snow up to its shoulders)
  snowbound: (X, o) => pic([
    { l: NIGHT, b: true, d: 'M15 37 L15 20 C15 14 20 10.6 24 9 C28 10.6 33 14 33 20 L33 37 Z' },
    { l: X, b: true, d: 'M6 37 L6 10 L10 10 L10 6 L16 6 L16 9 L20.6 9 L24 5 L27.4 9 L32 9 L32 6 L38 6 L38 10 L42 10 L42 37 Z', cut: 'M15 38 L15 21 C15 16 20 13.4 24 11 C28 13.4 33 16 33 21 L33 38 Z', gap: 0 },
    { l: o, b: true, d: sm('3.6 37.4! 4 28 10 24 16 28 23 31.4 30 26.4 37 21.6 44 26 44.4 37.4!'), gap: 1.1, t: 5, in: [[sm('3.6 37.4! 5 33 12 30 20 34 30 32 38 27 44 31 44.4 37.4!'), 4]] },
    { l: BONE, d: all(disc(21, 20, 1.5), disc(27, 23, 1.5), disc(22, 26, 1.2)), t: 5, gap: 0 }], all(box(6, 16.4, 7, 1.3, 0), box(35.4, 15, 7, 1.3, 0))),
  // (a mace with the storm in it)
  crackling: (X, o) => pic([
    { l: X, d: ln(6.6, 37.4, 21, 23, 4.6, 4.2) },
    { l: X, b: true, d: turnAt(all('M-4 11 L-5.6 7 L-10.6 3 L-10.6 -5 L-5.6 -9 L-2 -14 L2 -14 L5.6 -9 L10.6 -5 L10.6 3 L5.6 7 L4 11 Z'), 45, 26.4, 17.6), gap: 0.8 },
    { l: o, d: all(bolt(40, 8.6, 0.46), bolt(11.4, 13, 0.56), bolt(38, 31, 0.56)) }], turnAt(all(box(-4.4, -9, 1.5, 17, 0), box(2.9, -9, 1.5, 17, 0)), 45, 26.4, 17.6)),
  // (a rat)
  verminous: (X, o) => pic([
    { l: X, d: rope([[35, 33], [42, 31], [43, 22], [38, 15], [42, 6]], 3.6, 1), t: 4 },
    { l: X, b: true, t: 3, d: sm('3.6 25.4! 9 20.4 14 16.6 14.6 9! 20 14.4 27 13.4 34 17 38 25 37.4 34! 34 37.4! 28 37.4! 29 34 20 34 17.4 37.4! 11.4 37.4! 14 32.6 11.4 30.4 5 33! 9 27.6'), gap: 0.9 },
    { l: o, d: all(pg('9.4 22 16 20 14 24.4'), drop(5.6, 36, 1.2)), t: 5, gap: 0.9 },
    { l: BONE, d: tris([5.6, 26, 33, 2.8], [8.8, 27, 32, 2.4]), t: 5, gap: 0.5 }], rope([[28, 20], [25, 27], [29, 33]], 1.4, 0.6)),
  // (a gilded hammer, and the blast where it falls)
  bombastic: (X, o) => pic([
    { l: o, b: true, d: star(17, 26, 15, 11, 0.6), in: [[star(17, 26, 9, 11, 0.6), 4]] },
    { l: X, d: ln(26, 19, 43.4, 5, 4.4, 4.2), gap: 1.2 },
    { l: X, b: true, d: turnAt(pg('-10 -5 -8 -7 8 -7 10 -5 10 5 8 7 -8 7 -10 5'), 51, 20.6, 22.4), gap: 1.2 }], turnAt(all(box(-6, -8, 1.5, 16, 0), box(4.5, -8, 1.5, 16, 0)), 51, 20.6, 22.4)),
  // (a maw with nothing but teeth round it)
  gluttonous: (X, o) => pic([
    { l: X, b: true, d: disc(24, 21, 20, 16.4), cut: disc(24, 21, 15, 12) },
    { l: NIGHT, b: true, d: disc(24, 21, 15, 12), gap: 0 },
    { l: o, b: true, d: sm('15 29 19 23.6 24 25 29 23.6 33 29 24 33'), gap: 0.5 },
    { l: BONE, d: all(tris([14.6, 11.4, 20, 5], [20.8, 8.6, 19, 5.4], [27.2, 8.6, 19, 5.4], [33.4, 11.4, 20, 5], [16, 31.4, 25, 4.6], [32, 31.4, 25, 4.6])), t: 5, gap: 0.5 }]),
  // (a shield stuck full of arrows)
  outnumbered: (X, o) => pic([
    { l: X, b: true, d: disc(22, 24, 13.4), cut: arc(22, 24, 9.4, 1.5) },
    { l: X, d: disc(22, 24, 3.6), b: true, t: 5 },
    { l: o, d: all(...[[5, 7, 15, 18], [20, 4.6, 21, 15], [35, 5.6, 27, 17], [44, 17, 31, 22.6], [43.6, 32, 30.6, 29]].map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l; return all(ln(a, b, c, d, 2.3, 1.6), pg(`${a - v * 2.8} ${b + u * 2.8} ${a + v * 2.8} ${b - u * 2.8} ${a + u * 6 + v * 2.8} ${b + v * 6 - u * 2.8} ${a + u * 4 } ${b + v * 4} ${a + u * 6 - v * 2.8} ${b + v * 6 + u * 2.8}`)); })), gap: 1 }]),
  // (a spear's point, and an eye that stays open)
  unflinching: (X, o) => pic([
    { l: X, b: true, d: all(lens(18, 25, 0.92), pg('3.6 8 14 11 30 17.6 29 20 16 16.4 4 15')), cut: lens(18, 25, 0.6) },
    { l: BONE, d: disc(18.6, 25, 4), b: true, t: 5, gap: 1 },
    { l: o, b: true, d: all(pg('26.4 25 38 17.4 42 22.2 44.6 22.2 44.6 27.8 42 27.8 38 32.6')), t: 5, gap: 1.2 }], disc(19.4, 25, 1.6)),
  // (a standing stone, and the spears that broke on it)
  immovable: (X, o) => pic([
    { l: o, b: true, d: pg('13.6 36 12.6 16 17.6 7 26 4.6 33 11 35 36'), in: [[pg('13 20 17.6 7 26 4.6 21 12 18 22'), 5]] },
    { l: X, d: all(spear(3.6, 9, 14, 14.6, 3, 7, 3.8), spear(44.4, 20, 33, 21.6, 3, 7, 3.8), ln(3.8, 27, 11, 30.6, 3.2, 2), ln(38, 33, 43.6, 28.4, 3.2, 2)), gap: 1.2 },
    { l: IRON, t: 3, d: pg('6 37.4 9 34.4 17 35.4 24 33.6 31 35.4 39 34.4 42 37.4'), gap: 1 }], all(ln(27, 15, 23, 22, 1.6, 0.6), ln(23.4, 21.4, 27, 29, 1.6, 0.5))),
  // (a wolf's head, mad)
  rabid: (X, o) => pic([
    { l: X, b: true, d: sm('4 17.6! 10 13.6 17 11 20 4.6! 24 9 31 5.4! 32 12 38.6 19 42 28 44 37.4! 25 37.4! 22 32.6 15 34 7 32.6! 10 29 17 27.6 21 23.6 13 23.4 5 23!') },
    { l: BONE, d: tris([8, 22.6, 28, 3.4], [13, 23, 27.4, 3], [11, 32.4, 27, 3], [15.6, 31.6, 26.6, 2.8]), t: 5, gap: 0.5 },
    { l: o, d: all(pg('16 15 23 14 20 18.4'), drop(6, 34.4, 1.8)), t: 5, gap: 0.9 }], all(rope([[27, 20], [32, 26], [32, 34]], 1.4, 0.6), disc(6.6, 18.4, 1))),
  // (a tower shield, planted, spikes along its head)
  stalwart: (X, o) => pic([
    { l: X, b: true, d: pg('9 11 11 4.4 15 9.6 20 9 24 3.6 28 9 33 9.6 37 4.4 39 11 39 32 24 37.4 9 32') },
    { l: o, b: true, d: pg('13 13.6 35 13.6 35 29.6 24 33.4 13 29.6'), t: 3, gap: 0 },
    { l: X, b: true, d: disc(24, 22.4, 6.4), t: 5, gap: 1.3 }], all(...[[16, 16.6], [32, 16.6], [16, 28], [32, 28]].map(([x, y]) => disc(x, y, 1.1)))),
  // (a crow's head, cawing)
  jeering: (X, o) => pic([
    { l: X, b: true, d: sm('4 37.4! 4.6 25 7 13 14 6.6 22 7.4 27 11 37 15.4! 28 17.6 21 18.6 27 22.4 33 28! 24 27 21 31 22 37.4!') },
    { l: o, d: all(arc(26, 20, 13, 3.4, -4, 32, 1.4), arc(26, 20, 18.6, 3.4, -12, 38, 1.4)) }], all(pg('13.6 11.6 20.6 13.6 16 16.2'), ln(8, 24, 13, 30, 1.4, 0.5), ln(12, 23, 17, 29, 1.4, 0.5))),
};
