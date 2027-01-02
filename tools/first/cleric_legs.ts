// ARE BOTH HER LEGS SEEN: dots of each leg (knee, shin, boot) in every picture of a blow, from the front left and the front right.   npx tsx tools/first/cleric_legs.ts tap1 tap2 ...
import type { CfSide } from '../../src/art/first/cleric';
import { frame } from '../../src/art/first/cleric_frames';
import { MOVES } from '../../src/art/first/cleric_blows';
if (process.env.NAMES) console.log(frame('tap1', 10, 'side').drawn.names.join(' '));
for (const n of process.argv.slice(2)) for (const sd of ['frontL', 'front'] as CfSide[]) {
  const r = [0, 2, 4, 6, 8, 9, 10, 11, 12, 14, 16, 20, 26, 32].filter((i) => i < MOVES[n].frames).map((i) => { const { drawn } = frame(n, i, sd); let l = 0, q = 0; for (let k = 0; k < drawn.part.length; k++) { const a = drawn.part[k] < 0 ? '' : drawn.names[drawn.part[k]]; if (/^(boot|shin|greave|knee|poleyn|sabaton|thigh|cuisse|toe|heel|sole|foot|ankle).*L/i.test(a)) l++; else if (/^(boot|shin|greave|knee|poleyn|sabaton|thigh|cuisse|toe|heel|sole|foot|ankle).*R/i.test(a)) q++; } return `${i}:${l}/${q}`; });
  console.log(`${n.padEnd(8)} ${sd.padEnd(6)} left/right  ${r.join('  ')}`);
}
