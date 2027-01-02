// NEAR TWINS AMONG THE RUNES' SIGNS: each new meld's sign (src/art/runes_names.ts) held against every other sign, as large as each goes, in 24 and in 48 cells, shifted by up to
// a cell each way: how much of the two lies alike, light for light. node --import tsx tools/runes_twins.ts [from how much alike, .62] [cache.json] -> the pairs, likest first
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { NAMED } from '../src/art/runes_names';
import { signCells } from '../src/art/runes_carved';
import { RUNES } from '../src/art/runes_signs';
const [min = '.62', cache] = process.argv.slice(2), was: Record<string, [string, string, string]> = cache && existsSync(cache) ? JSON.parse(readFileSync(cache, 'utf8')) : {};
const keys = Object.keys(RUNES).filter((k) => !/2$/.test(k) || NAMED[k]), cells: Record<string, string[]> = {};
for (const k of keys) { const own = JSON.stringify([RUNES[k].parts.map((p) => [p.d, p.out]), RUNES[k].holes]); let c = was[k]; if (!c || c[0] !== own) c = was[k] = [own, signCells(k, 24).join(''), signCells(k, 48).join('')]; cells[k] = [c[1], c[2]]; }
if (cache) writeFileSync(cache, JSON.stringify(was));
const like = (a: string, b: string, n: number): number => { let best = 0; const w = n / 24;
  for (let dy = -w; dy <= w; dy += w) for (let dx = -w; dx <= w; dx += w) { let any = 0, same = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x + dx, v = y + dy, p = a[y * n + x], q = u < 0 || v < 0 || u >= n || v >= n ? '.' : b[v * n + u]; if (p === '.' && q === '.') continue; any++; same += p === q ? 1 : p !== '.' && q !== '.' ? 0.6 : 0; } best = Math.max(best, same / any); }
  return best; };
const out: [number, string, string][] = [], news = keys.filter((k) => NAMED[k]);
news.forEach((a) => keys.forEach((b) => { if (a === b || (NAMED[b] && a > b)) return; const s = like(cells[a][0], cells[b][0], 24); if (s < Number(min) - 0.06) return; out.push([(s + like(cells[a][1], cells[b][1], 48)) / 2, a, b]); }));
out.sort((p, q) => q[0] - p[0]); const far = out.filter((q) => q[0] >= Number(min));
console.log(news.length, 'new against', keys.length, 'signs;', far.length, `pairs ${min} alike and more`); for (const [s, a, b] of far.slice(0, 60)) console.log(s.toFixed(2), a, b, NAMED[b] ? '' : '(older)');
