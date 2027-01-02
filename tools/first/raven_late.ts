// A TAP THAT COMES WHILE SHE IS STILL ON HER WAY HOME (FLOWS in godot/scripts/first/necromancer.gd is over by then, and out of the hold she is not wound up yet). No pictures of its own are painted for it: from every picture of each way home the way through pictures
// she has already is found here, back the way the blade came and into the next wind-up: as many pictures as that wind-up has, none of her joints farther than FAR dots from one to the next where that can be (MORE where it cannot), blade and cloak as even as can be.
//   npx tsx tools/first/raven_late.ts [<out.gd>]: writes godot/scripts/first/necromancer_late.gd and tells the farthest step of each way.
import { writeFileSync } from 'node:fs';
import { MOVES, boneAt, shotOf } from '../../src/art/first/raven_moves';
import { len, sub } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
/** (the wind-up's own last pictures, its deepest coil, are never left out: no blow is weaker for coming late) */
const FAR = 14, MORE = 18, COIL = 4, FLOWS = [[20, 38], [18, 32], [22, 29]] as const;
interface At { m: string; i: number; code: number; J: V3[]; S: V3[]; C: V3[] }
const at = (m: string, i: number, kind: number): At => { const s = boneAt(m, i), c = shotOf(m, i).around.hang.cape!; return { m, i, code: kind * 100 + i, J: [s.hip, s.neck, s.head, s.L.el, s.R.el, s.L.w, s.R.w, s.hem], S: [s.s.joint, s.s.tip], C: c.flatMap((l) => [l[3], l[6]]) }; };
const most = (a: V3[], b: V3[]): number => Math.max(...a.map((p, i) => len(sub(p, b[i])))), mean = (a: V3[], b: V3[]): number => a.reduce((x, p, i) => x + len(sub(p, b[i])), 0) / a.length;
const rows: string[] = [];
for (const n of [0, 1, 2]) {
  const own = `tap${n + 1}`, next = `tap${((n + 1) % 3) + 1}`, into = `in${((n + 1) % 3) + 1}`, hit = MOVES[next].hit!, from = FLOWS[n][1] + 1, last = MOVES[own].frames - 1;
  const all = [...Array.from({ length: last - 15 }, (_, k) => at(own, 16 + k, 0)), ...Array.from({ length: hit }, (_, k) => at(next, k, 1)), ...Array.from({ length: hit }, (_, k) => at(into, k, 2))], N = all.length;
  const step = (a: At, b: At): number => { const d = most(a.J, b.J); if (!(b.code === a.code + 1 && a.code >= 100 && a.code % 100 >= hit - COIL) && d > FAR) return d > MORE ? 1e9 : 60 * (d / FAR) ** 8; return (d / 9) ** 2 + (most(a.S, b.S) / 26) ** 2 + (most(a.S, b.S) / 48) ** 8 + (mean(a.C, b.C) / 9) ** 2 + (a === b ? 0.6 : 0); };
  const go = all.map((a) => all.map((b) => step(a, b)));
  // (from the end back: the dearest it costs to be wound up in so many more pictures)
  const ends = all.map((a) => (a.code === 100 + hit - COIL || a.code === 200 + hit - COIL ? 0 : 1e9)), cost = [ends], via: number[][] = [];
  const steps = hit - COIL + 1; for (let k = 1; k <= steps; k++) { const c: number[] = [], v: number[] = []; for (let a = 0; a < N; a++) { let b0 = 0, best = 1e9; for (let b = 0; b < N; b++) { const x = go[a][b] + cost[k - 1][b]; if (x < best) { best = x; b0 = b; } } c.push(best); v.push(b0); } cost.push(c); via.push(v); }
  const ways: number[][] = []; let worst = { d: 0, s: 0, c: 0, at: 0 }, none = 0, over = '';
  for (let i = from; i <= last; i++) {
    let a = all.findIndex((x) => x.code === i); if (cost[steps][a] >= 1e8) { none++; ways.push([]); continue; }
    const w: number[] = []; for (let k = steps; k >= 1; k--) { const b = via[k - 1][a], d = most(all[a].J, all[b].J), plain = all[b].code === all[a].code + 1 && all[a].code >= 100 && all[a].code % 100 >= hit - COIL; if (!plain) { if (d > FAR) over += `${i}:${d.toFixed(0)} `; if (d > worst.d) worst = { ...worst, d, at: i }; worst.s = Math.max(worst.s, most(all[a].S, all[b].S)); worst.c = Math.max(worst.c, mean(all[a].C, all[b].C)); } w.push(all[b].code); a = b; }
    for (let k = 1; k < COIL; k++) w.push(w[steps - 1] + k);
    ways.push(w);
  }
  console.log(`${own} without: ${ways.map((w, k) => (w.length ? '' : from + k)).filter(Boolean).join(' ')}; from ${from}: ${ways.length} ways, ${none} without; over ${FAR} dots: ${over || 'none'}; farthest joint ${worst.d.toFixed(1)} (from ${worst.at}), blade ${worst.s.toFixed(0)}, cloak ${worst.c.toFixed(1)}`); for (const k of [0, 5, 10, 14]) if (ways[k] && process.env.ALL) console.log('   ', from + k, ways[k].join(' '));
  rows.push(`\t{"from": ${from}, "ways": [${ways.map((w) => `[${w.join(', ')}]`).join(', ')}]},`);
}
writeFileSync(process.argv[2] ?? 'godot/scripts/first/necromancer_late.gd', `## Made by tools/first/raven_late.ts, not by hand: A TAP THAT COMES WHILE SHE IS STILL ON HER WAY HOME. For each of her three sweeps, from picture \`from\` of it on: the pictures from there into the next one's wind-up, one for each picture of that wind-up before its blow.\n## (0 to 99: a picture of the sweep she comes from; 100 on: of the next sweep's own list; 200 on: of its \`in\` list.)\nconst WAYS := [\n${rows.join('\n')}\n]\n`);
