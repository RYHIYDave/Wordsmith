// WHAT THE DROWNED LEAVES, by the hand that painted him (drowned_picked.ts; behind MOUNTAIN_TWO_ANEW): the bog he retches, in the air and lying in its cone; the
// rime that races out from his grip; the ice about the feet of the one he holds. Their reach and their times are the game's (act1/drowned.gd, mountain_two.gd
// `mark`: the same lists, as long): here is only how they look. All of it lies on or stands on the floor: dots of the floor asked what lies there.
import { LIST, VIEWS, inkOf } from './drowned_picked';
import { Body, TILE } from './mountain2_solid';
import type { Clip, Entry } from './mountain2_solid';
import { fbm, h3, noise, step } from './picked_paint';
import { stage } from './skin';
import type { V3 } from './skeleton';

const W = 340, H = 250, AX = 170, AY = 130, FROM = 0.3 * TILE, LONG = 3.2 * TILE, ANG = (32 * Math.PI) / 180;
interface Page { d: Uint8Array; put: (p: V3, s: string, tone: number) => void; at: (p: V3) => readonly [number, number]; dot: (x: number, y: number, c: number) => void }
function page(side: number): Page {
  const st = stage(VIEWS[side], AX, AY, { w: W, h: H }), d = new Uint8Array(W * H), dot = (x: number, y: number, c: number): void => { const X = Math.floor(x), Y = Math.floor(y); if (X >= 0 && Y >= 0 && X < W && Y < H) d[Y * W + X] = c; }, at = (p: V3): readonly [number, number] => { const q = st.at(p); return [q[0], q[1]]; };
  return { d, at, dot, put: (p, s, tone) => { const q = at(p); dot(q[0], q[1], inkOf(s, tone)); } };
}
/** THE SLICK: bog water spread over its cone, `k` of it: a torn edge, a dark lip, the evening on the lip that faces it; slow swirls, floating weed, a bubble. */
function slick(f: number, side: number): Page {
  const g = page(side), k = f < 3 ? [0.5, 0.85, 1][f] : f < 5 ? 1 : [0.84, 0.62, 0.4, 0.22][f - 5], L = FROM + (LONG - FROM) * k, turn = f === 4 ? 0.5 : 0, dry = f < 5 ? 0 : (f - 4) / 4;
  const deep = (x: number, y: number): number => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), ragged = 9 * noise(x * 0.07 + 3, y * 0.07, 1) + 4 * noise(x * 0.2, y * 0.2 + 5, 2);
    return Math.min((ANG - Math.abs(a)) * r + 3, L - r, (r - FROM) * 0.8) + ragged - 1 - 5 * dry * (0.5 + noise(x * 0.09, y * 0.09, 7));
  };
  for (let x = 0; x < LONG + 12; x += 0.45) for (let y = -LONG * 0.7; y < LONG * 0.7; y += 0.45) {
    const m = deep(x, y);
    if (m < 0) continue;
    // (the way the edge falls: where it faces the upper left of the picture its lip is lit)
    if (m < 2.6) { const p0 = g.at([x, y, 0]), gx = deep(x + 1.5, y) - deep(x - 1.5, y), gy = deep(x, y + 1.5) - deep(x, y - 1.5), p1 = g.at([x + gx, y + gy, 0]), lit = (p1[0] - p0[0]) * 0.75 + (p1[1] - p0[1]) * 1.2; g.put([x, y, 0], 'bog', m < 1.1 ? 0 : lit > 1.2 ? 4.4 : lit > 0.2 ? 3 : 1); continue; }
    const n = fbm(x * 0.05, y * 0.05, 8), q = g.at([x, y, 0]), X = Math.floor(q[0]), Y = Math.floor(q[1]), scum = fbm(x * 0.045 + 7 + turn * 0.3, y * 0.045, 4) + 0.25 * noise(x * 0.3, y * 0.3, 9);
    if (n > 0.36) { g.put([x, y, 0], 'weed', 1.4 + 2.6 * noise(x * 0.5, y * 0.5, 2) + 0.7); continue; }
    // (the sky in it: short level glints, in flocks; mud stirred up in patches with torn edges)
    const flock = noise(X * 0.035 + 2, Y * 0.06, 21), glint = noise(X * 0.13 + turn, Y * 0.95, 22);
    g.put([x, y, 0], scum > 0.24 ? 'mud' : 'bog', glint > 0.3 && flock > 0 ? (glint > 0.5 && flock > 0.2 ? 6 : 4.8) : scum > 0.24 ? (scum > 0.4 ? 3.2 : 2.4) : scum < -0.22 ? 1.9 : 2.9);
  }
  // (gouts of it that fell wide; bubbles)
  for (let i = 0; i < 11; i++) { const a = (h3(i, 41, 1) - 0.5) * 2.5 * ANG, r = L * (0.5 + 0.55 * h3(i, 42, 1)), s = (1.2 + 3 * h3(i, 43, 1)) * k, c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0]; if (deep(c[0], c[1]) > -s) continue; for (let u = -s; u <= s; u += 0.4) for (let v = -s; v <= s; v += 0.4) { const q = (u * u + v * v * 1.6) / (s * s); if (q < 1) g.put([c[0] + u, c[1] + v, 0], 'bog', q > 0.62 ? (u + v < 0 ? 3.6 : 0) : 1.8); } }
  if (f > 0 && f < 6) for (let i = 0; i < 7; i++) { const a = (h3(i, f, 5) - 0.5) * 1.5 * ANG, r = FROM + (L - FROM) * (0.25 + 0.6 * h3(i, f, 6)), q = g.at([Math.cos(a) * r, Math.sin(a) * r, 0]); for (const [x, y, t] of [[0, 0, 1], [-1, 0, 4.5], [1, 0, 2], [0, -1, 5.4], [0, 1, 0]] as const) g.dot(q[0] + x, q[1] + y, inkOf('bog', t)); }
  return g;
}
/** THE GUSH: gouts of it on the wing over the cone, each drawn out along its way, its upper side lit, drops torn off behind it; where it strikes it breaks. */
function gush(f: number, side: number): Page {
  const g = page(side), t = (f + 0.5) / 20;
  for (let i = 0; i < 30; i++) {
    const a = (h3(i, 2, 1) - 0.5) * 1.9 * ANG, reach = LONG * (0.22 + 0.74 * h3(i, 3, 1)), T = 0.12 + 0.16 * h3(i, 4, 1) + 0.1 * (reach / LONG), u = t / T, s = 1.5 + 2.6 * h3(i, 5, 1), stuff = i % 6 ? 'bog' : 'weed';
    if (u > 1.5) continue;
    const way = (q: number): V3 => { const r = 14 + (reach - 14) * Math.min(1, q); return [Math.cos(a) * r, Math.sin(a) * r, q < 1 ? 38 * (1 - q) + 62 * q * (1 - q) : 0]; };
    if (u < 1) {
      for (let q = 0; q < 1; q += 0.05) { const c = g.at(way(Math.max(0, u - 0.17 * q))), w = s * (1 - q * 0.85) * (0.8 + 0.45 * noise(q * 5 + i, f * 0.7, 6)) * (q < 0.2 ? 1.15 : 1); if (q > 0.6 && h3(i, Math.floor(q * 20), f) < 0.45) continue; for (let x = -w; x <= w; x += 0.7) for (let y = -w; y <= w; y += 0.7) if (x * x + y * y <= w * w) g.dot(c[0] + x, c[1] + y, inkOf(stuff, 2.2 - (x + 1.4 * y) / w * 1.5)); }
    } else for (let n = 0; n < 7; n++) { const b = h3(i, n, 3) * 6.28, v = (u - 1) * T, p = way(1); g.put([p[0] + Math.cos(b) * 60 * v, p[1] + Math.sin(b) * 60 * v, Math.max(0, 70 * v - 420 * v * v)], stuff, 3 + 2 * h3(i, n, 9)); }
  }
  return g;
}
/** THE RIME: frost that races out over the ground in feathers, each arm with its barbs, and breaks up from its points inward. */
function rime(f: number): Page {
  const g = page(0), t = f / 7, r = TILE * (f === 0 ? 0.55 : 1), gone = step(0.55, 1.05, t);
  for (let x = -r; x <= r; x += 0.5) for (let y = -r; y <= r; y += 0.5) { const q = Math.hypot(x, y) / r + 0.35 * noise(x * 0.16, y * 0.16, 3); if (q < 0.92 - gone && noise(x * 0.75, y * 0.75, 5) > 0.02 + 0.32 * q) g.put([x, y, 0], 'rime', 1.2 + 2 * (1 - q)); }
  const line = (a: V3, b: V3, t0: number, t1: number): void => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.6); for (let i = 0; i <= n; i++) { const k = i / n; g.put([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 0], 'rime', t0 + (t1 - t0) * k); } };
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + 0.3 * h3(i, 1, 1), l = r * (0.62 + 0.42 * h3(i, 2, 1)) * (1 - gone * 0.95), bend = (h3(i, 3, 1) - 0.5) * 0.35, on = (k: number): V3 => [Math.cos(a + bend * k) * l * k, Math.sin(a + bend * k) * l * k, 0];
    if (l < 4) continue;
    line(on(0.12), on(0.6), 5.8, 5); line(on(0.6), on(1), 5, 3.4);
    for (let j = 1; j < 7; j++) for (const sd of [-1, 1]) { const k = 0.2 + j * 0.115, p = on(k), m = l * 0.27 * (1.1 - k) + 1.2, b = a + bend * k + sd * 0.85; if (h3(i * 7 + j, sd, 4) < gone) continue; line(p, [p[0] + Math.cos(b) * m, p[1] + Math.sin(b) * m, 0], 4.6, 2.6); }
  }
  return g;
}
/** THE ICE about his feet: splinters that lean outward, each with a lit side and a dark one; whole, then split, then in pieces. */
function ice(front: boolean, f: number): Page {
  const g = page(0), k = [0.7, 1, 0.92, 0.5][f];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + 0.25 * h3(i, 9, 1), x = Math.cos(a), y = Math.sin(a);
    if (g.at([x * 9, y * 9, 0])[1] - AY > 0.4 !== front) continue;
    const h = (8 + 13 * h3(i, 2, 1)) * k, r = 8.5 + 2.5 * h3(i, 3, 1) + (f === 3 ? 6 : 0), b = g.at([x * r, y * r, 0]), t = g.at([x * (r + 4 + 3 * h3(i, 5, 1)), y * (r + 4), h]), w = 1.7 + 1.5 * h3(i, 4, 1);
    const n = Math.ceil(Math.hypot(t[0] - b[0], t[1] - b[1]) * 1.5);
    for (let j = 0; j <= n; j++) { const q = j / n, wide = w * (q < 0.3 ? 0.75 + q : 1.05 * (1 - (q - 0.3) / 0.7) + 0.12), X = b[0] + (t[0] - b[0]) * q, Y = b[1] + (t[1] - b[1]) * q; if (f >= 2 && Math.abs(q - 0.45 - 0.2 * h3(i, 6, 1)) < 0.06) continue; for (let e = -wide - 1; e <= wide + 1; e += 0.5) g.dot(X + e, Y, Math.abs(e) > wide ? inkOf('ink', 0) : inkOf('rime', e < -wide * 0.15 ? 5.4 - 1.2 * (1 - q) : e < wide * 0.3 ? 3.4 : 1.6)); }
  }
  return g;
}
const clip = (frames: number, fps: number, draw: (f: number, s: number) => Page, one = false): Clip => ({ frames, fps, one, draw: () => new Body(), pic: (f, s) => ({ w: W, h: H, x: -AX, y: -AY, d: draw(f, s).d, shines: [] }) });
export const DROWNED_MARKS: Record<string, Clip> = { slick: clip(9, 10, slick), gush: clip(9, 20, gush), rime: clip(8, 30, (f) => rime(f), true), iceB: clip(4, 30, (f) => ice(false, f), true), iceF: clip(4, 30, (f) => ice(true, f), true) };
export const DROWNED_MARK_LOOKS: Entry[][] = [LIST.pal.map((c) => [...c] as unknown as Entry)];
