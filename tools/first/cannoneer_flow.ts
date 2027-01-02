// DOES HE FLOW?  npx tsx tools/first/cannoneer_flow.ts [-v] [move ...]   Only the blow itself is sudden. Of every two pictures of a move, outside the blow: no joint of his goes farther than a sixth of his
// height; the gun's two ends turn no corner (more than 75 degrees from one picture to the next while they go fast); and no picture is the one before again.
import { CF_GUN, gunAt } from '../../src/art/first/cannoneer_bones';
import type { CfPosed } from '../../src/art/first/cannoneer_bones';
import { CF_BLOWS, SUDDEN, posed } from '../../src/art/first/cannoneer_moves';
import { CF_MOVES } from '../../src/art/first/cannoneer_stands';
import type { V3 } from '../../src/art/skeleton';
const args = process.argv.slice(2), v = args.includes('-v'), only = args.filter((a) => a !== '-v'), all = { ...CF_MOVES, ...CF_BLOWS };
const J = ['head', 'neck', 'pelvis', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const;
const H = posed(CF_MOVES.stand, 0).s.head[2] + 9, MOST = H / 6, sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
console.log(`he is ${H.toFixed(0)} dots high: at most ${MOST.toFixed(1)} a picture`);
let bad = 0;
for (const [n, m] of Object.entries(all)) {
  if (only.length && !only.includes(n)) continue;
  const at = (p: CfPosed): Record<string, V3> => ({ ...Object.fromEntries(J.map((j) => [j, p.s[j] as V3])), mouth: gunAt(p.gun, CF_GUN.mouth), butt: gunAt(p.gun, CF_GUN.butt) });
  const P = Array.from({ length: m.n + 1 }, (_, f) => at(posed(m, f))), B = SUDDEN[n] ?? [], say: string[] = [];
  const stride = (m as { stride?: number }).stride ?? 0; void stride;
  for (let f = 1; f <= m.n; f++) {
    const d = Object.keys(P[0]).map((k) => [k, len(sub(P[f][k], P[f - 1][k]))] as const).sort((a, b) => b[1] - a[1]), o: string[] = [], inB = (x: number): boolean => B.some(([b0, b1]) => x > b0 - 0.6 && x < b1 + 1), blow = inB(f);
    const fast = d.filter((q) => q[1] > (q[0] === 'mouth' || q[0] === 'butt' ? MOST * 1.6 : MOST));
    if (!blow && fast.length) o.push(`fast ${fast.slice(0, 5).map((q) => `${q[0]} ${q[1].toFixed(0)}`).join(' ')}`);
    if (d[0][1] < 0.3) o.push(`still ${d[0][1].toFixed(2)}`);
    if (f > 1 && !blow && !inB(f - 1)) for (const k of ['mouth', 'butt']) { const a = sub(P[f - 1][k], P[f - 2][k]), b = sub(P[f][k], P[f - 1][k]), la = len(a), lb = len(b); if (Math.min(la, lb) > 3.5) { const g = (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb))) * 180) / Math.PI; if (g > 75) o.push(`corner ${k} ${g.toFixed(0)}`); } }
    if (v) o.push(`   [${d.slice(0, 3).map((q) => `${q[0]} ${q[1].toFixed(1)}`).join(', ')}]${blow ? ' blow' : ''}`);
    if (o.length) say.push(`${f}: ${o.join('; ')}`);
  }
  if (!v) bad += say.length;
  console.log(`${n} (${m.n})${say.length ? `\n   ${say.join('\n   ')}` : ': flows'}`);
}
if (!v) console.log(`FLOW: ${bad} pictures wrong`);
