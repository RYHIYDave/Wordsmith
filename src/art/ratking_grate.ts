// THE GRATING OF THE KING'S CISTERN, for the Rat King's entrance only (art/ratking_parts.ts): a low arch in the wall's face, dressed
// stones round it, the dark behind, iron bars across. Its middle on the floor is the point 0, 0, 0; the cistern is toward +x; y along the wall.
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Bit, Put } from './new_mobs3';
import type { V3 } from './skeleton';
import { Comp, add, dot, lerp, lerpV } from './ratking_parts';

/** Half its width; how high its sides stand; how high its crown is over the floor. */
export const ARCH = { half: 58, side: 34, top: 72, sill: 3, stone: 11 } as const;
const STONE = ['#171a22', '#2b2f3a', '#454a56', '#666b76', '#8d9198'] as const;
const IRON: Ramp = ['#0e0d13', '#1d1b23', '#33303a', '#544f5a', '#86808a'];
const RUST: Ramp = ['#150e10', '#2c1a18', '#4a2a20', '#6c402c', '#8e6044'];
/** How far inside the arch (y, z) is: under 0 inside it, over 0 out in the wall; about even lengths. */
export function outOf(y: number, z: number): number {
  const rise = ARCH.top - ARCH.side;
  if (z <= ARCH.side) return Math.abs(y) - ARCH.half;
  const q = Math.hypot(y / ARCH.half, (z - ARCH.side) / rise);
  return (q - 1) * lerp(ARCH.half, rise, Math.min(1, (z - ARCH.side) / rise) ** 0.5);
}
/** A line's wander, -1 to 1, as it goes. */
const wander = (x: number, k: number): number => { const i = Math.floor(x); return lerp(hash(i, k, 78), hash(i + 1, k, 78), x - i) * 2 - 1; };
/** THE WALL ROUND IT AND THE DARK IN IT. `broke`: 0 whole, 1 its edge burst out; `crack`: cracks run in the stones round it. */
export function archInto(c: Comp, o: { broke?: number; crack?: number } = {}): void {
  const broke = o.broke ?? 0;
  const crack = o.crack ?? 0;
  const DEEP = -44;
  c.each((p, d) => {
    const n = (1.5 - p[0]) / d[0];
    const y = p[1] + d[1] * n;
    const z = p[2] + d[2] * n;
    if (z < 0) return null;
    const ang = Math.atan2(z - 20, y);
    const bite = broke * (6 + 9 * hash(Math.floor(ang * 5), 3, 77) + 4 * hash(Math.floor(ang * 17), 5, 77));
    const e = outOf(y, z);
    if (e > bite) {
      const wide = ARCH.stone + 2 * hash(Math.floor(ang * 6.1), 1, 71);
      if (e > wide) {
        // (cracks out into the wall's brick)
        if (crack > 0) for (let i = 0; i < 7; i++) {
          const a = 0.25 + i * 0.44 + 0.2 * hash(i, 2, 72);
          const w = Math.abs(ang - a - 0.07 * wander(e / 5, i) - 0.03 * wander(e / 1.7, i + 9)) * (e + 45);
          if (e < wide + 24 * crack * (0.35 + hash(i, 1, 72)) && w < 0.75 - 0.012 * (e - wide)) return ['#0a090e', n];
        }
        return z < 140 ? ['wall', n] : null;
      }
      // the dressed stones, each its own block
      const k = z <= ARCH.side ? Math.floor(z / 12) + (y > 0 ? 40 : 20) : Math.floor((ang * 180) / Math.PI / 13);
      const f = z <= ARCH.side ? (z / 12) % 1 : ((((ang * 180) / Math.PI / 13) % 1) + 1) % 1;
      if (f < 0.09 || e > wide - 1) return ['#0b0c12', n];
      if (crack > 0 && hash(k, 4, 73) < crack && Math.abs(f - 0.5 - 0.3 * wander(e / 3, k)) < 0.05) return ['#07070b', n];
      const g = hash(Math.floor(y * 0.9), Math.floor(z * 0.9), 74);
      let t = 2 + (hash(k, 1, 74) > 0.6 ? 1 : 0) + (e < 1.6 ? 1 : 0) - (f > 0.88 ? 1 : 0) + (g > 0.93 ? 1 : g < 0.07 ? -1 : 0);
      // (green and wet to the height the water comes to)
      if (z < 11 + 4 * hash(Math.floor(y / 3), 1, 75) && g < 0.8) return [['#14241a', '#1f3524', '#2c4a30'][Math.floor(g * 3.7)] ?? '#2c4a30', n];
      return [STONE[Math.max(0, Math.min(4, t))], n];
    }
    // the hole: what the eye's line meets inside it, its left cheek, its floor, or the dark
    let best = (DEEP - p[0]) / d[0];
    let col = '#030306';
    const cheek = (ARCH.half + bite - p[1]) / d[1];
    if (d[1] < 0 && cheek > best) { best = cheek; const x = p[0] + d[0] * cheek; col = x > -5 ? '#23262f' : x > -13 ? '#14161d' : x > -24 ? '#0a0b10' : '#040407'; }
    const fl = (0 - p[2]) / d[2];
    if (fl > best) { best = fl; const x = p[0] + d[0] * fl; col = x > -7 ? '#1d2620' : x > -18 ? '#0f1413' : '#050608'; }
    return [col, best];
  });
}
/** Where a bar's point is with the grating pushed out by `b` at its middle. */
export function bulged(y: number, z: number, b: number): V3 {
  const k = Math.exp(-((Math.abs(y) / 40) ** 2.6) - (Math.abs(z - 33) / 29) ** 2.6);
  return [3.5 + b * k, y + Math.sign(y) * Math.min(Math.abs(y), 16) * 0.02 * b * k, z + 0.12 * b * k];
}
export const BARS_Y = [-45, -30, -15, 0, 15, 30, 45] as const;
const topAt = (y: number): number => ARCH.side + (ARCH.top - ARCH.side) * Math.sqrt(Math.max(0, 1 - (y / ARCH.half) ** 2));
/** THE BARS, whole or bulging by `b`; `out`: a bolt gone and its bar's foot sprung. */
export function barBits(b: number): Bit[] {
  const bits: Bit[] = [];
  const put: Put = (part, piece, shape) => bits.push({ part, piece, shape });
  const run = (id: string, f: (q: number) => V3, r: number, ramp: Ramp, n = 14): void => {
    for (let i = 0; i < n; i++) put(id, 'bar', { k: 'rod', a: f(i / n), b: f((i + 1) / n), ra: r, rb: r, ramp: hash(i, id.length * 7 + id.charCodeAt(1), 79) < 0.28 ? RUST : ramp });
  };
  BARS_Y.forEach((y, i) => run(`v${i}`, (q) => bulged(y, lerp(-1, topAt(y) + 2, q), b), 2.5, IRON));
  for (const z of [15, 38]) {
    run(`h${z}`, (q) => add(bulged(lerp(-ARCH.half - 1, ARCH.half + 1, q), z, b), [2.2, 0, 0]), 2.1, IRON, 18);
    for (const y of BARS_Y) { const p = add(bulged(y, z, b), [4.4, 0, 0]); put(`k${z}${y}`, 'rivet', { k: 'ball', c: p, ax: [[1.6, 0, 0], [0, 2.4, 0], [0, 0, 2.4]], skin: RUST }); }
  }
  return bits;
}
/** ONE BAR TORN OUT AND CURLED BACK by what came through: from its foot or its head in the stone. */
export function tornBar(id: string, y: number, top: boolean, out: number, side: number, r = 2.5): Bit[] {
  const bits: Bit[] = [];
  const z0 = top ? topAt(y) + 1 : 0;
  const L = 44;
  let p: V3 = [3, y, z0];
  let a = top ? -70 : 70;
  const N = 10;
  for (let i = 0; i < N; i++) {
    a += ((top ? 1 : -1) * out) / N;
    const h = (Math.cos((a * Math.PI) / 180) * L) / N;
    const q = add(p, [h, (side * h) * 0.9 + side * 0.8, (Math.sin((a * Math.PI) / 180) * L) / N]);
    bits.push({ part: id, piece: 'bar', shape: { k: 'rod', a: p, b: q, ra: r, rb: i === N - 1 ? r * 0.5 : r, ramp: i % 4 === 1 ? RUST : IRON } });
    p = q;
  }
  return bits;
}
/** A piece of iron flying: a bent length, or a bolt. */
export function flying(id: string, c: V3, way: V3, long: number, bend: number): Bit[] {
  const bits: Bit[] = [];
  const at = (q: number): V3 => add(add(c, [way[0] * long * q, way[1] * long * q, way[2] * long * q]), [0, 0, bend * (1 - 4 * q * q)]);
  for (let i = 0; i < 6; i++) bits.push({ part: id, piece: 'bar', shape: { k: 'rod', a: at(-0.5 + i / 6), b: at(-0.5 + (i + 1) / 6), ra: 2.3, rb: 2.3, ramp: i % 3 ? IRON : RUST } });
  return bits;
}
export function stoneBit(id: string, c: V3, r: number, seed: number): Bit[] {
  const a = hash(seed, 1, 81) * 3;
  const ax: [V3, V3, V3] = [[r * Math.cos(a), r * Math.sin(a), r * 0.3], [-r * 0.7 * Math.sin(a), r * 0.7 * Math.cos(a), 0], [0, 0, r * 0.75]];
  return [{ part: id, piece: 'stone', shape: { k: 'ball', c, ax, skin: (u, t) => STONE[Math.max(0, Math.min(4, (Math.abs(u[0]) > 0.6 ? 1 : 0) + t - (hash(Math.floor(u[1] * 4), seed, 82) > 0.7 ? 1 : 0)))] } }];
}
/** A puff of the wall's dust: grains, thick at its middle and thin at its edge. */
export function puff(id: string, c: V3, r: number, seed: number): Bit[] {
  const DUST = ['#4a464e', '#6a646a', '#8c8484', '#aea49e'];
  const n = Math.round(r * r * 1.1);
  return Array.from({ length: n }, (_, i): Bit => {
    const a = hash(i, seed, 84) * Math.PI * 2;
    const q = hash(i, seed, 85) ** 0.75 * r;
    const up = hash(i, seed, 86);
    return { part: id, piece: 'dust', shape: { k: 'mote', p: [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, Math.max(0.5, c[2] + (up - 0.4) * 1.5 * Math.sqrt(Math.max(0, r * r - q * q)))], c: DUST[Math.floor(up * 3.99)], size: q < r * 0.5 ? 3 : q < r * 0.8 ? 2 : 1 } };
  });
}
void lerpV; void dot;
