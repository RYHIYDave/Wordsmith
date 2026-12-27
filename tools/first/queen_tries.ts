// The six tries as clay, for tools/first/queen_shapes.ts. Shapes only.
import { Clay, add, at3, clamp, curve, even, hang, lerp3, mixn, mul, norm, ramp, sm, sub } from '../../src/art/first/queen_solid';
import type { V3 } from '../../src/art/first/queen_solid';

const PL: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0], TO: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
/** A place by the picture from in front: so far to the right, so far up, so far toward the eye. */
const pic = (x: number, up: number, to = 0): V3 => { const p = add(mul(PL, -x / 1.1547), mul(TO, to)); return [p[0], p[1], up + to * 0.57735]; };
const grey = ramp('#0a0812', '#1a1626', '#2c2640', '#48405c', '#6c6480', '#9890a8', '#c8c0d0', '#f0ece8');
export type B = { c: Clay; m: number };
const mk = (): B => { const c = new Clay(); return { c, m: c.stuff({ ramp: grey, gain: 1.1 }) }; };
const tube = (b: B, name: string, pts: readonly V3[], r: readonly number[], n = 8): void => { b.c.tube(name, b.m, pts, r, { n, steps: 16 }); };
const sheet = (b: B, name: string, rows: readonly (readonly V3[])[]): void => b.c.skin(name, b.m, rows);
/** A body by the picture: head, neck, chest, waist, hip, knee, foot. */
function body(b: B, o: { head: V3; neck: V3; chest: V3; waist: V3; hip: V3; knees: [V3, V3]; toes: [V3, V3]; shL: V3; shR: V3; elL: V3; elR: V3; haL: V3; haR: V3; legs?: boolean }): void {
  tube(b, 'trunk', [o.neck, o.chest, o.waist, o.hip], [5.4, 7.2, 4.4, 8], 12);
  tube(b, 'neck', [o.neck, o.head], [2.6, 2.4]);
  b.c.tube('head', b.m, [add(o.head, [0.6, 0, -6]), add(o.head, [0, 0, -2]), add(o.head, [-0.6, 0, 3]), add(o.head, [-0.8, 0, 6])], [2, 4, 4.6, 2.5], { n: 12, steps: 10 });
  for (const [s, e, h, n] of [[o.shL, o.elL, o.haL, 'armL'], [o.shR, o.elR, o.haR, 'armR']] as const) { tube(b, n, [o.neck, s], [3, 3]); tube(b, n, [s, e, h], [2.9, 2, 1.5]); tube(b, n, [h, add(h, mul(norm(sub(h, e)), 8))], [1.8, 0.5]); }
  if (o.legs !== false) o.knees.forEach((k, i) => tube(b, `leg${i}`, [add(o.hip, [0, i ? -3.4 : 3.4, -2]), k, lerp3(k, o.toes[i], 0.86), o.toes[i]], [5.4, 3.6, 2.2, 1]));
}
function scythe(b: B, butt: V3, head: V3, arc: readonly V3[], w: readonly number[]): void {
  tube(b, 'haft', [butt, head], [1.3, 1.5]);
  const q = curve(arc, 8), n = q.length - 1, rows = q.map((p, i) => { const t = norm(sub(q[Math.min(n, i + 1)], q[Math.max(0, i - 1)])), side = norm([t[1] * 0 + t[2] * TO[1] - t[1] * TO[2], t[0] * TO[2] - t[2] * TO[0], t[1] * TO[0] - t[0] * TO[1]] as V3), k = i / n, ww = w[Math.min(w.length - 1, Math.floor(k * (w.length - 1)))] * (1 - (k * (w.length - 1)) % 1) + w[Math.min(w.length - 1, Math.floor(k * (w.length - 1)) + 1)] * ((k * (w.length - 1)) % 1); return [at3(p, side, -ww), p, at3(p, side, ww)]; });
  sheet(b, 'blade', rows);
}

const U: V3 = [0, 0, 1], BACK: V3 = mul(PL, -1);
/** Thin branches grown out of a brow: from a root, a way, how long, forks. */
function branch(b: B, root: V3, way: V3, bow: V3, long: number, r: number, forks: readonly [number, V3, number][]): void {
  const at = (t: number): V3 => at3(at3(root, way, long * t), bow, long * 0.28 * Math.sin(t * Math.PI * 0.8));
  tube(b, 'crown', [0, 0.25, 0.5, 0.75, 1].map(at), [r, r * 0.85, r * 0.65, r * 0.45, 0.2], 6);
  for (const [t, w, l] of forks) tube(b, 'crown', [at(t), at3(at3(at(t), w, l * 0.5), way, l * 0.14), at3(at3(at(t), w, l * 0.82), way, l * 0.55)], [r * 0.6, r * 0.45, 0.2], 6);
}
function deadHand(b: B, x: number, y: number, z: number, lean: V3 = [0, 0, 0]): void {
  tube(b, 'dead', [[x + lean[0] * 0.6, y + lean[1] * 0.6, -1], [x + lean[0] * 0.2, y + lean[1] * 0.2, z * 0.5], [x, y, z - 2]], [2.1, 1.7, 1.3], 7);
  for (let i = 0; i < 4; i++) tube(b, 'dead', [[x + (i - 1.5) * 0.9, y + (i - 1.5) * 0.9, z - 3], [x + (i - 1.5) * 1.5, y + (i - 1.5) * 1.5, z + 0.6], [x + (i - 1.5) * 1.5 + 0.8, y + (i - 1.5) * 1.4 - 0.8, z + 2.6]], [0.8, 0.7, 0.4], 5);
}
/** A cloak from the shoulders to a hem held at points of a line on the floor's plan. */
function cloak(o: { top: readonly V3[]; hem: readonly V3[]; long: number; wide: number; held: readonly number[]; water: V3; solids?: { a: V3; b: V3; ra: number; rb: number }[]; stiff?: number; weight?: number; nu?: number; nv?: number; secs?: number }): V3[][] {
  const nu = o.nu ?? 34, nv = o.nv ?? 40, T = even(o.top, 60), H = even(o.hem, 60), at = (l: readonly V3[], u: number): V3 => { const x = clamp(u) * 60, i = Math.min(59, Math.floor(x)); return lerp3(l[i], l[i + 1], x - i); };
  const w0 = o.top.length > 1 ? T.slice(1).reduce((s, p, i) => s + Math.hypot(...sub(p, T[i])), 0) * 1.25 : 20, hold = new Set(o.held.map((u) => Math.round(u * nu)));
  return hang({ nu, nv, from: (u, v) => { const a = at(T, u), b = at(H, u), m = lerp3(a, b, v); return add(m, [0, 0, 5 * Math.sin(v * Math.PI)]); }, flat: (u, v) => [(u - 0.5) * mixn(w0, o.wide, sm(v * 1.1)), v * o.long * (0.86 + 0.14 * Math.sin(u * Math.PI))],
    held: (i, j) => (j === 0 ? at(T, i / nu) : j === nv && hold.has(i) ? at(H, i / nu) : null), solids: o.solids, floor: 1, weight: o.weight ?? 40, water: () => o.water, face: 2.4, along: 0.4, stiff: o.stiff ?? 0.25, secs: o.secs ?? 3, rate: 60, mend: 8, calm: 2 });
}
const bodySolids = (hip: V3, waist: V3, chest: V3, neck: V3, knee: V3, toe: V3): { a: V3; b: V3; ra: number; rb: number }[] => [{ a: neck, b: chest, ra: 6, rb: 8.5 }, { a: chest, b: waist, ra: 8.5, rb: 6 }, { a: waist, b: hip, ra: 6, rb: 9.6 }, { a: hip, b: knee, ra: 9.6, rb: 6.5 }, { a: knee, b: toe, ra: 6.5, rb: 3.5 }];

/** Seven stems grown out of a band over the brow, swept back, each with a fork or two; the middle ones tallest. */
export function windCrown(b: B, head: V3, o: { n?: number; long?: number; back?: number; out?: number; r?: number } = {}): void {
  const n = o.n ?? 7, L = o.long ?? 30, bk = o.back ?? 0.7, ou = o.out ?? 0.55;
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * 2 - 1, a = s * 1.75, f = Math.cos(a), l = -Math.sin(a), root: V3 = add(head, [f * 4.2, l * 4.4, 3.4 + 1.2 * f]), k = 1 - 0.38 * Math.abs(s) + (i % 2 ? 0.12 : -0.05), way = norm([-bk - 0.15 * (1 - f), l * ou, 1]);
    const at = (v: number): V3 => at3(at3(root, way, L * k * v), norm([0.5, l * 0.9, 0.2]), L * 0.2 * Math.sin(v * Math.PI * 0.75));
    tube(b, 'crown', [0, 0.2, 0.45, 0.7, 1].map(at), [(o.r ?? 1.7) * 1.05, o.r ?? 1.7, (o.r ?? 1.7) * 0.7, (o.r ?? 1.7) * 0.5, 0.15], 6);
    const fork = (v: number, w: V3, q: number): void => tube(b, 'crown', [at(v), at3(at3(at(v), w, q * 0.45), way, q * 0.1), at3(at3(at(v), w, q * 0.7), way, q * 0.62)], [(o.r ?? 1.7) * 0.62, (o.r ?? 1.7) * 0.5, 0.15], 6);
    fork(0.42, norm([-0.6, (i % 2 ? 1 : -1) * 0.6, 0.35]), 9 * k);
    if (i % 2 === 0) fork(0.62, norm([0.35, (i % 4 ? 1 : -1) * 0.8, 0.5]), 7 * k);
  }
}
/** A coronet of broad curved blades of bone: flared, their tips turning in again. */
export function clawCrown(b: B, head: V3, o: { n?: number; tall?: number; flare?: number; lean?: number; wide?: number; tips?: readonly number[] } = {}): void {
  const n = o.n ?? 7, T = o.tall ?? 20, up = norm([-(o.lean ?? 0.3), 0, 1]), f0 = norm([1, 0, o.lean ?? 0.3]), W = o.wide ?? 3.1;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.0) / n) * Math.PI * 2, out = add(mul(f0, Math.cos(a)), [0, Math.sin(a), 0] as V3), side = add(mul(f0, -Math.sin(a)), [0, Math.cos(a), 0] as V3), k = o.tips?.[i % o.tips.length] ?? 1;
    const P = (v: number): V3 => at3(at3(add(head, [0, 0, 3]), out, 5 + (o.flare ?? 5) * Math.sin(v * Math.PI * 0.78)), up, T * k * v);
    const rows = Array.from({ length: 13 }, (_, j) => { const v = j / 12, w = W * (v < 0.25 ? 1 : 1 - Math.pow((v - 0.25) / 0.75, 1.7)) + 0.12; return [at3(P(v), side, -w), at3(P(v), out, 0.9 * (1 - v)), at3(P(v), side, w)]; });
    sheet(b, 'crown', rows);
  }
  b.c.tube('crown', b.m, Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return at3(at3(add(head, [0, 0, 3.4]), f0, Math.cos(a) * 5.2, [0, 1, 0], Math.sin(a) * 5.2), up, -1.5 * Math.max(0, Math.cos(a))); }), [1.6, 1.6], { n: 6, steps: 24 });
}

/** A dead hand out of the floor: a thin forearm, a palm, four spread fingers and a thumb; `shut`: 0 spread wide, 1 closed over a hem. */
export function reaching(b: B, foot: V3, wrist: V3, face: V3, shut = 0, k = 1): void {
  const z = norm(sub(wrist, lerp3(foot, wrist, 0.6))), x = norm(sub(face, mul(z, face[0] * z[0] + face[1] * z[1] + face[2] * z[2]))), y: V3 = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  tube(b, 'dead', [foot, lerp3(foot, wrist, 0.5), wrist], [2.0 * k, 1.8 * k, 1.15 * k], 8);
  b.c.tube('dead', b.m, [wrist, at3(wrist, z, 2 * k), at3(wrist, z, 4.4 * k)], [1.0 * k, 1.1 * k, 0.8 * k], { ry: [1.2 * k, 2.3 * k, 2.6 * k], ref: x, n: 8, steps: 6 });
  for (let i = 0; i < 4; i++) { const s = (i - 1.5) / 1.5, w = norm(add(z, mul(y, s * 0.55 * (1 - shut)))), p0 = at3(at3(wrist, z, 4.2 * k), y, s * 2.1 * k), p1 = at3(p0, w, (3.2 - Math.abs(s) * 0.5) * k, x, 0.4 * shut), p2 = at3(p1, norm(add(mul(w, 1 - shut * 0.9), mul(x, 0.55 + shut))), 2.8 * k); tube(b, 'dead', [p0, p1, p2], [0.85 * k, 0.75 * k, 0.3 * k], 6); }
  tube(b, 'dead', [at3(at3(wrist, z, 1.4 * k), y, -2 * k), at3(at3(wrist, z, 3.2 * k), y, -4.6 * k), at3(at3(wrist, z, 5.6 * k), y, -5 * k, x, 1)], [0.95 * k, 0.8 * k, 0.3 * k], 6);
}
export function fill(t: Record<string, () => B>): void {
  const slim = (b: B, o: Parameters<typeof body>[1]): void => body(b, { ...o, legs: false });
  const lean = { neck: [0.5, 0, 76] as V3, head: [3, 0, 86] as V3 };
  /** The train: from the shoulders down her back, then out along the floor, carried; `path`: its middle line; `wide` across it, along it. */
  const train = (path: readonly V3[], wide: readonly number[], held: readonly (readonly [number, number, number])[], o: { nu?: number; nv?: number; long: number; water: V3; solids: { a: V3; b: V3; ra: number; rb: number }[]; stiff?: number; weight?: number; across0?: V3 }): { rows: V3[][]; hands: V3[] } => {
    const nu = o.nu ?? 28, nv = o.nv ?? 64, C = even(path, 80), rd = (v: number): number => { const x = clamp(v) * (wide.length - 1), i = Math.min(wide.length - 2, Math.floor(x)); return mixn(wide[i], wide[i + 1], sm(x - i)); };
    const mid = (v: number): V3 => { const x = clamp(v) * 80, i = Math.min(79, Math.floor(x)); return lerp3(C[i], C[i + 1], x - i); };
    const across = (v: number): V3 => { const a = mid(Math.max(0, v - 0.03)), c = mid(Math.min(1, v + 0.03)), d = sub(c, a), fl: V3 = norm([-d[1], d[0], 0], [0, 1, 0]); return norm(lerp3([0, 1, 0], Math.hypot(d[0], d[1]) > 0.5 ? mul(fl, fl[1] + fl[0] >= 0 ? 1 : -1) : [0, 1, 0], sm((v - 0.15) / 0.3))); };
    const at = (u: number, v: number): V3 => at3(mid(v), across(v), (u - 0.5) * rd(v));
    const hands: V3[] = [], hold = new Map<string, V3>();
    for (const [u, v, z] of held) { const i = Math.round(u * nu), j = Math.round(v * nv), p = at(u, v), q: V3 = [p[0], p[1], z]; hold.set(`${i},${j}`, q); hold.set(`${Math.min(nu, i + 1)},${j}`, add(q, [0, 0, -0.4])); hands.push(q); }
    const top = (i: number): V3 => { const u = i / nu, a = (u - 0.5) * Math.PI * 0.92; return [-6.4 * Math.cos(a) + 0.6, Math.sin(a) * 9.4, 77.4 - 3.4 * Math.abs(u - 0.5) * 2]; };
    return { hands, rows: hang({ nu, nv, from: at, flat: (u, v) => [(u - 0.5) * rd(v) * 1.12, v * o.long], held: (i, j) => (j === 0 ? top(i) : hold.get(`${i},${j}`) ?? null), solids: o.solids, floor: 1.2, weight: o.weight ?? 70, water: () => o.water, face: 1.6, along: 0.3, stiff: o.stiff ?? 0.15, secs: 3, rate: 60, mend: 10, calm: 2 }) };
  };
  const cBody = (b: B): { hip: V3; waist: V3; chest: V3; neck: V3; head: V3 } => {
    const hip: V3 = [1.6, 0.5, 51], waist: V3 = [-0.6, 0, 60], chest: V3 = [2.4, 0, 68], { neck, head } = lean;
    slim(b, { head, neck, chest, waist, hip, knees: [[0, 3, 31], [-3, -3, 32]], toes: [[-9, 2, 8], [-13, -2, 11]], shL: [-0.5, 8.6, 73.5], shR: [1, -8.8, 74.5], elL: [-7, 16, 63], elR: [9, -17, 70], haL: [1, 19, 53], haR: [20, -23, 67] });
    tube(b, 'gown', [hip, [0.6, 0.4, 41], [-1, 0, 29], [-4, 1, 18], [-10, 3, 8]], [8.4, 7.4, 6.2, 5.6, 0.5], 12);
    return { hip, waist, chest, neck, head };
  };
  const hands = (b: B, hs: readonly V3[], way: V3): void => hs.forEach((h, i) => { const l = mul(way, 5 + (i % 3) * 2); tube(b, 'dead', [[h[0] - l[0], h[1] - l[1], -1], [h[0] - l[0] * 0.7, h[1] - l[1] * 0.7, h[2] * 0.52], [h[0], h[1], h[2] - 3]], [1.9, 1.6, 1.2], 7); for (let q = 0; q < 4; q++) tube(b, 'dead', [[h[0] + (q - 1.5) * 0.8, h[1] + (q - 1.5) * 0.5, h[2] - 3.4], [h[0] + (q - 1.5) * 1.5, h[1] + (q - 1.5) * 0.9 + 1.2, h[2] - 0.4], [h[0] + (q - 1.5) * 1.4 - 1, h[1] + (q - 1.5) * 0.9 - 0.6, h[2] + 1.6]], [0.75, 0.7, 0.35], 5); });
  const hairs = (b: B, head: V3, ends: V3, n: number, spread: number): void => { for (let i = 0; i < n; i++) { const s = (i / (n - 1)) * 2 - 1; tube(b, 'hair', curve([add(head, [-3, s * 3, 2 - Math.abs(s) * 2]), at3(add(head, [-9, s * 4, -7]), U, -2 * i), add(add(head, mul(ends, 0.6)), [0, s * spread * 0.5, -s * spread * 0.6 + 4]), add(add(head, ends), [0, s * spread * 0.6, -s * spread])], 5), [2, 2.9, 2.3, 0.25], 7); } };
  const cs = (o: { hip: V3; waist: V3; chest: V3; neck: V3 }): { a: V3; b: V3; ra: number; rb: number }[] => bodySolids(o.hip, o.waist, o.chest, o.neck, [-1, 0, 30], [-7, 2, 10]);
  const softTrain = (o: { hip: V3; waist: V3; chest: V3; neck: V3 }, path: readonly V3[], wide: readonly number[], held: readonly (readonly [number, number, number])[], long: number, water: V3): { rows: V3[][]; hands: V3[] } => train(path, wide, held, { long, water, solids: cs(o), weight: 34, stiff: 0.5, nu: 24, nv: 60 });
  const cArm = (b: B, sh: V3, el: V3, ha: V3, tip: V3): void => { tube(b, 'armR', curve([sh, lerp3(sh, el, 0.5), el, lerp3(el, ha, 0.5), ha], 4), [2.8, 2.4, 2, 1.8, 1.2]); b.c.tube('armR', b.m, curve([ha, lerp3(ha, tip, 0.5), tip], 4), [1.0, 1.1, 0.3], { ry: [1.4, 2.1, 0.4], n: 8, steps: 8 }); };
  const moon = (b: B, haL: V3, d: V3, long: number, before: number, arc: readonly (readonly [number, number])[], dp: number): void => scythe(b, at3(haL, d, -before), at3(haL, d, long), arc.map(([x, u]) => pic(x, u, dp)), [2.6, 4.6, 5.6, 5, 3.4, 0.2]);
  const cFig = (b: B, x0 = 0): { hip: V3; waist: V3; chest: V3; neck: V3; head: V3; haL: V3 } => {
    const hip: V3 = [2.2 + x0, 0.5, 52], waist: V3 = [-0.8 + x0, 0, 61], chest: V3 = [2.6 + x0, 0, 69], neck: V3 = [0.2 + x0, 0, 77.5], head: V3 = [2.6 + x0, 0, 88], haL: V3 = [-2, 20, 54];
    tube(b, 'trunk', [neck, chest, waist, hip], [5, 7, 4.3, 7.8], 12); tube(b, 'neck', [neck, head], [2.3, 2.1]);
    b.c.tube('head', b.m, [add(head, [0.6, 0, -6]), add(head, [0, 0, -2]), add(head, [-0.6, 0, 3]), add(head, [-0.8, 0, 6])], [2, 3.9, 4.4, 2.5], { n: 12, steps: 10 });
    for (const [s, e, h] of [[[-0.8 + x0, 8.2, 75.4], [-7, 15.5, 65], haL]] as [V3, V3, V3][]) { tube(b, 'armL', [neck, s], [2.8, 2.8]); tube(b, 'armL', [s, e, h], [2.7, 1.9, 1.4]); }
    tube(b, 'armR', [neck, [1 + x0, -8.4, 76]], [2.8, 2.8]);
    tube(b, 'gown', curve([hip, [1.4 + x0, 0.4, 43], [-0.8 + x0, 0, 32], [-4 + x0, 1, 22], [-10 + x0, 4, 13], [-20 + x0, 11, 9]], 5), [8.2, 7.4, 6, 4.8, 3.2, 0.3], 12);
    return { hip, waist, chest, neck, head, haL };
  };
  const locks = (b: B, head: V3, paths: readonly (readonly V3[])[], r: number): void => paths.forEach((p) => tube(b, 'hair', curve(p.map((q) => add(head, q)), 6), [r * 0.7, r, r * 0.85, r * 0.55, 0.15], 7));
  // C1: the train straight off to her side, borne low; the blade a moon at her back
  t.c1 = () => {
    const b = mk(), o = cFig(b), d = norm(add(BACK, [0, 0, 0.3]));
    cArm(b, [1, -8.4, 76], [10, -17, 74], [20, -23, 70], [27, -27, 65]);
    moon(b, o.haL, d, 50, 10, [[66, 60], [78, 72], [82, 90], [76, 107], [58, 119], [40, 121]], 13);
    const tr = softTrain(o, [[-5.4, 0, 78], [-8, 0, 58], [-10, 1, 38], [-16, 6, 23], [-27, 17, 17], [-40, 31, 16], [-53, 47, 11]], [17, 20, 28, 34, 34, 24, 3], [[0, 0.56, 17], [0, 0.78, 18], [1, 0.62, 16], [1, 0.86, 16]], 128, [-10, 12, 2]);
    sheet(b, 'train', tr.rows);
    for (const h of tr.hands) reaching(b, [h[0] + 5, h[1] - 5, 0], [h[0] + 0.6, h[1] - 0.6, h[2] - 5.4], TO, 0.9);
    reaching(b, [14, 6, 0], [12, 8, 9], TO, 0.05); reaching(b, [-52, 62, 0], [-50, 58, 8], TO, 0);
    locks(b, o.head, [[[-3, -2, 2], [-9, 0, -2], [-15, 7, -7], [-22, 16, -5], [-31, 26, -10]], [[-3, 0, 0], [-8, 3, -7], [-13, 10, -13], [-20, 18, -14], [-27, 28, -22]], [[-2, 3, 0], [-6, 6, -10], [-9, 11, -20], [-15, 18, -25], [-20, 28, -34]]], 2.7);
    windCrown(b, o.head, { long: 27, back: 0.75, r: 1.5 });
    return b;
  };
  // C2: the same, the train out of her own hips, one long low wave; hair up in the water
  t.c2 = () => {
    const b = mk(), o = cFig(b), d = norm(add(BACK, [0, 0, 0.16]));
    cArm(b, [1, -8.4, 76], [10, -17, 71], [21, -22, 73], [29, -26, 70]);
    moon(b, o.haL, d, 56, 10, [[72, 53], [84, 66], [87, 84], [80, 101], [64, 112], [46, 115]], 13);
    const tr = softTrain(o, [[-5.4, 0, 78], [-7.4, 0, 60], [-9, 1, 42], [-15, 6, 25], [-28, 18, 20], [-42, 33, 19], [-56, 50, 22]], [16, 15, 18, 28, 34, 26, 3], [[0, 0.6, 20], [0, 0.82, 22], [1, 0.66, 18], [1, 0.88, 20]], 130, [-10, 14, 6]);
    sheet(b, 'train', tr.rows);
    for (const h of tr.hands) reaching(b, [h[0] + 6, h[1] - 6, 0], [h[0] + 0.6, h[1] - 0.6, h[2] - 5.4], TO, 0.9, 1.1);
    reaching(b, [13, 9, 0], [10, 10, 9], TO, 0.05, 1.1); reaching(b, [2, -14, 0], [0, -12, 10], TO, 0, 1.1); reaching(b, [-56, 64, 0], [-54, 60, 10], TO, 0, 1.1);
    locks(b, o.head, [[[-3, -2, 3], [-9, 0, 3], [-16, 6, -1], [-24, 14, 2], [-33, 24, -3]], [[-3, 0, 1], [-9, 3, -4], [-15, 10, -10], [-23, 18, -9], [-32, 28, -15]], [[-2, 3, 0], [-6, 6, -9], [-10, 12, -18], [-17, 19, -21], [-24, 30, -29]]], 2.7);
    windCrown(b, o.head, { long: 24, back: 1.0, r: 1.5, n: 9 });
    return b;
  };
  t.c3 = t.c1;
  const plate = (b: B, sh: V3, out: V3, r: number): void => { for (const [d, k] of [[0, 1], [3.4, 0.9], [6.4, 0.78]]) b.c.tube('plate', b.m, [at3(at3(sh, U, 4.6 - d), out, 0.4), at3(at3(sh, U, 1.6 - d), out, 1.4), at3(at3(sh, U, -2.6 - d), out, 2)], [r * 0.35 * k, r * 0.92 * k, r * k], { n: 12, steps: 8 }); };
  const dBody = (b: B, haR: V3, haL: V3, elR: V3, elL: V3, z = 0): { hip: V3; waist: V3; chest: V3; neck: V3; head: V3; solids: { a: V3; b: V3; ra: number; rb: number }[] } => {
    const hip: V3 = [1, 0.6, 47 + z], waist: V3 = [-0.4, 0, 56.5 + z], chest: V3 = [2.2, 0, 65 + z], neck: V3 = [0.6, 0, 73 + z], head: V3 = [2.6, 0, 83 + z];
    body(b, { head, neck, chest, waist, hip, knees: [[6, 3.2, 28 + z], [-2, -3, 28 + z]], toes: [[3, 2.4, 4 + z], [-8, -2, 7 + z]], shL: [0.4, 10, 70 + z], shR: [0.4, -10, 70.5 + z], elL, elR, haL, haR });
    plate(b, [0.4, 10, 70 + z], [0, 1, 0], 6.8); plate(b, [0.4, -10, 70.5 + z], [0, -1, 0], 6.8);
    return { hip, waist, chest, neck, head, solids: bodySolids(hip, waist, chest, neck, [2, 0, 28 + z], [-3, 0, 6 + z]) };
  };
  /** The blade flat over the floor as a real one lies, round before her: its heel at her near side, its point ahead of her. */
  const flatMoon = (b: B, heel: V3, butt: V3, arc: readonly V3[], w: readonly number[]): void => {
    tube(b, 'haft', [butt, heel], [1.2, 1.5]);
    const q = curve(arc, 8), n = q.length - 1; sheet(b, 'blade', q.map((p, i) => { const g = norm(sub(q[Math.min(n, i + 1)], q[Math.max(0, i - 1)])), sd: V3 = norm([-g[1], g[0], 0]), k = (i / n) * (w.length - 1), j = Math.min(w.length - 2, Math.floor(k)), ww = mixn(w[j], w[j + 1], k - j); return [at3(p, sd, -ww, U, 0.8), at3(p, sd, 0, U, 1.4), at3(p, sd, ww)]; }));
  };
  /** A heavy mantle hung from both shoulders in slow water. */
  const mantle = (o: { hip: V3; waist: V3; chest: V3; neck: V3; solids: { a: V3; b: V3; ra: number; rb: number }[] }, z: number, long: number, wide: number, water: (p: V3, s: number) => V3, from: (u: number, v: number) => V3, secs = 2.4): V3[][] => {
    const nu = 34, nv = 46, top = (u: number): V3 => { const a = (u - 0.5) * Math.PI; return [-7 * Math.cos(a) + 1.4, Math.sin(a) * 11.4, 75.6 + z - 2.4 * Math.abs(u - 0.5) * 2]; };
    return hang({ nu, nv, from: (u, v) => (v === 0 ? top(u) : from(u, v)), flat: (u, v) => [(u - 0.5) * mixn(27, wide, Math.pow(v, 0.7)), v * long * (1 - 0.1 * Math.abs(u - 0.5))], held: (i, j) => (j === 0 ? top(i / nu) : null), solids: o.solids, floor: 1.4, weight: 48, water, face: 2.6, along: 0.3, stiff: 0.8, secs, rate: 60, mend: 12, calm: 4 });
  };
  const arcD: V3[] = [pic(60, -4, 12), pic(56, -14, 26), pic(38, -21, 40), pic(12, -22, 44), pic(-14, -15, 36), pic(-34, -3, 20)];
  // D1: the mantle thrown out behind her in one wave, the near arm on the haft at her shoulder
  t.d1 = () => {
    const b = mk(), z = 6, haR: V3 = [17, -28, 74], haL: V3 = [-14, 30, 50], o = dBody(b, haR, haL, [7, -21, 72], [-9, 21, 60], z);
    flatMoon(b, pic(60, -3, 12), at3(haL, norm(sub(haL, pic(60, -3, 12))), 46), arcD, [2.4, 5, 6, 5.4, 3.8, 0.2]);
    sheet(b, 'mantle', mantle(o, z, 92, 84, (p) => [-30 + p[2] * 0.12, 26, 9 + 8 * Math.sin(p[1] * 0.09)], (u, v) => [-8 - v * 60, (u - 0.5) * (22 + 50 * v) + v * 34, 76 + z - v * 46]));
    clawCrown(b, o.head, { n: 7, tall: 18, flare: 6, wide: 3.3, lean: 0.4 });
    return b;
  };
  // D2: the same, the mantle fuller and lower, its end lying out on the floor's own height; a broad low crown
  t.d2 = () => {
    const b = mk(), z = 6, haR: V3 = [20, -25, 66], haL: V3 = [-14, 30, 50], o = dBody(b, haR, haL, [8, -20, 69], [-9, 21, 60], z);
    flatMoon(b, pic(60, -3, 12), at3(haL, norm(sub(haL, pic(60, -3, 12))), 46), arcD, [2.4, 5, 6, 5.4, 3.8, 0.2]);
    sheet(b, 'mantle', mantle(o, z, 104, 104, (p) => [-22, 24, p[2] < 30 ? 12 : -2], (u, v) => [-8 - v * 48, (u - 0.5) * (22 + 60 * v) + v * 30, 76 + z - v * 60]));
    clawCrown(b, o.head, { n: 5, tall: 15, flare: 8, wide: 4.4, lean: 0.35 });
    return b;
  };
  // D3: the same, the mantle carried round before her on the far side too
  t.d3 = () => {
    const b = mk(), z = 6, haR: V3 = [17, -28, 74], haL: V3 = [-14, 30, 50], o = dBody(b, haR, haL, [7, -21, 72], [-9, 21, 60], z);
    flatMoon(b, pic(60, -3, 12), at3(haL, norm(sub(haL, pic(60, -3, 12))), 46), arcD, [2.4, 5, 6, 5.4, 3.8, 0.2]);
    sheet(b, 'mantle', mantle(o, z, 100, 130, (p) => { const r = Math.hypot(p[0], p[1]) || 1; return [(-p[1] / r) * 26 + (p[0] / r) * 10, (p[0] / r) * 26 + (p[1] / r) * 10, 6]; }, (u, v) => { const a = (mixn(75, 285, u) + 40 * v) * Math.PI / 180, r = 8 + 40 * v; return [Math.cos(a) * r, Math.sin(a) * r, 76 + z - v * 62]; }));
    clawCrown(b, o.head, { n: 9, tall: 20, flare: 4, wide: 2.6, lean: 0.5 });
    return b;
  };
}
