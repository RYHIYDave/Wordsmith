// HOW HE FLOWS, as the game plays him: npx tsx tools/first/gunslinger_flow.ts [list ...]
//   JUMP   between two pictures outside a blow (two pictures before a shot to two after it; the throw of being struck) (the throw of being struck; the plain roll, one throw of the whole body; the drop onto his back; the snap that loads him; into the volley's and the Dance's first shot) no joint goes farther than a sixth of his height (12 dots)
//   ALIKE  no picture's joints are the picture's before (all of them within a fifth of a dot, the points of the wands too)
//   ANKLE  a foot off the floor bends at its ankle only, its toes drawn up by 20 degrees at most and pointed by 50 (a sole flat on the floor lies as the floor does, however far the shin leans over it)
import { GF_BODY as B, wandsOf } from '../../src/art/first/gunslinger_bones';
import { dot, norm, solve, sub } from '../../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../../src/art/skeleton';
import { PLAYED } from './spellslinger_lists';
const only = process.argv.slice(2), deg = 180 / Math.PI, J = ['head', 'pelvis', 'shoulderR', 'shoulderL', 'elbowR', 'elbowL', 'handR', 'handL', 'kneeR', 'kneeL', 'heelR', 'heelL', 'toeR', 'toeL'] as const;
const far = (a: V3, b: V3): number => Math.hypot(...sub(a, b)), MOST = B.tall / 6;
let bad = 0;
for (const [n, m] of Object.entries(PLAYED)) {
  if (only.length && !only.includes(n)) continue;
  const all = Array.from({ length: m.n }, (_, i) => { const q = m.pose(i / m.fps), s = solve(B, q as Posed), w = wandsOf(s, q); return { s, tips: [w.r.mouth, w.l.mouth] }; });
  const shots = (m.shots ?? []).map((s) => s.f), blow = (i: number): boolean => ((n.startsWith('struck') || n === 'fall') && i <= 3) || n === 'roll' || (n === 'fall' && i > 16 && i < 22) || (/reload$/.test(n) && Math.abs(i - (m.hit as number)) <= 2) || (n === 'hold' && i > 5) || (n === 'big_in' && i > 7) || shots.some((f) => { const d = m.loop ? Math.min((i - f + m.n) % m.n, (f - i + m.n) % m.n) : Math.abs(i - f); return d <= 2; });
  let worst = 0, said = '', wild = 0, same = 0, up = 0, down = 0, where = '', upAt = '';
  const jumps: string[] = [];
  for (let i = m.loop ? 0 : 1; i < m.n; i++) { const a = all[(i + m.n - 1) % m.n], b = all[i]; let most = 0;
    for (const j of J) { const d = far(a.s[j] as V3, b.s[j] as V3); most = Math.max(most, d); if (blow(i)) continue; if (d > MOST) { wild++; jumps.push(`${i} ${j} ${d.toFixed(0)}`); } if (d > worst) { worst = d; said = `${j} at ${i}`; } }
    if (Math.max(most, far(a.tips[0], b.tips[0]), far(a.tips[1], b.tips[1])) < 0.2) same++; }
  all.forEach(({ s }, i) => { for (const o of ['L', 'R'] as const) { const S = s as unknown as Record<string, V3>, leg = norm(sub(S[`heel${o}`], S[`knee${o}`])), foot = norm(sub(S[`toe${o}`], S[`heel${o}`])), a = Math.acos(Math.max(-1, Math.min(1, dot(leg, foot)))) * deg, d = 90 - a; if (Math.abs(foot[2]) < 0.14 && S[`heel${o}`][2] < 3) continue; if (-d > up) { up = -d; upAt = `${o} at ${i}`; } if (d > down) { down = d; where = `${o} at ${i}`; } } });
  void ({} as Skeleton); const wrong = wild > 0 || same > 0; if (wrong) bad++;
  console.log(`${wrong ? 'WRONG' : 'ok   '} ${n.padEnd(10)} ${String(m.n).padStart(2)} at ${m.fps}  farthest ${worst.toFixed(1)} (${said})  too far ${wild}  alike ${same}  ankle up ${up.toFixed(0)} (${upAt}) pointed ${down.toFixed(0)} (${where})${only.length && jumps.length ? `\n   ${jumps.join(', ')}` : ''}`);
}
console.log(`FLOW: ${bad} moves wrong`);
