// WHAT CAN BE COUNTED OF HIS MOVES:      npx tsx tools/first/ranger_bow_check.ts [names]
//   how low his bow comes and how near a leg; how far a foot or a hand falls short of where its pose puts it (a leg or an arm asked to be longer than it is); how far a foot goes under the floor
import { RF_BODY, bowOf } from '../../src/art/first/ranger_bones';
import { LISTS, listShown } from '../../src/art/first/ranger_shown';
import { add, dot, len, lerp3, mul, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const B = RF_BODY, only = process.argv.slice(2);
const near = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); return len(sub(p, lerp3(a, b, t))); };
for (const l of LISTS.filter((q) => (only.length ? only.some((o) => q.name.startsWith(o)) : !/stand|run/.test(q.name)))) {
  let low = 99, lowAt = 0, close = 99, closeAt = ''; const short: Record<string, [number, number]> = { 'left foot': [0, 0], 'right foot': [0, 0], 'left hand': [0, 0], 'right hand': [0, 0], under: [0, 0] };
  const more = (k: string, v: number, i: number): void => { if (v > short[k][0]) short[k] = [v, i]; };
  listShown(l.name).forEach(({ s, q }, i) => {
    const b = bowOf(s, q);
    more('left foot', len(sub(s.ankleL, [q.lfx, B.stance + q.lfy, B.ankle + q.lfz])), i); more('right foot', len(sub(s.ankleR, [q.rfx, -B.stance + q.rfy, B.ankle + q.rfz])), i);
    if (q.lhIn === 1) more('left hand', len(sub(s.handL, add(s.shoulderL, [q.lhx, q.lhy, q.lhz]))), i); if (q.rhIn === 1) more('right hand', len(sub(s.handR, add(s.shoulderR, [q.rhx, q.rhy, q.rhz]))), i);
    more('under', -Math.min(s.heelL[2], s.toeL[2], s.heelR[2], s.toeR[2]), i);
    for (const p of b.back) if (p[2] < low) { low = p[2]; lowAt = i; }
    for (const p of b.back) for (const [n, a, c, r] of [['left foot', s.heelL, add(s.toeL, mul(sub(s.toeL, s.heelL), 0.15)), 2.2], ['right foot', s.heelR, s.toeR, 2.2], ['left shin', s.ankleL, s.kneeL, B.legR[1] + 1], ['right shin', s.ankleR, s.kneeR, B.legR[1] + 1], ['left thigh', s.kneeL, s.hipL, B.legR[0]], ['right thigh', s.kneeR, s.hipR, B.legR[0]]] as const) {
      const d = near(p, a, c) - r; if (d < close) { close = d; closeAt = `${n} at ${i}`; }
    }
  });
  console.log(`${l.name}: bow lowest ${low.toFixed(1)} at ${lowAt}, nearest a leg ${close.toFixed(1)} (${closeAt}); ${Object.entries(short).filter(([, v]) => v[0] > 0.6).map(([k, v]) => `${k} ${v[0].toFixed(1)} at ${v[1]}`).join(', ') || 'all reached'}`);
}
