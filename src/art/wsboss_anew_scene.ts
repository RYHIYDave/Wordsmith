// THE WARPED WORDSMITH'S ENTRANCE WITH HIM AS HE IS PAINTED ANEW (“he bends your word”): the very poses, beats and times of art/wordsmith_scene.ts, on the man and the boar of
// art/wsboss_anew.ts. What a pose says of the old pair's places (its anvil, his fists, the jaws of the tongs, the brow) is carried over to the greater pair's: from the
// saddle, or for the brand from the boar's brow. Baked by tools/wsboss_anew_scene_bake.ts; played by godot/scripts/boss_cines/wsboss.gd.
import type { Px } from '../engine/px';
import { along, ramp7 } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { headAt, saddleOf } from './endless_boss';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { paint7 } from './anew_solid';
import { Solid7 as Solid } from './anew_solid';
import { add, cross, dot, len, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { HAFT_LONG, anvilOf, glowFrom } from './wordsmith_entrance';
import type { Canvas, Work } from './wordsmith_entrance';
import type { Clip } from './wordsmith_scene';
import { HOT7, IRON7, at3, build, sq } from './wsboss_anew';
import { boarHead, boarOf, boned, clamp, frameOf, rider, seatAt } from './wsboss_anew_moves';
import { WOOL7 } from './wsboss_anew_boar';
import type { BoarN, Moment7, Pose, WnMove } from './wsboss_anew_moves';

/** How much longer his reach is than the old one's. */
const F = 1.14;
/** A place of the old pair's, on the new: from the saddle; or (`brow`) from the boar's head. */
export function carried(w: Work, B: BoarN, p: V3, brow = false): V3 {
  if (brow) { const H = headAt(w.boar), N = boarHead(B), o = H.at(0, 0, 0), d = sub(p, o); return add(N.at(0, 0, 0), add(add(mul(N.f, dot(d, H.f) * 1.25), mul(N.l, dot(d, H.l) * 1.25)), add(mul(N.u, dot(d, H.u) * 1.25), mul(N.u, 1.6)))); }
  const s = saddleOf(w.boar), q = seatAt(B), d = sub(p, s.at);
  return add(add(q.at, mul(q.u, -5)), add(add(mul(q.f, dot(d, s.f) * F), mul(q.l, dot(d, s.l) * F)), mul(q.u, dot(d, s.u) * F)));
}
export interface WorkN { M: Moment7; hammer: { g: V3; haft: V3; face: V3 } | null; short: { g: V3; j: V3; open: number; tail: number } | null; anvil: { at: V3; f: V3; l: V3; u: V3 } | null }
/** One moment of the old scene's, as he is now. */
export function workN(w: Work): WorkN {
  const B = boarOf(w.boar, false), cast = w.boar.ride?.cast, h = w.him as Record<string, number>, hands = !w.armed || w.waved, brow = !!w.folded;
  let p: Pose = rider(B, 0, cast && w.armed ? { raise: cast.raise, hammer: cast.hammer, write: 0, stroke: 0 } : { raise: 0, hammer: 0, write: 0, stroke: 0 });
  const [uf, uu] = w.up ?? [0, 0], y = w.boar.yaw * (Math.PI / 180);
  p = { ...p, px: p.px + uf * F * Math.cos(y), py: p.py + uf * F * Math.sin(y), pz: p.pz + uu * F, tilt: w.armed ? p.tilt + (w.staff ?? 0) * (cast?.hammer ? 0.4 : 1) : p.tilt, both: 0 };
  for (const [a, k] of [['pitch', 'pitch'], ['bend', 'bend'], ['twist', 'twist'], ['hunch', 'hunch'], ['faceTurn', 'faceTurn'], ['faceUp', 'faceUp'], ['faceTilt', 'faceTilt'], ['re', 're'], ['le', 'le']] as const) if (h[k] !== undefined) (p as unknown as Record<string, number>)[a] = h[k];
  const jaw = w.jaws ? carried(w, B, w.jaws, brow) : null, by = (v: V3): V3 => (brow && jaw && w.jaws ? add(jaw, mul(sub(v, w.jaws), 1.3)) : carried(w, B, v));
  const R = hands && w.fist ? by(w.fist) : null, L = hands && w.tongs ? by(w.tongs) : null;
  // (his fists put where they are: from his shoulders, as his bones ask it)
  let r = boned(p, 0, false, 0);
  if (R || L) for (let i = 0; i < 2; i++) { const c = Math.cos(-p.yaw * (Math.PI / 180)), s = Math.sin(-p.yaw * (Math.PI / 180)), un = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; if (R) { const d = un(sub(R, r.s.shoulderR)); p = { ...p, rx: d[0], ry: d[1], rz: d[2] }; } if (L) { const d = un(sub(L, r.s.shoulderL)); p = { ...p, lx: d[0], ly: d[1], lz: d[2] }; } r = boned(p, 0, false, 0); }
  const M: Moment7 = { ...r, boar: B, yaw: p.yaw, eyes: w.eyes ?? (w.armed ? undefined : [0, 0]) }, q = seatAt(B);
  if (w.armed) {
    if (!w.waved || !jaw) return { M, hammer: null, short: null, anvil: null };
    return { M: { ...M, leftUp: norm(sub(jaw, r.s.handL)) }, hammer: null, short: { g: r.s.handL, j: jaw, open: w.open ?? 0, tail: 6 }, anvil: null };
  }
  const A0 = anvilOf(w.boar), J = jaw ?? carried(w, B, A0.at), tw = norm(sub(J, r.s.handL)), haft = w.both ? tw : norm(w.haft ?? [0, 1, 0]);
  // (his great tongs in their loop behind him, leaning back over the haunch, their stone burning low)
  const butt = add(q.at, add(mul(q.f, 9), add(mul(q.l, 19), mul(q.u, -7)))), up = norm(add(mul(q.f, -0.9), add(mul(q.u, 0.36), mul(q.l, 0.16))));
  return {
    M: { ...M, great: { butt, up, head: add(butt, mul(up, 78)) }, leftUp: tw, held: { ...r.held, grip: add(r.s.handR, mul(norm(sub(r.s.handR, r.s.elbowR)), 1.2)), up: haft, both: 0 } },
    hammer: w.both ? null : { g: r.s.handR, haft, face: w.face ?? [0, 0, -1] }, short: { g: r.s.handL, j: J, open: w.open ?? 0, tail: w.reins ?? 6 },
    anvil: w.folded ? null : { at: carried(w, B, A0.at), f: q.f, l: q.l, u: q.u },
  };
}
/** WHAT HE HOLDS THE WORD BY: no tongs: his own light, five threads of it from the fingers of his open hand to the word, thin and bent, hot where they take hold of it. `near`: only those before what
 * they hold, else all but them. */
export function shortTongs(b: Solid7, _iron: number, S: NonNullable<WorkN['short']>, eye: V3, near: boolean | null): void {
  const d = norm(sub(S.j, S.g)), s = norm(cross(d, eye)), n = norm(cross(s, d)), L = len(sub(S.j, S.g)), hot = b.stuff({ ramp: HOT7, gain: 0, lift: 0.12, takes: 0, glows: true });
  for (let i = 0; i < 5; i++) {
    if (near !== null && near !== i % 2 > 0) continue;
    const a = (i / 5) * Math.PI * 2 + 0.4, R = 2.6 + 3.4 * S.open, P = (u: number): V3 => { const r = 1.3 + R * Math.sin(Math.PI * Math.min(1, u * 0.92)) , w = a + u * 1.6; return add(S.g, add(mul(d, 1.5 + (L - 1.5) * u), add(mul(s, Math.cos(w) * r), mul(n, Math.sin(w) * r)))); };
    b.loft(`thread${i}`, hot, along(Array.from({ length: 7 }, (_, j) => ({ p: P(j / 6), x: 0.42 + 0.35 * (j / 6), y: 0.42 + 0.35 * (j / 6) })), n, 4), { cap: [true, true] });
  }
}
const ASHWOOD7 = ramp7('#180e2a', '#321c36', '#54303a', '#7c4c42', '#a8744e', '#d0a468', '#f0d49c');
function props(b: Solid7, W: WorkN, iron: number, hot: number, eye: V3): void {
  if (W.hammer) {
    // (the hammer: a square head of old iron, dark (a bright face beside his white head was a second head), drawn in at the neck; his rune burning in its cheek)
    const { g, haft, face } = W.hammer, d = norm(haft), h = sq(face, d), x = cross(d, h), c = add(g, mul(d, HAFT_LONG * F)), wood = b.stuff({ ramp: ASHWOOD7, gain: 1.4, lift: 0.02, edge: true }), head = b.stuff({ ramp: IRON7, gain: 1.4, lift: -0.2, edge: true });
    b.loft('haft', wood, along([{ p: at3(g, d, -7), x: 1.5, y: 1.35 }, { p: at3(g, d, 4), x: 1.3, y: 1.2 }, { p: at3(c, d, 8.6), x: 1.5, y: 1.4 }], h, 6), { cap: [true, true] });
    const R = (o: number, k: number): V3[] => [[1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6], [-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6]].map(([p, q]) => at3(at3(at3(c, h, o * F), d, p * k * F), x, q * k * F));
    b.loft('hamhead', head, [R(-8.2, 5.4), R(-7.4, 6.2), R(-3.6, 5.6), R(-2.6, 4.9), R(2.6, 4.9), R(3.6, 5.6), R(7.4, 6.4), R(8.2, 5.8)], { cap: [true, true], dk: (i, j) => (i === 2 || i === 4 ? -0.1 : 0) + (j % 2 ? -0.05 : 0.04) });
    for (const q of [1, -1]) for (const [a, e, a2, e2] of [[-3, 0, 3, 0], [1, 0, 3, 2.6], [1, 0, 3, -2.6]] as const) { const p0 = at3(at3(at3(c, d, a * F), h, e * F), x, q * 5.9 * F), p1 = at3(at3(at3(c, d, a2 * F), h, e2 * F), x, q * 5.9 * F), s = mul(norm(cross(sub(p1, p0), x)), 0.8); b.quad('hamrune', hot, add(p0, s), add(p1, s), sub(p1, s), sub(p0, s)); }
  }
  if (W.short) shortTongs(b, iron, W.short, eye, false);
  if (W.anvil) {
    // (the anvil: on a bent stalk out of the pommel, its face worn bright, its horn to his right)
    const A = W.anvil, at = (f: number, l: number, u: number): V3 => at3(at3(A.at, A.f, f * F), A.l, l * F, A.u, u * F), face = b.stuff({ ramp: IRON7, gain: 1.7, lift: 0.1, edge: true, gloss: 0.86 });
    b.loft('stalk', iron, along([{ p: at(-21, 0, -11), x: 3.4, y: 3.0 }, { p: at(-10, 0, -10), x: 2.9, y: 2.6 }, { p: at(-2, 0, -9), x: 3.0, y: 2.8 }, { p: at(0, 0, -5), x: 3.4, y: 3.4 }], A.u, 7), { cap: [true, true] });
    const rg = (f: number, l: number, u: number): V3[] => [at(f, l, u), at(-f, l, u), at(-f, -l, u), at(f, -l, u)];
    b.loft('anvil', iron, [rg(4.2, 5.4, -7), rg(4.0, 5.0, -5.6), rg(2.6, 3.4, -4.6), rg(4.8, 7.6, -3.2), rg(4.9, 7.8, -0.3)], { cap: [true, false] });
    b.loft('anvilface', face, [rg(4.9, 7.8, -0.4), rg(4.6, 7.5, 0)], { cap: [false, true] });
    b.loft('anvilhorn', face, along([{ p: at(0, -7, -1.9), x: 2.6 * F, y: 1.9 * F }, { p: at(0, -11.5, -1.2), x: 1.7 * F, y: 1.4 * F }, { p: at(0, -16, -0.2), x: 0.3, y: 0.3 }], A.u, 7), { cap: [true, true] });
  }
}
const eyeOfView = (view: number): V3 => stage(view === 0 ? 'front' : (`turn${view}` as never), 0, 0, { w: 8, h: 8 }).eye;
/** A clip as a list of his, so that what hangs on him is stepped through it. */
const MOVES = new Map<string, WnMove>();
export function moveOf(name: string, c: Clip): WnMove {
  let m = MOVES.get(name);
  if (!m) MOVES.set(name, (m = { name: `scene:${name}`, fps: 60, n: Math.ceil(c.long * 60) + 2, long: c.long, loop: name === 'work', moment: (t) => workN(c.pose(t)).M }));
  return m;
}
export interface Lit { px: Px; glow: Px; near: Px; at: (p: V3) => readonly [number, number] }
/** Them at `t` into a clip, `view` degrees round; the word at `L` (the old pair's place, already carried over). */
export function paintWorkN(name: string, c: Clip, t: number, can: Canvas, L: V3): Lit {
  const w = c.pose(t), W = workN(w), view = c.view(t), v = view === 0 ? 'front' : (`turn${view}` as never), K = c.K, m = moveOf(name, c), eye = eyeOfView(view), fr0 = frameOf(m, clamp(Math.round(t * 60), 0, m.n - 1)), fr = { ...fr0, t, M: W.M };
  const { b } = build(fr, { more: (s7, _s, hot, iron) => props(s7, W, iron, hot, eye) }), grow = (s7: Solid7): void => { if (K !== 1) { for (const q of s7.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, K)); for (const s of s7.stuffs) if (s.whole) s.whole *= K * K * 0.6; for (const g of s7.glows) { g.a = mul(g.a, K); g.b = mul(g.b, K); g.r *= K; } } };
  // (THE SAME PALE WOOLLY BOAR AS IN THE FIGHT, seen from before: the day falls on what looks at us too, its front locks lit, not a dark beast)
  for (const s of b.stuffs) if (s.ramp === WOOL7) s.lift = (s.lift ?? 0) + 0.13;
  const day = norm(add(mul([-0.6, 0.42, 0.68], 0.62), mul(norm(eye), 0.55)));
  grow(b);
  const st = stage(v, can.ax, can.ay, can), dr = paint7(b, st, [], can.w, can.h, null, null, HOT7, day), px = dr.px, z = dr.z.map((q) => (q === -Infinity ? NaN : q)) as Float32Array;
  const glow = glowFrom(st, px, dr.piece, z, K, can, L, c.reach * 1.15);
  edge(px, ENEMY_RIM);
  const n7 = new Solid(), iron = n7.stuff({ ramp: IRON7, gain: 1.6, lift: -0.02, gloss: 0.93, edge: true });
  if (W.short) shortTongs(n7, iron, W.short, eye, true);
  grow(n7);
  const st2 = stage(v, can.ax, can.ay, can), near = paint7(n7, st2, [], can.w, can.h, null).px;
  return { px, glow, near, at: (p) => st2.at(mul(p, K)) as readonly [number, number] };
}
export const headOfHammerN = (W: WorkN, or: V3): V3 => (W.hammer ? add(W.hammer.g, mul(norm(W.hammer.haft), HAFT_LONG * F)) : or);
