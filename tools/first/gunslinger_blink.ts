// HOW MANY DOTS BLINK: of one part in three pictures running, a tone that is there, gone and there again.   node --import tsx tools/first/gunslinger_blink.ts <stand|run|town> [side]
import { paintGunslinger } from '../../src/art/first/gunslinger';
import type { GfSide } from '../../src/art/first/gunslinger_bones';
import { GF_WAYS, play } from '../../src/art/first/gunslinger_ways';
const [name, side = 'frontL'] = process.argv.slice(2), all = play(GF_WAYS[name as keyof typeof GF_WAYS]).map((m) => paintGunslinger(m.s, m.q, side as GfSide, { hang: m.hang }).drawn), n = all.length, by = new Map<string, number>();
let blinks = 0, dots = 0;
for (let i = 0; i < n; i++) { const a = all[(i + n - 1) % n], b = all[i], c = all[(i + 1) % n]; for (let k = 0; k < b.part.length; k++) { const p = b.part[k]; if (p < 0) continue; dots++; if (a.part[k] === p && c.part[k] === p && a.tone[k] === c.tone[k] && b.tone[k] !== a.tone[k]) { blinks++; by.set(b.names[p], (by.get(b.names[p]) ?? 0) + 1); } } }
console.log(`${name} ${side}: ${(blinks / n).toFixed(1)} dots a picture blink, of ${(dots / n).toFixed(0)} (${((100 * blinks) / dots).toFixed(2)} of 100): ${[...by].sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(', ')}`);
