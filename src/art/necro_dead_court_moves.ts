// WHAT HER DEAD COURT DOES (necro_dead_court.ts paints them), thirty pictures a second. Old knights: slow and upright as they stand and walk, quick to strike, and all of him goes with the blow.
// THE LISTS (godot/scripts/heroes/necromancer_new_dead.gd plays them):
//   rise      the floor breaks, his bones come up out of it and find one another, from the feet upward, the helmet last; then the light is lit in it
//   stand     (_l, _r: his head turned to her)      walk, run      strike, strike2: two blows that are not alike, each lands on its 8th picture      struck
//   crumble, crumble2, crumble3   his time is over: his knees give; he goes over backward like a felled pillar; his head goes first and the rest of him after it
//   what her great moves do with him: stoop (she lifts her hand), leap and burst (he is sent), climb (the Harvest: bone after bone goes up her blade)
// A list is a line of KEYS: a few numbers of him at a picture; what a key does not name goes on as it was; between keys every number runs in one smooth line that never runs past them, or by the
// key's own `e`. Lengths as in necro_dead_court.ts: a figure's own, before it is grown; x the way he faces, y to his left, z up.
import { BUILD, C, GROW, STANDS, build, grow, joints } from './necro_dead_court';
import type { Court, CourtPose, Kind } from './necro_dead_court';
import type { Places } from './dead_bones';
import { easeOf } from './clip';
import type { Ease } from './clip';
import { add, clamp, cross, dot, hash, len, lerp3, mul, norm, step, sub } from './picked_solid';
import type { V3 } from './picked_solid';

const D = Math.PI / 180, TAU = Math.PI * 2;
/** A list: how many pictures, from which it goes round again, on which its blow lands, in which pack it is taken in; which picture stands for `i` (what is slow is painted seldom); `one`: seen from this side alone (dead_solid.ts SIDES); the solid of a picture from a side. */
export interface Move { n: number; loop?: number; hit?: number; pack: string; one?: number; shown?: (i: number) => number; pose?: (i: number) => CourtPose; draw: (i: number, v: number) => Court }

// --- KEYS ---------------------------------------------------------------------------------------------------------------------------------------------------------
/** The numbers of a pose: the pose's own, but the weapon by the way it points: [degrees to his left, up (90 straight up, 180 back over his head), its edge turned about it]; the shield the same: [left, up, leant to his left]. */
export interface N {
  hip: number[]; hips: number[]; chest: number[]; head: number[]; jaw: number; handR: number[]; handL: number[]; elbowR: number[]; elbowL: number[]; footR: number[]; footL: number[]; toeR: number; toeL: number; outR: number; outL: number; kneeR: number[]; kneeL: number[];
  way: number[]; shield: number[]; wind: number[]; glow: number; sunk: number; fall: number[]; both: number; curl: number[]; hang: number[]; spread: number; grip: number; fire: number;
}
export type Key = Partial<N> & { f: number; e?: Ease };
const dir = (az: number, el: number): V3 => [Math.cos(el * D) * Math.cos(az * D), Math.cos(el * D) * Math.sin(az * D), Math.sin(el * D)], upOf = (az: number, el: number): V3 => [-Math.sin(el * D) * Math.cos(az * D), -Math.sin(el * D) * Math.sin(az * D), Math.cos(el * D)];
/** As he stands, in these numbers. */
function restOf(kind: Kind): N {
  const P = STANDS[kind], az = Math.atan2(P.sword[1], P.sword[0]) / D, el = Math.asin(clamp(P.sword[2], -1, 1)) / D, u = upOf(az, el), l = cross(P.sword, u), saz = Math.atan2(P.shN[1], P.shN[0]) / D;
  return {
    hip: [...P.hip], hips: [...P.hips], chest: [...P.chest], head: [...P.head], jaw: P.jaw, handR: [...P.handR], handL: [...P.handL], elbowR: [...P.elbowR], elbowL: [...P.elbowL], footR: [...P.footR], footL: [...P.footL], toeR: P.toeR, toeL: P.toeL, outR: P.outR, outL: P.outL,
    kneeR: [...P.kneeR], kneeL: [...P.kneeL], way: [az, el, Math.atan2(dot(P.edge, l), dot(P.edge, u)) / D], shield: [saz, Math.asin(clamp(P.shN[2], -1, 1)) / D, 0], wind: [0, 0, 0], glow: 1, sunk: 0, fall: [0, 0, 0, 0], both: 0,
    curl: [-1, -1], hang: [-1, -1], spread: -1, grip: -1, fire: -1,
  };
}
export const REST = Object.fromEntries((['blade', 'claws', 'spear', 'guard', 'giant'] as const).map((k) => [k, restOf(k)])) as Record<Kind, N>;
/** The numbers at picture `f`: each a smooth line through its keys that never runs past them; `e` of a key: the way to it. */
export function at(K: readonly Key[], f: number, base: N): N {
  const last = K.length - 1, out = {} as Record<string, number | number[]>;
  let i = 0;
  while (i < last - 1 && f >= K[i + 1].f) i++;
  for (const q of Object.keys(base) as (keyof N)[]) {
    const val = (j: number): number | number[] => { for (let k = j; k >= 0; k--) if (K[k][q] !== undefined) return K[k][q] as number | number[]; return base[q]; };
    if (!last || f <= K[0].f || f >= K[last].f) { out[q] = val(!last || f <= K[0].f ? 0 : last); continue; }
    const a = K[i], b = K[i + 1], h = b.f - a.f, u = clamp((f - a.f) / h), m = (p: number, r: number): number => (p * r <= 0 ? 0 : (2 * p * r) / (p + r)), y0 = val(i), y1 = val(i + 1), ym = val(Math.max(0, i - 1)), y2 = val(Math.min(last, i + 2));
    const run = (v0: number, v1: number, vm: number, v2: number): number => {
      if (v0 === v1) return v0;
      if (b.e) return v0 + (v1 - v0) * easeOf(b.e, u);
      const s = (v1 - v0) / h, sl = i > 0 ? (v0 - vm) / (a.f - K[i - 1].f) : 0, sr = i < last - 1 ? (v2 - v1) / (K[i + 2].f - b.f) : 0, m0 = a.e && i > 0 ? s : m(sl, s), m1 = m(s, sr), u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m1;
    };
    out[q] = Array.isArray(y0) ? y0.map((v, k) => run(v, (y1 as number[])[k], (ym as number[])[k], (y2 as number[])[k])) : run(y0, y1 as number, ym as number, y2 as number);
  }
  return out as unknown as N;
}
/** His pose from his numbers. */
export function poseOf(kind: Kind, n: N): CourtPose {
  const [az, el, ro] = n.way, p = dir(az, el), u = upOf(az, el), l = cross(p, u), [sa, se, st] = n.shield, sn = dir(sa, se), su = upOf(sa, se), sl = cross(sn, su), v3 = (a: number[]): V3 => [a[0], a[1], a[2]], some = (a: number[]): [number, number] | undefined => (a[0] < 0 && a[1] < 0 ? undefined : [a[0], a[1]]);
  return {
    ...STANDS[kind], hip: v3(n.hip), hips: v3(n.hips), chest: v3(n.chest), head: v3(n.head), jaw: n.jaw, handR: v3(n.handR), handL: v3(n.handL), elbowR: v3(n.elbowR), elbowL: v3(n.elbowL), footR: v3(n.footR), footL: v3(n.footL), toeR: n.toeR, toeL: n.toeL, outR: n.outR, outL: n.outL, kneeR: v3(n.kneeR), kneeL: v3(n.kneeL),
    sword: p, edge: norm(add(mul(u, Math.cos(ro * D)), mul(l, Math.sin(ro * D)))), shN: sn, shU: norm(add(mul(su, Math.cos(st * D)), mul(sl, -Math.sin(st * D)))), wind: v3(n.wind), glow: n.glow, sunk: n.sunk, fall: [n.fall[0], n.fall[1], n.fall[2], n.fall[3]], both: n.both,
    curl: some(n.curl), hang: some(n.hang), ...(n.spread >= 0 ? { spread: n.spread } : {}), ...(n.grip >= 0 ? { grip: n.grip } : {}), ...(n.fire >= 0 ? { fire: n.fire } : {}),
  };
}
const whole = (kind: Kind, P: CourtPose, v: number, t: number): Court => grow(build(kind, v, P, t).o, GROW[kind]);
/** A list of poses. */
const posed = (kind: Kind, n: number, more: Omit<Move, 'n' | 'pose' | 'draw'>, pose: (i: number) => N): Move => ({ n, ...more, pose: (i) => poseOf(kind, pose(i)), draw: (i, v) => whole(kind, poseOf(kind, pose(i)), v, i / 30) });
const keyed = (kind: Kind, K: readonly Key[], n: number, more: Omit<Move, 'n' | 'pose' | 'draw'>): Move => posed(kind, n, more, (i) => at(K, i, REST[kind]));

// --- HIS PARTS, LOOSE ---------------------------------------------------------------------------------------------------------------------------------------------
/** A place: where, and three ways. */
interface Pl { o: V3; x: V3; y: V3; z: V3 }
/** What is one bone, or one piece of harness, when he is not whole; what of him goes with which. */
type Bit = 'skull' | 'cage' | 'plate' | 'pelvis' | 'thighL' | 'thighR' | 'shinL' | 'shinR' | 'footL' | 'footR' | 'armL' | 'armR' | 'foreL' | 'foreR' | 'sword' | 'shield' | 'padL' | 'padR' | 'collar';
const WITH: Record<string, Bit> = { jaw: 'skull', spine: 'cage', cloth: 'pelvis', handL: 'foreL', handR: 'foreR' };
/** Where each is now: its middle, and its ways. */
function placesOf(kind: Kind, F: Places, P: CourtPose): Record<Bit, Pl> {
  const w = (o: V3, G: { x: V3; y: V3; z: V3 }): Pl => ({ o, x: norm(G.x), y: norm(G.y), z: norm(G.z) }), mid = (a: V3, b: V3): V3 => lerp3(a, b, 0.5), on = (G: { o: V3; z: V3 }, k: number): V3 => add(G.o, mul(norm(G.z), k));
  const far = { blade: 12, claws: 0, spear: 9, guard: 8, giant: 13 }[kind];
  return {
    skull: w(on(F.skull, 3), F.skull), cage: w(on(F.chest, 7), F.chest), plate: w(on(F.chest, 7), F.chest), collar: w(on(F.chest, 15), F.chest), pelvis: w(on(F.pelvis, 1), F.pelvis), thighL: w(mid(F.thighL.o, F.shinL.o), F.thighL), thighR: w(mid(F.thighR.o, F.shinR.o), F.thighR), shinL: w(mid(F.shinL.o, F.footL.o), F.shinL), shinR: w(mid(F.shinR.o, F.footR.o), F.shinR),
    footL: w(add(F.footL.o, mul(F.footL.x, 2)), F.footL), footR: w(add(F.footR.o, mul(F.footR.x, 2)), F.footR), armL: w(mid(F.armL.o, F.foreL.o), F.armL), armR: w(mid(F.armR.o, F.foreR.o), F.armR), foreL: w(on(F.foreL, 6.5), F.foreL), foreR: w(on(F.foreR, 6.5), F.foreR), padL: w(F.armL.o, F.armL), padR: w(F.armR.o, F.armR),
    sword: w(on(F.arms, far), F.arms), shield: w(add(F.foreL.o, mul(F.foreL.z, 10)), { x: P.shN, y: cross(P.shU, P.shN), z: P.shU }),
  };
}
const spun = (v: V3, w: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(w, v), s)), mul(w, dot(w, v) * (1 - c))); };
const turnedBy = (A: Pl, w: V3, deg: number, o: V3 = A.o): Pl => ({ o, x: spun(A.x, w, deg), y: spun(A.y, w, deg), z: spun(A.z, w, deg) });
/** The one turn that brings the ways of `A` to those of `B`: about what, how far. */
function between(A: Pl, B: Pl): [V3, number] {
  // (R = B A^T, row by column)
  const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => B.x[i] * A.x[j] + B.y[i] * A.y[j] + B.z[i] * A.z[j])), c = clamp((R[0][0] + R[1][1] + R[2][2] - 1) / 2, -1, 1), deg = Math.acos(c) / D;
  if (deg < 0.01) return [[0, 0, 1], 0];
  if (deg > 179) { const v = [0, 1, 2].map((i) => Math.sqrt(Math.max(0, (R[i][i] + 1) / 2))) as [number, number, number]; if (v[0] > 0.01) { v[1] *= Math.sign(R[0][1] || 1); v[2] *= Math.sign(R[0][2] || 1); } else if (v[1] > 0.01) v[2] *= Math.sign(R[1][2] || 1); return [norm(v), 180]; }
  return [norm([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]), deg];
}
const mixPl = (A: Pl, B: Pl, k: number, o: V3): Pl => { const [w, deg] = between(A, B); return turnedBy(A, w, deg * k, o); };
/** The parts of the solid `o`, built as they are at `now`, put where `to` says: null: gone; undefined: where it is. `floor`: none of it under the floor (`sink`: but so deep). */
function put(o: Court, now: Record<Bit, Pl>, to: (b: Bit) => { at: Pl; floor?: boolean; sink?: number } | null | undefined): void {
  const by = new Map<Bit, { at: Pl; floor?: boolean; sink?: number } | null | undefined>(), bit = (s: number): Bit | '' => { const p = o.pieces[s].part; return (WITH[p] ?? (p in now ? p : '')) as Bit | ''; };
  const get = (b: Bit): { at: Pl; floor?: boolean; sink?: number } | null | undefined => { if (!by.has(b)) by.set(b, to(b)); return by.get(b); };
  const way = (v: V3, A: Pl, G: Pl): V3 => add(add(mul(G.x, dot(v, A.x)), mul(G.y, dot(v, A.y))), mul(G.z, dot(v, A.z)));
  // (how low each hangs below its middle, turned so: it lies on the floor, it is not in it)
  const low = new Map<Bit, number>();
  for (const t of o.tris) { const b = bit(t.s); if (!b) continue; const g = get(b); if (!g || !g.floor) continue; for (const p of t.p) low.set(b, Math.min(low.get(b) ?? 0, way(sub(p, now[b].o), now[b], g.at)[2])); }
  const mid = (b: Bit, g: { at: Pl; floor?: boolean; sink?: number }): V3 => (g.floor ? [g.at.o[0], g.at.o[1], Math.max(g.at.o[2], 0.15 - (low.get(b) ?? 0)) - (g.sink ?? 0)] : g.at.o);
  const go = (p: V3, b: Bit, g: { at: Pl; floor?: boolean; sink?: number }): V3 => add(mid(b, g), way(sub(p, now[b].o), now[b], g.at));
  o.tris = o.tris.filter((t) => { const b = bit(t.s); return !b || get(b) !== null; });
  for (const t of o.tris) { const b = bit(t.s), g = b ? get(b) : undefined; if (!b || !g) continue; t.p = t.p.map((p) => go(p, b, g)) as [V3, V3, V3]; t.n = t.n.map((n) => way(n, now[b], g.at)) as [V3, V3, V3]; }
  o.marks = o.marks.filter((m) => { const b = bit(m.s); return !b || get(b) !== null; });
  for (const m of o.marks) { const b = bit(m.s), g = b ? get(b) : undefined; if (!b || !g) continue; m.p = go(m.p, b, g); if (m.n) m.n = way(m.n, now[b], g.at); }
  const c = get('cage');
  if (c === null) { o.fires = []; o.hearths = []; } else if (c) for (const e of [...o.fires, ...o.hearths]) e.p = go(e.p, 'cage', c);
}
/** How long each is laid: a limb and what he holds along the floor, his cage on its side, his head on its cheek. `az`: the way it points there. */
function lying(b: Bit, A: Pl, az: number, o: V3): Pl {
  const f: V3 = [Math.cos(az * D), Math.sin(az * D), 0], l: V3 = [-f[1], f[0], 0], up: V3 = [0, 0, 1];
  if (b === 'skull') return { o, x: norm(add(f, mul(up, 0.3))), y: norm(add(mul(up, 0.9), mul(l, 0.42))), z: norm(cross(norm(add(f, mul(up, 0.3))), norm(add(mul(up, 0.9), mul(l, 0.42))))) };
  if (b === 'cage' || b === 'plate') return { o, x: norm(add(mul(up, 0.86), mul(l, 0.5))), y: norm(sub(mul(up, 0.5), mul(l, 0.86))), z: f };
  if (b === 'pelvis' || b === 'collar') return { o, x: norm(add(mul(up, 0.5), mul(f, 0.86))), y: l, z: norm(cross(norm(add(mul(up, 0.5), mul(f, 0.86))), l)) };
  if (b.startsWith('foot')) return { o, x: f, y: mul(up, b === 'footL' ? 1 : -1), z: cross(f, mul(up, b === 'footL' ? 1 : -1)) };
  // (flat: what is broad lies on its broad side)
  if (b === 'shield') return { o, x: norm(add(up, mul(f, 0.1))), y: l, z: norm(cross(norm(add(up, mul(f, 0.1))), l)) };
  if (b.startsWith('pad')) return { o, x: norm(add(mul(f, 0.7), mul(l, 0.7))), y: mul(up, b === 'padL' ? 0.98 : -0.98), z: norm(cross(norm(add(mul(f, 0.7), mul(l, 0.7))), mul(up, b === 'padL' ? 1 : -1))) };
  return { o, x: l, y: up, z: cross(l, up) };
}
/** WHERE EACH FALLS: when it lets go, when it lies (pictures), where on the floor from him, which way it points there, how high it hops on the way, how often it turns over. */
type Fall = readonly [from: number, down: number, x: number, y: number, az: number, hop: number, turns: number];
/** He falls to pieces: his pose as long as he has one (`body`), then bone for bone by `L`; from `sinks` on all of it goes down between the stones. */
function falls(kind: Kind, n: number, body: (i: number) => N, L: Partial<Record<Bit, Fall>>, sinks: number, more?: (o: Court, i: number) => void): Move {
  const then = new Map<number, Record<Bit, Pl>>(), B = 1 / GROW[kind], at0 = (i: number): Record<Bit, Pl> => { let q = then.get(i); if (!q) { const P = poseOf(kind, body(i)); q = placesOf(kind, build(kind, 2, P, 0).F, P); then.set(i, q); } return q; };
  return { n, pack: 'end', draw: (i, v) => {
    const P = poseOf(kind, body(i)), { o, F } = build(kind, v, P, i / 30), sink = i < sinks ? 0 : ((i - sinks + 1) / (n - sinks)) ** 1.25 * 17;
    put(o, placesOf(kind, F, P), (b) => {
      const f = L[b];
      if (!f || i <= f[0]) return undefined;
      const [t0, t1, x0, y, az, hop0, turns] = f, x = x0 * (o.large ? 0.78 : 1), hop = hop0 * (o.large ? 0.7 : 1), A = at0(t0)[b], G = lying(b, A, az, [x, y, 0]), k = clamp((i - t0) / (t1 - t0)), z = A.o[2] * (1 - k * k) + hop * 4 * k * (1 - k), late = i - t1, bounce = late > 0 && late < 5 ? 1.6 * B * 4 * (late / 5) * (1 - late / 5) : 0;
      const M = mixPl(A, G, step(0, 1, k), [A.o[0] + (x - A.o[0]) * k, A.o[1] + (y - A.o[1]) * k, z]), T = turns ? turnedBy(M, norm([-(y - A.o[1]) - 0.01, x - A.o[0], 0]), 360 * turns * (k < 1 ? k : 0), M.o) : M;
      return { at: { ...T, o: add(T.o, [0, 0, bounce]) }, floor: true, sink };
    });
    more?.(o, i);
    return grow(o, GROW[kind]);
  } };
}

// --- STANDING, WALKING, RUNNING ----------------------------------------------------------------------------------------------------------------------------------
const plus = (a: number[], b: readonly number[]): number[] => a.map((v, i) => v + (b[i] ?? 0));
/** The Claws hold their head a little to the left, so that the broken side of the helmet is seen from there too (necro_dead_court.ts STANDS): how far, where a move says the way of the head itself. */
const AWRY = (kind: Kind): number => (kind === 'claws' ? 11 : 0);
/** He stands guard: two seconds round, his weight shifting a little on his feet, his head a beat late; painted seven times a second. `look`: his head turned to his left, degrees. */
function stand(kind: Kind, look: number): Move {
  const n = 60, R = REST[kind];
  return posed(kind, n, { loop: 0, pack: 'stand', shown: (i) => i - (i % 4) }, (i) => {
    const a = (i / n) * TAU, s = Math.sin(a), c = 0.5 - 0.5 * Math.cos(a), late = Math.sin(a - 0.9);
    return { ...R, hip: plus(R.hip, [0.25 * s, 0.55 * s, -0.45 * c]), chest: plus(R.chest, [1.6 * c, 1.0 * s, 1.2 * s]), head: plus(R.head, [1.4 * late, 1.2 * late, look + 2.5 * late]), jaw: R.jaw + 3 * c, handR: kind === 'spear' ? R.handR : plus(R.handR, [0.3 * s, 0, 0.5 * c]), handL: kind === 'guard' ? R.handL : plus(R.handL, [0.5 * s, 0.2 * s, 0.5 * c]), way: kind === 'spear' ? R.way : plus(R.way, [1.2 * s, 1.6 * c, 0]), glow: i % 40 === 28 ? 0.8 : 1 };
  });
}
/** One foot of a walk or a run at `q` (0 to 1 round, from where it comes down): how far ahead it comes down, how long it bears him, how far a round carries him, how high it is lifted. */
function foot(q0: number, ahead: number, bears: number, go: number, high: number, kick: number): { x: number; z: number; toe: number } {
  const q = ((q0 % 1) + 1) % 1;
  if (q < bears) { const k = q / bears; return { x: ahead - go * q, z: 0, toe: k < 0.14 ? -15 * (1 - k / 0.14) : k > 0.62 ? 34 * ((k - 0.62) / 0.38) ** 1.3 : 0 }; }
  const k = (q - bears) / (1 - bears);
  return { x: ahead - go * bears + go * bears * step(0, 1, k) + kick * 0.3 * Math.sin(k * Math.PI), z: high * Math.sin(k * Math.PI) ** 0.85, toe: k < 0.5 ? 34 + (kick - 34) * Math.sin(k * Math.PI) : kick * Math.sin(k * Math.PI) - 15 * (2 * k - 1) };
}
/** How far one round of a walk and of a run carries him, his own lengths; in how many pictures. The game's pace for a walk follows from it: STEPS. */
export const GO: Record<Kind, { walk: readonly [number, number]; run: readonly [number, number] }> = { blade: { walk: [52, 28], run: [90, 14] }, claws: { walk: [52, 26], run: [90, 14] }, spear: { walk: [54, 28], run: [92, 14] }, guard: { walk: [44, 30], run: [74, 14] }, giant: { walk: [36, 40], run: [58, 24] } };
/** What each does with his arms and with what he holds as he walks and as he runs: `s`: 1 as his left foot is ahead. */
function carried(kind: Kind, R: N, s: number, c: number, run: boolean): Partial<N> {
  const swing = { handL: plus(R.handL, [-6.5 * s, 0, 0.8 * Math.abs(s)]) };
  if (kind === 'claws') return run
    // (the quick one: bent low, his long hands reaching out ahead of him, one after the other, the fingers hanging open)
    ? { handR: [18 + 17 * s, -15.5, 38 + 5 * s + 2 * c], handL: [18 - 17 * s, 15.5, 38 - 5 * s + 2 * c], elbowR: [-0.7, -0.8, -0.45 + 0.5 * s], elbowL: [-0.7, 0.8, -0.45 - 0.5 * s], hang: [0.45 - 0.15 * s, 0.45 + 0.15 * s], curl: [0.35, 0.35], spread: 1.4, hips: [18, -2.5 * s, -11 * s], chest: [22 + 2.5 * c, 0, 24 * s], head: [-37 + 3 * c, 0, 9 - 13 * s] }
    : { handR: plus(R.handR, [6 * s, 0, 0.8 * Math.abs(s)]), handL: plus(R.handL, [-6 * s, 0, 0.8 * Math.abs(s)]) };
  if (kind === 'spear') return run
    // (levelled at his hip, both hands on it)
    ? { handR: [-3 - 1.5 * s, -14.5, 33 + 1.2 * c], way: [5, 1 + 2 * c, 0], both: -17, grip: 34, elbowL: [-0.4, 0.8, -0.6], chest: [13 + 2.5 * c, 2 * s, -16 + 9 * s], head: [-24 + 3 * c, 0, 14 - 5 * s] }
    : { handR: plus(R.handR, [1.6 * s, 0, 3.2 + 0.8 * c]), way: plus(R.way, [0, 2.5 * s, 0]), ...swing };
  if (kind === 'guard') return run
    // (his shield goes first)
    ? { handR: [-3 + 5 * s, -16, 31 + c], way: [-34, -34 + 3 * c, 0], handL: [12, 9, 35 + 1.5 * c], shield: [4, 6, 0], chest: [13 + 2.5 * c, 2 * s, -4 + 9 * s] }
    : { handR: plus(R.handR, [3.4 * s, 0, 0.6 * c]), handL: plus(R.handL, [-0.8 * s, 0, 3 + 0.8 * c]), shield: plus(R.shield, [1.5 * s, 0, 0]) };
  if (kind === 'giant') return run
    ? { handR: [2 + 2.6 * s, -17, 24 + c], way: [-26, -24 + 3 * c, 0], handL: [0 - 8 * s, 15.5, 24 + 1.5 * Math.abs(s)], hang: [-1, 0.4], curl: [-1, 1.0] }
    : { handR: plus(R.handR, [2.2 * s, 0, 1.4 + 0.5 * c]), way: plus(R.way, [-2 * s, 4 - 2 * c, 0]), handL: plus(R.handL, [-5 * s, 0, 0.8 * Math.abs(s)]) };
  if (run) return { handR: [5 + 4 * s, -14.5, 32 + 1.2 * c], way: [-26, -12 + 3 * c, 0], handL: [1 - 11 * s, 13, 33 + 3 * Math.abs(s)], elbowL: [-1, 0.5, -0.2], curl: [-1, 1.5], hang: [-1, 0.1] };
  return { handR: plus(R.handR, [3.4 * s, 0, 0.6 * c]), way: plus(R.way, [-2 * s, 4 - 2 * c, 0]), ...swing };
}
function walk(kind: Kind): Move {
  const [go, n] = GO[kind].walk, R = REST[kind];
  return posed(kind, n, { loop: 0, pack: 'go' }, (i) => {
    const p = i / n, a = p * TAU, L = foot(p, 0.32 * go, 0.6, go, 4.6, 40), Q = foot(p - 0.5, 0.32 * go, 0.6, go, 4.6, 40), s = Math.cos(a - 0.35), c = Math.cos(2 * a - 0.9), side = Math.sin(a + 0.5);
    // (his weight comes down on the foot that lands, and he is drawn up over it; the head nods a beat late)
    return { ...R, hip: [0.8, (kind === 'giant' ? 2.4 : 1.5) * side, R.hip[2] - 1.5 - 1.1 * c], hips: [4, -3.5 * side, -7 * s], chest: [-1, 4 * side, 15 * s], head: [-11 + 2.2 * Math.cos(2 * a - 2.0), -1.5 * side, AWRY(kind) - 7 * s], jaw: R.jaw + 5 * Math.max(0, Math.cos(2 * a - 1.6)), footL: [L.x, kind === 'giant' ? 7 : 5.4, 2.4 + L.z], footR: [Q.x, kind === 'giant' ? -7 : -5.4, 2.4 + Q.z], toeL: L.toe, toeR: Q.toe, outL: 9, outR: -9, wind: [-0.18, 0, 0.03 * c], ...carried(kind, R, s, c, false) };
  });
}
function run(kind: Kind): Move {
  // (the giant stamps: one foot is always on the ground, and he hardly lifts the other; else, seen from behind, his cloth hides the drawn-up legs and he seems to have none)
  const [go, n] = GO[kind].run, R = REST[kind], big = kind === 'giant', [ahead, bears, lift, kick] = big ? [0.25, 0.5, 6.5, 42] : [0.17, 0.36, 11, 74];
  return posed(kind, n, { loop: 0, pack: 'go' }, (i) => {
    const p = i / n, a = p * TAU, L = foot(p, ahead * go, bears, go, lift, kick), Q = foot(p - 0.5, ahead * go, bears, go, lift, kick), s = Math.cos(a - 0.25), c = Math.cos(2 * a - 2.6), side = Math.sin(a + 0.4);
    return { ...R, hip: [big ? 1.5 : 3.5, (big ? 1.8 : 1.0) * side, R.hip[2] + (big ? -2.6 + 1.2 * c : -3.4 + 1.9 * c)], hips: [15, -3 * side, -11 * s], chest: [15 + 2.5 * c, 3 * side, 22 * s], head: [-26 + 3 * Math.cos(2 * a - 3.4), -2 * side, -11 * s], jaw: 24 + 6 * c, footL: [L.x, kind === 'giant' ? 6.4 : 4.6, 2.4 + L.z], footR: [Q.x, kind === 'giant' ? -6.4 : -4.6, 2.4 + Q.z], toeL: L.toe, toeR: Q.toe, outL: 6, outR: -6, glow: 1.2, wind: [-0.75, 0.05 * side, 0.2 + 0.1 * c], ...carried(kind, R, s, c, true) };
  });
}

// --- HIS BLOWS, AND WHEN HE IS STRUCK ----------------------------------------------------------------------------------------------------------------------------
/** THE OLD KNIGHT'S TWO. The first: the sword far back over his right shoulder, then all of him after it, over his head and down through whoever stands there, till the point is by the floor on his other side. */
export const BLADE_CUT: readonly Key[] = [
  { f: 0, hip: [1, 0, -1.5], hips: [6, 0, -12], chest: [4, 2, -16], head: [-14, 0, 16], handR: [-3, -17.5, 37], way: [-30, 30, 0], handL: [9, 11, 38], elbowL: [-1, 0.6, -0.3], footL: [9, 6, 2.4], footR: [-7, -6, 2.4], outL: 6, outR: -24, curl: [-1, 1.6], hang: [-1, 0.1], glow: 1.2 },
  { f: 3, hip: [-3, -0.6, -1.2], hips: [-3, -3, -24], chest: [-12, -2, -30], head: [-4, 0, 42], handR: [-14, -16, 54], elbowR: [-0.2, -1, 0.3], way: [-14, 118, 0], handL: [13, 8, 47], footL: [13, 6, 9], toeL: -16, outR: -36 },
  { f: 6, hip: [-6.5, -1, -1.6], hips: [-11, -4, -34], chest: [-24, -5, -40], head: [4, 0, 62], jaw: 34, handR: [-22, -10, 57], elbowR: [0.1, -1, 0.5], way: [-6, 222, 0], handL: [15, 8, 53], footL: [17, 6, 15], toeL: -20, glow: 1.6, wind: [0.2, 0, 0] },
  { f: 7, hip: [2, 0, -4], hips: [10, 0, -8], chest: [2, 0, -8], head: [-12, 0, 14], handR: [-8, -13, 68], way: [-4, 152, 0], handL: [4, 14, 50], footL: [25, 6, 5], toeL: -8 },
  { f: 8, hip: [21, 1, -8], hips: [18, 2, 16], chest: [20, 4, 26], head: [-28, 0, -34], jaw: 8, handR: [50, -3, 26], elbowR: [-0.3, -1, -0.2], way: [4, -14, 0], handL: [-8, 17, 44], elbowL: [0, 0.5, 1], footL: [34, 6, 2.4], toeL: 0, footR: [-9, -6, 4], toeR: 46, wind: [-0.8, 0, 0.3] },
  { f: 9, hip: [22, 1, -9.2], hips: [21, 2, 20], chest: [27, 6, 34], head: [-32, 0, -43], handR: [39, 7, 15], way: [32, -20, 0], handL: [-11, 17, 44] },
  { f: 10.5, hip: [22.5, 1, -9.8], hips: [23, 2, 23], chest: [30, 8, 41], head: [-34, 0, -50], handR: [28, 14, 13], way: [66, -18, 0], glow: 1.2, wind: [-0.3, 0, 0.1] },
  { f: 13, hip: [20, 1, -9], hips: [21, 2, 21], chest: [28, 7, 39], handR: [22, 16, 14], way: [80, -18, 0] },
  { f: 17, hip: [8, 1, -5.5], hips: [15, -2, 12], chest: [14, 5, 10], head: [-24, 0, -12], handR: [13, -4, 25], elbowR: [-1, -0.5, 0], way: [14, -32, 0], handL: [2, 14, 32], elbowL: [-1, 0.5, 0], footL: [21, 6, 2.4], footR: [-2, -6, 6], toeR: 30, glow: 1, wind: [0, 0, 0] },
  { f: 21, hip: [-1, 1.2, 0.4], hips: [2, -8, 8], chest: [-4, 8, -7], head: [-12, 0, 0], jaw: 17, handR: [1.5, -14.2, 28.2], way: [-40, -52, 0], handL: [1.8, 13, 28], footL: [2, 6.2, 2.4], footR: [5, -5.6, 2.4], toeR: 0, curl: [-1, 1.35], hang: [-1, 0.7] },
];
/** The second: wound up to his left like a door, the sword behind his left shoulder; his right foot goes ahead and he swings round after it, flat and wide, right through and out on his other side. */
export const BLADE_ROUND: readonly Key[] = [
  { f: 0, hip: [1, 1, -2], hips: [6, 2, 12], chest: [6, 3, 18], head: [-14, 0, -16], handR: [13, 0, 33], way: [40, 4, 90], handL: [2, 14, 31], footR: [7, -6, 2.4], footL: [-7, 6, 2.4], outL: 26, outR: -4, curl: [-1, 1.6], hang: [-1, 0.1], glow: 1.2 },
  { f: 3, hip: [-3, 2, -2], hips: [0, 4, 30], chest: [0, 6, 42], head: [-10, 0, -54], handR: [5, 13, 39], elbowR: [0.6, -0.4, 0.4], way: [122, 6, 90], handL: [-8, 13, 35], footR: [8, -6, 7], toeR: -10, outL: 40 },
  { f: 6, hip: [-6.5, 3, -2.6], hips: [-4, 7, 46], chest: [-8, 9, 62], head: [-6, 0, -88], jaw: 32, handR: [-12, 16, 40], elbowR: [0.9, 0, 0.4], way: [206, -24, 90], handL: [-15, 6, 36], footR: [11, -6, 13], toeR: -20, glow: 1.6, wind: [0.1, -0.3, 0] },
  { f: 7, hip: [-4, 1.8, -3.5], hips: [6, 2, 38], chest: [0, 3, 54], head: [-14, 0, -56], handR: [-5, 17, 60], elbowR: [0.4, -0.4, 0.8], way: [162, 32, 74], handL: [-13, 14, 40], footR: [22, -7, 5], toeR: -6 },
  { f: 8, hip: [24, -2, -9], hips: [19, -4, -19], chest: [18, -6, -28], head: [-27, 0, 40], jaw: 8, handR: [51, -8, 27], elbowR: [-0.2, -0.8, 0.5], way: [-2, -23, 74], handL: [-13, 17, 43], elbowL: [0, 0.5, 1], footR: [37, -7, 2.4], toeR: 0, footL: [-9, 6, 4], toeL: 46, wind: [-0.7, 0.8, 0.3] },
  { f: 9, hip: [25, -3, -9.2], hips: [19, -6, -32], chest: [15, -9, -44], head: [-25, 0, 60], handR: [35, -25, 26], way: [-44, -12, 84] },
  { f: 10.5, hip: [25, -3, -9.2], hips: [18, -7, -42], chest: [13, -11, -56], head: [-22, 4, 74], handR: [22, -32, 28], way: [-86, -4, 90], wind: [-0.2, 0.7, 0.2], glow: 1.2 },
  { f: 13, hip: [22, -2.4, -8.2], hips: [16, -7, -42], chest: [11, -11, -52], handR: [16, -32, 30], way: [-102, 2, 90] },
  { f: 17, hip: [7, 0, -5], hips: [12, -4, -14], chest: [10, 0, -18], head: [-22, 0, 18], handR: [6, -19, 29], elbowR: [-1, -0.4, 0], way: [-64, -26, 40], handL: [4, 14, 31], elbowL: [-1, 0.5, 0], footR: [20, -6, 2.4], footL: [-2, 6, 6], toeL: 30, wind: [0, 0, 0], glow: 1 },
  { f: 21, hip: [-1, 1.2, 0.4], hips: [2, -8, 8], chest: [-4, 8, -7], head: [-12, 0, 0], jaw: 17, handR: [1.0, -14.2, 28.2], way: [-43, -52, 0], handL: [1.8, 13, 28], footR: [6, -5.6, 2.4], footL: [-2, 6.2, 2.4], toeL: 0, outL: 27, outR: -8, curl: [-1, 1.35], hang: [-1, 0.7] },
];
/** THE CLAWS. The first: his right hand far back behind him, then down across him with all of him after it, the long fingers open. */
export const CLAWS_RAKE: readonly Key[] = [
  { f: 0, hip: [1, 0, -3], hips: [10, 0, -10], chest: [8, 0, -14], head: [-20, 0, 14], handR: [-2, -21, 38], hang: [0.4, 0.4], curl: [0.5, 0.5], handL: [12, 13, 34], footL: [9, 6, 2.4], footR: [-8, -6.2, 2.4], outL: 6, outR: -24, glow: 1.2 },
  { f: 3, hip: [-3, -0.5, -2.5], hips: [-2, -3, -26], chest: [-12, -4, -34], head: [-4, 0, 46], handR: [-15, -21, 56], elbowR: [-0.2, -1, 0.5], hang: [0, 0.2], curl: [0.2, 0.5], spread: 1.3, handL: [15, 9, 44], footL: [13, 6, 9], toeL: -14, outR: -36 },
  { f: 6, hip: [-7, -1, -3.2], hips: [-10, -4, -40], chest: [-24, -6, -56], head: [4, 0, 84], jaw: 44, handR: [-34, -14, 36], elbowR: [0.1, -1, 0.5], curl: [0.05, 0.4], spread: 1.7, handL: [17, 6, 50], footL: [17, 6, 15], toeL: -20, glow: 1.6, wind: [0.2, 0, 0] },
  { f: 7, hip: [0, 0, -4.5], hips: [6, 0, -14], chest: [0, 0, -28], head: [-12, 0, 34], handR: [-26, -20, 64], handL: [6, 16, 48], footL: [27, 6, 5], toeL: -8 },
  { f: 8, hip: [26, 1, -8.5], hips: [19, 3, 22], chest: [21, 5, 36], head: [-30, 0, -48], jaw: 12, handR: [66, 0, 26], elbowR: [-0.3, -1, -0.2], curl: [0.35, 0.8], spread: 1.5, handL: [-10, 20, 44], elbowL: [0, 0.6, 1], footL: [39, 6, 2.4], toeL: 0, footR: [-5, -6, 4], toeR: 46, wind: [-0.8, 0, 0.3] },
  { f: 9, hip: [27, 1, -9.5], hips: [22, 3, 28], chest: [27, 7, 46], head: [-34, 0, -60], handR: [48, 16, 18] },
  { f: 10.5, hip: [27.5, 1, -10], hips: [23, 3, 31], chest: [29, 9, 54], head: [-34, 0, -68], handR: [34, 28, 18], glow: 1.2, curl: [0.7, 0.8] },
  { f: 13, hip: [22, 1, -9], hips: [21, 2, 28], chest: [27, 8, 50], handR: [28, 28, 20] },
  { f: 17, hip: [8, 0.4, -5], hips: [12, 4, 8], chest: [12, 0, 12], head: [-24, 0, -10], handR: [14, -8, 27], elbowR: [-1, -0.8, 0.1], hang: [0.5, 0.5], curl: [0.6, 0.6], handL: [4, 18, 32], elbowL: [-1, 0.8, 0.1], footL: [22, 6, 2.4], footR: [-2, -6.2, 6], toeR: 30, wind: [0, 0, 0], glow: 1 },
  { f: 21, hip: [-1, -1, 0.4], hips: [2, 8, -6], chest: [-1, -8, 6], head: [-16, 3, 15], jaw: 24, handR: [5.8, -19.2, 30.4], hang: [0.8, 0.8], curl: [0.5, 0.5], spread: 1.15, handL: [4.2, 19.2, 29.8], footL: [6, 5.8, 2.4], footR: [-3, -6.2, 2.4], toeR: 0, outR: -27, outL: 9 },
];
/** The second: both arms flung wide behind him, his breast bared; then both hands at once, together and across. */
export const CLAWS_BOTH: readonly Key[] = [
  { f: 0, hip: [1, 0, -4], hips: [14, 0, 0], chest: [14, 0, 0], head: [-26, 0, 0], handR: [12, -12, 32], handL: [12, 12, 32], hang: [0.4, 0.4], curl: [0.5, 0.5], footR: [8, -6, 2.4], footL: [-8, 6, 2.4], outL: 24, outR: -6, glow: 1.2 },
  { f: 3, hip: [-3, 0, -3], hips: [0, 0, 0], chest: [-12, 0, 0], head: [-4, 0, 0], handR: [-6, -31, 50], handL: [-6, 31, 50], elbowR: [-0.3, -1, 0.3], elbowL: [-0.3, 1, 0.3], hang: [0, 0], curl: [0.1, 0.1], spread: 1.4, footR: [12, -6, 8], toeR: -14 },
  { f: 6, hip: [-8, 0, -3], hips: [-12, 0, 0], chest: [-32, 0, 0], head: [12, 0, 0], jaw: 48, handR: [-34, -20, 44], handL: [-34, 20, 41], spread: 1.8, footR: [16, -6, 14], toeR: -20, glow: 1.7, wind: [0.2, 0, 0] },
  { f: 7, hip: [-1, 0, -4.5], hips: [6, 0, 0], chest: [-14, 0, 0], head: [-4, 0, 0], handR: [-25, -26, 64], handL: [-25, 26, 64], footR: [27, -6, 5], toeR: -8 },
  { f: 8, hip: [26.5, 0, -8.5], hips: [20, 0, 0], chest: [26, 0, 0], head: [-34, 0, 0], jaw: 10, handR: [65, 7, 22], handL: [68, -7, 24], elbowR: [-0.2, -1, 0.1], elbowL: [-0.2, 1, 0.1], curl: [0.35, 0.35], spread: 1.4, footR: [39, -6, 2.4], toeR: 0, footL: [-5, 6, 4], toeL: 46, wind: [-0.8, 0, 0.3] },
  { f: 9, hip: [27.5, 0, -9.5], hips: [22, 0, 0], chest: [32, 0, 0], head: [-38, 0, 0], handR: [44, 22, 20], handL: [44, -22, 25] },
  { f: 10.5, hip: [27.5, 0, -10], hips: [23, 0, 0], chest: [35, 0, 0], head: [-40, 0, 0], handR: [30, 27, 24], handL: [30, -27, 29], curl: [0.7, 0.7], glow: 1.2 },
  { f: 13, hip: [22, 0, -9], hips: [21, 0, 0], chest: [30, 0, 0], handR: [27, 24, 26], handL: [27, -24, 31] },
  { f: 17, hip: [8, 0, -5], hips: [12, 4, -3], chest: [12, -4, 3], head: [-26, 0, 0], handR: [14, -10, 30], handL: [14, 10, 32], elbowR: [-1, -0.8, 0.1], elbowL: [-1, 0.8, 0.1], hang: [0.5, 0.5], footR: [21, -6, 2.4], footL: [-1, 6, 6], toeL: 30, wind: [0, 0, 0], glow: 1 },
  { f: 21, hip: [-1, -1, 0.4], hips: [2, 8, -6], chest: [-1, -8, 6], head: [-16, 3, 15], jaw: 24, handR: [5.8, -19.2, 30.4], hang: [0.8, 0.8], curl: [0.5, 0.5], spread: 1.15, handL: [4.2, 19.2, 29.8], footR: [0, -6.2, 2.4], footL: [4, 5.8, 2.4], toeL: 0, outR: -27, outL: 9 },
];
/** THE SPEAR. The first, a thrust: drawn back past his hip in both hands, then all his length behind it, and pulled out again. */
export const SPEAR_THRUST: readonly Key[] = [
  { f: 0, hip: [0, 0, -3.5], hips: [6, 0, -22], chest: [6, 0, -22], head: [-14, 0, 38], handR: [5, -15, 34], way: [3, 0, 0], grip: 34, both: -14, elbowR: [-0.8, -0.7, 0.3], elbowL: [-0.2, 0.9, -0.5], footL: [10, 6, 2.4], footR: [-9, -6, 2.4], outL: 4, outR: -40, glow: 1.2 },
  { f: 3, hip: [-4, -0.6, -4], hips: [0, -2, -34], chest: [-3, -2, -36], head: [-4, 0, 62], handR: [-14, -14, 37], way: [2, 4, 0], footL: [13, 6, 8], toeL: -14 },
  { f: 6, hip: [-8.5, -1, -5], hips: [-6, -3, -42], chest: [-12, -4, -46], head: [2, 0, 82], jaw: 30, handR: [-24, -11, 40], way: [1, 4, 0], footL: [16, 6, 13], toeL: -20, glow: 1.6, wind: [0.2, 0, 0] },
  { f: 7, hip: [3, 0, -6], hips: [5, 0, -20], chest: [2, 0, -20], head: [-10, 0, 40], handR: [-6, -12, 40], way: [1, 2, 0], both: -12, footL: [27, 6, 5], toeL: -8 },
  { f: 8, hip: [25, 1, -9], hips: [16, 2, 14], chest: [18, 4, 26], head: [-26, 0, -34], jaw: 10, handR: [54, -5, 35], elbowR: [-0.3, -1, 0], way: [1, -5, 0], both: 0, handL: [-9, 17, 44], elbowL: [0, 0.5, 1], curl: [-1, 0.6], hang: [-1, 0.1], footL: [38, 6, 2.4], toeL: 0, footR: [-6, -6, 4], toeR: 46, wind: [-0.8, 0, 0.3] },
  { f: 9, hip: [26.5, 1, -9.6], hips: [17, 2, 18], chest: [20, 4, 32], handR: [58, -4, 34], way: [1, -6, 0] },
  { f: 11, hip: [26.5, 1, -9.8], chest: [20, 4, 32], handR: [57, -4, 34], glow: 1.2 },
  { f: 14, hip: [19, 1, -8], hips: [12, 1, 6], chest: [12, 2, 8], head: [-22, 0, -10], handR: [30, -11, 36], way: [2, 2, 0], handL: [6, 15, 36], footL: [30, 6, 2.4], footR: [-3, -6, 5], toeR: 36, wind: [0, 0, 0] },
  { f: 18, hip: [6, 0.8, -2.5], hips: [5, -3, -2], chest: [2, 4, 0], head: [-14, 0, 2], handR: [9, -17, 40], elbowR: [-0.8, -0.5, -0.8], way: [2, 40, 0], grip: 38, handL: [2, 13.5, 30], elbowL: [-1, 0.45, 0], footL: [12, 5.8, 2.4], footR: [2, -5.4, 4], toeR: 12, glow: 1 },
  { f: 22, hip: [-0.9, 0.8, 1], hips: [0, -5, -4], chest: [-4, 5, 2], head: [-10, 0, 4], jaw: 12, handR: [3.6, -19, 41.5], way: [-60, 86, 0], grip: 40, handL: [0.6, 13, 29], footL: [0, 5.8, 2.4], footR: [2.2, -5.4, 2.4], toeR: 0, outR: -14, outL: 26, curl: [-1, 1.35], hang: [-1, 0.7] },
];
/** The second, a sweep: the long leaf behind him on his right, low; round it comes, flat, through everybody before him, and drags him after it to his left. */
export const SPEAR_ROUND: readonly Key[] = [
  { f: 0, hip: [0, 0, -3], hips: [6, 0, -16], chest: [6, 0, -20], head: [-14, 0, 30], handR: [6, -16, 34], way: [-62, 0, 90], grip: 30, both: 12, elbowL: [0.2, 0.9, -0.4], footL: [9, 6, 2.4], footR: [-8, -6, 2.4], outL: 6, outR: -30, glow: 1.2 },
  { f: 3, hip: [-4, -1, -3], hips: [0, -3, -34], chest: [-4, -4, -44], head: [-6, 0, 66], handR: [-8, -17, 38], way: [-116, 8, 90], both: 10, footL: [12, 6, 8], toeL: -14 },
  { f: 6, hip: [-7, -1.6, -3.4], hips: [-4, -5, -46], chest: [-10, -6, -62], head: [0, 0, 92], jaw: 32, handR: [-17, -12, 41], way: [-170, 14, 90], both: 0, handL: [4, 6, 44], footL: [15, 6, 13], toeL: -20, glow: 1.6, wind: [0.1, 0.3, 0] },
  { f: 7, hip: [3, 0, -5], hips: [6, 0, -18], chest: [4, 0, -24], head: [-12, 0, 40], handR: [2, -22, 40], way: [-112, 6, 90], handL: [2, 16, 46], footL: [24, 6, 5], toeL: -6 },
  { f: 8, hip: [21, 1.6, -8.5], hips: [15, 4, 20], chest: [15, 6, 28], head: [-26, 0, -40], jaw: 10, handR: [48, -3, 31], elbowR: [-0.3, -1, 0], way: [-6, -5, 90], handL: [-10, 17, 42], elbowL: [0, 0.5, 1], curl: [-1, 0.6], hang: [-1, 0.1], footL: [34, 6, 2.4], toeL: 0, footR: [-8, -6, 4], toeR: 46, wind: [-0.7, -0.8, 0.3] },
  { f: 9, hip: [22, 2.4, -9], hips: [16, 6, 34], chest: [16, 8, 46], head: [-26, 0, -62], handR: [40, 15, 31], way: [32, -4, 90] },
  { f: 10.5, hip: [22, 2.8, -9], hips: [16, 7, 42], chest: [15, 10, 56], head: [-24, 0, -78], handR: [26, 26, 33], way: [66, 0, 90], glow: 1.2, wind: [-0.2, -0.6, 0.2] },
  { f: 13, hip: [19, 2.4, -8], hips: [14, 6, 40], chest: [12, 9, 52], handR: [21, 27, 35], way: [80, 6, 90] },
  { f: 18, hip: [6, 0.8, -3], hips: [6, -2, 8], chest: [4, 4, 8], head: [-14, 0, -6], handR: [12, -10, 40], elbowR: [-0.8, -0.5, -0.8], way: [20, 46, 40], grip: 38, handL: [2, 13.5, 31], elbowL: [-1, 0.45, 0], footL: [16, 6, 2.4], footR: [0, -5.6, 5], toeR: 24, wind: [0, 0, 0], glow: 1 },
  { f: 22, hip: [-0.9, 0.8, 1], hips: [0, -5, -4], chest: [-4, 5, 2], head: [-10, 0, 4], jaw: 12, handR: [3.6, -19, 41.5], way: [-60, 86, 0], grip: 40, handL: [0.6, 13, 29], footL: [0, 5.8, 2.4], footR: [2.2, -5.4, 2.4], toeR: 0, outR: -14, outL: 26, curl: [-1, 1.35], hang: [-1, 0.7] },
];
/** THE GUARD. The first: the shield before him, the axe far back over his shoulder; the shield is flung aside and the axe comes down through whoever stood before it. */
export const GUARD_CHOP: readonly Key[] = [
  { f: 0, hip: [1, 0, -2.5], hips: [8, 0, -10], chest: [6, 0, -14], head: [-16, 0, 16], handR: [-3, -18, 38], way: [-28, 34, 0], grip: 0, handL: [12, 9, 34], shield: [2, 6, 0], elbowL: [-0.6, 0.9, 0], footL: [9, 6.4, 2.4], footR: [-8, -6.4, 2.4], outL: 6, outR: -26, glow: 1.2 },
  { f: 3, hip: [-3, -0.6, -2.4], hips: [-2, -3, -24], chest: [-10, -2, -30], head: [-4, 0, 42], handR: [-14, -17, 54], elbowR: [-0.2, -1, 0.3], way: [-12, 120, 0], grip: 2, handL: [15, 6, 38], shield: [6, 0, 0], footL: [13, 6.4, 8], toeL: -14, outR: -36 },
  { f: 6, hip: [-7, -1, -2.8], hips: [-10, -4, -34], chest: [-22, -5, -42], head: [4, 0, 64], jaw: 30, handR: [-23, -11, 53], elbowR: [0.1, -1, 0.5], way: [-4, 232, 0], grip: 6, handL: [16, 6, 42], shield: [8, -4, 0], footL: [17, 6.4, 14], toeL: -20, glow: 1.6, wind: [0.2, 0, 0] },
  { f: 7, hip: [1, 0, -5], hips: [8, 0, -10], chest: [0, 0, -10], head: [-12, 0, 16], handR: [-12, -14, 67], way: [-9, 149, 0], handL: [10, 17, 38], shield: [44, 0, 6], footL: [27, 6.4, 5], toeL: -8 },
  { f: 8, hip: [24, 1, -8.6], hips: [19, 2, 18], chest: [21, 4, 28], head: [-30, 0, -36], jaw: 8, handR: [59, -3, 25], elbowR: [-0.3, -1, -0.2], way: [2, -16, 0], handL: [-3, 24, 38], shield: [80, 0, 12], elbowL: [-0.4, 1, 0.4], footL: [37, 6.4, 2.4], toeL: 0, footR: [-7, -6.4, 4], toeR: 46, wind: [-0.8, 0, 0.3] },
  { f: 9, hip: [25, 1, -9.6], hips: [22, 2, 22], chest: [27, 6, 36], head: [-33, 0, -44], handR: [42, 6, 17], way: [26, -26, 0], handL: [-5, 24, 36] },
  { f: 10.5, hip: [25.5, 1, -10], hips: [23, 2, 24], chest: [30, 8, 42], head: [-34, 0, -50], handR: [31, 13, 16], way: [58, -26, 0], glow: 1.2 },
  { f: 13, hip: [22, 1, -9], hips: [21, 2, 21], chest: [27, 7, 38], handR: [26, 14, 18], way: [70, -28, 0] },
  { f: 17, hip: [8, 0, -5], hips: [12, 4, 6], chest: [10, 0, 8], head: [-22, 0, -8], handR: [12, -8, 26], elbowR: [-1, -0.35, 0], way: [10, -46, 0], grip: 1, handL: [8, 15, 34], shield: [20, 4, 0], elbowL: [-0.8, 0.9, 0], footL: [22, 6.4, 2.4], footR: [-2, -6.6, 6], toeR: 30, wind: [0, 0, 0], glow: 1 },
  { f: 21, hip: [-0.8, -0.6, 0.5], hips: [2, 5, -4], chest: [-3, -5, 0], head: [-10, 0, 6], jaw: 10, handR: [0.8, -15.2, 27.4], way: [-40, -60, 0], grip: 0, handL: [6.8, 13.6, 30.4], shield: [12, 7, 0], footL: [6, 6.4, 2.4], footR: [-2.4, -6.6, 2.4], toeR: 0, outR: -26, outL: 12 },
];
/** The second: he sinks down behind the shield, then drives it, himself behind it, through whoever is there. */
export const GUARD_RAM: readonly Key[] = [
  { f: 0, hip: [0, 0, -5], hips: [16, 0, 8], chest: [14, 0, 14], head: [-26, 0, -18], handL: [18, 8, 34], shield: [2, 4, 0], elbowL: [-0.5, 0.9, 0], handR: [-4, -16, 30], way: [-40, -40, 0], footL: [-7, 6.4, 2.4], footR: [8, -6.4, 2.4], glow: 1.2 },
  { f: 3, hip: [-5, 1, -8], hips: [16, 0, 24], chest: [16, 4, 30], head: [-28, 0, -46], handL: [2, 13, 32], shield: [8, 0, 0], handR: [6, -14, 32], footR: [10, -6.4, 6], toeR: -12 },
  { f: 6, hip: [-11, 2, -10], hips: [16, 2, 34], chest: [18, 6, 42], head: [-30, 0, -66], jaw: 30, handL: [-10, 16, 32], elbowL: [-1, 0.6, 0.2], shield: [14, -4, 0], handR: [12, -10, 34], way: [-30, -20, 0], footR: [13, -6.4, 11], toeR: -20, glow: 1.6 },
  { f: 7, hip: [4, 1, -8], hips: [15, 0, 10], chest: [14, 2, 14], head: [-26, 0, -20], handL: [14, 12, 35], shield: [6, 4, 0], footR: [26, -6.4, 5], toeR: -8 },
  { f: 8, hip: [29, 0, -7], hips: [22, -2, -18], chest: [16, -4, -24], head: [-28, 0, 34], jaw: 8, handL: [58, 3, 38], elbowL: [-0.2, 1, 0], shield: [0, 12, 0], handR: [-6, -18, 38], elbowR: [-0.6, -0.6, 0.8], way: [-100, -30, 0], footR: [42, -6.4, 2.4], toeR: 0, footL: [-2, 6.4, 4], toeL: 46, wind: [-0.9, 0, 0.3] },
  { f: 9, hip: [31, 0, -7.4], hips: [23, -2, -21], chest: [17, -4, -27], handL: [60, 3, 38] }, { f: 12, hip: [30, 0, -7.6], handL: [59, 3, 37], glow: 1.2 },
  { f: 17, hip: [12, 0, -5], hips: [12, 3, -6], chest: [8, -2, -6], head: [-20, 0, 8], handL: [17, 12, 32], elbowL: [-0.8, 0.9, 0], shield: [8, 6, 0], handR: [1, -16, 30], elbowR: [-1, -0.35, 0], way: [-46, -50, 0], footR: [24, -6.6, 2.4], footL: [3, 6.4, 6], toeL: 30, wind: [0, 0, 0], glow: 1 },
  { f: 21, hip: [-0.8, -0.6, 0.5], hips: [2, 5, -4], chest: [-3, -5, 0], head: [-10, 0, 6], jaw: 10, handR: [0.8, -15.2, 27.4], way: [-40, -60, 0], handL: [6.8, 13.6, 30.4], shield: [12, 7, 0], footR: [0, -6.6, 2.4], footL: [4, 6.4, 2.4], toeL: 0, outR: -26, outL: 12 },
];
/** THE GIANT. The first: the great blade back over his shoulder till he is bent like a bow; it comes down with all of him and stays in the floor while he sinks on to it; then he heaves it out. */
export const GIANT_SMASH: readonly Key[] = [
  { f: 0, hip: [0, 0, -0.5], hips: [4, 0, -10], chest: [2, 0, -12], head: [-10, 0, 14], handR: [-3, -19, 32], way: [-30, 34, 0], handL: [8, 14, 32], hang: [-1, 0.2], curl: [-1, 1], footL: [7, 7.6, 2.4], footR: [-6, -7.4, 2.4], glow: 1.2 },
  { f: 3, hip: [-3, -0.6, -0.5], hips: [-4, -3, -22], chest: [-12, -2, -28], head: [-2, 0, 40], handR: [-13, -18, 48], elbowR: [-0.2, -1, 0.3], way: [-14, 118, 0], handL: [13, 11, 42], footL: [11, 7.6, 7], toeL: -14, outR: -34 },
  { f: 6, hip: [-6.5, -1, -0.8], hips: [-12, -4, -32], chest: [-28, -5, -38], head: [8, 0, 60], jaw: 36, handR: [-22, -11, 50], elbowR: [0.1, -1, 0.5], way: [-6, 224, 0], handL: [15, 9, 48], footL: [14, 7.6, 12], toeL: -20, glow: 1.7, wind: [0.2, 0, 0] },
  { f: 7, hip: [2, 0, -2], hips: [6, 0, -8], chest: [-6, 0, -8], head: [-8, 0, 12], handR: [-6, -14, 59], way: [-4, 150, 0], handL: [4, 18, 44], footL: [22, 7.6, 4], toeL: -8 },
  { f: 8, hip: [16, 1, -6.5], hips: [22, 2, 12], chest: [28, 4, 20], head: [-36, 0, -26], jaw: 8, handR: [44, -4, 15], elbowR: [-0.3, -1, -0.2], way: [2, -18, 0], handL: [-10, 19, 36], elbowL: [0, 0.6, 1], footL: [27, 7.6, 2.4], toeL: 0, footR: [-9, -7.4, 3.4], toeR: 40, wind: [-0.8, 0, 0.3] },
  { f: 9.5, hip: [17, 1, -8.4], hips: [25, 2, 13], chest: [35, 4, 22], head: [-42, 0, -28], handR: [45, -4, 14.2], way: [2, -17, 0] },
  { f: 14, hip: [16.5, 1, -8.6], hips: [25, 2, 12], chest: [34, 4, 21], handR: [44.4, -4, 14.4], glow: 1.2 },
  { f: 18, hip: [11, 1, -5], hips: [12, 1, 0], chest: [10, 3, 0], head: [-22, 0, 0], handR: [28, -11, 24], elbowR: [-1, -0.6, 0], way: [-4, -30, 0], handL: [2, 16, 28], elbowL: [-1, 0.6, 0], footR: [-6, -7.4, 2.4], toeR: 10, wind: [0, 0, 0] },
  { f: 23, hip: [3, 1, -1], hips: [4, -4, 5], chest: [0, 5, -3], head: [-10, 0, 1], handR: [6, -16, 24], way: [-26, -40, 0], footL: [10, 7.8, 5], footR: [0, -7.4, 2.4], toeR: 0 },
  { f: 28, hip: [-1.2, 1, 0.4], hips: [1, -6, 7], chest: [-3, 6, -5], head: [-7, 0, 2], jaw: 12, handR: [1.8, -16.4, 22.6], way: [-39, -45, 0], handL: [1.6, 15.4, 21.4], footL: [0, 7.8, 2.4], footR: [4, -7.4, 2.4], outR: -14, outL: 30, glow: 1, curl: [-1, 0.7], hang: [-1, 0.7] },
];
/** The second: from his right, low, he mows round before him from wall to wall, and the blade drags him half about. */
export const GIANT_MOW: readonly Key[] = [
  { f: 0, hip: [0, 0, -1], hips: [4, 0, -14], chest: [4, 0, -18], head: [-12, 0, 26], handR: [0, -19, 27], way: [-70, -4, 90], handL: [6, 14, 30], hang: [-1, 0.2], curl: [-1, 1], footL: [7, 7.6, 2.4], footR: [-6, -7.4, 2.4], glow: 1.2 },
  { f: 3, hip: [-3, -1, -1.4], hips: [0, -3, -32], chest: [-2, -4, -40], head: [-6, 0, 60], handR: [-10, -18, 31], way: [-130, 2, 90], handL: [12, 9, 36], footL: [10, 7.6, 7], toeL: -14 },
  { f: 6, hip: [-6, -1.6, -2], hips: [-4, -5, -44], chest: [-8, -6, -56], head: [0, 0, 86], jaw: 34, handR: [-17, -12, 34], elbowR: [0, -1, 0.3], way: [-186, 8, 90], handL: [12, 4, 40], footL: [13, 7.6, 11], toeL: -20, glow: 1.7, wind: [0.1, 0.3, 0] },
  { f: 7, hip: [1.5, 0, -3], hips: [6, 0, -18], chest: [2, 0, -22], head: [-10, 0, 38], handR: [-16, -22, 33.4], way: [-158, 3, 90], handL: [2, 18, 38], footL: [21, 7.6, 4], toeL: -6 },
  { f: 8, hip: [17, 1.6, -5.5], hips: [14, 4, 18], chest: [15, 6, 26], head: [-24, 0, -36], jaw: 8, handR: [48, -4, 24.4], elbowR: [-0.3, -1, 0], way: [-3, -4.5, 90], handL: [-10, 18, 36], elbowL: [0, 0.6, 1], footL: [27, 7.6, 2.4], toeL: 0, footR: [-8, -7.4, 3.6], toeR: 42, wind: [-0.7, -0.8, 0.3] },
  { f: 9, hip: [17, 2.4, -6], hips: [15, 6, 32], chest: [16, 8, 44], head: [-24, 0, -60], handR: [36, 12, 23], way: [44, -4, 90] },
  { f: 10.5, hip: [17, 2.8, -6], hips: [15, 7, 40], chest: [15, 10, 54], head: [-22, 0, -74], handR: [24, 22, 25], way: [84, -2, 90], glow: 1.2, wind: [-0.2, -0.6, 0.2] },
  { f: 14, hip: [15, 2.4, -5.4], hips: [13, 6, 38], chest: [12, 9, 50], handR: [19, 23, 26], way: [100, 2, 90] },
  { f: 20, hip: [6, 1, -2], hips: [6, -2, 10], chest: [4, 5, 6], head: [-12, 0, -6], handR: [9, -13, 25], elbowR: [-1, -0.6, 0], way: [10, -34, 30], handL: [2, 16, 25], elbowL: [-1, 0.6, 0], footL: [15, 7.8, 2.4], footR: [-1, -7.4, 5], toeR: 24, wind: [0, 0, 0] },
  { f: 28, hip: [-1.2, 1, 0.4], hips: [1, -6, 7], chest: [-3, 6, -5], head: [-7, 0, 2], jaw: 12, handR: [1.8, -16.4, 22.6], way: [-39, -45, 0], handL: [1.6, 15.4, 21.4], footL: [0, 7.8, 2.4], footR: [4, -7.4, 2.4], toeR: 0, outR: -14, outL: 30, glow: 1, curl: [-1, 0.7], hang: [-1, 0.7] },
];
/** WHAT ALL FIVE DO THE SAME WAY, each with his own arms. Struck from before: his breast thrown back, his head after it, his arms flung; he catches himself on his hind foot and straightens. */
function struckOf(kind: Kind): Key[] {
  const R = REST[kind], g = kind === 'giant' ? 0.7 : 1, r = (d: number[]): number[] => plus(R.handR, d), l = (d: number[]): number[] => plus(R.handL, d), w = (d: number[]): number[] => plus(R.way, kind === 'spear' ? [0, d[1] * 0.35, 0] : d), sh = (d: number[]): number[] => plus(R.shield, d);
  return [
    { f: 0, hip: plus(R.hip, [-2.7 * g, -0.2, -3.4 * g]), hips: [-10, 4, 12], chest: [-20, 8, 20], head: [10, 12, 34], jaw: 42, handR: r([4, -5, 9]), way: w([18, 45, 0]), handL: l([6, 3, 11]), shield: sh([16, 22, 10]), hang: [0.1, 0.1], curl: [0.6, 0.6], footR: plus(R.footR, [2, 0, 3]), toeR: -16, footL: plus(R.footL, [-3.5, 0, 0]), glow: 1.8, wind: [0.8, 0, 0.3] },
    { f: 1, hip: plus(R.hip, [-5.2 * g, -0.2, -4 * g]), hips: [-13, 4, 15], chest: [-27, 10, 26], head: [18, 16, 46], handR: r([6, -7, 14]), way: w([22, 62, 0]), handL: l([8, 4, 16]), shield: sh([22, 30, 14]), footR: plus(R.footR, [2, 0, 5]) },
    { f: 3, hip: plus(R.hip, [-7.2 * g, -0.2, -6 * g]), hips: [-4, 0, 6], chest: [-10, 0, 8], head: [-4, -8, 12], jaw: 20, handR: r([-2, -5, 4]), way: w([8, 34, 0]), handL: l([0, 3, 5]), shield: sh([8, 8, 4]), footL: plus(R.footL, [-9 * g, 0.4, 0]), footR: plus(R.footR, [-3, 0, 0]), toeR: 0, wind: [-0.2, 0, 0] },
    { f: 5, hip: plus(R.hip, [-5.7 * g, -0.2, -7.4 * g]), hips: [10, -4, -2], chest: [16, -4, -6], head: [-24, -10, -4], jaw: 32, handR: r([-3, -1, -3]), way: w([0, 18, 0]), handL: l([0, 0.6, -3]), shield: sh([0, 0, 0]), glow: 1, wind: [0, 0, 0] },
    { f: 11, hip: plus(R.hip, [-0.3, 0, -0.4]), hips: R.hips, chest: plus(R.chest, [1, 0, 0]), head: R.head, jaw: R.jaw, handR: r([0, 0, -0.2]), way: w([0, 1, 0]), handL: R.handL, shield: R.shield, footL: plus(R.footL, [-0.8, 0, 0]), footR: plus(R.footR, [-0.6, 0, 0]), hang: [0.75, 0.75], curl: kind === 'claws' ? [0.5, 0.5] : [1.3, 1.3] },
  ];
}
/** She lifts her hand: he drops on his haunches like a dog before a throw, what he holds drawn back, his head up. */
function stoopOf(kind: Kind): Key[] {
  const low = kind === 'giant' ? 6.5 : 10, own: Partial<N> = {
    blade: { handR: [-8, -17, 23], way: [-26, -6, 0], handL: [12, 9, 17], elbowL: [-0.8, 0.7, 0.4], curl: [-1, 0.8], hang: [-1, 0.5] },
    // (on all fours, his claws on the floor before him)
    claws: { handR: [13, -14, 17], handL: [15, 13, 17], hang: [0.75, 0.75], curl: [0.25, 0.25], spread: 1.6, hips: [28, 4, -6], chest: [26, -4, 4], head: [-52, 0, 4] },
    spear: { handR: [-9, -15, 27], way: [3, 8, 0], both: -17, grip: 34, elbowL: [-0.3, 0.9, -0.5] },
    guard: { handL: [12, 9, 29], shield: [3, 10, 0], elbowL: [-0.5, 0.9, 0], handR: [-9, -17, 26], way: [-34, -30, 0] },
    giant: { handR: [-6, -18, 21], way: [-30, -12, 0], handL: [10, 13, 15], elbowL: [-0.8, 0.7, 0.4], curl: [-1, 0.8], hang: [-1, 0.5] },
  }[kind] as Partial<N>, wide = kind === 'giant' ? 8 : 6.4;
  return [{ f: 0 }, { f: 5, hip: [-3, 0.4, -low], hips: [22, 0, -10], chest: [16, 0, -16], head: [-36, 0, 14], jaw: 28, footL: [9, wide, 2.4], footR: [-10, -wide, 2.4], toeR: 38, outR: -14, outL: 10, glow: 1.6, e: 'out', ...own }, { f: 7, hip: [-3.6, 0.4, -low - 1] }];
}
/** Sent, he leaps into the thick of them, his weapon over his head, and what burns in him gets out between his ribs. */
function leapOf(kind: Kind): Key[] {
  const arms: Partial<N>[] = {
    blade: [{ handR: [-6, -16, 36], way: [-20, 30, 0], handL: [13, 10, 30], curl: [-1, 1], hang: [-1, 0.1] }, { handR: [-13, -15, 60], elbowR: [-0.1, -1, 0.4], way: [-10, 110, 0], handL: [15, 10, 54] }, { handR: [-16, -11, 63], way: [-6, 150, 0], handL: [14, 10, 62] }, { handR: [6, -14, 64], way: [-4, 96, 0], handL: [8, 15, 52] }],
    claws: [{ handR: [-10, -20, 34], handL: [-10, 20, 34], hang: [0.2, 0.2], curl: [0.3, 0.3], spread: 1.5 }, { handR: [-8, -28, 58], handL: [-8, 28, 58], elbowR: [-0.2, -1, 0.4], elbowL: [-0.2, 1, 0.4], hang: [0, 0], curl: [0.1, 0.1] }, { handR: [-10, -22, 68], handL: [-10, 22, 68], spread: 1.9 }, { handR: [14, -16, 66], handL: [14, 16, 66] }],
    spear: [{ handR: [-6, -15, 36], way: [3, 10, 0], both: -16, grip: 36 }, { handR: [-8, -15, 60], elbowR: [-0.2, -1, 0.3], way: [2, 16, 0], both: 0, handL: [16, 9, 50], curl: [-1, 0.8], hang: [-1, 0.1] }, { handR: [-14, -12, 66], way: [2, -4, 0], handL: [15, 10, 60] }, { handR: [8, -13, 64], way: [2, -34, 0], handL: [6, 16, 50] }],
    guard: [{ handL: [12, 9, 31], shield: [2, 6, 0], handR: [-8, -17, 32], way: [-26, 10, 0] }, { handL: [15, 7, 42], shield: [2, -6, 0], elbowL: [-0.4, 1, 0], handR: [-13, -16, 58], elbowR: [-0.1, -1, 0.4], way: [-10, 112, 0] }, { handL: [15, 7, 46], shield: [2, -16, 0], handR: [-16, -12, 63], way: [-6, 150, 0] }, { handL: [14, 9, 40], shield: [6, -4, 0], handR: [6, -14, 64], way: [-4, 92, 0] }],
    giant: [{}, {}, {}, {}],
  }[kind];
  return [
    { f: 0, hip: [2, 0, -7], hips: [24, 0, -8], chest: [16, 0, -10], head: [-34, 0, 10], footL: [14, 5.6, 2.4], footR: [-12, -5.6, 2.4], toeR: 50, glow: 1.6, fire: 0.8, ...arms[0] },
    { f: 3, hip: [3, 0, 2], hips: [6, 0, -16], chest: [0, 0, -24], head: [-16, 0, 26], footL: [16, 6, 13], toeL: 10, footR: [-14, -6, 6], glow: 1.8, fire: 1.2, wind: [-0.5, 0, -0.2], ...arms[1] },
    { f: 7, hip: [4, 0, 2], hips: [-6, 0, -20], chest: [-14, 0, -30], head: [-6, 0, 36], footL: [13, 6, 15], footR: [-9, -6, 13], toeR: 40, fire: 1.7, ...arms[2] },
    { f: 11, hip: [6, 0, -4], hips: [18, 0, -4], chest: [14, 0, -4], head: [-30, 0, 6], footL: [14, 6, 4], footR: [-1, -6, 5], toeR: 20, fire: 2.2, glow: 2, ...arms[3] },
  ];
}
/** How high he is at picture `f` of his leap. */
const high = (f: number): number => { const k = clamp((f - 1.5) / 9.5); return 4 * 20 * k * (1 - k); };
const lifted = (n: N, h: number): N => ({ ...n, hip: plus(n.hip, [0, 0, h]), footL: plus(n.footL, [0, 0, h]), footR: plus(n.footR, [0, 0, h]), handL: plus(n.handL, [0, 0, h]), handR: plus(n.handR, [0, 0, h]) });

// --- THE FLOOR THEY COME OUT OF ----------------------------------------------------------------------------------------------------------------------------------
/** The floor broken under him: a dark mouth with a cold glimmer in it, `open` 0 to 1; seven paving stones heaved up round it, `up` 0 to 1; crumbs of it thrown when it bursts, `since` pictures ago. None of it is of his body. */
function brokenFloor(o: Court, R: number, open: number, up: number, since: number): void {
  if (open < 0.03 && up < 0.03) return;
  o.part = 'earth';
  const N = 26, mouth = o.piece(C.Void, 'mouth0', { air: true, noShade: true, paint: (_, k) => (k < 0.34 ? { m: C.Lit, tone: k < 0.17 ? 1 : 0 } : null) });
  o.net(mouth, [0.02, 0.17, 0.34, 0.7, 1].map((k) => Array.from({ length: N + 1 }, (_, j) => { const a = (j / N) * TAU, r = R * open * k * (1 + (k > 0.5 ? 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5) : 0)); return [Math.cos(a) * r, Math.sin(a) * r, 0.12] as V3; })), (i, j) => [j / N, [0.02, 0.17, 0.34, 0.7, 1][i]], { closed: true });
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.35 * hash(i, 1, 9)) / 7) * TAU + 0.3, big = 0.8 + 0.5 * hash(i, 2, 9), tilt = (26 + 26 * hash(i, 3, 9)) * up * D, r = R * (0.72 + 0.3 * open) + 1.4 * big, f: V3 = [Math.cos(a), Math.sin(a), 0], l: V3 = [-f[1], f[0], 0], out = add(mul(f, Math.cos(tilt)), mul([0, 0, 1], -Math.sin(tilt))), n = add(mul(f, Math.sin(tilt)), mul([0, 0, 1], Math.cos(tilt))), c: V3 = [f[0] * r, f[1] * r, -0.9 + 2.4 * up * big];
    const s = o.piece(C.Stone, `slab${i}`, { air: true, dk: -0.04 + 0.1 * hash(i, 5, 9) }), W = 2.6 * big, L = 2.1 * big;
    o.bar(s, add(c, mul(out, -L)), out, l, n, [[0, 0.82, 1], [L * 1.1, 1, 1], [L * 2, 0.74, 1]], [[-W, 0.7], [W * 0.92, 0.7], [W, -0.7], [-W, -0.7]]);
  }
  if (since >= 0 && since < 9) for (let i = 0; i < 9; i++) {
    const a = hash(i, 6, 9) * TAU, v = 1.0 + 1.0 * hash(i, 7, 9), z = 1 + (3.0 + 1.6 * hash(i, 8, 9)) * since - 0.44 * since * since, q = R * 0.6 + v * since, w = 0.55 + 0.6 * hash(i, 9, 9);
    if (z > 0) { const s = o.piece(C.Stone, `crumb${i}`, { air: true, bold: 1.3 }); o.lump(s, [Math.cos(a) * q, Math.sin(a) * q, z], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [w, w * 0.8, w * 0.7], { nu: 6, nv: 4 }); }
  }
}
/** OUT OF THE FLOOR: the paving bursts, his bones come up out of the hole one after another, turning, and find their places from the feet upward while he straightens; the breastplate closes round him, the sword flies into his hand; the helmet
 * last, up in a bow and down on his neck: his knees give a little under it, and the light is lit in it. When each sets out and when it is home (pictures), and from where in the hole. */
const FIND: Partial<Record<Bit, readonly [from: number, home: number, x: number, y: number, az: number, hop: number, turns: number]>> = {
  footL: [2, 9, 3, 5, 60, 5, 0], footR: [3, 10, 2, -5, -80, 6, 0], shinL: [4, 12, -3, 5, 150, 9, 0.5], shinR: [5, 13, 4, -4, 20, 9, -0.5], thighL: [6, 15, 5, 3, -60, 10, 0.5], thighR: [7, 16, -4, -3, 100, 10, -0.5], pelvis: [8, 17, 0, 1, 30, 9, 0], cage: [10, 20, -1, -1, 0, 8, 0],
  padL: [15, 23, 4, 6, 60, 14, 0.5], padR: [16, 24, 3, -6, -60, 14, -0.5], collar: [15, 24, 2, 2, 0, 16, 0.5], armL: [12, 21, 2, 6, 80, 11, 0.5], armR: [13, 22, -2, -6, -100, 11, -0.5], foreL: [14, 23, 5, 5, 30, 14, -1], foreR: [15, 24, 4, -6, -30, 14, 1], plate: [16, 25, 1, 0, 180, 6, 0], shield: [17, 28, 5, 4, 90, 12, 0], sword: [18, 28, 3, -5, 120, 20, 1], skull: [22, 32, 6, 1, 40, 17, 1],
};
/** While they find him he straightens, from half down on his haunches to as he stands. */
function risingOf(kind: Kind): Key[] {
  const R = REST[kind], d = kind === 'giant' ? 6.5 : 10, r = (q: number[]): number[] => plus(R.handR, q), l = (q: number[]): number[] => plus(R.handL, q), up = kind === 'spear' ? 0 : 1;
  return [
    { f: 0, hip: plus(R.hip, [0.3, -0.7, -d]), hips: [12, 0, 0], chest: [22, 0, 4], head: [10, 0, 0], jaw: 6, handR: r([4 * up, -0.8, -4.4 * up]), handL: l([5, 0, -5.8]), footL: plus(R.footL, [2.2 * Math.sign(-R.footL[0]), 0, 0]), footR: plus(R.footR, [1.6 * Math.sign(-R.footR[0]), 0, 0]), glow: 0, fire: 0, curl: [1, 1], hang: [0.7, 0.7] },
    { f: 17, hip: plus(R.hip, [0.3, -0.7, -d + 1]) }, { f: 24, hip: plus(R.hip, [0.1, -0.4, -d * 0.4]), hips: [6, -4, 4], chest: [8, 4, -2], handR: r([2.2 * up, -1.3, -1.4 * up]), handL: l([2.2, 1, -1.8]) },
    { f: 31, hip: plus(R.hip, [0, 0, -0.14]), hips: R.hips, chest: plus(R.chest, [1, 0, 0]), head: [0, 0, 0], handR: r([0, -0.4, 0]), handL: l([0, 0.4, 0.2]), fire: 0.2 },
    { f: 33, hip: plus(R.hip, [0, 0, -2.8]), hips: plus(R.hips, [2, 0, 0]), chest: plus(R.chest, [5, 0, 0]), head: [3, 0, 0], jaw: 30, glow: 0.3 }, { f: 35, hip: plus(R.hip, [0, 0, -0.8]), head: plus(R.head, [-3, 0, 0]), glow: 2, fire: 0.8 },
    { f: 39, hip: R.hip, hips: R.hips, chest: R.chest, head: R.head, jaw: R.jaw, handR: R.handR, handL: R.handL, footL: R.footL, footR: R.footR, glow: 1.1, fire: 0.4, curl: kind === 'claws' ? [0.5, 0.5] : [1.35, 1.35], hang: kind === 'claws' ? [0.8, 0.8] : [0.7, 0.7] },
  ];
}
function rise(kind: Kind): Move {
  const n = 40, big = kind === 'giant', K = risingOf(kind);
  return { n, pack: 'up', draw: (i, v) => {
    const P = poseOf(kind, at(K, i, REST[kind])), { o, F } = build(kind, v, P, i / 30), now = placesOf(kind, F, P);
    put(o, now, (b) => {
      const f = FIND[b];
      if (!f || i >= f[1]) return undefined;
      if (i <= f[0]) return null;
      const [t0, t1, x, y, az, hop, turns] = f, G = now[b], k = clamp((i - t0) / (t1 - t0)), e = 1 - (1 - k) ** 2.2, L = lying(b, G, az, [x * 0.8, y * 0.8, -7]), ahead = b === 'skull' ? 17 : b === 'sword' ? 5 : 0;
      // (the helmet comes up before him and over in a bow, never through him)
      const M = mixPl(L, G, step(0.12, 1, k), add(lerp3(L.o, G.o, e), [ahead * Math.sin(Math.PI * Math.min(1, k * 1.12) ** 0.8), 0, hop * 4 * k * (1 - k) * (1 - 0.4 * k)]));
      return { at: turns ? turnedBy(M, norm([-Math.sin(az * D), Math.cos(az * D), 0.3]), 360 * turns * (1 - k) ** 1.4, M.o) : M };
    });
    const open = step(-2, 4, i) * (1 - step(25, 35, i)), up = clamp(step(-2, 3, i) * 1.15) * (1 - step(24, 36, i));
    brokenFloor(o, big ? 10 : 8.6, open, up, i - 1);
    return grow(o, GROW[kind]);
  } };
}
/** HIS TIME IS OVER, three ways. One: the light goes out of him, his knees give, and he comes down where he stood, in a heap. */
function sagOf(kind: Kind): Key[] { const R = REST[kind], d = kind === 'giant' ? 8.5 : 13; return [{ f: 0 }, { f: 2, glow: 0, fire: 0, jaw: 34, head: [8, 6, 0] }, { f: 7, hip: plus(R.hip, [-0.7, -0.2, -d]), hips: [10, -4, 4], chest: [20, 6, 0], head: [26, 12, 6], handR: plus(R.handR, [1.2, 0.7, -8.4 * d / 13]), handL: plus(R.handL, [1.2, -1, -8.8 * d / 13]), footL: plus(R.footL, [0, 0.8, 0]), footR: plus(R.footR, [0, -1.4, 0]), kneeL: [1, 0.7, 0], kneeR: [1, -0.7, 0], e: 'in' }]; }
const HEAP: Partial<Record<Bit, Fall>> = { sword: [4, 9, 9, -13, -20, 1, 0], foreL: [5, 11, 6, 13, 60, 3, 0], foreR: [5, 10, 10, -8, -50, 3, 0], armL: [6, 12, -3, 12, 130, 2, 0], armR: [6, 12, -4, -11, -140, 2, 0], skull: [6, 13, 13, 4, 35, 5, 1], cage: [6, 12, 0, 1, 80, 1, 0], plate: [6, 13, 2, -1, 75, 2, 0], pelvis: [6, 11, -5, 0, 10, 0, 0], thighL: [6, 12, 5, 7, 100, 1, 0], thighR: [6, 12, 6, -6, -75, 1, 0], shinL: [6, 12, -8, 7, 160, 1, 0], shinR: [6, 12, -9, -5, -170, 1, 0], footL: [6, 10, -5, 9, 40, 0, 0], footR: [6, 10, 5, -10, -60, 0, 0], padL: [5, 12, 3, 16, 80, 3, 1], padR: [5, 12, 1, -16, -80, 3, -1], collar: [6, 13, 8, 8, 40, 4, 1], shield: [4, 12, 14, 12, 40, 0, 0] };
/** Two: he goes over backward, stiff as a felled pillar, and breaks on the floor. */
function felledOf(kind: Kind): Key[] { const R = REST[kind]; return [{ f: 0 }, { f: 2, glow: 0, fire: 0, jaw: 30, head: [-20, 0, 0], handR: plus(R.handR, [1.2, -0.8, 1.6]), handL: plus(R.handL, [2.2, 1, 4]) }, { f: 9, fall: [-86, 0, -4, 0], head: [-26, 0, 0], handR: plus(R.handR, [3.2, -2.8, 5.6]), handL: plus(R.handL, [2.2, 4, 8]), ...(kind === 'spear' ? {} : { way: [-60, 10, 0] }), e: 'in' }]; }
const SPLIT: Partial<Record<Bit, Fall>> = { skull: [9, 16, -74, 6, 150, 6, 1], cage: [9, 12, -46, 1, 170, 2, 0], plate: [9, 13, -43, -3, 190, 5, 0], pelvis: [9, 12, -28, 0, 200, 2, 0], armL: [9, 14, -44, 17, 100, 5, 0], armR: [9, 14, -48, -16, -120, 5, 0], foreL: [9, 15, -36, 24, 40, 7, 1], foreR: [9, 15, -38, -23, -30, 7, -1], sword: [8, 14, -26, -30, -70, 6, 1], thighL: [9, 13, -20, 6, 160, 3, 0], thighR: [9, 13, -19, -7, 200, 3, 0], shinL: [9, 14, -7, 8, 140, 4, 0], shinR: [9, 14, -6, -8, 215, 4, 0], footL: [9, 14, 3, 7, 60, 5, 1], footR: [9, 15, 5, -7, -40, 6, 1], padL: [9, 16, -52, 25, 70, 8, 1], padR: [9, 16, -56, -24, -70, 8, -1], collar: [9, 15, -60, -8, 120, 6, 1], shield: [8, 14, -24, 26, 80, 3, 0] };
/** Three: his head goes first, tips forward off his neck and rolls away before him; the sword slides out of his hand; what is left of him stands a moment longer, then goes to its knees and falls after it. */
function headlessOf(kind: Kind): Key[] { const R = REST[kind], d = kind === 'giant' ? 10 : 16; return [{ f: 0 }, { f: 2, glow: 0, fire: 0, jaw: 24, head: [20, 0, 4] }, { f: 4, head: [58, 6, 6], chest: plus(R.chest, [4, 0, 0]) }, { f: 9, handR: plus(R.handR, [1.2, 0.2, -1.4]), handL: plus(R.handL, [3.2, 0, 1.2]), chest: [2, 4, -4] }, { f: 14, hip: [4, 0, R.hip[2] - d], hips: [22, 0, 0], chest: [28, 0, 0], handL: [14, 11, 18], handR: [14, -11, 16], footL: [-6, 6, 2.4], footR: [-8, -6, 2.4], toeL: 50, toeR: 50, e: 'in' }]; }
const AFTER: Partial<Record<Bit, Fall>> = { skull: [3, 11, 25, 5, 20, 2, 1], sword: [6, 11, 12, -15, 10, 0, 0], shield: [6, 13, 16, 14, 20, 0, 0], padL: [8, 14, 8, 16, 60, 2, 0], padR: [9, 15, 6, -17, -60, 2, 0], collar: [12, 17, 20, 9, 30, 3, 0], foreL: [13, 17, 21, 12, 30, 2, 0], foreR: [13, 17, 22, -9, -35, 2, 0], armL: [13, 18, 13, 11, 60, 2, 0], armR: [13, 18, 13, -10, -70, 2, 0], cage: [13, 18, 13, 0, 8, 1, 0], plate: [13, 19, 15, 1, 5, 3, 0], pelvis: [13, 17, 2, 0, 0, 0, 0], thighL: [13, 17, 3, 7, 30, 0, 0], thighR: [13, 17, 1, -7, -25, 0, 0], shinL: [13, 17, -8, 7, 170, 0, 0], shinR: [13, 17, -10, -6, 190, 0, 0], footL: [13, 16, -15, 9, 200, 0, 0], footR: [13, 16, -16, -8, 160, 0, 0] };

/** SENT, HE BURSTS: what is left of her light in him gets out at once and throws him apart, every piece its own way; the helmet highest. */
const FLUNG: Partial<Record<Bit, Fall>> = { skull: [0, 13, 30, 14, 40, 46, 2], plate: [0, 12, 44, -22, -20, 26, -1], cage: [0, 11, -26, 6, 170, 16, 1], pelvis: [0, 10, -16, -12, 200, 12, 1], armL: [0, 11, 10, 46, 80, 26, 2], armR: [0, 11, -8, -46, -100, 24, -2], foreL: [0, 12, 40, 42, 50, 34, 2], foreR: [0, 12, 34, -48, -60, 32, -2], sword: [0, 13, 62, 6, -10, 40, 2], thighL: [0, 10, -20, 34, 110, 16, 1], thighR: [0, 10, -24, -32, -130, 14, -1], shinL: [0, 11, -44, 24, 140, 20, 2], shinR: [0, 11, -46, -20, -155, 18, -2], footL: [0, 10, 12, 30, 70, 14, 2], footR: [0, 10, 20, -30, -80, 14, -2], padL: [0, 13, -6, 58, 80, 36, 2], padR: [0, 13, -14, -58, -80, 36, -2], collar: [0, 12, 50, 24, 40, 40, 2], shield: [0, 13, 26, 56, 60, 30, 1] };
/** The light that throws them: long splinters of it out of his breast to all sides, white where they start, broken off and gone in five pictures; `big`: how far. */
function blaze(o: Court, i: number, c: V3, big: number): void {
  if (i < 1 || i > 5) return;
  o.part = 'blaze';
  const far = big * [0, 0.72, 1, 1.12, 1.2, 1.24][i], cut = [0, 0, 0.16, 0.46, 0.7, 0.86][i], hot = [0, 6.9, 6.2, 5.0, 3.9, 2.9][i], fat = big * [0, 0.062, 0.056, 0.042, 0.03, 0.02][i];
  for (let j = 0; j < 17; j++) {
    const az = (j / 17) * TAU * 2 + 0.7 * hash(j, 1, 21), el = -0.2 + 1.65 * ((j + hash(j, 2, 21)) / 18), long = far * (0.55 + 0.55 * hash(j, 3, 21)), d: V3 = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], from = long * cut * (0.85 + 0.3 * hash(j, 6, 21)), r = fat * (0.6 + 0.8 * hash(j, 4, 21));
    if (from > long * 0.95) continue;
    const s = o.piece(C.Light, `blaze${j}`, { glow: true, air: true, noShade: true, bold: 1.2, paint: (u) => ({ tone: Math.round(clamp(hot - 3.6 * ((from + u) / long) ** 1.5, 0, 6)) }) });
    o.tube(s, [0, 0.12, 0.45, 1].map((q) => { const p = add(c, mul(d, from + (long - from) * q)); return [p[0], p[1], Math.max(0.6, p[2])] as V3; }), [i < 2 ? r : 0.1, r, r * 0.7, 0.04], { n: 6 });
  }
  if (i < 3) { const h = o.piece(C.Light, 'heart', { glow: true, air: true, noShade: true, paint: () => ({ tone: i === 1 ? 6 : 5 }) }); o.lump(h, c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [big * 0.13, big * 0.13, big * (i === 1 ? 0.17 : 0.1)], { nu: 9, nv: 6 }); }
}
function burst(kind: Kind): Move {
  const giant = kind === 'giant', big = giant ? 40 : 60, stood = { ...at(giant ? stoopOf(kind) : leapOf(kind), giant ? 7 : 11, REST[kind]), wind: [0, 0, 0] }, breast = joints(poseOf(kind, stood), BUILD[kind]).chest, heart = add(breast.o, mul(breast.z, 7));
  return falls(kind, 17, (i) => ({ ...stood, glow: i ? 0 : 2, fire: i ? 0 : 2.6 }), FLUNG, 13, (o, i) => blaze(o, i, heart, big));
}
/** THE HARVEST TAKES HIM: he is drawn up by the breast toward her blade (he looks at her), his feet leave the floor; then bone after bone runs up the same way through the air, from the feet on, the helmet last. When each lets go. */
function drawnOf(kind: Kind): Key[] {
  const R = REST[kind], g = kind === 'giant' ? 0.75 : 1, spear = kind === 'spear';
  return [{ f: 0 }, { f: 4, hip: plus(R.hip, [3.3, -0.6, 2]), hips: [-6, -4, 2], chest: [-22, 4, 0], head: [18, 0, 0], jaw: 40, handR: plus(R.handR, [-10, -1, 4]), handL: plus(R.handL, [-10, 1, 4]), ...(spear ? {} : { way: [-120, -62, 0] }), footL: [-4, 6, 4], footR: [0, -6, 4], toeL: 34, toeR: 34, glow: 2, fire: 1.4, wind: [-0.4, 0, -0.2] },
    { f: 9, hip: plus(R.hip, [8.3 * g, -0.8, 10 * g]), hips: [-12, -2, 0], chest: [-28, 2, 0], head: [22, 0, 0], handR: plus(R.handR, [-8, 1, 13 * g]), handL: plus(R.handL, [-9, -1, 13 * g]), footL: [-7, 6, 12], footR: [-4, -6, 10], toeL: 50, toeR: 50, fire: 1.8 }];
}
const GOES: Partial<Record<Bit, number>> = { sword: 3, footR: 4, footL: 5, shield: 4, shinR: 5, shinL: 6, foreR: 6, thighR: 7, foreL: 7, thighL: 8, armR: 8, padR: 7, pelvis: 9, armL: 9, padL: 8, plate: 10, collar: 10, cage: 11, skull: 12 };
/** (how far from him her blade is, and how high; his own lengths, a small one's) */
const BLADE_AT: V3 = [62, 0, 70];
function climb(kind: Kind): Move {
  const small = GROW.blade / GROW[kind], K = drawnOf(kind);
  return { n: 18, pack: 'end', draw: (i, v) => {
    const P = poseOf(kind, at(K, i, REST[kind])), { o, F } = build(kind, v, P, i / 30), T = mul(BLADE_AT, small);
    put(o, placesOf(kind, F, P), (b) => {
      const t0 = GOES[b];
      if (t0 === undefined || i <= t0) return undefined;
      const k = (i - t0) / 6;
      if (k >= 1) return null;
      const A = placesOf(kind, F, P)[b], e = k ** 1.5, w = hash(t0, b.length, 5) * TAU, r = 9 * small * Math.sin(Math.PI * k), o2 = add(lerp3(A.o, T, e), [0, Math.cos(w + k * 5) * r, 7 * small * Math.sin(Math.PI * k) + Math.sin(w + k * 5) * r * 0.5]);
      // (its long way goes ahead of it)
      const f = norm(sub(T, A.o)), l = norm(cross([0, 0, 1], f)), G: Pl = { o: o2, z: f, x: cross(l, f), y: l };
      return { at: mixPl(A, G, step(0, 0.7, k), o2) };
    });
    return grow(o, GROW[kind]);
  } };
}

/** How far from him he keeps whom he strikes (tiles, middle to middle): a little within the point of what he has. The game has it from the bake. */
export const KEEPS: Record<Kind, number> = { blade: 1.75, claws: 1.7, spear: 2.55, guard: 1.75, giant: 3.8 };
/** The two blows of each, and how long they are. */
export const BLOWS: Record<Kind, readonly [readonly Key[], readonly Key[], number]> = { blade: [BLADE_CUT, BLADE_ROUND, 22], claws: [CLAWS_RAKE, CLAWS_BOTH, 22], spear: [SPEAR_THRUST, SPEAR_ROUND, 23], guard: [GUARD_CHOP, GUARD_RAM, 22], giant: [GIANT_SMASH, GIANT_MOW, 29] };

// --- ALL THE LISTS -----------------------------------------------------------------------------------------------------------------------------------------------
export function courtLists(kind: Kind): Record<string, Move> {
  // (there is never more than one giant, he always climbs out toward whoever looks, and he does not turn his head: two ways to fall, one side of his rising, no turned heads of his)
  const [one, two, n] = BLOWS[kind], giant = kind === 'giant';
  return {
    stand: stand(kind, 0), ...(giant ? {} : { stand_l: stand(kind, 28 - AWRY(kind)), stand_r: stand(kind, -28 - AWRY(kind)) }), walk: walk(kind), run: run(kind),
    strike: keyed(kind, one, n, { pack: 'strike', hit: 8 }), strike2: keyed(kind, two, n, { pack: 'strike', hit: 8 }), struck: keyed(kind, struckOf(kind), 12, { pack: 'strike' }),
    stoop: keyed(kind, stoopOf(kind), 8, { pack: 'go', loop: 7 }), ...(giant ? {} : { leap: posed(kind, 12, { pack: 'go' }, (i) => lifted(at(leapOf(kind), i, REST[kind]), high(i))) }),
    rise: { ...rise(kind), ...(giant ? { one: 4 } : {}) }, crumble: falls(kind, 24, (i) => at(sagOf(kind), i, REST[kind]), HEAP, 18), crumble2: falls(kind, 26, (i) => at(felledOf(kind), i, REST[kind]), SPLIT, 20),
    ...(giant ? {} : { crumble3: falls(kind, 28, (i) => at(headlessOf(kind), i, REST[kind]), AFTER, 22) }), burst: burst(kind), climb: climb(kind),
  };
}
