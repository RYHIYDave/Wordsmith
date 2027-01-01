// HIM, painted at a picture of a move from one of his sides: the one place where the baker and the looks ask for his painter. What is loose on him (cloth, strips, mane) is stepped through the whole chain as he
// fights it, so that nothing jumps from one blow to the next: the second blow's cloth comes out of the first's, the third's out of the second's.
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { GfAround, Loose } from '../../src/art/first/gladiator';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import type { Painted } from '../../src/art/first/gladiator_paint';
import { FPS, MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import type { Move } from '../../src/art/first/gladiator_moves';
import { CROWD, WORN } from '../../src/art/first/gladiator_crowd';
import { gfPosed } from '../../src/art/first/gladiator_bones';
import { GF_STAND } from '../../src/art/first/gladiator_gait';

/** What comes before a move, picture for picture. */
const BEFORE: Record<string, string[]> = { tap2: ['tap1'], tap3: ['tap1', 'tap2'], tap4: ['tap1', 'tap2', 'tap3'], tap1_home: ['tap1'], tap2_home: ['tap1', 'tap2'], tap3_home: ['tap1', 'tap2', 'tap3'] };
for (const [n, b] of Object.entries(BEFORE)) BEFORE[`two_${n}`] = b.map((x) => `two_${x}`);
const LOOSE = new Map<string, Loose[]>();
function looseOf(name: string): Loose[] {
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
/** One of his moves with what the crowd gives him (src/art/first/gladiator_crowd.ts); a piece of a chain has the cloth of the whole chain. */
const CLOTH = new Map<Move, Loose[]>();
export function crowdHim(name: string, f: number, side: GfSide, no?: readonly string[], canvas?: GfAround['canvas']): Painted {
  const m = CROWD[name] ?? MOVES[name], whole = m.of ?? m, g = f + (m.from ?? 0);
  let c = CLOTH.get(whole);
  if (!c) { const l = new GfLoose(poseAt(whole, 0), true); c = [l.now()]; for (let i = 1; i <= whole.n; i++) c.push(l.to(poseAt(whole, i), 1 / FPS).now()); CLOTH.set(whole, c); }
  return paintGladiator(poseAt(m, f), side, { loose: c[Math.round(g)], eyes: 1, no, canvas }).drawn;
}
/** He stands and wears one of them: `what` trident, net or chain, or two_trident .. with two swords. */
export function wornHim(what: string, side: GfSide, no?: readonly string[]): Painted {
  const two = what.startsWith('two_'), p = gfPosed(GF_STAND.at(0), two ? 'two' : 'shield');
  return paintGladiator({ ...p, arena: [WORN[what.replace('two_', '')](p)] }, side, { no }).drawn;
}
export { REST } from '../../src/art/first/gladiator_moves';
export const gfRest = gfPosed;
