// HIM, painted at a picture of a move from one of his sides: the one place where the baker and the looks ask for his painter. What is loose on him (cloth, strips, mane) is stepped through the whole chain as he
// fights it, so that nothing jumps from one blow to the next: the second blow's cloth comes out of the first's, the third's out of the second's.
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { GfAround, Loose } from '../../src/art/first/gladiator';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import type { Painted } from '../../src/art/first/gladiator_paint';
import { FPS, MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import type { Move } from '../../src/art/first/gladiator_moves';
import { CROWD, RUN_FROM, WORN } from '../../src/art/first/gladiator_crowd';
import { gfPosed } from '../../src/art/first/gladiator_bones';
import { GF_RUN, GF_STAND, GF_STRIDE } from '../../src/art/first/gladiator_gait';
import { GF_RUN_TWO } from '../../src/art/first/gladiator_life';
import type { V3 } from '../../src/art/skeleton';

/** What comes before a move, picture for picture. */
const BEFORE: Record<string, string[]> = { tap2: ['tap1'], tap3: ['tap1', 'tap2'], tap4: ['tap1', 'tap2', 'tap3'], tap1_home: ['tap1'], tap2_home: ['tap1', 'tap2'], tap3_home: ['tap1', 'tap2', 'tap3'] };
for (const [n, b] of Object.entries(BEFORE)) BEFORE[`two_${n}`] = b.map((x) => `two_${x}`);
const LOOSE = new Map<string, Loose[]>();
export function looseOf(name: string): Loose[] {
  const have = LOOSE.get(name);
  if (have) return have;
  const m = MOVES[name], out: Loose[] = [], go = m.stride ? (m.stride * 39.2) / (m.n / FPS) : 0, wind = [-go, 0, 0] as const;
  const first = (BEFORE[name] ?? [])[0] ?? name, l = new GfLoose(poseAt(MOVES[first], 0));
  if (m.loop) {
    // (round and round until it goes round as it came)
    l.settle(wind, 0.4);
    for (let r = 0; r < 3; r++) for (let f = 0; f < m.n; f++) { l.to(poseAt(m, f), 1 / FPS, wind); if (r === 2) out.push(l.now()); }
  } else {
    for (const b of BEFORE[name] ?? []) for (let f = 1; f < MOVES[b].n; f++) l.to(poseAt(MOVES[b], f), 1 / FPS);
    for (let f = 0; f <= m.n; f++) { l.to(poseAt(m, f), 1 / FPS); out.push(l.now()); }
  }
  LOOSE.set(name, out);
  return out;
}
/** The glints behind the grille flare as a blow lands. */
const eyesOf = (m: Move, f: number): number => (m.hit === undefined ? 1 : f >= m.hit - 1 && f <= m.hit + 2 ? 1.6 : 1);
export function him(m: Move, f: number, side: GfSide, no?: readonly string[]): Painted {
  const name = Object.keys(MOVES).find((k) => MOVES[k] === m) as string;
  return paintGladiator(poseAt(m, f), side, { loose: looseOf(name)[f], eyes: eyesOf(m, f), no }).drawn;
}
/** One of his moves with what the crowd gives him (src/art/first/gladiator_crowd.ts). What is loose on him goes on from what he did before: a piece of a chain has the cloth of the whole chain, a catch in the middle of a blow that of the
 * chain up to there, his way home that of the blow. */
const CLOTH = new Map<Move, Loose[]>(), PLACE: Record<string, number> = { tap1: 0, tap3: 2 };
export function clothOf(name: string, f: number): Loose {
  const m = CROWD[name] ?? MOVES[name], whole = m.of ?? m, two = name.startsWith('two_'), chain = CROWD[two ? 'two_chain' : 'chain'], hits = chain.order as readonly number[];
  let c = CLOTH.get(whole);
  if (!c) {
    const q = /(tap[13])_catch/.exec(name)?.[1], h = /tap(\d)_home/.exec(name)?.[1], to = m.of ? 0 : q ? hits[PLACE[q]] - 8 : h ? hits[Number(h) - 1] + 10 : 0;
    const run = /run_catch/.test(name) ? (two ? GF_RUN_TWO : GF_RUN) : null, l = new GfLoose(run ? gfPosed(run.at(0), two ? 'two' : 'shield') : poseAt(to ? chain : whole, 0), true);
    // (in a run it streams behind him already, and goes on so)
    const from = /_chain$/.test(name) ? RUN_FROM.R : RUN_FROM.L, wind = (i: number): V3 => (run ? run.wind(i % GF_STRIDE) : [0, 0, 0]);
    if (run) { l.settle(run.wind(0), 0.8); for (let i = 1; i <= GF_STRIDE * 2 + from; i++) l.to(gfPosed(run.at(i % GF_STRIDE), two ? 'two' : 'shield'), 1 / FPS, wind(i)); }
    for (let i = 1; i < to; i++) l.to(poseAt(chain, i), 1 / FPS);
    if (to) l.to(poseAt(whole, 0), 1 / FPS);
    c = [l.now()]; for (let i = 1; i <= whole.n; i++) c.push((run ? l.to(poseAt(whole, i), 1 / FPS, wind(from + i)) : l.to(poseAt(whole, i), 1 / FPS)).now()); CLOTH.set(whole, c);
  }
  return c[Math.round(f + (m.from ?? 0))];
}
export function crowdHim(name: string, f: number, side: GfSide, no?: readonly string[], canvas?: GfAround['canvas']): Painted {
  return paintGladiator(poseAt(CROWD[name] ?? MOVES[name], f), side, { loose: clothOf(name, f), eyes: 1, no, canvas }).drawn;
}
/** He stands and wears one of them: `what` trident, net or chain, or two_trident .. with two swords. */
export function wornHim(what: string, side: GfSide, no?: readonly string[]): Painted {
  const two = what.startsWith('two_'), p = gfPosed(GF_STAND.at(0), two ? 'two' : 'shield');
  return paintGladiator({ ...p, arena: [WORN[what.replace('two_', '')](p)] }, side, { no }).drawn;
}
export { REST } from '../../src/art/first/gladiator_moves';
export const gfRest = gfPosed;
