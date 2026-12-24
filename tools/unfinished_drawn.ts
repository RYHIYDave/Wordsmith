// THE UNFINISHED'S FIGHT, DRAWN: its moments, one picture each (tools/unfinished_drawn.py makes the hall's plates and lays the pages out).
// Nothing of this is in the game.
//   python3 tools/unfinished_drawn.py prep <dir>
//   node --import tsx tools/unfinished_drawn.ts <dir> [--only=a,b] [--shapes]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { C30, TALL, Mat, RAMPS, SUN, Solid, add, app, at, fbm, hash, him, mul, noise, norm, paint, rotX, rotY, rotZ, mm, stand } from '../src/art/unfinished_anew';
import type { Bones, Dust, Pose, RGB, Sprite, V, M3, View, State } from '../src/art/unfinished_anew';
import { encodePng } from './png.mjs';

const dir = process.argv[2], only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(','), black = process.argv.includes('--shapes');
const J = JSON.parse(readFileSync(`${dir}/prep/prep.json`, 'utf8')) as { w: number; h: number; hero: Record<string, { w: number; h: number; ax: number; ay: number }> };
const plate = { sun: readFileSync(`${dir}/prep/sun.rgb`), dark: readFileSync(`${dir}/prep/dark.rgb`), shut: readFileSync(`${dir}/prep/shut.rgb`), floor: readFileSync(`${dir}/prep/floor.a`) };
const hero = (n: string): Sprite => ({ ...J.hero[n], d: readFileSync(`${dir}/prep/hero_${n}.rgba`) });
type Pit = { p: [number, number][]; d: number; lit?: boolean };
type Line = { a: [number, number]; b: [number, number]; w: number; hot?: boolean };
interface Scene {
  /** the plate's dot under him, the middle of the picture, and how far the sun's lane lies from him and how wide it is */
  org: [number, number]; mid: V; w?: number; h?: number; k?: number; plate?: 'sun' | 'dark' | 'shut'; lane?: [number, number] | null; allLit?: boolean; amb?: number; litAt?: (p: V) => boolean; furrow?: [number, number, number, number, number];
  wall?: boolean; wallDark?: boolean; him?: Pose[]; more?: (s: Solid, b: Bones[]) => void; dust?: (b: Bones[]) => Dust[]; pits?: Pit[]; lines?: Line[]; hero?: [string, V][]; prints?: [number, number][][];
}
const ISO = rotY(Math.PI / 4), inPoly = (x: number, z: number, p: [number, number][]): boolean => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
/** A square of the paving's own way, `a` and `b` its halves along the two ways of the map. */
const sq = (x: number, z: number, a: number, b = a): [number, number][] => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => { const q = app(ISO, [u, 0, v]); return [x + q[0], z + q[2]]; });
const segD = (x: number, z: number, l: Line): number => { const dx = l.b[0] - l.a[0], dz = l.b[1] - l.a[1], t = Math.max(0, Math.min(1, ((x - l.a[0]) * dx + (z - l.a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - l.a[0] - dx * t, z - l.a[1] - dz * t); };
/** The one light on the floor: through his hole, from the right and a little from behind. He himself is lit from the left, as every figure is baked. */
const CAST = norm([0.93, 0.84, -0.27]), LG = norm([-CAST[0], 0, -CAST[2]]), across = (p: V): number => p[0] * -LG[2] + p[2] * LG[0], along = (p: V): number => p[0] * LG[0] + p[2] * LG[2];

const x2 = (p: [number, number]): [number, number] => [p[0] * TALL, p[1] * TALL];
function draw(q0: Scene, blk: boolean): { d: Uint8Array; w: number; h: number } {
  const w = q0.w ?? 790, h = q0.h ?? 420, s = new Solid(), bones = (q0.him ?? []).map((p) => him(s, p)), own = q0.wall || q0.wallDark ? 0 : s.n;
  if (!blk) q0.more?.(s, bones); else { const n = s.faces.length; q0.more?.(s, bones); s.faces = s.faces.filter((f, i) => i < n || f.mat !== Mat.Floor); s.faces.forEach((f, i) => (f.id = i + 1)); }
  // (the scenes are told in his own measure; the place and the hero keep theirs)
  const ownAll = q0.plate === 'sun' ? s.n : own;
  s.scale(TALL);
  const dusts = q0.dust?.(bones).map((e) => ({ ...e, p: mul(e.p, TALL), r: e.r * TALL })), G = TALL;
  const q: Scene = { ...q0, mid: mul(q0.mid, G), lane: q0.lane ? [q0.lane[0] * G, q0.lane[1] * G] : q0.lane, pits: q0.pits?.map((e) => ({ ...e, p: e.p.map(x2), d: e.d * G })), prints: q0.prints?.map((e) => e.map(x2)), lines: q0.lines?.map((e) => ({ ...e, a: x2(e.a), b: x2(e.b) })), furrow: q0.furrow?.map((e) => e * G) as Scene['furrow'], hero: q0.hero?.map(([n, p]) => [n, mul(p, G)]), litAt: q0.litAt ? (p) => q0.litAt!(mul(p, 1 / G)) : undefined };
  const P = plate[q.plate ?? 'dark'], lane = q.lane === undefined ? [0, 128 * G] : q.lane;
  const isPool = (p: V): boolean => { if (P !== plate.sun) return false; const i = (Math.round(q.org[1] + p[2] * 0.5) * J.w + Math.round(q.org[0] + p[0])) * 3; return P[i] !== plate.dark[i] || P[i + 1] !== plate.dark[i + 1]; };
  const lit = (p: V): boolean => q.allLit || q.litAt?.(p) || isPool([p[0], 0, p[2]]) || (lane !== null && Math.abs(across(p) - lane[0] - 9 * Math.round(2 * (noise(along(p) / 70, 3, across(p) > lane[0] ? 1 : 2) - 0.5))) < lane[1]);
  const heroes = (q.hero ?? []).map(([n, p]) => ({ s: hero(n), p }));
  const ground = { tone(x: number, z: number, sunny: boolean, _x: number, _y: number, under: number): RGB | null {
    const X = Math.round(q.org[0] + x), Y = Math.round(q.org[1] + z * 0.5);
    if (X < 0 || Y < 0 || X >= J.w || Y >= J.h) return [44, 58, 94];
    const i = Y * J.w + X, fl = plate.floor[i] > 0;
    let c: RGB = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    if (!fl) return c;
    const pool = P === plate.sun && P[i * 3] !== plate.dark[i * 3];
    let sun = sunny;
    // (the heroes' own shades, along the sun)
    for (const e of heroes) { const v: V = [x - e.p[0], 0, z - e.p[2]], a = along(v), b = across(v); if (a > -3 && a < 100) { const px = Math.round(e.s.ax + b * 1.1), py = Math.round(e.s.ay - a * 0.78); if (px >= 0 && py >= 0 && px < e.s.w && py < e.s.h && e.s.d[(py * e.s.w + px) * 4 + 3] > 120) sun = false; }
      if (Math.hypot(v[0], v[2]) < 17) under = 2; else if (Math.hypot(v[0], v[2]) < 26) under = Math.max(under, 1); }
    for (const u of q.pits ?? []) if (inPoly(x, z, u.p)) {
      let t = 0;
      while (t < u.d && inPoly(x, z - 1.732 * t, u.p)) t += 1;
      const H = t >= u.d ? RAMPS.BREAK[0] : RAMPS.BREAK[Math.max(1, 3 - Math.floor(t / 7))], n = fbm(x / 9, (z - 1.732 * t + t) / 7, 5);
      if (t < u.d && sun && t < 4) return RAMPS.BREAK[6];
      return t < u.d && n > 0.6 ? RAMPS.BREAK[1] : H;
    }
    const L = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2;
    // (his own shape in sunlight, where the plate has it: lit, or in his shade)
    if (pool) { const e = plate.dark; if (!sun) c = [e[i * 3], e[i * 3 + 1], e[i * 3 + 2]]; }
    else if (sun) { const k = L < 52 ? 5 : L < 62 ? 6 : L < 88 ? 7 : 8, n = fbm(x / 26, z / 13, 8); const j = k === 7 && n > 0.64 ? 6 : k; c = L < 52 ? [176, 154, 136] : RAMPS.DUST[j]; if (k === 6) c = [214, 192, 154]; if (k === 7 && L > 76) c = [227, 208, 168]; }
    if (!sun && under) { const e = under === 2 ? 0.66 : 0.83; c = [c[0] * e, c[1] * e, c[2] * (e + 0.05)]; }
    for (const u of q.prints ?? []) if (inPoly(x, z, u)) c = [c[0] * 0.86 + 6, c[1] * 0.84 + 6, c[2] * 0.86 + 14];
    // (a furrow: from x to x, its middle at both ends, half as wide: torn, darker, its far lip in the light)
    if (q.furrow) { const [x0, x1, z0, z1, wd] = q.furrow, u = (x - x0) / (x1 - x0); if (u >= 0 && u <= 1) { const e = (z - z0 - (z1 - z0) * u) / (wd * (0.8 + 0.35 * noise(x / 17, z > z0 + (z1 - z0) * u ? 1 : 2, 4))); if (Math.abs(e) < 1) { const n = fbm(x / 22, z / 7, 6), g = sun ? RAMPS.BREAK[e < -0.72 ? 4 : n > 0.62 ? 5 : n < 0.36 ? 7 : 6] : RAMPS.BREAK[n > 0.6 ? 1 : 2]; return g; } } }
    for (const u of q.lines ?? []) { const e = segD(x, z, u); if (u.hot) { if (e < u.w) c = [255, 150, 84]; else if (e < u.w + 1.6) c = [214, 74, 56]; else if (e < u.w + 6) c = [c[0] * 0.8 + 46, c[1] * 0.82 + 8, c[2] * 0.8 + 8]; } else if (e < u.w) c = [30, 32, 60]; else if (e < u.w + 1 && z > u.a[1] - 999) c = sun ? [252, 240, 212] : [96, 104, 134]; }
    return c;
  } };
  const cxp = q.org[0] - w / 2 + q.mid[0], cyp = q.org[1] - h / 2 - q.mid[1] * C30 + q.mid[2] * 0.5, wall = q.wall ? (x: number, y: number): RGB => { const i = (Math.max(0, Math.min(J.h - 1, Math.round(y + 0.5 + cyp))) * J.w + Math.round(x + 0.5 + cxp)) * 3; return [P[i], P[i + 1], P[i + 2]]; } : undefined;
  const P0 = q.him?.[0], v: View = { own: ownAll, cast: CAST, wall, vein: P0 ? { o: mul(P0.pos, G), m: rotY(P0.yaw) } : undefined, w, h, mid: q.mid, ground: blk ? null : ground, lit, amb: q.amb, black: blk, back: blk ? () => [226, 224, 232] : undefined, dust: dusts, sprites: heroes.map((e) => ({ s: e.s, p: e.p })) };
  return { d: paint(s, v), w, h };
}

// --- things ---
const HB = [31, 27, 31] as V;
/** A block he tore out of the terrace: taller than the hero. */
const block = (s: Solid, p: V, seed: number, r: M3 = ISO, k = 1): void => s.block(p, mul(HB, k), Mat.Break, 0, seed, { r, chip: 0.45, jit: 0.05 });
const lies = (x: number, z: number): V => [x, HB[1] - 1, z];
const chips = (s: Solid, p: V, n: number, seed: number, o: { r?: number; up?: number; size?: number; way?: V; mat?: Mat } = {}): void => {
  for (let i = 0; i < n; i++) { const a = hash(seed, i, 1) * 6.283, d = (o.r ?? 60) * Math.sqrt(hash(seed, i, 2)), y = (o.up ?? 0) * hash(seed, i, 3) ** 1.3 * (1 - d / (2.2 * (o.r ?? 60))), z = (o.size ?? 7) * (0.35 + 1.1 * hash(seed, i, 4) ** 2), w = mul(o.way ?? [0, 0, 0], hash(seed, i, 5));
    const c: V = [p[0] + Math.cos(a) * d + w[0], Math.max(z * 0.5, p[1] + y + w[1]), p[2] + Math.sin(a) * d + w[2]];
    if (z > 5) s.block(c, [z, z * 0.7, z * 0.85], o.mat ?? Mat.Break, 0, seed * 31 + i, { r: mm(rotY(a), mm(rotX(a * 2), rotZ(a * 3))), chip: 0.5 }); else s.stone(c, z, o.mat ?? Mat.Break, seed * 17 + i, 0.8); }
};
/** Slabs of the terrace, heaved up along a way: their edges lit, each its own tilt. */
const heave = (s: Solid, pts: V[], seed: number, size = 15, tilt = 0.5): void => pts.forEach((p, i) => { const a = hash(seed, i, 1) * 6.28; s.block(add(p, [0, size * 0.28, 0]), [size * (0.7 + 0.6 * hash(seed, i, 2)), 5, size * (0.6 + 0.5 * hash(seed, i, 3))], Mat.Break, 0, seed * 13 + i, { r: mm(rotY(a), mm(rotX((hash(seed, i, 4) - 0.3) * tilt * 2), rotZ((hash(seed, i, 5) - 0.5) * tilt * 2))), chip: 0.5 }); });
const ring = (c: V, r: number, n: number, seed: number, from = 0, to = 6.283): V[] => Array.from({ length: n }, (_, i) => { const a = from + ((to - from) * (i + hash(seed, i) * 0.6)) / n, k = r * (0.92 + 0.2 * hash(seed, i, 2)); return [c[0] + Math.cos(a) * k, 0, c[2] + Math.sin(a) * k]; });
const boulder = (s: Solid, x: number, z: number, r: number, seed: number, up = 0): void => s.rock([x, r * 0.86 + up, z], r, seed);
const puffs = (c: V, n: number, r: number, spread: number, seed: number, o: { up?: number; mat?: 0 | 1; k?: number; low?: boolean } = {}): Dust[] => Array.from({ length: n }, (_, i) => { const a = hash(seed, i, 1) * 6.283, d = spread * Math.sqrt(hash(seed, i, 2)); return { p: [c[0] + Math.cos(a) * d, c[1] + (o.up ?? 8) * hash(seed, i, 3), c[2] + Math.sin(a) * d] as V, r: r * (0.6 + 0.7 * hash(seed, i, 4)), seed: seed + i, tall: o.low ? 0.45 : 0.75, mat: o.mat, k: o.k }; });
const arc = (c: V, r: number, a0: number, a1: number, n: number, wide: number): [number, number][] => { const o: [number, number][] = [], b: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, w = wide * Math.sin(Math.PI * (0.08 + 0.84 * (i / n))) * (0.8 + 0.4 * hash(i, 5)); o.push([c[0] + Math.sin(a) * (r + w), c[2] + Math.cos(a) * (r + w)]); b.unshift([c[0] + Math.sin(a) * (r - w), c[2] + Math.cos(a) * (r - w)]); } return [...o, ...b]; };
const onArc = (c: V, r: number, a: number): V => [c[0] + Math.sin(a) * r, 0, c[2] + Math.cos(a) * r];
const P = (state: State, pos: V, yaw: number, o: Partial<Pose>): Pose => ({ ...stand(state, pos, yaw), ...o });
const hand = (p: V, g: Pose['R']['g'] = 'fist', f?: V, b?: V, pole?: V): Pose['R'] => ({ p, g, f, b, pole });
const T: [number, number] = [860, 432];
export const SC: Record<string, () => Scene> = {};
const O: V = [0, 0, 0];

// HE IN THE CLIFF, AND OUT OF IT
// (he sleeps in the end of his cliff: the wall's plane goes through him, and all of him that is raw is painted by the wall that stands there)
const WY = -Math.PI / 4, WF = rotY(WY), onWall = (u: number, y: number, out: number): V => app(WF, [u, y, out]);
const INWALL: Pose = P('raw', onWall(-4, 0, -34), WY, { hip: 88, hipZ: 0, lean: 0.3, twist: 0.08, nod: 0.26, look: -0.42, eyes: false, lines: true, gone: ['chest', 'fist', 'arm', 'hump', 'hips', 'legL', 'legR'], R: hand([-36, 109, 60], 'open', [0.86, -0.12, 0.42], [0, 1, 0.1], [-0.9, -0.5, 0.2]), L: hand([30, 84, -46], 'fist'), fr: { p: [-24, 0, -20] }, fl: { p: [26, 0, -24] } });
SC.wall1 = () => ({ org: [1268, 330], mid: [-104, 88, 60], plate: 'shut', lane: null, wall: true, amb: 0.3, litAt: (p) => { const q: V = [p[0] * WF[0][0] + p[2] * WF[0][2], p[1], p[0] * WF[2][0] + p[2] * WF[2][2]]; return Math.hypot(q[0] - 6, (q[1] - 176) * 0.8) < 40 || (q[1] < 134 && q[1] > 92 && q[0] < 14 && q[2] > 4); }, him: [INWALL],
  more: (s) => { const f = s.frame({ o: O, m: WF }), n = s.faces.length; s.hull([[-190, -2, 0], [82, -2, 0], [-190, 230, 0], [82, 230, 0], [-190, -2, -50], [82, -2, -50], [-190, 230, -50], [82, 230, -50]].map((q) => app(WF, q as V)), Mat.Raw, 0, 1); s.faces.slice(n).forEach((e) => (e.jit = 0));
    // (the cuts that are still to be made round the half of him that is wall: three, straight)
    for (const [u, y, w, h] of [[36, 122, 0.7, 40], [15, 62, 21.7, 0.7], [-7, 45, 0.7, 17]]) s.hull([[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [[u + a * w, y + b * h, 0], [u + a * w, y + b * h, 0.8]] as V[]), Mat.Eye, f, 3);
    // (a ledge for his hand; the cut blocks at his foot, big ones first, then crumbs)
    s.block([-20, 97, 18], [36, 6, 28], Mat.Break, f, 5, { chip: 0.4, jit: 0.04 });
    for (const [u, o, a, i] of [[-34, 18, 12, 1], [-4, 26, 15, 2], [26, 18, 13, 3], [-58, 15, 9, 4], [46, 24, 9, 5], [12, 44, 8, 6], [-24, 42, 7, 7], [-46, 34, 6, 8], [32, 42, 6, 9]]) s.block([u, a * 0.7, o], [a * 1.3, a * 0.72, a], Mat.Break, f, 40 + i, { r: rotY((hash(i, 3) - 0.5) * 0.9), chip: 0.4 });
    for (let i = 0; i < 46; i++) { const a = hash(i, 1, 6), z = 2 + 4 * hash(i, 2, 6) ** 2; s.rock(app(WF, [-76 + 142 * a, z * 0.5, 8 + 74 * hash(i, 3, 6) * (0.5 + 0.5 * Math.sin(a * 3.1))]), z, 500 + i, Mat.Break); } }, hero: [['back', [-268, 0, 112]]] });
SC.wall2 = () => ({ org: [1226, 408], mid: [-86, 96, 0], plate: 'sun', lane: [0, 96], him: [P('raw', [-30, 0, 20], -0.72, { hip: 78, hipZ: 6, lean: 0.52, twist: -0.42, side: -0.1, nod: -0.22, R: hand([-92, 60, 88], 'open', [-0.3, -0.5, 1], [-0.3, 1, 0.4]), L: hand([112, 150, -6], 'fist', [0.8, 0.5, 0.2]), fr: { p: [-38, 0, 58] }, fl: { p: [34, 0, -40], pitch: 0.5 } })],
  more: (s) => { const f: [V, number, number][] = [[[60, 150, -40], 26, 1], [[-120, 170, 10], 22, 2], [[126, 96, 40], 24, 3], [[-170, 92, 80], 18, 4], [[40, 226, -20], 17, 5], [[-60, 222, -60], 15, 6], [[-210, 140, 20], 13, 7], [[150, 30, 80], 26, 8], [[70, 22, 96], 22, 9], [[-118, 12, 110], 16, 10], [[-196, 14, 118], 15, 11], [[8, 14, 104], 15, 12]]; for (const [c, r, i] of f) s.block(c, [r * 1.15, r * 0.85, r], Mat.Raw, 0, 320 + i, { r: mm(rotY(i), mm(rotX(i * 1.7), rotZ(i * 0.9))), chip: 0.4 }); chips(s, [-20, 60, 60], 34, 5, { r: 180, up: 170, size: 9, mat: Mat.Raw }); },
  dust: () => [...puffs([40, 20, -40], 8, 46, 80, 3, { up: 90 }), ...puffs([-30, 6, 110], 7, 34, 110, 9, { up: 10 })], hero: [['backoff', [-262, 0, 96]]] });
SC.wall3 = () => ({ org: [1090, 448], mid: [-60, 92, 0], plate: 'sun', lane: null, him: [P('raw', O, -0.5, { hip: 90, lean: 0.12, twist: 0.1, nod: -0.3, R: hand([-108, 122, 30], 'open', [-0.8, 0.5, 0.5], [-0.4, -0.2, -1]), L: hand([122, 124, 28], 'fist', [0.7, 0.35, 0.4]), fr: { p: [-42, 0, 14] }, fl: { p: [42, 0, -6] } })],
  more: (s) => { block(s, lies(-250, -44), 7); chips(s, [60, 0, 40], 12, 8, { r: 130, size: 8, mat: Mat.Raw }); }, dust: () => puffs([20, 0, 26], 6, 30, 90, 4, { up: 4 }), hero: [['guard', [-196, 0, 78]]] });

// 1 THE BACKHAND
const A1: V = [40, 0, -20];
SC.back1 = () => ({ org: T, mid: [-60, 84, 0], him: [P('raw', A1, -0.62, { hip: 82, hipX: -10, lean: 0.5, twist: -0.85, nod: -0.1, look: 0.0, L: hand([-52, 50, 48], 'fist', [-0.5, -0.8, -0.2], [0, 0, 1]), R: hand([-84, 88, -44], 'open', [-0.6, -0.3, -0.6]), fr: { p: [-52, 0, 4], yaw: -0.8 }, fl: { p: [38, 0, 16], yaw: -0.4 } })],
  more: (s) => chips(s, [-20, 0, 30], 8, 3, { r: 40, size: 5 }), hero: [['guard', [-172, 0, 92]]], dust: () => puffs([-34, 0, 20], 3, 22, 24, 6, { low: true }) });
SC.back2 = () => ({ org: T, mid: [-60, 84, 0], him: [P('raw', A1, -0.62, { hip: 70, lean: 0.8, twist: 0.15, side: 0.14, nod: -0.12, look: -0.15, L: hand([64, 34, 112], 'fist', [0.1, -0.7, 0.7], [1, 0.1, 0]), R: hand([-96, 96, -66], 'open', [-0.8, 0.1, -0.6]), fr: { p: [-54, 0, 22] }, fl: { p: [48, 0, -34], pitch: 0.4 } })],
  pits: [{ p: arc(A1, 132, -1.62, -0.42, 18, 15), d: 13 }],
  more: (s) => { const e: V[] = [], n: V[] = []; for (let i = 0; i < 13; i++) { e.push(onArc(A1, 154, -1.6 + i * 0.095)); n.push(onArc(A1, 110, -1.6 + i * 0.09)); } heave(s, e, 4, 14, 0.7); heave(s, n, 7, 10, 0.6); chips(s, onArc(A1, 140, -0.3), 36, 6, { r: 46, up: 84, size: 8, way: [70, 26, 20] }); },
  dust: () => [...puffs(onArc(A1, 146, -0.62), 5, 30, 34, 3, { up: 10 }), ...puffs(onArc(A1, 140, -1.2), 4, 20, 40, 8, { up: 4, low: true })], hero: [['tumble', [-206, 26, 108]]] });
SC.back3 = () => ({ org: T, mid: [-60, 84, 0], him: [P('raw', A1, -0.62, { hip: 80, lean: 0.5, twist: 1.0, side: 0.12, nod: 0.08, look: 0.1, L: hand([124, 66, 40], 'fist', [0.8, -0.5, 0.1], [0.3, 0.2, -1]), R: hand([-54, 66, 58], 'fist', [0, -1, 0.3]), fr: { p: [-40, 0, 34] }, fl: { p: [46, 0, -26], yaw: 0.9 } })],
  pits: [{ p: arc(A1, 132, -1.62, 0.85, 34, 16), d: 13 }],
  more: (s) => { const e: V[] = [], n: V[] = []; for (let i = 0; i < 26; i++) { e.push(onArc(A1, 155, -1.6 + i * 0.098)); if (i % 2) n.push(onArc(A1, 109, -1.6 + i * 0.096)); } heave(s, e, 4, 14, 0.7); heave(s, n, 7, 10, 0.6); chips(s, onArc(A1, 150, 0.8), 14, 9, { r: 60, up: 18, size: 7 }); }, dust: () => puffs(onArc(A1, 150, 0.7), 4, 26, 40, 5, { up: 6 }), hero: [['strike', [-58, 0, 34]]] });

// 2 THE BLOCK
const PIT = sq(-34, 74, 33, 33);
SC.hurl1 = () => ({ org: T, mid: [-60, 84, 0], him: [P('raw', [56, 0, -10], -0.8, { hip: 68, lean: 0.86, twist: 0.34, nod: -0.08, look: 0, R: hand([-26, 62, 96], 'dig', [0.3, -1, 0.1], [-1, 0, 0.2]), L: hand([64, 44, 70], 'fist', [0, -1, 0.2]), fr: { p: [-44, 0, 26] }, fl: { p: [44, 0, -26] } })],
  pits: [{ p: PIT, d: 26 }], lines: [{ a: [-34, 74], b: [-150, 60], w: 1.2 }, { a: [-34, 74], b: [-90, 150], w: 1.2 }, { a: [-34, 74], b: [50, 140], w: 1.1 }],
  more: (s) => { block(s, [-42, 36, 72], 11, mm(ISO, mm(rotX(0.1), rotZ(0.3)))); heave(s, ring([-36, 0, 74], 58, 11, 2), 5, 11, 0.6); chips(s, [-40, 0, 80], 18, 2, { r: 56, up: 46, size: 6 }); }, dust: () => puffs([-40, 0, 104], 4, 22, 46, 4, { low: true }), hero: [['guard', [-222, 0, 70]]] });
SC.hurl2 = () => { const po = P('raw', [66, 0, -10], -0.72, { hip: 90, hipZ: -14, lean: -0.22, twist: -0.86, side: -0.16, nod: 0.0, look: -0.08, R: hand([-96, 186, -56], 'hold', [-0.4, 0.75, -0.3], [0.3, -0.2, -1], [-0.8, -0.6, -0.2]), L: hand([66, 142, 96], 'fist', [0.1, -0.1, 1], [0, 1, 0]), fr: { p: [-36, 0, -40] }, fl: { p: [30, 0, 56], pitch: -0.35 } }); return { org: T, mid: [-60, 126, 0], him: [po], pits: [{ p: sq(-66, 72, 33), d: 26 }],
  more: (s, b) => { block(s, add(b[0].handR.o, app(b[0].handR.m, [0, -26, -28])), 11, mm(b[0].handR.m, rotY(0.3)), 0.96); chips(s, add(b[0].handR.o, [0, -10, 0]), 12, 4, { r: 40, up: -70, size: 4 }); heave(s, ring([-66, 0, 72], 56, 9, 2), 5, 10, 0.6); }, hero: [['look', [-236, 0, 84]]] }; };
SC.hurl3 = () => ({ org: T, mid: [-60, 100, 0], him: [P('raw', [96, 0, -20], -0.8, { hip: 78, hipZ: 24, lean: 0.72, twist: 0.72, nod: 0.02, look: 0, R: hand([20, 92, 118], 'open', [0.4, -0.5, 0.8], [-0.2, 0.9, 0.4]), L: hand([74, 100, -34], 'fist', [0.2, -0.6, -0.6]), fr: { p: [-24, 0, 66] }, fl: { p: [36, 0, -42], pitch: 0.55 } })],
  more: (s) => { block(s, [-196, 24, 56], 11, mm(ISO, rotZ(0.13))); heave(s, ring([-196, 0, 56], 62, 13, 6), 3, 14, 0.8); chips(s, [-196, 0, 56], 22, 7, { r: 90, up: 70, size: 7 }); }, lines: [{ a: [-196, 56], b: [-300, 10], w: 1.4 }, { a: [-196, 56], b: [-130, 150], w: 1.3 }, { a: [-196, 56], b: [-290, 120], w: 1.2 }], dust: () => puffs([-196, 0, 74], 7, 28, 74, 5, { up: 6 }), hero: [['dodge', [-92, 0, 128]]] });

// 3 BOTH HANDS
const K3: V = [70, 0, -34];
SC.both1 = () => ({ org: T, w: 592, mid: [-30, 128, 0], him: [P('raw', K3, -1.0, { hip: 92, hipZ: 22, lean: -0.62, twist: 0, nod: -0.2, look: 0.1, R: hand([-16, 214, -86], 'fist', [0.2, -0.1, -1], [0, 1, -0.2], [-1, 0.8, 0.5]), L: hand([24, 212, -86], 'fist', [-0.2, -0.1, -1], [0, 1, -0.2], [1, 0.8, 0.5]), fr: { p: [-36, 0, 40] }, fl: { p: [38, 0, -22], pitch: 0.3 } })], more: (s) => block(s, lies(-216, 40), 11), hero: [['look', [-150, 0, 104]]] });
SC.both2 = () => ({ org: T, w: 592, mid: [-60, 96, 0], him: [P('raw', K3, -0.66, { hip: 64, hipZ: 24, lean: 0.96, twist: 0, nod: -0.16, look: 0, R: hand([-12, 26, 128], 'fist', [0.2, -1, 0.3], [-0.5, 0, 1]), L: hand([26, 32, 124], 'fist', [-0.2, -1, 0.3], [0.5, 0, 1]), fr: { p: [-44, 0, 34] }, fl: { p: [44, 0, -30], pitch: 0.4 } })],
  pits: [{ p: arc([-14, 0, 64], 22, 0, 6.28, 20, 24), d: 18 }], more: (s) => { block(s, [-224, 34, 30], 11, mm(ISO, rotZ(-0.1))); heave(s, ring([-14, 0, 66], 62, 15, 6), 3, 19, 0.95); heave(s, ring([-14, 0, 66], 100, 14, 8), 9, 13, 0.5); chips(s, [-14, 0, 70], 46, 7, { r: 130, up: 150, size: 9 }); for (let i = 0; i < 9; i++) boulder(s, -330 + i * 52, -206 + 10 * hash(i, 2), [24, 11, 18, 30, 9][i % 5], 40 + i, 46 + 80 * hash(i, 3)); },
  dust: () => [...puffs([-14, 0, 90], 6, 30, 90, 5, { up: 8 }), ...puffs([-160, 30, -230], 9, 34, 190, 8, { up: 40, mat: 1 })], lines: [[-150, 10], [-120, 160], [60, 170], [130, 60], [-60, -40]].map(([x, z]) => ({ a: [-14, 66], b: [x, z], w: 1.8 }) as Line), hero: [['hide', [-196, 0, 86]]] });
SC.both3 = () => ({ org: [980, 434], w: 1192, mid: [-60, 88, 20], lane: [0, 150], him: [P('raw', [226, 0, -60], -0.8, { hip: 66, lean: 0.95, nod: 0.02, look: 0, R: hand([-14, 34, 112], 'fist', [0.2, -1, 0.3]), L: hand([30, 38, 108], 'fist', [-0.2, -1, 0.3]) })],
  more: (s) => { s.rock([0, -900, 0], 1, 1);
    // (the block he hides behind: the corner the last one struck is gone)
    const c = lies(-110, 60), g = (x: number, y: number, z: number): V => add(c, app(ISO, [x * HB[0], y * HB[1], z * HB[2]])); s.hull([g(-1, -1, -1), g(1, -1, -1), g(-1, -1, 1), g(1, -1, 1), g(-1, 0.94, 1), g(0.92, 1, 1), g(-0.8, 1, -0.94), g(1, 0.96, -0.1), g(0.96, 0.1, -1), g(0.1, 1, -0.9), g(-1, 0.7, -1)], Mat.Break, 0, 11);
    // (three full lines; three sizes: to the knee, to the chest, higher than the hero)
    for (let row = 0; row < 3; row++) { let u = [-262, -350, -402][row], i = 0, last = 0; while (u < 176) { const h1 = hash(row, i, 21), r = i % 4 === (row + 1) % 4 ? 30 + 6 * h1 : h1 > 0.36 ? 17 + 5 * h1 : 9 + 3 * h1; u += last * 0.86 + r * 0.92; last = r; i++; const z = -178 + row * 118 + 26 * (hash(row, i, 3) - 0.5), near = Math.hypot(u + 110, z - 60); if (near < 44 + r || Math.hypot(u - 226, z + 60) < 104 + r * 0.4 || (u > -160 && u < -40 && z > 60)) continue; boulder(s, u, z, r, 60 + row * 40 + i, hash(i, row, 9) > 0.66 ? 14 * hash(i, 9) : 0); if (r < 25) boulder(s, u + 8, z + 26 + 10 * h1, 6 + 4 * hash(i, 4), 300 + row * 40 + i); } }
    boulder(s, -92, -2, 24, 911, 30); chips(s, [-96, 24, 16], 26, 7, { r: 44, up: 66, size: 8, mat: Mat.Raw }); },
  dust: () => [...puffs([-110, 20, 14], 4, 24, 30, 6, { up: 30, mat: 1 }), ...[0, 1, 2].flatMap((row) => Array.from({ length: 13 }, (_, i) => ({ p: [-250 - 70 * row + i * 44, 4, -206 + row * 118] as V, r: 17 + 8 * hash(i, row), seed: i + row * 9, tall: 0.5, mat: (row === 0 ? 1 : 0) as 0 | 1 })))], hero: [['hide', [-84, 0, 108]]] });

// 4 THE SHOVE
const LW: [number, number] = [780, 418];
SC.shove1 = () => ({ org: [800, 418], mid: [-30, 84, 0], lane: [0, 120], him: [P('raw', [46, 0, -4], -1.36, { hip: 70, lean: 0.98, twist: 0.42, side: 0.1, nod: -0.06, look: 0.3, R: hand([-26, 74, 116], 'open', [0, 0.3, 1], [-0.6, 0.6, -0.2]), L: hand([40, 50, 92], 'fist', [0, -0.2, 1], [1, 0, 0]), fr: { p: [-20, 0, 26], pitch: 0.2 }, fl: { p: [26, 0, -92], pitch: 0.75 } })],
  furrow: [-80, 330, 26, 44, 40], more: (s) => { block(s, [-108, 26, 20], 11, mm(rotY(0.35), rotZ(0.1)), 1.08); heave(s, Array.from({ length: 17 }, (_, i) => [-70 + i * 23, 0, 70 + i * 1.2 + 6 * hash(i, 2)] as V), 3, 11, 0.8); heave(s, Array.from({ length: 12 }, (_, i) => [30 + i * 25, 0, -18 + i * 1.2 + 6 * hash(i, 2)] as V), 5, 9, 0.7); heave(s, ring([-148, 0, 26], 28, 9, 5, 1.6, 4.7), 6, 14, 0.9); chips(s, [-160, 0, 40], 20, 4, { r: 40, up: 50, size: 8, way: [-40, 10, 0] }); }, dust: () => puffs([-60, 0, 74], 4, 22, 60, 4, { low: true }), hero: [['runback', [-226, 0, 58]]] });
SC.shove2 = () => ({ org: [664, 380], mid: [40, 92, 0], lane: [0, 120], him: [P('raw', [30, 0, 0], -1.5, { hip: 72, hipZ: 6, lean: 0.86, twist: 0.6, side: 0.2, nod: -0.1, look: 0.4, R: hand([-60, 100, 96], 'open', [-0.4, 0.6, 1], [-0.2, 0.4, -1]), L: hand([54, 84, 76], 'fist', [0.2, 0.2, 1]), fr: { p: [-24, 0, 44] }, fl: { p: [30, 0, -66], pitch: 0.6 } })],
  furrow: [-80, 360, 26, 60, 40], more: (s) => { for (let i = 0; i < 9; i++) s.block([-104 + 40 * hash(i, 1), 14 + 74 * hash(i, 2), 10 + 60 * hash(i, 3)], [15, 12, 14], Mat.Break, 0, 90 + i, { r: mm(rotY(i), rotX(i * 1.3)), chip: 0.6 }); chips(s, [-110, 30, 30], 40, 4, { r: 76, up: 120, size: 9, way: [50, 40, 20] }); heave(s, Array.from({ length: 14 }, (_, i) => [-40 + i * 25, 0, 84 + i * 2.6 + 6 * hash(i, 2)] as V), 3, 12, 0.8); }, dust: () => [...puffs([-104, 20, 20], 7, 38, 60, 6, { up: 90, mat: 1 }), ...puffs([-60, 0, 80], 4, 24, 50, 5, { low: true })], hero: [['dodge2', [36, 0, 150]]] });
SC.shove3 = () => ({ org: [690, 392], mid: [20, 92, 0], lane: [0, 128], him: [P('raw', [0, 0, 0], -0.85, { gone: ['hump', 'chest'], hip: 46, lean: 0.36, twist: 0.2, side: 0.2, nod: 0.1, look: 0.1, R: hand([-60, 30, 30], 'open', [-0.4, -1, 0.3], [-1, 0.4, 0]), L: hand([92, 52, 34], 'fist', [0.2, -1, 0.1]), fr: { p: [-34, 0, 54], pitch: -0.3, pole: [-0.5, 1, 0.6] }, fl: { p: [42, 0, 42], pitch: -0.3, pole: [0.5, 1, 0.6] } })],
  more: (s) => { const f: [V, number, number][] = [[[104, 116, -10], 27, 1], [[136, 68, 26], 23, 2], [[86, 164, -26], 17, 3], [[172, 22, 30], 24, 4], [[150, 14, 84], 15, 5]]; for (const [c, r, i] of f) { const fr = s.frame({ o: c, m: mm(rotY(i * 0.8), mm(rotZ(0.4 * i), rotX(0.3))) }); s.block(O, [r * 1.15, r * 0.72, r], Mat.Raw, fr, 330 + i, { chip: 0.3 }); if (i < 4) s.cuts.push({ frame: fr, n: [1, 0, 0], d: -r * 1.02 }); } chips(s, [120, 0, 40], 24, 4, { r: 70, up: 130, size: 7, mat: Mat.Raw }); }, dust: () => puffs([156, 0, 60], 5, 26, 50, 6, { up: 8 }), hero: [['strikeR', [-104, 0, 92]]] });

// HALF DONE
// 5 THE WEDGES
const slabAt = (s: Solid, a: number, seed = 3): void => {
  // (one great slab of the terrace, its far edge the hinge; its own joints on its top)
  const f = s.frame({ o: [-222, 0, 20], m: mm(rotY(0.12), rotZ(a)) });
  s.block([92, -12, 0], [92, 12, 84], Mat.Break, f, seed, { chip: 0.25, jit: 0.02 });
  for (const [x, z, w, d] of [[45, -42, 43, 40], [45, 42, 43, 40], [138, -56, 45, 26], [138, 0, 45, 28], [138, 56, 45, 26]]) s.block([x, 1, z], [w, 1.6, d], Mat.Floor, f, seed + x + z, { chip: 0.1, jit: 0.02 });
};
/** Under the slab's edge, tipped so far: where his wrist is, `k` along the edge. */
const underEdge = (a: number, k: number, out: number, dn: number): V => add([-222, 0, 20], app(mm(rotY(0.12), rotZ(a)), [184 + out, -24 - dn, k]));
const ROW: Line[] = [{ a: [-40, -80], b: [-22, 114], w: 1.7, hot: true }];
const H5: V = [70, 0, -6];
SC.wedge1 = () => ({ org: T, mid: [-70, 84, 0], him: [P('half', H5, -1.2, { hip: 58, lean: 0.9, twist: 0.1, nod: -0.1, look: 0.3, R: hand([-42, 22, 104], 'dig', [0, -1, 0.35], [0, 0.4, 1]), L: hand([40, 24, 104], 'dig', [0, -1, 0.35], [0, 0.4, 1]), fr: { p: [-32, 0, 46], pole: [-0.5, 0.6, 1] }, fl: { p: [34, 0, -40], pitch: 0.7 } })],
  lines: [...ROW, { a: [-40, -80], b: [-222, -62], w: 1.1, hot: true }, { a: [-22, 114], b: [-206, 116], w: 1.1, hot: true }], more: (s) => chips(s, [-66, 0, 20], 16, 4, { r: 40, up: 24, size: 5 }), dust: () => puffs([-60, 0, 40], 3, 18, 40, 4, { low: true }), hero: [['runR', [-178, 0, 62]]] });
SC.wedge2 = () => ({ org: T, mid: [-70, 104, 0], him: [P('half', [58, 0, -2], -1.3, { hip: 82, hipZ: -6, lean: 0.34, twist: 0, nod: -0.08, look: 0.35, R: { p: O, w: underEdge(0.72, -40, 14, 9), f: [-0.95, -0.25, 0], b: [0.3, -1, 0], g: 'open', pole: [-0.6, -0.8, -0.3] }, L: { p: O, w: underEdge(0.72, 44, 14, 9), f: [-0.95, -0.25, 0], b: [0.3, -1, 0], g: 'open', pole: [0.6, -0.8, -0.3] }, fr: { p: [-34, 0, 26] }, fl: { p: [36, 0, -34], pitch: 0.2 } })],
  pits: [{ p: [[-222, -64], [-36, -84], [-18, 112], [-206, 104]], d: 30 }], more: (s) => { slabAt(s, 0.72); chips(s, [-60, 0, 40], 26, 6, { r: 70, up: 110, size: 7 }); chips(s, [-236, 0, 60], 14, 8, { r: 40, up: 20, size: 8 }); }, dust: () => [...puffs([-250, 0, 60], 4, 26, 50, 4, { up: 6 })], hero: [['guardL', [26, 0, 112]]] });
SC.wedge3 = () => ({ org: T, mid: [-70, 84, 0], him: [P('half', [66, 0, -2], -1.3, { hip: 60, hipZ: -6, lean: 0.86, twist: 0.05, nod: -0.16, look: 0.3, R: { p: O, w: underEdge(0.1, -40, 15, -14), f: [-1, -0.16, 0], b: [0.1, 1, 0], g: 'open', pole: [-0.6, 0.4, -0.6] }, L: { p: O, w: underEdge(0.1, 46, 15, -14), f: [-1, -0.16, 0], b: [0.1, 1, 0], g: 'open', pole: [0.6, 0.4, -0.6] }, fr: { p: [-34, 0, 34] }, fl: { p: [36, 0, -34], pitch: 0.4 } })],
  pits: [{ p: [[-222, -64], [-36, -84], [-18, 112], [-206, 104]], d: 30 }], more: (s) => { slabAt(s, 0.1); heave(s, Array.from({ length: 16 }, (_, i) => (i < 8 ? [-258 + i * 24, 0, 118 + 6 * hash(i, 1)] : [-262 + (i - 8) * 24, 0, -78 - 6 * hash(i, 1)]) as V), 6, 11, 0.7); chips(s, [-160, 0, 30], 30, 6, { r: 150, up: 70, size: 7 }); }, dust: () => [...puffs([-150, 0, 126], 8, 30, 90, 4, { up: 4 }), ...puffs([-262, 0, 20], 5, 28, 60, 9, { up: 8 })], hero: [['strikeR', [2, 0, 104]]] });

// 6 THE STOMP
const G6: V = [60, 0, -24];
SC.stomp1 = () => ({ org: T, mid: [-60, 112, 0], him: [P('half', G6, -0.7, { hip: 102, hipX: 16, hipZ: -8, lean: -0.26, twist: 0.3, side: 0.18, nod: 0.12, look: 0, R: hand([-92, 142, -30], 'open', [-0.8, 0.2, -0.3]), L: hand([98, 118, 26], 'open', [0.8, -0.2, 0.3]), fr: { p: [-34, 74, 66], pitch: -0.5, pole: [-0.4, 1, 0.6] }, fl: { p: [24, 0, -8] } })], more: (s) => { block(s, lies(-216, 6), 11); block(s, lies(-90, 170), 14); }, hero: [['guard', [-176, 0, 78]]] });
SC.stomp2 = () => ({ org: T, mid: [-60, 104, 0], him: [P('half', G6, -0.7, { hip: 76, hipZ: 20, lean: 0.5, twist: -0.3, nod: 0.02, look: 0, R: hand([-76, 92, -34], 'fist', [-0.3, -0.8, -0.5]), L: hand([84, 84, 40], 'fist', [0.3, -0.8, 0.4]), fr: { p: [-28, 0, 68], pole: [-0.3, 0.4, 1] }, fl: { p: [34, 0, -36], pitch: 0.55 } })],
  pits: [{ p: arc([-6, 0, 50], 16, 0, 6.28, 16, 16), d: 12 }], more: (s) => { block(s, [-206, 108, 0], 11, mm(ISO, mm(rotX(0.35), rotZ(0.5)))); block(s, [-74, 92, 176], 14, mm(ISO, mm(rotX(-0.4), rotZ(-0.3)))); heave(s, ring([-6, 0, 52], 52, 12, 3), 2, 16, 0.9);
    // (the terrace jumps: its slabs off the ground in two rings)
    for (let r = 0; r < 2; r++) ring([-6, 0, 52], 118 + r * 66, 13 + r * 6, 9 + r).forEach((p, i) => s.block([p[0], 12 + 20 * hash(i, r, 3), p[2]], [18, 4, 18], Mat.Floor, 0, 70 + i + r * 40, { r: mm(ISO, mm(rotX((hash(i, r, 5) - 0.5) * 0.7), rotZ((hash(i, r, 6) - 0.5) * 0.7))), chip: 0.2 })); chips(s, [-6, 0, 52], 36, 5, { r: 160, up: 70, size: 6 }); },
  dust: () => [...puffs([-10, 0, 78], 5, 26, 70, 4, { low: true })], hero: [['tumble', [-140, 34, 118]]] });
SC.stomp3 = () => ({ org: T, mid: [-60, 104, 0], him: [P('half', G6, -0.7, { hip: 94, lean: 0.3, twist: 0.1, nod: 0.08, look: 0.1, fr: { p: [-28, 0, 44] }, fl: { p: [30, 0, -22] } })], prints: [sq(-216, 6, 32), sq(-90, 170, 32)],
  pits: [{ p: arc([-6, 0, 50], 16, 0, 6.28, 16, 16), d: 12 }], more: (s) => { block(s, [-288, 26, 92], 11, mm(rotY(0.3), rotZ(0.06))); block(s, [-120, 25, 62], 14, mm(rotY(1.2), rotX(0.08))); heave(s, ring([-6, 0, 52], 46, 11, 3), 2, 14, 0.8); heave(s, ring([-6, 0, 52], 130, 9, 4), 2, 12, 0.3); }, dust: () => [...puffs([-120, 0, 88], 3, 22, 40, 4, { low: true }), ...puffs([-288, 0, 116], 3, 20, 36, 7, { low: true })], hero: [['runL', [-188, 0, 112]]] });

// 7 SKIMMING
const TOUCH = [[-30, 58], [-176, 66], [-322, 74]];
SC.skim1 = () => ({ org: [1010, 440], w: 1194, mid: [-110, 92, 0], lane: [0, 128], him: [P('half', [150, 0, -10], -1.0, { hip: 76, hipX: 10, lean: 0.42, twist: 0.95, side: 0.3, nod: 0, look: 0.1, L: hand([112, 112, -40], 'hold', [0.9, -0.1, -0.5], [0, 1, 0], [0.6, 0.2, -1]), R: hand([-40, 128, 84], 'open', [-0.1, 0.1, 1], [0, 1, 0]), fl: { p: [44, 0, -40] }, fr: { p: [-28, 0, 58], pitch: -0.2 } })],
  more: (s, b) => { const o = b[0].handL; s.block(add(o.o, app(o.m, [0, -40, -10])), [36, 28, 6], Mat.Break, 0, 9, { r: o.m, chip: 0.6 }); }, hero: [['guard', [-390, 0, 70]]] });
SC.skim2 = () => ({ org: [1010, 440], w: 1194, mid: [-110, 92, 0], lane: [0, 128], him: [P('half', [150, 0, -10], -1.0, { hip: 80, hipZ: 18, lean: 0.55, twist: -0.8, side: -0.1, nod: 0, look: 0.1, L: hand([-40, 92, 104], 'open', [-0.8, 0.1, 0.7], [0, 1, 0]), R: hand([-76, 108, -44], 'fist', [-0.3, -0.4, -0.7]), fl: { p: [26, 0, 60] }, fr: { p: [-38, 0, -44], pitch: 0.55 } })],
  pits: TOUCH.map(([x, z]) => ({ p: arc([x, 0, z], 7, 0, 6.28, 10, 9), d: 7 })),
  more: (s) => { s.block([-396, 34, 78], [36, 7, 29], Mat.Break, 0, 9, { r: mm(rotY(0.7), mm(rotZ(-0.26), rotX(0.16))), chip: 0.6 }); TOUCH.forEach(([x, z], i) => { heave(s, ring([x, 0, z], 24, 7, i + 2), i + 4, 9, 0.9); chips(s, [x, 0, z], 12, i + 5, { r: 34, up: 26 + i * 14, size: 5 }); }); },
  dust: () => TOUCH.flatMap(([x, z], i) => ring([x, 0, z], [60, 48, 34][i], 13, i + 3).map((p, j) => ({ p: add(p, [0, 5, 0]), r: 12 + 5 * hash(j, i), seed: j + i * 9, tall: 0.6, k: [0.85, 0.95, 1.05][i] }))), hero: [['back', [-248, 0, 78]]] });
// FINISHED
// 8 THE STRAIGHT HAND
const F8: V = [70, 0, -20], HO: [number, number][][] = [sq(-128, 30, 12, 12), sq(-70, 108, 12, 12)];
SC.hand1 = () => ({ org: T, mid: [-60, 116, 0], him: [P('done', F8, -0.95, { hip: 98, hipZ: -10, lean: -0.04, twist: 0.8, nod: 0, look: 0, L: hand([66, 158, -56], 'chisel', [-0.3, -0.05, 1], [0.2, 1, 0], [0.9, 0.0, -0.7]), R: hand([-34, 146, 88], 'open', [0, 0.6, 1], [0, 0.9, -0.5]), fl: { p: [28, 0, -44], yaw: 0.7 }, fr: { p: [-22, 0, 44] } })], hero: [['guard', [-176, 0, 78]]] });
SC.hand2 = () => ({ org: T, mid: [-60, 104, 0], him: [P('done', F8, -0.95, { hip: 76, hipZ: 36, lean: 0.62, twist: -0.75, nod: -0.05, look: 0.05, L: hand([0, 44, 150], 'chisel', [-0.02, -0.8, 0.6], [0, 0.6, 0.8], [1, 0.5, 0]), R: hand([-66, 118, -52], 'chisel', [-0.3, -0.1, -1], [0, 1, 0]), fl: { p: [18, 0, 76], pole: [0.2, 0.3, 1] }, fr: { p: [-26, 0, -62], pitch: 0.7 } })], pits: [{ p: HO[0], d: 26 }],
  more: (s) => { chips(s, [-62, 0, 74], 14, 4, { r: 30, up: 40, size: 6 }); }, dust: () => puffs([-60, 0, 84], 2, 15, 20, 4, { low: true }), hero: [['dodge', [-150, 0, 106]]] });
SC.hand3 = () => ({ org: T, mid: [-60, 104, 0], him: [P('done', F8, -0.95, { hip: 74, hipZ: 26, lean: 0.86, twist: -0.62, nod: -0.02, look: 0.0, L: hand([-2, 12, 116], 'chisel', [0, -1, 0.1], [0, 0.1, 1], [1, 0.6, 0.2]), R: hand([-24, 84, 80], 'open', [0.3, -0.3, 1], [0, 1, 0.3], [-1, 0.6, 0]), fl: { p: [34, 0, -40], pitch: 0.5 }, fr: { p: [-26, 0, 66], pole: [-0.3, 0.5, 1] } })], pits: [{ p: HO[0], d: 26 }, { p: HO[1], d: 26 }], more: (s) => { heave(s, ring([-26, 0, 46], 24, 8, 3), 5, 8, 0.4); }, hero: [['strikeR', [-112, 0, 62]]] });
// 9 HE TAKES YOUR SHELTER AWAY
const F9: V = [64, 0, -40], HOME: V = [-124, 0, 50];
const held = (s: Solid, b: Bones, drop: number, seed = 11): V => { const o = b.handR.o, c: V = [o[0], o[1] - drop, o[2]]; block(s, c, seed); return c; };
SC.take1 = () => ({ org: T, mid: [-60, 104, 0], him: [P('done', F9, -0.95, { hip: 74, hipZ: 26, lean: 0.86, twist: 0.4, nod: 0.02, look: 0, R: hand([-30, 92, 142], 'hold', [0, -1, 0.1], [0, 0, 1], [-1, 0.5, 0]), L: hand([56, 104, -46], 'open', [0.4, -0.5, -0.8]), fr: { p: [-20, 0, 60] }, fl: { p: [26, 0, -44], pitch: 0.5 } })], more: (s, b) => { held(s, b[0], 50); }, hero: [['hide2', [-178, 0, 104]]] });
SC.take2 = () => ({ org: T, mid: [-60, 122, 0], him: [P('done', F9, -0.95, { hip: 102, lean: 0.12, twist: 0.35, nod: 0.24, look: 0, R: hand([-26, 214, 92], 'hold', [0, -0.6, 0.6], [0, 0.7, 0.7], [-1, 0.3, 0]), L: hand([56, 92, 6], 'open', [0.1, -1, 0.2]), fr: { p: [-20, 0, 26] }, fl: { p: [22, 0, -16] } })], prints: [sq(-42, 72, 40)], more: (s, b) => { held(s, b[0], 52); chips(s, [-36, 90, 70], 9, 3, { r: 26, up: -60, size: 3 }); }, hero: [['look', [-42, 0, 84]]] });
SC.take3 = () => ({ org: T, mid: [-60, 104, 0], him: [P('done', F9, -0.95, { hip: 78, hipZ: 26, lean: 0.8, twist: 0.4, nod: 0.02, look: 0, R: hand([-36, 88, 150], 'hold', [0, -1, 0.1], [0, 0, 1], [-1, 0.5, 0]), L: hand([56, 104, -46], 'open', [0.4, -0.5, -0.8]), fr: { p: [-20, 0, 60] }, fl: { p: [26, 0, -44], pitch: 0.5 } })], more: (s, b) => { const c = held(s, b[0], 58); heave(s, ring([c[0], 0, c[2]], 50, 10, 4), 6, 8, 0.4); }, lines: [{ a: [-196, 76], b: [-250, 60], w: 1.1 }, { a: [-150, 110], b: [-150, 160], w: 1.1 }], dust: () => puffs([-146, 0, 96], 5, 18, 60, 3, { low: true }), hero: [['strikeR', [-34, 0, 72]]] });

// HIS END
SC.end1 = () => ({ org: [1196, 420], mid: [-40, 118, 0], plate: 'sun', lane: null, him: [P('done', [30, 0, -20], 2.0, { hip: 104, lean: 0.03, twist: 0.12, nod: 0.12, look: 0, R: hand([-48, 86, 26], 'open', [0, -1, 0.3]), L: hand([48, 88, -6], 'open', [0, -1, -0.1]), fr: { p: [-18, 0, -34], pitch: 0.6 }, fl: { p: [18, 0, 36] } })], hero: [['back', [-190, 0, 58]]], more: (s) => { chips(s, [40, 0, 60], 10, 4, { r: 170, size: 8 }); } });
const NICHE = (eyes: boolean): Pose => P('done', O, -0.62, { hip: 105, lean: 0, twist: 0, nod: 0.04, look: 0, eyes, R: hand([-14, 152, 34], 'fist', [1, 0.35, 0.15], [0, 0.1, 1], [-1, -0.7, 0.1]), L: hand([14, 136, 38], 'fist', [-1, 0.35, 0.15], [0, 0.1, 1], [1, -0.7, 0.1]), fr: { p: [-16, 0, 6] }, fl: { p: [16, 0, 4] }, mat: eyes ? undefined : Mat.Polish });
SC.end2 = () => ({ org: [1331, 372], mid: [-64, 102, 0], plate: 'dark', lane: null, amb: 1.2, wallDark: true, him: [NICHE(true)], more: (s) => { s.block([0, -4, 0], [40, 4, 30], Mat.Raw, 0, 4, { r: rotY(-0.62) }); }, hero: [['back', [-262, 0, 88]]] });
SC.end3 = () => ({ org: [1331, 372], mid: [-64, 102, 0], plate: 'dark', lane: null, him: [NICHE(false)], more: (s) => { s.block([0, -4, 0], [40, 4, 30], Mat.Raw, 0, 4, { r: rotY(-0.62) }); }, hero: [['runL', [-290, 0, 108]]] });

// HIS LOOK
const LK = { w: 592, h: 420, mid: [6, 108, 0] as V };
(['raw', 'half', 'done'] as State[]).forEach((q, i) => { SC[`look_${q}`] = () => ({ org: [840, 452], ...LK, lane: [0, 128], him: [stand(q, O, -0.42)], hero: [['guard', [-130, 0, 84]]] }); SC[`line_${q}`] = () => ({ org: [840, 452], w: 400, h: 380, mid: [6, 108, 0], allLit: true, him: [stand(q, O, -0.42)] }); });

SC.empty = () => ({ org: [840, 452], ...LK, lane: [0, 128], hero: [['guard', [-130, 0, 84]]] });
// --- all of it ---
mkdirSync(`${dir}/pan`, { recursive: true });
if (!black) for (const q of ['raw', 'half', 'done'] as State[]) {
  // (alone, on nothing, eight ways round and his face close: for the line and the look)
  for (const [n, yaw] of Array.from({ length: 8 }, (_, i) => [i ? `_${i}` : '', -0.42 + (i * Math.PI) / 4]) as [string, number][]) { const s = new Solid(); him(s, stand(q, O, yaw)); s.scale(TALL); writeFileSync(`${dir}/pan/cut_${q}${n}.png`, encodePng(360, 360, paint(s, { w: 360, h: 360, mid: [0, 130, 0], clear: true, vein: { o: O, m: rotY(yaw) } }))); }
}
for (const n of Object.keys(SC)) {
  if (only && !only.includes(n)) continue;
  const q = SC[n](), o = draw(q, black);
  writeFileSync(`${dir}/pan/${black ? 'shape_' : ''}${n}.png`, encodePng(o.w, o.h, o.d));
}
void C30; void at; void fbm;
