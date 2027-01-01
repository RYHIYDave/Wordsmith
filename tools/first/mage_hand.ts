// THE MAGE'S LEFT HAND MEASURED, picture by picture, on her bones (so from all eight sides at once):   npx tsx tools/first/mage_hand.ts [lists, all if none] [--tell]
//   THE RULE (1 January 2027): it is ON THE STAFF or AT EASE, loosely closed near her hip; but for the pictures in which it casts (the Orb) and the open arm of her laugh (Nova). Outside the strike a free hand goes at
//   most a fifth of her height from one picture to the next, and never there and back. Measured from her left shoulder, in the room of her chest, so that she may turn and run. The rows are those the game shows
//   one after another (godot/scripts/first/film_mage.gd --part=tells).
import { add, cross, dot, len, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { staffOf } from '../../src/art/first/mage_bones';
import { MOVES } from '../../src/art/first/mage_more';
import { SLOW } from './mage_lists';
import { filmFor } from './mage_paint';

const H = 66.82, MOST = H / (process.env.MAGE_ARM ? 6 : 5), ARM = process.env.MAGE_ARM ?? '', tell = process.argv.includes('--tell'), only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const row = (name: string, a: number, b: number): [string, number][] => Array.from({ length: b - a + 1 }, (_, i) => [name, a + i]);
const last = (n: string): number => filmFor(n).length - 1, all = (n: string): [string, number][] => row(n, 0, last(n));
const ROWS: Record<string, [string, number][]> = {
  'the Wave, standing, four and then she stands': [...row('stand', 28, 29), ...row('tap1', 0, 26), ...row('tap2', 0, 26), ...row('tap3', 0, 26), ...row('tap1', 2, 27), ...all('tap1_home'), ...row('stand', 0, 2)],
  'two, and she stands': [...row('tap2', 0, 27), ...all('tap2_home'), ...row('stand', 0, 2)], 'three, and she stands': [...row('tap3', 0, 27), ...all('tap3_home'), ...row('stand', 0, 2)],
  ...Object.fromEntries([0, 1, 2, 3].map((w) => [`the Wave as she goes, way ${w}`, [1, 2, 3].flatMap((k) => [...row(`tap${k}_walk${w}`, k === 1 ? 2 : 0, 13), ...row('run_hold', 0, 14)])])),
  ...Object.fromEntries(['ball', 'spear'].map((n) => [`${n}, twice and then she stands`, [...row('stand', 28, 29), ...all(n), ...row(n, 2, last(n)), ...all(`${n}_home`), ...row('stand', 0, 2)]])),
  ...Object.fromEntries(['orb', 'nova'].map((n) => [n, [...row('stand', 28, 29), ...all(n), ...row('stand', 0, 2)]])),
  'the Orb as she goes': [...row('orb_walk0', 0, 19), ...row('run_hold', 0, 15)], 'the Ball as she goes': [...row('ball_walk0', 0, 13), ...row('run_hold', 0, 15)], 'the Spear as she goes': [...row('spear_walk0', 0, 14), ...row('run_hold', 0, 15)],
  'the Beam': [...row('stand', 28, 29), ...all('big_in'), ...all('big_on'), ...all('big_end'), ...row('stand', 0, 2)], 'the Beam as she goes': [...all('big_walk'), ...all('big_walk1'), ...all('big_walk3')],
  'she runs, and lets go': [...row('run_hold', 0, 7), ...row('run', 8, 15), ...row('run', 0, 15)], 'she stands': all('stand'), 'in town': [...all('town_stand')], 'she runs in town': all('town_run'),
  'her roll': [...row('stand', 29, 29), ...all('roll'), ...row('stand', 0, 2)], 'struck from before': [...all('struck_f'), ...row('stand', 0, 2)], 'struck from behind': [...all('struck_b'), ...row('stand', 0, 2)], 'she falls': all('fall'),
};
let bad = 0;
for (const [what, rows] of Object.entries(ROWS)) {
  if (only.length && !only.some((o) => what.includes(o))) continue;
  const P = rows.map(([n, i]) => {
    const F = filmFor(n), { s, more } = F[Math.min(F.length - 1, SLOW(n, i))] as { s: Parameters<typeof staffOf>[0] & Record<string, V3>; more: { slide: number; open: number; light: number } }, w = staffOf(s, more.slide), d = sub(s.handL, w.grip), off = len(sub(d, mul(w.way, dot(d, w.way))));
    const up = norm(sub(s.neck, s.ribs)), fwd = norm(sub(s.chest as unknown as V3, mul(up, dot(s.chest as unknown as V3, up)))), lf = norm(cross(up, fwd)), h = sub(s.handL, s.shoulderL), base = (n.replace(/_walk\d/, '')), hit = MOVES[n]?.hit;
    void lf; void fwd;
    // (her chest's own axes: up her spine, and across from shoulder to shoulder)
    const ac = norm(sub(sub(s.shoulderL, s.shoulderR), mul(up, dot(sub(s.shoulderL, s.shoulderR), up)))), fo = cross(ac, up);
    return { n, i, on: off < 2.5, off, p: [dot(h, fo), dot(h, ac), dot(h, up)] as V3, open: more.open, light: more.light, strike: hit !== undefined && i <= hit + 1, cast: ARM === 'A' && (/^(stand|run|tap\d_home)$/.test(n) || base === 'orb' || base === 'tap1' && i < 3) ? true : base === 'orb' ? i <= 10 : base === 'nova' ? i >= 11 && i <= 20 : false, town: n.startsWith('town') };
  });
  const said: string[] = [];
  let most = 0;
  P.forEach((q, k) => {
    const name = `${q.n} ${q.i}`;
    if (!q.on && !q.cast && !q.town && q.open > 0.15) said.push(`${name}: open ${q.open.toFixed(2)}`);
    if (!q.on && !q.cast && q.light > 0.1) said.push(`${name}: light in it`);
    if (!k) return;
    const b = P[k - 1], far = len(sub(q.p, b.p));
    // (on the staff with both pictures it goes as the staff goes)
    if (q.on && b.on) return;
    if (q.strike && b.strike) return;
    most = Math.max(most, far);
    if (far > MOST) said.push(`${name}: goes ${far.toFixed(1)} (most ${MOST.toFixed(1)})`);
    const c = P[k + 1];
    if (c && !(q.on && c.on)) { const u = sub(q.p, b.p), v = sub(c.p, q.p); if (len(u) > 4 && len(v) > 4 && dot(norm(u), norm(v)) < -0.3) said.push(`${name}: there and back`); }
  });
  // (let go and back again within a third of a second)
  for (let k = 1; k < P.length; k++) if (!P[k].on && P[k - 1].on) { let e = k; while (e < P.length && !P[e].on) e++; if (e < P.length && e - k < 10 && !P.slice(k, e).some((q) => q.cast)) said.push(`${P[k].n} ${P[k].i}: off the staff for ${e - k} pictures only`); }
  bad += said.length;
  console.log(`${said.length ? 'WRONG' : 'ok   '} ${what}: free hand at most ${most.toFixed(1)} a picture, ${(most / H).toFixed(2)} of her height${said.length ? `\n      ${said.join('\n      ')}` : ''}`);
  if (tell) console.log(P.map((q) => `${q.n} ${q.i} ${q.on ? 'ON ' : 'off'} ${q.off.toFixed(1)} [${q.p.map((v) => v.toFixed(0)).join(' ')}]`).join('\n'));
}
void add;
console.log(bad ? `${bad} WRONG` : 'ALL RIGHT');
