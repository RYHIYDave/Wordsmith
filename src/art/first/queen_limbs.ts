// WHAT BOTH QUEENS OF THIS BRANCH ARE BUILT WITH, over art/first/queen_solid.ts: hands of real fingers grown out of their palms, fists that close round a shaft, a way to
// lay a thing on a form's own skin, a moon of steel or bone. Shapes only: each queen brings her own measures and colours.
import { Clay, add, at3, bent, clamp, cross, dot, even, frame, grow, lerp3, mul, norm, read, sub } from './queen_solid';
import type { Form, V3 } from './queen_solid';

/** From inside a form along `way` to its skin, and `off` beyond it. */
export function onSkin(f: Form, from: V3, way: V3, off = 0, far = 40): V3 {
  const w = norm(way);
  let t = 0;
  for (let i = 0; i < 60; i++) { const p = at3(from, w, t), d = f(p[0], p[1], p[2]); if (d > -0.01) break; t += Math.max(0.05, -d * 0.9); if (t > far) break; }
  return at3(from, w, t + off);
}
export interface HandLook { /** From the wrist to the middle finger's tip; half as broad as the palm. */ long: number; wide: number; /** How thick a finger is (its half), and where it ends. */ finger?: number; tip?: number }
/**
 * AN OPEN HAND: from the wrist along `way`, its back toward `back`. `curl`: how far each finger bends (0 straight, 1 a claw), first finger to last; `lift`: each finger raised out of the palm's plane at its
 * root (degrees); `fan`: how far they spread; `thumb`: how far out it stands. `side`: 1 for her left hand, -1 for the right.
 */
export function openHand(look: HandLook, wrist: V3, way: V3, back: V3, o: { curl: readonly number[]; lift?: readonly number[]; fan?: number; thumb?: number; side: 1 | -1; wrist?: number }): { form: Form; tips: V3[]; lines: V3[][] } {
  const { z, x, y } = frame(way, back), L = look.long, W = look.wide, palm = L * 0.46, a = mul(y, o.side), r = look.finger ?? W * 0.29, P = (f: number, u: number, k: number): V3 => at3(wrist, z, f, a, u, x, k);
  const fs: Form[] = [bent([P(-0.6, 0, 0), P(palm * 0.36, 0.06 * W, 0), P(palm * 0.7, 0.04 * W, 0), P(palm * 0.96, 0, 0)], [(o.wrist ?? W * 0.52), W * 0.82, W * 0.98, W * 0.86], 7, x, 0.46)], tips: V3[] = [], lines: V3[][] = [];
  const lens = [0.5, 0.57, 0.53, 0.41], fan = o.fan ?? 14;
  for (let i = 0; i < 4; i++) {
    const u = (0.74 - i * 0.49) * W, ang = ((0.5 - i / 3) * fan * 1.6 * Math.PI) / 180, l = lens[i] * L, k = o.curl[i] ?? o.curl[o.curl.length - 1], up = ((o.lift?.[i] ?? 0) * Math.PI) / 180, d = norm(add(mul(z, Math.cos(ang)), mul(a, Math.sin(ang))));
    const to = (g: number): V3 => norm(add(mul(d, Math.cos(g)), mul(x, -Math.sin(g)))), p0 = P(palm * 0.9, u, 0.05 * W), p1 = add(p0, mul(to(k * 0.55 - up), l * 0.46)), p2 = add(p1, mul(to(k * 1.45 - up), l * 0.32)), p3 = add(p2, mul(to(k * 2.0 - up), l * 0.27));
    fs.push(bent([p0, p1, p2, p3], [r, r * 0.94, r * 0.8, look.tip ?? r * 0.42], 8)); tips.push(p3); lines.push([p0, p1, p2, p3]);
  }
  const t = o.thumb ?? 0.7, tw = norm(add(mul(z, 1 - 0.45 * t), add(mul(a, 0.95 * t), mul(x, -0.35)))), q0 = P(palm * 0.16, 0.7 * W, -0.1 * W), q1 = add(q0, mul(tw, L * 0.23)), q2 = add(q1, mul(norm(add(tw, mul(z, 0.55))), L * 0.2));
  fs.push(bent([q0, q1, q2], [r * 1.25, r * 1.02, r * 0.5], 6));
  return { form: grow(r * 0.9, ...fs), tips, lines };
}
/** A FIST ROUND A SHAFT: `at` a place on the shaft, `along` its way (toward the thumb's end of the fist), `back` where the back of the hand looks, `wrist` where the arm ends. */
export function fist(look: HandLook, at: V3, along: V3, back: V3, wrist: V3, shaft: number, side: 1 | -1 = 1): Form {
  const { z, x, y } = frame(along, back), W = look.wide, r = look.finger ?? W * 0.29, big = shaft + r * 0.7, pc = at3(at, x, shaft + W * 0.36);
  const fs: Form[] = [bent([at3(pc, z, -0.92 * W), pc, at3(pc, z, 0.86 * W)], [W * 0.66, W * 0.78, W * 0.62], 4, x, 0.56), bent([wrist, lerp3(wrist, pc, 0.6), pc], [W * 0.54, W * 0.62, W * 0.6], 4)];
  for (let i = 0; i < 4; i++) {
    const h = (0.86 - i * 0.575) * W, pts: V3[] = [];
    for (let k = 0; k <= 7; k++) { const g = (-0.12 + (k / 7) * 1.32) * Math.PI * side; pts.push(at3(at, z, h - k * 0.04, x, Math.cos(g) * big, y, Math.sin(g) * big)); }
    fs.push(bent(pts, [r * 1.06, r * 1.04, r * 0.96, r * 0.6], 10));
  }
  const g0 = -0.3 * Math.PI * side, T = (g: number, h: number, k: number): V3 => at3(at, z, h * W, x, Math.cos(g) * big * k, y, Math.sin(g) * big * k);
  fs.push(bent([T(g0 * 0.4, 0.9, 1.1), T(g0 - 0.3 * Math.PI * side, 1.14, 1.2), T(g0 - 0.66 * Math.PI * side, 0.98, 1.14)], [r * 1.3, r * 1.06, r * 0.55], 6));
  return grow(r * 0.55, ...fs);
}
/**
 * A MOON: a blade in one plane (`n` square to it). `arc`: its middle line, `w`: half as broad along it. Ground thin toward `inner`, thick at its back. It is told as: tag 1 the back, 2 the flat, 3 the ground
 * edge, 4 the last sharp line.
 */
export function moon(c: Clay, name: string, m: number, arc: readonly V3[], w: readonly number[], n: V3 | ((k: number) => V3), inner: V3, o: { thick: number; steps?: number; edge?: number; /** How far out its bright line runs (0.9 of its half breadth). */ seam?: number; nick?: (k: number) => number }): { edge: V3[]; back: V3[]; ridge: V3[] } {
  const S = o.steps ?? 44, q = even(arc, S), nn = typeof n === 'function' ? n : (): V3 => n;
  const rows = q.map((p, i) => { const k = i / S, t = norm(sub(q[Math.min(S, i + 1)], q[Math.max(0, i - 1)])), N = norm(sub(nn(k), mul(t, dot(nn(k), t)))); let a = norm(cross(N, t)); if (dot(a, sub(inner, p)) < 0) a = mul(a, -1); return { p, a, N, w: Math.max(0.05, read(w, k)), cut: o.nick?.(k) ?? 0 }; });
  const ed = o.edge ?? 0.3, cut = [[-1, 0.5], [-0.74, 1], [ed, 0.6], [0.88, 0.14], [1, 0]] as const, line = (u: number, h: number, s: number): V3[] => rows.map((r) => at3(r.p, r.a, (u > 0.9 ? u - r.cut : u) * r.w, r.N, s * h * o.thick * clamp(r.w / 3, 0.12, 1)));
  for (const s of [1, -1]) for (let b = 0; b < cut.length - 1; b++) { const [u0, h0] = cut[b], [u1, h1] = cut[b + 1], A = line(u0, h0, s), B = line(u1, h1, s); c.skin(name, m, s > 0 ? [A, B] : [B, A], { tag: b + 1, hard: false }); }
  c.skin(name, m, [rows.map((r) => at3(r.p, r.a, -r.w, r.N, -0.5 * o.thick * clamp(r.w / 3, 0.12, 1))), rows.map((r) => at3(r.p, r.a, -r.w, r.N, 0.5 * o.thick * clamp(r.w / 3, 0.12, 1)))], { tag: 1 });
  // (the edge is told a little inside the last line, so that a line laid on it does not break up on the dots' steps)
  return { edge: line(o.seam ?? 0.9, 0.1 + 1.4 * (0.9 - (o.seam ?? 0.9)), 1), back: line(-1, 0, 1), ridge: line(ed, 0.6, 1) };
}
/** An arm: shoulder, elbow, wrist, with the swell of its muscles; thin. */
export function arm(sh: V3, el: V3, wr: V3, r: readonly [number, number, number, number, number]): Form {
  return grow(1.2, bent([sh, lerp3(sh, el, 0.45), el], [r[0], r[1], r[2]], 6), bent([el, lerp3(el, wr, 0.32), wr], [r[2], r[3], r[4]], 7));
}
/** The tone of a tongue of torn air at a place of it (`u` on from the steel, `w` across): five steps, each cut running aslant along the way the blade went. */
export const tornTone = (cuts: readonly [number, number, number, number]) => (d: { u: number; w: number }): readonly [number] => { const q = d.u + 0.34 * (d.w - 0.5) * (0.4 + d.u) + 0.02 * Math.sin(d.w * 23); return [q < cuts[0] ? 4 : q < cuts[1] ? 3 : q < cuts[2] ? 2 : q < cuts[3] ? 1 : 0]; };
/**
 * A TONGUE OF TORN AIR behind a blade. `at(m, a)`: the place `m` along the blade (0 its heel, 1 its point) had `a` degrees ago. It is broad at the steel and runs out in splinters: teeth along both its edges,
 * all pointing back the way it came, no two alike. `seed`: its own.
 */
export function tear(c: Clay, name: string, m: number, at: (m: number, a: number) => V3, o: { on: number; half: number; far: number; drift?: number; seed?: number; /** How many splinters have come loose of it. */ loose?: number }): void {
  const n = 72, sd = o.seed ?? 0, saw = (x: number): number => { const f = x - Math.floor(x); return Math.pow(f, 1.6); }, own = (k: number): number => { const x = Math.sin((k + sd * 7.3) * 91.7) * 4375.5; return x - Math.floor(x); };
  const edge = (t: number, s: number): number => { const q = t * (5.5 + s * 1.7) + own(s + 3) * 2, k = Math.floor(q); return (0.55 + 0.45 * own(k + s * 11)) * saw(q); };
  const rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = o.half * Math.pow(1 - t, 0.62), a = 2 + o.far * t, mid = o.on + (o.drift ?? 0) * t, lo = w * (1 - 0.62 * edge(t, 0)), hi = w * (1 - 0.62 * edge(t, 1)); return [at(mid - lo, a), at(mid - lo * 0.3, a), at(mid + hi * 0.3, a), at(mid + hi, a)]; });
  c.skin(name, m, rows);
  // (splinters that have come loose of it)
  for (let k = 0; k < (o.loose ?? 0); k++) { const t0 = 0.34 + 0.2 * k + 0.1 * own(k + 40), l = 0.07 + 0.05 * own(k + 50), y = o.on + (own(k + 60) > 0.5 ? 1 : -1) * o.half * (1.25 + 0.8 * own(k + 70)); c.flat(name, m, [at(y, 2 + o.far * t0), at(y + o.half * 0.2, 2 + o.far * (t0 + l * 0.35)), at(y + 0.01, 2 + o.far * (t0 + l)), at(y - o.half * 0.16, 2 + o.far * (t0 + l * 0.4))]); }
}
