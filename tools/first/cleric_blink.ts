// DO HER PLANES BLINK AS SHE BREATHES? Every dot that belongs to the same part in three pictures running and has one tone, another, and the first again.   npx tsx tools/first/cleric_blink.ts [move] [step] [sides]
import { CF_SIDES, paintCleric } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { CF_STANDING, frameOf } from '../../src/art/first/cleric_stand';
const [name = 'stand', step = '3', sides = '8'] = process.argv.slice(2), m = CF_STANDING[name], N = m.frames / Number(step);
for (const side of (sides === '8' ? CF_SIDES : sides.split(',')) as CfSide[]) {
  const P = Array.from({ length: N }, (_, i) => { const { s, around } = frameOf(m, i * Number(step)); return paintCleric(s, side, around).drawn; }), by = new Map<string, number>();
  let blink = 0, dots = 0;
  for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N], c = P[(i + 2) % N]; for (let k = 0; k < a.part.length; k++) { const p = a.part[k]; if (p < 0) continue; dots++; if (b.part[k] !== p || c.part[k] !== p || a.tone[k] !== c.tone[k] || a.tone[k] === b.tone[k]) continue; blink++; by.set(a.names[p], (by.get(a.names[p]) ?? 0) + 1); } }
  console.log(`${side.padEnd(7)} ${((100 * blink) / dots).toFixed(2)} of 100 dots blink   ${[...by].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([n, c]) => `${n} ${(c / N).toFixed(1)}`).join(', ')}`);
}
