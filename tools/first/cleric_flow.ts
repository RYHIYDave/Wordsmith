// DOES SHE FLOW: in every move, between two pictures, outside the blow itself: how far a joint goes (a sixth of her height, 12 dots, at most: HE FLOWS), how far the iron; the shield ahead of her; her standing
// feet where they were set; how the joins fit (a move and what comes after it).     npx tsx tools/first/cleric_flow.ts
import { MOVES, NEXT, poseOf } from '../../src/art/first/cleric_blows';
import type { Move, Now } from '../../src/art/first/cleric_blows';
import { CF_STANDING } from '../../src/art/first/cleric_stand';
import { CF_BODY, CF_REST } from '../../src/art/first/cleric_bones';
import { solve, sub, len } from '../../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../../src/art/skeleton';
const J = ['pelvis', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const;
const far = (a: Skeleton, b: Skeleton, d = 0): [number, string] => J.map((j): [number, string] => [len(sub(sub(b[j], a[j]), [-d, 0, 0])), j]).reduce((m, v) => (v[0] > m[0] ? v : m));
const rest = solve(CF_BODY, CF_REST as Posed);
for (const m of Object.values(MOVES) as Move[]) {
  const P = Array.from({ length: m.frames }, (_, i) => poseOf(m, i)), g = (i: number): number => m.gone?.(i) ?? 0, struck = (i: number): boolean => (m.cut ? i >= m.cut[0] && i <= m.cut[1] + 1 : m.name === 'tap2' ? i >= 8 && i <= 11 : m.name === 'hold_end' ? i <= 3 : m.name.startsWith('big_go') ? i >= 7 && i <= 10 : m.name.startsWith('struck') ? i < 3 : m.name === 'roll');
  let most: [number, string, number] = [0, '', 0], iron: [number, number] = [0, 0], still = 0, aside = 0;
  for (let i = 1; i < m.frames; i++) {
    const d = g(i) - g(i - 1), [v, j] = far(P[i - 1].s, P[i].s, d), w = len(sub(sub(P[i].iron, P[i - 1].iron), [-d, 0, 0] as V3));
    if (!struck(i) && v > most[0]) most = [v, j, i]; if (!struck(i) && w > iron[0]) iron = [w, i]; if (v < 0.05 && m.name !== 'fall') still++;
    const a = P[i], n = [a.shield.c[0] - a.s.pelvis[0], a.shield.c[1] - a.s.pelvis[1]], t = Math.abs(((Math.atan2(n[1], n[0]) - Math.atan2(a.shield.n[1], a.shield.n[0])) * 180) / Math.PI); if (a.there > 0.5) aside = Math.max(aside, t > 180 ? 360 - t : t);
  }
  const end = m.loop === undefined ? '' : ` closes ${far(P[m.frames - 1].s, poseOf(m, m.loop || 0).s)[0].toFixed(1)}`;
  console.log(`${m.name.padEnd(12)} ${m.frames} pictures; most ${most[0].toFixed(1)} ${most[1]} at ${most[2]}${most[0] > 12 ? '  <<<' : ''}; iron ${iron[0].toFixed(0)} at ${iron[1]}; still ${still}; shield at most ${aside.toFixed(0)} degrees off${end}`);
}
const join = (n: string, a: Now | Skeleton, b: Now | Skeleton): void => { const s = (q: Now | Skeleton): Skeleton => ('s' in q ? (q as Now).s : (q as Skeleton)), [v, j] = far(s(a), s(b)); console.log(`join ${n}: ${v.toFixed(1)} ${j}${v > 12 ? '  <<<' : ''}${'s' in a && 's' in b ? `, iron ${len(sub((a as Now).iron, (b as Now).iron)).toFixed(0)}` : ''}`); };
const M = MOVES, e = (n: string): Now => poseOf(M[n], M[n].frames - 1);
join('one, two', poseOf(M.tap1, NEXT), poseOf(M.tap2, 1)); join('two, three', poseOf(M.tap2, NEXT), poseOf(M.tap3, 1)); join('hold, held', e('hold'), poseOf(M.hold_on, 0)); join('held, let go', poseOf(M.hold_on, 9), poseOf(M.hold_end, 0));
join('in, round 1', e('big_in'), poseOf(M.big_1, 0)); join('round 1, 2', poseOf(M.big_1, 11), poseOf(M.big_2, 0)); join('round 2, 3', poseOf(M.big_2, 23), poseOf(M.big_3, 0)); for (const q of [0, 1, 2, 3]) join(`round, down ${q}`, poseOf(M.big_2, 12 + q * 3 - (q ? 1 : 0)), poseOf(M[`big_go${q}`], 0)); join('down, up', e('big_go0'), poseOf(M.big_end, 0));
for (const n of ['tap1', 'tap2', 'tap3', 'hold_end', 'big_end', 'roll', 'struck_f']) join(`${n}, stands`, e(n).s, rest);
for (const n of ['stand', 'run']) { const w = CF_STANDING[n]; join(`${n}, one`, solve(CF_BODY, w.bones(4) as Posed), poseOf(M.tap1, 1).s); }
