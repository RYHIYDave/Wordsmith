// HIM, painted at a picture of a move from one of his sides: the one place where the baker and the looks ask for his painter. What is loose on him (cloth, strips, mane) is stepped through the whole chain as he
// fights it, so that nothing jumps from one blow to the next: the second blow's cloth comes out of the first's, the third's out of the second's.
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { Loose } from '../../src/art/first/gladiator';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import type { Painted } from '../../src/art/first/gladiator_paint';
import { FPS, MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import type { Move } from '../../src/art/first/gladiator_moves';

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
