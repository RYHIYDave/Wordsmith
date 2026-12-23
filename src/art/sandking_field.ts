// THE OLD BATTLEFIELD in the bowl of the open dunes, for the king's entrance (sandking_scene.ts): what an army left, half in the sand, most of it
// leaning the way the wind blows. Each thing is painted once, from the side `front` of the game's own eye, with its drift and its shadow.
// The king's own spears, banner and stone stand among them, no different from the rest (sandking.ts, what he took).
import { curve, patch, tubeGrid } from './sandking';
import type { Hide, Paint } from './sandking';
import { hash } from './kit';
import type { Ramp } from './kit';
import type { Stage } from './skin';
import type { V3 } from './skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const IRON: Ramp = ['#17141e', '#2e2a38', '#565264', '#8a8694', '#c8c4cc'];
const RUST: Ramp = ['#2a1c22', '#4a3230', '#7a5644', '#a87e5c', '#d0a878'];
const WOOD: Ramp = RUST;
const BONE: Ramp = ['#4a3a4e', '#8a7480', '#c4aea0', '#e6d6bc', '#fbf2da'];
const RAG: Ramp = ['#3c0a18', '#6a1020', '#a01c28', '#cc3830', '#ea6a48'];
const PALL: Ramp = ['#3a3444', '#5a5260', '#857c84', '#b0a69e', '#d8cebc'];
const STONE: Ramp = PALL;
export const FIELD_RAMPS: Ramp[] = [IRON, RUST, BONE, RAG, PALL];
const tone = (nl: number): number => (nl > 0.92 ? 4 : nl > 0.56 ? 3 : nl > 0.2 ? 2 : nl > -0.22 ? 1 : 0);
const worn = (a: Ramp, b: Ramp, seed: number, w = 14, l = 14): Hide => (s, t, nl) => { const h = hash(Math.floor(s * w), Math.floor(t * l), seed); return (h < 0.28 ? b : a)[tone(nl + (h > 0.9 ? -0.3 : 0))]; };
export type Thing = (put: Paint, st: Stage) => void;

/** The way the wind blew: across the picture to the right, and a little toward the eye. */
export const WIND: V3 = norm([0.93, 0.36, 0]);
/** (toward the eye, along the floor: what is flat is turned with its breadth across this) */
const EYE: V3 = [0.707, -0.707, 0];
export const leant = (deg: number, off = 0): V3 => { const a = off * D, w: V3 = [WIND[0] * Math.cos(a) - WIND[1] * Math.sin(a), WIND[0] * Math.sin(a) + WIND[1] * Math.cos(a), 0]; return norm([w[0] * Math.sin(deg * D), w[1] * Math.sin(deg * D), Math.cos(deg * D)]); };

export const shaft = (at: V3, lean: V3, long: number, r: number, seed: number, end: 'spear' | 'broken' | 'none' = 'none'): Thing => (put, st) => {
  const sd = norm(cross(lean, EYE)), b = add(at, mul(lean, long));
  put('shaft', at, (p) => {
    patch(p, st, tubeGrid([add(at, mul(lean, -14)), add(at, mul(lean, long * 0.4)), b], sd, () => [r, r], undefined, 8), worn(WOOD, WOOD, seed, 6, 30), true);
    if (end === 'broken') for (const k of [-1, 0.1, 1]) patch(p, st, tubeGrid([add(b, mul(sd, k * r * 0.5)), add(b, add(mul(lean, 6 + 6 * hash(seed, k * 5, 2)), mul(sd, k * 2)))], sd, (t) => [r * 0.6 * (1 - t) + 0.2, r * 0.6 * (1 - t) + 0.2], undefined, 6), worn(WOOD, WOOD, seed), true);
    if (end === 'spear') {
      patch(p, st, tubeGrid(curve([b, add(b, mul(lean, 9)), add(b, mul(lean, 27))], 5), sd, (t) => [t < 0.35 ? mix(2.5, 7.5, t / 0.35) : mix(7.5, 0.3, (t - 0.35) / 0.65), 2.4 * (1 - t) + 0.3], undefined, 8), worn(IRON, RUST, seed, 6, 12), true);
      patch(p, st, tubeGrid([add(b, mul(lean, -5)), add(b, mul(lean, 1))], sd, () => [r + 1.4, r + 1.4], undefined, 8), worn(RAG, RAG, seed), true);
    }
  });
};
/** Cloth hanging dead from a pole's head: folds straight down, its foot torn. */
const hung = (from: V3, wide: V3, long: number, ramp: Ramp, seed: number): Thing => (put, st) => {
  put('rag', from, (p) => patch(p, st, Array.from({ length: 13 }, (_, i) => Array.from({ length: 11 }, (_2, j): V3 => {
    const t = i / 12, s = j / 10;
    return add(add(from, mul(wide, s * (1 - 0.24 * t))), [3.4 * Math.sin(s * 9 + seed + t), 3 * Math.cos(s * 9 + seed), -long * t - 5 * Math.sin(s * Math.PI) * (1 - t)]);
  })), (s, t, nl) => (t > 0.76 + 0.3 * hash(Math.floor(s * 6), 1, seed) || hash(Math.floor(s * 6), Math.floor(t * 8), seed + 3) > 0.95 ? null : ramp[tone(nl - 0.1 + 0.34 * Math.cos(s * 9 + seed))])));
};
const standard = (at: V3, lean: V3, long: number, ramp: Ramp, seed: number, k = 1): Thing => (put, st) => {
  shaft(at, lean, long, 3.6 * k, seed, 'broken')(put, st);
  const b = add(at, mul(lean, long * 0.93)), side = norm(cross(lean, EYE));
  put('cross', b, (p) => patch(p, st, tubeGrid([add(b, mul(side, -26 * k)), add(b, mul(side, 26 * k))], [0, 0, 1], () => [2.6 * k, 2.6 * k], undefined, 7), worn(WOOD, WOOD, seed), true));
  hung(add(b, mul(side, -23 * k)), mul(side, 46 * k), 74 * k, ramp, seed)(put, st);
};
export const shield = (at: V3, r: number, yaw: number, lean: number, seed: number, ramp: Ramp = RAG): Thing => (put, st) => {
  const u: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], n0: V3 = [-u[1], u[0], 0], k = Math.sin(lean * D), v: V3 = [n0[0] * k, n0[1] * k, Math.cos(lean * D)], n: V3 = [n0[0] * v[2], n0[1] * v[2], -k];
  put('shield', at, (p) => {
    const dome = (q: number, a: number): V3 => add(at, add(add(mul(u, Math.cos(a) * r * q), mul(v, Math.sin(a) * r * q)), mul(n, 9 * (1 - q * q) + (q < 0.26 ? 7 * (1 - (q / 0.26) ** 2) : 0))));
    patch(p, st, Array.from({ length: 12 }, (_, i) => Array.from({ length: 29 }, (_2, j) => dome(i / 11, (j / 28) * TAU))), (s, t, nl) => {
      if (t > 0.88 || t < 0.25) return worn(IRON, RUST, seed)(s, t, nl);
      if (hash(Math.floor(s * 9), 1, seed) > 0.84 && t > 0.55) return null;
      return (Math.floor(s * 4) % 2 ? ramp : RUST)[Math.max(0, tone(nl) - (hash(Math.floor(s * 40), Math.floor(t * 9), seed) < 0.3 ? 1 : 0))];
    }, true);
  });
};
/** A helm turned any way: `up` the way its crown points, `face` its slit. */
export const helm = (at: V3, up: V3, face: V3, seed: number, k = 1): Thing => (put, st) => {
  const U = norm(up), F0 = add(face, mul(U, -(face[0] * U[0] + face[1] * U[1] + face[2] * U[2]))), F = norm(F0), S = cross(U, F);
  const on = (a: number, r: number, z: number): V3 => add(at, add(add(mul(F, Math.cos(a) * r * 1.12), mul(S, Math.sin(a) * r)), mul(U, z)));
  put('helm', at, (p) => {
    patch(p, st, Array.from({ length: 12 }, (_, i) => Array.from({ length: 25 }, (_2, j) => { const e = (i / 11) * 1.55, r = 14 * k * Math.cos(e) ** 0.72; return on((j / 24) * TAU, r, k * (-12 + 30 * Math.sin(e))); })), (s, t, nl) => {
      const front = Math.min(s, 1 - s);
      if (t > 0.3 && t < 0.42 && front < 0.17 && front > 0.018) return '#0b0714';
      if (front < 0.018 || (t < 0.06) || (t > 0.44 && t < 0.49)) return IRON[Math.min(4, tone(nl) + 1)];
      return worn(IRON, RUST, seed)(s, t, nl);
    }, true);
    patch(p, st, tubeGrid(curve([on(0, 6 * k, 15 * k), on(0, 0, 21 * k), on(Math.PI, 9 * k, 12 * k)], 4), S, () => [1.8 * k, 3 * k], undefined, 6), worn(RAG, RUST, seed), true);
  });
};
export const sword = (at: V3, up0: V3, seed = 5, k = 1): Thing => (put, st) => {
  const up = norm(up0), sd = norm(cross(up, EYE));
  put('sword', at, (p) => {
    patch(p, st, tubeGrid([add(at, mul(up, -12 * k)), add(at, mul(up, 44 * k))], sd, () => [4.4 * k, 1.5 * k], undefined, 8), (s, t, nl) => (hash(Math.floor(s * 12), Math.floor(t * 12), seed) > 0.93 ? null : worn(IRON, RUST, seed)(s, t, nl)), true);
    patch(p, st, tubeGrid([add(at, add(mul(up, 45 * k), mul(sd, -13 * k))), add(at, add(mul(up, 45 * k), mul(sd, 13 * k)))], up, () => [2.4 * k, 2.4 * k], undefined, 7), worn(IRON, RUST, 6), true);
    patch(p, st, tubeGrid([add(at, mul(up, 46 * k)), add(at, mul(up, 60 * k))], sd, () => [2.3 * k, 2.3 * k], undefined, 7), worn(RUST, RAG, 7), true);
    patch(p, st, tubeGrid([add(at, mul(up, 60 * k)), add(at, mul(up, 65 * k))], sd, (t) => [3.6 * k * Math.sin(0.5 + 2.4 * t), 3.6 * k * Math.sin(0.5 + 2.4 * t)], undefined, 8), worn(IRON, RUST, 8), true);
  });
};
const axe = (at: V3, lean: V3, seed: number): Thing => (put, st) => {
  shaft(at, lean, 52, 2.8, seed)(put, st);
  const b = add(at, mul(lean, 48)), s0 = norm(cross(lean, EYE));
  put('axe', b, (p) => patch(p, st, Array.from({ length: 7 }, (_, i) => Array.from({ length: 9 }, (_2, j): V3 => { const t = i / 6, a = (j / 8 - 0.5) * 2; return add(b, add(mul(s0, 3 + 21 * t - 4 * a * a * t), mul(lean, a * (5 + 13 * t)))); })), (s, t, nl) => (t > 0.86 ? IRON[4] : worn(IRON, RUST, seed)(s, t, nl))));
};
const arrows = (at: V3, n: number, seed: number): Thing => (put, st) => {
  for (let i = 0; i < n; i++) {
    const a: V3 = add(at, [(hash(i, 1, seed) - 0.5) * 44, (hash(i, 2, seed) - 0.5) * 44, 0]), l = leant(16 + 26 * hash(i, 3, seed), 30 * (hash(i, 4, seed) - 0.5)), long = 22 + 14 * hash(i, 5, seed), b = add(a, mul(l, long)), sd = norm(cross(l, EYE));
    put('arrow', a, (p) => {
      patch(p, st, tubeGrid([add(a, mul(l, -4)), b], sd, () => [1.3, 1.3], undefined, 6), worn(WOOD, WOOD, seed + i), true);
      for (const q of [sd, cross(l, sd)]) patch(p, st, [[add(b, mul(l, -10)), add(b, add(mul(l, -10), mul(q, 4)))], [add(b, mul(l, -1)), add(b, add(mul(l, 2), mul(q, 4)))]], (_s, _t, nl) => (i % 3 ? BONE : RAG)[tone(nl)]);
    });
  }
};
export const ribs = (at: V3, yaw: number, n: number, k: number, seed: number): Thing => (put, st) => {
  const f: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], l: V3 = [-f[1], f[0], 0];
  put('spine', at, (p) => patch(p, st, tubeGrid(Array.from({ length: n + 3 }, (_, i): V3 => add(at, add(mul(f, (i - 1) * 13 * k), [0, 0, (30 + 7 * Math.sin((i / n) * 3)) * k]))), l, (t) => [(3.4 + 1.2 * Math.sin(t * 60)) * k, (4 + 1.4 * Math.sin(t * 60)) * k], undefined, 8), worn(BONE, BONE, seed), true));
  for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    if (hash(i, s, seed) < 0.16) continue;
    const q = 1 - 0.55 * Math.abs(i - (n - 1) / 2) / n, top: V3 = add(at, add(mul(f, i * 13 * k), [0, 0, (30 + 7 * Math.sin((i / n) * 3)) * k])), cut = hash(i, s, seed + 2) < 0.24 ? 0.55 : 1;
    const way = [top, add(top, add(mul(l, s * 19 * q * k), [0, 0, -4 * k])), add(top, add(mul(l, s * 25 * q * k), [0, 0, -20 * k])), add(top, add(mul(l, s * 20 * q * k), [0, 0, -42 * k]))];
    const c = curve(way, 5);
    put('rib', top, (p) => patch(p, st, tubeGrid(c.slice(0, Math.max(4, Math.ceil(c.length * cut))), f, (t) => [3.2 * k * (1 - 0.45 * t), 2.3 * k * (1 - 0.4 * t)], undefined, 7), worn(BONE, BONE, i + seed), true));
  }
};
/** A horse's skull, long and low, its teeth to the sand. */
const skull = (at: V3, yaw: number, k: number, seed: number): Thing => (put, st) => {
  const f: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], l: V3 = [-f[1], f[0], 0];
  put('skull', at, (p) => patch(p, st, tubeGrid([add(at, [0, 0, 12 * k]), add(at, add(mul(f, 1.5 * k), [0, 0, 13 * k])), add(at, add(mul(f, 14 * k), [0, 0, 13 * k])), add(at, add(mul(f, 32 * k), [0, 0, 8 * k])), add(at, add(mul(f, 50 * k), [0, 0, 4 * k]))], l, (t) => t < 0.04 ? [1, 1] : [(11.5 - 7 * t) * k, (12 - 7.4 * t + (t > 0.2 && t < 0.4 ? 1.6 : 0)) * k], undefined, 18), (s, t, nl) => {
    const e = Math.hypot((t - 0.42) * 6, Math.min(Math.abs(s - 0.07), Math.abs(s - 0.43)) * 9), teeth = t > 0.62 && t < 0.95 && Math.min(Math.abs(s - 0.9), Math.abs(s - 0.6)) < 0.035 && Math.floor(t * 40) % 2 === 0;
    return e < 0.4 || teeth || (t > 0.93 && Math.min(Math.abs(s - 0.12), Math.abs(s - 0.38)) < 0.06) ? '#130d1c' : worn(BONE, BONE, seed)(s, t, nl);
  }, true));
};
export const wheel = (c: V3, R: number, yaw: number, lean: number, from: number, to: number, seed: number): Thing => (put, st) => {
  const u: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], n0: V3 = [-u[1], u[0], 0], v = norm([n0[0] * Math.sin(lean * D), n0[1] * Math.sin(lean * D), Math.cos(lean * D)]), ax = cross(u, v), k = R / 40;
  const on = (a: number, r: number): V3 => add(c, add(mul(u, Math.cos(a) * r), mul(v, Math.sin(a) * r)));
  put('wheel', c, (p) => {
    patch(p, st, tubeGrid(Array.from({ length: 34 }, (_, i) => on(mix(from, to, i / 33) * D, R)), ax, () => [5.6 * k, 4.8 * k], undefined, 9), (s, t, nl) => ((s > 0.62 && s < 0.88 ? IRON : WOOD)[tone(nl - (hash(Math.floor(t * 70), Math.floor(s * 6), 3) < 0.16 ? 0.3 : 0))]), true);
    for (let i = 0; i < 8; i++) { const a = (i * 45 + 12) * D, whole = i * 45 + 12 >= from && i * 45 + 12 <= to; patch(p, st, tubeGrid([on(a, 4), on(a, R * (whole ? 0.96 : 0.34 + 0.3 * hash(i, 1, seed)))], ax, () => [3 * k, 3 * k], undefined, 7), worn(WOOD, WOOD, seed + i, 5, 18), true); }
    patch(p, st, tubeGrid([add(c, mul(ax, -9 * k)), add(c, mul(ax, 9 * k))], u, () => [10 * k, 10 * k], undefined, 14), worn(WOOD, IRON, seed), true);
  });
};
export const stone = (at: V3, w: number, h: number, yaw: number, lean: V3, seed: number): Thing => (put, st) => {
  const up = norm(lean), ac0: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0], th = norm(cross(up, ac0)), ac = cross(th, up);
  const box = (a: number, b: number, t: number): V3 => add(at, add(mul(up, a), add(mul(ac, b), mul(th, t))));
  put('stone', add(at, mul(up, h / 2)), (p) => {
    const cap = (b: number): number => h * (1 - 0.18 * (b / w) ** 2) - (b > w * 0.3 ? (b - w * 0.3) * 0.8 : 0);
    for (const s of [1, -1]) patch(p, st, Array.from({ length: 9 }, (_, i) => Array.from({ length: 9 }, (_2, j) => { const b = mix(-w, w, j / 8); return box(Math.min(mix(-10, h, i / 8), cap(b)), b, s * 7); })), (q, t, nl) => {
      const l = Math.floor(t * 9);
      if (l > 3 && l < 8 && (t * 9) % 1 > 0.45 && (t * 9) % 1 < 0.8 && q > 0.18 && q < 0.82 && hash(Math.floor(q * 11), l, seed) > 0.35) return STONE[0];
      return STONE[tone(nl - (hash(Math.floor(q * 20), Math.floor(t * 30), seed) < 0.14 ? 0.4 : 0))];
    });
    const rim = Array.from({ length: 11 }, (_, j): V3[] => { const b = mix(-w, w, j / 10); return [box(cap(b), b, -7), box(cap(b), b, 7)]; });
    patch(p, st, rim, worn(STONE, STONE, seed));
    for (const s of [1, -1]) patch(p, st, [[box(-10, s * w, -7), box(-10, s * w, 7)], [box(cap(s * w), s * w, -7), box(cap(s * w), s * w, 7)]], worn(STONE, STONE, seed + 1));
  });
};
/** A breastplate lying on its side, empty. */
const plate = (at: V3, yaw: number, seed: number): Thing => (put, st) => {
  const f: V3 = [Math.cos(yaw * D), Math.sin(yaw * D), 0.12], l: V3 = [-Math.sin(yaw * D), Math.cos(yaw * D), 0];
  put('plate', at, (p) => patch(p, st, Array.from({ length: 10 }, (_, i) => Array.from({ length: 15 }, (_2, j): V3 => { const t = i / 9, a = (j / 14) * Math.PI, w = 21 - 5 * Math.sin(t * 3.1) + 3 * t; return add(at, add(mul(f, (t - 0.5) * 44), add(mul(l, Math.cos(a) * w), [0, 0, 1 + Math.sin(a) * (17 - 4 * t)]))); })), (s, t, nl) => (Math.abs(s - 0.5) < 0.025 || t < 0.08 || t > 0.92 ? IRON[Math.min(4, tone(nl) + 1)] : Math.hypot((s - 0.33) * 3, (t - 0.45) * 4) < 0.34 ? '#130d1c' : worn(IRON, RUST, seed)(s, t, nl))));
};

/** HOW THE SAND LIES ABOUT A THING: heaped on the side the wind came from, a long low tail behind it, its edge ragged; hollowed close by. */
export const drifted = (drift: [number, number, number, number][]) => (x: number, y: number): number => drift.reduce((m, [a, b, R, h]) => {
  const dx = x - a, dy = y - b, u = dx * WIND[0] + dy * WIND[1], v = -dx * WIND[1] + dy * WIND[0], rag = 0.72 + 0.5 * hash(Math.floor((x + 900) / 9), Math.floor((y + 900) / 9), 71);
  const long = u > 0 ? R * 1.5 : R * 0.62;
  return m + h * 0.62 * rag * Math.exp(-((u / long) ** 2) - ((v / (R * (u > 0 ? 0.42 + 0.1 * Math.min(1, u / R) : 0.62))) ** 2));
}, 0);

export interface Lying { name: string; draw: Thing; /** its drifts: x, y, reach, height */ drift: [number, number, number, number][]; /** For its shadow: how high it stands. */ tall: number }
const lie = (name: string, tall: number, drift: [number, number, number, number][], ...d: Thing[]): Lying => ({ name, tall, drift, draw: (put, st) => d.forEach((q) => q(put, st)) });
const O: V3 = [0, 0, 0];
/** Everything that lies there. Clusters are one picture each; the big ones, near the eye, are made big, not enlarged. */
export const LYING: Lying[] = [
  lie('spears3', 120, [[-10, 8, 26, 7], [22, -14, 22, 6]], shaft([-14, 10, 0], leant(20, 8), 104, 3, 11, 'spear'), shaft([4, -4, 0], leant(27, -10), 84, 3, 12, 'spear'), shaft([24, -16, 0], leant(17, 20), 52, 3, 13, 'broken')),
  lie('spears2', 110, [[0, 0, 26, 7]], shaft([-8, 6, 0], leant(25, -6), 96, 3, 21, 'spear'), shaft([12, -8, 0], leant(33, 14), 66, 3, 22, 'broken')),
  lie('spear1', 90, [[0, 0, 18, 5]], shaft(O, leant(30, 4), 92, 3, 31, 'spear')),
  lie('stump', 40, [[0, 0, 16, 5]], shaft(O, leant(15, -20), 40, 3.2, 41, 'broken')),
  lie('banner1', 140, [[0, 0, 24, 7]], standard(O, leant(15, 6), 148, PALL, 51)),
  lie('banner2', 140, [[0, 0, 24, 7]], standard(O, leant(21, -14), 126, RAG, 52)),
  lie('shield1', 30, [[2, 0, 32, 9]], shield([0, 0, 7], 28, 40, 26, 3), arrows([14, 22, 0], 2, 4)),
  lie('shield2', 24, [[0, 0, 28, 8]], shield([0, 0, 4], 25, 55, 34, 8, PALL)),
  lie('shield3', 14, [[0, 0, 34, 7]], shield([0, 0, 5], 26, 40, 66, 9)),
  lie('helm1', 26, [[0, 0, 20, 7]], helm([0, 0, 10], [0.25, -0.1, 1], [1, 0.3, 0], 4)),
  lie('helm2', 20, [[0, 0, 22, 7]], helm([0, 0, 7], [0.9, -0.5, 0.5], [0.2, 1, -0.2], 9)),
  lie('sword1', 64, [[0, 0, 17, 5]], sword(O, leant(17, 10), 5)),
  lie('sword2', 60, [[0, 0, 17, 5], [22, 14, 20, 6]], sword(O, leant(32, -22), 6), helm([24, 16, 6], [0.3, 0.8, 0.5], [1, 0, 0.1], 14)),
  lie('axe1', 54, [[0, 0, 17, 5]], axe(O, leant(23, 0), 15)),
  lie('arrows1', 34, [[0, 0, 30, 4]], arrows(O, 7, 17)),
  lie('arrows2', 34, [[0, 0, 26, 4]], arrows(O, 5, 27)),
  lie('ribs1', 44, [[26, 0, 52, 9]], ribs(O, 28, 6, 0.95, 3)),
  lie('skull1', 22, [[0, 0, 28, 7]], skull([-22, -22, 0], 38, 1, 5)),
  lie('plate1', 20, [[0, 0, 32, 8]], plate(O, 52, 6)),
  lie('grave1', 58, [[0, 0, 28, 8]], stone(O, 18, 54, 36, leant(10, 30), 7)),
  lie('grave2', 46, [[0, 0, 26, 8], [30, -12, 18, 5]], stone(O, 16, 40, 52, leant(22, -30), 8), shaft([30, -12, 0], leant(26), 58, 3, 81, 'broken')),
  lie('wheel1', 50, [[0, 0, 40, 9]], wheel([0, 0, 6], 38, 32, -26, -10, 214, 4)),
  // (near the eye, and cut by the picture's edge)
  lie('nearwheel', 150, [[0, 0, 108, 22]], wheel([0, 0, 16], 104, 12, -18, -8, 236, 6), shaft([70, 40, 0], leant(38, 10), 150, 7, 61, 'broken')),
  lie('nearbanner', 270, [[0, 0, 56, 14]], standard(O, leant(17, 10), 262, RAG, 71, 1.9), shaft([-46, 26, 0], leant(24, -8), 170, 5.4, 72, 'broken')),
  lie('nearribs', 110, [[80, 0, 132, 20]], ribs(O, 18, 7, 2.3, 13), skull([-70, -78, 0], 228, 1.9, 15)),
];

/** A helm rolling (a turn in eight) and a blade tipping over: what lies in his way as he goes. */
export const ROLL = 8, TIP = 6;
export const rolling = (i: number): Thing => { const a = (i / ROLL) * TAU; return helm([0, 0, 13], [Math.sin(a), 0.1, Math.cos(a)], [Math.cos(a), 0.4, -Math.sin(a)], 4); };
export const tipping = (i: number): Thing => { const k = (i / (TIP - 1)) ** 1.6; return sword([0, 0, 3 * k], [mix(0.25, 1, k), mix(-0.12, -0.35, k), mix(1, 0.05, k)], 5); };
