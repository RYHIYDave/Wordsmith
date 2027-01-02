// THE CANNONEER: ARE HIS LEGS LONG ENOUGH, HIS HANDS WHERE THEY SHOULD BE, THE IRON OUT OF HIM?   npx tsx tools/first/cannoneer_feet.ts [move ...]   a line for every picture out of bounds
import { CF_BUILD, CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import { CF_BLOWS, gunIn, posed } from '../../src/art/first/cannoneer_moves';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
const only = process.argv.slice(2), all = { ...CF_MOVES, ...CF_BLOWS };
for (const [n, m] of Object.entries(all)) {
  if (only.length && !only.includes(n)) continue;
  const say: string[] = [];
  for (let f = 0; f <= m.n; f++) {
    const p = posed(m, f), q = p.q as unknown as Record<string, number>, o: string[] = [];
    for (const [S, k, e] of [['L', 'l', 1], ['R', 'r', -1]] as const) { const a = p.s[`ankle${S}`], d = Math.hypot(a[0] - q[`${k}fx`], a[1] - e * CF_BUILD.stance - q[`${k}fy`], a[2] - CF_BUILD.ankle - q[`${k}fz`]); if (d > 1 && !m.ground) o.push(`foot ${S} ${d.toFixed(0)}`); }
    // (both boots seen from every side: how far apart they are across the eye's line, at the worst of the eight)
    if (!m.ground && !/run|walk|town|big_lift|big_take|big_set|big_plant/.test(n)) { const a = p.s.ankleL, b = p.s.ankleR, x = a[0] - b[0], y = a[1] - b[1], w = Math.min(...[0, 45, 90, 135].map((d) => Math.abs(x * Math.sin((d * Math.PI) / 180) - y * Math.cos((d * Math.PI) / 180)))); if (w < 12 && a[2] < 14 && b[2] < 14) o.push(`boots ${w.toFixed(0)}`); }
    if (p.miss > 1.2) o.push(`hand ${p.miss.toFixed(1)}`);
    const g = gunIn(p); if (g.deep > 8) o.push(`iron ${g.deep.toFixed(0)} in ${['seat', 'belly', 'chest', 'head', 'thighL', 'thighR'][g.what]}`);
    const z = Math.min(gunAt(p.gun, CF_GUN.mouth)[2] - 9.6 * Math.hypot(p.gun.u[0], p.gun.u[1]), gunAt(p.gun, CF_GUN.butt)[2] - 2.6 * Math.hypot(p.gun.u[0], p.gun.u[1])); if (z < -0.6) o.push(`gun under the floor ${z.toFixed(0)}`);
    // (no hand of his waves: one that holds nothing stays below the top of his head)
    if (!m.ground) for (const S of ['L', 'R'] as const) { const up = p.s[`hand${S}`][2] - p.s.head[2] - 4; if (up > 0 && !p.rod && !p.keg) o.push(`hand ${S} over his head ${up.toFixed(0)}`); }
    // (a foot bends at the ankle alone, and no further than one does: toes up 20 degrees off square to the shin, pointed 50)
    for (const S of ['L', 'R'] as const) { const u = [0, 1, 2].map((i) => p.s[`knee${S}`][i] - p.s[`ankle${S}`][i]), t = [0, 1, 2].map((i) => p.s[`toe${S}`][i] - p.s[`heel${S}`][i]), a = (Math.acos((u[0] * t[0] + u[1] * t[1] + u[2] * t[2]) / Math.hypot(u[0], u[1], u[2]) / Math.hypot(t[0], t[1], t[2])) * 180) / Math.PI; if (a < 67 || a > 143) o.push(`ankle ${S} ${a.toFixed(0)}`); }
    if (o.length) say.push(`${f}: ${o.join(', ')}`);
  }
  console.log(`${n}${say.length ? `\n   ${say.join('\n   ')}` : ': good'}`);
}
