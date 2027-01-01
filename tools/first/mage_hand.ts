// THE MAGE'S LEFT HAND MEASURED, picture by picture, on her bones (so from all eight sides at once):   npx tsx tools/first/mage_hand.ts [lists, all if none] [--tell]
//   THE RULE (1 January 2027, the owner's pick of two): it is ON THE STAFF, or it carries THE LIGHT before her, the palm up, its fingers together; between the two it goes one calm way, the light out. Outside the strike a
//   free hand goes at most a sixth of her height from one picture to the next, and never there and back; the light is never behind her chest. Measured from her left shoulder, in the room of her chest, so that she may
//   turn and run; or from her hips on the floor, the less of the two (a hand that stays where it is while her chest turns behind it is still). The rows are those the game shows one after another (godot/scripts/first/mage.gd).
import { add, cross, dot, len, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { staffOf } from '../../src/art/first/mage_bones';
import { MOVES } from '../../src/art/first/mage_more';
import { SLOW } from './mage_lists';
import { filmFor } from './mage_paint';

const H = 66.82, MOST = H / 6, tell = process.argv.includes('--tell'), only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const row = (name: string, a: number, b: number): [string, number][] => Array.from({ length: b - a + 1 }, (_, i) => [name, a + i]);
const last = (n: string): number => filmFor(n).length - 1, all = (n: string): [string, number][] => row(n, 0, last(n));
const home = (n: string): [string, number][] => [...all(`${n}_home`), ...row('stand', 0, 2)], W4 = [0, 1, 2, 3], again = (n: string, w = '', till = 3): [string, number][] => [...row(`${n}_next${w}`, 2, till)], stand = row('stand', 28, 29), run = row('run', 12, 15);
const ROWS: Record<string, [string, number][]> = {
  'the Wave, standing, four and then she stands': [...stand, ...row('tap1', 0, 26), ...row('tap2', 0, 26), ...row('tap3', 0, 26), ...again('tap1'), ...row('tap1', 4, 27), ...home('tap1')],
  'two, and she stands': [...row('tap2', 0, 27), ...home('tap2')], 'three, and she stands': [...row('tap3', 0, 27), ...home('tap3')],
  ...Object.fromEntries(W4.map((w) => [`she runs, and the Wave as she goes, way ${w}, four, and runs on`, [...run, ...row(`tap1_walk${w}`, 0, 13), ...row(`tap2_walk${w}`, 0, 13), ...row(`tap3_walk${w}`, 0, 13), ...again('tap1', `_walk${w}`), ...row(`tap1_walk${w}`, 4, 13), ...all('run_hold'), ...all('run_off'), ...row('run', 0, 15)]])),
  ...Object.fromEntries([1, 2, 3].map((k) => [`she stops after Wave ${k} as she goes`, [...row(`tap${k}_walk0`, 4, 13), ...home(`tap${k}`)]])),
  ...Object.fromEntries(['ball', 'spear'].flatMap((n) => [[`${n}, twice and then she stands`, [...stand, ...all(n), ...again(n), ...row(n, 4, last(n)), ...home(n)]], [`${n} as she goes, twice, and she runs on`, [...run, ...all(`${n}_walk0`), ...again(n, '_walk0'), ...row(`${n}_walk0`, 4, last(`${n}_walk0`)), ...row('run_hold', 0, 15)]], [`${n} as she goes, and she stops`, [...all(`${n}_walk0`), ...home(n)]]])),
  ...Object.fromEntries(['orb', 'nova'].map((n) => [n, [...stand, ...all(n), ...row('stand', 0, 2)]])),
  'the Orb as she goes': [...run, ...row('orb_walk0', 0, 19), ...row('run_hold', 0, 15)], 'the Orb as she goes, and she stops': [...row('orb_walk0', 0, 19), ...row('orb', 20, 30), ...row('stand', 0, 2)], 'she runs with both hands on it, and stops': [...all('run_hold'), ...row('orb', 22, 30), ...row('stand', 0, 2)],
  'the Beam': [...stand, ...all('big_in'), ...all('big_on'), ...all('big_end'), ...row('stand', 0, 2)], 'the Beam as she goes': [...all('big_walk'), ...all('big_walk1'), ...all('big_walk3')],
  ...Object.fromEntries([1, 2, 3].map((k) => [`hard on Wave ${k}: the Orb, a Wave, the Nova`, [...row(`tap${k}`, 20, 24), ...again('orb', '', 6), ...row('orb', 7, 13), ...again('tap1'), ...row('tap1', 4, 27), ...row('tap1_home', 1, 4), ...row('nova', 2, 30)]])),
  ...Object.fromEntries([1, 2, 3].map((k) => [`hard on Wave ${k}: the Beam`, [...row(`tap${k}`, 20, 24), ...again('big_in', '', 4), ...row('big_in', 5, 10)]])),
  'hard on each other as she goes': [...all('run_hold'), ...again('orb', '_walk0', 6), ...row('orb_walk0', 7, 14), ...again('tap1', '_walk0'), ...row('tap1_walk0', 4, 13), ...row('run_hold', 0, 7), ...row('nova', 2, 18)], 'from a run into the Beam': [...row('run_hold', 0, 7), ...again('big_in', '', 4), ...row('big_in', 5, 10)],
  'she stands, runs, stands': [...all('stand'), ...all('run'), ...row('stand', 0, 2)], 'in town': [...all('town_stand'), ...all('town_run'), ...row('town_stand', 0, 2)],
  'her roll': [...stand, ...all('roll'), ...row('stand', 0, 2)], 'struck from before': [...stand, ...all('struck_f'), ...row('stand', 0, 2)], 'struck from behind': [...stand, ...all('struck_b'), ...row('stand', 0, 2)], 'she falls': [...stand, ...all('fall')],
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
    return { n, i, on: off < 2.5, off, p: [dot(h, fo), dot(h, ac), dot(h, up)] as V3, open: more.open, light: more.light, strike: hit !== undefined && i <= hit + 1, at: sub(s.handL, [s.pelvis[0], s.pelvis[1], 0]), before: s.handL[0] - s.chest[0] };
  });
  const said: string[] = [];
  let most = 0;
  P.forEach((q, k) => {
    const name = `${q.n} ${q.i}`;
    if (!q.strike && q.light > 0.1 && (q.on || q.before < 3)) said.push(`${name}: the light is not before her (${q.before.toFixed(1)})`);
    if (q.open > 0.55) said.push(`${name}: fingers spread ${q.open.toFixed(2)}`);
    if (!k) return;
    const b = P[k - 1], far = Math.min(len(sub(q.p, b.p)), len(sub(q.at, b.at)));
    // (on the staff with both pictures it goes as the staff goes)
    if (q.on && b.on) return;
    if (q.strike && b.strike) return;
    most = Math.max(most, far);
    if (far > MOST) said.push(`${name}: goes ${far.toFixed(1)} (most ${MOST.toFixed(1)})`);
    const c = P[k + 1];
    if (c && !(q.on && c.on)) { const u = sub(q.p, b.p), v = sub(c.p, q.p); if (len(u) > 4 && len(v) > 4 && dot(norm(u), norm(v)) < -0.3) said.push(`${name}: there and back`); }
  });
  // (let go and back again within a third of a second)
  for (let k = 1; k < P.length; k++) if (!P[k].on && P[k - 1].on) { let e = k; while (e < P.length && !P[e].on) e++; if (e < P.length && e - k < 10 && !P.slice(k, e).some((q) => q.light > 0.1 || q.strike)) said.push(`${P[k].n} ${P[k].i}: off the staff for ${e - k} pictures only`); }
  bad += said.length;
  console.log(`${said.length ? 'WRONG' : 'ok   '} ${what}: free hand at most ${most.toFixed(1)} a picture, ${(most / H).toFixed(2)} of her height${said.length ? `\n      ${said.join('\n      ')}` : ''}`);
  if (tell) console.log(P.map((q) => `${q.n} ${q.i} ${q.on ? 'ON ' : 'off'} ${q.off.toFixed(1)} [${q.p.map((v) => v.toFixed(0)).join(' ')}]`).join('\n'));
}
void add;
console.log(bad ? `${bad} WRONG` : 'ALL RIGHT');
