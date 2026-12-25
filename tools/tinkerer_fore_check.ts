// THE FORWARD RULE, MEASURED ON THE TINKERER (docs/audit/2026-12-23/HELPERS.md 27): her stand, her run, and of each of her moves the first picture, the blow's
// and the last, in her own frame (x the way she faces, y to her left, a shoulder's breadth `B`).
//   node --import tsx tools/tinkerer_fore_check.ts [old] [every]      `old`: her stand and run as before; `every`: each picture of every move
import { dot, norm, solve, sub } from '../src/art/skeleton';
import type { Posed, Skeleton, V3 } from '../src/art/skeleton';
import { TINKERER_BODY as B } from '../src/dev/sculpt_tinkerer';
import { TINKERER_ANEW } from '../src/art/tinkerer_anew';
import { tinkerMoves, tinkerPose } from '../src/dev/tinkerer_moves';
import { D, FR, MOVES, stateAt, wrenchOf } from '../src/art/tinkerer_moves_anew';
const args = process.argv.slice(2);
TINKERER_ANEW.on = !args.includes('old');
let bad = 0, seen = 0;
/** What is against the rule in a pose; `way`, where her wrench's head is from her fist. */
function against(s: Skeleton, way: V3, throws: boolean): string[] {
  const out: string[] = [], wide = Math.hypot(...sub(s.shoulderL, s.shoulderR)), mid: V3 = [(s.shoulderL[0] + s.shoulderR[0]) / 2, 0, 0], hip = (s.hipL[0] + s.hipR[0]) / 2;
  const n = (v: number): string => v.toFixed(1);
  for (const [h, e, sh, k, id] of [[s.handL, s.elbowL, s.shoulderL, 1, 'left'], [s.handR, s.elbowR, s.shoulderR, -1, 'right']] as const) {
    const ahead = h[0] - Math.min(mid[0], hip + 2);
    if (ahead < -2) out.push(`${id} hand ${n(-ahead)} behind`);
    const o = (h[1] - sh[1]) * k; if (o > wide / 2) out.push(`${id} hand ${n(o)} outside its shoulder (half a breadth ${n(wide / 2)})`);
    const eo = (e[1] - h[1]) * k; if (eo > 2.5 && (e[1] - sh[1]) * k > 2.5 && !(throws && k === 1)) out.push(`${id} elbow ${n(eo)} further out than its hand`);
  }
  const flat = Math.hypot(way[0], way[1]), az = Math.abs(Math.atan2(way[1], way[0])) / D;
  if (flat > 0.25 && az > 30) out.push(`wrench ${n(az)} degrees off`);
  const look = Math.abs(Math.atan2(s.face[0][1], s.face[0][0])) / D; if (look > 45) out.push(`looks ${n(look)} degrees off`);
  return out;
}
const say = (id: string, all: [number, string[]][]): void => {
  const w = all.filter(([, o]) => o.length); seen += all.length; bad += w.length;
  console.log(`${id}: ${w.length ? `${w.length} of ${all.length} against it: ${w.slice(0, 4).map(([f, o]) => `${f}: ${o.join(', ')}`).join('; ')}` : `${all.length} clear`}`);
};
for (const m of tinkerMoves().slice(0, 2)) {
  const all: [number, string[]][] = [], step = m.carry ? FR / 2 : 0.1;
  for (let t = 0, i = 0; t < m.long - 1e-6; t += step, i++) {
    const s = solve(B, tinkerPose(m.motion, t)), h = m.hold?.(t), [f, , u] = s.chest;
    const over = norm(sub([s.shoulderR[0] - f[0], s.shoulderR[1] - 2.4, s.shoulderR[2] + 4.6 * u[2]], s.handR)), way = h?.lay && h.layWay ? norm(h.layWay) : (h?.wrench ?? 0) > 0.5 ? ([0, 0, 1] as V3) : over;
    all.push([i, against(s, way, false)]);
  }
  say(m.name, all);
}
for (const [id, m] of Object.entries(MOVES)) {
  const at = args.includes('every') ? Array.from({ length: m.n }, (_, i) => i) : [...new Set([0, m.hit ?? 0, m.n - 1])];
  if (/^(roll|fall|struck)/.test(id) && !args.includes('every')) at.splice(1, id === 'fall' ? 9 : 0);
  say(id, at.map((i) => { const { s, q } = stateAt(m, i * FR); return [i, against(s, wrenchOf(s, q).way, i === m.hit)]; }));
}
void dot; void ({} as Posed);
console.log(`FORWARD RULE: ${seen} pictures measured, ${bad} against it`);
