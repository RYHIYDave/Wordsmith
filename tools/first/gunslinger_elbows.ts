// HIS ELBOWS IN EVERY PICTURE: npx tsx tools/first/gunslinger_elbows.ts [move ...]     how far each is bent (degrees, 0 locked); a shot's own picture marked *; the longest run of pictures an arm is the same straight line
import { GF_BODY as B } from '../../src/art/first/gunslinger_bones';
import { GF_ALL } from '../../src/art/first/gunslinger_more';
import { dot, norm, solve, sub } from '../../src/art/skeleton';
import type { Posed, V3 } from '../../src/art/skeleton';
const only = process.argv.slice(2), bent = (s: V3, e: V3, h: V3): number => (Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(e, s)), norm(sub(h, e)))))) * 180) / Math.PI;
let bad = 0;
for (const [n, m] of Object.entries(GF_ALL)) {
  if ((only.length && !only.includes(n)) || n === 'town' || n === 'town_run') continue;
  const all = Array.from({ length: m.n }, (_, i) => { const s = solve(B, m.pose(i / m.fps) as Posed); return { r: bent(s.shoulderR, s.elbowR, s.handR), l: bent(s.shoulderL, s.elbowL, s.handL) }; });
  for (const a of ['r', 'l'] as const) {
    let run = 0, most = 0; for (const q of all) { run = q[a] < 16 ? run + 1 : 0; most = Math.max(most, run); }
    const shots = (m.shots ?? []).filter((s) => s.hand === a || s.hand === 'both').map((s) => s.f), at = shots.map((f) => all[f][a]);
    if (most > 2 || at.some((v) => v < 9 || v > 16)) bad++;
    console.log(`${n.padEnd(10)} ${a}  least ${Math.min(...all.map((q) => q[a])).toFixed(0)}  most ${Math.max(...all.map((q) => q[a])).toFixed(0)}  straight ${most} long${at.length ? `  at its shots ${at.map((v) => v.toFixed(0)).join(' ')}` : ''}${only.length ? `\n   ${all.map((q, i) => q[a].toFixed(0) + (shots.includes(i) ? '*' : '')).join(' ')}` : ''}`);
  }
}
console.log(`ELBOWS: ${bad} arms wrong (straight for more than two pictures, or not bent by 9 to 16 at a shot)`);
