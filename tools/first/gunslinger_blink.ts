// HOW MANY DOTS BLINK: of one part in three pictures running, a tone that is there, gone and there again.   node --import tsx tools/first/gunslinger_blink.ts <stand|run|town> [side]
import { paintGunslinger } from '../../src/art/first/gunslinger';
import { calmed } from '../../src/art/first/gunslinger_paint';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
const [name, side = 'frontL'] = process.argv.slice(2), all = play(GF_WAYS[name as keyof typeof GF_WAYS]).map((m) => paintGunslinger(m.s, m.q, side as GfSide, { hang: m.hang }).drawn), n = all.length, by = new Map<string, number>();
let blinks = 0, dots = 0;
for (let i = 0; i < n; i++) { const a = all[(i + n - 1) % n], b = all[i], c = all[(i + 1) % n]; for (let k = 0; k < b.part.length; k++) { const p = b.part[k]; if (p < 0) continue; dots++; if (a.part[k] === p && c.part[k] === p && a.tone[k] === c.tone[k] && b.tone[k] !== a.tone[k]) { blinks++; by.set(b.names[p], (by.get(b.names[p]) ?? 0) + 1); } } }
console.log(`${name} ${side}: ${(blinks / n).toFixed(1)} dots a picture blink, of ${(dots / n).toFixed(0)} (${((100 * blinks) / dots).toFixed(2)} of 100): ${[...by].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(', ')}`);
// (and after `calmed`, as the bake lays them: colours counted)
const px = all.map((b, i) => calmed(all[(i + n - 1) % n], b, all[(i + 1) % n]).d); let left = 0;
for (let i = 0; i < n; i++) { const A = px[(i + n - 1) % n], M = px[i], Z = px[(i + 1) % n]; for (let k = 0; k < all[i].part.length; k++) { const p = all[i].part[k], q = k * 4; if (p < 0 || all[(i + n - 1) % n].part[k] !== p || all[(i + 1) % n].part[k] !== p) continue; const same = (x: ArrayLike<number>, y: ArrayLike<number>): boolean => x[q] === y[q] && x[q + 1] === y[q + 1] && x[q + 2] === y[q + 2]; if (same(A, Z) && !same(A, M)) left++; } }
console.log(`  calmed: ${(left / n).toFixed(1)} dots a picture`);
