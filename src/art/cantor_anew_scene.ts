// THE CANTOR'S ENTRANCE WITH HIM PAINTED AGAIN: its own bones, times and echoes (art/cantor_scene.ts), his new figure (art/cantor_anew.ts).
import { staffOf } from './cantor';
import { ANEW_CANVAS, LOOK0, bodyAnew, paintAnew } from './cantor_anew';
import type { AnewPicture, Look } from './cantor_anew';
import { CANTOR_ENTRANCE, paintEcho, swung } from './cantor_scene';
import type { Emerge } from './cantor_scene';
import { MORE_BELLS, MORE_NODS } from './cantor';
import { BELL_K } from './cantor_fight';
import { paint7 } from './anew_solid';
import { momentOf } from './new_mobs3';
import type { Moment } from './new_mobs3';
import { MORE_TURN } from './sides_more';
import type { Px } from '../engine/px';
import { stage } from './skin';
import type { Stage } from './skin';
import type { WuSide } from './warrior_up';

/** (HIS NEW FIGHT, art/cantor_fight.ts: the great bell on its chain on his staff here too, swinging late behind every step and stroke, his pipes as they are in
 * it: tools/bake_cantor_entrance.ts --fight) */
export const FIGHT = { on: false };
const LATE = 0.13;
const C = ANEW_CANVAS;
const turned = (deg: number): Stage => stage(deg === 0 ? 'front' : (`turn${deg}` as never), C.ax, C.ay, C);
function look(m: Moment): Look {
  const bell = MORE_BELLS[m.move as string]?.(m.t) ?? { swing: 0, fling: 0 }, before = MORE_BELLS[m.move as string]?.(Math.max(0, m.t - 0.06)) ?? bell, jaw = m.jaw ?? 0;
  if (FIGHT.on) {
    // (as heavy as it is it comes after: its swing a beat behind the staff's, wider and slower; and he walks, it goes from side to side with his steps)
    const at = (t: number): { swing: number; fling: number } => MORE_BELLS[m.move as string]?.(Math.max(0, t)) ?? { swing: 0, fling: 0 }, a = at(m.t - LATE), z = at(m.t - LATE - 0.05), go = Math.hypot(m.come[0], m.come[1]) > 0.02 ? 1 : 0;
    return { ...LOOK0, t: m.t, come: m.come, jaw, sing: m.q.draw, open: 0.12 + 0.35 * m.q.draw + 0.4 * jaw, shake: 0.6 * jaw, nod: MORE_NODS[m.move as string]?.(m.t) ?? [0, 0], swing: 0.7 * a.swing + 0.13 * go * Math.sin((m.t - 0.16) * 5.2), fling: bell.fling, clap: z.swing, flutter: m.t, staff: staffOf(m.s, m.q), bellK: BELL_K, coded: true };
  }
  return { ...LOOK0, t: m.t, come: m.come, jaw, sing: m.q.draw, open: 0.12 + 0.35 * m.q.draw + 0.4 * jaw, shake: 0.6 * jaw, nod: MORE_NODS[m.move as string]?.(m.t) ?? [0, 0], swing: bell.swing, fling: bell.fling, clap: before.swing * 1.5, flutter: m.t, staff: staffOf(m.s, m.q) };
}
const moment = (move: string, t: number): Moment => swung(momentOf(CANTOR_ENTRANCE, CANTOR_ENTRANCE.more![move], t));
/** Him, `t` seconds into a move of the scene, turned `deg` from his front. */
export function paintScene(move: string, t: number, deg: number): AnewPicture {
  const m = moment(move, t);
  return paintAnew(m.s, look(m), turned(Math.round(deg * 10) / 10));
}
/** An echo of him: in the wall, out of it, running with stone, going to dust, as art/cantor_scene.ts paintEcho has it. */
export function sceneEcho(move: string, t: number, side: WuSide, e: Emerge, seed: number): { px: Px; ax: number; ay: number } {
  const m = moment(move, t), st = turned(MORE_TURN[side as keyof typeof MORE_TURN]);
  const { px, z } = paint7(bodyAnew(m.s, look(m)), st, [], C.w, C.h, null), b = st.back;
  // (an edge dot of it has no depth of its own: its neighbour's)
  const near = (x: number, y: number): number => { for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const v = z[(y + j) * C.w + x + i]; if (v > -1e6) return v; } return 0; };
  return paintEcho(move, t, side, e, seed, { px, st, can: C, fwd: (x, y) => b[0][0] * (x + 0.5 - C.ax) + b[0][1] * (y + 0.5 - C.ay) + b[0][2] * near(x, y) });
}
