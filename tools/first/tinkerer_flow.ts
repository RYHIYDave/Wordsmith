// DOES SHE FLOW: the farthest any joint of hers goes between two pictures, by move, in shares of her height (a sixth at most outside the blow itself); the joins between moves the same way; two pictures alike; a foot under
// the floor, a hand in her head. And the card of her fling (docs/art/ATTACK_STANDARD.md 4.3).     npx tsx tools/first/tinkerer_flow.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { TF_BODY as B, TF_WRENCH } from '../../src/art/first/tinkerer_bones';
import { DEEDS, enters, shown } from '../../src/art/first/tinkerer_deeds';
import { tfCam } from '../../src/art/first/tinkerer';
import { add, mul, sub } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
const J = ['pelvis', 'neck', 'head', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'heelL', 'heelR', 'toeL', 'toeR'] as const, H = B.tall;
const far = (a: Skeleton, b: Skeleton, runs = false): [number, string] => J.filter((j) => !runs || !/heel|toe|knee/.test(j)).map((j): [number, string] => [Math.hypot(...sub(a[j] as V3, b[j] as V3)) / H, j]).sort((x, y) => y[0] - x[0])[0];
const tell = (v: [number, string]): string => `${v[0].toFixed(3)} ${v[1]}`;
for (const [n, d] of Object.entries(DEEDS)) {
  const P = shown(n), steps = P.slice(1).map((p, i) => [far(P[i].s, p.s, d.runs), i + 1] as const), blow = (i: number): boolean => n === 'roll' || n === 'sv_kick' || (d.hit !== undefined && i >= d.hit - 1 && i <= d.hit + 1), worst = steps.filter(([, i]) => !blow(i)).sort((a, b) => b[0][0] - a[0][0])[0], in_ = steps.filter(([, i]) => blow(i)).sort((a, b) => b[0][0] - a[0][0])[0], still = steps.filter(([v]) => v[0] < 0.002).map(([, i]) => i), low = P.flatMap((p, i) => (['handL', 'handR', 'kneeL', 'kneeR', 'heelL', 'heelR', 'toeL', 'toeR'] as const).filter((j) => (p.s[j] as V3)[2] < -0.6).map((j) => `${i}${j}${(p.s[j] as V3)[2].toFixed(0)}`));
  if (n === 'sv_kick') console.log(steps.map(([v, i]) => `${i}:${v[0].toFixed(2)}${v[1]}`).join(' ')); console.log(`${n}: ${worst ? `${tell(worst[0])} at ${worst[1]}${worst[0][0] > 1 / 6 ? '  TOO FAR' : ''}` : ''}${in_ ? `; the blow ${tell(in_[0])}` : ''}${still.length ? `; alike ${still}` : ''}${low.length ? `; under the floor ${low.slice(0, 6)}` : ''}`);
}
const S = (n: string, i: number): Skeleton => shown(n).at(i)!.s;
for (const [a, i, b, j] of [['stand', 0, 'tap1', 0], ['tap1', -1, 'stand', 0], ['tap1', 17, 'tap2', 0], ['stand', 0, 'hold', 0], ['hold', -1, 'stand', 0], ['stand', 0, 'sv_in', 0], ['sv_in', -1, 'sv_aim', 0], ['sv_aim', 0, 'sv_kick', 0], ['sv_kick', -1, 'sv_out', 0], ['sv_kick', 8, 'sv_out', 0], ['sv_kick', 6, 'sv_out', 0], ['sv_out', -1, 'stand', 0], ['roll', -1, 'stand', 0], ['stand', 0, 'run_in', 0], ['run_in', -1, 'run', 5], ['run', 4, 'run_out1', 0], ['run_out1', -1, 'stand', 0], ['run', 0, 'tap1_walk0', 0], ['run', 8, 'tap3_walk0', 0], ['tap1_walk0', -1, 'run', 13], ['sv_aim', 0, 'sv_go0', 0]] as const) { const v = far(S(a, i), S(b, j), /run|walk|go/.test(a + b)); console.log(`join ${a} ${i} -> ${b} ${j}: ${tell(v)}${v[0] > 1 / 6 ? '  TOO FAR' : ''}`); }
const cam = tfCam('side'), at = (p: V3): [number, number] => { const q = cam.at(p), o = cam.at([0, 0, 0]); return [Math.round((q[0] - o[0]) * 50) / 100, Math.round((q[1] - o[1]) * 50) / 100]; }, dir = 'docs/audit/2027-01-01/tinkerer/force'; mkdirSync(dir, { recursive: true });
const P = shown('tap1'), weapon = P.map((p) => at(p.s.handL)), chest = P.map((p) => at(mul(add(p.s.ribs, p.s.neck), 0.5)));
writeFileSync(`${dir}/tap1.json`, JSON.stringify({ move: "the Tinkerer's Fling", class: 'NEW', kind: 'shot', whose: 'hero', made: 'new', view: 'facing the right of the screen, due east (her side `side`)', points: 'from the sculpt: tools/first/tinkerer_flow.ts', H: H / 2, struckH: 35, gameHitFrame: 11, beats: { start: 0, contact: 11, end: P.length - 1 }, endsOn: 'through', weapon, chest, target: [60, -16], fx: { smear: 0, burst: 0, hold: 0, kick: 0, rocked: 0, flash: false } }));
void TF_WRENCH;
const E = enters('tap1', 17); console.log('taps again:', E.map(([l, i], k) => `${17 + k}>${l[3]}:${i} ${far(S('tap1', 17 + k), S(l, i))[0].toFixed(2)}`).join('  '));
