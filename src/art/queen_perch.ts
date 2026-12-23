// WHAT THE CARRION QUEEN BREAKS OF HER PERCH in her entrance (floor 7; the nest and the bones are the place's own): the rock cracked
// under her; the stone that breaks off the edge; the long black feather that falls before the hero. The
// Ledge Road's own rock and bone (art/floor7.ts). Each on its floor point (`ax`, `ay`). Nothing of the game imports this file.

import { Px } from '../engine/px';
import { Scene, toneAt } from './floor4';
import type { V3 } from './floor4';
import { add, dot, mul, norm } from './floor6';
import { BONE, FEATHER, LROCK } from './floor7';
import { hash } from './kit';
import { PLUMAGE, UNDER } from './carrion_queen2';

/** Which way the eye is (floor4.ts EYE). */
const EYE: V3 = [1, 1, 0.8];
export type Held = { px: Px; ax: number; ay: number };
const done = (S: Scene, px: Px, ax: number, ay: number): Held => {
  S.seams();
  return { px, ax, ay };
};
/** THE ROCK CRACKED under her where she comes down: great cracks run out from her talons, split and split again, their lips lit on one side. */
export function cracks(): Held {
  const W = 640;
  const H = 330;
  const px = new Px(W, H);
  const dotAt = (x: number, y: number, w: number): void => {
    const X = 2 * Math.round((W / 2 + (x - y) * 0.8) / 2);
    const Y = 2 * Math.round((H / 2 + (x + y) * 0.4) / 2);
    for (let b = 0; b < w; b++) for (let a = -w; a < w; a++) px.set(X + a, Y + b, '#1b1624');
    for (let a = -w; a < w; a++) if (px.d[((Y + w) * W + X + a) * 4 + 3] === 0) px.set(X + a, Y + w, '#b8adb0');
  };
  const run = (x: number, y: number, a: number, len: number, w: number, s: number): void => {
    let q = a;
    for (let k = 0; k < len; k += 1.2) {
      if (Math.floor(k / 9) !== Math.floor((k - 1.2) / 9)) q = a + (hash(Math.floor(k / 9), s, 1995) - 0.5) * 1.5;
      x += Math.cos(q) * 1.2;
      y += Math.sin(q) * 1.2;
      dotAt(x, y, Math.max(1, Math.round(w * (1 - k / len))));
      if (w > 1.6 && Math.floor(k / 34) !== Math.floor((k - 1.2) / 34) && k > 20) run(x, y, a + (hash(Math.floor(k), s, 1996) > 0.5 ? 0.8 : -0.8), len * 0.4, w * 0.5, s * 7 + Math.floor(k));
    }
  };
  for (let i = 0; i < 9; i++) run(Math.cos(i * 0.7) * 16, Math.sin(i * 0.7) * 16, i * 0.7 + hash(i, 1, 1997) * 0.4, 90 + 95 * hash(i, 2, 1997), 4.4, i + 1);
  return { px, ax: W / 2, ay: H / 2 };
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

/**
 * ONE OF HER FEATHERS, flat to the eye: a bowed quill, bare at its foot; a broad vane one side and a narrow the other, combed toward its tip,
 * torn open in two or three places; black, its edge catching the light. `len` its length, dots; `turn` which way it points, `bow` how much it
 * is bent, `flat` how much of its breadth is seen (1 all); `silver`: its underside, as her flight feathers are from below.
 */
export function feather(len: number, turn: number, bow = 0.12, flat = 1, silver = false): Held {
  const vane = silver ? UNDER : PLUMAGE;
  const s = Math.ceil(len * 1.5);
  const px = new Px(s, s);
  const c = Math.cos(turn);
  const sn = Math.sin(turn);
  for (let y = 0; y < s; y += 2) {
    for (let x = 0; x < s; x += 2) {
      const X = x + 1 - s / 2;
      const Y = y + 1 - s / 2;
      const u = (X * c + Y * sn) / len + 0.5;
      if (u < 0 || u > 1) continue;
      const v = ((-X * sn + Y * c) / len - bow * Math.sin(Math.PI * u) + bow * 0.6) / flat;
      const q = Math.max(0, (u - 0.16) / 0.84);
      const wide = (v < 0 ? 0.085 : 0.14) * Math.min(1, q * 5) ** 0.6 * Math.sqrt(Math.max(0, 1 - q ** 5)) * (1 - 0.25 * q);
      const quill = Math.max(0.9 / len, 0.013 * (1 - 0.7 * u));
      let col: string | null = null;
      if (Math.abs(v) < quill) col = u < 0.3 ? BONE[3] : FEATHER[4];
      else if (q > 0 && Math.abs(v) < wide) {
        // (its barbs lie toward its tip; where two let go of each other, it is torn open)
        const comb = u - Math.abs(v) * 0.9;
        const k = Math.floor(comb * 26);
        const torn = len > 115 && hash(k, v < 0 ? 1 : 2, Math.round(len) + 1998) > 0.9 && Math.abs(v) > wide * 0.35;
        if (!torn) col = Math.abs(v) > wide - 2.4 / len ? vane[4] : vane[(v < 0 ? 3 : 2) - (hash(k, 3, 1999) > 0.6 ? 1 : 0)];
      }
      if (col) for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) px.set(x + a, y + b, col);
    }
  }
  return { px, ax: s / 2, ay: s / 2 };
}

/** THE DUST she drives off her perch: billows rolling out along the rock from under her, `k` (0 to 1) through its going. `near`: what rolls
 *  toward the eye, before her; else what is behind her. */
const DUST: readonly string[] = ['#6f6570', '#8d8289', '#ab9f9f', '#c6bab5', '#ddd2ca'];
export function dust(near: boolean, k: number): Held {
  const px = new Px(1200, 480);
  const S = new Scene(px, 600, 250);
  const V = norm(EYE);
  const lead = 90 + 210 * Math.sqrt(k);
  let id = 1;
  // (driven out in jets: small and thick by her, blown up and thin at their heads, the heads curling up off the rock)
  for (let j = 0; j < 34; j++) {
    const a = ((j + 0.7 * hash(j, 1, 1980)) / 34) * Math.PI * 2;
    if (Math.cos(a) + Math.sin(a) > 0 !== near) continue;
    // (none straight at the eye: her talons on the stone, and the cracks under them, are to be seen)
    if (near && Math.abs(a - Math.PI / 4) < 0.62) continue;
    if (near && hash(j, 3, 1980) < 0.2) continue;
    const far = lead * (near ? 0.9 : 1) * (0.6 + 0.55 * hash(j, 2, 1980));
    for (let i = 0; i < 15; i++) {
      const u = 0.42 + 0.58 * (i / 14);
      // (thinning as it goes: driven out, it comes apart)
      if (hash(j, i, 1981) < 0.18 + 0.75 * Math.max(0, k - 0.45)) continue;
      const r = far * u;
      const m = (4 + 17 * u * u) * (0.65 + 0.6 * hash(j, i, 1982));
      const b = a + (hash(j, i, 1983) - 0.5) * 0.17;
      const c: V3 = [Math.cos(b) * r, Math.sin(b) * r, m * 0.5 + 34 * u ** 3 * hash(j, i, 1984)];
      S.egg(c, [[Math.cos(b), Math.sin(b), 0], [-Math.sin(b), Math.cos(b), 0], [0, 0, 1]], [m * 1.35, m, m * 0.9], (n, w) => {
        const g = hash(Math.floor((w[0] - w[1]) / 2.5), Math.floor((w[0] + w[1] - 2 * w[2]) / 2.5), 1985);
        const e = dot(n, V);
        return e < 0.5 + 0.45 * k && g > e * (1.5 - 0.75 * k) ? null : toneAt(n, DUST as never, -0.12 + 0.22 * (g - 0.5) + 0.25 * u - 0.12);
      }, id++);
    }
  }
  return { px, ax: 600, ay: 250 };
}
