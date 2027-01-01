// THE MAGE'S ARM, A OR B: her pictures straight from the painter, nothing baked.   MAGE_ARM=A npx tsx tools/first/mage_arms.ts <folder>     (then the other; tools/first/mage_arms.py lays the two beside each other)
import { mkdirSync, writeFileSync } from 'node:fs';
import { RUN } from '../../src/art/first/mage_bones';
import { CANVAS, filmFor, paintedMage, strokeFor } from './mage_paint';
import type { Side } from './mage_paint';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
type Row = [string, number, Side];
const R: Row[] = [], put = (n: string, a: number, b: number, side: Side, each = 1): void => { for (let i = a; i <= b; i++) for (let k = 0; k < each; k++) R.push([n, i, side]); };
let stood = 0;
const stand = (pics: number, side: Side): void => { const n = filmFor('stand').length; for (let i = 0; i < pics; i++) R.push(['stand', Math.floor((stood++ / 30) * 12.5) % n, side]); };
const run = (pics: number, side: Side, from = 0): void => { const n = filmFor('run').length; for (let i = 0; i < pics; i++) R.push(['run', (from + i) % n, side]); };
// standing, turned to two sides; running, two sides; three Waves; the Orb; standing again
stand(45, 'toward'); stand(39, 'front'); run(30, 'side'); run(30, 'frontL', 30); stand(6, 'front'); stood = 0;
put('tap1', 0, 26, 'front'); put('tap2', 0, 26, 'front'); put('tap3', 0, 26, 'front'); put('tap3_home', 1, filmFor('tap3_home').length - 1, 'front'); stand(Math.max(0, 20 - filmFor('tap3_home').length), 'front'); stood = 0; put('orb', 0, filmFor('orb').length - 1, 'front'); stand(24, 'front');
const seen = new Map<string, number>(), at: number[] = [];
// (by list and side, so that what goes round is painted once)
const todo = [...new Set(R.map((r) => r.join(' ')))].sort();
for (const k of todo) {
  const [n, i, sd] = k.split(' '), s = paintedMage(n, Number(i), sd as Side), o = strokeFor(n, Number(i), sd as Side), d = Buffer.from(Uint8Array.from(s.d));
  seen.set(k, seen.size);
  writeFileSync(`${out}/${seen.size - 1}.rgba`, d);
  if (o) writeFileSync(`${out}/${seen.size - 1}.over`, Buffer.from(Uint8Array.from(o.d)));
}
for (const r of R) at.push(seen.get(r.join(' '))!);
writeFileSync(`${out}/rows.json`, JSON.stringify({ at, rows: R, canvas: CANVAS, pace: RUN.pace ?? 190 }));
console.log(out, R.length, 'pictures', (R.length / 30).toFixed(1), 's');
// the sheet: four sides, standing and running
const four: Side[] = ['front', 'toward', 'frontL', 'side'];
(['stand', 'run'] as const).forEach((n, r) => four.forEach((sd, c) => writeFileSync(`${out}/s${r}${c}.rgba`, Buffer.from(Uint8Array.from(paintedMage(n, n === 'stand' ? 4 : 3, sd).d)))));
writeFileSync(`${out}/sheet.json`, JSON.stringify({ four }));
