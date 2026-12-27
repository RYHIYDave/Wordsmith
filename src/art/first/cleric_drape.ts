// THE CLERIC IN HER BLOWS, WHOLE: her pose (cleric_moves.ts), her habit and veil stepped through the move once (cleric.ts, cleric_cloth.ts), the flail's head that burns, what flies from it
// (cleric_fx.ts), given to her painter. A blow that follows another takes its cloth over as that one left it.
import { BREEZE, clothNow, hungAt, paintCleric } from './cleric';
import type { ClericFrame, Cloth } from './cleric';
import type { CfSide } from './cleric_bare';
import { CF_FLAIL } from './cleric_bones';
import { CF_LIGHT, layBlow } from './cleric_fx';
import { FR, MOVES, STAND, poseOf } from './cleric_moves';
import { clamp } from './cleric_flail';
import type { Move, Pose } from './cleric_flail';
import type { Form, Stuff } from './cleric_paint';
import { add, cross, mul, norm } from '../skeleton';
import type { V3 } from '../skeleton';

const DT = 1 / 240, PER = 8;
/** The blow each one comes out of, and the picture of it that is this one's first. */
const OUT_OF: Record<string, [string, number]> = { tap2: ['tap1', 13], tap3: ['tap2', 13] };
const hung = new Map<string, Cloth[]>();
/** Her cloth in every picture of a move. */
export function drape(m: Move): Cloth[] {
  const was = hung.get(m.name);
  if (was) return was;
  const at = (u: number): Pose => { const o = OUT_OF[m.name]; return u >= 0 || m.loop ? poseOf(m, u) : o ? poseOf(MOVES[o[0]], o[1] * FR + u) : poseOf(m, 0); };
  // (what went before: a whole blow, or she standing)
  const lead = OUT_OF[m.name] ? 11 : m.loop ? 30 : 0, from = -lead * FR, H = hungAt(at(from).s), out: Cloth[] = [], wind = (u: number): V3 => mul(BREEZE, 0.85 + 0.2 * Math.sin(u * 5.2));
  for (let f = -lead; f < m.frames; f++) {
    if (f >= 0) out.push(H.map((h) => h.rows()));
    for (let k = 1; k <= PER; k++) { const u = (f + k / PER) * FR, now = clothNow(at(u).s, wind(u)); H.forEach((h, i) => h.step(now[i], DT)); }
  }
  hung.set(m.name, out);
  return out;
}
/** THE HEAD BURNS: its iron and its spikes in her light, the hotter the whiter. */
function layHot(f: Form, p: Pose, turn: number): void {
  const k = clamp((p.heat - 1.2) / 1.6);
  if (k <= 0.05) return;
  const s: Stuff = { tones: CF_LIGHT, shade: (d) => 0.9 + 1.5 * k + 2.0 * d.nl, glows: true, whole: 4 }, r = CF_FLAIL.iron + 0.5, up = p.up, x = norm(cross(up, [0.3, 0.8, 0.2])), y = cross(up, x);
  f.begin('hot', s); f.ball(p.iron, mul(x, r), mul(y, r), mul(up, r), 8, 14);
  for (let i = 0; i < 11; i++) {
    const a = ((i < 5 ? i * 72 + 8 : i * 72 + 44) + turn) * (Math.PI / 180), el = ((i < 5 ? 18 : i < 10 ? -38 : -90) * Math.PI) / 180, q = add(add(mul(x, Math.cos(a) * Math.cos(el)), mul(y, Math.sin(a) * Math.cos(el))), mul(up, Math.sin(el)));
    f.begin(`hotspike${i}`, s); f.tube([add(p.iron, mul(q, 5)), add(p.iron, mul(q, CF_FLAIL.spikes + 0.8))], [3.3, 0.4], [0.2, 0.3, 1], 5);
  }
  f.lamps.push({ a: p.iron, b: p.iron, r: 26 + 14 * k, k: 0.9 * k });
}
/** She at picture `i` of a move, from one side: painted. */
export function blowFrame(m: Move, i: number, side: CfSide, o: { bare?: boolean } = {}): ClericFrame {
  const p = poseOf(m, i * FR), turn = 17 * i;
  return paintCleric(p.s, side, {
    cloth: drape(m)[Math.min(m.frames - 1, i)], head: p.iron, turn, shield: p.pane.s > 0.12 ? p.shield : null, bright: 0.75 + 0.7 * p.pane.flare, there: clamp(p.pane.s), grown: 1 + p.pane.grown, open: p.both > 0.4 ? 0 : 1,
    with: (f, cam) => { if (o.bare) return; layHot(f, p, turn); layBlow(f, m.name, i, cam.eye); },
  });
}
export { MOVES, STAND };
