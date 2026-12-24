// THE MOUNTAIN'S SECOND HALF, WHAT THEY ARE MADE OF (behind the switch MOUNTAIN_TWO_ANEW, off: godot/scripts/act1/mountain_two.gd): the Quarry
// Golem (6), the Cliff Crawler (7), the scorpion (8), the twisted deer (9), the Eyespawn and the Drowned (10). Painted by the hand of the
// mountain's first five (mountain_solid.ts: one light from the upper left, its hard shadow on the figure itself, seven tones a stuff that turn
// violet as they darken, the enemy's pink only as an edge on the side away from the light). Here are their own stuffs, and how a block, a plate and
// a limb of theirs is cut: flat pieces with edges, a chipped rim that takes the light.
import { along, at, turned, WORLD } from './dead_solid';
import { Body, add, clamp, cross, dot, hash, mix3, mul, norm, paint, sub } from './mountain_solid';
import type { Clip, Entry, Fr, Kit, M, Pose, Shown, Stuff, V3 } from './mountain_solid';

const hex = (s: string): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as unknown as readonly [number, number, number];
const S: Record<string, Stuff> = {
  void: { r: ['#07040f', '#0b0718', '#110a22', '#180f2c', '#201436', '#2a1a42', '#35224e'], soak: -0.3 },
  ember: { r: ['#6a0f42', '#a01c54', '#e83a6c', '#ff6a5c', '#ffa844', '#ffdc84', '#fffbe0'], own: 0.7 },
  eye: { r: ['#a01850', '#ff3a78', '#ff7a5c', '#ffb84c', '#ffe08a', '#fff6cc', '#ffffff'], own: 0.5, bare: true },
  dust: { r: ['#4c4668', '#6a637e', '#8a8290', '#aca094', '#cbbda0', '#e4d8b8', '#f8f2dc'], own: 0.45, bare: true, a: 150 },
  // THE GOLEM: the new quarry's stone, blue in its shade; a warmer bed of it; slate; the masons' iron
  stone: { r: ['#1a1836', '#33335c', '#545a84', '#858598', '#b9ab98', '#dccaa4', '#f6ebc8'], soak: -0.03 },
  ochre: { r: ['#20163a', '#403058', '#6a4e62', '#947062', '#b89264', '#d8b684', '#f2dcae'], soak: -0.03 },
  slate: { r: ['#120f28', '#22203f', '#36365a', '#505270', '#71768c', '#9ba0a8', '#d2d4d0'], soak: -0.06 },
  iron: { r: ['#0b0c1c', '#181a30', '#2a2e44', '#43495a', '#646a74', '#93968f', '#cfccba'], wet: 0.25, soak: 0 },
  // THE CRAWLER: dusky plum plates, their hind edge pale; a belly and legs of old rust; horn
  shell: { r: ['#140a30', '#25124c', '#3b1e6e', '#562f90', '#6c44a2', '#8a66ba', '#b89ad8'], wet: 0.12, soak: -0.17, hard: 14 },
  lip: { r: ['#1a1240', '#32226a', '#503a92', '#7459b4', '#9a80d0', '#c0aae6', '#ece2fa'], soak: -0.02 },
  leg: { r: ['#0e0c26', '#1a183c', '#2a2856', '#3f3c72', '#5a568e', '#8480ac', '#c0bcd4'], soak: -0.03 },
  horn: { r: ['#241834', '#4a3240', '#7a5a48', '#ac8856', '#d4b478', '#f0dca8', '#fffae0'], wet: 0.25 },
  // THE SCORPION: plates of the canyon's red rock, sanded pale where the wind took them; what glows in its sting; its acid
  plate: { r: ['#0a0a1e', '#141632', '#23264c', '#383c68', '#565a86', '#7c80a2', '#bcc0d4'], wet: 0.14, soak: -0.2 },
  joint: { r: ['#1a0c20', '#34142a', '#5a2230', '#863a34', '#aa5a42', '#cc8a62', '#eec69c'], soak: -0.02 },
  sting: { r: ['#4a1038', '#861c50', '#c83464', '#f0607a', '#ff9a94', '#ffd0b8', '#fff6e8'], soak: 0.06 },
  acid: { r: ['#2a3228', '#495232', '#6e763e', '#989c50', '#c4c272', '#ecea9e', '#fcfce0'], own: 0.55, bare: true },
  // THE DEER: the Stag's own hide in torn plates, russet over plum; bone; the thorn that grows through it; hanging moss
  hide: { r: ['#170d22', '#2c1a30', '#482c3a', '#694642', '#8c664e', '#b08c68', '#dcc49a'], soak: -0.05 },
  hidedark: { r: ['#100a1e', '#1f142b', '#322035', '#4a313d', '#654848', '#86685a', '#b49a7e'], soak: -0.1 },
  bone: { r: ['#211a3c', '#40345a', '#6c5a74', '#9c8a8c', '#c8b8a0', '#e6d9ba', '#fbf5e2'], soak: 0.04 },
  thorn: { r: ['#0e0a1c', '#1c1428', '#302232', '#4a363a', '#6a5246', '#927a5c', '#c4b088'], soak: -0.04 },
  moss: { r: ['#0e1024', '#1a2032', '#293638', '#3c4e40', '#566a4a', '#7e8c60', '#b4bc88'], soak: -0.06, opt: true },
  // THE EYESPAWN, out of the Drowned Eye: peat, bark, roots, raw flesh where it opens, one gold eye
  bark: { r: ['#0b0818', '#1a132a', '#2d2438', '#483b3c', '#6a5745', '#988060', '#ccb88c'], soak: -0.02 },
  peat: { r: ['#090818', '#141227', '#232034', '#363338', '#524c3e', '#7d7455', '#b2a87e'], soak: -0.06 },
  root: { r: ['#120c1c', '#231a28', '#3a2c34', '#574540', '#7a634e', '#a58c68', '#d4c194'], soak: -0.02 },
  flesh: { r: ['#100818', '#260f24', '#40182c', '#622738', '#853f48', '#ac6a62', '#d8a890'], soak: -0.02 },
  gold: { r: ['#54261a', '#93521a', '#cf8c22', '#f2be3a', '#ffe07a', '#fff6c8', '#ffffff'], own: 0.5 },
  beam: { r: ['#a01850', '#e8407a', '#ff8a5c', '#ffc050', '#ffe690', '#fff8d8', '#ffffff'], own: 0.7, bare: true },
  // THE DROWNED, as the men in his belly are painted: rust and black iron, a soaked coat, weed, pale skin; bog water, rime
  coat: { r: ['#0e0d20', '#1a1b32', '#2b2e44', '#424653', '#5e6260', '#84876f', '#b8b890'], soak: 0.05 },
  weed: { r: ['#090b18', '#141a28', '#212c2e', '#344236', '#4e5c40', '#737e54', '#a8ac78'], soak: -0.03 },
  pale: { r: ['#16122a', '#2e2a40', '#4c4a58', '#70706e', '#98968a', '#c0bca4', '#e8e4cc'], soak: 0.02 },
  water: { r: ['#14142e', '#24284a', '#3a4468', '#5a6a88', '#8698a8', '#b8c8c8', '#f0f6ec'], own: 0.45, bare: true, a: 205 },
  rime: { r: ['#3a4474', '#5c6c98', '#8698b4', '#b0c0cc', '#d2dee0', '#eef4ee', '#ffffff'], own: 0.6, bare: true },
  // (the crawler's head, dark red; the golem's body, one mass a step darker than the stone the light falls on)
  mask: { r: ['#1a0820', '#36102c', '#5c1a34', '#86283c', '#ac4246', '#c8685a', '#f0b090'], wet: 0.2, soak: -0.2 },
  mass: { r: ['#18163a', '#2a2a54', '#40416e', '#585a84', '#737594', '#928fa0', '#bcb4ae'], soak: -0.1 },
  bile: { r: ['#1c1424', '#302434', '#4c3a3c', '#6a5640', '#8c7a4c', '#b4a468', '#dcd49c'], own: 0.45, bare: true, a: 225 },
};
const NAMES = Object.keys(S);
export const X = Object.fromEntries(NAMES.map((n, i) => [n, i])) as unknown as Record<keyof typeof S, M>;
const STUFF = NAMES.map((n) => S[n]);
const KIT: Kit = { stuff: STUFF, void: X.void as number, ember: X.ember as number };
const FIRST = 3;
if (FIRST + NAMES.length * 7 > 256) throw new Error('more colours than a byte holds');
const inkOf = (m: number, tone: number): number => FIRST + m * 7 + tone;
export const PALETTE: readonly Entry[] = [[0, 0, 0, 0], [255, 79, 138, 215], [255, 79, 138, 215], ...STUFF.flatMap((s) => s.r.map((c): Entry => [...hex(c), s.a ?? 255] as unknown as Entry))];
/** Another look for nothing: the same pictures in another list of colours; `without`: what is left out. */
export function look(ramps: Record<string, string[]>, without: string[] = []): Entry[] {
  const P = PALETTE.map((e) => [...e] as unknown as Entry);
  for (const [n, r] of Object.entries(ramps)) r.forEach((c, i) => { P[inkOf(X[n] as number, i)] = [...hex(c), STUFF[X[n] as number].a ?? 255] as unknown as Entry; });
  for (const n of without) for (let i = 0; i < 7; i++) P[inkOf(X[n] as number, i)] = [0, 0, 0, 0];
  if (without.length) P[2] = [0, 0, 0, 0];
  return P;
}
export const show = (o: Body, v: number): Shown => paint(o, v, KIT);

export const up = (p: V3, k: number): V3 => [p[0], p[1], p[2] + k];
export const dir = (a: V3, b: V3): V3 => norm(sub(b, a));
/** Of two bones `l1` and `l2` long from `a` toward `b`: the joint between them, bent toward `to`, and where the second ends (`b`, or as near as they reach). */
/** (how far the last limb asked for more than it has: a check's, tools/mountain2_check.ts) */
export const SHORT = { worst: 0 };
export function bent(a: V3, b: V3, l1: number, l2: number, to: V3): { j: V3; e: V3 } {
  const d0 = Math.hypot(...sub(b, a)), d = clamp(d0, Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.05), u = dir(a, b), e = add(a, u, d);
  SHORT.worst = Math.max(SHORT.worst, d0 - d);
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), s = norm(sub(to, mul(u, dot(to, u))), [0, 0, 1]);
  return { j: add(add(a, u, k), s, h), e };
}
/** A hewn block: half-lengths `r`, `bev` its chipped rim, `t` how much its top is drawn in. */
export function hewn(o: Body, F: Fr, c: V3, r: V3, m: M, bev = 1.4, t = 1, seed = 0): void {
  const n = (i: number): number => (seed ? (hash(seed, i) - 0.5) * bev * 0.9 : 0);
  const R = (z: number, s: number, i: number): V3[] => { const k = z > 0 ? t : 1, x = r[0] * k - s, y = r[1] * k - s; return ([[-x, -y], [x, -y], [x, y], [-x, y]] as const).map(([a, b], j) => { const w = seed && z > 0 && j === seed % 4 ? Math.min(4, Math.min(r[0], r[1]) * 0.42) : seed && z < 0 && j === (seed + 2) % 4 ? 1.8 : 0; return at(F, [c[0] + a - Math.sign(a) * w + n(i * 4 + j), c[1] + b - Math.sign(b) * w + n(i * 4 + j + 40), c[2] + z]); }); };
  o.loft([R(-r[2], bev, 0), R(-r[2] + bev, 0, 1), R(r[2] - bev, 0, 1), R(r[2], bev, 3)], () => m);
}
/** The chisel's marks on a block's faces: short slanted strokes, worn, a tone under the face they are cut in. */
export function chiselled(o: Body, F: Fr, c: V3, r: V3, m: M, k: number, seed: number, t = 1): void {
  const face = (P: (u: number, v: number) => V3, w: number, h: number, s: number): void => {
    const n = Math.round((w * h) / 26);
    for (let i = 0; i < n; i++) {
      if (hash(i, s, seed) < 0.3) continue;
      const u = (hash(i, s, seed + 1) - 0.5) * 1.6 * w, v = (hash(i, s, seed + 2) - 0.5) * 1.5 * h, l = 1.6 + 1.6 * hash(i, s, seed + 3);
      if (Math.abs(u) + l > w * 0.94 || Math.abs(v) + l > h * 0.9) continue;
      o.k = k - 0.13; o.quad(P(u - l * 0.6, v - l), P(u - l * 0.6 + 1.1, v - l), P(u + l * 0.6 + 1.1, v + l), P(u + l * 0.6, v + l), m);
    }
  };
  const x = r[0] * t, y = r[1] * t;
  face((u, v) => at(F, [c[0] + r[0] * (1 + (t - 1) * (v / r[2] + 1) / 2) + 0.12, c[1] + u, c[2] + v]), Math.min(y, r[1]), r[2], 1); face((u, v) => at(F, [c[0] - r[0] * (1 + (t - 1) * (v / r[2] + 1) / 2) - 0.12, c[1] + u, c[2] + v]), Math.min(y, r[1]), r[2], 2);
  face((u, v) => at(F, [c[0] + u, c[1] + r[1] * (1 + (t - 1) * (v / r[2] + 1) / 2) + 0.12, c[2] + v]), Math.min(x, r[0]), r[2], 3); face((u, v) => at(F, [c[0] + u, c[1] - r[1] * (1 + (t - 1) * (v / r[2] + 1) / 2) - 0.12, c[2] + v]), Math.min(x, r[0]), r[2], 4);
  face((u, v) => at(F, [c[0] + u, c[1] + v, c[2] + r[2] + 0.12]), x, y, 5);
}
/** A limb as a cut block from `a` to `b`: `w` its half width at each end and in the middle. */
export function limb(o: Body, a: V3, b: V3, w: readonly number[], m: M, x: V3 = [1, 0, 0], flat = 1, n = 4): void {
  const F = along(a, sub(b, a), x), L = Math.hypot(...sub(b, a));
  o.loft(w.map((r, i) => Array.from({ length: n }, (_, j) => { const q = ((j + 0.5) / n) * Math.PI * 2, k = n === 4 ? Math.SQRT2 : 1; return at(F, [Math.cos(q) * r * k, Math.sin(q) * r * k * flat, (L * i) / (w.length - 1)]); })), () => m);
}
/** A flat plate with thickness: its outline in `F`'s own x and y, `th` thick, its middle raised by `dome`. */
export function plate(o: Body, F: Fr, pts: readonly (readonly [number, number])[], th: number, m: M, dome = 0, under: M = m): void {
  const n = pts.length, c: V3 = [pts.reduce((a, p) => a + p[0], 0) / n, pts.reduce((a, p) => a + p[1], 0) / n, th + dome];
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % n]];
    o.tri(at(F, [a[0], a[1], th]), at(F, [b[0], b[1], th]), at(F, c), m);
    o.quad(at(F, [a[0], a[1], 0]), at(F, [b[0], b[1], 0]), at(F, [b[0], b[1], th]), at(F, [a[0], a[1], th]), under);
  }
}
/** The whole of it turned over about a line through `mid` along the way it faces, set down on what is lowest, `hop` over the floor. */
export function tipped(o: Body, x: number, mid: number, roll: number, hop: number, pitch = 0, loose: (m: M) => boolean = () => false): Body {
  if (Math.abs(roll) < 0.5 && Math.abs(pitch) < 0.5) return o;
  const T = turned(WORLD, [0, 0, 0], pitch, roll, 0), m: V3 = [x, 0, mid], R = (p: V3): V3 => { const d = sub(p, m); return add(m, add(add(mul(T.x, d[0]), T.y, d[1]), T.z, d[2])); };
  let low = 1e9;
  for (const t of o.tris) { if (loose(t.m)) continue; t.p = t.p.map(R) as [V3, V3, V3]; t.n = add(add(mul(T.x, t.n[0]), T.y, t.n[1]), T.z, t.n[2]); for (const p of t.p) low = Math.min(low, p[2]); }
  const u: V3 = [0, 0, hop - low];
  for (const t of o.tris) if (!loose(t.m)) t.p = t.p.map((p) => add(p, u)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.fires, ...o.shines]) e.p = add(R(e.p), u);
  return o;
}
/** Dust in rags, thrown out from a point: `t` 0 to 1. */
export function puff(o: Body, c: V3, r: number, t: number, n: number, seed: number, m: M = X.dust, high = 0.4): void {
  if (t <= 0 || t >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.6 * hash(i, seed)) / n) * Math.PI * 2, l = r * (0.35 + 0.65 * (1 - (1 - t) ** 2)) * (0.6 + 0.5 * hash(i, seed + 1)), s = r * 0.2 * (0.6 + 0.7 * hash(i, seed + 2)) * (1 - t) * 1.5;
    const p = add(c, [Math.cos(a) * l, Math.sin(a) * l, r * high * hash(i, seed + 3) * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 1]);
    if (s < 0.5) continue;
    const b = a + (hash(i, seed + 5) - 0.5) * 3, e = 0.7 + 0.6 * hash(i, seed + 6);
    o.next(0.14 * (hash(i, seed + 4) - 0.5)); o.blade(add(p, [-Math.cos(b) * s * e, -Math.sin(b) * s * e, 0]), add(p, [Math.cos(b) * s * 1.3 * e, Math.sin(b) * s * 1.3 * e, s * 0.5]), [-Math.sin(b) * 0.5, Math.cos(b) * 0.5, 0.9], s * 1.2, m, true);
  }
}
/** Chips thrown from a point: `t` seconds since. */
export function chips(o: Body, c: V3, t: number, n: number, seed: number, m: readonly M[], v = 90, size = 2, toward = 0, life = 0.5): void {
  if (t < 0 || t > life) return;
  for (let i = 0; i < n; i++) {
    const a = toward + (hash(i, seed) - 0.5) * Math.PI * 1.9, s = v * (0.4 + 0.8 * hash(i, seed + 1)), w = 60 + 110 * hash(i, seed + 2), z = c[2] + w * t - 260 * t * t;
    if (z < 0.3) continue;
    o.next(); o.box(turned(WORLD, [c[0] + Math.cos(a) * s * t, c[1] + Math.sin(a) * s * t, z], t * 700 * hash(i, seed + 3), 30 * i, 50 * i), [0, 0, 0], [size * (0.5 + 0.8 * hash(i, seed + 4)), size * 0.6, size * 0.5], m[i % m.length], 0.6);
  }
}
export { along, at, turned, WORLD, cross, mix3, mul, norm, sub, add, dot, hash, clamp, Body };
export { TILE, keyed, lerp, smooth, shot, ofFloor, toEye } from './mountain_solid';
export type { Clip, Entry, Fr, M, Pose, V3 };
export type Look = Entry[];
/** All of it `k` times as large (its shares worked out at another size than the one it stands at). */
export function sized(o: Body, k: number): Body {
  for (const t of o.tris) t.p = t.p.map((p) => mul(p, k)) as [V3, V3, V3];
  for (const e of [...o.marks, ...o.shines]) e.p = mul(e.p, k);
  for (const e of o.fires) { e.p = mul(e.p, k); e.r *= k; }
  return o;
}
/** Which of its pictures each frame of a list shows: from a frame on, each held so long: [from, held], ... (The blow's own frame begins a stretch, or stands in one of 1.) */
export const steps = (...K: readonly (readonly [number, number])[]) => (f: number): number => { let k = K[0]; for (const q of K) if (f >= q[0]) k = q; return k[0] + Math.floor((f - k[0]) / k[1]) * k[1]; };
/** The same, and from `at` on its last picture `last`: come to rest. */
export const settled = (at: number, last: number, ...K: readonly (readonly [number, number])[]) => (f: number): number => (f >= at ? last : steps(...K)(f));
