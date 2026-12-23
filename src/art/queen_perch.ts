// THE CARRION QUEEN'S PERCH in her entrance (floor 7), and what she breaks of it: her nest, great as she is, of sticks and bones; the same
// burst flat as she comes down in it; the stone that breaks off the edge; the long black feather that falls before the hero. The
// Ledge Road's own rock, sticks and bone (art/floor7.ts). Each on its floor point (`ax`, `ay`). Nothing of the game imports this file.

import { Px } from '../engine/px';
import { Scene, XYZ, toneAt } from './floor4';
import type { V3 } from './floor4';
import { add, cross, dot, mul, norm, sub } from './floor6';
import { BONE, FEATHER, LROCK, STICK } from './floor7';
import { hash } from './kit';
import { PLUMAGE } from './carrion_queen2';

/** Which way the eye is (floor4.ts EYE). */
const EYE: V3 = [1, 1, 0.8];
export type Held = { px: Px; ax: number; ay: number };
const done = (S: Scene, px: Px, ax: number, ay: number): Held => {
  S.seams();
  return { px, ax, ay };
};
function bone(S: Scene, a: V3, b: V3, r: number, id: number): void {
  S.rod(a, b, r, r * 0.85, BONE, id);
  S.ball(a, r * 1.5, BONE, id, undefined, 0.05);
  S.ball(b, r * 1.35, BONE, id, undefined, 0.05);
}

/** Her nest's half across, in this kit's lengths (40 a tile along the floor). */
const R = 62;
/** HER NEST: a great ragged ring of dead branches, ribs and long bones woven in, a skull or two; the back of it, or the front (which stands
 *  before her). `burst`: come down on, flung flat and wide. */
export function nest(half: 'back' | 'front' | 'burst'): Held {
  const W = half === 'burst' ? 420 : 280;
  const H = half === 'burst' ? 240 : 190;
  const px = new Px(W, H);
  const S = new Scene(px, W / 2, H / 2 + 10);
  const flat = half === 'burst';
  const mine = (a: number): boolean => flat || (Math.cos(a) + Math.sin(a) < 0) === (half === 'back');
  for (let i = 0; i < 230; i++) {
    const a = (i / 230) * Math.PI * 2 + hash(i, 1, 1967) * 0.3;
    if (!mine(a)) continue;
    const out = flat ? 1 + 0.55 * hash(i, 7, 1967) ** 2 : 1;
    const r = (R - 12 + hash(i, 2, 1967) * 20) * out;
    const z = flat ? 1 + (i % 3) * 1.4 : 2 + (i % 6) * 4.2 + hash(i, 3, 1967) * 3;
    const t = a + Math.PI / 2 + (hash(i, 4, 1967) - 0.5) * (flat ? 2.6 : 1.1);
    const l = 12 + hash(i, 5, 1967) * 16;
    const c: V3 = [Math.cos(a) * r, Math.sin(a) * r, z];
    const d: V3 = [Math.cos(t) * l, Math.sin(t) * l, (hash(i, 6, 1967) - 0.5) * (flat ? 1.5 : 9)];
    S.rod(sub(c, d), add(c, d), 1.7, 1.0, STICK, 1 + (i % 7));
  }
  // (ribs and long bones, stood in it; flung out when it bursts)
  for (let k = 0; k < 13; k++) {
    const a = 0.35 + (k / 13) * Math.PI * 2;
    if (!mine(a)) continue;
    const u: V3 = [Math.cos(a), Math.sin(a), 0];
    const r = flat ? R * (1.05 + 0.6 * hash(k, 1, 1968)) : R - 2;
    const base = add(mul(u, r), [0, 0, flat ? 3 : 14]);
    if (k % 4 === 1) {
      // (a skull)
      const c = add(base, [0, 0, flat ? 3 : 8]);
      S.egg(c, XYZ, [7, 6.4, 6.4], (n, w) => (Math.hypot(w[0] - c[0] - 4, w[1] - c[1] - 1) < 2.4 && n[2] < 0.55 ? '#1d1a20' : toneAt(n, BONE, 0.08)), 20 + k);
      S.egg(add(c, [5, 4, -3.4]), XYZ, [4, 3.4, 2.6], (n) => toneAt(n, BONE, 0), 40 + k);
    } else if (flat) {
      const t = hash(k, 2, 1968) * 6;
      bone(S, base, add(base, [Math.cos(t) * 26, Math.sin(t) * 26, 0]), 2, 20 + k);
    } else {
      // (a rib, curving up and in)
      let p = base;
      for (let q = 0; q < 6; q++) {
        const d = add(mul(u, 3.4 - 2.1 * q), [0, 0, 7.4 - 0.7 * q]);
        S.rod(p, add(p, d), 2.2 - 0.25 * q, 2.0 - 0.27 * q, BONE, 20 + k);
        p = add(p, d);
      }
    }
  }
  return done(S, px, W / 2, H / 2 + 10);
}

/** A PIECE OF THE EDGE broken off: the mountain's rock, split along flat faces and hard edges (never round), raw where it broke. `k` which,
 *  `r` how big. */
export function chunk(k: number, r: number): Held {
  const s = Math.ceil(r * 3.2);
  const px = new Px(s, s);
  const S = new Scene(px, s / 2, s / 2);
  // (a block cut by so many flat faces, each turned its own way and so far from its middle)
  const faces: { n: V3; d: number }[] = [];
  for (let i = 0; i < 11; i++) {
    const z = 1 - (2 * (i + 0.5)) / 11;
    const a = i * 2.4 + hash(k, i, 1971) * 1.1;
    const q = Math.sqrt(1 - z * z);
    faces.push({ n: norm([q * Math.cos(a), q * Math.sin(a), z]), d: r * (0.55 + 0.42 * hash(k, i, 1972)) });
  }
  const V = norm(EYE);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const o = S.ray(x, y);
      let near = Infinity;
      let far = -Infinity;
      let hit = -1;
      for (let i = 0; i < faces.length; i++) {
        const den = dot(faces[i].n, V);
        const num = faces[i].d - dot(faces[i].n, o);
        if (den > 1e-6) {
          if (num / den < near) {
            near = num / den;
            hit = i;
          }
        } else if (den < -1e-6) far = Math.max(far, num / den);
        else if (num < 0) near = -Infinity;
      }
      if (hit < 0 || near <= far) continue;
      const w = add(o, mul(V, near));
      const g = hash(Math.floor((w[0] + w[2]) / 3), Math.floor((w[1] - w[2]) / 2), 1973 + k);
      S.put(x, y, near, toneAt(faces[hit].n, LROCK, g > 0.88 ? 0.3 : g < 0.12 ? -0.3 : 0.02), hit + 1);
    }
  }
  return done(S, px, s / 2, s / 2);
}

/** THE FEATHER: long as the hero's arm and more, black, its sheen violet; lying, or turning in the air (`tilt`, degrees up; `turn`, round). */
export function feather(len: number, turn: number, tilt: number): Held {
  const s = Math.ceil(len * 2.4);
  const px = new Px(s, s);
  const S = new Scene(px, s / 2, s / 2);
  const T = (tilt * Math.PI) / 180;
  const A = norm([Math.cos(turn) * Math.cos(T), Math.sin(turn) * Math.cos(T), Math.sin(T)]);
  const B = norm(cross([0, 0, 1], A));
  const C = norm(cross(A, B));
  const wide = len * 0.24;
  S.egg([0, 0, 1.5], [A, B, C], [len, wide, 0.8], (n, w) => {
    const q = sub(w, [0, 0, 1.5]);
    const along = dot(q, A) / len;
    const across = dot(q, B) / wide;
    if (Math.abs(across) < 0.13) return along < -0.72 ? BONE[3] : FEATHER[4];
    if (along < -0.72) return null;
    if (along > 0.1 && Math.abs(((along * 7 + across * 0.6) % 1) - 0.5) < 0.07) return null;
    return Math.abs(across) > 0.8 ? PLUMAGE[3] : PLUMAGE[across < 0 ? 2 : 1];
  }, 1);
  return done(S, px, s / 2, s / 2);
}

/** THE DUST she drives off her perch: billows rolling out along the rock from under her, `k` (0 to 1) through its going. `near`: what rolls
 *  toward the eye, before her; else what is behind her. */
const DUST: readonly string[] = ['#575064', '#6c6476', '#837a88', '#9c929c', '#b8adb0'];
/** A smooth noise, 0 to 1. */
function vn(x: number, y: number, s: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = (t: number): number => t * t * (3 - 2 * t);
  const u = f(x - i);
  const v = f(y - j);
  const a = hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u;
  const b = hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u;
  return a * (1 - v) + b * v;
}
export function dust(near: boolean, k: number): Held {
  const W = 1200;
  const H = 480;
  const ax = 600;
  const ay = 250;
  const px = new Px(W, H);
  const lead = 130 + 230 * Math.sqrt(k);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // (sheets of it one behind another, each a ring of the floor with the dust stood up on it: the nearest that is there is seen)
      const dx = (x - ax) / 2;
      const X = Math.floor(dx) * 2;
      const Y = Math.floor((y - ay) / 2) * 2;
      let c: string | null = null;
      for (let q = 0; q < 26 && !c; q++) {
        const up = q * 3.2;
        const fy = (Y + up) * 2;
        if (fy > 0 !== near) continue;
        const r = Math.hypot(X, fy);
        if (r < 40 || r > lead * 1.25) continue;
        const a = Math.atan2(X, fy); // (its seam straight behind her)
        // (driven out in jets: long along its way, narrow across it)
        const jet = vn(a * 5.5 + 20, r / 190, 1991);
        const body = 0.62 * jet + 0.38 * vn(a * 17 + 60, r / 46 - up / 22, 1992);
        const high = (16 + 74 * (r / lead) ** 1.5) * (0.35 + 1.1 * jet);
        const edge = Math.max(0, 1 - Math.abs(r / lead - 0.78) / 0.5) * (1 - up / high);
        if (up > high || body * edge < 0.23) continue;
        const t = 1.0 + 3.6 * (up / high) * 0.75 + 2.4 * (vn(a * 26, r / 24 - up / 11, 1993) - 0.5) + (X < 0 ? 0.35 : -0.25);
        c = DUST[Math.max(0, Math.min(4, Math.round(t)))];
      }
      if (c) px.set(x, y, c);
    }
  }
  return { px, ax, ay };
}
