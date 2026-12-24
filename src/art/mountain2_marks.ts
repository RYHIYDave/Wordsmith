// WHAT THE MOUNTAIN'S SECOND HALF THROW AND LEAVE (behind MOUNTAIN_TWO_ANEW, off; godot/scripts/act1/mountain_two.gd `mark`), painted of the figures' own
// stuffs: the golem's boulder bursting and the floor its fists crack; the scorpion's acid; the deer's hedge; the Drowned's bog, his rime, and the ice round a
// hero's feet. Their reach and their times are the game's (act1/qgolem.gd, scorpion.gd, deer.gd, drowned.gd): here is only how they look.
import { Body, TILE, WORLD, X, add, chips, hash, lerp, plate, puff, smooth, steps, turned } from './mountain2_solid';
import type { Clip, M, V3 } from './mountain2_solid';
import { boulder } from './mountain2_golem';
import { clump } from './mountain2_deer';

const RAD = Math.PI / 180;
/** Cracks in the paving, from a point outward, forking: dark, one lip of each lit. */
function cracks(o: Body, r: number, n: number, seed: number, open: number): void {
  for (let i = 0; i < n; i++) {
    let p: V3 = [0, 0, 0.3], a = (i / n) * 6.283 + hash(i, seed);
    const l = r * (0.6 + 0.4 * hash(i, seed + 1)), K = 5;
    for (let j = 0; j < K; j++) {
      a += (hash(i, j, seed) - 0.5) * 1.1;
      const q = add(p, [Math.cos(a) * (l / K), Math.sin(a) * (l / K), 0]), w = (3.4 * (1 - j / K) + 0.7) * open, s: V3 = [-Math.sin(a) * w, Math.cos(a) * w, 0], t = (1 - (j + 1) / K) / Math.max(0.2, 1 - j / K);
      o.next(); o.quad(add(p, s), add(p, s, -1), add(q, s, -t), add(q, s, t), X.void); o.next(0.1); o.quad(add(p, s), add(p, s, 1.8), add(q, s, t + 0.5), add(q, s, t), X.stone); p = q;
    }
  }
}
function smash(f: number): Body {
  const o = new Body(), t = f / 30, gone = smooth((t - 1.2) / 0.4);
  cracks(o, 44, 8, 5, 1 - gone);
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + hash(i, 2), v = 70 + 80 * hash(i, 3), up = 70 + 90 * hash(i, 4), land = up / 260, u = Math.min(t, land), r = 3.4 + 5.6 * hash(i, 5) ** 1.5, d = v * u * 0.9 + Math.min(4, Math.max(0, t - land) * 30), z = Math.max(0, 12 * (1 - t / land)) + up * u - 260 * u * u + r * 0.55 - gone * r * 2;
    if (z < -r) continue;
    o.next(); o.box(turned(WORLD, [Math.cos(a) * d, Math.sin(a) * d, z], u * 600 * (hash(i, 6) - 0.3), 20 * hash(i, 7), i * 47), [0, 0, 0], [r, r * 0.8, r * 0.62], ([X.stone, X.ochre, X.slate, X.stone] as M[])[i % 4], 0.6);
  }
  puff(o, [0, 0, 0], 46, 0.1 + t * 1.5, 15, 4, X.dust, 0.45);
  if (f < 2) { boulder(o, turned(WORLD, [0, 0, 15], 40, 0, 0), 17 - f * 5); }
  return o;
}
function quake(f: number): Body {
  const o = new Body(), t = f / 30, gone = smooth((t - 1.1) / 0.5);
  cracks(o, 50, 9, 11, 1 - gone);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.4, r = 17 + 9 * hash(i, 12), k = (0.35 + 0.3 * hash(i, 14)) * (1 - gone); if (k < 0.04) continue; o.next(0.03 * (i % 2)); plate(o, turned(turned(WORLD, [Math.cos(a) * r, Math.sin(a) * r, 0.6], 0, 0, a / RAD), [0, 0, 0], -34 * k, 0, 0), [[-1, -5], [8, -4], [10, 2.4], [0, 5]], 0.4 + 2 * k, i % 3 ? X.stone : X.slate); }
  return o;
}
/** A flat of something wet: `R(a)` its edge; darker at its rim, cut in pieces, no two of one tone. */
function wet(o: Body, n: number, edge: (i: number) => V3, mid: V3, rim: M, m: M, dark: number, seed: number, wob = 0): void {
  const at = (i: number, k: number): V3 => { const e = edge(((i % n) + n) % n), q = k + (k < 1 ? 0.09 * (hash(((i % n) + n) % n, seed, k * 10) - 0.5) + 0.03 * Math.sin(wob + i * 1.7) : 0); return [lerp(mid[0], e[0], q), lerp(mid[1], e[1], q), 0.3]; };
  for (let i = 0; i < n; i++) {
    o.next(-0.02); o.quad(at(i, 1), at(i + 1, 1), at(i + 1, 0.88), at(i, 0.88), rim);
    for (const [a, b, k] of [[0.88, 0.6, -0.14], [0.6, 0.3, 0]] as const) { o.next(dark + k + 0.16 * (hash(i, seed + 3, a * 10 + Math.floor(wob)) - 0.5)); o.quad(at(i, a), at(i + 1, a), at(i + 1, b), at(i, b), m); }
    o.next(dark + 0.06 + 0.14 * (hash(i, seed + 5) - 0.5)); o.tri(at(i, 0.3), at(i + 1, 0.3), mid, m);
  }
}
const POOL = 1.4 * TILE;
function pool(f: number): Body {
  const o = new Body(), k = f < 3 ? [0.45, 0.78, 1][f] : f < 6 ? 1 : [0.86, 0.66, 0.42, 0.2][f - 6], n = 17;
  wet(o, n, (i) => { const a = (i / n) * 6.283, r = POOL * k * (0.9 + 0.12 * hash(i, 7)); return [Math.cos(a) * r, Math.sin(a) * r, 0.3]; }, [0, 0, 0.3], X.weed, X.acid, -0.12, 21, f);
  if (f < 6) for (let i = 0; i < 6; i++) { const a = hash(i, f) * 6.283, r = POOL * k * 0.75 * hash(i, f, 2), s = 1.4 + 2 * hash(i, f, 3); o.next(0.2); o.ball(WORLD, [Math.cos(a) * r, Math.sin(a) * r, 0.5], [s, s, s], X.acid, 5, 4); }
  return o;
}
function splash(f: number): Body {
  const o = new Body(), t = (f + 0.6) / 30;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, v = 110 + 60 * hash(i, 3), z = 120 * hash(i, 4) + 60, p: V3 = [Math.cos(a) * v * t, Math.sin(a) * v * t, z * t - 340 * t * t], q = add(p, [-Math.cos(a) * v * 0.045, -Math.sin(a) * v * 0.045, -(z - 680 * t) * 0.045]); if (p[2] < 0) continue; o.next(0.1 * hash(i, 5)); o.blade([q[0], q[1], Math.max(0, q[2])], p, [-Math.sin(a), Math.cos(a), 0], 6 * (1 - f / 11), X.acid, i % 2 === 0); }
  chips(o, [0, 0, 2], t, 9, 9, [X.acid], 90, 2);
  return o;
}
/** The hedge, clump by clump: four of them, each nine pictures: bursting up (3), standing (3), withering (3). */
function hedge(f: number): Body {
  const o = new Body(), s = Math.floor(f / 9), q = f % 9;
  for (let i = 0; i < [5, 3, 4, 2][s]; i++) { const a = i * 1.05 + s, r = 5 + 5 * hash(i, s, 9); o.next(-0.06 * (i % 2)); plate(o, turned(turned(WORLD, [Math.cos(a) * r, Math.sin(a) * r, 0.2], 0, 0, a / RAD), [0, 0, 0], q < 6 ? -22 : -8, 0, 0), [[-2, -4], [6, -3.4], [8, 2], [-1, 4]], 1.4, X.thorn, 0.6); }
  clump(o, s + 1, q < 3 ? [0.35, 0.8, 1.12][q] : 1, ((q - 3) / 3) * 6.283, q < 6 ? 0 : [0.3, 0.6, 0.88][q - 6]);
  if (q < 2) { puff(o, [0, 0, 0], 20, 0.2 + q * 0.35, 8, s, X.dust, 0.4); chips(o, [0, 0, 2], 0.04 + q * 0.06, 7, s + 3, [X.thorn, X.peat], 90, 2); }
  return o;
}
const FROM = 0.3 * TILE, LONG = 3.2 * TILE, ANG = 32 * RAD;
function slick(f: number): Body {
  const o = new Body(), k = f < 3 ? [0.5, 0.85, 1][f] : f < 5 ? 1 : [0.84, 0.62, 0.4, 0.22][f - 5], L = FROM + (LONG - FROM) * k, n = 18;
  const edge = (i: number): V3 => { const u = i / n; if (u < 0.5) { const a = lerp(-ANG, ANG, u * 2), r = L * (0.86 + 0.18 * hash(i, 3)); return [Math.cos(a) * r, Math.sin(a) * r, 0.3]; } const v = u * 2 - 1, s = v < 0.5 ? 1 : -1, w = v < 0.5 ? 1 - v * 2 : v * 2 - 1, r = lerp(FROM, L, w), a = s * ANG * (0.78 + 0.3 * hash(i, 4)); return [Math.cos(a) * r, Math.sin(a) * r, 0.3]; };
  wet(o, n, edge, [FROM + (L - FROM) * 0.55, 0, 0.3], X.weed, X.bile, 0.06, 33, f);
  // (gouts of it that fell wide of the rest)
  for (let i = 0; i < 8; i++) { const a = (hash(i, 41) - 0.5) * 2.3 * ANG, r = L * (0.55 + 0.5 * hash(i, 42)), s = (2 + 4 * hash(i, 43)) * k; if (Math.abs(a) < ANG * 0.8 && r < L * 0.92) continue; o.next(0.1 * hash(i, 44)); o.ball(WORLD, [Math.cos(a) * r, Math.sin(a) * r, 0.4], [s * 1.4, s, 0.8], X.bile, 7, 4); }
  for (let i = 0; i < 7; i++) { const a = (hash(i, 6) - 0.5) * 1.6 * ANG, r = FROM + (L - FROM) * (0.25 + 0.65 * hash(i, 8)), c: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0.8]; o.next(0.05); o.blade(c, add(c, [7 + 6 * hash(i, 1), 9 * (hash(i, 2) - 0.5), 0.5]), [0, 1, 0], 3, i % 3 ? X.weed : X.root, true); }
  return o;
}
function gush(f: number): Body {
  const o = new Body(), t = (f + 0.5) / 20;
  for (let i = 0; i < 22; i++) {
    const a = (hash(i, 2) - 0.5) * 2 * ANG * 0.95, reach = LONG * (0.25 + 0.72 * hash(i, 3)), T = 0.12 + 0.16 * hash(i, 4) + 0.1 * (reach / LONG), u = t / T; if (u > 1.25) continue;
    const r = 14 + (reach - 14) * Math.min(1, u), z = u < 1 ? 38 * (1 - u) + 26 * 4 * u * (1 - u) * 0.6 : 1, s = (3 + 4 * hash(i, 5)) * (u < 1 ? 1 : 1.3);
    o.next(0.2 * (hash(i, 6) - 0.6)); o.ball(turned(WORLD, [Math.cos(a) * r, Math.sin(a) * r, z], 30 + 60 * u, 0, a / RAD), [0, 0, 0], [s * (u < 1 ? 1.7 : 1.2), s, u < 1 ? s * 0.8 : s * 0.3], i % 5 ? X.bile : X.weed, 6, 4);
  }
  return o;
}
function rime(f: number): Body {
  const o = new Body(), t = f / 7, r = TILE * (f === 0 ? 0.55 : 1), gone = smooth((t - 0.6) / 0.4);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + 0.2 * hash(i, 1), l = r * (0.55 + 0.5 * hash(i, 2)) * (1 - gone * 0.7), s = r * 0.12 + 5 * hash(i, 3); if (hash(i, 9) < gone - 0.15) continue; o.next(0.16 * (hash(i, 4) - 0.7)); o.blade([Math.cos(a) * s, Math.sin(a) * s, 0.4], [Math.cos(a) * l, Math.sin(a) * l, 0.6 + (i % 4 === 0 ? 7 : 0) * (1 - gone)], [-Math.sin(a), Math.cos(a), 0], 7 * (1 - gone * 0.6), i % 3 ? X.rime : X.water, i % 5 === 0); }
  return o;
}
/** (the ice round his feet: what stands behind him, what stands before him; whole, splitting, in pieces) */
const ice = (front: boolean) => (f: number, v: number): Body => {
  const o = new Body(), k = [0.7, 1, 0.92, 0.5][f]; void v;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, x = Math.cos(a), y = Math.sin(a); if ((x + y > 0.15) !== front) continue; const h = (9 + 11 * hash(i, 2)) * k, r = 9 + 2 * hash(i, 3) + (f === 3 ? 5 : 0); o.next(0.12 * (hash(i, 4) - 0.7)); o.rod([[x * r, y * r, 0], [x * (r + 1.5), y * (r + 1.5), h * 0.6], [x * (r + 4 * hash(i, 5)), y * (r + 2), h]], [4.6, 3.6, 0.4], X.rime, 4); }
  return o;
};
const one = (frames: number, draw: Clip['draw'], hold?: Clip['hold'], fps = 30): Clip => ({ frames, fps, draw, one: true, hold });
export const MARKS: Record<string, Record<string, Clip>> = {
  m_golem: { smash: one(48, smash, steps([0, 1], [4, 3], [16, 10], [36, 4])), quake: one(48, quake, steps([0, 33], [33, 4])) },
  m_scorpion: { pool: one(10, pool), splash: one(10, splash, steps([0, 2])) },
  m_deer: { clump: one(36, hedge) },
  m_drowned: { slick: { frames: 9, fps: 10, draw: slick }, gush: { frames: 9, fps: 20, draw: gush }, rime: one(8, rime), iceB: one(4, ice(false)), iceF: one(4, ice(true)) },
};
