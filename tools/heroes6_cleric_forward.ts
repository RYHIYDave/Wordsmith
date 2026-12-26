// THE FORWARD RULE MEASURED on every picture of the Cleric's moves (HELPERS.md 27): node --import tsx tools/heroes6_cleric_forward.ts
//   hands never behind her chest's plane, at most half a shoulder's breadth outside their shoulder; haft and shield within 30 degrees of the way she faces; elbows no
//   further out than the hand (by 2 or more); where a blow lands: the ball or the shield, and her eyes, within 30 degrees. What turns or strikes is free between.
import { CLERIC as B, paneAt } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
import { sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
const az = (v: V3): number => (Math.atan2(v[1], v[0]) * 180) / Math.PI, wide = B.shoulderHalf;
let bad = 0;
function look(name: string, f: number, aim: boolean): void {
  const p = poseOf(MOVES[name], f * FR), s = p.s, out: string[] = [], front = (h: V3): number => h[0] - s.ribs[0];
  if (!aim) {
    if (front(s.handR) < 0 || (p.pane.s > 0 && front(s.handL) < 0)) out.push(`a hand behind her chest (${front(s.handR).toFixed(1)}, ${front(s.handL).toFixed(1)})`);
    const oR = s.shoulderR[1] - s.handR[1], oL = s.handL[1] - s.shoulderL[1];
    if (Math.max(oR, oL) > wide) out.push(`a hand out to the side (${oR.toFixed(1)}, ${oL.toFixed(1)} of ${wide.toFixed(1)})`);
    if (Math.max(s.handR[1] - s.elbowR[1], s.elbowL[1] - s.handL[1]) > 2) out.push(`an elbow out (${(s.handR[1] - s.elbowR[1]).toFixed(1)}, ${(s.elbowL[1] - s.handL[1]).toFixed(1)})`);
    if (Math.abs(az(sub(p.tip, s.handR))) > 30) out.push(`the haft at ${az(sub(p.tip, s.handR)).toFixed(0)}`);
  } else {
    const at = name === 'tap2' || name === 'hold_end' ? paneAt(p).m : p.iron;
    if (Math.abs(az(sub(at, s.pelvis))) > 30) out.push(`it lands at ${az(sub(at, s.pelvis)).toFixed(0)}`);
    if (Math.abs(az(s.face[0])) > 30) out.push(`she looks to ${az(s.face[0]).toFixed(0)}`);
  }
  if (p.pane.s > 0.3 && Math.abs(az(paneAt(p).n)) > 30) out.push(`the shield faces ${az(paneAt(p).n).toFixed(0)}`);
  if (out.length) { bad++; console.log(`${name} ${f}${aim ? ' (lands)' : ''}: ${out.join('; ')}`); }
}
let n = 0;
for (const k of ['stand', 'stand_coals', 'stand_chain', 'run', 'town_stand', 'town_walk', 'hold_on', 'hold_walk']) for (let f = 0; f < MOVES[k].frames; f++) { look(k, f, false); n++; }
for (const k of ['tap1', 'tap2', 'tap3', 'hold', 'hold_end', 'big_end', 'struck_f', 'struck_b', 'fall']) for (const f of [k === 'big_end' || k === 'tap2' || k === 'tap3' || k === 'hold_end' ? -1 : 0, MOVES[k].frames - 1]) if (f >= 0) { look(k, f, false); n++; }
for (const k of ['tap1', 'tap2', 'tap3', 'hold_end', 'big_go']) { look(k, MOVES[k].hit as number, true); n++; }
console.log(`FORWARD: ${n} pictures, ${bad} not forward`);
