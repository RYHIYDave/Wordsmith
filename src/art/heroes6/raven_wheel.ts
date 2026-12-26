// THE HARVEST: what climbs her blade while she holds it up, and THE WHEEL she throws: the scythe she has (raven_queen.ts), grown, and the bones of her own court
// (raven_court.ts): long bones brown in the joints, ribs, hands that hold on to one another, and the heads, each still in what he wears: the kettle helmet, the pot, the
// hat brim, the torn cap, the lady's knot of hair. Rags of garnet and raven fly from them.
import { Solid7, along, paint7, ring } from '../anew_solid';
import type { Px } from '../../engine/px';
import { add, cross, dot, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { stage } from '../skin';
import { WU_RIM, turnedStage } from '../warrior_up';
import type { WuSide } from '../warrior_up';
import { SPIN, rnd } from './necromancer';
import type { Canvas, Frame } from './necromancer';
import { HAFT, layScythe, ravenGrowth, ravenStuffs, seenFrom, toned } from './raven_queen';
import { COURT, courtStuffs } from './raven_court';
import type { CStuffs, Courtier } from './raven_court';

const D = Math.PI / 180;
const cos = (a: number): number => Math.cos(a * D), sin = (a: number): number => Math.sin(a * D);
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const sum = (...v: V3[]): V3 => v.reduce((a, b) => add(a, b));
const sq = (v: V3, w: V3, f: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), f);

/** ONE OF THEIR HEADS as a solid (on the wheel it turns over): the skull, a spark in each hollow, and what he wears. `f`: where it looks, its left, up. */
export function headOn(b: Solid7, m: CStuffs, name: string, c: V3, f: Frame, r: number, who: Courtier): void {
  const [F, L, U] = f, at = (x: number, y: number, z: number): V3 => sum(c, mul(F, x * r), mul(L, y * r), mul(U, z * r)), row = (z: number, x: number, y: number, o = 0, n = 9): V3[] => Array.from({ length: n }, (_, j) => at(o + x * cos((j * 360) / n), y * sin((j * 360) / n), z));
  b.loft(`${name}s`, m.bone, [row(1.0, 0.45, 0.45, -0.1), row(0.66, 0.9, 0.84), row(0.1, 1.02, 0.94), row(-0.34, 0.94, 0.8, 0.04), row(-0.8, 0.62, 0.56, 0.26), row(-1.16, 0.46, 0.42, 0.34)], { cap: [true, true] });
  const from = b.tris.length;
  for (const s of [-1, 1]) b.block(`${name}e`, m.ink, at(0.86, s * 0.38, -0.02), mul(L, r * 0.27), mul(U, r * 0.24), mul(F, r * 0.2));
  b.block(`${name}n`, m.ink, at(0.92, 0, -0.44), mul(L, r * 0.1), mul(U, r * 0.14), mul(F, r * 0.12)); for (const k of [-1, 0, 1]) b.block(`${name}n`, m.ink, at(0.86, k * 0.22, -0.84), mul(L, r * 0.05), mul(U, r * 0.14), mul(F, r * 0.1));
  toned(b, from, m.ink, 0);
  const g = b.tris.length; for (const s of [-1, 1]) b.block(`${name}l`, m.light, at(1.02, s * 0.36, -0.04), mul(L, r * 0.14), mul(U, r * 0.14), mul(F, r * 0.08)); toned(b, g, m.light, 4);
  if (who === 'guard') { b.loft(`${name}h`, m.rust, [row(0.36, 1.08, 1.06), row(0.26, 1.62, 1.62), row(0.44, 1.6, 1.6), row(0.56, 1.1, 1.08), row(1.05, 0.98, 0.96), row(1.46, 0.5, 0.5)], { cap: [false, true] }); }
  else if (who === 'cook') { b.loft(`${name}h`, m.pot, [row(0.3, 1.1, 1.08), row(0.32, 1.32, 1.3), row(0.54, 1.32, 1.3), row(0.6, 1.1, 1.08), row(1.4, 1.14, 1.12), row(1.72, 0.7, 0.7)], { cap: [false, true] }); }
  else if (who === 'digger') { b.loft(`${name}h`, m.felt, [row(0.5, 1.0, 0.98, 0, 11), row(0.36, 1.9, 1.9, 0, 11), row(0.5, 1.84, 1.84, 0, 11), row(0.66, 0.98, 0.96, 0, 11)]); b.loft(`${name}i`, m.crownfelt, [row(0.6, 1.08, 1.06), row(1.3, 1.02, 1.0), row(1.66, 0.8, 0.78), row(1.56, 0.2, 0.2)], { cap: [false, true] }); b.ball(`${name}j`, m.grass, at(0.7, 0.9, 0.8), mul(F, r * 0.44), mul(L, r * 0.4), mul(U, r * 0.5), 3, 6, 0.06); }
  else if (who === 'jester') { for (const s of [1, -1]) { const st = s > 0 ? m.garnet : m.raven2; b.loft(`${name}h${s}`, st, along([{ p: at(0, s * 0.3, 0.6), x: r * 0.8, y: r * 0.62 }, { p: at(-0.1, s * 1.1, 1.2), x: r * 0.56, y: r * 0.5 }, { p: at(-0.1, s * 1.9, 0.9), x: r * 0.3, y: r * 0.3 }], F, 7), { cap: [true, true] }); } b.ball(`${name}b`, m.gold, at(-0.1, 2.1, 0.5), mul(F, r * 0.32), mul(L, r * 0.32), mul(U, r * 0.32), 3, 6, 0.1); }
  else { for (const [i, z, q] of [[0, 0.4, 1.16], [1, 1.1, 1.1], [2, 1.74, 0.94]] as const) b.loft(`${name}h${i}`, m.wig, [row(z, q * 0.8, q * 0.8, -0.14 - z * 0.1), row(z + 0.16, q, q, -0.14 - z * 0.1), row(z + 0.5, q * 0.96, q * 0.96, -0.16 - z * 0.12), row(z + 0.7, q * 0.74, q * 0.74, -0.18 - z * 0.14)], { cap: [false, true], dk: (_, j) => (j % 2 ? -0.14 : 0.06) }); b.ball(`${name}k`, m.garnet, at(0.2, 1.1, 1.3), mul(F, r * 0.5), mul(L, r * 0.24), mul(U, r * 0.36), 3, 6, 0.06); }
}
/** WHAT HAS CLIMBED THE BLADE. `place`: a place along it (its middle, the way it runs, its back's way, its side, how broad it is); `grow` 0 to 3; `wheel`: it is thrown. */
export function climbed(b: Solid7, place: (t: number) => { c: V3; d: V3; o: V3; n: V3; w: number }, grow: number, wheel: boolean, see: V3): void {
  const m = courtStuffs(b), many = Math.round((5 + grow * 6) * (wheel ? 1.5 : 1)), reach = wheel ? 1.02 : 0.3 + 0.7 * Math.min(1, grow);
  const long = (name: string, a: V3, c: V3, r: number, ref: V3): void => { b.loft(name, m.bone, along(([[0.05, 1.3], [0.24, 0.95], [0.72, 0.9], [0.95, 1.3]] as const).map(([t, x]) => ({ p: lerp3(a, c, t), x: r * x, y: r * x })), ref, 6), { cap: [true, true] }); for (const t of [0.02, 0.98]) b.ball(`${name}k`, m.joint, lerp3(a, c, t), [r * 1.55, 0, 0], [0, r * 1.55, 0], [0, 0, r * 1.5], 3, 6); };
  for (let i = 0; i < many; i++) {
    const t = ((i + 0.5) / many) * reach * 0.94, q = place(t), s = i % 2 ? 1 : -1, r1 = rnd(i, 3), r2 = rnd(i, 7), c = sum(q.c, mul(q.o, q.w * (0.46 + 0.12 * r1)), mul(q.n, s * (1.5 + r2)));
    const l = (7 + 4 * grow) * (1.1 - 0.45 * t), dir = norm(sum(mul(q.d, 0.8), mul(q.o, 0.5 + 0.8 * r1), mul(q.n, s * 0.25)));
    if (i % 4 === 2) for (const k of [0, 1, 2]) b.loft(`rb${i}${k}`, m.rib, along([0, 0.35, 0.7, 1].map((u) => ({ p: sum(c, mul(q.d, k * 2.6), mul(dir, l * u * (1.05 - k * 0.12)), mul(q.d, l * 0.5 * u * u)), x: 1.25 * (1 - u * 0.6), y: 1.0 * (1 - u * 0.6) })), q.n, 5), { cap: [true, true] });
    else if (i % 4 === 3) { const a = add(c, mul(dir, l * 0.72)); long(`ar${i}`, sub(c, mul(dir, l * 0.3)), a, 1.15 + 0.12 * grow, q.n); for (const k of [-1, -0.3, 0.4, 1]) b.loft(`fi${i}${k}`, m.bone, along([{ p: a, x: 0.8, y: 0.8 }, { p: sum(a, mul(dir, 2.6), mul(q.d, k * 1.9)), x: 0.8, y: 0.8 }, { p: sum(a, mul(dir, 4.4), mul(q.d, k * 2.8 + 1.0)), x: 0.4, y: 0.4 }], q.n, 5), { cap: [true, true] }); }
    else long(`lg${i}`, sub(c, mul(dir, l * 0.5)), add(c, mul(dir, l * 0.62)), 1.25 + 0.16 * grow, q.n);
    // (a rag here and there, blown back from the way it goes)
    if (i % 5 === 1) { const a = add(c, mul(dir, l * 0.4)), w = mul(q.o, 1.0), e = norm(sum(mul(q.d, -0.7), mul(q.o, 0.9))), stuff = i % 2 ? m.garnet : m.raven2, L = 7 + 2.4 * grow; b.quad(`rg${i}`, stuff, sub(a, mul(q.d, 2.2)), add(a, mul(q.d, 2.2)), sum(a, mul(e, L * 0.55), mul(q.d, 2.6), w), sum(a, mul(e, L * 0.55), mul(q.d, -1.6), w), 0.05, m.wine); b.tri(`rg${i}`, stuff, sum(a, mul(e, L * 0.55), mul(q.d, 2.6), w), sum(a, mul(e, L), mul(q.d, 1.4)), sum(a, mul(e, L * 0.55), mul(q.d, 0.4), w), -0.05, m.wine); b.tri(`rg${i}`, stuff, sum(a, mul(e, L * 0.55), mul(q.d, 0.4), w), sum(a, mul(e, L * 0.84), mul(q.d, -1.6)), sum(a, mul(e, L * 0.55), mul(q.d, -1.6), w), 0.02, m.wine); }
  }
  // (the heads along its back, no two alike beside each other: they look at whoever looks at them, and stand proud of the bones)
  const heads = Math.round(grow * (wheel ? 2.0 : 1.7)), r = 4.6 + 0.5 * grow;
  for (let i = 0; i < heads; i++) {
    const t = wheel ? 0.07 + (i * 0.86) / heads : 0.13 + (i * 0.62) / Math.max(1, heads), q = place(t), U = norm(sum(mul(q.o, 1), mul(q.d, i % 2 ? 0.25 : -0.2))), F = sq(sum(see, mul(q.d, i % 2 ? 0.3 : -0.25)), U), L = cross(U, F);
    headOn(b, m, `hd${i}`, sum(q.c, mul(q.o, q.w * 0.5 + r * 1.1), mul(see, 3.2)), [F, L, U], r, COURT[(i * 2) % 5]);
  }
}

export const RWHEEL: Canvas = { w: 340, h: 300, ax: 170, ay: 220 };
/** Thrown straight at us or straight away it would be seen on its edge: there its round is turned so many degrees, that one always sees a wheel with a blade. */
const YAW: Partial<Record<WuSide, number>> = { toward: 42, away: 42 };
/** How far round the blade goes, from the scythe she lifted to the wheel: the three pictures between, then whole. */
export const RCURL = [0.3, 0.6, 0.85, 1] as const;
/** THE WHEEL: the grown scythe itself, whole, turning over and over the way she threw it; its blade drawn on round into the bright part of the ring, her dead along its
 * back. `turn`: degrees; `step`: 1 to 3; `curl`: 0 the scythe as she lifted it, 1 the wheel. */
export function paintRavenWheel(turn: number, side: WuSide, step = 3, curl = 1, c: Canvas = RWHEEL, rim: string | null = WU_RIM): Px {
  const b = new Solid7(), m = ravenStuffs(b), g = ravenGrowth(step), round = mix(g.round, 285, curl), R = mix(g.long / (g.round * D), 38, curl), hub: V3 = [0, 0, HAFT - R + 14], yaw = (YAW[side] ?? 0) * curl, way: V3 = [sin(turn) * cos(yaw), sin(turn) * sin(yaw), cos(turn)], blade: V3 = [cos(turn) * cos(yaw), cos(turn) * sin(yaw), -sin(turn)];
  const top = add(hub, mul(way, R * cos(16) + 2)), butt = add(top, mul(way, -HAFT));
  layScythe(b, m, { butt, top, way, blade }, step, 1, 0, { as: { long: R * round * D, wide: g.wide, round }, see: seenFrom(side) });
  return paint7(b, turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]), [], c.w, c.h, rim).px;
}
/** ONE BONE that flies (to the blade, out of a burst): 0 a long one, 1 a rib, 2 a splinter; turned over. */
export function paintRavenBone(kind: number, turn: number, c: Canvas = { w: 40, h: 40, ax: 20, ay: 20 }, rim: string | null = null): Px {
  const b = new Solid7(), m = courtStuffs(b), w = norm([cos(turn), sin(turn) * 0.6, sin(turn)]), u = sq([0.2, -0.4, 1], w), n = cross(w, u);
  if (kind === 0) { b.loft('bone', m.bone, along(([[-6, 1.4], [-3.4, 1.0], [3.4, 0.95], [6, 1.4]] as const).map(([x, r]) => ({ p: mul(w, x), x: r, y: r })), u, 6), { cap: [true, true] }); for (const s of [-1, 1]) b.ball('bonek', m.joint, mul(w, s * 6.8), mul(w, 1.6), mul(u, 1.8), mul(n, 1.6), 3, 6); }
  else if (kind === 1) b.loft('rib', m.bone, along([-1, -0.4, 0.2, 0.7, 1].map((t) => ({ p: add(mul(w, t * 7), mul(u, 3 * (1 - t * t))), x: 1.1 * (1.15 - 0.6 * Math.abs(t)), y: 0.8 })), n, 5), { cap: [true, true] });
  else { const P = (x: number, y: number, z = 0): V3 => sum(mul(w, x), mul(u, y), mul(n, z)); for (const s of [1, -1]) { b.quad('shard', m.bone, P(7.5, 0), P(-1, 1.6), P(-5.5, 1.1), P(-3, 0.1, s * 0.8), 0.05); b.quad('shard', m.joint, P(7.5, 0), P(-1, -1.3), P(-7, -1.0), P(-3, 0.1, s * 0.8), -0.04); } }
  void ring;
  return paint7(b, stage('front', c.ax, c.ay, c), [], c.w, c.h, rim).px;
}
