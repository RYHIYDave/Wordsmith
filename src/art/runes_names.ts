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

/** Turned `deg` round its middle and set down. */
const turnAt = (d: string, deg: number, x: number, y: number, s = 1): string => at(turn(d, deg), x, y, s);

export const NAMED: Record<string, Both> = {
  // --- THE TWELVE
  // (a bird on its nest, hunched over its eggs)
  brooding: (X, o) => pic([
    { l: X, b: true, d: 'M5.4 16 L12 11.4 C12.6 7.4 16.4 4.6 20.6 5.2 C25 6 26.8 9 28 12 C32 13.4 37 11.4 42.4 6.4 C43.4 16 39.4 23 33 25.6 L14.6 25.6 C11.4 23 10.6 19.6 11.8 17 Z' },
    { l: BONE, d: all(disc(13.4, 28, 4.9, 5.6), disc(24, 28.4, 4.9, 5.6), disc(34.6, 28, 4.9, 5.6)), b: true, t: 5, gap: 0.9 },
    { l: o, b: true, d: 'M4 27.6 L9 31.4 L13 30.6 L18 32.2 L24 31.2 L30 32.2 L35 30.6 L39 31.4 L44 27.6 C43 34.8 35.4 38 24 38 C12.6 38 5 34.8 4 27.6 Z', gap: 0.9 }],
  disc(18, 10.4, 1.6)),
  // (a boulder on the edge, a small house under it)
  looming: (X, o) => pic([
    { l: o, b: true, d: 'M43 37.8 L43 17 L38 21.4 L31.6 24.4 L30 29 L32.4 32 L29.6 37.8 Z', t: 3 },
    { l: o, b: true, d: 'M12 12.4 L18 5.8 L28.6 4.6 L37.6 8.4 L39.4 16 L33 21.6 L22.4 24 L13.6 20.4 Z', in: [['M12 12.4 L18 5.8 L28.6 4.6 L37.6 8.4 L30 11 L19 11.8 Z', 5]], gap: 1.2 },
    { l: X, d: 'M5 32 L14.6 25.4 L24.2 32 L21.4 33 L21.4 37.8 L7.8 37.8 L7.8 33 Z' }],
  all(box(12.6, 33, 4, 5, 0.2), ln(26, 12, 22.6, 17.6, 1.5, 0.6), ln(22.8, 17, 25, 21, 1.5, 0.4))),
  // (a torch held up, its fire streaming; its head a cup, no bar: with one it was a cross lying down)
  torchlit: (X, o) => pic([
    { l: o, b: true, d: 'M21 21.4 C15 16 16.6 9 21.4 4.4 C21.4 7.2 22.4 8.8 24 9.8 C25.6 6.8 29.6 5.2 34 4.8 C32.4 7.4 33.4 9.2 36 10.2 C38.4 11.2 40.4 10.2 41.8 8.8 C42 17.4 37.4 26 29 27.4 Z', in: [['M23.6 22 C20 17 21.4 13.4 23 11.2 C24 13.4 25.4 13.8 27 12.8 C28 10.8 29.6 9.8 31.4 9.2 C31.4 12.2 33.4 13.8 36 13.8 C35 19.4 32.6 24 28.6 25.6 Z', 4], ['M25 21.4 C23.4 18.4 24.4 16.4 25.4 15.4 C27 16.8 28.8 15.6 30 14.2 C31 16.2 32 16.8 33 16.8 C32 20.6 30.4 23 28 24 Z', 5]] },
    { l: X, b: true, t: 5, d: 'M16.4 18.6 C20 23.6 24.4 27 30.6 29.4 C26.6 30.6 23.4 30.8 20.6 30.2 L12 37.4 L9 34.6 L15.8 25.8 C15.2 23.4 15.4 21 16.4 18.6 Z' }],
  'M14.6 26.2 L20.4 31.4 L19.2 32.6 L13.4 27.6 Z'),
  // (a letter torn in two through its seal)
  scornful: (X, o) => pic([
    { l: X, b: true, d: 'M4.6 10 L24 5 L21 10 L24.6 14.4 L20.4 19 L23.6 24.4 L18.6 28.6 L21 33 L10.6 36 Z' },
    { l: X, b: true, d: 'M29 7.6 L44 13 L35.6 37.8 L24 33.6 L27.6 29.6 L26.4 25 L30.4 20.4 L28 16 L31.6 12 Z' },
    { l: o, d: 'M21 15.2 C16.6 14.8 13.8 18 14.2 21.4 C14.6 24.8 17.8 26.6 21.2 25.6 L22.6 24.4 L19.8 19 Z', b: true, gap: 1 },
    { l: o, d: 'M30.8 19 C35 20 36.8 23.4 35.6 26.6 C34.4 29.8 31.2 30.8 28.2 29 L27.2 25 Z', b: true, gap: 1 }]),
  // (a cavalier's hat, its great plume)
  gallant: (X, o) => pic([
    { l: o, b: true, d: 'M23.4 25 C23 13 29 4.8 42.4 5 C40.4 7 41 8.6 43.6 9.4 C41 11 41.4 13 43.4 14.8 C40 15.4 39.6 17.4 41 19.8 C37 19.8 35.4 21.4 35.4 24.4 C31.6 23.6 29 25 28 28 Z', in: [['M27 23 C28 15 32 10 38.6 8 C34 12 31 17 29.6 23 Z', 5]] },
    { l: X, b: true, d: 'M8.6 27 C8 19 9.4 11.4 12.4 10 C15 9 17 11.4 20 10.4 C23 9.6 25 10 25.8 13 C27 17.6 27.4 22 27 27 Z' },
    { l: o, d: 'M8 21.4 C14 24 22 23.6 27.6 21 L27.8 25.6 C22 28 14 28.6 7.8 26.4 Z', gap: 0.8 },
    { l: X, b: true, d: 'M4.6 23.4 C8 28 15 29.4 24 28.6 C32 27.8 39 26 43.4 21 C43.6 30.4 35 37.6 22.6 37.4 C11.6 37 4.4 31.8 4.6 23.4 Z', gap: 1.1 }]),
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
  // (a boot, a flower under it)
  callous: (X, o) => pic([
    { l: o, d: all(rope([[13, 31], [18, 35.4], [30, 36.6], [43, 35]], 2.6), 'M27 35.6 C29 32.6 33 31.8 36 32.6 C34.6 35 31 36.4 27 35.6 Z') },
    { l: BONE, d: all(...[-90, -18, 54, 126, 198].map((a) => disc(9.6 + Math.cos((a * Math.PI) / 180) * 3.8, 30 + Math.sin((a * Math.PI) / 180) * 3.8, 2.7))), t: 4 },
    { l: X, b: true, d: 'M17 5.4 L31 5.4 L30.4 17.6 C35 19.4 42.4 20.6 42.4 27 L42.4 31 L29 31 L27.4 29 L24 31 L15.8 31 L17.6 20 Z' }],
  all(disc(9.6, 30, 1.5), box(16, 9.6, 16, 1.9, 0.1), 'M15 26.2 L43 26.2 L43 27.9 L15 27.9 Z')),
  // (a cat with its back up, spitting fire)
  spiteful: (X, o) => pic([
    { l: X, b: true, d: 'M6.4 20.4 L8.2 16 L7 8.4 L12 11.6 L15.4 11.4 L20 7.4 L20 14 C22.6 8.6 28 7.6 31.6 11 C34.4 13.6 35 16.4 35.4 18.4 C36.6 14 34 9.6 36.4 5.6 C38 3.8 41.8 4.6 42 7.4 C39.8 11 42 18 39.4 25 C38.4 28.4 37.8 31 38.4 37.4 L32.8 37.4 C32.6 32 31.4 28.4 28.6 25.8 C26 24.6 24 25 22.6 26.4 L21.8 37.4 L16.4 37.4 L16 26 C12 26.6 8.4 24.4 6.4 20.4 Z' },
    { l: o, d: flame(8.8, 31.4, 0.66), gap: 1 }], all('M9 15.4 L13 17.4 L10 18.8 Z', 'M15 17.4 L18.6 15.4 L17.8 18.6 Z')),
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
  // (a witch's hat)
  wicked: (X, o) => pic([
    { l: X, b: true, d: 'M12.6 29.6 C16 22 16.6 14 20.4 8.4 C24 4 31 4.4 36.6 10.4 C32.6 9.6 30.4 10.6 30 13 C30.4 19 33 24.6 35.4 29.6 Z' },
    { l: X, b: true, d: 'M5 30.6 C12 27.6 36 27.6 43 30.6 C39 35.4 32 37.6 24 37.6 C16 37.6 9 35.4 5 30.6 Z', gap: 0.7 },
    { l: o, d: 'M14.4 22.6 C20 25 28 25 32.6 22.6 L35 28.4 C29 31 19 31 12.6 28.4 Z', gap: 1 }], box(21.6, 25.6, 4.8, 2.6, 0.1)),
  // (a top that never falls)
  nonstop: (X, o) => pic([
    { l: o, d: all(arc(22, 32.6, 17, 1, 196, 104, 3, 5), arc(22, 32.6, 17, 1, -16, 72, 3, 5)) },
    { l: X, b: true, d: turnAt('M-2 -11 L-2 -14 C-4.4 -16 -3 -18.6 0 -18.6 C3 -18.6 4.4 -16 2 -14 L2 -11 C10 -10.4 18.4 -7 18.6 -2.6 C18.4 0 15 1 12 2 C6 4.6 2.4 9 0 17.6 C-2.4 9 -6 4.6 -12 2 C-15 1 -18.4 0 -18.6 -2.6 C-18.4 -7 -10 -10.4 -2 -11 Z', 13, 23.6, 22), z: [[turnAt('M-20 -4.6 C-10 -2 10 -2 20 -4.6 L20 0.6 C10 3 -10 3 -20 0.6 Z', 13, 23.6, 22), o]] }]),
  // (a stair that ends in the air)
  abrupt: (X, o) => pic([
    { l: X, b: true, d: 'M4 37.8 L4 33 L12 33 L12 26 L19.4 26 L19.4 19 L26.8 19 L26.8 12 L36 12 L33 16.4 L36.4 20 L32 25 L34 29.6 L29.4 33.4 L30.4 37.8 Z' },
    { l: o, d: 'M4 30 L9.6 30 L9.6 23 L17 23 L17 16 L24.4 16 L24.4 9 L38 9 L36.4 11.6 L27.2 11.6 L27.2 18.6 L19.8 18.6 L19.8 25.6 L12.4 25.6 L12.4 32.6 L4 32.6 Z', gap: 0.5 },
    { l: X, d: all('M38.6 16.6 L43 18.6 L41 23 L37.4 21 Z', 'M36.6 28 L41.6 30 L40.6 35.4 L35 33.8 Z'), gap: 0.6 }]),
};
