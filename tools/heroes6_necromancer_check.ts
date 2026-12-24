// THE NECROMANCER'S MOVES, CHECKED BY NUMBERS: npx tsx tools/heroes6_necromancer_check.ts [move,...]
import { MOVES, faults } from '../src/art/heroes6/necromancer_moves';
declare const process: { argv: string[] };
const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(MOVES);
let n = 0;
for (const look of ['plain', 'thorn', 'moon', 'spine'] as const) for (const m of want) for (const l of faults(m, look)) { console.log(look, l); n++; }
console.log(n ? `${n} FAULTS` : 'NOTHING WRONG');
