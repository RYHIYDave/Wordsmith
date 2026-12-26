// THE TINKERER IN HER NEW MOVES, PAINTED: her own painter (art/tinkerer_anew.ts) told where everything is by art/tinkerer_moves_anew.ts, and what it does not
// know laid beside it: the vial in her fist, the tools that fly, the rocket pod, her goggles pulled down. Her hair is stepped 120 times a second.
import { FRIEND_RIM } from './hero3_knight';
import { CYAN } from './kit';
import type { Drawn7 } from './anew_solid';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { CANVAS3, Sheet, stage } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from './skeleton';
import type { Posed, Skeleton, V3 } from './skeleton';
import { laySolids, tinkererSolid } from './tinkerer_anew';
import type { Laid } from './tinkerer_anew';
import { D, FR, MOVES, POD_R, podFrame, stateAt, toolAt, wrenchOf } from './tinkerer_moves_anew';
import type { More, Move, State } from './tinkerer_moves_anew';
import { turnedStage } from './warrior_up';
import { limbFrame } from '../dev/sculpt_classes';
import { Sculpt } from '../dev/sculpt';
import { TINKERER_BODY as B } from '../dev/sculpt_tinkerer';
import type { WrenchSkin } from '../dev/sculpt_tinkerer';

const H = 1.45;
const hat = (s: Skeleton, f: number, l: number, u: number): V3 => add(s.head, add(mul(s.face[0], B.headR[0] * f), add(mul(s.face[1], B.headR[1] * l), mul(s.face[2], B.headR[2] * u))));

// --- HER HAIR: five lengths of a rope of fire that would stand as it stands today
const SEG = 2.8, LINKS = 5, REST: readonly (readonly [number, number])[] = [[1.0, -0.3], [0.6, -0.8], [-0.2, -1.0], [-0.8, -0.6], [-1.0, -0.2]];
function restHair(s: Skeleton): V3[] {
  const out = [hat(s, -0.42, 0, 0.78)];
  for (const [u, f] of REST) out.push(add(out[out.length - 1], mul(norm(add(mul(s.face[2], u), mul(s.face[0], f))), SEG)));
  return out;
}
const HAIRS = new WeakMap<Move, V3[][]>(), STEPS = 120;
/** Her hair through a move: a rope for every 120th of a second, on the figure's own measure. */
function hairOf(m: Move): V3[][] {
  const had = HAIRS.get(m);
  if (had) return had;
  const long = (m.round ? m.n : m.n - 1) * FR, lead = m.round ? long * Math.ceil(0.6 / long) : 0.4, n = Math.round(long * STEPS), out: V3[][] = [];
  let p: V3[] = [], v: V3[] = [];
  for (let j = -Math.round(lead * STEPS); j <= n; j++) {
    const t = j / STEPS, { s, q } = stateAt(m, t), rest = restHair(s), way = m.way ? m.way(Math.max(0, t)) - m.way(Math.max(0, t - 1 / STEPS)) : 0;
    if (!p.length) { p = rest; v = rest.map(() => [0, 0, 0]); }
    const dt = 1 / STEPS, w = wrenchOf(s, q), tip = add(w.c, mul(w.way, 18)), was = p, trunk = trunkOf(B, s);
    p = p.map((a, i) => {
      if (!i) return rest[0];
      const stiff = [0, 900, 620, 430, 300, 210][i], drag = 13;
      let acc = add(mul(sub(rest[i], a), stiff), mul(v[i], -drag)); acc = add(acc, [0, 0, -40]);
      return add(add(a, mul(add(v[i], mul(acc, dt)), dt)), [-way * 0.55, 0, 0]);
    });
    for (let go = 0; go < 3; go++) for (let i = 1; i <= LINKS; i++) {
      const d = sub(p[i], p[i - 1]); p[i] = add(p[i - 1], mul(norm(d, s.face[2]), SEG));
      // (round her head, her wrench, her back and the floor, never through them)
      const c = sub(p[i], hat(s, -0.05, 0, 0.1)), e = Math.hypot(dot(c, s.face[0]) / (B.headR[0] * 1.3), dot(c, s.face[1]) / (B.headR[1] * 1.45), dot(c, s.face[2]) / (B.headR[2] * 1.2));
      if (e < 1) p[i] = add(p[i], mul(c, 1 / Math.max(0.2, e) - 1));
      const wl = sub(tip, w.c), k = Math.max(0, Math.min(1, dot(sub(p[i], w.c), wl) / dot(wl, wl))), wd = sub(p[i], add(w.c, mul(wl, k))), r = k > 0.75 ? 4.6 : 3;
      if (len(wd) < r) p[i] = add(p[i], mul(norm(wd, s.face[1]), r - len(wd)));
      const b = sub(p[i], trunk[0].c), bk = Math.hypot(dot(b, s.chest[0]) / 5.4, dot(b, s.chest[1]) / 6, dot(b, s.chest[2]) / 7);
      if (bk < 1) p[i] = add(p[i], mul(b, 1 / Math.max(0.3, bk) - 1));
      if (p[i][2] < 1.6) p[i] = [p[i][0], p[i][1], 1.6];
    }
    v = p.map((a, i) => { const d = mul(add(sub(a, was[i]), [way * 0.55, 0, 0]), STEPS), l = len(d); return l > 420 ? mul(d, 420 / l) : d; });
    if (j >= 0) out.push(p);
  }
  HAIRS.set(m, out);
  return out;
}

// --- WHAT IS LAID BESIDE HER
const DARKM = ramp7('#0c0a1e', '#17142e', '#252244', '#38365e', '#54567e', '#7a80a4', '#aab2cc');
const TEALM = ramp7('#0c1238', '#0e2a50', '#114a68', '#1a7484', '#2ea09c', '#66cab4', '#b4ecd0');
const BRASSM = ramp7('#2a1230', '#54262c', '#86501e', '#bc8424', '#e6b640', '#fbe084', '#fffbe0');
const STEELM = ramp7('#17123a', '#2f2b64', '#4c4c90', '#7a80bc', '#aab2dc', '#dce2f6', '#fffdf2');
const COPPERM = ramp7('#2a0e2a', '#54202c', '#883c28', '#bc6230', '#e08e4c', '#f6bc7c', '#ffe6c0');
const CYANG = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const REDM = ramp7('#3a0c28', '#661a2c', '#962c2c', '#c4482e', '#e87440', '#fcac70', '#ffe0b4');
const at3 = (c: V3, x: V3, a: number, y: V3, b = 0, z: V3 = [0, 0, 0], e = 0): V3 => add(c, add(mul(x, a), add(mul(y, b), mul(z, e))));

/** A vial of hers, big enough to be seen across a hall. */
export function layVial(b: Solid7, c: V3, way: V3, k = 1): void {
  const glass = b.stuff({ ramp: CYANG, takes: 0, glows: true, lift: 0, gain: 1.1, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.5, whole: 2 }), brass = b.stuff({ ramp: BRASSM, gain: 1.3, takes: 0, whole: 2, seam: 0.4 });
  const x = norm(cross(way, [0.3, 0.9, 0.2])), y = cross(way, x), V = (z: number, r: number): V3[] => ring(add(c, mul(way, z * k)), mul(x, r * k), mul(y, r * k), 7);
  b.loft('vialH', glass, [V(-1.8, 1.0), V(-0.8, 2.3), V(2.4, 2.3), V(4.2, 1.1), V(5.0, 1.1)], { cap: [true, true] });
  b.loft('corkH', brass, [V(4.9, 1.5), V(6.3, 1.4)], { cap: [true, true] });
  b.glows.push({ a: c, b: add(c, mul(way, 3 * k)), r: 9, k: 0.9 });
}
/** HER LASER LAMP: a copper grip in her fist, a fat barrel of blue plate, a brass collar, and the lens at its mouth, burning cyan. `x` the way it points, `g` up. */
export const LAMP_LONG = 9.5;
export const lampGrip = (m: Move, f: number): { x: V3; g: V3 } => { const a = (m.lampUp?.(f) ?? 0) * D; return { x: [Math.cos(a), 0, -Math.sin(a)], g: [Math.sin(a), 0, Math.cos(a)] }; };
/** Where its light leaves it, `c` the middle of her fist. */
export const lampMouth = (c: V3, x: V3, g: V3): V3 => add(c, add(mul(x, LAMP_LONG), mul(g, 2.6)));
export function layLamp(b: Solid7, c: V3, x: V3, g: V3): void {
  const blue = b.stuff({ ramp: ramp7('#171c50', '#243172', '#365098', '#4e74b8', '#6c96d2', '#92b8e6', '#c4dcf4'), gain: 1.5, lift: 0.04, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.45, whole: 2, edge: true, takes: 0 }), brass = b.stuff({ ramp: BRASSM, gain: 1.4, whole: 2, seam: 0.4, takes: 0 }), copper = b.stuff({ ramp: COPPERM, gain: 1.3, whole: 2, seam: 0.4, takes: 0 });
  const hot = b.stuff({ ramp: CYANG, takes: 0, glows: true, lift: 0.3, gain: 1.2, seam: 0.3 }), y = norm(cross(g, x)), o = add(c, mul(g, 2.6)), V = (z: number, r: number, k = 1): V3[] => ring(add(o, mul(x, z)), mul(y, r), mul(g, r * k), 8, undefined, 22);
  b.block('lampG', copper, add(c, mul(g, -0.6)), mul(x, 1.2), mul(y, 1.0), mul(g, 2.6));
  b.loft('lampB', blue, [V(-3.6, 1.6), V(-2.6, 2.5), V(3.4, 2.5)], { cap: [true, true] }); b.loft('lampC', brass, [V(3.0, 2.9), V(4.6, 2.9)], { cap: [true, true] });
  b.loft('lampD', blue, [V(4.6, 2.2), V(6.8, 3.4)], { cap: [true, true] }); b.loft('lampE', brass, [V(6.6, 3.7), V(7.8, 3.7), V(7.8, 2.9)], {}); b.loft('lampL', hot, [V(7.4, 2.9), V(8.6, 2.2), V(9.2, 0.1)], {});
  b.glows.push({ a: add(o, mul(x, 8.5)), b: add(o, mul(x, 11)), r: 8, k: 0.7 });
}
/** One of her tools: 0 a small spanner, 1 a screwdriver, 2 a cog, 3 a hammer. `way`, `side`: how it lies. */
export function layTool(b: Solid7, kind: number, c: V3, way: V3, side: V3, n = ''): void {
  const steel = b.stuff({ ramp: STEELM, gain: 1.4, whole: 2, seam: 0.4, bold: 1.3, takes: 0.2 }), brass = b.stuff({ ramp: BRASSM, gain: 1.4, whole: 2, seam: 0.4, bold: 1.3, takes: 0 }), red = b.stuff({ ramp: REDM, gain: 1.2, whole: 2, seam: 0.4, bold: 1.3, takes: 0.2 });
  const th = norm(cross(way, side)), bar = (name: string, m: number, a: number, z: number, r: number, t: number): void => { b.block(name + n, m, at3(c, way, (a + z) / 2, side), mul(way, (z - a) / 2), mul(side, r), mul(th, t)); };
  if (kind === 0) { bar('toolA', steel, -4, 3, 0.9, 0.7); for (const e of [1, -1]) b.block('toolB' + e + n, steel, at3(c, way, 4.6, side, e * 1.7), mul(way, 1.9), mul(side, 0.9), mul(th, 0.8)); bar('toolC', steel, 2.4, 3.8, 2.4, 0.8); }
  else if (kind === 1) { bar('toolA', red, -5, -0.5, 1.5, 1.4); bar('toolB', steel, -0.5, 5.5, 0.6, 0.6); }
  else if (kind === 2) b.loft('toolA' + n, brass, [-0.8, 0.8].map((z) => ring(add(c, mul(th, z)), mul(way, 3.7), mul(side, 3.7), 16, (_d, j) => (j % 4 < 2 ? 1.05 : 0.74))), { cap: [true, true] });
  else { bar('toolA', red, -5, 3.2, 0.8, 0.8); b.block('toolB' + n, steel, at3(c, way, 4.2, side, 0.3), mul(way, 1.6), mul(side, 3.3), mul(th, 1.5)); }
}
/** One rocket, its middle at `c`: a steel body, brass ring, three fins, a cyan nose. */
export function layRocket(b: Solid7, c: V3, x: V3, k = 1): void {
  const steel = b.stuff({ ramp: STEELM, gain: 1.4, lift: -0.04, whole: 2, seam: 0.4, takes: 0.2 }), brass = b.stuff({ ramp: BRASSM, gain: 1.4, whole: 2, seam: 0.4, takes: 0 }), red = b.stuff({ ramp: REDM, gain: 1.2, whole: 2, seam: 0.4, takes: 0 }), nose = b.stuff({ ramp: CYANG, takes: 0, glows: true, lift: 0.1, whole: 2, seam: 0.4 });
  const y = norm(cross([0, 0, 1], x), [0, 1, 0]), z = cross(x, y), V = (u: number, r: number): V3[] => ring(add(c, mul(x, u * k)), mul(y, r * k), mul(z, r * k), 7);
  b.loft('rkBody', steel, [V(-5, 1.7), V(-4, 2.2), V(4, 2.2)], { cap: [true, true] }); b.loft('rkRing', brass, [V(2.4, 2.6), V(4, 2.6)], { cap: [true, true] });
  b.loft('rkNose', nose, [V(4, 2.1), V(6.4, 1.5), V(8.6, 0.1)], { cap: [true, false] });
  for (let i = 0; i < 3; i++) { const a = (90 + i * 120) * D, o = add(mul(y, Math.cos(a)), mul(z, Math.sin(a))), p = (u: number, r: number): V3 => add(c, add(mul(x, u * k), mul(o, r * k))); b.quad('rkFin' + i, red, p(-2, 1.8), p(-4.6, 4.8), p(-6.8, 4.8), p(-5, 1.6)); }
}
/** The pod: a core of four tubes; the second mark swings four more out of its lid to its outer side; the third drives a rank of four up over both. */
function layPod(b: Solid7, s: Skeleton, q: Posed & More): void {
  if (q.pod < 0.03) return;
  const dark = b.stuff({ ramp: DARKM, gain: 1.3, lift: -0.08, steps: [0, 1, 1, 2, 2, 3, 4], whole: 4, seam: 0.4, takes: 0.3 }), teal = b.stuff({ ramp: TEALM, gain: 1.35, lift: 0, steps: [1, 1, 2, 3, 3, 4, 4], whole: 5, seam: 0.45, edge: true, takes: 0.1 }), brass = b.stuff({ ramp: BRASSM, gain: 1.35, lift: -0.06, whole: 2, seam: 0.4, gloss: 0.9, shine: 1, takes: 0 });
  const steel = b.stuff({ ramp: STEELM, gain: 1.4, lift: -0.06, whole: 2, seam: 0.4, takes: 0.2, bold: 1.3 }), copper = b.stuff({ ramp: COPPERM, gain: 1.3, lift: -0.05, whole: 2, seam: 0.4, takes: 0 }), nose = b.stuff({ ramp: CYANG, takes: 0, glows: true, lift: 0.04, steps: [1, 2, 3, 3, 3, 4, 4], whole: 3, seam: 0.3 }), hole = b.stuff({ ramp: ramp7('#07050f', '#07050f', '#0c0a1a', '#100d22', '#16122c', '#1c1836', '#241f42'), takes: 0 });
  const F = podFrame(s, q), k = 0.62 + 0.38 * Math.min(1, q.pod * q.pod), r = POD_R * k, o = 2.15 * r, grown = Math.min(1, Math.max(0, q.open)), back = 5.5 * k, front = (3.5 + 4 * grown) * k;
  const lit = 1 - q.spent;
  /** A bank of tubes: `cols` by `rows`, its middle at (y, z) of the pod, its own left and up. */
  const bank = (name: string, m: V3, Y: V3, Z: V3, cols: number, rows: number, x0: number, x1: number, first: number, all: number): void => {
    const hy = cols * o * 0.5, hz = rows * o * 0.5, P = (x: number, y: number, z: number): V3 => at3(add(m, mul(F.x, x)), Y, y, Z, z);
    // (its casing: a teal box with its corners cut, brass at both ends)
    const box = (x: number, g: number): V3[] => { const c = 0.32 * o; return [[hy + g, hz - c], [hy - c, hz + g], [-hy + c, hz + g], [-hy - g, hz - c], [-hy - g, -hz + c], [-hy + c, -hz - g], [hy - c, -hz - g], [hy + g, -hz + c]].map(([y, z]) => P(x, y, z)); };
    b.loft(name + 'case', teal, [box(x0 + 1.2, 0.1), box(x1 - 1.6, 0.1)], { cap: [true, true] });
    b.loft(name + 'rimA', brass, [box(x1 - 1.9, 0.75), box(x1 - 0.4, 0.75)], { cap: [true, true] }); b.loft(name + 'rimB', brass, [box(x0, 0.6), box(x0 + 1.4, 0.6)], { cap: [true, true] });
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const y = (i - (cols - 1) / 2) * o, z = (j - (rows - 1) / 2) * o, V = (x: number, w: number): V3[] => ring(P(x, y, z), mul(Y, w), mul(Z, w), 7), id = `${name}${i}${j}`;
      b.loft(id + 't', dark, [V(x1 - 0.6, r * 0.98), V(x1 + 1.5, r * 0.98), V(x1 + 1.5, r * 0.7)], {}); b.loft(id + 'h', hole, [V(x1 + 1.3, r * 0.72), V(x1 + 1.2, 0.02)], {});
      const idx = first + i * rows + j, there = lit * all > idx + 0.5;
      if (there && q.pod > 0.5) b.loft(id + 'n', nose, [V(x1 + 1.1, r * 0.66), V(x1 + 2.2, r * 0.5), V(x1 + 3.4, 0.05)], {});
      b.loft(id + 'b', hole, [V(x0 - 0.1, r * 0.62), V(x0 - 0.15, 0.02)], {});
    }
  };
  const all = q.open > 2.5 ? 16 : q.open > 1.5 ? 8 : 4;
  bank('podA', F.c, F.y, F.z, 2, 2, -back, front, 0, all);
  // (the second mark drives four more up out of it, a tower over her head; the third six more out of its side, and one more pair on top)
  const e = (x: number): number => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); }, w2 = e(q.open - 1), w3 = e(q.open - 2);
  if (w2 > 0.02) bank('podB', at3(add(F.c, mul(F.x, -0.7)), F.y, 0, F.z, (2 * o + 0.9) * w2), F.y, F.z, 2, 2, -back, front - 0.4, 4, all);
  if (w3 > 0.02) {
    bank('podC', at3(add(F.c, mul(F.x, -1.6)), F.y, (2 * o + 0.9) * w3, F.z, 0.62 * o), F.y, F.z, 2, 3, -back + 0.5, front, 8, all);
    bank('podD', at3(add(F.c, mul(F.x, -1.4)), F.y, 0, F.z, (2 * o + 0.9) + (1.5 * o + 0.9) * w3), F.y, F.z, 2, 1, -back + 1, front - 1, 14, all);
  }
  // (its sight, a brass eye before hers; the grip her fist is round; the arm it hangs on, jointed, out of her pack)
  if (q.pod > 0.9) {
    const e = at3(add(F.c, mul(F.x, front - 5)), F.y, -o - 1.0, F.z, 0.35 * o);
    b.loft('sight', brass, [ring(e, mul(F.y, 1.3), mul(F.z, 1.3), 7), ring(add(e, mul(F.x, 2.6)), mul(F.y, 1.5), mul(F.z, 1.5), 7)], { cap: [true, true] });
    b.block('grip', copper, at3(add(F.c, mul(F.x, 6.5)), F.y, 0.6, F.z, -o - 1.9), mul(F.x, 0.8), mul(F.y, 0.8), mul(F.z, 2.6));
  }
  const root = add(s.back, add(mul(s.chest[0], -6), add(mul(s.chest[1], 2.6), mul(s.chest[2], 3)))), end = at3(add(F.c, mul(F.x, -back + 1)), F.y, 0, F.z, -o * 0.4), knee = add(lerp3(root, end, 0.5), add(mul(s.chest[0], -4.2 * q.pod), mul(s.chest[2], 1.5)));
  b.loft('podarm', steel, along([{ p: root, x: 1.0, y: 1.0 }, { p: knee, x: 1.1, y: 1.1 }, { p: end, x: 1.0, y: 1.0 }], s.chest[1], 5), { cap: [true, true] });
  b.ball('podknee', brass, knee, [1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.5], 4, 6);
  if (lit > 0.5 && q.pod > 0.7) b.glows.push({ a: at3(add(F.c, mul(F.x, front + 3)), F.y, 0, F.z, 0), b: at3(add(F.c, mul(F.x, front + 3)), F.y, 0, F.z, w2 * 2 * o), r: 7, k: 0.5 });
}
/** Two fingers from her fist to her lips; or her hand flat and pointing. */
function layFingers(b: Solid7, s: Skeleton, skin: number, glove: number, how: 'whistle' | 'point'): void {
  const d = norm(sub(s.handL, s.elbowL));
  if (how === 'whistle') {
    const a = add(s.handL, mul(d, 1.6 * H)), m = hat(s, 0.92, 0.12, -0.46), x = norm(cross(sub(m, a), s.face[2]), s.face[1]);
    for (const e of [0.55, -0.55]) b.loft('wf' + e, skin, along([{ p: add(a, mul(s.face[2], e)), x: 0.75, y: 0.75 }, { p: add(m, mul(s.face[2], e * 0.7)), x: 0.65, y: 0.65 }], x, 5), { cap: [true, true] });
    return;
  }
  const y = norm(sub([0, 0, 1], mul(d, d[2])), s.chest[2]), x = cross(y, d), c = add(s.handL, mul(d, 1.2 * H));
  b.loft('palmL', glove, along([{ p: add(s.handL, mul(d, -0.4)), x: 1.7, y: 1.7 }, { p: add(c, mul(d, 1.2)), x: 2.0, y: 1.9 }, { p: add(c, mul(d, 2.0)), x: 1.4, y: 1.5 }], y, 6), { cap: [true, true] });
  b.loft('fist3', skin, along([{ p: at3(c, d, 1.6, y, -0.9), x: 1.2, y: 1.6 }, { p: at3(c, d, 3.2, y, -1.0), x: 1.0, y: 1.4 }], y, 6), { cap: [true, true] });
  b.loft('point', skin, along([{ p: at3(c, d, 1.6, y, 0.8, x, 0.2), x: 0.95, y: 0.95 }, { p: at3(c, d, 6.6, y, 0.9, x, 0.2), x: 0.75, y: 0.75 }], y, 5), { cap: [true, true] });
}

export interface Painted { d: Drawn7; st: ReturnType<typeof stage>; state: State; ax: number; ay: number }
/** Her as a solid at a time of a move. `mats`: hers, for the parts laid here. */
export function solidAt(m: Move, t: number, turn: number, skin: WrenchSkin | null, bare = false): { b: Solid7; o: Laid; state: State } {
  const state = stateAt(m, t), { s, q, f } = state, sc = new Sculpt(), w = wrenchOf(s, q);
  sc.spin = turn;
  // (the wrench she is painted with, laid as its own sculptor lays it; her own is her painter's)
  const steel = sc.mat({ ramp: ['#1c1a3a', '#3a3a6c', '#6c70a8', '#a8b0d8', '#eef2ff'] }), wrench: [number, number] = [sc.prims.length, 0];
  if (skin) skin.sculpt(sc, { c: w.c, d: w.d, way: w.way, len: 15, k: 1.55, u: s.chest[2] }, { steel });
  wrench[1] = sc.prims.length;
  const hr = hairOf(m), rope = hr[Math.min(hr.length - 1, Math.round(state.t * STEPS))], tail = sc.mat({ ramp: CYAN }), pony: [number, number] = [sc.prims.length, 0];
  for (let i = 0; i < LINKS; i++) sc.cone(tail, 'pony', rope[i], rope[i + 1], 1.6 * 0.86 ** i, 1.6 * 0.86 ** (i + 1), 0.9, { tag: 'tail' });
  pony[1] = sc.prims.length;
  const [d, oo] = limbFrame(s.elbowL, s.handL, s.chest[1]), g = norm(cross(d, oo)), c = add(s.handL, mul(d, 1.3 * H)), inn = (x?: [number, number]): boolean => !!x && f >= x[0] - 1e-6 && f <= x[1] + 1e-6;
  const up = (v: V3): V3 => (v[2] >= 0 ? v : mul(v, -1)), pointing = inn(m.point);
  const o: Laid = { sc, s, B, turn, view: 'front', tall: 0, wrench, plain: skin ? null : { c: w.c, d: w.d, way: w.way, len: 15, k: 1.55 }, held: [0, 0], pony, pack: true, fistR: { c: w.c, d: w.d, g: w.way }, fistL: pointing ? null : { c, d, g: inn(m.lamp) ? lampGrip(m, f).g : inn(m.vial) ? up(g) : g } };
  const b = tinkererSolid(o);
  if (q.dim > 0) for (const [n, st] of b.stuffs.entries()) if (st.takes === 0 && st.seam === 0.5 && st.bold === 1.4) { const k = Math.min(3, Math.round(q.dim * 3)); b.stuffs[n] = { ...st, steps: [0, 1, 2, 3, 4, 5, 6].map((i) => Math.max(0, i - k)) }; b.glows.length = q.dim > 0.4 ? 0 : b.glows.length; }
  // (her eye shut: a dark line where it was; her goggles down: their pieces turned about her head till they lie on her eyes)
  if (q.wink > 0.5 || q.gog > 0.5) for (let i = b.dots.length - 1; i >= 0; i--) {
    const e = b.dots[i], l = dot(sub(e.p, s.head), s.face[1]) / B.headR[1], u = dot(sub(e.p, s.head), s.face[2]) / B.headR[2], z = dot(sub(e.p, s.head), s.face[0]) / B.headR[0];
    if (Math.abs(z - 0.86) < 0.02 && Math.abs(u - 0.06) < 0.02 && (l > 0 || q.gog > 0.5)) { if (e.dy === 0 && q.gog <= 0.5) { e.tone = 0; b.dots.push({ ...e, dx: 1, dy: 0 }); } else b.dots.splice(i, 1); }
  }
  if (q.gog > 0.01) {
    const names = b.parts(), a = -q.gog * 47 * D, tilt = (p: V3): V3 => { const r = sub(p, hat(s, -0.05, 0, 0.1)), x = dot(r, s.face[0]), z = dot(r, s.face[2]), y = dot(r, s.face[1]), k = 1 + 0.1 * q.gog; return add(hat(s, -0.05, 0, 0.1), add(mul(s.face[1], y), add(mul(s.face[0], (x * Math.cos(a) - z * Math.sin(a)) * k), mul(s.face[2], (x * Math.sin(a) + z * Math.cos(a)) * k)))); };
    for (const tr of b.tris) if (/^(rim-?1|lens-?1|gogband)$/.test(names[tr.g])) { const p = tr.p.map(tilt) as unknown as [V3, V3, V3]; (tr as { p: readonly [V3, V3, V3] }).p = p; tr.n = norm(cross(sub(p[1], p[0]), sub(p[2], p[0])), [0, 0, 1]); }
    for (const e of b.dots) if (/^lens/.test(names[e.on])) e.p = tilt(e.p);
  }
  const flesh = b.stuff({ ramp: ramp7('#4a1c40', '#7e3a54', '#b0605e', '#d98d74', '#f3b592', '#ffd9b8', '#fff2de'), gain: 1.15, lift: 0.07, least: 1, whole: 2, takes: 0.3, seam: 0.4 }), glove = b.stuff({ ramp: ramp7('#1c0c22', '#38182a', '#5a2c2a', '#824a30', '#aa6e40', '#d09a62', '#f0cc98'), gain: 1.2, whole: 2, seam: 0.4 });
  if (inn(m.whistle)) layFingers(b, s, flesh, glove, 'whistle');
  if (pointing) layFingers(b, s, flesh, glove, 'point');
  if (!bare && inn(m.vial)) layVial(b, c, up(g));
  if (!bare && inn(m.lamp)) { const k = lampGrip(m, f); layLamp(b, c, k.x, k.g); }
  if (!bare) layPod(b, s, q);
  for (const [i, T] of (m.tools ?? []).entries()) if (!bare && f >= T.f0 && f < T.f1) { const a = (T.spin * (f - T.f0) * FR + i * 70) * D; layTool(b, T.kind, toolAt(T, f), [Math.cos(a), 0.25, Math.sin(a)].map((v) => v / Math.hypot(1, 0.25)) as unknown as V3, [-Math.sin(a), 0, Math.cos(a)], `${i}`); }
  if (!bare && inn(m.caught)) layTool(b, 3, add(c, mul(up(g), 2)), up(g), norm(cross(up(g), d)), 'c');
  return { b, o, state };
}
/** Her painted, seen turned by `turn` (art/sides_more.ts MORE_TURN). `hold`: her light taken from this time of the move (a round move hardly moving). */
export function paintAt(m: Move, t: number, turn: number, skin: WrenchSkin | null = null, hold?: number, bare = false): Painted {
  const { b, o, state } = solidAt(m, t, turn, skin, bare), size = CANVAS3, raw = stage('front', CANVAS3.ax, CANVAS3.ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); sheets.push(p); return p; };
  const st = turnedStage(raw, turn), still = hold === undefined ? null : solidAt(m, hold, turn, skin, bare).b;
  if (skin) { const its = new Sculpt(); its.spin = turn; its.mats.push(...o.sc.mats.map((x) => ({ ...x }))); its.prims.push(...o.sc.prims.slice(...o.wrench)); laySolids(b, its, 'wrench', 'front', st, CANVAS3.ax, CANVAS3.ay, size); }
  return { d: paint7(b, st, sheets, size.w, size.h, FRIEND_RIM, still), st, state, ax: CANVAS3.ax, ay: CANVAS3.ay };
}
export { MOVES };
