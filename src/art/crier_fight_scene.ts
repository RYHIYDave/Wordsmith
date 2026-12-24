// THE CRIER OF THE NEW FIGHT IN HIS ENTRANCE, THE SHOUT YOU CANNOT HEAR: the scene, its beats and its poses are art/crier_anew_scene.ts's; the man is
// art/crier_fight.ts's, a quarter larger, the town's great bell on his back, his handbell its size. THE BELL PLAYS ITS PART: it knocks with the heels of his march;
// it leans with him into his breath and hangs dead still as he can hold no more; in the shout nobody hears it swings wide, and one hears nothing; with the last
// slate the sound is back, and it hums itself out. Baked by tools/crier_fight_scene_bake.ts; played by boss_cines/crier.gd while CRIER_FIGHT is on.
import type { Px } from '../engine/px';
import { rimOf, solidOf } from './crier_anew';
import type { CnFrame } from './crier_anew';
import { CN_MOVES } from './crier_anew_moves';
import type { CnMove } from './crier_anew_moves';
import * as A from './crier_anew_scene';
import { BIG, GREAT, HB, parts, slung } from './crier_fight';
import type { T7 } from './crier_fight';
import { ACT, FULL, LIPS, SCENE_TURN, SHOUT_AT, SHOUT_END } from './crier_scene';
import { paint7 } from './anew_solid';
import { edge } from './kit';
import { ENEMY_RIM } from './mkit';
import { stage } from './skin';
import { mul, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const CAN = { w: 760, h: 640, ax: 380, ay: 440 };
/** When each boot comes down on the march (crier_entrance_times.gd HEELS), seconds. */
const HEELS = [0.522, 0.8446, 1.1672, 1.4897, ACT + 7 / 30];
const step = (a: number, b: number, t: number): number => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** How the great bell hangs, `t` seconds into the scene (near enough radians; below 0 its mouth goes out from his back, above it it would go into him). */
export const swingAt = (t: number): number => {
  let s = 0;
  for (const h of HEELS) if (t > h) s -= 0.17 * Math.sin((t - h) * 9.5) * Math.exp(-(t - h) * 3.2);
  // (his breath: he lies back over it, and it hangs plumb, out from him; at the fullest dead still)
  s -= 0.3 * step(LIPS, FULL, t) * (1 - step(SHOUT_AT - 0.04, SHOUT_AT + 0.12, t));
  // (the shout: thrown forward with him, up and round over the small of his back, and back against him, great and slow, and no sound of it)
  if (t > SHOUT_AT - 0.03) { const u = t - SHOUT_AT + 0.03, k = t < SHOUT_END ? 1 : Math.exp(-(t - SHOUT_END) * 2.1); s += (-0.4 - 0.48 * Math.sin(u * 6.4 - 0.5)) * k * step(0, 0.14, u); }
  return Math.min(0.07, s);
};
const slower = (m: CnMove): CnMove => ({ ...m, pose: (t) => { const p = m.pose(t); return { ...p, lfx: p.lfx / BIG, rfx: p.rfx / BIG }; } });
/** (a quarter larger, his stride no longer: the way he marches is as long as it was) */
export const march: CnMove = slower(A.march);
export const act: CnMove = A.act;
export const idle: CnMove = CN_MOVES.idle;
export const sceneFrame = A.sceneFrame;
/** HIM, a list's picture `t` seconds into it. */
export function paintFight(fr: CnFrame, list: string, t: number): { px: Px; ax: number; ay: number; at: (p: V3) => [number, number]; rim: V3 } {
  const { b } = solidOf(fr), bell = fr.x.bell;
  if (bell) { const top = bell.top, hung = Math.hypot(...sub(top, fr.s.handL)) > 9; parts(b, /^(bell|clapper)/, HB, hung ? [top[0], top[1], top[2] - 14] : top); }
  slung(b, fr, { swing: list === 'idle' ? 0.03 * Math.sin((t / idle.long) * Math.PI * 2) : swingAt(t + (list === 'act' ? ACT : 0)) });
  for (const q of b.tris as unknown as T7[]) q.p = q.p.map((p) => mul(p, BIG));
  for (const s of b.stuffs) if (s.whole) s.whole *= BIG;
  for (const g of b.glows as { a: V3; b: V3; r: number }[]) { g.a = mul(g.a, BIG); g.b = mul(g.b, BIG); g.r *= BIG; }
  const st = turnedStage(stage('front', CAN.ax, CAN.ay, CAN), SCENE_TURN), px = paint7(b, st, [], CAN.w, CAN.h, null).px, w = fr.x.way, r = rimOf(fr.x);
  edge(px, ENEMY_RIM);
  return { px, ax: CAN.ax, ay: CAN.ay, at: (p) => st.at(p) as [number, number], rim: mul(sub(r, mul(w, 6)), BIG) };
}
export const rimAt = (t: number): V3 => mul(A.rimAt(t), BIG);
export const buttonFrom = (): V3 => mul(A.buttonFrom(), BIG);
void GREAT;
