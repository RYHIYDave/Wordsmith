// HE FLOWS, MEASURED (the order of 1 January 2027: “Too jumpy”, “Too stiff”): between two pictures outside the blow no joint moves further than a sixth of his height; the way of hand and weapon has no corner; no two
// pictures alike.   npx tsx tools/first/gladiator_flow.ts [move ...] [all]      (all: every picture's worst joint)
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { poseAt } from '../../src/art/first/gladiator_keys';
import type { Move } from '../../src/art/first/gladiator_keys';
import { GF_BODY } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { dot, len, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const JOINTS = ['pelvis', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR'] as const;
const H = GF_BODY.tall, args = process.argv.slice(2), all = args.includes('all'), names = args.filter((a) => a !== 'all'), r1 = (v: number): string => (v / H).toFixed(3);
const say = (name: string, m: Move): void => {
  const hits = m.order ?? (m.hit === undefined ? [] : [m.hit]), ps = Array.from({ length: m.n + 1 }, (_, i) => poseAt(m, i));
  const blow = (i: number): boolean => hits.some((h) => i > h - 2 && i <= h + 1); // (the step that ends in picture i)
  let most = 0, where = '', over: string[] = [], corners: string[] = [], alike: number[] = [];
  const ways: Record<string, (p: GfPosed) => V3 | undefined> = { 'right hand': (p) => p.s.handR, 'left hand': (p) => p.s.handL, 'right point': (p) => p.swords.find((w) => w.hand === 'R')?.tip, 'left point': (p) => p.swords.find((w) => w.hand === 'L')?.tip, shield: (p) => p.shield?.c };
  for (let i = 1; i <= m.n; i++) {
    const d = JOINTS.map((j) => [j, len(sub(ps[i].s[j], ps[i - 1].s[j]))] as const).sort((a, b) => b[1] - a[1]);
    if (all) console.log(`  ${i}${blow(i) ? ' blow' : ''}: ${d.slice(0, 4).map(([j, v]) => `${j} ${r1(v)}`).join(', ')}`);
    if (d[0][1] < 0.22) alike.push(i);
    if (blow(i)) continue;
    if (d[0][1] > most) { most = d[0][1]; where = `${d[0][0]} at ${i}`; }
    if (d[0][1] > H / 6) over.push(`${i} ${d[0][0]} ${r1(d[0][1])}`);
  }
  for (const [n, f] of Object.entries(ways)) for (let i = 2; i <= m.n; i++) {
    const a = f(ps[i - 2]), b = f(ps[i - 1]), c = f(ps[i]);
    if (!a || !b || !c || blow(i) || blow(i - 1)) continue;
    const u = sub(b, a), v = sub(c, b), lu = len(u), lv = len(v);
    if (Math.min(lu, lv) < 0.035 * H) continue;
    const g = (Math.acos(Math.max(-1, Math.min(1, dot(u, v) / lu / lv))) * 180) / Math.PI;
    if (g > 60) corners.push(`${i - 1} ${n} ${Math.round(g)}`);
  }
  console.log(`${name}: ${m.n + 1} pictures; furthest ${r1(most)} of his height (${where}), may be 0.167${over.length ? `; OVER at ${over.join(', ')}` : ''}; corners: ${corners.join(', ') || 'none'}; alike: ${alike.join(', ') || 'none'}`);
};
const ALL: Record<string, Move> = { ...MOVES, ...CROWD };
for (const n of names.length ? names : Object.keys(CROWD)) say(n, ALL[n]);
