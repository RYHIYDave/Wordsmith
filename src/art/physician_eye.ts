// THE PHYSICIAN'S ENTRANCE (floor 14), THE EXAMINATION: THE GREAT MOMENT. He has bent into the light, his brass lens before his face, and THE
// EYE BEHIND IT FILLS THE GLASS. A picture of its own, shown two of the phone's dots to one of its own, edge to edge: his hat's brim, his
// bone beak, the brass ring in his black glove, and the eye. His own things (art/physician.ts): the mask, its goggles, the hat, the glove;
// the lens of his Diagnosis (art/physician_action.ts). Nothing of the game imports this file.
//
// TWO LAYERS, so that nothing is painted twice: `paintFace`, him and the ring and nothing in the glass (one picture); `paintEye`, what is
// in the glass (a picture for each moment of the blink and of its finding you).
// The face is carved, not drawn flat: solids marched from the eye (x right, y up, z toward us, one length a dot), lit from the upper left by
// the theatre's lamp, laid down in the steps of his ramps with the style's dark seam wherever one thing ends in front of another.

import { Px } from '../engine/px';
import { hash } from './kit';

type V3 = readonly [number, number, number];
export const EYE_W = 760;
export const EYE_H = 360;
/** The middle of the glass on the picture, and the glass's half-width. */
export const GLASS_AT = { x: 474, y: 186, r: 100 } as const;
const CX = EYE_W / 2;
const CY = EYE_H / 2;
const EYE_Z = 980;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => {
  const k = cl((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
type RGB = readonly [number, number, number];
const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ramp = (...h: string[]): RGB[] => h.map(rgb);
const mixc = (a: RGB, b: RGB, k: number): RGB => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// his own ramps (art/physician.ts, physician_action.ts), with the steps between that a picture this close has room for
const BONE = ramp('#2b2723', '#474139', '#67604f', '#8d8572', '#b4ae9f', '#cfc8b7', '#e2dccb', '#f2eddf');
const FELT = ramp('#060609', '#0c0c10', '#16161c', '#22222a', '#2f3038', '#3e4048', '#535660', '#6a6e79');
const WAX = ramp('#060609', '#0c0d10', '#16181d', '#262a30', '#3c424a', '#565d68', '#737b87', '#8f97a3');
const GLOVE = ramp('#080707', '#110f0f', '#1d1918', '#2a2523', '#3e3633', '#574c47', '#75675f', '#94847a');
const BRASS = ramp('#1f1508', '#38280f', '#5a4218', '#86622c', '#b0853c', '#d0a656', '#ecca7c', '#fff0be');
const PINK = ramp('#2a0618', '#5a0d30', '#96164a', '#d42a68', '#ff4f8a', '#ff8a6a', '#ffc06a', '#ffe9b0');
const INK: RGB = rgb('#0e0c24');

// =============================================================================================
// THE SOLIDS

interface Solid {
  readonly id: number;
  readonly part: number;
  readonly d: (p: V3) => number;
  readonly mat: RGB[];
  /** What is on it at a point: a step or so up or down its ramp, or a colour of its own. */
  readonly on?: (p: V3, n: V3) => number | RGB;
  readonly shine?: number;
}
const roundCone = (a: V3, b: V3, ra: number, rb: number) => {
  const ab = sub(b, a);
  const L2 = dot(ab, ab);
  return (p: V3): number => {
    const h = cl(dot(sub(p, a), ab) / L2);
    return len(sub(p, add(a, mul(ab, h)))) - mix(ra, rb, h);
  };
};
/** A curved horn, round a smooth curve, its half-width as `rad` has it along (0 to 1). */
const horn = (P0: V3, P1: V3, P2: V3, rad: (k: number) => number) => {
  const pt = (k: number): V3 => add(add(mul(P0, (1 - k) ** 2), mul(P1, 2 * k * (1 - k))), mul(P2, k * k));
  const N = 8;
  const c = Array.from({ length: N + 1 }, (_, i) => pt(i / N));
  const mid = mul(add(P0, P2), 0.5);
  const far = Math.max(len(sub(P0, mid)), len(sub(P1, mid)));
  const along = (p: V3): { d: number; k: number } => {
    // (a long way off: near enough)
    const off = len(sub(p, mid)) - far - rad(0);
    if (off > 60) return { d: off, k: 0 };
    let k = 0;
    let best = Infinity;
    for (let i = 0; i <= N; i++) {
      const q = len(sub(p, c[i]));
      if (q < best) {
        best = q;
        k = i / N;
      }
    }
    for (let s = 0.5 / N; s > 0.002; s *= 0.5) {
      const a = Math.max(0, k - s);
      const b = Math.min(1, k + s);
      const da = len(sub(p, pt(a)));
      const db = len(sub(p, pt(b)));
      if (da < best && da <= db) {
        best = da;
        k = a;
      } else if (db < best) {
        best = db;
        k = b;
      }
    }
    return { d: best - rad(k), k };
  };
  return { along, pt };
};
const ellipsoid = (c: V3, r: V3, tip = 0) => {
  const cs = Math.cos(tip);
  const sn = Math.sin(tip);
  return (p0: V3): number => {
    const q = sub(p0, c);
    const p: V3 = [q[0], q[1] * cs - q[2] * sn, q[1] * sn + q[2] * cs];
    const k0 = Math.hypot(p[0] / r[0], p[1] / r[1], p[2] / r[2]);
    const k1 = Math.hypot(p[0] / r[0] ** 2, p[1] / r[1] ** 2, p[2] / r[2] ** 2);
    return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
  };
};
/** A ring round `c`, its hole looking along `n`. */
const torus = (c: V3, n: V3, R: number, r: number) => (p: V3): number => {
  const q = sub(p, c);
  const h = dot(q, n);
  return Math.hypot(Math.sqrt(Math.max(0, dot(q, q) - h * h)) - R, h) - r;
};
const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** A point of the solids that is seen at (x, y) of the picture at the depth z. */
const seenAt = (x: number, y: number, z: number): V3 => {
  const k = (EYE_Z - z) / EYE_Z;
  return [(x - CX) * k, (CY - y) * k, z];
};

const LENS_Z = 190;
const LENS_C = seenAt(GLASS_AT.x, GLASS_AT.y, LENS_Z);
const LENS_K = (EYE_Z - LENS_Z) / EYE_Z;
const LENS_R = (GLASS_AT.r + 7) * LENS_K;

function solids(): Solid[] {
  const S: Solid[] = [];
  // THE HOOD, black round the mask; THE CAPE on his shoulders under it, out past both edges
  S.push({ id: 1, part: 1, d: ellipsoid([0, 6, -96], [212, 200, 120]), mat: FELT, on: (p) => (Math.sin(p[0] * 0.045 + p[1] * 0.02) > 0.86 ? -1 : 0) });
  S.push({ id: 2, part: 2, d: ellipsoid([0, -290, -130], [560, 200, 170]), mat: WAX, on: (p) => 0.9 * Math.sin(p[0] * 0.05 + 0.4 * Math.sin(p[1] * 0.03)) - 0.4 });
  // THE MASK of bone, its brow, its cheeks; THE BEAK out of the middle of it, long, down and to our left and toward us
  const face = ellipsoid([0, 10, -20], [158, 150, 92]);
  const brow = roundCone([-128, 88, 18], [128, 88, 18], 26, 26);
  const beak = horn([-30, 18, 40], [-104, 4, 236], [-226, -118, 330], (k) => mix(66, 9, k ** 0.86));
  S.push({
    id: 3,
    part: 3,
    d: (p) => smin(smin(face(p), brow(p), 26), beak.along(p).d, 34),
    mat: BONE,
    shine: 0.35,
    on: (p, n) => {
      const { d, k } = beak.along(p);
      let s = 0;
      if (d < 3 && k > 0.09) {
        // (the beak: the seam along it, laced; its breathing holes; the horn darker toward its point, its growth lines)
        const T = norm(sub(beak.pt(Math.min(1, k + 0.02)), beak.pt(Math.max(0, k - 0.02))));
        const out0: V3 = [0.18, 0.62, 0.76];
        const s0 = norm(sub(out0, mul(T, dot(out0, T))));
        const s1: V3 = [T[1] * s0[2] - T[2] * s0[1], T[2] * s0[0] - T[0] * s0[2], T[0] * s0[1] - T[1] * s0[0]];
        const u = Math.atan2(dot(n, s1), dot(n, s0));
        const r = mix(66, 9, k ** 0.86);
        if (Math.abs(u) * r < 1.6) s -= 3.4;
        const lace = (k * 15) % 1;
        if (Math.abs(u) < 0.26 && k > 0.12 && k < 0.92) {
          if (lace < 0.2) s -= 2.4;
          else if (lace < 0.32) s += 1.5;
        }
        for (const [kh, uh] of [[0.36, 0.95], [0.45, 0.95], [0.54, 0.95]]) if (Math.hypot((k - kh) / 0.028, (Math.abs(u) - uh) / 0.2) < 1) s -= 4;
        s -= 1.1 * sm(0.66, 1, k);
        if (Math.sin(k * 74 + 0.8 * Math.cos(u * 2)) > 0.93) s -= 0.7;
      } else {
        // (the mask: a crack or two, its grain, a line of rivets along the brow)
        const a = p[0] + 16 * Math.sin(p[1] * 0.07) + 7 * Math.sin(p[1] * 0.21);
        if (Math.abs(a + 139 - p[1] * 0.12) < 1.3 && p[1] < 70) s -= 2.6;
        const e = Math.abs(p[1] - 52 + 0.1 * p[0] + 5 * Math.sin(p[0] * 0.09));
        if (e < 1.1 && p[0] > -40 && p[0] < 30) s -= 1.6;
        s += 0.9;
      }
      // (the hat's own shadow across the brow)
      s -= 2.6 * sm(74, 122, p[1] + 0.1 * n[1]);
      return s;
    },
  });
  // THE OTHER GOGGLE, left of the beak: its brass rim, its rivets; the glass burning low in it
  const G: V3 = [-116, 62, 72];
  const Gn = norm([-0.34, 0.12, 1]);
  S.push({ id: 4, part: 4, d: torus(G, Gn, 37, 8.5), mat: BRASS, shine: 0.9 });
  S.push({
    id: 5,
    part: 5,
    d: ellipsoid(add(G, mul(Gn, -8)), [35, 35, 15]),
    mat: PINK,
    on: (p) => {
      const q = sub(p, G);
      const r = Math.hypot(q[0], q[1]);
      if (Math.hypot(q[0] + 13, q[1] - 15) < 6.5 || Math.hypot(q[0] - 14, q[1] + 13) < 3) return [255, 238, 214];
      if (r < 9) return PINK[1];
      return PINK[r < 15 ? 5 : r < 22 ? 4 : r < 29 ? 3 : 2];
    },
  });
  // (the rim of the goggle the lens is held before: what of it shows past the ring)
  // THE HAT, its brim down over the brow from edge to edge, its band and its crown over it
  S.push({ id: 6, part: 6, d: ellipsoid([0, 142, 24], [366, 15, 236], 0.24), mat: FELT, shine: 0.25, on: (p) => 2.2 + 0.4 * Math.sin(p[0] * 0.021 + 1) });
  S.push({ id: 7, part: 7, d: ellipsoid([0, 196, -20], [176, 74, 128]), mat: FELT, on: (p) => (p[1] < 181 ? -1.4 : 0.6) });
  // THE BRASS RING, and its ferrule and handle down to his hand
  const ln: V3 = norm([-0.02, 0.0, 1]);
  const way = norm([0.62, -0.78, 0.05]);
  const ring = torus(LENS_C, ln, LENS_R, 9.5);
  const lip = torus(add(LENS_C, [0, 0, 6]), ln, LENS_R - 9, 3.4);
  S.push({
    id: 8,
    part: 8,
    d: (p) => Math.min(ring(p), lip(p)),
    mat: BRASS,
    shine: 1,
    on: (p) => {
      const q = sub(p, LENS_C);
      const a = Math.atan2(q[1], q[0]);
      const r = Math.hypot(q[0], q[1]);
      // (milled round its outer edge)
      return r > LENS_R + 4.5 && Math.sin(a * 150) > 0.2 ? -1.6 : 0;
    },
  });
  const h0 = add(LENS_C, mul(way, LENS_R + 6));
  const h1 = add(h0, mul(way, 24));
  const h2 = add(h1, mul(way, 130));
  S.push({ id: 9, part: 8, d: (p) => Math.min(roundCone(h0, h1, 11, 8.5)(p), roundCone(add(h1, mul(way, -3)), add(h1, mul(way, 1)), 13, 13)(p)), mat: BRASS, shine: 1 });
  S.push({ id: 10, part: 10, d: roundCone(h1, h2, 9, 11), mat: GLOVE, shine: 0.6 });
  // HIS BLACK GLOVE closed round it: the back of the hand behind, four fingers over it, the thumb up along it toward the ring
  const across = norm([0.78, 0.62, 0]);
  const palm = add(add(h1, mul(way, 62)), [12, 6, -28]);
  S.push({ id: 11, part: 11, d: (p) => smin(ellipsoid(palm, [50, 46, 26])(p), roundCone(add(palm, [18, -20, -10]), add(palm, [96, -112, -40]), 36, 44)(p), 20), mat: GLOVE, shine: 0.5, on: (p) => (Math.sin((p[0] - p[1]) * 0.09) > 0.9 ? -1 : 0) });
  for (let i = 0; i < 4; i++) {
    const b = add(h1, mul(way, 24 + i * 21));
    const k0 = add(add(b, mul(across, 33 - i * 2)), [0, 0, -8]);
    const k1 = add(add(b, mul(across, 13)), [0, 0, 19]);
    const k2 = add(add(b, mul(across, -13)), [2, -2, 13]);
    const r = 11.8 - i * 0.7;
    S.push({ id: 12 + i, part: 12 + i, d: (p) => smin(roundCone(k0, k1, r + 1, r)(p), roundCone(k1, k2, r, r - 2)(p), 5), mat: GLOVE, shine: 0.7, on: (p) => (Math.abs(len(sub(p, k1)) - r - 1.2) < 0.7 ? 0 : 0) });
  }
  return S;
}

// =============================================================================================
// HIM, AND THE RING

/** THE BOARDS BEHIND THE HERO in the ring: the theatre's oak, as close as the lens has it, sawdust in the seams, lit in the middle. */
export const BOARDS = { w: 212, h: 212 } as const;
const PLANK = ramp('#171114', '#251a19', '#33241e', '#443026', '#553d2f', '#674c3a');
export function paintBoards(): Px {
  const out = new Px(BOARDS.w, BOARDS.h);
  for (let y = 0; y < BOARDS.h; y++)
    for (let x = 0; x < BOARDS.w; x++) {
      const X = x + 0.5 - BOARDS.w / 2;
      const Y = y + 0.5 - BOARDS.h / 2;
      const r = Math.hypot(X, Y);
      if (r > 106) continue;
      const v = Y - X * 0.5 + 400;
      const n = Math.floor(v / 23);
      const e = v - n * 23;
      const along = X + 0.5 * Y + 47 * n;
      let t = 3.5 + (hash(n, 3, 9) - 0.5) * 1.1 - 2.3 * sm(30, 106, r) + 0.5 * Math.sin(v * 1.9 + 2 * Math.sin(along * 0.03)) * (hash(x >> 2, y >> 1, 4) < 0.5 ? 1 : 0.3);
      if (e < 2 || Math.abs(((along % 130) + 130) % 130) < 1.6) t = 0.4;
      else if (e < 3.4) t += 0.8;
      let c = PLANK[Math.floor(cl(t + (hash(x, y, 2) - 0.5) * 0.3, 0, 5))];
      if (hash(x >> 1, y, 77) < 0.035 * (1 - r / 130)) c = rgb('#8c7a50');
      out.d.set([c[0], c[1], c[2], 255], (y * BOARDS.w + x) * 4);
    }
  return out;
}

const L1 = norm([-0.5, 0.72, 0.62]);
const BACKL = norm([0.86, 0.25, -0.34]);

const HAND: V3 = add(LENS_C, [120, -140, -10]);
/** Him bent into the light, the brass ring before his face, nothing in the glass (that is `paintEye`'s): everything outside him empty. */
export function paintFace(): Px {
  const S = solids();
  const W = EYE_W;
  const H = EYE_H;
  const ids = new Int16Array(W * H).fill(-1);
  const zs = new Float32Array(W * H).fill(-1e9);
  const cols = new Float32Array(W * H * 3);
  const field = (p: V3): { d: number; s: Solid } => {
    let best = Infinity;
    let who = S[0];
    for (const s of S) {
      // (the hand's parts, a long way off)
      if (s.id >= 9 && len(sub(p, HAND)) - 210 > best) continue;
      const d = s.d(p);
      if (d < best) {
        best = d;
        who = s;
      }
    }
    return { d: best, s: who };
  };
  const shade = (p: V3, s: Solid): RGB => {
    const e = 0.7;
    const n = norm([s.d(add(p, [e, 0, 0])) - s.d(add(p, [-e, 0, 0])), s.d(add(p, [0, e, 0])) - s.d(add(p, [0, -e, 0])), s.d(add(p, [0, 0, e])) - s.d(add(p, [0, 0, -e]))]);
    // (what stands between it and the lamp, softly; and what crowds it)
    let sh = 1;
    for (let t = 6; t < 210; ) {
      const h = field(add(p, mul(L1, t))).d;
      sh = Math.min(sh, 0.5 + (0.5 * h) / (0.11 * t));
      if (sh <= 0) break;
      t += cl(h, 6, 34);
    }
    sh = sm(0, 1, sh);
    let ao = 0;
    for (const h of [7, 18, 34]) ao += cl((h - field(add(p, mul(n, h))).d) / h) / 3;
    const dif = Math.max(0, dot(n, L1));
    const view = norm(sub([0, 0, EYE_Z], p));
    const half = norm(add(L1, view));
    const spec = Math.max(0, dot(n, half)) ** (s.shine && s.shine > 0.8 ? 26 : 14) * (s.shine ?? 0.1);
    const back = Math.max(0, dot(n, BACKL)) ** 1.6;
    let v = 1.1 + 5.0 * dif * mix(0.22, 1, sh) + 0.9 * (0.5 + 0.5 * n[1]) - 1.7 * ao + 3.6 * spec * sh + 1.0 * back;
    const on = s.on?.(p, n) ?? 0;
    if (typeof on !== 'number') return on;
    v += on;
    // (his ramp's steps, the edge between two of them a little broken)
    const q = cl(Math.floor(v + (hash(Math.round(p[0]), Math.round(p[1]), 7) - 0.5) * 0.34), 0, s.mat.length - 1);
    let c = s.mat[q];
    // (the enemy's pink off his own fire along his far edge)
    if (back > 0.35 && s.mat !== BRASS) c = mixc(c, PINK[3], 0.32 * cl((back - 0.35) * 2));
    return c;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dir = norm([x + 0.5 - CX, CY - y - 0.5, -EYE_Z]);
      let t = 480;
      for (let i = 0; i < 110 && t < 1500; i++) {
        const p = add([0, 0, EYE_Z], mul(dir, t));
        const { d, s } = field(p);
        if (d < 0.35) {
          const k = y * W + x;
          ids[k] = s.part;
          zs[k] = p[2];
          const c = shade(p, s);
          cols[k * 3] = c[0];
          cols[k * 3 + 1] = c[1];
          cols[k * 3 + 2] = c[2];
          break;
        }
        t += Math.max(0.3, d * 0.86);
      }
    }
  const out = new Px(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (ids[k] < 0) continue;
      // (nothing in the glass)
      if (Math.hypot(x + 0.5 - GLASS_AT.x, y + 0.5 - GLASS_AT.y) < GLASS_AT.r - 6 && ids[k] !== 8) continue;
      let seam = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
        const xx = x + dx;
        const yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = yy * W + xx;
        if (ids[j] !== ids[k] && zs[j] > zs[k] + 1) seam = true;
      }
      out.d.set(seam ? [...INK, 255] : [cols[k * 3], cols[k * 3 + 1], cols[k * 3 + 2], 255], k * 4);
    }
  return out;
}

// =============================================================================================
// THE EYE

export interface EyeSay {
  /** How open it is: 1, wide awake; 0 shut. */
  readonly open: number;
  /** Where it looks: across and up, of the glass's half-width (0, 0: straight at you). */
  readonly look: readonly [number, number];
  /** How wide the pupil is (1: in the dark; 0.6: having found you). */
  readonly pupil: number;
}
const LID = ramp('#1a0f16', '#2e1c25', '#4a303a', '#6d4b52', '#8f6a6b', '#b08c86', '#cbaaa0', '#e0c6b8');
const WHITE = ramp('#4c3a48', '#7a6470', '#a8949a', '#cfc0bd', '#e8ddd3', '#f7f1e6', '#fffdf6');

/** The eye as the lens has it: a square picture as wide as the glass; the lids and the dark of the goggle round them. */
export function paintEye(q: EyeSay): Px {
  const R = GLASS_AT.r;
  const N = 2 * R;
  const out = new Px(N, N);
  // the lids' edges at x (-1 to 1): the inner corner toward the beak (left), a little lower than the outer
  const upper = (x: number): number => mix(-0.36 * (1 - x * x) - 0.06, 0.69 * Math.max(0, 1 - Math.abs((x + 0.04) / 1.04) ** 2.4) - 0.03 * x, q.open);
  const lower = (x: number): number => mix(-0.34 * (1 - x * x) - 0.05, -0.62 * Math.max(0, 1 - Math.abs((x - 0.05) / 1.03) ** 2.2), q.open);
  const ix = q.look[0];
  const iy = q.look[1];
  const IR = 0.45;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const X = (i + 0.5 - R) / R;
      const Y = -(j + 0.5 - R) / R;
      const rr = Math.hypot(X, Y);
      if (rr > 1.01) continue;
      // (the glass is thick: what is near its edge is drawn out)
      const b = 1 - 0.13 * rr ** 4;
      const x = X * b;
      const y = Y * b;
      const up = upper(x);
      const lo = lower(x);
      const grit = (hash(i, j, 31) - 0.5) * 0.4;
      let c: RGB;
      if (y > up || y < lo) {
        // THE LIDS: thin, grey, creased, reddened at the edge; the wet line along the lower one
        const top = y > up;
        const e = top ? y - up : lo - y;
        const crease = top ? up + mix(0.32, 0.17, q.open) - y : 0;
        let v = top ? 4.4 - 3.2 * e - 0.9 * (x + 0.2) : 5.0 - 2.8 * e - 0.8 * x;
        if (top && Math.abs(crease) < 0.017) v -= 2.4;
        if (top && crease > 0.017 && crease < 0.05) v += 0.8;
        if (!top && Math.abs(Math.sin(e * 23 + 1.3 * x * x)) < 0.16 && e > 0.09) v -= 1.0;
        if (top && q.open < 0.6 && Math.abs(Math.sin(x * 17 + y * 5)) < 0.1) v -= 0.6;
        c = LID[Math.floor(cl(v + grit, 0, 7))];
        if (e < 0.05) c = mixc(c, rgb('#b8465c'), 0.55);
        if (!top && e < 0.022 && q.open > 0.2) c = hash(i >> 1, 3, 5) < 0.4 ? WHITE[6] : rgb('#e79aa0');
        if (top && e < 0.02) c = rgb('#1c0c16');
      } else {
        // THE BALL: white, round, wet, its red threads running in from both corners
        const nz = Math.sqrt(Math.max(0, 1 - (x * x + y * y) * 0.72));
        let v = 1.0 + 5.2 * cl(0.7 * nz - 0.24 * x + 0.3 * y + 0.12) - 1.9 * sm(0.2, 0, up - y) - 0.8 * sm(0.12, 0, y - lo);
        v += grit;
        c = WHITE[Math.floor(cl(v, 0, 6))];
        const dx = x - ix;
        const dy = y - iy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        if (r > IR) {
          for (const [s, y0, w, ph, l] of [[-1, 0.1, 5, 0, 0.42], [-1, -0.14, 6, 2, 0.5], [-1, 0.32, 5, 4, 0.3], [-1, -0.36, 7, 1, 0.34], [1, 0.06, 5, 3, 0.42], [1, -0.22, 6, 5, 0.46], [1, 0.3, 5, 1.4, 0.36], [1, -0.44, 6, 2.2, 0.3]] as const) {
            const u = 1 - s * x; // 0 at the corner
            if (u > l) continue;
            const yy = y0 * (1 - 0.4 * u) + 0.03 * Math.sin(u * w * 2.4 + ph) + 0.012 * Math.sin(u * 23 + ph);
            const thick = 0.014 * (1 - u / l) + 0.004;
            const fork = yy + 0.35 * Math.max(0, u - l * 0.45);
            if (Math.abs(y - yy) < thick || (u > l * 0.45 && Math.abs(y - fork) < thick)) c = mixc(c, rgb('#c22b4c'), 0.75);
          }
          c = mixc(c, rgb('#d8707c'), 0.5 * sm(0.72, 1, Math.abs(x)));
          // (the wet pink corner by the beak)
          if (Math.hypot((x + 0.95) / 0.2, (y + 0.03) / 0.16) < 1) c = mixc(rgb('#e08890'), rgb('#ffd8d0'), hash(i >> 1, j >> 1, 8) < 0.2 ? 0.8 : 0);
        } else {
          // THE IRIS: the enemy's pink burning to gold at the pupil, its threads, its dark rim; THE PUPIL
          const P = 0.21 * q.pupil;
          const k = (r - P) / (IR - P);
          const th = Math.sin(a * 46 + 3 * Math.sin(a * 7)) * 0.5 + Math.sin(a * 83 + 9 * k) * 0.35;
          const crown = 0.34 + 0.05 * Math.sin(a * 21) + 0.04 * Math.sin(a * 13 + 1);
          let w = k < crown ? 6.7 - 3.0 * (k / crown) : 4.3 - 1.3 * k;
          w += th * 0.95 - 1.3 * sm(0.14, 0, up - y);
          // (the light through it, gathered low on the far side of the lamp)
          w += 1.3 * sm(0.55, 1, Math.cos(a + 1.0)) * sm(0.2, 0.7, k);
          c = PINK[Math.floor(cl(w + grit, 1, 7))];
          if (k > 0.86) c = mixc(c, rgb('#22061a'), sm(0.84, 0.97, k) * 0.92);
          if (r < P) c = r > P - 0.02 ? PINK[1] : rgb('#08030c');
        }
        // (the upper lid's shadow, and its lashes' in the wet)
        // THE LAMP IN THE WET OF IT: its shade and the bars of its cage; a small one opposite
        const hx = dx + 0.19;
        const hy = dy - 0.22;
        if (Math.hypot(hx / 0.125, hy / 0.15) < 1) c = Math.abs(hx + 0.012) < 0.012 || Math.abs(hy) < 0.012 ? rgb('#f3d9d2') : [255, 255, 250];
        if (Math.hypot((dx - 0.2) / 0.05, (dy + 0.23) / 0.036) < 1) c = rgb('#ffe6de');
        // (the light lying along the lower lid's tear)
        if (y - lo < 0.03 && y - lo > 0.012 && Math.sin(x * 21) > -0.2) c = WHITE[6];
      }
      // THE LASHES, each curved, from the edge of the lids
      out.d.set([c[0], c[1], c[2], 255], (j * N + i) * 4);
    }
  const lash = (x0: number, top: boolean): void => {
    const y0 = top ? upper(x0) : lower(x0);
    const L = (top ? 0.21 : 0.1) * (0.8 + 0.4 * hash(Math.round(x0 * 100), top ? 1 : 2, 77)) * (1 - 0.35 * Math.abs(x0));
    const s = top ? mix(-0.75, 1, sm(0.1, 0.9, q.open)) : -1;
    for (let k = 0; k <= 34; k++) {
      const u = k / 34;
      const x = x0 + L * (0.5 * x0 + 0.24 * u * Math.sign(x0 || 1)) * u * 1.4;
      const y = y0 + s * L * (u - 0.25 * u * u);
      const w = (top ? 1.5 : 0.9) * (1 - u) + 0.4;
      const px = R + x * R;
      const py = R - y * R;
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= w * w && Math.hypot(px + a - R, py + b - R) < R) out.d.set([18, 8, 16, 255], (Math.floor(py + b) * N + Math.floor(px + a)) * 4);
    }
  };
  for (let k = 0; k < 19; k++) lash(-0.8 + k * 0.088, true);
  for (let k = 0; k < 15; k++) lash(-0.66 + k * 0.1, false);
  // THE GLASS OVER ALL OF IT: dark in toward the ring, one long glare at its upper left, a thin one opposite
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const X = (i + 0.5 - R) / R;
      const Y = -(j + 0.5 - R) / R;
      const r = Math.hypot(X, Y);
      const o = (j * N + i) * 4;
      if (out.d[o + 3] === 0) continue;
      const a = Math.atan2(Y, X);
      let c: RGB = [out.d[o], out.d[o + 1], out.d[o + 2]];
      const dk = Math.floor(sm(0.8, 1, r) * 4) / 4;
      c = mixc(c, rgb('#180a18'), dk * 0.62);
      if (r > 0.925 - 0.055 * Math.sin((Math.PI * cl((a - 1.75) / 1.2))) && r < 0.925 && a > 1.75 && a < 2.95) c = mixc(c, [255, 250, 232], 0.85);
      if (r > 0.83 && r < 0.85 && a > 1.95 && a < 2.5) c = mixc(c, [255, 250, 232], 0.55);
      if (r > 0.9 && r < 0.925 && a > -1.15 && a < -0.45) c = mixc(c, [255, 214, 170], 0.6);
      out.d.set([c[0], c[1], c[2], 255], o);
    }
  return out;
}

/** WHAT HE SEES: the ring from his side of it, all outside it the dark of his mask, nothing in it (the hero, close, is behind it in the game). */
export const THROUGH_R = 104;
export function paintThrough(): Px {
  const out = new Px(EYE_W, EYE_H);
  for (let y = 0; y < EYE_H; y++)
    for (let x = 0; x < EYE_W; x++) {
      const X = x + 0.5 - CX;
      const Y = CY - y - 0.5;
      const r = Math.hypot(X, Y);
      const o = (y * EYE_W + x) * 4;
      const e = r - THROUGH_R;
      const a = Math.atan2(Y, X);
      if (e < -9) {
        // (the glass: one long glare at its upper left)
        if (e > -9 - 6 * Math.sin(Math.PI * cl((a - 1.85) / 0.9)) && a > 1.85 && a < 2.75) out.d.set([255, 250, 232, 150], o);
        continue;
      }
      if (e > 11) {
        const v = 1.6 - e * 0.012 + (hash(x, y, 5) - 0.5) * 0.4;
        out.d.set([...FELT[Math.floor(cl(v, 0, 2))], 255], o);
        continue;
      }
      // (its bore, the lip inside it, the milled edge outside)
      const u = e < -3 ? (e + 6) / 3 : (e - 4) / 7;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      const n: V3 = [(X / r) * u, (Y / r) * u, nz];
      let v = 1.4 + 4.6 * Math.max(0, dot(n, L1)) + 3 * Math.max(0, dot(n, norm(add(L1, [0, 0, 1])))) ** 22;
      if (e > 7 && Math.sin(a * 150) > 0.2) v -= 1.6;
      if (Math.abs(u) > 0.93) v = 0;
      out.d.set([...(v <= 0 ? INK : BRASS[Math.floor(cl(v + (hash(x, y, 7) - 0.5) * 0.34, 0, 7))]), 255], o);
    }
  return out;
}
