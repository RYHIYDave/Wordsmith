// THE OASIS TOWN, OVERRUN, the third floor of the desert: its places, laid out of its pieces (art/oasis_pieces.ts) for its painter
// (art/oasis_trace.ts). Each is laid round (0, 0), where the hero stands in its picture; tools/godot_oasis.ts bakes them.

import { World, box, clamp, hex, rnd, step, vn } from './oasis_trace';
import type { RGB } from './oasis_trace';
import { SANDY, SPICE, blaze, blend, brass, balcony, cage, cloth, goods, heap, house, hungCarpet, jar, lantern, lived, melon, onCarpet, palm, planks, pole, puff, rolled, set, spice, stall, string, ware, well } from './oasis_pieces';
import type { Hole, House, Laid } from './oasis_pieces';
import { djinn } from './djinn';

const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const FLAG = ['#c8ac94', '#b89a88', '#d4bca0', '#a88c84'].map(hex);

export interface Ground {
  laid?: Laid[];
  /** spice spilt: x, y, how far, its colour, the way it was flung */
  spilt?: number[][];
  /** burnt ground: x, y, how far */
  burnt?: number[][];
  pool?: { x: number; y: number; a: number; b: number };
  rose?: { x: number; y: number; r: number };
  sand?: number;
}
export function groundOf(G: Ground): World['ground'] {
  return (o, x, y) => {
    if (G.pool) {
      const p = G.pool, k = Math.pow(Math.pow(Math.abs((x - p.x) / p.a), 3.2) + Math.pow(Math.abs((y - p.y) / p.b), 3.2), 1 / 3.2) + 0.05 * (vn(x * 0.7, y * 0.7, 21) - 0.5);
      const m = (k - 1) * Math.min(p.a, p.b);
      if (m < -0.42) { o.water = true; o.c = m < -1.3 ? hex('#1c3c78') : hex('#2c5c8c'); return; }
      if (m < -0.08) { o.c = m > -0.16 ? hex('#5a4c5c') : Math.floor((Math.atan2(y - p.y, x - p.x) * 14)) % 2 ? hex('#3a70a0') : hex('#e0cca8'); return; }
      if (m < 0.62) { const a = Math.atan2((y - p.y) / p.b, (x - p.x) / p.a) * 9; o.c = m > 0.55 || (a + 40) % 1 < 0.05 ? hex('#6c5c64') : mul(hex('#e4d4bc'), 0.88 + 0.14 * rnd(Math.floor(a + 40), 4)); return; }
    }
    if (G.laid) { const c = onCarpet(G.laid, x, y); if (c) { o.c = c; o.lift = 0.05; return; } }
    let sand = vn(x * 0.42, y * 0.42, 31) * 0.7 + vn(x * 1.9, y * 1.9, 32) * 0.3 + (G.sand ?? 0);
    let c: RGB;
    if (G.rose) {
      const r = Math.hypot(x - G.rose.x, y - G.rose.y), R = G.rose.r, a = Math.atan2(y - G.rose.y, x - G.rose.x);
      if (r < R) {
        const w = Math.abs(((a / Math.PI) * 6 + 24) % 1 - 0.5) * 2, q = r / R;
        const star = q * (0.8 + 0.5 * w), star2 = q * (1.3 - 0.5 * w);
        const ring = q > 0.94 || Math.abs(star - 0.5) < 0.014 || Math.abs(star2 - 0.62) < 0.013 || Math.abs(star - 0.82) < 0.013 || Math.abs(q - 0.24) < 0.014;
        const tr = Math.floor(r * 2.6), ta = ((a + 7) * (tr + 0.5)) / 2.6 * 2.6, tile = tr * 97 + Math.floor(ta), gap = (r * 2.6) % 1 < 0.08 || ta % 1 < 0.08;
        c = ring ? hex('#8c7474') : star < 0.5 ? (star2 < 0.42 ? hex('#b06a5c') : hex('#6c7c9c')) : star2 < 0.62 ? hex('#c8b498') : star < 0.82 ? hex('#7c9094') : hex('#b8a08c');
        c = mul(c, gap ? 0.62 : 0.82 + 0.22 * rnd(tile, 3)); sand -= 0.06;
        if (vn(x * 2.6, y * 2.6, 36) < 0.17) c = mul(c, 0.6);
        if (sand > 0.6) c = vn(x * 7, y * 7, 33) < 0.35 ? mul(SANDY, 0.86) : SANDY;
        o.c = c; return burnt(G, o, x, y);
      }
    }
    if (sand > 0.6) c = Math.abs((x * 1.5 + y * 4.2 + 2.2 * vn(x * 0.9, y * 0.9, 34)) % 1) < 0.2 ? mul(SANDY, 0.86) : SANDY;
    else {
      const row = Math.floor(y * 1.25 + 0.12 * Math.sin(x * 1.3)), fy = y * 1.25 + 0.12 * Math.sin(x * 1.3) - row, l = x * 0.86 + rnd(row, 5) + 0.05 * Math.sin(y * 7), i = Math.floor(l), fx = l - i;
      const k = rnd(i, row, 6), e = Math.min(fx, 1 - fx, fy, 1 - fy);
      c = e < 0.045 + 0.02 * vn(x * 5, y * 5, 7) || sand > 0.585 ? hex('#7c6068') : FLAG[Math.floor(k * 4)];
      if (e > 0.05 && Math.min(fx, fy) < 0.1) c = mul(c, 1.1);
      if (k > 0.86 && Math.abs(fx - 0.3 - fy * 0.5 + 0.2 * (vn(x * 6, y * 6, 8) - 0.5)) < 0.03) c = mul(c, 0.6);
      if (vn(x * 6, y * 6, 9) < 0.26) c = mul(c, 0.9);
    }
    if (G.spilt) for (const s of G.spilt) {
      const dx = x - s[0], dy = y - s[1], along = dx * s[4] + dy * s[5], across = -dx * s[5] + dy * s[4];
      const q = Math.hypot(along > 0 ? along * 0.55 : along * 1.5, across * (1 + 0.25 * Math.max(0, along))) / s[2] + 0.75 * (vn(x * 3.2, y * 3.2, 50 + s[3]) - 0.5);
      if (q < 0.62 || (q < 1 && rnd(Math.floor(x * 11), Math.floor(y * 11), 51) > q)) { c = vn(x * 9, y * 9, 52) < 0.4 ? mul(SPICE[s[3]], 0.78) : SPICE[s[3]]; o.lift = 0.04; }
    }
    o.c = c;
    burnt(G, o, x, y);
  };
}
function burnt(G: Ground, o: { c: RGB }, x: number, y: number): void {
  if (G.burnt) for (const s of G.burnt) {
    const q = Math.hypot(x - s[0], y - s[1]) / s[2] + 0.5 * (vn(x * 2.2, y * 2.2, 60) - 0.5);
    if (q < 0.7) o.c = mul(o.c, 0.3); else if (q < 1) o.c = mul(o.c, 0.55);
  }
}

/** A front's doors and windows, by hand from a few letters: a word for each floor of it, lowest first (d door, w lit window, o dark one, . nothing). */
function front(f: 'x' | 'y', from: number, to: number, floors: string[]): Hole[] {
  const out: Hole[] = [];
  floors.forEach((s, n) => [...s].forEach((c, i) => {
    if (c === '.') return;
    const at = from + ((to - from) * (i + 0.5)) / s.length;
    out.push(c === 'd' ? { f, at, z: 0, w: 1.15, h: 2.05, k: 'door' } : { f, at, z: n * 2.05 + (n ? 0.5 : 1.0), w: 0.72, h: 1.15, k: c === 'w' ? 'win' : 'dark' });
  }));
  return out;
}
const lampBy = (W: World, x: number, y: number, z: number, s: number): void => { W.next().add([x - 0.05, y - 0.45, z + 0.2, x + 0.05, y + 0.1, z + 0.5], (X, Y, Z) => Math.hypot(X - x, Z - z - 0.38 - 0.1 * Math.sin((Y - y) * 3)) - 0.03 + (Y > y + 0.05 || Y < y - 0.42 ? 0.1 : 0), brass); lantern(W, x, y, z, 1.15, 1.05, s); };

export interface Place { W: World; name: string; /** where the horde stands, and what it is */ foes: [string, number, number][]; walls: [number, number, number, number][] }
const FOES = (at: [string, number, number][]): [string, number, number][] => at;
const houses = (W: World, list: House[], walls: Place['walls']): void => { for (const h of list) { house(W, h); if (!h.dome) lived(W, h.x0 + 0.3, h.y0 + 0.3, h.x1 - 0.3, Math.min(h.y1 - 0.3, h.y0 + 7), h.h, h.seed, h.h < 1); walls.push([h.x0, h.y0, h.x1, h.y1]); } };

// ---------------------------------------------------------------------------------------------------------------------------

/** THE FIRST STREET: it runs from the upper left to the lower right; tall fronts on its far side, the next terrace's roofs on its near one. */
function street(): Place {
  const W = new World(), walls: Place['walls'] = [];
  const Y = -4.6;
  houses(W, [
    { x0: -20, y0: Y - 6, x1: -13.4, y1: Y + 0.2, h: 5.2, tint: 1, seed: 11, holes: front('y', -20, -13.4, ['wdw', 'www']) },
    { x0: -13.4, y0: Y - 6, x1: -7.6, y1: Y - 0.3, h: 4.3, tint: 0, seed: 12, holes: front('y', -13.4, -7.6, ['dw', 'ow']) },
    { x0: -7.6, y0: Y - 6, x1: -1.6, y1: Y + 0.1, h: 5.4, tint: 4, seed: 13, band: '#8c3c44', holes: front('y', -7.6, -1.6, ['w.d', '..w']) },
    { x0: 0.6, y0: Y - 6, x1: 5.6, y1: Y - 0.2, h: 3.7, tint: 2, seed: 14, holes: [...front('y', 0.6, 5.6, ['dw']), ...front('x', Y - 6, Y - 0.2, ['w.'])], dome: [3.1, Y - 3.2, 1.7, '#3a6c94'] },
    { x0: 5.6, y0: Y - 7, x1: 12, y1: Y + 0.3, h: 4.9, tint: 0, seed: 15, band: '#3c6c64', holes: [...front('y', 5.6, 12, ['wd.', 'w.w']), ...front('x', Y - 7, Y + 0.3, ['w.', 'ww'])] },
    { x0: 12, y0: Y - 6, x1: 19, y1: Y - 0.4, h: 3.6, tint: 1, seed: 16, holes: front('y', 12, 19, ['wdw']) },
    { x0: 19, y0: Y - 6, x1: 25, y1: Y + 0.2, h: 5, tint: 4, seed: 17, holes: front('y', 19, 25, ['dw', 'ww']) },
    // the terrace below: roofs a knee high from the street
    { x0: -22, y0: 6.2, x1: -11.2, y1: 14, h: 0.75, tint: 0, seed: 21 },
    { x0: -10.4, y0: 5.8, x1: -3.6, y1: 13, h: 0.55, tint: 2, seed: 22, dome: [-6.9, 9.3, 1.9, '#a8483c'] },
    { x0: -2.8, y0: 6.3, x1: 4.6, y1: 14, h: 0.8, tint: 4, seed: 23 },
    { x0: 5.4, y0: 5.9, x1: 13, y1: 14, h: 0.6, tint: 1, seed: 24 },
    { x0: 13.8, y0: 6.2, x1: 24, y1: 14, h: 0.8, tint: 0, seed: 25 },
  ], walls);
  balcony(W, -9.0, Y - 0.3, 2.35, 1.9, 1.35);
  balcony(W, -4.9, Y + 0.1, 2.7, 2.2, 1.5);
  balcony(W, 9.0, Y + 0.3, 2.5, 1.7, 1.35);
  hungCarpet(W, 'y', -2.6, Y + 0.12, 0.7, 2.6, 1.15, 3);
  hungCarpet(W, 'y', 17.8, Y - 0.4, 0.5, 2.9, 1.3, 7);
  // the long cloths, from house to house
  cloth(W, { a: [-13.0, Y, 3.9], b: [-13.6, 6.4, 2.7], w: 2.9, sag: 0.55, seed: 1, dye: 0, to: 6 });
  cloth(W, { a: [-8.6, Y, 3.7], b: [-8.0, 6.0, 2.5], w: 2.5, sag: 0.6, seed: 2, dye: 1, to: 3 });
  cloth(W, { a: [-1.0, Y - 0.2, 3.55], b: [-1.9, 6.4, 2.6], w: 2.7, sag: 0.62, seed: 6, dye: 2, to: 4 });
  cloth(W, { a: [8.6, Y, 3.8], b: [9.4, 6.0, 2.5], w: 2.9, sag: 0.6, seed: 4, dye: 0, to: 3 });
  cloth(W, { a: [14.6, Y, 3.3], b: [14.0, 6.3, 2.5], w: 2.4, sag: 0.5, seed: 5, dye: 1, to: 6 });
  W.next();
  for (const [x, y, h] of [[-14.9, 6.0, 2.9], [-12.3, 6.0, 2.7], [-9.2, 5.6, 2.6], [-6.8, 5.6, 2.5], [-3.2, 6.1, 2.7], [-0.7, 6.1, 2.6], [8.0, 5.7, 2.6], [10.8, 5.7, 2.5], [12.9, 6.0, 2.6], [15.2, 6.0, 2.5]]) pole(W, x, y, h);
  string(W, [-6.4, Y + 0.1, 3.6], [2.6, 6.2, 2.7], 0.5, 6, 41);
  string(W, [5.7, Y + 0.3, 3.7], [4.8, 6.2, 2.7], 0.5, 5, 42);
  string(W, [3.0, Y, 3.1], [12.6, 5.9, 2.7], 0.5, 6, 44);
  string(W, [-11, Y, 3.4], [-10.6, 6, 2.6], 0.4, 5, 45);
  lampBy(W, -5.4, Y + 0.55, 2.0, 1); lampBy(W, 1.0, Y + 0.25, 2.0, 2); lampBy(W, 11.4, Y + 0.75, 2.0, 3); lampBy(W, -11.0, Y + 0.15, 1.9, 4); lampBy(W, 16.6, Y + 0.05, 2.0, 5);
  // what is sold
  stall(W, 3.6, Y + 0.85, 'x', 2.7, 0, 31, 0);
  stall(W, -10.6, Y + 0.7, 'x', 2.4, 2, 32, 5);
  stall(W, 13.6, Y + 0.6, 'x', 2.6, 1, 33, 1);
  for (let i = 0; i < 5; i++) spice(W, -6.9 + i * 0.86, 5.0 + 0.15 * (i % 2), 0, 0.42, i);
  for (const [x, y, s] of [[1.0, 5.2, 1], [1.7, 5.5, 2], [1.3, 5.75, 3], [2.1, 5.05, 4]]) melon(W, x, y, 0, 0.27, s);
  melon(W, 1.5, 5.45, 0.42, 0.26, 9);
  rolled(W, 6.5, 5.1, 0, 0.1, 1.9, 0.22, 3); rolled(W, 6.6, 5.5, 0, 0.05, 1.8, 0.21, 5); rolled(W, 6.55, 5.3, 0.38, 0.08, 1.8, 0.2, 8);
  cage(W, 6.6, Y + 0.95, 0, 0.42); cage(W, 7.4, Y + 1.0, 0, 0.34); cage(W, 7.0, Y + 0.7, 0.75, 0.3);
  jar(W, -0.6, Y + 0.7, 0.55, 0); jar(W, 0.1, Y + 0.55, 0.42, 1); jar(W, -7.2, Y + 0.7, 0.5, 2); jar(W, 10.4, Y + 0.9, 0.5, 3); jar(W, 11.1, 5.3, 0.5, 0); jar(W, -2.2, 5.6, 0.45, 1);
  W.ground = groundOf({ laid: [{ x: -4.2, y: Y + 1.4, a: 0.05, w: 2.6, h: 1.5, seed: 4 }, { x: 9.2, y: 3.9, a: 1.45, w: 3.4, h: 1.6, seed: 12 }, { x: -7, y: 2.0, a: 0.3, w: 3.2, h: 1.7, seed: 6 }], spilt: [[-5.2, 4.6, 0.8, 1, 0.3, -0.95], [3.8, -2.6, 0.7, 0, 0.5, 0.86]] });
  return { W, name: 'street', walls, foes: FOES([['skeleton', 4.5, 0.5], ['skeleton', 5.6, 1.6], ['skeleton', 6.2, -0.6], ['brute', 8.2, 0.6], ['archer', 6.6, -2.4], ['archer', 11.8, 3.4], ['cultist', 7.3, 2.6], ['skeleton', 5.0, 3.0], ['scorpion', 3.4, 2.2], ['scorpion', 3.4, 4.6], ['skeleton', 9.8, 1.0], ['cultist', 5.2, 4.2], ['skeleton', 12.4, 1.8], ['brute', 6.4, 5.0], ['skeleton', -6.4, 0.4], ['scorpion', -7.6, 1.6], ['skeleton', -8.6, -0.6], ['skeleton', -5.2, -1.8], ['archer', -10.6, 0.6], ['cultist', -9.4, 2.4]]) };
}

/** THE POOL: palms, the sky in it. */
function pool(): Place {
  const W = new World(), walls: Place['walls'] = [];
  const P = { x: -2.6, y: -6.4, a: 8.2, b: 4.6 };
  houses(W, [
    { x0: -19, y0: -13, x1: -13.6, y1: -5.4, h: 3.9, tint: 0, seed: 31, holes: [...front('y', -19, -13.6, ['dw']), ...front('x', -13, -5.4, ['wdw', 'w.w'])], dome: [-16.2, -9.4, 1.9, '#3a6c94'] },
    { x0: -21, y0: -3.6, x1: -13.4, y1: 3.4, h: 3.3, tint: 2, seed: 32, band: '#8c3c44', holes: [...front('x', -3.6, 3.4, ['w.d']), ...front('y', -21, -13.4, ['.d.w'])] },
    { x0: 9.6, y0: -20, x1: 16, y1: -12.4, h: 4.2, tint: 4, seed: 33, holes: [...front('y', 9.6, 16, ['wd', 'ww'])] },
    { x0: 16.4, y0: -14, x1: 24, y1: -6.6, h: 3.7, tint: 1, seed: 34, holes: [...front('y', 16.4, 24, ['dwd.', 'w.w.'])], dome: [19.6, -10.2, 1.8, '#a8483c'] },
    { x0: -4, y0: -20, x1: 8.6, y1: -14.6, h: 3.2, tint: 0, seed: 35, holes: front('y', -4, 8.6, ['wadwaw'.replace(/a/g, 'w')]) },
    { x0: -14, y0: 10.4, x1: -4, y1: 18, h: 0.7, tint: 4, seed: 36 },
    { x0: 0, y0: 11.4, x1: 9, y1: 19, h: 0.6, tint: 1, seed: 37 },
    { x0: 15, y0: 3.4, x1: 24, y1: 12, h: 0.7, tint: 0, seed: 38 },
  ], walls);
  walls.push([P.x - P.a + 0.3, P.y - P.b + 0.3, P.x + P.a - 0.3, P.y + P.b - 0.3]);
  palm(W, 7.0, -8.6, 4.6, 0.9, 0.5, 1); palm(W, 6.9, -3.0, 3.9, 1.1, -0.6, 2, 0.95);
  palm(W, -11.9, -3.2, 4.3, -0.5, 0.9, 3); palm(W, -7.4, -11.9, 4.4, -0.6, -0.3, 4); palm(W, 3.0, -12.2, 4.8, 0.7, -0.4, 5);
  palm(W, 14.2, 1.0, 4.2, 0.9, 0.7, 6, 1.05); W.moon = [2.4, 9.2]; palm(W, -12.4, 7.6, 3.9, -0.8, 0.8, 7);
  // lamps set round the water, and one string over it
  const lampStand = (x: number, y: number, s: number): void => { W.next(); pole(W, x, y, 1.75); W.add([x - 0.06, y - 0.02, 1.62, x + 0.4, y + 0.04, 1.75], (X, Y, Z) => Math.max(Math.abs(Z - 1.7) - 0.03, Math.abs(Y - y) - 0.03, x - X, X - x - 0.36), brass); lantern(W, x + 0.34, y, 1.3, 1.15, 1.1, s); };
  lampStand(-6.0, -1.0, 1); lampStand(2.6, -1.0, 2); lampStand(6.4, -6.2, 3); lampStand(-11.4, -7.4, 4); lampStand(9.8, 1.4, 5); lampStand(-8.0, 4.4, 6);
  string(W, [-13.5, 2.2, 3.0], [-4.6, 10.2, 2.2], 0.5, 5, 51); W.next(); pole(W, -4.6, 10.2, 2.3);
  string(W, [16.6, -7.0, 3.2], [14.4, 1.2, 3.2], 0.7, 6, 53);
  cloth(W, { a: [-13.4, -2.2, 2.9], b: [-9.6, -2.2, 2.0], w: 3.2, sag: 0.2, seed: 7, dye: 0, to: 3 }); W.next(); pole(W, -9.7, -3.7, 2.0); pole(W, -9.7, -0.7, 2.0);
  cloth(W, { a: [16.6, -6.6, 2.9], b: [16.4, -2.6, 2.0], w: 4.2, sag: 0.25, seed: 8, dye: 1, to: 6 }); W.next(); pole(W, 14.5, -2.7, 2.0); pole(W, 18.3, -2.7, 2.0);
  goods(W, 1, 16.6, -5.4, 0, 'x', 3, 3);
  jar(W, -5.0, -1.0, 0.5, 1); jar(W, -4.3, -0.9, 0.38, 0); jar(W, 7.6, -5.4, 0.55, 2); jar(W, 0.6, -1.1, 0.4, 3, 0.25, 0.4, 1.5);
  well(W, 8.4, 6.0); walls.push([7.4, 5, 9.4, 7]);
  rolled(W, -11.4, 1.6, 0, 1.5, 1.8, 0.2, 4); rolled(W, -11.0, 1.6, 0, 1.5, 1.7, 0.2, 6);
  for (let i = 0; i < 3; i++) spice(W, -10.6 + 0.2 * i, -3.2 + i * 0.95, 0, 0.42, i + 2);
  melon(W, 2.0, 7.6, 0, 0.26, 1); melon(W, 2.8, 8.2, 0, 0.25, 2); melon(W, 1.4, 8.4, 0, 0.27, 3, true);
  W.ground = groundOf({ pool: P, laid: [{ x: -8.6, y: 1.4, a: 0.12, w: 3.6, h: 1.9, seed: 7 }, { x: 5.4, y: 9.6, a: -0.4, w: 3.2, h: 1.8, seed: 15 }], sand: 0.06 });
  return { W, name: 'pool', walls, foes: FOES([['skeleton', -4.6, 1.2], ['skeleton', -5.6, 2.8], ['brute', -7.4, 2.2], ['scorpion', -3.4, 2.8], ['archer', -9.2, 3.6], ['skeleton', -6.8, 0.6], ['cultist', -8.6, 0.2], ['skeleton', 4.2, 1.6], ['skeleton', 5.4, 0.4], ['skeleton', 5.0, 3.0], ['scorpion', 3.4, 3.6], ['brute', 7.4, 1.8], ['cultist', 8.6, 0.2], ['archer', 9.6, 3.2], ['skeleton', 6.6, 3.8], ['skeleton', 9.4, -3.4], ['archer', 9.2, -6.2], ['skeleton', 1.0, 4.8], ['scorpion', -1.4, 4.4], ['cultist', -5.0, 5.2]]) };
}

/** THE BAZAAR: things breaking, a roof on fire. */
function bazaar(): Place {
  const W = new World(), walls: Place['walls'] = [];
  houses(W, [
    { x0: -6, y0: -14.6, x1: 1.4, y1: -7.6, h: 4.4, tint: 0, seed: 41, holes: [...front('y', -6, 1.4, ['wdw', 'w.o']), ...front('x', -14.6, -7.6, ['w', 'w'])] },
    { x0: 3.6, y0: -16, x1: 11, y1: -8.6, h: 3.8, tint: 2, seed: 42, band: '#8c3c44', holes: front('y', 3.6, 11, ['dw.', 'www']), dome: [8, -12.2, 1.8, '#3a6c94'] },
    { x0: 11, y0: -14, x1: 18, y1: -8.0, h: 4.7, tint: 4, seed: 43, holes: front('y', 11, 18, ['wdw', 'www']) },
    { x0: -22, y0: -8, x1: -13, y1: -1.2, h: 4.0, tint: 1, seed: 44, holes: [...front('x', -8, -1.2, ['wdw', 'w.w'])] },
    { x0: -22, y0: 0.4, x1: -13.6, y1: 8, h: 3.4, tint: 0, seed: 45, band: '#3c6c64', holes: [...front('x', 0.4, 8, ['dw.'])] },
    { x0: -8, y0: 12, x1: 4, y1: 20, h: 0.6, tint: 0, seed: 46 }, { x0: 6, y0: 11.4, x1: 16, y1: 20, h: 0.7, tint: 2, seed: 47 },
  ], walls);
  balcony(W, -2.3, -7.6, 2.4, 1.9, 1.35);
  hungCarpet(W, 'y', 2.4, -8.2, 0.4, 2.7, 1.2, 9); hungCarpet(W, 'x', -4.4, -13, 0.7, 2.8, 1.4, 5);
  // stalls still whole
  stall(W, -1.6, -5.9, 'x', 3.0, 0, 61, 1); stall(W, 13.4, -6.0, 'x', 3.0, 1, 62, 5); stall(W, -10.6, 3.6, 'y', 2.8, 2, 63, 0);
  stall(W, -9.6, 8.6, 'y', 2.6, 4, 64, 2); stall(W, 13.4, 2.4, 'y', 2.8, 3, 65, 4);
  // THE ONE GOING UP: its cloth half gone, its board broken under it
  const bx = 6.2, by = -5.4;
  cloth(W, { a: [bx - 2.6, by - 1.7, 3.1], b: [bx + 3.0, by - 1.3, 2.7], w: 3.4, sag: 0.35, seed: 12, dye: 0, to: 1, burn: 0.42 });
  W.next(); pole(W, bx - 2.6, by - 3.2, 3.1); pole(W, bx - 2.6, by, 2.6); pole(W, bx + 2.9, by - 2.9, 2.9); pole(W, bx + 3.3, by + 0.3, 2.3, bx + 2.7, by + 0.2);
  blaze(W, bx + 1.5, by - 1.6, 0, 0.85, 3); blaze(W, bx + 3.0, by - 0.3, 0, 0.5, 4); W.lamp(bx + 0.8, by - 1, 2.8, 6.5, 1.1, 0, true);
  goods(W, 2, bx - 1.4, by - 0.9, 0, 'x', 1.8, 9);
  // the long cloth over the way: burning through, a sheet of it coming down
  cloth(W, { a: [-6.6, -7.4, 4.0], b: [-7.6, 6.0, 3.1], w: 2.9, sag: 0.6, seed: 13, dye: 2, to: 4, burn: 0.42 });
  cloth(W, { a: [-6.2, 1.9, 1.5], b: [-7.6, 4.5, 0.55], w: 2.1, sag: -0.18, seed: 14, dye: 2, to: 4, burn: 0.45 });
  W.lamp(-7.2, 3, 1.6, 5.2, 1.05, 0, true);
  // the one he has just been thrown through: its poles over, its spice in the air
  const sx = 4.9, sy = 3.9;
  W.next(); pole(W, sx - 1.2, sy - 0.5, 1.9, sx - 2.0, sy - 1.3); pole(W, sx + 1.3, sy + 0.4, 1.4, sx + 2.6, sy + 1.2); pole(W, sx + 1.0, sy - 0.7, 0.4, sx + 2.7, sy - 1.2);
  cloth(W, { a: [sx - 1.9, sy - 1.1, 1.75], b: [sx + 1.6, sy + 0.2, 0.18], w: 1.9, sag: -0.1, seed: 15, dye: 1, to: 3, roof: false });
  planks(W, sx + 0.8, sy + 1.0, 9, 3.2, 5);
  puff(W, sx + 1.5, sy + 1.2, 0.9, 0.62, 0, 3); puff(W, sx + 2.5, sy + 0.5, 0.75, 0.5, 1, 5); puff(W, sx + 0.5, sy + 1.9, 0.55, 0.42, 2, 7);
  blaze(W, sx - 1.5, sy - 0.2, 0, 0.36, 8); W.lamp(sx + 1.4, sy + 2.0, 2.2, 5.4, 0.9);
  spice(W, sx - 0.3, sy + 1.5, 0, 0.4, 3);
  for (const [x, y, z, s, c] of [[2.6, 5.4, 0, 1, 0], [3.2, 6.8, 0, 2, 0], [1.6, 6.6, 0, 3, 1], [7.0, 5.8, 0, 4, 0], [8.2, 5.0, 0.35, 5, 0], [4.9, 7.4, 0, 6, 1], [-0.6, 6.2, 0, 8, 0]]) melon(W, x, y, z, 0.27, s, !!c);
  ware(W, 1, 7.8, 3.4, 0.9, 0.4, 1, 1.1); ware(W, 0, 6.2, 1.8, 1.25, 0.48, 2, 0.9); ware(W, 3, 0.2, 3.4, 0.2, 0.36, 2.4, 1.3); ware(W, 2, 7.4, 1.0, 0, 0.36);
  jar(W, 8.2, -2.4, 0.55, 0); jar(W, 9.0, -2.0, 0.45, 1); jar(W, -4.4, -6.3, 0.5, 2);
  rolled(W, -3.6, 8.4, 0, 0.5, 2, 0.22, 3); rolled(W, 9.6, 7.4, 0, -0.5, 2, 0.22, 7);
  string(W, [-4, -7.7, 3.7], [-13, -3, 3.3], 0.6, 5, 71); string(W, [1.2, -7.8, 3.7], [11.2, -8.0, 3.9], 0.7, 6, 72); string(W, [-13, 1.6, 3.0], [-9.4, 11.6, 2.4], 0.5, 5, 73); string(W, [17.4, -8, 3.6], [12.9, 4.0, 2.4], 0.5, 6, 74);
  W.next(); pole(W, -9.4, 11.6, 2.5);
  W.ground = groundOf({ laid: [{ x: -4, y: 0.6, a: 0.5, w: 3.6, h: 1.9, seed: 2 }, { x: 9.4, y: 5.4, a: -0.3, w: 3.4, h: 1.8, seed: 13 }], spilt: [[sx + 0.9, sy + 1.3, 1.5, 0, 0.7, 0.7], [sx + 1.7, sy + 0.1, 1.1, 1, 0.95, 0.1], [sx - 0.4, sy + 2.2, 0.9, 2, 0.1, 1], [-2.2, -3.8, 0.8, 1, 0.2, 1]], burnt: [[bx + 1.8, by - 1, 2.6], [-7.2, 4.2, 1.5]] });
  return { W, name: 'bazaar', walls, foes: FOES([['skeleton', 3.6, -1.0], ['skeleton', 5.2, -0.6], ['brute', 7.6, 0.2], ['cultist', 6.6, -2.4], ['skeleton', 2.6, -2.6], ['scorpion', 1.6, -4.2], ['archer', 10.4, -1.6], ['archer', 9.8, 1.8], ['skeleton', -3.0, -2.2], ['skeleton', -4.4, -1.0], ['scorpion', -2.8, 2.8], ['brute', -5.0, -3.8], ['skeleton', -4.2, 4.6], ['cultist', -9.0, -1.2], ['skeleton', -0.8, 7.4], ['skeleton', 3.0, 9.0], ['archer', 8.4, 9.2], ['skeleton', 1.8, 8.8], ['scorpion', 0.4, 4.4], ['skeleton', 11.0, 3.8]]) };
}

/** THE BAZAAR'S SQUARE, laid round (cx, cy): the heap of brass in its middle, on it the lamp. `lost`: the fight, everything alight. */
function square(name: string, cx: number, cy: number, lost: boolean, arena = false): Place {
  const W = new World(), walls: Place['walls'] = [];
  const X = (v: number): number => v + cx, Y = (v: number): number => v + cy;
  const hs: House[] = [
    { x0: X(-14), y0: Y(-19), x1: X(-2.4), y1: Y(-11.4), h: 4.6, tint: 0, seed: 51, holes: front('y', X(-14), X(-2.4), ['w.wdw', 'wowww']) },
    { x0: X(-2.4), y0: Y(-19), x1: X(2.6), y1: Y(-11.0), h: 5.6, tint: 4, seed: 52, band: '#8c3c44', holes: [{ f: 'y', at: X(0.1), z: 0, w: 2.7, h: 3.9, k: 'arch' }], dome: [X(0.1), Y(-14), 2.0, '#3a6c94'] },
    { x0: X(2.6), y0: Y(-19), x1: X(9.6), y1: Y(-11.5), h: 4.3, tint: 2, seed: 53, holes: front('y', X(2.6), X(9.6), ['wdw', 'w.w']) },
    { x0: X(9.6), y0: Y(-18), x1: X(16.4), y1: Y(-11.2), h: 3.7, tint: 1, seed: 54, band: '#3c6c64', holes: front('y', X(9.6), X(16.4), ['dw.', 'www']), dome: [X(13), Y(-14.6), 1.7, '#a8483c'] },
    { x0: X(-22), y0: Y(-9), x1: X(-14), y1: Y(-2.4), h: 4.4, tint: 1, seed: 55, holes: front('x', Y(-9), Y(-2.4), ['wdw', 'www']) },
    { x0: X(-22), y0: Y(-2.4), x1: X(-13.6), y1: Y(3), h: 5.2, tint: 0, seed: 56, holes: [{ f: 'x', at: Y(0.3), z: 0, w: 2.5, h: 3.6, k: 'arch' }], dome: [X(-17.8), Y(0.3), 1.9, '#3a6c94'] },
    { x0: X(-22), y0: Y(3), x1: X(-14), y1: Y(10), h: 3.9, tint: 4, seed: 57, holes: front('x', Y(3), Y(10), ['wdw', 'w.w']) },
    { x0: X(-10), y0: Y(13), x1: X(1), y1: Y(21), h: 0.6, tint: 2, seed: 58 }, { x0: X(13), y0: Y(0), x1: X(22), y1: Y(10), h: 0.6, tint: 0, seed: 59 },
  ];
  houses(W, hs, walls);
  balcony(W, X(-7.9), Y(-11.4), 2.4, 1.6, 1.3);
  hungCarpet(W, 'y', X(-3.2), Y(-11.4), 0.6, 2.8, 1.1, 5); hungCarpet(W, 'y', X(3.5), Y(-11.5), 0.6, 2.9, 1.2, 9); hungCarpet(W, 'x', Y(-3.1), X(-14), 0.6, 3, 1.1, 2); hungCarpet(W, 'x', Y(3.9), X(-14), 0.6, 2.9, 1.2, 14);
  heap(W, cx, cy, lost ? 1.85 : 2.05, 0.95, 7, 30); walls.push([cx - 1.2, cy - 1.2, cx + 1.2, cy + 1.2]);
  // THE LAMP: small, plain, dull; no brass of its own shine (in the arena it is a picture of its own: art/djinn_fire.ts)
  if (!arena) {
    W.next();
    const lx = cx + 0.05, ly = cy + 0.05, lz = 0.98, s = 0.42, dull = hex('#a8a490');
    W.add([lx - 1.05, ly - 1.05, lz - 0.1, lx + 1.05, ly + 1.05, lz + 0.9], (px, py, pz) => {
      const G = 1.6, a = ((px - lx) * 0.707 - (py - ly) * 0.707) / G, b = ((px - lx) * 0.707 + (py - ly) * 0.707) / G, c = (pz - lz) / G;
      return Math.min(Math.hypot(Math.hypot(a, b * 1.15) * 0.62, (c - 0.2) * 1.15) - 0.17, Math.hypot(a, b, (c - 0.02) * 3) * 0.6 - 0.09, (() => { const t = clamp((-a - 0.15) / 0.42); return Math.hypot(a + 0.15 + 0.42 * t, b, c - 0.2 - 0.2 * t * t) - 0.075 + 0.03 * t; })(), Math.hypot(Math.hypot(a - 0.32, c - 0.24) - 0.13, b) - 0.03, Math.hypot(a, b, c - 0.42) - 0.05) * 1.1;
    }, (o, px, py, pz) => { o.c = vn(px * 9, py * 9 + pz * 8, 4) < 0.38 ? mul(dull, 0.66) : vn(px * 5, pz * 9, 6) > 0.68 ? hex('#7c9078') : dull; o.lift = 0.1; });
  }
  const B = lost && !arena ? 1 : 0;
  // stalls round the square (in the fight three of them are gone)
  stall(W, X(-5.4), Y(-9.3), 'x', 2.8, 0, 81, 0, !lost || arena, 0.55 * B); stall(W, X(6.0), Y(-9.4), 'x', 2.8, 2, 82, 1); stall(W, X(-11.9), Y(-5.8), 'y', 2.8, 4, 83, 2, !lost || arena, 0.3 * B); stall(W, X(-11.8), Y(6.4), 'y', 2.8, 1, 84, 5, !lost || arena, 0.5 * B);
  if (!lost) stall(W, X(11.8), Y(-8.8), 'x', 2.8, 3, 85, 4);
  heap(W, X(-7.6), Y(-9.1), 0.8, 0.5, 3, 8); heap(W, X(3.2), Y(-9.6), 0.8, 0.55, 5, 8);
  const roofs: [RGB, RGB, number, number, number, number, number][] = [
    [[X(-13.8), Y(-6.6), 3.9], [X(-8.8), Y(-11.6), 3.9], 2.6, 0.5, 21, 0, 0.5],
    [[X(7.4), Y(-11.5), 3.7], [X(14.6), Y(-5.4), 2.7], 2.6, 0.7, 22, 1, 0.45],
    [[X(-13.8), Y(8.2), 3.5], [X(-8.0), Y(12.6), 2.6], 2.6, 0.5, 23, 2, 0.3],
  ];
  for (const [a, b, w, sag, seed, dye, burn] of roofs) cloth(W, { a, b, w, sag, seed, dye, to: 3, burn: burn * B });
  W.next(); pole(W, X(15.5), Y(-6.3), 2.8); pole(W, X(13.6), Y(-4.5), 2.8); pole(W, X(-8.8), Y(13.0), 2.6); pole(W, X(-7.1), Y(12.0), 2.6);
  // every string of lamps in the square starts over the heap
  const mast: RGB = [cx, cy, 5.1];
  const ends: RGB[] = [[X(-2.4), Y(-11.1), 4.2], [X(5.4), Y(-11.4), 4.0], [X(-13.8), Y(-4), 4.1], [X(-13.8), Y(5), 3.6], [X(13.4), Y(-4.6), 2.8], [X(-7.0), Y(12.1), 2.6]];
  if (!lost) ends.forEach((e, i) => string(W, mast, e, 0.9, 7, 90 + i, 0.55));
  else { string(W, ends[0], ends[1], 0.7, 4, 90, 0.5); string(W, ends[2], ends[0], 0.8, 6, 91, 0.5); string(W, ends[3], ends[2], 0.6, 5, 93, 0.5); }
  for (const [x, y, s] of [[-1.7, -10.7, 1], [1.9, -10.7, 2], [-13.3, -1.4, 3], [-13.3, 2.0, 4]]) lampBy(W, X(x), Y(y), 2.1, s);
  jar(W, X(8.4), Y(-10.4), 0.55, 0); jar(W, X(9.1), Y(-10.3), 0.42, 1); jar(W, X(-13), Y(9.4), 0.5, 2);
  for (let i = 0; i < 4; i++) spice(W, X(-12.8), Y(-9.6 + i * 0.9) + 0.001, 0, 0.4, i + 1);
  cage(W, X(-2.6), Y(-10.2), 0, 0.42); cage(W, X(-12.8), Y(3.2), 0, 0.4); rolled(W, X(9.6), Y(-9.4), 0, 0, 1.8, 0.2, 3);
  const G: Ground = { rose: { x: cx, y: cy, r: 5.6 }, laid: [{ x: X(-8), y: Y(1.0), a: 1.5, w: 2.6, h: 1.5, seed: 3 }, { x: X(1.2), y: Y(-8.6), a: 0.05, w: 2.8, h: 1.5, seed: 11 }], sand: -0.02 };
  let foes = FOES([]);
  if (lost) {
    // THE MARKET BURNING ROUND THEM (the arena's fires are the game's own, and move: godot/scripts/djinn.gd)
    if (!arena) for (const [x, y, r, s] of [[11.4, -8.2, 1.1, 1], [12.4, -7.0, 0.8, 2], [-8.8, -8.9, 1.0, 3], [-11.9, 4.6, 0.8, 4], [-11.4, 7.6, 1.0, 9], [-3.6, 9.2, 1.0, 6], [6.0, -9.0, 0.8, 7], [3.6, 7.8, 0.75, 8], [-5.6, -8.4, 0.9, 10], [0.6, -9.6, 1.0, 12], [-10.6, -9.8, 1.0, 13], [8.8, -9.6, 0.9, 14], [13.6, -3.4, 0.9, 15], [-7.0, 10.6, 0.9, 16], [-11.4, -6.4, 0.9, 11]]) blaze(W, X(x), Y(y), 0, r, s);
    planks(W, X(11), Y(-6.6), 9, 3.4, 5); planks(W, X(-3), Y(8.4), 9, 3.4, 8); planks(W, X(3.6), Y(7.0), 6, 2.6, 9);
    if (!arena) W.lamp(X(11), Y(-8), 2.8, 7.5, 1.1, 0, true).lamp(X(-9), Y(-8.6), 3.2, 6.5, 1, 0, true);
    G.burnt = [[X(11.4), Y(-7.8), 2.4], [X(3.6), Y(7.6), 1.7], [X(-3.6), Y(9), 2.2], [X(-11.4), Y(7), 2.2], [X(-8.8), Y(-8), 2.4], [cx, cy, 3.1]];
    G.spilt = [[X(5.2), Y(5.0), 1.0, 1, 0.8, 0.5], [X(-6.4), Y(3.6), 0.9, 0, -0.8, 0.5]];
    W.sky = 0.95;
    if (arena) { W.ground = groundOf(G); return { W, name, walls, foes }; }
    // WHAT HE FLINGS: a stall, whole, over the hero's head, and all that was on it
    const at = (sx: number, sy: number, z: number): RGB => { const d = (sy + z * 39.2) / 16, e = sx / 32; return [(d + e) / 2, (d - e) / 2, z]; };
    const f = at(-104, -128, 6.8); W.next(); blaze(W, f[0] + 0.7, f[1] + 0.2, f[2] + 0.1, 0.5, 31);
    W.next().add([f[0] - 1.7, f[1] - 1.7, f[2] - 1.5, f[0] + 1.7, f[1] + 1.7, f[2] + 1.5], set(f[0], f[1], f[2], -0.35, -0.5, (a, b, c) => Math.min(box(a, b, c, 1.15, 0.5, 0.06), box(a, b, c + 0.36, 1.05, 0.42, 0.32), box(a - 1.05, b - 0.42, c - 0.75, 0.05, 0.05, 0.8), box(a + 1.05, b - 0.42, c - 0.5, 0.05, 0.05, 0.55), box(a - 1.05, b + 0.42, c - 0.9, 0.05, 0.05, 0.95))), (o, x, y) => { o.c = Math.floor((x - y) * 2.4 + 60) % 2 ? hex('#f0a028') : hex('#f4ecd8'); o.lift = 0.34; });
    const g = at(-215, -165, 6.6);
    cloth(W, { a: [g[0] - 0.4, g[1] - 1.1, g[2] + 0.5], b: [g[0] + 0.9, g[1] + 1.4, g[2] - 0.5], w: 2.2, sag: -0.35, seed: 31, dye: 1, to: 0, burn: 0.35 });
    ([[-330, -90, 4.6, 0], [-372, -140, 5.4, 1], [-290, -58, 4.0, 2], [-150, -98, 5.0, 3], [-58, -168, 6.0, 4], [-345, -205, 6.0, 5]] as const).forEach(([sx, sy, z, k]) => { const q = at(sx, sy, z); if (k < 3) melon(W, q[0], q[1], q[2], 0.26, k + 2, k === 1); else ware(W, [1, 0, 3][k - 3], q[0], q[1], q[2], 0.42, k, 0.8 + k * 0.3); });
    puff(W, ...at(-290, -105, 5.0), 0.55, 5, 3); puff(W, ...at(-238, -82, 4.6), 0.42, 0, 6);
    for (const [x, y, z, r, k] of [[-11.0, -13.2, 4.6, 1.2, 21], [-5.6, -12.8, 4.6, 0.9, 22], [6.4, -13.4, 4.3, 1.3, 23], [11.2, -13.0, 3.7, 1.0, 24], [-15.2, -6.6, 4.4, 1.2, 25], [-15.4, 5.6, 3.9, 1.1, 26]]) blaze(W, X(x), Y(y), z, r, k);
    djinn(W, cx, cy);
    foes = FOES([['skeleton', -3.2, 1.4], ['skeleton', -4.4, 0.2], ['cultist', -4.8, 2.6], ['skeleton', -1.6, 4.6], ['scorpion', 0.8, 5.0], ['skeleton', -3.0, 4.0], ['archer', -6.4, 1.6], ['brute', -6.0, 4.6], ['skeleton', 1.6, 6.4], ['skeleton', 0.2, 7.4], ['archer', -1.6, 7.2], ['scorpion', -5.4, -3.4], ['skeleton', -4.6, -2.2], ['cultist', -7.6, 3.6], ['skeleton', 2.8, 8.6], ['skeleton', -7.4, -0.6], ['brute', 3.4, -6.4], ['skeleton', 1.8, -6.0], ['archer', 5.4, -7.0], ['skeleton', -0.6, -4.6]]);
  }
  W.ground = groundOf(G);
  return { W, name, walls, foes };
}

export const PLACES: Record<string, () => Place> = {
  street, pool, bazaar,
  square: () => square('square', 0.6, -4.2, false),
  djinn: () => square('djinn', 9.3, 1.5, true),
  arena: () => square('arena', 9.3, 1.5, true, true),
};
export { blend, step };

/** THE PICTURES' MAP: each place in a part of its own, SPAN tiles apart along x. */
export const SPAN = 56;
