// THE TURNS: how far what strikes goes in each picture, dots, round the blow (no picture of a turn slower than the one before the hit).   npx tsx tools/first/gladiator_turns.ts
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { len, sub } from '../../src/art/skeleton';
for (const [n, from, to] of [['hold', 4, 12], ['big_go', 0, 7], ['two_hold', 7, 37]] as const) console.log(n, Array.from({ length: to - from }, (_, i) => { const at = (f: number) => { const p = poseAt(MOVES[n], f); return n === 'big_go' ? p.shield?.c ?? p.s.handL : p.swords[0].tip; }; return `${from + i + 1}:${Math.round(len(sub(at(from + i + 1), at(from + i))))}`; }).join(' '));
