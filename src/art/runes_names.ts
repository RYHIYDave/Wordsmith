// THE 210 MELDS OF THE SIX WORDS AND FINISHER, EACH ITS OWN PICTURE: the picture is the name, a thing one can point at (Torchlit a torch, Bloodletting a lancet over a
// bowl), drawn by hand, forty-eight to the slab's side, between 5 and 37.6 high, its two words' marks under it. X the first word's light, o the second's, and where a
// thing needs it one more (BONE). What lies in front is told last: a line of bare stone is left round it, so that it is known at twenty-four dots too.
import { arc, at, box, coil, dart, disc, ln, mirror, rope, spoke, star, turn, wave } from './runes_lines';
import type { Light, P2, Part, Rune } from './runes_lines';

export const BONE: Light = ['#140e1e', '#3c3448', '#9c94a4', '#e0d8dc', '#f8f4f0', '#ffffff'];
type Both = (X: Light, o: Light) => Rune;
/** One part: its light, its outline; `b` a broad plane, `t` its brightest step, `in` brighter places in it, `z` places in another light, `cut` what is taken out of it, `gap` the bare line round it. */
interface Lay { l: Light; d: string; dark?: boolean; b?: boolean; thin?: boolean; t?: number; in?: [string, number][]; z?: [string, Light][]; cut?: string; gap?: number }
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
  return { light: q.l, dark: q.dark || q.l === NIGHT || undefined, d: q.d, broad: q.b, thin: q.thin, top: q.t ?? (q.b ? 4 : 5), in: q.in, zones: q.z, out: out.length ? out : undefined }; }) });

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
/** An axe's head: its eye at (x, y), its shaft along `deg` (0: upright), its edge to the right of it, or with `s` below nought to the left; and the shaft. */
const axe = (x: number, y: number, deg: number, s = 1): string => at(turn(s < 0 ? AXE.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${-Number(a)} ${b}`) : AXE, deg), x, y, Math.abs(s)), AXE = 'M-3.4 -4.6 L5 -5 C8 -6.6 9.6 -9.6 9.6 -13 C16 -7 17.4 5 12 13.4 C11 9.4 8.4 6 5 5 L-3.4 4.6 Z', shaft = (x: number, y: number, deg: number, up: number, down: number, w = 3.8): string => at(turn(box(-w / 2, -up, w, up + down, 0.3), deg), x, y);
const both = (d: string): string => `${d} ${mirror(d)}`;
/** What lies in the dark; blood; cold iron. */
const NIGHT: Light = ['#05060e', '#080b18', '#0b1022', '#0f1830', '#1a2a4e', '#35507e'], BLOOD: Light = ['#18040c', '#4a0818', '#96122c', '#d82c40', '#ff7c78', '#ffe0d4'], IRON: Light = ['#0c0e1a', '#262b42', '#566080', '#8c96b8', '#c2cae2', '#f4f7ff'];

/** Turned `deg` round its middle and set down. */
const turnAt = (d: string, deg: number, x: number, y: number, s = 1): string => at(turn(d, deg), x, y, s);

export const NAMED: Record<string, Both> = {
  // --- THE TWELVE
  // (a raven on a dead branch, its head lower than its shoulders)
  brooding: (X, o) => pic([
    { l: o, d: all(rope([[3.8, 33], [14, 31.4], [26, 35], [36, 34.4]], 4.4, 2.6), rope([[11, 32], [7, 36.4]], 2.4, 0.8)) },
    { l: X, b: true, t: 4, d: sm('15 13! 18 7 25 3.8 33 5 38.6 11 40.6 19! 38 18.6! 42.6 27! 39 26! 44.4 36! 38.4 33! 36.6 37.6! 33 32.4! 29.6 36! 27.6 31! 23 32.6! 22 28.6! 18 28! 17.6 24') , gap: 1.1 },
    { l: IRON, b: true, t: 4, d: sm('18.6 11! 13 11.4 7 15 3.8 21 4.4 28.4! 8 23.6 13 22.6 19.4 22.4!'), gap: 1 }, { l: BLOOD, d: disc(19.6, 14.6, 2), t: 5, gap: 0.9 }],
  all(rope([[26, 11], [33, 17], [35.6, 27]], 1.6, 0.7), rope([[24, 17], [29, 22], [31, 29]], 1.5, 0.6), ln(7.4, 20.4, 17, 18, 1.3, 0.5))),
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
  // (an iron fist shut, and what was a rose)
  callous: (X, o) => pic([
    { l: o, d: all(rope([[30, 30], [36, 32], [42, 37.4]], 3, 1.4), sm('34.6 31! 37 26.6 43.6 27.4! 40.6 32')), t: 5 },
    { l: BLOOD, b: true, t: 5, d: sm('14.6 30 16.6 25.6 24 24.4 31 25.6 33 30 30 35.6 24 37.6 17.6 35.4'), gap: 0.8 },
    { l: X, b: true, t: 4, d: pg('15 3.6 33 3.6 32 8.6 37.4 11.6 37 20 33 23.6 15 23.6 11 20 10.6 11.6 16 8.6'), gap: 1.4 }],
  all(box(13, 6.4, 22, 1.5, 0), box(17, 14, 1.6, 10, 0), box(23.2, 14, 1.6, 10, 0), box(29.4, 14, 1.6, 10, 0), coil(23.6, 31, 5.4, 0.8, 1.4, 20, 1.5, 1.2))),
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
    { l: ['#04060e', '#070b18', '#0b1022', '#0f1830', '#1a2a4e', '#35507e'], dark: true, b: true, d: 'M14.4 8.8 L34 7.8 L41 16.2 L35.6 25.8 L21 27.6 L13.2 25.4 L6.8 17 Z', gap: 0, in: [['M14.4 8.8 L21 8.4 L11 22 L6.8 17 Z', 5]] },
    { l: X, thin: true, gap: 0, d: all(ln(17, 8, 20, 13.4, 1.4, 2.6), ln(19.6, 12.8, 17.4, 19, 2.8), ln(17.6, 18.2, 24, 22, 2.6), ln(23.4, 21.6, 24.4, 28, 2.2, 1), ln(19.8, 13.2, 29, 15, 2.6), ln(28.4, 14.8, 33, 20, 2.4), ln(32.6, 19.4, 39, 20, 2.2, 1), ln(28.4, 15, 33, 10.4, 2.2, 0.8), ln(17.6, 18.6, 9, 20, 2.2, 0.8)) }]),
  // (a hooked, notched knife, poison running off it)
  wicked: (X, o) => pic([
    { l: IRON, d: ln(19, 29.6, 7, 37, 6, 5) },
    { l: X, b: true, d: sm('15.4 24.4! 23 22 27 17.6 26 12 21 8.4 13 7.4! 21 3.8 30 4.6 36.6 9.4! 33.8 11.6! 39.4 14.6! 35.8 17! 40 21! 35.6 22.6! 37.6 27.4! 32.4 27.6! 32 32! 27 31! 22.6 34.4!') },
    { l: o, d: all(drop(13.6, 14.6, 2.5), drop(19.6, 17, 1.8), drop(39, 33, 2.5)), gap: 0.5 }]),
  // (a flail's iron ball, and the way it came)
  nonstop: (X, o) => pic([
    { l: o, b: true, t: 5, d: rope([[20, 34], [31, 34], [39, 29], [43.6, 20]], 6, 0.9) }, { l: IRON, d: chain(21.6, 20, 39.6, 5.6, 3.9, 2.7), t: 5, gap: 1 },
    { l: X, b: true, d: all(disc(14.6, 26, 7.4), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => spoke(a + 10, 5, 11.4, 2.6, 0.3, [14.6, 26]))), gap: 1.2 }]),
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
  // (a shut visor, and one eye burning in its slit)
  watchful: (X, o) => pic([
    { l: X, b: true, t: 4, d: pg('10 4 38 4 40.6 14 39.4 28 30 37.6 18 37.6 8.6 28 7.4 14') },
    { l: NIGHT, b: true, d: pg('9.4 13.6 38.6 13.6 37.6 21.4 10.4 21.4'), gap: 0 },
    { l: o, b: true, t: 5, d: sm('18.4 17.6! 25 13.8 34.4 15.4! 30 20.6 24 20.8'), gap: 0 }], all(box(8, 8.4, 32, 1.6, 0), ...[16, 21.3, 26.6, 31.9].map((x) => box(x - 0.9, 26, 1.8, 8, 0)), disc(27, 17.6, 1.5))),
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
  // (a goblet full to the line, and one drop over it)
  brimming: (X, o) => pic([
    { l: X, b: true, t: 4, d: 'M8.6 9.6 L39.4 9.6 C40 20 34 25.4 27 26.6 L27 31 L35 34 L35 37.4 L13 37.4 L13 34 L21 31 L21 26.6 C14 25.4 8 20 8.6 9.6 Z' },
    { l: o, b: true, t: 5, d: disc(24, 9.8, 13.4, 3.4), gap: 0.9 }, { l: o, b: true, t: 5, d: all(rope([[35, 9.6], [39.6, 10.4], [41, 14]], 4, 2.6), drop(41, 20.4, 3.4)), gap: 0.9 }]),
  // (a web, and the knife it is keeping)
  scheming: (X, o) => pic([
    { l: o, d: all(...[2, 24, 46, 68, 88].map((a) => ln(4.4, 4.4, 4.4 + Math.cos((a * Math.PI) / 180) * 42, 4.4 + Math.sin((a * Math.PI) / 180) * 36, 2, 1)), ...[12, 21, 31].map((r) => all(...[[2, 24], [24, 46], [46, 68], [68, 88]].map(([a, b]) => { const P = (d: number, k: number): P2 => [4.4 + Math.cos((d * Math.PI) / 180) * k, 4.4 + Math.sin((d * Math.PI) / 180) * k]; return rope([P(a, r), P((a + b) / 2, r * 0.84), P(b, r)], 1.9, 1.9); })))), t: 5 },
    { l: X, b: true, t: 5, d: pg('28 14.6 33.6 20.4 24 32 11.6 37.4 17 24.6'), gap: 1.4 }, { l: BONE, d: ln(32, 16, 41, 7, 6, 5), t: 4, gap: 1.2 }]),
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
  // (a cloak, torn, and the blade that came through it)
  backstabbing: (X, o) => pic([
    { l: X, b: true, t: 4, d: pg('15 4 33 4 37 10 42 28 43.6 37.4 38 33.6 35 37.6 30.6 33 26 37.4 22 33.4 17 37.6 13 33 8 37.4 4.4 35 7 24 11 10') },
    { l: o, b: true, t: 5, d: all(pg('30 13 33 17 26 24 17 29 21 20'), rope([[22, 26], [20, 31], [21, 36]], 3.4, 2)), gap: 0.5 },
    { l: BONE, b: true, t: 5, d: pg('28.6 15 32 19 23 27.4 7.4 31.4 17.6 21.4'), gap: 1.1 }], all(ln(16, 6, 11, 22, 1.5, 0.6), ln(35, 14, 38, 31, 1.5, 0.6), ln(28.6, 27, 30, 33, 1.4, 0.5))),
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
  // (something with its back to the stone)
  cornered: (X, o) => pic([
    { l: NIGHT, b: true, d: pg('16 4 32 4 38 37.4 10 37.4'), gap: 0 },
    { l: X, b: true, t: 4, d: all(pg('3.6 3.8 20 3.8 17 12 18.6 17 13 24 14 30 9 37.4 3.6 37.4'), pg('44.4 3.8 28 3.8 31 12 29.4 17 35 24 34 30 39 37.4 44.4 37.4')), gap: 0.6 },
    { l: o, b: true, t: 5, d: both(pg('16.6 21.4 23 25 21.4 28 17 26.4')), gap: 0.5 }, { l: BONE, b: true, t: 5, d: both(rope([[20.6, 37.4], [17.6, 33], [12.6, 32.6], [9, 35.6]], 3.4, 0.8)), gap: 0.9 }], both(all(ln(4, 14, 13, 13, 1.5, 0.6), ln(4, 26, 10, 25, 1.5, 0.6)))),
  // (an iron trap, set)
  premeditated: (X, o) => pic([
    { l: X, b: true, d: disc(24, 24.6, 20, 11.6), t: 5, cut: disc(24, 24.6, 15, 7.4) },
    { l: o, b: true, t: 5, d: disc(24, 25, 6, 3.2), gap: 0.8 },
    { l: BONE, b: true, t: 5, d: all(tris([10, 20, 9, 5.4], [17, 16.6, 4.4, 5.6], [24, 15.6, 3.2, 5.6], [31, 16.6, 4.4, 5.6], [38, 20, 9, 5.4], [14, 33.6, 23.6, 5], [34, 33.6, 23.6, 5])), gap: 0.8 }]),
  // (a vulture over its bones)
  opportunist: (X, o) => pic([
    { l: BONE, d: all(rope([[4, 37.6], [5.6, 32], [11, 30]], 3.6, 1), rope([[11, 37.6], [12.6, 33], [18, 32]], 3.6, 1)), t: 5 },
    { l: o, b: true, t: 4, d: all(sm('19 9! 23 4.6 30 3.6 37 7 40.4 14 39 21 42 28! 27 31! 31 24 30.6 18 26 17 20.4 17.4!')) },
    { l: X, b: true, t: 4, d: pg('17 37.6 20.6 30 24.6 31.6 24 26.6 29.4 28.6 31 23.6 35 27 40 22.4 41.6 27.4 44.4 27 44.4 37.6'), gap: 1 },
    { l: BONE, b: true, t: 5, d: sm('21 7.4! 12 7.4 6 13 6 21 9.4 27.6! 10.6 21.6 14.6 19 21.6 17.6!'), gap: 1 }], all(pg('22.6 9.4 30.4 9.6 26 13.4'), ln(33, 17, 39, 15, 1.4, 0.5), ln(33, 21.4, 39, 20, 1.4, 0.5), ln(11, 13, 21, 12.6, 1.3, 0.5))),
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
  // (what the snow has left of something very large)
  snowbound: (X, o) => pic([
    { l: X, b: true, t: 5, d: all(rope([[14, 36], [6, 25], [8, 12], [19, 4.4]], 8.4, 0.9), rope([[34, 36], [42, 25], [40, 12], [29, 4.4]], 8.4, 0.9)) },
    { l: o, b: true, t: 5, d: sm('3.6 37.6! 4 30 11 27 18 30 25 33 31 28.6 38 26 44 30 44.4 37.6!'), gap: 1.1, in: [[sm('3.6 37.6! 5 34 13 31 21 35 30 33 38 30 44 33 44.4 37.6!'), 4]] }, { l: BONE, d: all(disc(24, 12, 1.5), disc(20, 20, 1.3), disc(28, 22, 1.5)), t: 5 }]),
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
  // (an iron mask, torn open where it shouts)
  jeering: (X, o) => pic([
    { l: X, d: all(pg('4 8 11 11 10 15 4 13'), pg('44 8 37 11 38 15 44 13')), t: 4 },
    { l: IRON, b: true, t: 4, d: sm('24 3! 32 4.4 37 9 37 19 34.6 29 30.6 37.6! 17.4 37.6! 13.4 29 11 19 11 9 16 4.4'), gap: 0.9 },
    { l: NIGHT, b: true, d: all(pg('18.6 20.6 24 18.4 29.4 20.6 33 29 29.6 35 27 32.4 24 36 21 32.4 18.4 35 15 29'), both(pg('13 11.4 22 14 21 17.4 14.4 17'))), gap: 0 },
    { l: o, b: true, t: 5, d: all(both(pg('15.4 13.4 20.6 14.8 19.6 16.4 16 16')), sm('24 23.6! 27.6 27 27 31 24 32.4! 21 31 20.4 27')), gap: 0 }], all(ln(24, 4, 24, 10, 1.5, 0.6), ln(31, 20, 36, 15, 1.5, 0.6), both(disc(13.6, 20.6, 0.9)))),
  // (a lance at the charge, its pennon out)
  audacious: (X, o) => pic([
    { l: o, b: true, t: 4, d: sm('35.6 11! 40 17 44.4 28.6! 35.4 25! 34.6 37.4! 29 28 21.6 22.6!') },
    { l: X, d: all(spear(4.4, 37.4, 43.6, 4.4, 4, 14, 5)), gap: 1.1 },
    { l: X, d: all(ln(5, 17, 16, 8, 2.6, 0.6), ln(4.6, 25, 12, 19, 2.6, 0.6)) }]),
  // (a dead oak, its roots round the rock)
  steadfast: (X, o) => pic([
    { l: X, b: true, d: pg('8 37.4 6 30 13 25.4 24 27 35 25 42 30 40 37.4') },
    { l: o, b: true, t: 5, d: all(rope([[24, 30], [23.4, 20], [24, 11]], 8.4, 6.4), rope([[24, 15], [16, 11], [13, 4.6]], 4.6, 1), rope([[24, 13], [32, 10], [35, 4.6]], 4.6, 1), rope([[17, 11.6], [9, 11], [5, 14]], 3, 0.8), rope([[31, 10.6], [39, 11], [43, 15]], 3, 0.8), rope([[24, 12], [24.6, 4.4]], 4, 1), rope([[23, 26], [15, 27], [11, 37]], 5.4, 1.6), rope([[24, 27], [23, 32], [24.6, 37.4]], 5, 1.6), rope([[25, 26], [33, 27], [37, 37]], 5.4, 1.6)), gap: 1.1 }]),
  // (a bull's head, cast in brass)
  brazen: (X, o) => pic([
    { l: o, d: both(rope([[16, 15], [7, 15.6], [4, 9], [8.6, 3.6]], 7, 0.8)) },
    { l: X, b: true, d: sm('15 10.4! 24 8.6 33 10.4! 42 19.4! 36 21 32.6 21 31 28 31.6 33 28 37.4 20 37.4 16.4 33 17 28 15.4 21 12 21 6 19.4!'), gap: 1 }],
  all(both(pg('16 17 22.4 20.6 20.4 23 17.4 21.6')), both(disc(20.8, 32.4, 1.6)), rope([[18, 11.6], [24, 16], [30, 11.6]], 1.5))),
  // (a spire, and the mountains at its foot)
  towering: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('3.8 37.4 10 27 14.6 31.6 19 28 29 28 34 32 38.6 26 44.2 37.4') },
    { l: X, b: true, d: pg('24 3.2 27 10 27.6 13 33 9.6 33 18.4 29.4 22.4 31.6 37.4 16.4 37.4 18.6 22.4 15 18.4 15 9.6 20.4 13 21 10'), gap: 1.2 }], all(box(22.9, 15, 2.2, 5, 0), box(22.9, 27, 2.2, 6, 0))),
  // (two eyes under a brow like a cliff)
  glowering: (X, o) => pic([
    { l: X, b: true, d: pg('3.8 5.4 18 7 24 10.6 30 7 44.2 5.4 44.2 15 34 17.6 26.6 23.4 24 31 21.4 23.4 14 17.6 3.8 15') },
    { l: o, b: true, d: both(pg('5 19.4 12.6 20.4 19.6 26 17.4 32 9.4 30')), t: 5, gap: 1 },
    { l: BLOOD, d: both(disc(14.4, 26, 2.4)), t: 3, gap: 0.5 }], both(ln(9, 8.6, 18, 13, 1.5, 0.5))),
  // (a high throne, and what sits in its dark)
  imposing: (X, o) => pic([
    { l: X, b: true, d: pg('11 30 10 11 13 3.8 17.6 9.6 20.6 9 24 3.4 27.4 9 30.4 9.6 35 3.8 38 11 37 30') },
    { l: NIGHT, b: true, d: pg('15 30 14.6 14 24 11.6 33.4 14 33 30'), gap: 0 },
    { l: o, d: both(pg('17.6 18 22.4 20.4 21 22.6 18 21.6')), t: 5, gap: 0 },
    { l: X, b: true, d: pg('4.6 23 11 23 12 28.4 36 28.4 37 23 43.4 23 42 32 43 37.4 35.6 37.4 34.4 34 13.6 34 12.4 37.4 5 37.4 6 32'), gap: 1.1 }]),
  // (a chain thrown round a post, and holding)
  grappling: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('16 37.6 17 12 20 5 24 3 28 5 31 12 32 37.6') },
    { l: X, d: all(chain(10, 18, 38, 11, 3.9, 2.8), chain(10, 29, 38, 22, 3.9, 2.8), chain(38, 32, 44, 37, 3.4, 2.5)), t: 5, gap: 1.1 }], all(ln(22, 7, 21.4, 11, 1.5, 0.6), ln(26, 17, 26.4, 21, 1.5, 0.6), ln(21, 29.6, 20.6, 36, 1.5, 0.6))),
  // (a dead king's skull, its eyes still lit)
  deathless: (X, o) => pic([
    { l: BONE, b: true, d: skull(24, 24.6, 1.04)[0], t: 4 },
    { l: X, b: true, d: pg('10.6 17.4 7.6 5.4 16 10.6 18.4 3.8 24 9.4 29.6 3.8 32 10.6 40.4 5.4 37.4 17.4 24 15'), t: 5, gap: 1.1 },
    { l: NIGHT, b: true, d: both('M14.6 21 L22 23.1 C22.4 27.3 20.3 29 17.8 28.6 C15.3 28.1 14.2 25.2 14.6 21 Z'), gap: 0 },
    { l: o, d: both(disc(18.6, 25, 2.1)), t: 5, gap: 0 }], all(pg('24 27 26 31 22 31'), box(20.6, 33, 1.6, 5, 0), box(25.8, 33, 1.6, 5, 0), ln(31, 15, 28, 22, 1.6, 0.4))),
  // (a wall, and the hole a spear has made)
  breaching: (X, o) => pic([
    { l: X, b: true, d: all(box(4, 4.8, 19, 7.4, 0.6), box(24.6, 4.8, 19.4, 7.4, 0.6), box(4, 13.6, 10, 7.4, 0.6), box(37, 13.6, 7, 7.4, 0.6), box(4, 22.4, 13, 7, 0.6), box(36, 22.4, 8, 7, 0.6), box(4, 30.8, 20, 6.6, 0.6), box(25.6, 30.8, 18.4, 6.6, 0.6)), cut: pg('14 12 21 14 25 9 29 14 37.4 11 34 19 39 25 32.4 27 31 33 25 29 17 32 18 25 11 22 17 18') },
    { l: o, b: true, t: 5, d: all(pg('41 4 38 18 33.6 15.6 30 20 24.6 15 29.4 11.4 27 7'), ln(26.4, 18.6, 9, 35, 4.4, 4)), gap: 1.3 }]),
  // (a great paw, its claws out and wet)
  savage: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: all(...[[9, 17, 33], [19.4, 20, 37.6], [30, 20, 37.6], [40, 17, 32]].map(([x, y, e]) => sm(`${x - 4} ${y} ${x + 4} ${y} ${x + 2.4} ${e - 8} ${x - 3} ${e}! ${x - 2} ${e - 8}`))) },
    { l: X, b: true, d: sm('8 4! 24 5.6 40 4! 43 10 44.4 16 41 20.4 36.4 19 34.6 22.6 29.6 23.6 24.8 20.6 20 23.6 14.6 22.6 12.6 19 8 20.4 3.8 16 5 10'), gap: 1 },
    { l: BLOOD, d: all(drop(13.4, 31.6, 1.9), drop(24.6, 30.4, 2), drop(36.6, 33, 1.8)) }], both(ln(16, 11, 15.6, 18, 1.5, 0.5))),
  // (a crown, and the axe that went through it)
  kingslaying: (X, o) => pic([
    { l: X, b: true, d: all(pg('3.8 16 10.6 23 13 12.6 19.4 22 17.6 28 21.4 31 19 37.4 7.4 35.6'), pg('44.2 20 37.6 24.6 36.4 16 31.6 25 28.6 27.4 30.4 31 26 33 27 37.4 40.6 36')) },
    { l: IRON, d: shaft(27, 10.6, 64, 18, 4, 4), gap: 1 },
    { l: o, b: true, d: axe(26, 11.4, 64, 1.06), t: 5, gap: 1.2 }]),
  // (the head of a battering ram)
  barging: (X, o) => pic([
    { l: IRON, d: all(chain(35, 4.4, 35, 15, 2.6, 1.9)) },
    { l: X, b: true, d: all(box(29, 15, 15.4, 15, 0.8)), t: 3, cut: box(37, 14, 2.2, 17, 0) },
    { l: X, b: true, d: sm('3.8 27! 7 19 12 11.6 20 8.4 29 11 30 22 28.6 32 20 35 13 33 8 35.4 4.4 32'), gap: 1 },
    { l: BONE, d: coil(20.6, 19.4, 8.4, 1.4, 1.3, 150, 5, 2.4), gap: 0.9 }, { l: o, d: all(ln(9, 9, 4.4, 4.4, 3.4, 0.8), ln(4, 15, 4, 15.1, 0.1)) }], all(pg('7 22.6 12 21 10.6 25'), disc(6.6, 30, 0.9))),
  // (an axe let fly)
  reckless: (X, o) => pic([
    { l: o, d: all(ln(23, 7, 9, 3.6, 4, 0.8), ln(19, 14, 4, 11, 4, 0.8), ln(15.6, 21.4, 4, 20, 3.6, 0.8), ln(12.4, 29, 4.4, 29, 3.2, 0.8)), t: 5 },
    { l: BONE, d: shaft(29.6, 15, 32, 9, 24, 4), gap: 1.2 }, { l: X, b: true, d: axe(29.6, 15, 32, 1), gap: 1.1 }]),
  // (a helm with an axe stuck fast in it, and eyes that do not blink)
  undaunted: (X, o) => pic([
    { l: X, b: true, d: 'M7 21 C7 11 14 9 21 9 C29 9 35.6 12 35.6 21 L36.4 29 L30.4 37.4 L12.6 37.4 L6.4 29 Z' },
    { l: NIGHT, b: true, d: pg('9 21 33.6 21 32.6 27 23.6 28 24 37.4 19 37.4 19.4 28 10 27'), gap: 0 },
    { l: o, d: all(pg('11.4 22.4 18.6 23.6 17 26 12.4 25.4'), pg('31.2 22.4 24.2 23.6 25.6 26 30.4 25.4')), t: 5, gap: 0 },
    { l: BONE, d: shaft(33, 7, 112, 4, 15, 3.6), gap: 1 },
    { l: IRON, b: true, t: 5, d: axe(31.6, 8.4, 112, 0.8), gap: 1.2 }]),
  // (an iron hand, and the chain it holds)
  domineering: (X, o) => pic([
    { l: o, d: chain(28, 24, 41.6, 34.6, 3.8, 2.8), b: true, t: 5 },
    { l: X, b: true, d: turnAt(pg('-12 -18 9 -18 7.6 -12 13 -9 12.4 3 8 8 -10 8 -14.6 3 -14.6 -9 -10.4 -12'), -35, 20, 21.4), gap: 1.1 }],
  turnAt(all(box(-14, -14.4, 26, 1.5, 0), box(-8.4, -5, 1.6, 14, 0), box(-2, -5, 1.6, 14, 0), box(4.8, -5, 1.6, 14, 0), rope([[-15, -5.4], [-4, -7], [5, -6]], 1.6)), -35, 20, 21.4)),
  // (one forged iron, its chain torn off)
  indomitable: (X, o) => pic([
    { l: X, b: true, t: 5, d: all(arc(18, 24.6, 10.6, 7, 0, 360, 7, 9.6), box(24, 9.6, 9, 9, 1)) },
    { l: o, d: all(chain(31.6, 11, 37.4, 6.4, 3.4, 2.4), arc(41, 14.6, 3.6, 2.6, -60, 130)), t: 5, gap: 1 }], all(disc(28.6, 14, 1.5), box(4, 23.8, 7, 1.6, 0), disc(18, 34.2, 1.2))),
  // (a fist, and the wet knife in it)
  unrepentant: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: pg('19.6 26 18 13 25.6 3.4 30 13 28.4 26') },
    { l: o, b: true, d: all(sm('25.4 5! 28.6 13.4 27 18 24.4 15 23 21 20.4 17 19.6 13.6'), drop(36, 17, 2.6), drop(12, 20, 2.1)), gap: 0.2 },
    { l: X, b: true, d: pg('10.4 25.6 13 23.4 34 23.4 37.6 25.6 37 32 34 34.4 35 37.4 13 37.4 14 34.4 10.4 32'), gap: 1.1 }],
  all(box(16.6, 26.6, 1.5, 7, 0), box(22.8, 26.6, 1.5, 7, 0), box(29, 26.6, 1.5, 7, 0))),
  // --- DUELING
  // (a black sun, and what it did to the stone)
  sunstruck: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(disc(24, 12.4, 9.4), ...[[20, 15, 3.4], [55, 24, 4.4], [84, 16, 3.4], [118, 21, 4], [160, 15, 3.4], [205, 14, 3.4], [-25, 14, 3.4]].map(([a, r, w]) => spoke(a, 7, r, w, 0.3, [24, 12.4]))) },
    { l: NIGHT, b: true, d: disc(24, 12.4, 7.4), gap: 0 },
    { l: X, b: true, t: 4, d: all(pg('3.6 37.6 3.6 27 11 27 14.6 24 22 29 20 33 23.4 37.6'), pg('44.4 37.6 44.4 25.6 38.6 28 34.6 24.6 27 30 25 33.4 28 37.6')), gap: 0.9 }], all(ln(12, 27, 10, 34, 1.5, 0.5), ln(37, 28, 39.6, 35, 1.5, 0.5))),
  // (a lash with the lightning in it)
  livewire: (X, o) => pic([
    { l: X, d: ln(4.6, 37, 15, 26, 6, 5) },
    { l: o, d: all(rope([[15, 26], [21, 13], [33, 10], [39, 20], [31, 28], [24, 22], [30, 17]], 3.6, 2.4), rope([[30, 17], [34, 18], [33, 22]], 2.2, 0.8)), gap: 1 },
    { l: o, d: all(bolt(38.6, 31.6, 0.5), bolt(11, 11, 0.58)), t: 5 }]),
  // (a viper, striking)
  snakebit: (X, o) => pic([
    { l: X, b: true, d: sm('4.4 12! 10 6.4 20 4.4 30 7.4 37 14 41.4 24 38 37.4! 25 37.4! 30.4 29 27 23.4 21 25.4 14 34 7.6 36.6! 11 27 18.6 18.6 13 16 5 16.4!') },
    { l: BONE, d: all(sm('7 14.6! 11.6 15 11.4 22 7 29!'), sm('13.4 16! 17.4 17.4 16.6 22 13 27!')), t: 5, gap: 0.6 },
    { l: o, d: all(pg('17 11.6 26 9.6 24 14 19.6 15'), drop(4.8, 32.4, 1.7)), t: 5, gap: 1 }], all(pg('21 10.6 22.6 10.2 22 15 20.6 15'), ln(33, 27, 42, 26, 1.4, 0.5), ln(32, 32, 41, 32, 1.4, 0.5), rope([[31, 11], [35, 17], [36, 23]], 1.3, 0.5))),
  // (two axes, edge to edge, and what flies between)
  showdown: (X, o) => pic([
    { l: IRON, b: true, d: both('M3.8 15.6 L9 15.6 C13 14.6 15 10.6 15 6 C19.6 10.6 21 16 21 21 C21 26 19.6 31.4 15 36 C15 31.4 13 27.4 9 26.4 L3.8 26.4 Z'), t: 5 },
    { l: o, b: true, d: all(star(24, 21, 9.4, 8, 0.44), disc(24, 7, 1.7), disc(28, 35.4, 1.7), disc(20.6, 34, 1.3)), gap: 1 },
    { l: X, d: both(box(4, 15.6, 3.4, 10.8, 0)), gap: 0.5 }]),
  // (a skull with a drinker's teeth)
  vampiric: (X, o) => pic([
    { l: X, b: true, d: 'M24 4 C34.4 4 41 10 41 17.6 C41 22 37.6 25 34.6 26 L33 29.4 L15 29.4 L13.4 26 C10.4 25 7 22 7 17.6 C7 10 13.6 4 24 4 Z' },
    { l: BONE, b: true, t: 5, d: both('M14 27 L21.4 27 C21.6 31 19.6 35 16.6 37.8 C15 34 14 31 14 27 Z'), gap: 0.9 },
    { l: BLOOD, d: all(drop(24, 34, 2.4)), gap: 0.7 }], both(all('M10 13.6 L21.6 17.6 C22 23 18.6 24.6 15.4 23.8 C11.6 22.8 9.8 19 10 13.6 Z', 'M24 21.4 L25.6 26 L24 26 Z'))),
  // (two blades, point against point)
  matched: (X, o) => pic([
    { l: X, b: true, t: 5, d: pg('22.6 10 19.6 20 14.4 30.4 7.6 27 13 16.6') }, { l: o, b: true, t: 5, d: pg('25.4 10 28.4 20 33.6 30.4 40.4 27 35 16.6') },
    { l: IRON, b: true, t: 4, d: both(ln(10, 30.4, 6.4, 37.6, 5, 4.4)), gap: 0.8 }, { l: BONE, b: true, t: 5, d: all(...[-90, -130, -50, -168, -12].map((a, i) => spoke(a, 2.4, i ? 10 : 7.4, 2.2, 0.4, [24, 10]))), gap: 0.7 }], both(ln(19, 17, 12.4, 28, 1.4, 1))),
  // (the middle of the mark)
  sharpshooting: (X, o) => pic([
    { l: X, b: true, d: disc(21, 23.6, 14), cut: arc(21, 23.6, 8.4, 3) },
    { l: BLOOD, b: true, d: disc(21, 23.6, 5), gap: 1 },
    { l: o, d: all(ln(21, 23.6, 39, 8, 3, 2.6), pg('33.6 10 38.6 4 44.4 4 38.6 9.6'), pg('36.4 13.4 42.6 8 44.4 13 39.4 17')), gap: 1.1 }]),
  // (a club, iron spikes in it)
  bruising: (X, o) => pic([
    { l: IRON, b: true, d: all(ln(33, 20, 44, 9.6, 7.6, 0.6), ln(22, 14, 31, 3.8, 7, 0.6), ln(36, 30, 44.6, 24.6, 7, 0.6), ln(28, 31, 21, 37.6, 7, 0.6), ln(20, 23, 8, 29, 7.6, 0.6)), t: 5 },
    { l: o, b: true, d: pg('4 8.4 8.6 4 23 14 33 20 39.4 29 37.4 35.4 31 37 22 31.4 15 22'), gap: 0.8 }], all(ln(9.6, 14.4, 14.6, 8.6, 1.5), ln(15.6, 22.4, 23, 14.4, 1.5))),
  // (a helm with the fire coming out of it)
  hotheaded: (X, o) => pic([
    { l: o, b: true, d: sm('8 21 5 12.6 9 6! 13 11 17 9 18.6 3.6! 24 8.6 31 3.4! 31.6 9.6 36 10.4 39.6 6! 43 13 40 21'), in: [[sm('12 20 12 15 18 13 24 14 31 12 36 15 36 20'), 5]] },
    { l: X, b: true, d: pg('10 18 24 14.6 38 18 38.6 29 32.6 37.4 15.4 37.4 9.4 29'), gap: 1.2 },
    { l: o, d: both(pg('12.6 21 22 24 20.4 27 14 25.6')), t: 5, gap: 0.9 }], all(...[19, 24, 29].map((x) => box(x - 0.8, 30.6, 1.6, 5, 0)))),
  // (a tilting lance, its pennant out)
  chivalrous: (X, o) => pic([
    { l: o, b: true, t: 5, d: sm('29 6! 21 9 13 4 3.8 7.4! 10 12 5.6 17! 15 15.6 22 20 30 16!') },
    { l: X, b: true, t: 5, d: turnAt(all(pg('0 -20 2.6 -14 2.6 9 -2.6 9 -2.6 -14'), 'M-2.8 4 L2.8 4 C4 9 6 11.4 9.6 12.6 L-9.6 12.6 C-6 11.4 -4 9 -2.8 4 Z', box(-2.2, 14, 4.4, 5, 0.4)), -14, 34, 19.6), gap: 1.2 }]),
  // (a harpoon, and its line)
  goading: (X, o) => pic([
    { l: o, d: rope([[8, 31], [4.4, 24], [11, 19], [7, 12], [13, 5]], 3.6, 1.6), t: 5 },
    { l: X, d: ln(6.6, 37.4, 30, 15, 4.6, 4.6), t: 5, gap: 1 }, { l: IRON, b: true, t: 5, d: pg('44 3 39 19 35.6 16.4 34.6 23 28 17.6 23.6 12 30.4 11.4 28 8.4'), gap: 1 }]),
  // (a thin knife, already past)
  nimble: (X, o) => pic([
    { l: o, d: all(ln(20, 27, 5, 37.4, 4, 0.7), ln(13, 24, 4, 30, 3.4, 0.7), ln(25, 32, 15, 38, 3.4, 0.7)), t: 5 },
    { l: BONE, b: true, t: 5, d: pg('44.4 3 38 15 29.6 21.6 25.4 16.4 33 8.6') }, { l: X, b: true, t: 5, d: ln(26.6, 20, 18.6, 26, 5, 4.4), gap: 0.8 }]),
  // (the one who comes back: a crowned black helm)
  nemesis: (X, o) => pic([
    { l: o, b: true, t: 3, d: pg('9 21 5.4 4.4 13.4 11.4 17.4 3.8 22 10.4 24 3.4 26 10.4 30.6 3.8 34.6 11.4 42.6 4.4 39 21 37.6 30 28 37.4 24 34.6 20 37.4 10.4 30') , in: [[pg('9 21 5.4 4.4 13.4 11.4 17.4 3.8 22 10.4 24 3.4 24 14 12 17'), 4]] },
    { l: NIGHT, b: true, d: pg('12 18.6 24 23.6 36 18.6 34.4 27 27.4 28 25.4 34 22.6 34 20.6 28 13.6 27'), gap: 0 },
    { l: X, d: both(pg('13.6 21 21.6 24.4 20 27 14.6 25.4')), t: 5, gap: 0 }]),
  // (a blade halfway out, and already bright)
  fastdrawn: (X, o) => pic([
    { l: X, b: true, d: pg('3.8 32.6 17 18.6 24.6 26.4 10.6 37.6 4.4 37.6') },
    { l: BONE, b: true, d: ln(21.4, 22, 34.6, 10.4, 7, 7), t: 5, gap: 0.9 },
    { l: IRON, d: ln(35.4, 9.6, 42.4, 3.6, 6.4, 5), gap: 0.9 },
    { l: o, d: all(ln(5, 18, 19, 7, 3, 0.6), ln(9, 23, 16, 17, 2.4, 0.6), ln(28, 31, 41, 20, 3, 0.6), ln(28, 36, 36, 29, 2.4, 0.6)), t: 5 }], ln(11, 25.4, 18.4, 32.4, 1.6)),
  // (a keep on a rock in the sea, and no way over)
  isolating: (X, o) => pic([
    { l: o, b: true, d: pg('13 18 35 18 33 24 37 30 35 37 13 37 11 31 15.4 25') },
    { l: X, b: true, d: pg('17 16.6 17 9.4 15 9 15 4 18.6 4 18.6 6.4 22 6.4 22 4 26 4 26 6.4 29.4 6.4 29.4 4 33 4 33 9 31 9.4 31 16.6'), gap: 1 },
    { l: IRON, d: all(wave(3.8, 44.2, 34.6, 1.8, 3, 4.4)), t: 5, gap: 1 }], all(box(22.6, 10.4, 2.8, 4, 0), ln(20, 21, 23, 28, 1.5, 0.5))),
  // (a ring of iron teeth closing on one blade)
  encircling: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(arc(24, 21, 15.4, 4.4, 0, 360, 4.4, 14.4), ...Array.from({ length: 9 }, (_, i) => { const a = ((i * 40 + 10) * Math.PI) / 180, P = (r: number, q: number): string => `${24 + Math.cos(a + q) * r} ${21 + Math.sin(a + q) * r * 0.94}`; return `M${P(14.4, -0.27)} L${P(8, 0)} L${P(14.4, 0.27)} Z`; })) },
    { l: X, b: true, t: 5, d: pg('24 11.6 28 19 25.6 30 22.4 30 20 19'), gap: 1 }]),
  // (an iron glove flung down)
  challenging: (X, o) => { const f = (d: string): string => turnAt(d, 24, 23, 19.4); return pic([
    { l: o, b: true, t: 3, d: pg('3.8 37.4 7 31.4 15 34 25 33 33 36 44.2 34.6 44.2 37.4') },
    { l: X, b: true, d: all(f(pg('-20 -10 -8.6 -6.4 -8.6 6.4 -20 10')), f(box(-7, -7, 13, 14, 1.4)), ...[[-6.6, 20], [-2.9, 21.4], [0.9, 20.6], [4.5, 17.6]].map(([y, e]) => f(box(5.6, y - 0.4, e - 5.6, 2.9, 0.9))), f(rope([[-2, -5], [5, -11.4], [12, -11]], 4.4, 3.2))), gap: 1.1 }],
  all(f(box(-16, -12, 1.5, 24, 0)), f(box(11.6, -7, 1.3, 15, 0)), f(box(0.4, -4, 1.4, 9, 0)))); },
  // (a basilisk's eye)
  staredown: (X, o) => pic([
    { l: X, b: true, d: all(disc(24, 21, 18, 15), ...[-150, -122, -90, -58, -30].map((a) => spoke(a, 13, 20 - Math.abs(a + 90) * 0.03, 3, 0.4, [24, 22.4])), ...[40, 90, 140].map((a) => spoke(a, 12, 17.4, 3, 0.4, [24, 21]))), t: 3, cut: disc(24, 21, 12.6, 10.6) },
    { l: o, b: true, d: disc(24, 21, 12.6, 10.6), in: [[disc(24, 21, 7, 8.4), 5]], gap: 0.5 }], 'M24 10.6 C27 15 27 27 24 31.4 C21 27 21 15 24 10.6 Z'),
  // (a spiked collar)
  collared: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: all(...[175, 145, 118, 90, 62, 35, 5].map((a) => spoke(a, 0, 8.4, 3, 0.4, [24 + Math.cos((a * Math.PI) / 180) * 13, 17 + Math.sin((a * Math.PI) / 180) * 9]))) },
    { l: X, d: arc(24, 15, 14, 6.4, 0, 360, 6.4, 8), b: true, gap: 0.5 },
    { l: o, d: all(chain(38.6, 24, 42, 36, 2.8, 2.1)), gap: 0.8 }], all(disc(18, 23.4, 1.1), disc(24, 24.4, 1.1), disc(30, 23.4, 1.1))),
  // (a helm on a stake)
  headhunting: (X, o) => pic([
    { l: X, d: all(ln(24, 37.6, 24, 27, 5, 5), pg('21 8 24 2.8 27 8')), t: 5 }, { l: o, b: true, t: 4, d: 'M10 20 C10 10 16 6.6 24 6.6 C32 6.6 38 10 38 20 L39.6 27 L31.6 30.6 L30 24.4 L18 24.4 L16.4 30.6 L8.4 27 Z', gap: 1 },
    { l: BLOOD, d: all(rope([[20.6, 25], [20, 30], [20.6, 34]], 3, 1.8), rope([[28, 25], [28.4, 29]], 2.8, 1.8)), t: 5, gap: 0.5 }, { l: X, d: both(ln(7.6, 37.6, 11, 30.6, 3.6, 0.6)), t: 5 }], all(pg('12 17 24 19 36 17 35.4 20.6 24 23 12.6 20.6'), ln(24, 8, 24, 15, 1.4, 0.6))),
  // (a heart, and the spear that found it)
  heartseeking: (X, o) => pic([
    { l: BLOOD, b: true, d: sm('24 14! 20 9 12 8 6.6 14 8 23 16 30 24 33! 32 30 40 23 41.4 14 36 8 28 9'), cut: pg('22.6 12 20 17 23 21 20.6 26 25.4 23 28.4 18 25 15') },
    { l: X, d: ln(29.6, 3.6, 25.4, 17, 4, 4), gap: 1.2 },
    { l: o, b: true, t: 5, d: pg('27.4 15.4 30 24.4 21 37.6 19 24'), gap: 1.2 }]),
  // (the first drop off a clean blade)
  firstblood: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: sm('16.6 9.4! 24 9 33 13 38 22 38.6 30! 32 25 23 20 13.4 16.4!') },
    { l: X, d: ln(14.4, 13, 4.4, 9.6, 6.4, 5.4), gap: 0.9 },
    { l: BLOOD, b: true, d: all(drop(38, 34, 2.6)), gap: 0.3 }, { l: BLOOD, d: sm('25 14 33 17 38 24 38.6 30! 32 24'), gap: 0 }]),
  // (the block, and the axe in it)
  sentenced: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('5 27 43 27 41 37.4 7 37.4') },
    { l: BLOOD, d: all(rope([[30, 27], [30.6, 33]], 3.6, 2), rope([[23, 27], [22.6, 36]], 3.4, 2)), gap: 0.5 },
    { l: X, d: shaft(28, 13, 76, 12, 25, 4), gap: 1 },
    { l: IRON, b: true, t: 5, d: axe(27.4, 13, 76, 1.2), gap: 1.2 }]),
  // (a war horn)
  clarion: (X, o) => pic([
    { l: X, b: true, d: all(rope([[5, 9], [7, 20], [14, 29], [24, 30], [32, 22], [35, 10]], 3.4, 13), disc(5, 7.4, 2.6)) },
    { l: NIGHT, d: turnAt(disc(0, 0, 5.4, 2.4), 12, 35.4, 9.4), b: true, gap: 0.4 },
    { l: o, d: all(ln(25.4, 11, 21, 5.4, 3, 0.7), ln(43.6, 17, 44, 17, 0.1), ln(22.4, 17, 15, 14, 3, 0.7), ln(41, 23, 44.4, 29, 3, 0.7)), t: 5 }], all(ln(5, 20.6, 11, 17.4, 1.7), ln(13.6, 34, 18, 24, 1.8), ln(25, 24, 31, 34, 1.8))),
  // (a skull, its eyes bound)
  blindfold: (X, o) => pic([
    { l: BONE, b: true, d: skull(21, 20.6, 1.14)[0], t: 4 },
    { l: X, b: true, d: all(pg('6 14.6 21 17 35.6 13.6 36 21.4 21 25 7 22'), sm('35 15! 41 12 44.4 15 40 19.4!'), sm('35.4 18.6! 41 24 43 33! 38.6 30 34 23!')), gap: 1.1, t: 5 }, { l: o, d: all(wisp(41, 7, 0.4), wisp(5, 31, 0.4)) }],
  all(rope([[9, 18], [18, 20.4], [29, 18.6]], 1.3, 0.5), pg('21 26 23 29.6 19 29.6'), box(16.6, 30.4, 1.6, 5, 0), box(20.4, 30.4, 1.6, 5, 0), box(24.2, 30.4, 1.6, 5, 0))),
  // (an iron boot on a broken sword)
  bullying: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: all(pg('3.6 30.4 17 29 20 31.4 17.4 34 19 36.6 9 36'), pg('23 30 27 28.6 44.4 30 44.4 35.6 25 37.4 27 33.6')) },
    { l: X, b: true, d: pg('8.6 3.6 24 3.6 23.6 13 31 15.6 39.6 19 43.6 27 8.4 27 8 20 10.6 14'), gap: 1.2 },
    { l: o, b: true, d: all(pg('36.6 18.4 44.4 11 41.6 22.6'), pg('29 15 35 6.6 35 17.4')), t: 5, gap: 0.7 }], all(box(7, 8.4, 19, 1.6, 0), rope([[9, 17.4], [17, 17], [24.6, 13.4]], 1.6), box(6, 22.8, 38, 1.5, 0))),
  // (one drop of blood, and what is in it)
  badblood: (X, o) => pic([
    { l: BLOOD, b: true, t: 3, d: sm('24 3.8! 28 11 38 18 39.6 27 34 35 24 37.6 14 35 8.4 27 10 18 20 11') },
    { l: o, b: true, d: skull(24, 25, 0.76)[0], t: 5, gap: 1 },
    { l: X, d: all(ln(7, 7, 13, 13, 3, 0.7), ln(41, 7, 35, 13, 3, 0.7), ln(4.6, 15, 8.6, 17.6, 2.6, 0.7), ln(43.4, 15, 39.4, 17.6, 2.6, 0.7)), t: 5 }], skull(24, 25, 0.76)[1]),
  // (a claw, and the coin it holds out)
  faustian: (X, o) => pic([
    { l: X, b: true, t: 5, d: sm('17 14! 13.6 9 17 8.4 17 3.6! 21.6 6 25 2.8! 28 6.4 32 4! 31.6 9 34.6 9! 31 14!') },
    { l: X, b: true, d: disc(24, 17.6, 8), cut: arc(24, 17.6, 5.2, 1.3), t: 5, gap: 0.9 },
    { l: o, b: true, t: 4, d: all(pg('17.6 37.6 16.6 32 12 27.6 15 25.6 33 25.6 36 27.6 31.4 32 30.4 37.6'), rope([[14.4, 28.6], [8, 22], [6.6, 14], [11, 7]], 5.4, 0.7), rope([[33.6, 28.6], [40, 22], [41.4, 14], [37, 7]], 5.4, 0.7), pg('18.4 26 21 21 22.6 26'), pg('25.4 26 27 21 29.6 26')), gap: 1.1 }]),
  // --- RUTHLESS
  // (a sword with a saw's edges)
  merciless: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: turnAt(pg('0 -23 4.4 -15 4 -13 8 -11 4.4 -7 8 -4 4.4 0 8 3 4.4 7 4.4 10 -4.4 10 -4.4 7 -8 3 -4.4 0 -8 -4 -4.4 -7 -8 -11 -4 -13 -4.4 -15'), 42, 26.4, 18.6) },
    { l: o, d: turnAt(all(pg('0 -21 1.8 -14 1.4 4 -1.4 4 -1.8 -14')), 42, 26.4, 18.6), gap: 0, t: 4 },
    { l: X, d: turnAt(all(box(-2.6, 11.6, 5.2, 10, 0.6), disc(0, 23, 3.6)), 42, 26.4, 18.6), gap: 0.9 }]),
  // (a dragon, and what it breathes)
  scorching: (X, o) => pic([
    { l: o, b: true, d: sm('20 17! 27 13.6 34 15 44.4 11! 41 19 44.4 23! 39 25 42.6 31! 35.6 31 35 37.6! 29 33 24 35! 24 28'), in: [[sm('21 18! 30 17.6 37 20 35 27 29 29 25 26'), 5]] },
    { l: X, b: true, d: sm('3.8 37.4! 4.4 26 7 17 3.8 7! 10.6 11 13.4 4.4! 16 9 24 9 30.6 13! 25 16.6 19 17 20 21.6 25 27.4! 19 28.6 14 27 13 37.4!'), gap: 1.1 }], all(pg('14 12.4 20 13 16.6 15.4'), ln(6, 24, 12, 26, 1.4, 0.5), ln(5.4, 30, 12, 32, 1.4, 0.5))),
  // (a helm, and the ice that has grown on it)
  frigid: (X, o) => pic([
    { l: o, b: true, t: 5, d: pg('8 20 4.4 8 12.6 12.4 13.4 3.6 20 9.6 24.6 3 28.6 9.6 36 3.6 35.6 12.4 43.6 9 40 20') },
    { l: X, b: true, d: 'M9 19 C10 12 17 10.6 24 10.6 C31 10.6 38 12 39 19 L39 29 L32 34.6 L16 34.6 L9 29 Z', gap: 1.1 },
    { l: NIGHT, b: true, d: pg('12 19.4 36 19.4 35 24.6 26.6 25.6 26.6 34.6 21.4 34.6 21.4 25.6 13 24.6'), gap: 0 },
    { l: o, b: true, t: 5, d: tris([13, 24.6, 35, 5], [19, 26, 37.8, 4.6], [29, 26, 37.8, 4.6], [35, 24.6, 35, 5]), gap: 0.9 }], both(pg('14.4 20.8 21 22.2 20 23.4 15 22.8'))),
  // (an iron bell, cracked by the blow)
  jarring: (X, o) => pic([
    { l: IRON, b: true, t: 4, d: all(pg('20 3 28 3 29 7 19 7'), 'M24 6.6 C32 6.6 35 12 35.6 20 C36 25 38.4 27 42 30.6 L42 33 L6 33 L6 30.6 C9.6 27 12 25 12.4 20 C13 12 16 6.6 24 6.6 Z', disc(20, 35, 3.6, 2.6)) },
    { l: o, b: true, t: 5, d: pg('32.6 33.4 28 27 30.4 23 25.6 18.6 27 13.6 23.6 10 29.6 13.6 28.6 17.6 34 22.6 32 26.6 37.6 33.4'), gap: 0.8 }, { l: X, b: true, d: all(box(8.6, 27.6, 16, 2.2, 0), ln(44.4, 9, 38, 13, 1, 4), ln(44.4, 17, 39.6, 18.6, 1, 3.4)), t: 5, gap: 0.7 }], ln(17, 12, 16, 22, 1.5, 0.6)),
  // (a barbed dart, and what is on it)
  paralytic: (X, o) => pic([
    { l: X, d: ln(38, 8, 20, 23, 3.8, 3.8) },
    { l: X, b: true, d: all(pg('31 9.6 37.6 3.6 44 3.6 36.6 10.4'), pg('36 15 40.6 11 44.4 15 40 19.6')), gap: 0.7 },
    { l: o, b: true, t: 5, d: pg('4.4 35.6 13.4 17 17.4 21 23.4 18.6 25 21 23 25 28 29 9 37'), gap: 1 }, { l: o, d: all(drop(7.4, 15.6, 2), drop(32, 34.6, 2.4)) }], ln(20, 24, 9, 33, 1.5, 0.5)),
  // (a bone, broken through)
  crippling: (X, o) => pic([
    { l: o, b: true, d: star(25, 19.4, 11.4, 9, 0.5) },
    { l: BONE, b: true, t: 4, d: all(turnAt(all(box(-3, -2, 6, 15, 0), disc(-3.4, 15, 4), disc(3.6, 15, 4), pg('-3 0 -3 -6 -0.6 -2.6 1 -7 3 0')), 40, 20, 22.4), turnAt(all(box(-3, -2, 6, 12, 0), disc(-3.4, 12, 4), disc(3.6, 12, 4), pg('-3 0 -3 -4 -0.4 -1.6 1.4 -6 3 0')), 238, 30.4, 16.4)), gap: 1.2 },
    { l: X, d: all(ln(33, 26, 40, 32, 3, 0.6), ln(28, 30, 30, 37, 2.6, 0.6), ln(14, 12, 9, 6, 3, 0.6)), t: 5 }]),
  // (long jaws)
  predatory: (X, o) => pic([
    { l: o, b: true, d: sm('20 22! 30 18 41 21! 32 25 22 27'), t: 4 },
    { l: X, b: true, d: sm('44.2 9! 34 8.4 24 8 20 4.4 13 5.4 7 11 3.8 20 4.4 37.4! 14 37.4 24 36.6 35 34.6 44 31! 34 29 24 29.4 18.6 25 19 20 26 15.6 36 16 44.4 15!'), gap: 1 },
    { l: BONE, b: true, t: 5, d: all(tris([25, 15, 21.4, 4], [31, 15, 22.6, 4], [37, 15.6, 21.4, 4], [42, 14.6, 20, 3.4]), tris([27.4, 30.6, 24.6, 3.6], [33.4, 30.6, 24, 3.8], [39, 31.6, 25.4, 3.6])), gap: 0.6 }], all(pg('12.6 12.4 19.4 10.6 17 14.6'), ln(8, 20, 7.4, 30, 1.5, 0.5), ln(12, 22, 12, 32, 1.5, 0.5))),
  // (two iron fists)
  pummeling: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: all(tris([7.4, 12, 4.6, 4.4], [13.6, 11, 3.6, 4.4], [19.6, 12, 4.6, 4.4]), tris([28.4, 20, 12.6, 4.4], [34.4, 19, 11.6, 4.4], [40.6, 20, 12.6, 4.4])) },
    { l: X, b: true, d: pg('4 14 7 11.6 20 11.6 23 14 22.6 24 20 27 20.6 32 6.6 32 7 27 4 24'), gap: 0.7 }, { l: o, b: true, d: pg('25.4 21.6 28 19.4 41 19.4 44 21.6 43.6 30 41 33 41.6 37.4 27.6 37.4 28 33 25.4 30'), gap: 0.7 }],
  all(...[9.8, 15.8].map((x) => box(x, 14.6, 1.5, 8, 0)), ...[30.8, 36.8].map((x) => box(x, 22.4, 1.5, 7, 0)), box(5, 28, 18, 1.4, 0), box(26, 34, 18, 1.3, 0))),
  // (a bone saw)
  clinical: (X, o) => pic([
    { l: o, b: true, d: turnAt(pg('-24 -6 8 -6 8 5 5.4 9 2.6 5 -0.2 9 -3 5 -5.8 9 -8.6 5 -11.4 9 -14.2 5 -17 9 -19.8 5 -24 5'), -28, 27.4, 18.4), t: 4 },
    { l: X, b: true, d: turnAt(sm('9.4 -6.4! 17 -6 20.6 -1 18 5.6 9.4 6!'), -28, 24.4, 20.6), gap: 1 },
    { l: BLOOD, d: all(drop(23, 34, 2.4), drop(12.4, 37, 0.3), drop(33, 27.6, 1.7)) }], turnAt(disc(14.4, 0, 2), -28, 24.4, 20.6)),
  // (a maul with a stone for a head)
  bludgeoning: (X, o) => pic([
    { l: X, d: shaft(22, 18, 24, 8, 21, 5) },
    { l: o, b: true, d: turnAt(pg('-17 -9 -14 -11.4 13 -11 17.4 -8 18 5 14 8 -13.6 8.4 -18 5'), 24, 26, 14.6), t: 4, gap: 1.1 },
    { l: X, d: turnAt(all(box(-7, -12.4, 3.4, 21.6, 0), box(3.4, -12, 3.4, 21, 0)), 24, 26, 14.6), t: 5, gap: 0.8 }]),
  // (the headsman's hood)
  pitiless: (X, o) => pic([
    { l: X, b: true, t: 3, d: pg('24 3.4 33 11 37 23 36 29 44.4 33 44.4 37.4 3.6 37.4 3.6 33 12 29 11 23 15 11'), in: [[pg('24 3.4 33 11 24 14 15 11'), 4]] },
    { l: NIGHT, d: both(pg('13.4 17.4 23 22 21.6 26.4 15 24.4')), b: true, gap: 0 },
    { l: o, d: both(pg('15 19.6 21.6 22.8 20.4 25 16.4 23.6')), t: 5, gap: 0 }], all(rope([[12, 29], [24, 36], [36, 29]], 1.6), ln(24, 5, 24, 16, 1.4, 0.5))),
  // (an arm out of deep water, shut round a blade)
  clutching: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: pg('23 2.8 28.6 10 27.4 37.6 19 37.6 18 10') },
    { l: X, b: true, t: 5, d: all(rope([[6, 38], [7, 31], [14, 29.6], [24, 29], [34, 25]], 7.4, 6.4), rope([[13, 23], [22, 21.4], [34, 16]], 6.4, 5.4), rope([[34, 25], [39.6, 21], [34, 16]], 6, 5.4), rope([[13, 23], [8, 18.6], [13, 14.6], [22, 13.4], [32, 8.6], [36, 4]], 5.6, 0.9)), gap: 1.1 },
    { l: o, d: all(disc(15, 31.4, 1.5), disc(22, 30.6, 1.5), disc(29, 28.6, 1.4), disc(19, 23, 1.3), disc(26, 21, 1.3), disc(18, 14.8, 1.1)), t: 5, gap: 0.3 }]),
  // (a wolf, flat out)
  coursing: (X, o) => pic([
    { l: o, d: all(ln(24, 5.6, 42, 5.6, 0.8, 3.2), ln(22, 36, 37, 36, 0.8, 3.2)), t: 5 },
    { l: X, t: 3, d: all(rope([[16, 22], [11, 28], [4.4, 25.6]], 5, 1.4), rope([[33, 22], [39, 28], [37, 35.4]], 5.4, 1.4)) },
    { l: X, b: true, d: sm('3.6 15.6! 9.4 11.4 13.4 10.4 18 5.4! 18.6 11 25 12 33 10.4 38 12.6 44.4 9.4! 41 16.4 38.4 20.4 44.4 27.6! 39.4 28 34 24 25 22.4 19 26.4 10 33.6! 7.6 31.6 13.6 24 14.4 19.6 10.6 18.6 7.6 20.6! 8.4 17.4'), t: 5, gap: 0.8 }], all(pg('11.4 12.6 15.4 12.4 13 14.4'), ln(19, 15, 20, 22, 1.4, 0.5), ln(33, 14, 31, 21, 1.4, 0.5))),
  // (an iron maiden, open)
  tormenting: (X, o) => pic([
    { l: X, b: true, d: pg('16 3.8 24 3.8 30 12 28 37.4 12 37.4 10 12'), cut: pg('17 8 23 8 26 14 24.6 33.6 15.4 33.6 14 14') },
    { l: NIGHT, b: true, d: pg('17 8 23 8 26 14 24.6 33.6 15.4 33.6 14 14'), gap: 0 },
    { l: o, b: true, d: pg('32 12 40.4 5.6 43.4 13 42 36 31.4 37.4'), t: 4, gap: 0.9 },
    { l: BONE, d: all(...[15, 21, 27].map((y) => pg(`14 ${y} 14 ${y + 3.6} 19.4 ${y + 1.8}`)), ...[17, 23, 29].map((y) => pg(`32.6 ${y - 2} 32.6 ${y + 1.8} 27 ${y}`))), t: 5, gap: 0.5 }], all(rope([[35, 14], [37, 15.4], [39.6, 13]], 1.4), box(33, 27, 9, 1.4, 0))),
  // (arms of something that fills its cave)
  sprawling: (X, o) => pic([
    { l: o, b: true, t: 4, d: sm('10 37.4! 13 29 24 26 35 29 38 37.4!') },
    { l: X, d: all(rope([[18, 34], [11, 30], [6, 22], [10, 15], [15, 18]], 7, 1.4), rope([[21, 31], [18, 20], [20, 10], [27, 6], [29, 11]], 7, 1.4), rope([[28, 32], [30, 23], [37, 17], [42.6, 10], [38, 5]], 7, 1.4), rope([[33, 35], [39, 33], [43, 28], [40, 23]], 6.4, 1.4), rope([[14, 36], [8, 36], [4.4, 32]], 5, 1.2)), t: 5, gap: 0.9 }, { l: BLOOD, d: all(disc(20.6, 33.6, 1.8), disc(27.6, 33.6, 1.8)), t: 5, gap: 0.7 }]),
  // (a hawk, its claws out)
  preying: (X, o) => pic([
    { l: X, b: true, d: both(sm('22 16! 18 9 12 4 3.8 3.8! 4.6 12 4.6 20! 8.6 19 9 25! 13 23 14.6 28! 18 25 22 26!')) },
    { l: X, b: true, d: sm('24 6.4 28 9.4 28.4 14 30 20 28 28 24 34! 20 28 18 20 19.6 14 20 9.4'), t: 5, gap: 1 },
    { l: o, d: all(both(all(rope([[19.6, 28], [14, 29.4], [12, 34]], 3, 0.7), rope([[20, 28.6], [18, 32], [18.4, 37.4]], 3, 0.7))), pg('21.6 13 26.4 13 24 20')), t: 5, gap: 0.8 }], both(all(disc(21.8, 11, 1), ln(8, 8, 17, 18, 1.4, 0.5)))),
  // (a ring that will not come off)
  accursed: (X, o) => pic([
    { l: X, b: true, t: 5, d: all(arc(24, 25.6, 10, 5.6, 0, 360, 5.6, 9), ...[-28, 10, 50, 130, 170, 208].map((a) => spoke(a, 10, 18, 2.8, 0.3, [24, 25.6]))) },
    { l: o, b: true, t: 3, d: pg('16 9 20 3.4 28 3.4 32 9 29.6 16 24 19.4 18.4 16'), in: [[pg('16 9 20 3.4 24 3.4 20 9 20 17'), 4]], gap: 1 },
    { l: X, b: true, t: 5, d: both(pg('20.6 20 14 16 11.6 8 16.4 12.6 19 16.6 23 18.4')), gap: 0.6 }, { l: BLOOD, d: drop(24, 26, 2.6), t: 5, gap: 0.3 }], ln(28, 4, 24.6, 13, 1.5, 0.6)),
  // (an iron face with nothing in it)
  unfeeling: (X, o) => pic([
    { l: X, b: true, d: sm('24 3.8 34 6.4 38.6 15 37 27 30.6 35.6 24 37.6 17.4 35.6 11 27 9.4 15 14 6.4') },
    { l: o, d: both(box(13, 17.4, 8.4, 3, 1)), t: 3, gap: 1.2 }], all(pg('23 20 21.4 27.6 26.6 27.6 25 20'), box(18.6, 31, 10.8, 1.6, 0), both(all(disc(15.6, 10, 1.2), disc(14.4, 27, 1.2))), rope([[31, 4.6], [28.6, 10], [32.4, 15]], 1.5, 0.6))),
  // (the pillory)
  pillory: (X, o) => pic([
    { l: o, d: all(box(7, 3.8, 5, 33.6), box(36, 3.8, 5, 33.6)), t: 4 },
    { l: X, b: true, d: all(box(3.8, 8.6, 40.4, 8.4, 1), box(3.8, 18.6, 40.4, 8.4, 1)), gap: 0.9 },
    { l: NIGHT, b: true, d: all(disc(24, 17.8, 5.6), disc(13, 17.8, 2.9), disc(35, 17.8, 2.9)), gap: 0.5 },
    { l: BLOOD, d: all(rope([[35, 20], [35.6, 24], [35, 30]], 2.4, 1.4)), gap: 0.5 }]),
  // (a soul in an iron lantern, and nobody left outside it)
  soulless: (X, o) => pic([
    { l: o, b: true, d: sm('25 9.6! 31 17 31 24 27.6 28 29 32.6! 24 30.4 19 32.6! 20.4 28 17 24 18 17 22 15'), t: 5 },
    { l: X, d: all(arc(24, 5.6, 2.8, 2.2), pg('11.4 12.6 19 7.4 29 7.4 36.6 12.6'), box(10, 32.6, 28, 4.8, 1), box(10.6, 12, 3.6, 21, 0), box(33.8, 12, 3.6, 21, 0)), t: 5, gap: 1 }], all(pg('18.8 18.6 23 20.8 21 23'), pg('29.2 18.6 25 20.8 27 23'), disc(24, 27, 1.5, 2))),
  // (three great nails)
  nailing: (X, o) => pic([
    { l: X, b: true, d: pg('3.8 26.6 44.2 24.6 44.2 34.6 3.8 36.6') },
    { l: o, b: true, t: 5, d: all(pg('7 9 16 8.6 16 12 13.4 12.2 12.4 27 10.6 27 9.4 12.4 7 12.4'), pg('19 15 28.4 14.6 28.4 18 25.6 18.2 24.8 27 22.8 27 21.8 18.4 19 18.4'), pg('32 4 41.4 5.4 40.8 8.8 38.2 8.6 35.6 26 33.8 26 34.2 8 31.4 7.4')), gap: 1 }], all(ln(11.6, 27, 8, 33, 1.5, 0.5), ln(24, 26, 28, 33, 1.5, 0.5), ln(35, 26, 39, 31, 1.5, 0.5))),
  // (a hide on its frame, and the knife that took it)
  flaying: (X, o) => pic([
    { l: X, d: pg('4 3.8 44 3.8 44 37.4 4 37.4'), cut: pg('8 7.6 40 7.6 40 33.6 8 33.6') },
    { l: o, b: true, t: 5, d: sm('9 8.6! 17 11.4 24 10 31 11.4 39 8.6! 35 16 34.6 24 39 32.6! 30 29.6 24 31 18 29.6 9 32.6! 13 25 13 16'), gap: 0.5 },
    { l: BONE, b: true, d: sm('12 27.4! 18 25 25 18 29 11.6! 31 19 26.6 27 20 30.4'), t: 5, gap: 1.2 }, { l: IRON, d: ln(30.4, 10.6, 35.4, 3.8, 5.4, 5), gap: 1 }]),
  // (a headsman's sword)
  remorseless: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: turnAt(pg('-6 11 -6.6 -19 -3.4 -22 6.6 -22 6.6 -19 6 11'), -42, 23.6, 18.6), cut: turnAt(box(-3.6, -13, 1.9, 20, 0.6), -42, 23.6, 18.6) },
    { l: BLOOD, b: true, t: 4, d: turnAt(pg('6.8 -22 6.2 10 3.6 4 4.4 0 2.4 -5 3.8 -9 1.4 -14 3 -18 0 -22'), -42, 23.6, 18.6), gap: 0 },
    { l: o, d: turnAt(all(box(-3, 12.6, 6, 7.4, 0.6)), -42, 23.6, 18.6), gap: 1 }, { l: X, b: true, d: turnAt(disc(0, 23, 3.8), -42, 23.6, 18.6), t: 5, gap: 0.6 }, { l: BLOOD, d: all(drop(30, 7.6, 2.2), drop(36, 15, 1.7)) }]),
  // (a shield, stove in)
  trouncing: (X, o) => pic([
    { l: X, b: true, t: 4, d: 'M8 5 C14 7.4 34 7.4 40 5 C43 12 42.6 20 40 26 C36.6 32 31 35.6 24 37.8 C17 35.6 11.4 32 8 26 C5.4 20 5 12 8 5 Z' },
    { l: NIGHT, b: true, d: pg('21 10 25.6 14 32.4 11.6 30.6 18 35 21.6 29 24 27.6 30 22.6 25.6 16 27.6 17 21.4 12 17.4 19 16') , gap: 1 }, { l: o, b: true, t: 5, d: all(pg('21 10 20 7.6 23.6 12.4'), ln(32, 12, 38, 8, 2.4, 0.6), ln(34, 22, 40, 23, 2.4, 0.6), ln(27.4, 29, 28, 35, 2.4, 0.6), ln(16.6, 27, 13, 31, 2.4, 0.6), ln(13, 17.4, 7.6, 16, 2.4, 0.6)), gap: 0.3 }], all(...[[11, 9.4], [37, 12.6], [11, 25], [35, 29]].map(([x, y]) => disc(x, y, 1.1)))),
  // (a razor's work, done in the smoke)
  cutthroat: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: sm('4 12! 12 20 24 21.6 33 15.4! 37 20 31 27 21 29 11 24.6') },
    { l: X, d: ln(35.6, 16.6, 43.6, 8, 6.4, 5), gap: 0.9 },
    { l: BLOOD, d: all(rope([[12, 24], [22, 28.4], [31, 25]], 3.4, 2), rope([[17, 27], [16.6, 32], [17, 37.4]], 3.2, 2), rope([[26, 27.6], [26.4, 33]], 3, 1.8), drop(33, 32.6, 2)), gap: 0.3 },
    { l: o, d: all(wisp(15, 9.6, 0.62), wisp(28, 8.6, 0.5), wisp(41, 29, 0.6)) }]),
  // (a boar, head on)
  vicious: (X, o) => pic([
    { l: X, b: true, d: sm('10 4! 16 8.6 24 7 32 8.6 38 4! 39 13 37 20 33 26 32 34 27 37.4 21 37.4 16 34 15 26 11 20 9 13') },
    { l: BONE, b: true, t: 5, d: both(rope([[16.4, 32], [9, 31], [5.4, 23], [8, 15]], 5.4, 0.8)), gap: 1 }, { l: o, d: both(pg('13.6 14 21 18 18.6 20.4 14.4 18.6')), t: 5, gap: 1 }],
  all(both(all(disc(21, 32, 1.7, 2.2), ln(12, 11, 21, 15.4, 1.5, 0.5))), rope([[17.6, 27], [24, 28.6], [30.4, 27]], 1.5), ln(24, 9, 24, 15, 1.4, 0.5))),
  // (a devil's face)
  malevolent: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: both(rope([[17, 14], [8, 13], [4.4, 6], [10, 3.6]], 7, 0.9)) },
    { l: X, b: true, d: sm('13 9.6! 24 12 35 9.6! 43 17! 37 21 35 29 29 33 24 38! 19 33 13 29 11 21 5 17!'), gap: 1 },
    { l: o, d: both(pg('12.6 16.6 22 21.4 20 24 14 22')), t: 5, gap: 1 }], all(pg('24 22.4 25.6 27 22.4 27'), rope([[17, 29.6], [24, 28.8], [31, 29.6]], 1.6), rope([[19, 12], [24, 17], [29, 12]], 1.4))),
  // --- VENGEFUL
  // (an axe, red hot with it)
  wrathful: (X, o) => pic([
    { l: o, b: true, t: 3, d: sm('20 29! 14 22 16 12 14 4! 21 8 25 3.6! 28 8 35 4! 36 10 44.4 9! 42 18 44.4 26! 39 29 36 35.6! 29 31') },
    { l: X, d: shaft(21, 15, 18, 9, 22, 4.4), gap: 1.1 }, { l: o, b: true, t: 5, d: axe(21, 15, 18, 1.12), in: [[at(turn(axe(0, 0, 0, 0.8), 18), 22.4, 15.4), 5]], gap: 1.2 }]),
  // (a lock, frozen shut)
  unforgiving: (X, o) => pic([
    { l: IRON, d: all(arc(24, 14, 8, 4.6, 180, 360), box(13.8, 13.4, 4.6, 7, 0), box(29.8, 13.4, 4.6, 7, 0)), t: 5 },
    { l: X, b: true, d: box(9, 18, 30, 16, 2), gap: 0.9 },
    { l: o, b: true, t: 5, d: all(sm('7.4 19.6! 9 15.6 16 16.6 24 15.4 32 16.6 39 15.6 40.6 19.6! 38 21 37 29! 34 21.6 30.6 21 29.6 25! 27 21 20.6 21 18 27! 15 21 12.4 21.4 11 31! 9.4 22'), tris([14, 35, 37.8, 4], [33.4, 35, 38, 4])), gap: 1 }], all(disc(24, 26.6, 2.4), pg('23 27 25 27 26 32 22 32'))),
  // (a rod that went off in the hand)
  backfiring: (X, o) => pic([
    { l: o, b: true, d: all(star(27, 17.6, 12, 9, 0.46), bolt(9.4, 12.4, 0.66), bolt(38.6, 33, 0.56)) },
    { l: X, b: true, d: all(pg('4.6 33.6 20 20 24 21 23.6 26 8.6 37.4'), pg('44.2 7.4 32.6 14.4 31 11.4 41 3.8')), t: 5, gap: 1.2 }], all(ln(10.4, 28, 15, 33, 1.5), ln(14.6, 24.6, 19, 29.6, 1.5))),
  // (the mask of one who walks among the plague)
  virulent: (X, o) => pic([
    { l: IRON, b: true, t: 3, d: sm('20 7! 29 3.8 38 8 41.6 18 44.2 37.4! 22 37.4! 24 30') },
    { l: X, b: true, d: sm('18 8! 26 7 32 12 32.6 21 28 28 22 29.6 14 29.6 3.8 37.4! 6 28 11 21.6 15 16'), gap: 1.1 },
    { l: o, b: true, d: disc(24, 16.6, 4.4), t: 5, gap: 1 }, { l: o, d: all(wisp(8, 12, 0.6), drop(12.6, 35.4, 1.4)) }], all(ln(11, 27, 20, 24, 1.5, 0.5), disc(30, 24, 0.9))),
  // (an iron ball that will not hold)
  shorttempered: (X, o) => pic([
    { l: o, b: true, d: star(24, 21, 17.6, 11, 0.5) },
    { l: X, b: true, d: all('M18.6 8.6 C10 11 7.6 20 10.6 28 L16 25 L14.6 20 L20 17.4 Z', 'M26 6 C34 7.4 39.6 13 40 20 L33.6 21.6 L31 16 L26.6 16.4 Z', 'M38.6 26 C36 32.6 30 36.4 23 35.6 L23.6 29.4 L29 28 L31.6 24.4 Z', 'M12.6 31.4 C14.4 33.6 16.4 35 19 35.6 L19.6 29.4 Z'), t: 5, gap: 1.3 }]),
  // (a blade, broken on a spiked shield)
  reprisal: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: all(...[[20, 10, -52], [18, 20, -90], [22, 31, -118]].map(([x, y, a]) => turnAt(pg('-3.4 2 0 -9 3.4 2'), a, x, y))) },
    { l: X, b: true, t: 4, d: 'M19 5 C25 7.4 35 7.4 42 5 C47 16 43 30 31 37.4 C19.6 31 14.6 17 19 5 Z', gap: 0.9, cut: arc(31, 19.6, 6.4, 1.6) },
    { l: o, b: true, t: 5, d: all(turnAt(pg('-3 7 -3 -4 -0.6 -1 1 -5 3 -2 3 7'), 40, 8.6, 30.6), turnAt(box(-2.4, 8.4, 4.8, 4, 0.4), 40, 8.6, 30.6), turnAt(pg('0 -8 3 -1 3 4 0.6 2 -1 5 -3 3 -3 -1'), -34, 7.6, 9)), gap: 0.9 }]),
  // (a stiletto through the eye of a ring)
  exacting: (X, o) => pic([
    { l: X, b: true, d: turnAt(disc(0, 0, 8.4, 15), 20, 22, 21), cut: turnAt(disc(0, 0, 4, 10), 20, 22, 21) },
    { l: o, b: true, t: 5, d: pg('33 11.4 36 15.4 4 34'), gap: 1.3 },
    { l: IRON, d: all(ln(35.4, 12.6, 44.4, 6.6, 5, 5.4)), gap: 0.9 }, { l: X, b: true, t: 5, d: turnAt('M0.4 15 C5 14.4 8.4 8 8.4 0 C8.4 -3 8 -6 7 -8.4 L3.4 -5.6 C4 -4 4 -2 4 0 C4 5 2.4 9.4 0.4 10 Z', 20, 22, 21), gap: 1 }]),
  // (a shield that hits back)
  retaliating: (X, o) => pic([
    { l: IRON, b: true, t: 5, d: all(bl(20, 21, 44.6, 21, 9, 0.2), bl(18, 11, 37, 6, 8, 0.2), bl(18, 31, 37, 36, 8, 0.2)) },
    { l: o, b: true, d: 'M12 3.8 C22 8 26 14 26 21 C26 28 22 34 12 37.6 C15 32 16 27 16 21 C16 15 15 9 12 3.8 Z', t: 5, gap: 1 },
    { l: X, d: all(rope([[9, 5], [12.4, 13], [12.6, 21], [12.4, 29], [9, 36.6]], 3.8, 3.8), ln(4.4, 21, 12, 21, 5, 5)), gap: 0.9 }]),
  // (a furnace mouth, toothed with iron)
  seething: (X, o) => pic([
    { l: o, b: true, d: sm('11 32! 11 18 17 10 24 8 31 10 37 18 37 32!'), in: [[all(flame(18, 25, 0.9), flame(30, 25, 0.9), flame(24, 20, 1)), 5]], t: 3 },
    { l: X, b: true, d: 'M4 37.4 L4 20 C5 9 14 3.8 24 3.8 C34 3.8 43 9 44 20 L44 37.4 Z', cut: 'M10.4 32.6 L10.4 20 C11 13 17 9.4 24 9.4 C31 9.4 37 13 37.6 20 L37.6 32.6 Z', gap: 0 },
    { l: IRON, b: true, t: 4, d: all(tris([14.6, 33, 21.4, 5], [20.8, 33, 21.4, 5], [27.2, 33, 21.4, 5], [33.4, 33, 21.4, 5]), tris([17.6, 9.6, 18, 5], [24, 8.6, 18, 5], [30.4, 9.6, 18, 5])), gap: 1 }], all(both(all(ln(4.6, 26, 10, 26, 1.4), ln(8, 12, 12.4, 15.4, 1.4))), ln(24, 4, 24, 9, 1.4))),
  // (a flint head, struck)
  flinty: (X, o) => pic([
    { l: IRON, b: true, t: 3, d: turnAt(pg('0 -21 4 -15 5.4 -11 9 -6 8.4 -1 10.6 3 7.4 9 5 12 0 14 -5 12 -7.4 9 -10.6 3 -8.4 -1 -9 -6 -5.4 -11 -4 -15'), 30, 22, 23), in: [[turnAt(pg('0 -21 -4 -15 -5.4 -11 -9 -6 -8.4 -1 -2 -3 1 -10'), 30, 22, 23), 5], [turnAt(pg('0 0 8.4 1 7 8 1 10'), 30, 22, 23), 4]] },
    { l: o, d: ln(8.6, 32, 20, 37.4, 4, 4), gap: 1 }, { l: X, d: all(ln(37.4, 25, 44.4, 23, 3.4, 0.6), ln(36, 30, 43, 34, 3.4, 0.6), ln(13, 14, 7, 8.6, 3.4, 0.6), ln(10.4, 20, 4, 19, 3, 0.6), ln(30.6, 33.4, 32.6, 37.6, 3, 0.6)), t: 5 }]),
  // (teeth on a cord, the last one the largest)
  collecting: (X, o) => pic([
    { l: o, d: rope([[4.4, 4.6], [8, 12], [16, 16.6], [24, 17.6], [32, 16.6], [40, 12], [43.6, 4.6]], 3.6, 3.6), t: 5 },
    { l: BONE, b: true, t: 5, d: both(all(turnAt(tri(0, 0, 12, 5.4), 44, 7.6, 13), turnAt(tri(0, 0, 14.6, 6), 20, 14.6, 18))), gap: 0.7 },
    { l: X, b: true, t: 5, d: sm('18.6 17! 24 14.6 29.4 17! 30 24 27 31 22.4 37.8! 22.6 30 19 24'), gap: 1 }], ln(21, 20.6, 27.4, 20.6, 1.5)),
  // (a cobra, up)
  indignant: (X, o) => pic([
    { l: X, b: true, t: 3, d: sm('24 4 34 7 42.6 16 40 26 32 32.6 31 37.4! 17 37.4! 16 32.6 8 26 5.4 16 14 7') },
    { l: X, b: true, t: 5, d: sm('24 4! 30.6 7.6 31.4 13 27.6 19.6 30 28 30.4 37.4! 17.6 37.4! 18 28 20.4 19.6 16.6 13 17.4 7.6'), gap: 1 },
    { l: BONE, d: both(pg('20.6 18.6 23.2 19.6 21.4 25.4')), t: 5, gap: 0.5 }, { l: o, d: both(pg('17.6 9.6 23 13 21.4 15.4 18.4 13.6')), t: 5, gap: 0.8 }],
  all(box(18, 28.4, 12, 1.5, 0), box(17, 32.6, 14, 1.5, 0), both(pg('9.4 15 14 12.6 14.6 21 11 21')))),
  // (a black heart, nails driven into it)
  hateful: (X, o) => pic([
    { l: BLOOD, b: true, t: 2, d: sm('24 13! 19 7 10.6 8 7 15 9.6 24 16.6 31 24 37.6! 31.4 31 38.4 24 41 15 37.4 8 29 7'), in: [[sm('11 13 15 10 19 11.6 15 17 12 20'), 3]] },
    { l: X, b: true, t: 5, d: all(...[[4.6, 6.4, 18, 20], [25.6, 3.6, 25, 20], [43.6, 8.4, 32, 21], [42.6, 29.6, 29, 27]].map(([a, b, c, d]) => { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l; return all(ln(a, b, c, d, 3.4, 0.6), ln(a - v * 4, b + u * 4, a + v * 4, b - u * 4, 3.4, 3.4)); })), gap: 1 }]),
  // (a fuse, nearly out)
  flashpoint: (X, o) => pic([
    { l: o, t: 5, d: rope([[44.4, 31], [38, 37], [30, 34], [32, 26], [26, 21], [18, 18]], 4.6, 4) },
    { l: X, b: true, t: 5, d: pg('14 3 17 9 24.6 4 21.4 11 29 13 22 16.6 24.6 24 17.4 20 13.4 28.6 11.6 20.4 4 23.6 8 16.4 3.4 11.6 10 11.4 8 5 13 9'), gap: 1.2 }, { l: X, d: all(drop(7, 32, 1.8), drop(21, 31, 1.6), drop(36, 9, 1.8)), t: 5 }]),
  // (a bear, roaring)
  outraged: (X, o) => pic([
    { l: o, b: true, t: 5, d: sm('7.6 5! 14 5.6 18 8 24 7.4 30 8 34 5.6 40.4 5! 41 12 38.6 17 41 26 35 35 24 38 13 35 7 26 9.4 17 7 12') },
    { l: NIGHT, b: true, d: sm('15.4 24 24 21.6 32.6 24 33.6 30 29 35 24 36 19 35 14.4 30'), gap: 0 }, { l: BLOOD, b: true, d: sm('19 33.4 24 30.6 29 33.4 24 35.6'), gap: 0 },
    { l: BONE, b: true, t: 5, d: all(tris([18, 22.8, 30.6, 4.4], [30, 22.8, 30.6, 4.4], [20.4, 35, 29.6, 3.4], [27.6, 35, 29.6, 3.4])), gap: 0.5 }, { l: X, d: both(pg('12.6 12 21 16.4 18.6 18.6 13.4 16.6')), t: 5, gap: 1 }], all(pg('21 18.4 27 18.4 24 21.4'), rope([[19, 9.6], [24, 13], [29, 9.6]], 1.5))),
  // (paid, in steel)
  payback: (X, o) => pic([
    { l: X, b: true, t: 4, d: disc(24, 22.6, 14.4), in: [[disc(24, 22.6, 10.6), 3]], cut: arc(24, 22.6, 11.2, 0.9) },
    { l: IRON, b: true, t: 5, d: turnAt(pg('-4 -7 4 -7 4 9 0 18 -4 9'), 22, 24, 20.6), gap: 1.6 }, { l: o, b: true, t: 5, d: turnAt(all(box(-3, -18, 6, 9.6, 0.8)), 22, 24, 20.6), gap: 1.2 }], all(ln(13, 14, 19, 16, 1.4, 0.5), ln(33, 32, 35, 26, 1.4, 0.5))),
  // (the stake, and the fire under it)
  damning: (X, o) => pic([
    { l: o, b: true, t: 5, d: pg('19 33 19 6 21.4 3.2 27 4.4 29 7.6 29 33') },
    { l: IRON, d: both(all(chain(17, 8, 10, 13, 2.4, 1.9), arc(8.4, 17.4, 3.4, 2.4))), t: 5, gap: 0.8 },
    { l: X, b: true, d: sm('5 37.4! 3.6 28 9 22.6! 12 27 16 23 17.6 18! 22 24 24 29 27 24 31 17.6! 33 24 36 27 40 22! 44.4 29 43 37.4!'), t: 4, in: [[sm('10 37! 10 31 14 30 18 28 22 33 26 33 30 27 33 31 38 30 38.6 37!'), 5]], gap: 1.1 }], all(ln(24, 8, 24.4, 18, 1.5, 0.6))),
  // (a cauldron, and who is in it)
  stewing: (X, o) => pic([
    { l: BONE, t: 5, d: all(rope([[17, 20], [14, 13], [9.4, 9.6]], 4, 1), rope([[19, 20], [18.4, 11], [16, 4.4]], 4, 1), rope([[22, 20], [23, 11], [24, 3.6]], 4, 1), rope([[25, 20], [28, 12], [31.4, 6.4]], 4, 1), rope([[27, 20], [34, 16], [37.4, 12.6]], 3.8, 1)) },
    { l: o, b: true, t: 5, d: disc(24, 20.4, 16.4, 4), gap: 0.9 },
    { l: X, b: true, t: 4, d: 'M5 21 C10 26 38 26 43 21 C44.6 29 40 34 34 36 L36 38 L30.6 37.4 L17.4 37.4 L12 38 L14 36 C8 34 3.4 29 5 21 Z', gap: 0.7 }, { l: o, d: all(rope([[12, 23], [12.6, 28], [12, 32]], 3, 1.8), rope([[33, 24], [33.4, 29]], 2.8, 1.8)), t: 5, gap: 0.5 }]),
  // (a gibbet, and the one left in it)
  detaining: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: all(skull(24, 18.6, 0.62)[0], ln(24, 27, 24, 35, 4, 4)) },
    { l: X, d: all(arc(24, 5.6, 2.6, 2.2), rope([[23, 8.6], [12, 12], [9.4, 20], [10, 33]], 3.6, 3.6), rope([[25, 8.6], [36, 12], [38.6, 20], [38, 33]], 3.6, 3.6), rope([[24, 8], [17, 14], [16, 24], [17, 34]], 2.6, 2.6), rope([[24, 8], [31, 14], [32, 24], [31, 34]], 2.6, 2.6)), t: 5, gap: 0.7 },
    { l: o, d: all(box(7, 33, 34, 4.4, 1), box(8, 23.6, 32, 3, 0.4)), t: 5, gap: 0.7 }], all(disc(21.4, 18, 1.8), disc(26.6, 18, 1.8))),
  // (a coffin, its lid not quite shut)
  mournful: (X, o) => pic([
    { l: o, d: all(rope([[9, 20], [5, 14], [10, 9], [7, 3.6]], 4, 0.8), rope([[40, 24], [44, 17], [39, 12], [42, 6]], 4, 0.8)), t: 5 },
    { l: IRON, b: true, t: 3, d: turnAt(pg('-6 -17.6 6 -17.6 12 -8 7.4 18 -7.4 18 -12 -8'), 8, 24, 20.4) }, { l: NIGHT, b: true, d: turnAt(pg('-4.6 -15 4.6 -15 9.4 -7.6 5.4 15.4 -5.4 15.4 -9.4 -7.6'), 8, 24, 20.4), gap: 0 },
    { l: X, b: true, t: 5, d: turnAt(pg('-6 -17 5 -17 10.4 -8 6.4 15.6 -6.4 15.6 -11 -8'), -9, 22, 21), gap: 1.2 }], all(turnAt(all(ln(-7, -8.4, 7, -8.4, 1.5), ln(-5, 10, 5, 10, 1.5)), -9, 22, 21), turnAt(all(disc(-7.6, -5.4, 0.9), disc(7, -5.4, 0.9)), -9, 22, 21))),
  // (a plate, and three claws that went through it)
  scarring: (X, o) => pic([
    { l: X, b: true, d: pg('8 5 24 7.4 40 5 42 18 37 31 24 37.6 11 31 6 18') },
    { l: BLOOD, b: true, t: 4, d: all(rope([[20, 3.4], [15, 14], [12.6, 30]], 1, 4.6), rope([[30.4, 3.4], [25, 17], [22, 35]], 1, 5.4), rope([[40, 6], [35.4, 18], [32.6, 31.6]], 1, 4.6)), gap: 1.1 }]),
  // (an eye that weeps blood)
  grieving: (X, o) => pic([
    { l: X, b: true, d: lens(24, 14.6, 1.24), cut: lens(24, 14.6, 0.84) },
    { l: BONE, b: true, t: 4, d: disc(24, 14.6, 5.4), gap: 0.8 },
    { l: BLOOD, b: true, d: all(rope([[14, 18.6], [13, 26], [13.6, 31]], 3.4, 4.4), rope([[24, 19.6], [24.6, 27], [24, 34]], 3.6, 5), rope([[34, 18.6], [34.6, 23]], 3.2, 3.8), drop(34.4, 31, 2.6), disc(13.6, 31.6, 2.7), disc(24, 34.4, 3)), t: 5, gap: 0.9 }], disc(24, 14.6, 2.4)),
  // (the blade that comes down in its time)
  retribution: (X, o) => { const t = (d: string): string => at(turn(at(d, -24, -2), 26), 30, 2); return pic([
    { l: o, d: all(rope([[24, 37], [33, 35.4], [41, 30]], 1, 3), rope([[33, 29], [38, 26], [43, 20]], 1, 3)), t: 5 },
    { l: X, d: t(all(box(21.6, 2.6, 4.8, 20, 0.3), pg('16 18.4 32 18.4 30 24 18 24'))), t: 5, gap: 1 },
    { l: IRON, b: true, t: 5, d: t('M16 22.6 L32 22.6 C34 21.6 38 19 40 15.4 C41.6 26 34 35.4 24 36 C14 35.4 6.4 26 8 15.4 C10 19 14 21.6 16 22.6 Z'), gap: 1.1 }, { l: BLOOD, d: t(all(rope([[13.6, 31], [24, 34.6], [34.4, 31]], 3, 3))), gap: 0 }]); },
  // (the ground, and what could not be kept under it)
  outburst: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(sm('17 34! 19.6 25 18 20 11 19 6 23.6! 4.4 16 10 11 16 11 18 5 24 3 30 5 32 11 38 11 43.6 16 42 23.6! 37 19 30 20 28.4 25 31 34!'), drop(11.6, 27.6, 1.5), drop(36.4, 27.6, 1.5)) },
    { l: X, b: true, d: all(pg('3.6 37.4 6 32 12 29.6 18 31 21 37.4'), pg('44.4 37.4 42 32 36 29.6 30 31 27 37.4')), gap: 1 }], both(rope([[21, 30], [22, 20], [17, 15]], 1.4, 0.6))),
  // (a fire nobody feeds)
  sullen: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(rope([[22, 19], [15, 14], [20, 8], [27, 9], [26, 4]], 7, 1.4), rope([[29, 19], [35, 14], [33, 8], [39, 5]], 5.4, 1.2)) },
    { l: BLOOD, d: disc(24, 20.4, 13, 2.6), b: true, gap: 0.8 }, { l: X, b: true, d: all('M7.6 20 L40.4 20 L38.6 24 C36 29 31 31 24 31 C17 31 12 29 9.4 24 Z', ln(16, 29, 10.6, 38, 4, 2.6), ln(32, 29, 37.4, 38, 4, 2.6), ln(24, 30, 24, 38, 4, 2.6)), gap: 0.8 }]),
  // (a scourge)
  selfscourging: (X, o) => pic([
    { l: o, d: all(rope([[18, 24], [10, 19], [8, 11]], 3.6, 2.2), rope([[19, 23], [17, 14], [22, 8]], 3.6, 2.2), rope([[20, 23], [27, 18], [34, 17]], 3.6, 2.2), rope([[21, 25], [29, 25], [34, 31]], 3.6, 2.2)), t: 5 },
    { l: BONE, b: true, t: 5, d: all(...[[8, 12, -6], [21, 9.4, 28], [32, 17, 84], [33, 30, 138]].map(([x, y, a]) => turnAt(pg('-3 2 -6.4 -2 -2.4 -2 0 -10 2.4 -2 6.4 -2 3 2'), a, x, y))), gap: 0.8 },
    { l: X, b: true, d: ln(20, 23.6, 6.6, 37, 6.4, 5.4), t: 5, gap: 0.9 }]),
  // --- UNHOLY
  // (a wing too big for anything with a good name)
  ungodly: (X, o) => pic([
    { l: o, b: true, t: 3, d: sm('9 36! 12 22 16 10! 28 10 44.4 19! 38 20.6 38.6 28! 31.6 26 30 34! 23.6 29.6 18.6 37.4! 16 31') },
    { l: BONE, d: all(rope([[7, 37.4], [10, 22], [16, 8.6]], 4.6, 3.6), rope([[16, 9], [30, 10.6], [44.4, 19]], 3.4, 1), rope([[16, 9], [29, 16], [38.6, 28]], 2.8, 1), rope([[15.6, 10], [24, 21], [30, 34]], 2.8, 1), rope([[15, 11], [18, 24], [18.6, 37.4]], 2.8, 1), rope([[15.6, 9], [14, 5], [17.6, 2.8]], 3, 0.6)), t: 5, gap: 0.8 }]),
  // (a hound out of the fire)
  hellbent: (X, o) => pic([
    { l: o, b: true, d: sm('24 33! 14 37.4 6 33 3.6 24! 9 24.6 5 15 8 8! 12 13 12.6 6 19 3.4! 20 9 26 8') },
    { l: X, b: true, d: sm('44.4 19! 37 14.6 31.6 12.4 27 4.4! 23.6 10 17 14 14 23 17 33 14 37.4! 32 37.4! 31 33.6 38 34.6 42.6 31.6! 36 29.4 29.4 27 27 23.4 35 24.6 43.6 24!'), gap: 1.1 },
    { l: BONE, d: tris([40.6, 23.6, 29, 3.4], [35.4, 24, 28, 3.2], [38.6, 32, 27, 3], [33.6, 31, 26.4, 2.8]), t: 5, gap: 0.5 }, { l: o, d: pg('32.6 16 25.6 14 28.4 19'), t: 5, gap: 0.9 }], all(rope([[21, 21], [18.6, 27], [21, 34]], 1.5, 0.6), disc(41.4, 19.6, 1))),
  // (an altar, broken from above)
  blasphemous: (X, o) => pic([
    { l: IRON, b: true, d: all(pg('3.6 19 18.6 19 21.6 22 19.4 25.6 3.6 25.6'), pg('44.4 19 30 19 28 22.6 30.6 25.6 44.4 25.6'), pg('8 27 19 27 22 31 19.6 34 20.6 37.4 6 37.4'), pg('40 27 31 27 27.6 31 30 34 28.4 37.4 42 37.4')) },
    { l: X, d: all(rope([[9, 20], [9.6, 26], [9, 32]], 3.4, 2), rope([[38.6, 20], [38, 29]], 3.4, 2), rope([[14, 20], [14, 24]], 2.8, 2)), t: 5, gap: 0.5 },
    { l: o, b: true, t: 5, d: pg('26 3.4 34 3.4 28.4 12 32 12 24.6 21 28 21.6 23 34 23.4 24.6 18.4 23.6 21.6 13.6 18.4 13'), gap: 1.2 }]),
  // (a flask, cracked, and the floor knows it)
  tainted: (X, o) => pic([
    { l: X, b: true, d: all(box(18, 3.6, 12, 4.6, 1), 'M20 9 L28 9 L28 15 C36 17 40 22 39.4 28 C38.6 34 32 37 24 37 C16 37 9.4 34 8.6 28 C8 22 12 17 20 15 Z') },
    { l: o, b: true, t: 5, d: all('M12.6 25 C16 23 20 27 24 25 C28 23 32 27 35.6 25 C37 31 31 33.6 24 33.6 C17 33.6 11.4 31 12.6 25 Z', drop(6.6, 33.6, 2), drop(43, 34, 1.7)), gap: 0.6 }], all(rope([[29, 16], [26, 20.6], [31, 24], [28, 29], [32, 36.4]], 1.7, 1.3), ln(31, 24, 38, 21, 1.5, 0.5))),
  // (a black idol, its head struck off)
  profane: (X, o) => { const D: Light = ['#0a0714', '#1a1230', '#33245a', '#4c3684', '#7656b8', '#b494f0'], head = (d: string): string => turnAt(d, 74, 36.6, 31); return pic([
    { l: D, b: true, t: 3, d: pg('7 37.6 8 33 11 33 11 14 15 11.6 17.6 12.4 20 10 22 13 25.6 11.4 28.6 15 28.6 24 25 27 28 33 29 37.6') },
    { l: X, b: true, t: 5, d: all(pg('15 9.6 17.6 5 19.6 7.6 22.4 3.4 25 9 21.6 7.9 20 9 18 10.4'), rope([[17.4, 13], [17, 18], [17.6, 23]], 3, 1.8), rope([[23.6, 13], [23.4, 17]], 2.6, 1.6)), gap: 0.5 },
    { l: D, b: true, t: 4, d: head(pg('-4.6 6 -6.4 0 -6 -4 -9.6 -10 -3.6 -6.6 3.6 -6.6 9.6 -10 6 -4 6.4 0 4.6 6')), gap: 1.1 }, { l: o, d: head(all(pg('-4.6 -2.6 -1 -0.4 -1.6 1.4 -4 0.4'), pg('4.6 -2.6 1 -0.4 1.6 1.4 4 0.4'))), t: 5, gap: 0 }], all(box(14, 20, 1.5, 12, 0), box(11, 32, 14, 1.4, 0))); },
  // (a leech)
  sanguine: (X, o) => pic([
    { l: X, b: true, d: rope([[15, 15], [27, 11], [37, 17], [38, 27], [28, 32], [15, 31], [5, 36.6]], 15, 2), t: 4 },
    { l: o, b: true, t: 4, d: disc(15, 15, 11), gap: 1 }, { l: NIGHT, b: true, d: disc(15, 15, 7.6), gap: 0 },
    { l: BONE, b: true, d: all(...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => at(turn(tri(0, -8, -3.4, 4.6), a), 15, 15))), t: 5, gap: 0 }, { l: BLOOD, d: all(drop(8.6, 31, 2)), gap: 0.5 }], all(ln(29, 3, 28, 20, 1.5), ln(44, 9, 32, 20, 1.5), ln(46, 25, 32, 25, 1.5), ln(35, 37, 29, 25, 1.5), ln(22, 37, 22, 26, 1.5))),
  // (a beast's skull, two long horns)
  twohorned: (X, o) => pic([
    { l: o, b: true, t: 5, d: both(rope([[17, 15], [8, 17], [4.6, 10], [9, 3.4]], 6.4, 0.8)) },
    { l: BONE, b: true, t: 4, d: sm('15 11! 24 9 33 11! 34.6 18 31 23 29 31 28 37.4! 20 37.4! 19 31 17 23 13.4 18'), gap: 1 }, { l: X, d: both(pg('17 17.6 21.6 20 20.6 23.4 17.6 22')), t: 5, gap: 0.6 }], all(both(pg('21 29 23.2 30 22.6 34 21 33')), ln(24, 11, 24, 18, 1.3, 0.4))),
  // (a curved knife over one bowl)
  ritual: (X, o) => pic([
    { l: o, b: true, t: 4, d: 'M8 25 L40 25 C39.6 33 33 37.6 24 37.6 C15 37.6 8.4 33 8 25 Z' }, { l: X, b: true, t: 5, d: all(disc(24, 25, 14, 2.9), drop(13.4, 18.6, 2.3)), gap: 0.8 },
    { l: BONE, b: true, t: 5, d: sm('30.6 5.4! 24 5 17 7.6 11.6 14! 19 13.6 26 13.4 32.4 10.4!'), gap: 1 }, { l: X, b: true, t: 4, d: ln(32.6, 7.6, 43, 3.6, 5.6, 5), gap: 0.9 }]),
  // (a gravestone beaten to pieces)
  desecrating: (X, o) => pic([
    { l: X, b: true, d: sm('7 37.4! 13 31 24 29 35 31 41 37.4!'), t: 4 },
    { l: o, b: true, t: 5, d: all(pg('8 34.6 8 17 10 9.6 15 5 21.6 3.8 19.6 9 25 14 20.6 20 25 26 20.6 31'), pg('25.4 4.4 33 5 38 9.6 40.6 17 42.6 30 29 33.4 32 27 25.6 20.6 30 14.6 24 9')), gap: 1.1 }], all(rope([[8, 20], [13, 21], [15, 27]], 1.5, 0.6), rope([[41.6, 20], [37, 21], [36, 27]], 1.5, 0.6))),
  // (a sword with somebody in it)
  possessed: (X, o) => pic([
    { l: IRON, b: true, t: 4, d: turnAt(pg('0 -21 7.4 -12 6 -8.6 13 -1 7.6 5.6 8.6 10 -8.6 10 -7.6 5.6 -13 -1 -6 -8.6 -7.4 -12'), 18, 26.6, 20) },
    { l: o, b: true, t: 5, d: turnAt(at(lens(0, 0, 0.46), 0, -1), 18, 26.6, 20), gap: 0.8 }, { l: NIGHT, d: turnAt('M0 -5.4 L1.8 -1 L0 3.4 L-1.8 -1 Z', 18, 26.6, 20), gap: 0 },
    { l: X, b: true, t: 5, d: turnAt(all(box(-3, 11.4, 6, 7.6, 0.6)), 18, 26.6, 20), gap: 0.9 }, { l: o, d: all(rope([[11, 14], [6, 13], [4.6, 6]], 3.4, 0.7), rope([[39, 31], [43, 28], [43, 20]], 3.4, 0.7), rope([[11, 26], [6, 27], [4, 23]], 3, 0.7)), t: 5 }]),
  // (a ball and chain)
  debtbound: (X, o) => pic([
    { l: IRON, d: chain(17, 15, 25, 22, 3.2, 2.3), t: 5 },
    { l: o, b: true, t: 5, d: all(arc(11, 11.6, 6, 5, 0, 360, 5, 5.4)), gap: 1 },
    { l: IRON, b: true, d: all(disc(32, 26.6, 10.6, 10.4)), in: [[disc(29, 23, 3.4), 5]], t: 3, gap: 1 }, { l: X, d: all(drop(8, 26, 2.9), drop(14.6, 34, 2.1)), t: 5 }], ln(2, 11.6, 8.4, 11.6, 1.5)),
  // (the ground turning, and a helm nearly gone in it)
  quicksand: (X, o) => pic([
    { l: o, d: all(arc(24, 27, 19, 4, 20, 190, 1.6, 9.6), arc(24, 27, 18.4, 4, 205, 350, 1.4, 8.4), arc(24, 27.4, 12, 3.4, 60, 220, 1.2, 5.4), arc(24, 27, 12.6, 3, -40, 50, 1.2, 5)), t: 5 },
    { l: X, b: true, d: 'M15 28 L14.4 17 C15 9 19 6 24.6 6 C31 6 34.4 10 34 18 L33 28 C28 30.4 20 30.4 15 28 Z', gap: 1.2 }, { l: IRON, d: ln(36, 22, 43, 5, 4, 0.6), t: 5, gap: 0.9 }], pg('16.6 16 24 18.4 32.4 16 32 20.6 26 22 26 27 22.6 27 22.6 22 17 20.6')),
  // (a blade left standing in it)
  steeping: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('3.6 29 44.4 29 41 37.6 7 37.6') },
    { l: X, b: true, t: 5, d: disc(24, 29, 18, 4.4), gap: 0.9 },
    { l: IRON, b: true, t: 5, d: pg('15 12.4 19 14.6 22 12.4 27 12.4 29.6 14.6 33 12.4 30 18 29 29.4 19 29.4 18 18'), gap: 1 }, { l: X, b: true, d: pg('19 29.6 18.4 22 21 24.6 22.6 18 25 23 27.4 19 29.4 23.6 29 29.6'), t: 5, gap: 0 }, { l: o, b: true, d: all(box(21.4, 5.6, 5.2, 5.6, 0.4), disc(24, 4.6, 2.6)), t: 5, gap: 0.8 }], ln(24, 13, 24, 21, 1.6, 1)),
  // (a pillar brought down)
  impious: (X, o) => pic([
    { l: o, b: true, t: 4, d: all(pg('5 37.4 5 33 8 32 8 17 11.4 19.6 14 15 17.6 19 20 16.4 20 32 23 33 23 37.4'), turnAt(pg('-6 -12 -3 -9.4 0 -13 3.4 -9 6 -11.6 6 7 9 8 9 12 -9 12 -9 8 -6 7'), 118, 32, 17)) },
    { l: X, b: true, d: all(drop(36, 32, 3), drop(28, 34.6, 1.8), rope([[10, 18], [11, 23], [10.6, 28]], 2.6, 1.6), rope([[17.6, 18], [17.4, 23]], 2.6, 1.6)), t: 5, gap: 0.5 }], all(ln(14, 20, 14, 32, 1.5), turnAt(all(ln(-2, -9, -2, 7, 1.4), ln(2.4, -8, 2.4, 7, 1.4)), 118, 32, 17))),
  // (a hole with no floor to it)
  abyssal: (X, o) => pic([
    { l: o, b: true, t: 5, d: pg('3.6 21 7 11 15 6 25 4.4 36 7 43 14 44.4 24 40 32 31 37 20 37.6 9 33 4 27') },
    { l: NIGHT, b: true, d: pg('8 21 13 12.6 19 13 24 9 33 11.6 35 16 39.6 20 37 28 30 29.6 25 33.4 17 31 15 27'), gap: 0 },
    { l: X, b: true, d: all(both(pg('16 18.6 22.4 21.6 21 24 17 22.6'))), t: 5, gap: 0 }], all(ln(7, 14, 12.6, 16, 1.5, 0.6), ln(36, 7, 34, 12.6, 1.5, 0.6), ln(40, 32, 35.6, 28.6, 1.5, 0.6), ln(13, 34, 16.6, 30, 1.5, 0.6), ln(22, 4, 23, 9, 1.5, 0.6))),
  // (a cave's teeth, and they are wet)
  dripping: (X, o) => pic([
    { l: X, b: true, d: sm('3.6 3.6! 44.4 3.6! 44.4 13! 40 15 38 24! 34.6 14 30 13 25 31! 20 14 15 13 11 22! 8 14 3.6 12!') },
    { l: X, d: all(drop(11, 29, 2), drop(38, 30.6, 2)), t: 5 }, { l: o, d: all(arc(25, 36, 10.6, 2, 0, 360, 2, 2.4)), t: 5 }], all(ln(24, 8, 25, 22, 1.4, 0.5), ln(10, 7, 11, 15, 1.4, 0.5), ln(37, 7, 38, 17, 1.4, 0.5))),
  // (the knife kept for it)
  sacrificial: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: rope([[30, 11], [33, 15], [26, 19], [28, 24], [20, 27], [20, 31], [12, 37]], 11, 1) },
    { l: o, b: true, d: all(ln(31.6, 9.6, 36.6, 3.4, 6, 5)), t: 5, gap: 0.9 }, { l: X, b: true, d: rope([[24, 27], [20, 28.6], [20, 31], [12, 37]], 3, 3.4), t: 5, gap: 0 },
    { l: X, d: all(drop(9, 24, 2.8), drop(34, 32, 3)), t: 5 }]),
  // (a scream)
  curdling: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: all('M24 3.2 C33.4 3.2 39 8.4 39 15 C39 19 37 21.4 34.4 22.6 L33.4 26 L14.6 26 L13.6 22.6 C11 21.4 9 19 9 15 C9 8.4 14.6 3.2 24 3.2 Z', 'M12.4 27 L16 28.6 L17 32.4 L31 32.4 L32 28.6 L35.6 27 L34 35.4 L30 38 L18 38 L14 35.4 Z') },
    { l: BONE, d: tris([18, 32.8, 29, 3.4], [22, 32.8, 29.4, 3], [26, 32.8, 29.4, 3], [30, 32.8, 29, 3.4]), t: 5, gap: 0 },
    { l: X, d: all(ln(8.6, 27, 3.8, 25, 3, 0.7), ln(9.4, 32, 4, 34, 3, 0.7), ln(39.4, 27, 44.2, 25, 3, 0.7), ln(38.6, 32, 44, 34, 3, 0.7)), t: 5 }, { l: NIGHT, b: true, d: both('M12 11.6 L22 14 C22.4 19 19.4 20.6 16.6 20 C13.4 19.4 11.8 16 12 11.6 Z'), gap: 0 }, { l: o, d: both(pg('14.6 14.4 20 16 17.6 18.4')), t: 5, gap: 0 }],
  all(pg('24 17.6 25.8 22 22.2 22'), ...[19, 23.3, 27.6].map((x) => box(x - 0.3, 23.4, 1.3, 3, 0)))),
  // (a temple nobody prays in, chained up)
  godless: (X, o) => pic([
    { l: NIGHT, b: true, d: box(8, 15, 32, 18, 0), gap: 0 },
    { l: o, b: true, t: 5, d: all(pg('3.6 14.6 20 5 23 8 20.4 11 23.6 14.6'), pg('44.4 14.6 31 7 27.4 6 29.4 10 26.6 14.6'), box(6, 16, 6, 16, 0.4), pg('15.6 16 21 16 21 24 18.6 22 15.6 25.4'), pg('15.6 32 15.6 29.4 18.4 27 21 29 21 32'), box(27, 16, 5.6, 16, 0.4), box(36.4, 16, 5.6, 16, 0.4), box(3.6, 33, 40.8, 4.6, 0.4)), gap: 0.6 },
    { l: X, d: all(chain(7, 18, 41, 30.6, 3.2, 2.3)), t: 5, gap: 1 }]),
  // (a keep nobody came back to)
  forsaken: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('5 37.4 6 14 9 10 12 12.6 13 6 17 4 19 9 22 11 21.4 17 26 20 27 26 31 24 34 27 38 25 42 29 43 37.4') },
    { l: NIGHT, b: true, d: all('M9.6 24 L9.6 18 C9.6 14.6 16 14.6 16 18 L16 24 Z', 'M20 37.4 L20 31 C20 27 28 27 28 31 L28 37.4 Z'), gap: 0 }, { l: X, d: all(pg('10.8 19.4 14.8 19.4 14.8 23 10.8 23')), t: 5, gap: 0 },
    { l: IRON, t: 3, d: all(rope([[37, 26], [36, 18], [38, 11]], 3.6, 2), rope([[37, 18], [42, 14], [43, 9]], 2.4, 0.7), rope([[37, 16], [32, 12], [31, 6]], 2.4, 0.7), rope([[38, 12], [39, 7], [37.4, 3.6]], 2, 0.6)), gap: 0.8 }]),
  // (the way somebody was dragged)
  trailing: (X, o) => pic([
    { l: o, b: true, t: 4, d: pg('20 16 21 6 25 3.4 34 3.4 39 6 40 16') }, { l: NIGHT, b: true, d: 'M25 16 L25 11 C25 6.4 35 6.4 35 11 L35 16 Z', gap: 0 },
    { l: X, b: true, t: 5, d: sm('28.6 12.6! 24 21 15 28 6 32! 9 34 5 37.6! 17 36 24 37.6! 24 34.6 30 36! 30 28 33 20 31.6 12.6!'), gap: 0.9 }, { l: X, d: all(drop(38, 23, 2), drop(11, 22, 2), drop(39, 33, 2.3)), t: 5 }], all(rope([[28, 20], [22, 28], [14, 33]], 1.5, 0.8), rope([[30, 22], [27, 30], [25, 34]], 1.4, 0.6))),
  // (a rack of ribs, not long off)
  grisly: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: all(rope([[6, 7], [18, 5], [30, 6.4], [43, 11]], 6, 5), ...[[9.6, 7, 6, 31], [17, 6.6, 14, 35], [24.6, 7, 22.6, 37], [32, 8, 31.4, 35], [39, 10, 40, 30]].map(([x, y, a, b]) => rope([[x, y], [x - 3.4, (y + b) / 2], [a, b]], 4.4, 1.9))) },
    { l: X, b: true, t: 5, d: all(sm('3.6 3.6! 10 2.8 11 8 7.6 12! 4 10'), sm('19 14! 23.4 12 29 15! 28 21 25.4 19 24 26! 21.6 20 19 21!'), drop(36, 34.6, 2.3), drop(10.6, 36, 1.6), rope([[39, 14], [37, 19], [37.4, 24]], 3, 2)), gap: 0.5 }], all(...[13.4, 21, 28.6, 35.6].map((x) => ln(x, 2, x - 0.4, 9, 1.3)))),
  // (a strongbox, and it was not gold they paid in)
  tithing: (X, o) => pic([
    { l: o, b: true, t: 5, d: all('M6 18 C6 9 12 5 24 5 C36 5 42 9 42 18 Z', box(6, 20, 36, 17, 0.6)) },
    { l: X, b: true, d: all(box(6, 17.6, 36, 3, 0), rope([[12, 20], [12, 27], [12.6, 33]], 3.6, 2.4), rope([[34, 20], [34.4, 25]], 3.4, 2.4), rope([[39, 20], [38.6, 30]], 3, 2)), t: 5, gap: 0.6 },
    { l: BONE, b: true, d: pg('18.6 15 29.4 15 29.4 24 24 29.4 18.6 24'), t: 4, gap: 1.1 }], all(box(13.6, 5, 1.6, 12, 0), box(32.8, 5, 1.6, 12, 0), disc(24, 19.6, 1.8), pg('23.2 20 24.8 20 25.6 25 22.4 25'))),
  // (a gate down there)
  hellish: (X, o) => pic([
    { l: X, b: true, t: 5, d: all(flame(24, 23, 1.44), flame(16, 29.6, 0.86), flame(32, 29.6, 0.86)) },
    { l: o, b: true, t: 5, d: 'M4 37.4 L5 18 L3.6 8 L10 12.4 L12 3.6 L18 9 L24 2.8 L30 9 L36 3.6 L38 12.4 L44.4 8 L43 18 L44 37.4 L35.6 37.4 L36 22 C36 11 12 11 12 22 L12.4 37.4 Z', gap: 0.6 }, { l: BONE, d: tris([18, 15, 21, 4], [24, 13.6, 20.6, 4], [30, 15, 21, 4]), t: 5, gap: 0.6 }]),
  // (the ground breathing out)
  sulfurous: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(rope([[14, 24], [9, 17], [15, 11], [10, 4]], 7.4, 1.6), rope([[32, 21], [38, 15], [31, 10], [36, 3.6]], 8, 1.6)) },
    { l: IRON, b: true, t: 3, d: pg('3.6 37.4 6 31 10 24.4 18 24.4 22 30 26.6 21.6 37 21.6 41 30 44.4 37.4'), gap: 1 },
    { l: X, b: true, d: all(disc(14, 25, 4, 1.9), disc(31.8, 22.4, 5.2, 2.1), rope([[32, 23], [30, 29], [33, 37]], 3.4, 2.6), rope([[14, 26], [15.6, 31], [13, 37]], 3, 2.4)), t: 5, gap: 0.7 }]),
  // --- FINISHER
  // (one spire of stone, splitting open)
  culminating: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: sm('24.6 24! 20.6 13 22 7 20.4 2.8! 24.6 6 28.4 2.8! 27.6 8 28.4 14') }, { l: BONE, d: all(ln(13, 10, 6.6, 6, 3, 0.7), ln(35.6, 10, 42, 6, 3, 0.7), ln(12, 18, 5, 17, 3, 0.7), ln(36.6, 18, 43.6, 17, 3, 0.7)), t: 5 },
    { l: X, b: true, t: 4, d: pg('12 37.6 15 27 16 16 15 8 19.4 12 20.4 19 23.4 24 22.6 28 24.4 30 26 24.6 28.4 18 29.4 12 33.6 7 33 16 34 27 37 37.6'), gap: 0.9 }], ln(19, 23, 18.6, 34, 1.5, 0.6)),
  // (fire, breaking like a wave)
  flashover: (X, o) => pic([
    { l: o, b: true, d: sm('3.6 37.4! 5 24 11 13 21 6 30 3.6! 29 7.6 37 6 44.4 9! 38.6 11 42 16 41.6 22! 36.6 17 30 16.6 26 21 28 28 36 30.6 44.4 27! 42 34 44.4 37.4!'), in: [[sm('9 36! 11 24 17 15 27 10.6! 23 18 22 27 28 34 34 36!'), 5]] },
    { l: X, b: true, d: pg('3.6 37.6 9 32 14 36 21 31.6 28 36 35 33 39 36 44.4 33 44.4 37.6'), t: 5, gap: 0.7 }]),
  // (the cold, biting)
  frostnip: (X, o) => pic([
    { l: o, b: true, t: 5, d: all('M4 5 C12 8.6 36 8.6 44 5 L42.6 15 L39 24 L36.4 15.6 L32.6 16.4 L29.4 25 L26.4 16.6 L21.6 16.6 L18.6 25 L15.4 16.4 L11.6 15.6 L9 24 L5.4 15 Z', 'M5 37.4 L7 31 L11.6 32 L13.8 23 L17 31.4 L21.6 31.6 L24 22.6 L26.4 31.6 L31 31.4 L34.2 23 L36.4 32 L41 31 L43 37.4 Z') },
    { l: X, d: all(drop(9, 29, 1.6), drop(39, 29, 1.6)), t: 5, gap: 0.6 }]),
  // (a dead tree, split to the root)
  thunderstruck: (X, o) => pic([
    { l: X, b: true, t: 4, d: all(pg('8 37.4 14 28 11.6 20 15 15 20.6 17 18 23 22 27 19.4 33 21.6 37.4'), pg('41 37.4 35 29 37 21 33.4 15.6 28.6 18 30.6 23 26.6 27 29 32 26 37.4'), rope([[14.6, 18], [9, 14], [4.4, 15]], 4, 0.8), rope([[15, 18], [13, 10], [8, 5]], 4.4, 0.8), rope([[34, 18], [39, 13], [44.4, 13.6]], 4, 0.8), rope([[33, 18], [36.6, 9], [41, 4.6]], 4.4, 0.8)) },
    { l: o, b: true, t: 5, d: pg('24 3 32 3 26.4 13 30.4 13 23.4 23 27 23.6 23.4 36 22.6 26 18.6 25 21.6 15 17.4 14.6'), gap: 1.1 }]),
  // (a fang, cracked, and the root it has killed)
  toxic: (X, o) => pic([
    { l: BONE, t: 3, d: all(rope([[3.8, 33], [13, 32], [24, 35.4], [35, 33], [44.4, 35]], 5, 3), rope([[13, 33], [9, 27], [4, 25.4]], 3.4, 0.7), rope([[35, 34], [40, 28], [44.4, 27.6]], 3.4, 0.7)) },
    { l: o, b: true, t: 5, d: sm('7 9! 11 5! 15 6.6! 19 2.8! 25 4.6! 30 3! 36.6 7.4 38.6 15 34 23 24 30.6! 26.4 22 22 15.4 14 11.6'), gap: 1.1 },
    { l: X, d: rope([[31, 3], [27, 9], [32, 13.4], [28.6, 19]], 2.8, 1), t: 5, gap: 0.6 },
    { l: o, d: all(drop(15, 24, 2.6), drop(38, 26, 1.9)), t: 5, gap: 0.8 }]),
  // (the keep, and the end of it)
  grandfinale: (X, o) => pic([
    { l: o, b: true, d: star(24, 18, 20, 13, 0.62), t: 4, in: [[star(24, 18, 12.6, 13, 0.62), 5]] },
    { l: X, b: true, t: 4, d: all(pg('11 37.4 12.4 21 9 20 9.6 13 13.4 14.6 14 11 18 13.6 17 18 21.4 21.4 19 26 23 30 21 37.4'), pg('37 37.4 36.4 23 39.6 20.6 37.4 14 33.6 16.6 31 13 29 17.6 30.4 22 26.6 25 29.4 29 25.4 33 27.4 37.4')), gap: 1.2 }, { l: X, d: all(pg('22 7 26.4 5.6 27 10 23 11.4'), pg('5.6 30 9 28 9.4 32 6 33.4'), pg('40 29 43.6 30.6 42 34.4 39 33')), gap: 0.9 }]),
  // (a heart that has put down roots)
  nourishing: (X, o) => pic([
    { l: o, d: all(rope([[20, 25], [14, 29], [16, 33], [10, 38]], 5.4, 1), rope([[23, 28], [21, 33], [22.6, 38]], 5, 1.2), rope([[26, 27], [29, 32], [27.6, 38]], 5, 1.2), rope([[30, 24], [34, 28], [33, 32], [39, 38]], 5.4, 1)), t: 5 },
    { l: BLOOD, b: true, t: 4, d: all(ln(18, 12, 14, 3.4, 6, 5.4), ln(25.6, 12, 27, 2.8, 6.4, 5.8), ln(32, 13, 38, 6, 5, 4.4)), gap: 0.5 },
    { l: X, b: true, t: 4, d: sm('23 10 33 9 39.4 15 36 23 29 28 23.6 30.6 16 27 9.4 20 10.4 12 16 9'), gap: 1 }], all(rope([[31, 11], [26, 17], [27, 26]], 1.5, 0.7), rope([[26.6, 18], [18, 19], [15, 23]], 1.5, 0.6))),
  // (every blade in the hall, up)
  ovation: (X, o) => pic([
    { l: o, b: true, t: 5, d: both(all(spear(19, 37.4, 11.6, 8, 3.4, 12, 4.6), ln(17, 37.4, 3.8, 21, 0.1, 0.1))) }, { l: X, b: true, t: 5, d: both(spear(13, 37.4, 3.8, 16, 3.4, 11, 4.4)), gap: 0.9 },
    { l: X, b: true, t: 5, d: spear(24, 37.4, 24, 3, 3.8, 14, 5.4), gap: 1 }]),
  // (a blade with no fault in it)
  flawless: (X, o) => pic([
    { l: o, b: true, t: 5, d: turnAt(pg('0 -19 6.6 -10 5.6 10.4 -5.6 10.4 -6.6 -10'), 14, 25.4, 20.6) },
    { l: X, b: true, t: 5, d: turnAt(all(box(-2.8, 11.8, 5.6, 5, 0.4)), 14, 25.4, 20.6), gap: 0.8 }, { l: o, d: all(ln(18.6, 9, 9, 4, 3, 0.6), ln(17, 15.6, 5, 14, 3, 0.6), ln(37, 13, 44, 9.6, 3, 0.6), ln(36, 20, 44.4, 22, 3, 0.6)), t: 5 }], turnAt(ln(0, -11, 0, 8, 1.6, 1.4), 14, 25.4, 20.6)),
  // (the last blow)
  knockout: (X, o) => pic([
    { l: o, b: true, t: 5, d: sm('30 20! 33 11 29 4! 36.6 9 42 3.6! 40.6 11 44.6 14! 41 18 44.6 24! 40 26 42 34! 36 30 31 36.4! 33 28') },
    { l: X, b: true, t: 4, d: all(pg('3.6 14.6 12 14 12 30 3.6 29.4'), pg('13.6 12.4 27 9.6 33 12 34.4 30 28 33 13.6 31.4')), gap: 1.2 }, { l: BONE, d: all(pg('36 37.6 38 33 41.4 35 40 38')), t: 5 }],
  all(box(8, 13, 1.5, 18, 0), ln(22, 16.4, 36, 15.6, 1.6), ln(22, 21.4, 36, 21.4, 1.6), ln(22, 26.4, 36, 27, 1.6), rope([[15, 24], [20, 28], [26, 31]], 1.5, 0.7))),
  // (one stone, one blade, and it was struck three times)
  crazed: (X, o) => pic([
    { l: IRON, b: true, t: 3, d: pg('4 20 9 10 19 7.4 31 11 38 18 41 29 36 37.4 9 37.4 4 31') },
    { l: o, b: true, t: 5, d: all(rope([[6, 17.6], [14, 19], [24, 15.4]], 1, 3.8), rope([[5, 26], [16, 27.4], [29, 22]], 1, 4), rope([[7.6, 34], [20, 35], [35, 28.6]], 1, 4.2)), gap: 0.8 },
    { l: BONE, b: true, t: 5, d: sm('20.6 21.6! 27 11.6 34.6 6! 39 10.6! 33.6 19 23.6 25!'), gap: 1.3 }, { l: X, b: true, t: 5, d: ln(37.6, 7.6, 43.4, 2.8, 5.6, 5), gap: 0.9 }]),
  // (a blade in a wreath)
  triumphant: (X, o) => pic([
    { l: o, b: true, t: 5, d: both(all(rope([[22, 36.4], [13, 33], [9, 24], [10.6, 12]], 3, 1.6), ...[[15, 33.6, -74], [10, 27.6, -44], [8.4, 19.6, -22], [10.6, 12.6, 6]].map(([x, y, a]) => turnAt('M0 1 C-4.4 -2 -4 -7 0 -10.4 C4 -7 4.4 -2 0 1 Z', a, x, y)))) },
    { l: X, b: true, t: 5, d: all(pg('24 2.8 29.6 11 28 26.4 20 26.4 18.4 11'), box(21.4, 28, 5.2, 8.4, 0.6)), gap: 1.1 }], ln(24, 9, 24, 23, 1.5, 1)),
  // (a rope, and the hook on it)
  roping: (X, o) => pic([
    { l: o, d: all(arc(18, 15, 12.6, 3.6, 0, 360, 3.6, 8.6), arc(18, 20, 12.6, 3.6, -12, 192, 3.6, 8.6), arc(18, 25, 12.6, 3.6, -12, 192, 3.6, 8.6), rope([[30, 14], [38, 9], [41, 15]], 3.6, 3.4)), t: 5 },
    { l: X, b: true, d: all(rope([[41, 16], [41.6, 26], [37, 34], [28, 35.6], [22.6, 30]], 5, 3.6), pg('20.6 22.6 28 31 23 31.4 18 35')), t: 5, gap: 1.1 }]),
  // (what a long wind leaves of a tree)
  longwinded: (X, o) => pic([
    { l: IRON, d: all(rope([[3.8, 8], [14, 6], [22, 9]], 1, 3.6), rope([[3.8, 15.6], [10, 14], [16, 16]], 1, 3.4), rope([[3.8, 24], [8, 23], [12, 25]], 1, 3.2), rope([[32, 31], [38, 29.6], [44.4, 31]], 3.2, 0.8)), t: 5 },
    { l: o, b: true, t: 3, d: sm('5 37.4! 12 33 20 32 29 34 36 37.4!') }, { l: X, b: true, d: all(rope([[17, 35], [19, 27], [25, 20], [33, 16], [44, 16.6]], 8, 1), rope([[24, 21], [28, 12], [36, 7], [44, 8]], 4.6, 0.8), rope([[30, 17], [36, 22], [44, 23.6]], 4, 0.8), rope([[30, 11], [33, 5], [40, 3.6]], 3, 0.7), rope([[17, 34], [11, 36], [8, 37.4]], 4, 1), rope([[18, 34], [23, 36], [27, 37.4]], 4, 1)), t: 5, gap: 1 }]),
  // (a throne with a back far too tall)
  grandiose: (X, o) => { const G: Light = ['#1a1206', '#4a3410', '#a47420', '#e2ac3c', '#ffdc8c', '#fffbe6']; return pic([
    { l: o, b: true, t: 4, d: pg('4 37.8 7 35 41 35 44 37.8') },
    { l: G, b: true, t: 4, d: pg('17 30 16.4 9 13.6 8 17 3.6 20 6 24 2.4 28 6 31 3.6 34.4 8 31.6 9 31 30') },
    { l: X, b: true, t: 4, d: pg('20.6 27 20 10.4 24 7 28 10.4 27.4 27'), gap: 1 },
    { l: G, b: true, t: 5, d: pg('11.4 24 15.6 24 16 28.4 32 28.4 32.4 24 36.6 24 36 34 32 34 31.6 31.6 16.4 31.6 16 34 12 34'), gap: 1.1 }]); },
  // (blades, coming down like water)
  cascading: (X, o) => pic([
    { l: o, b: true, t: 5, d: all(...[[9, 10, 27], [20, 20, 37.6], [30.6, 9, 26], [40, 19, 35]].map(([x, y, e]) => pg(`${x - 3.4} ${y} ${x + 3.4} ${y} ${x + 3} ${e - 6} ${x} ${e} ${x - 3} ${e - 6}`))) },
    { l: X, b: true, t: 5, d: all(...[[9, 10], [20, 20], [30.6, 9], [40, 19]].map(([x, y]) => box(x - 2.2, y - 6.6, 4.4, 5.8, 0.6))), gap: 0.5 }, { l: o, d: all(ln(20, 11, 20, 4, 2.2, 0.5), ln(40, 10, 40, 4, 2.2, 0.5), ln(9, 30, 9, 37, 0.5, 2.2), ln(30.6, 29, 30.6, 37, 0.5, 2.2)), t: 3 }]),
  // (a white swan, and the arrow that ended it)
  swansong: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: all(sm('9 32! 14 25 22 23 24 14 31 7 43 3.4! 40.6 9.6 44.4 12! 40.4 17 43 21! 37.6 25 40 31! 31 36.6 17 36.6'), rope([[13, 32], [8.6, 26], [12, 18], [14, 11], [9.4, 7]], 5.6, 4.6)) },
    { l: NIGHT, b: true, d: pg('10 3.6 10.6 9.6 3.6 12.6 6.4 7'), gap: 0.4 }, { l: X, d: all(ln(29, 27, 21, 9, 3, 2.8), pg('18.4 11 20 3.6 24 9')), t: 5, gap: 1 }, { l: X, b: true, d: sm('27 26! 31 26! 33 31 31 36! 28.6 33 26 36 25 30'), t: 5, gap: 0.3 }], all(rope([[39, 8], [32, 13], [29, 20]], 1.5, 0.6), rope([[39, 17], [34, 20], [33, 25]], 1.5, 0.6))),
  // (a wolf, and the moon it calls to)
  dramatic: (X, o) => pic([
    { l: o, b: true, t: 4, d: disc(18, 18, 14), in: [[disc(15.4, 15.4, 8.4), 5]] },
    { l: X, b: true, d: all(sm('3.8 37.6! 12 34.6 22 31.6 34 31 44.4 34! 44.4 37.6!'), sm('20 5! 25.4 6 29 9.6 33.6 7.4! 34 13 39 19 42 26 41.6 32.6! 35 33 31 32.6! 31.4 27 30 33! 24.4 33! 26.6 26 24.4 20 26 14.6 22.6 11 18.6 9.4! 21.4 8.4'), rope([[40, 31], [44, 28], [44, 22]], 3.6, 0.8)), t: 4, gap: 1.1 }], rope([[34, 24], [37.4, 27], [36.4, 32]], 1.5, 0.6)),
  // (a king, going down)
  checkmate: (X, o) => pic([
    { l: o, b: true, t: 4, d: all(pg('3.6 37.6 7 32.6 15.6 32.6 13 37.6'), pg('21.6 37.6 23 32.6 31 32.6 31.4 37.6'), pg('40 37.6 38.4 32.6 42.6 32.6 44.4 35 44.4 37.6')) },
    { l: X, b: true, d: turnAt(all(box(-11, 11, 22, 5.6, 1), pg('-9 9.6 9 9.6 5.4 3 5 -4 -5 -4 -5.4 3'), box(-8.4, -8.4, 16.8, 3.2, 0.6), pg('-7 -9.8 7 -9.8 10.6 -18.6 5 -14.6 0 -20 -5 -14.6 -10.6 -18.6')), -32, 26, 19.4), t: 5, gap: 1.1 }, { l: o, d: all(ln(38, 8, 43.6, 14, 3, 0.7), ln(33.6, 5, 41, 5, 0.7, 2.6)), t: 5 }]),
  // (a ship, burning, and nobody at the oars)
  farewell: (X, o) => pic([
    { l: X, b: true, d: sm('12 26! 9 19 13 15 13 9! 18 12 20 3.4! 27 8 28 14 32 8! 37 16 35 26!'), in: [[sm('16 26! 15 20 19 17 21 11.6! 25 16 26 20 30 17! 32 22 30 26!'), 5]] },
    { l: o, b: true, t: 5, d: sm('3.6 13.6! 7 12 9.6 15! 8.6 20 11 26 24 27 36 26 40 20 37.6 14! 41 11 44.4 13.4! 45 24 38 33 30 34.6 17 34.6 9 33 4.6 25'), gap: 1.1 }, { l: IRON, d: wave(3.8, 44.2, 36, 1.2, 3, 3), t: 5, gap: 0.9 }], all(rope([[10, 29.6], [24, 31], [38, 29.6]], 1.5))),
  // (a spear, and the shield it did not stop at)
  followthrough: (X, o) => pic([
    { l: o, d: ln(43.6, 4, 30, 15, 4, 4), t: 5 }, { l: X, b: true, t: 4, d: 'M13 6 C19 8.4 27 8.4 33 6 C38 16 35 29 23 36 C11 29 8 16 13 6 Z', gap: 0 , cut: pg('31 9 27 10 30 14 24 14 25 19 19.6 20 20 25.6 15 25 16.6 29 24 27 27 22 32 20 31 16 36 13') },
    { l: o, b: true, t: 5, d: all(ln(30.6, 14.4, 19, 24, 4, 4), pg('22.4 25.4 18.6 20 4 36.6')), gap: 1.1 }], all(rope([[14, 11], [12.6, 16], [13, 20]], 1.5, 0.6))),
  // (one long cut)
  carving: (X, o) => pic([
    { l: BLOOD, b: true, t: 5, d: sm('3.6 9! 8 24 20 33 38 33.6! 22 37.6 9 31') }, { l: BLOOD, d: all(drop(13, 37.4, 0.1), drop(6, 33, 1.9), drop(27, 24, 0.1)), t: 5 },
    { l: BONE, b: true, t: 5, d: sm('14 14! 17 23 26 29 38.6 30.4! 42 24 38 16 30.6 11! 32 18 29 22 21 20'), gap: 1.2 }, { l: X, b: true, d: ln(33, 11.4, 40.6, 3.6, 6.4, 5.4), t: 5, gap: 1 }]),
  // (the doors, closing for good)
  curtaincall: (X, o) => pic([
    { l: BONE, b: true, t: 5, d: pg('21 12 24 8.4 27 12 27 30 34 37.6 14 37.6 21 30') },
    { l: X, b: true, t: 4, d: both(pg('9 15 14 9.4 20 13 20 31 9 35')), gap: 0.9 }, { l: o, b: true, t: 5, d: all('M3.6 37.6 L3.6 15 C6 8 15 4 24 2.8 C33 4 42 8 44.4 15 L44.4 37.6 L39.6 37.6 L39.6 16 C37 11 31 8.4 24 7 C17 8.4 11 11 8.4 16 L8.4 37.6 Z', both(tris([12, 15.6, 15.7, 0.1]))), gap: 0.4 }], both(all(pg('9 18 20.4 17 20.4 18.6 9 19.8'), pg('9 28.6 20.4 26.4 20.4 28 9 30.4')))),
  // (a war drum of hide, and the bone it is beaten with)
  thumping: (X) => { const H: Light = ['#140c08', '#36221a', '#6a4632', '#94684a', '#c49a74', '#ecd2b0']; return pic([
    { l: H, b: true, t: 4, d: pg('5.4 16 42.6 16 40 27 41.6 37.6 6.4 37.6 8 27') },
    { l: BONE, b: true, t: 5, d: tris([11.6, 21.6, 34, 5], [20, 23, 36, 5], [28.4, 23, 36, 5], [36.8, 21.6, 34, 5]), gap: 0.8 },
    { l: X, b: true, t: 4, d: disc(24, 15.6, 19.6, 5.4), gap: 0.9 },
    { l: BONE, b: true, t: 5, d: all(ln(17, 14.6, 37, 6.8, 4.6, 4), disc(14.4, 13.4, 3), disc(16, 16.8, 2.8), disc(37.4, 4.9, 2.6), disc(39.6, 8.3, 2.6)), gap: 1.2 }]); },
  // (a grey cowl, half of it smoke already)
  disappearing: (X, o) => pic([
    { l: o, d: all(rope([[26, 9], [34, 6], [39, 10], [44.4, 7]], 5.4, 0.8), rope([[29, 17], [36, 14], [40, 18], [44.4, 15.6]], 5.4, 0.8), rope([[31, 25.4], [37, 22.4], [40.6, 26.4], [44.4, 24]], 5.4, 0.8), rope([[31, 33.6], [36, 30.6], [40.6, 34.6], [44.4, 32]], 5.4, 0.8)), t: 5 },
    { l: IRON, b: true, t: 4, d: 'M21 3.6 C25 3.6 27.6 5 29 7.4 L26 10.4 L31.4 14.6 L28 18.4 L33.6 23 L29.6 26.6 L35 31 L31 33.8 L33 37.6 L3.6 37.6 C3.6 30 5.4 26 9.4 23 C8 19 7.6 15 9 11 C11 6 15.4 3.6 21 3.6 Z', gap: 1.1 },
    { l: NIGHT, b: true, d: sm('18.6 7.6 24 10.6 25 17 19.6 24.4 13.4 18.6 12.6 11.6'), gap: 0 }, { l: X, d: all(pg('13.6 13.4 18 15.4 17 17.6 14.2 16.4'), pg('24.4 13.4 20 15.4 21 17.6 23.8 16.4')), t: 5, gap: 0 }], all(rope([[10, 26], [14, 31], [13.6, 37.6]], 1.5, 1), rope([[27, 27], [24, 32], [24.6, 37.6]], 1.5, 1))),
  // (a blade for a sundial's hand)
  deliberate: (X, o) => pic([
    { l: o, b: true, t: 4, d: all(disc(24, 28.4, 20.4, 9), pg('3.8 29 44.2 29 41 34.6 33 37.8 15 37.8 7 34.6')), cut: arc(24, 28, 15, 1.5, 0, 360, 1.5, 5.8) },
    { l: NIGHT, b: true, d: pg('24 27 27 29.6 43 24.6 41 22.4'), gap: 0 }, { l: X, b: true, t: 5, d: pg('18.6 29.4 27.4 29.4 30 12 21 2.8 20.4 14'), gap: 1.2 }], all(ln(24.6, 11, 23.4, 27, 1.5, 1))),
  // (the arena)
  crowdpleasing: (X, o) => pic([
    { l: o, b: true, t: 4, d: sm('3.6 15! 9 10 15 8.6! 16 4.6! 24 3.6 36 6 44.4 13! 43.6 33! 34 37 24 37.8 14 37 4.4 33!') }, { l: BLOOD, b: true, t: 5, d: pg('20.6 37.8 20.6 30 24 26.6 27.4 30 27.4 37.8'), gap: 1 }, { l: X, d: all(ln(24, 3, 24, 3.1, 0.1), both(ln(7, 7, 7, 3, 0.1))), t: 5 }],
  all(...[[7.6, 17], [14, 15.4], [20.8, 14.6], [27.6, 14.6], [34.4, 15.4], [40.4, 17]].map(([x, y]) => `M${x - 1.9} ${y + 6} L${x - 1.9} ${y + 1.4} C${x - 1.9} ${y - 1} ${x + 1.9} ${y - 1} ${x + 1.9} ${y + 1.4} L${x + 1.9} ${y + 6} Z`), ...[[8.6, 27], [15, 28], [33, 28], [39.6, 27]].map(([x, y]) => `M${x - 1.9} ${y + 6} L${x - 1.9} ${y + 1.4} C${x - 1.9} ${y - 1} ${x + 1.9} ${y - 1} ${x + 1.9} ${y + 1.4} L${x + 1.9} ${y + 6} Z`), rope([[4, 24.4], [24, 24.4], [44.4, 24.4]], 1.4))),
  // (the stroke that settles it)
  deciding: (X, o) => pic([
    { l: o, b: true, t: 4, d: all('M13 13 C8 15.6 5 20.6 5.4 26.6 C6 33 11 37 18 37.8 L21 32.6 L17.4 29 L19 26 Z', 'M34.6 14 C40 16 43 20.6 42.6 26.6 C42 33 37 37 30 37.8 L26.4 33.6 L30 29 L29 25 Z') },
    { l: BONE, d: shaft(21, 12, 70, 25, 6, 4), gap: 1 }, { l: X, b: true, t: 5, d: axe(22, 11.6, 70, 1.14), gap: 1.1 }], both(all(disc(11, 23, 1.2), disc(12.4, 32, 1.2)))),
  // (one would have done)
  overkill: (X, o) => pic([
    { l: BONE, b: true, t: 4, d: skull(24, 25, 1.02)[0] }, { l: IRON, b: true, t: 5, d: all(ln(24, 3.6, 24, 18, 5.4, 1), ln(8, 7, 17, 19, 5.4, 1), ln(40, 7, 31, 19, 5.4, 1)), gap: 1 },
    { l: X, b: true, d: all(box(21.2, 2.8, 5.6, 5.4, 0.4), ln(5, 3.6, 9.6, 9.4, 5.6, 5.6), ln(43, 3.6, 38.4, 9.4, 5.6, 5.6)), t: 5, gap: 0.6 }, { l: BLOOD, d: all(rope([[17, 18], [15, 21]], 2.4, 1.4), rope([[31, 18], [33, 21]], 2.4, 1.4)), gap: 0.3 }, { l: o, d: both(all(ln(8, 20, 3.8, 18, 2.8, 0.7), ln(7.6, 28, 3.8, 29, 2.8, 0.7))), t: 5 }], skull(24, 25, 1.02)[1]),
  // (a spiked log, let go)
  comeuppance: (X, o) => pic([
    { l: o, d: all(chain(6, 3.6, 13, 17, 2.8, 2.1), chain(27, 3.6, 34, 15, 2.8, 2.1)), t: 5 },
    { l: IRON, b: true, t: 5, d: all(bl(38, 19, 46, 18, 8, 0.1), bl(13, 26, 12, 37.6, 6.4, 0.1), bl(23, 25, 23.4, 37, 6.4, 0.1), bl(33, 23, 35, 35.4, 6.4, 0.1)) },
    { l: X, b: true, t: 4, d: turnAt(box(-18, -6, 36, 12, 2.4), -6, 22.6, 21), gap: 1 }], all(turnAt(all(box(-10.4, -7, 1.6, 14, 0), box(9, -7, 1.6, 14, 0), ln(-6, -1, 5, -1, 1.4, 0.6)), -6, 22.6, 21))),
  // (a crypt, and its door open from within)
  unhallowed: (X, o) => pic([
    { l: IRON, b: true, t: 4, d: pg('3.6 37.6 5 16 3.6 15 3.6 11 24 2.8 44.4 11 44.4 15 43 16 44.4 37.6'), cut: 'M12 37.6 L12 21 C12 11.4 36 11.4 36 21 L36 37.6 Z' },
    { l: o, b: true, t: 5, d: 'M12 37.6 L12 21 C12 11.4 36 11.4 36 21 L36 37.6 Z', gap: 0 }, { l: NIGHT, b: true, d: pg('25 13.6 37 17 37 37.6 25 34.6'), gap: 1 }, { l: X, d: pg('25 13.6 27 14.2 27 35 25 34.6'), t: 5, gap: 0 }, { l: BONE, d: all(...[20, 24, 28].map((y) => rope([[22.6, y + 1.6], [26, y - 0.4], [31, y + 1]], 2.6, 1))), t: 5, gap: 0.5 }], all(ln(7.8, 20, 7.8, 30, 1.5, 0.6), ln(40.4, 20, 40.4, 30, 1.5, 0.6))),
};
