// THE HEADSMAN PAINTED ANEW: HIS LISTS, his pictures one by one (art/headsman_anew.ts paints them; tools/headsman_anew_bake.ts bakes them). The
// moves are art/headsman2_moves.ts's: every time, reach and foot as it was.
import type { Px } from '../engine/px';
import { VAULT_NAME, fromHisSide, H2_CANVAS } from './headsman2';
import { HEADSMAN_2, H2_SHIFT } from './headsman2_moves';
import { buildHa, paintHa } from './headsman_anew';
import type { Built, HaExtra } from './headsman_anew';
import { clothOf } from './headsman_anew_cloth';
import type { ClothWay, Hung } from './headsman_anew_cloth';
import { EIGHT_VIEW } from './facings_turn';
import { TILE3, momentOf, paintMob } from './new_mobs3';
import type { MobMove, Moment } from './new_mobs3';
import { stage } from './skin';
import type { Stage } from './skin';
import type { WuSide } from './warrior_up';

export interface HaMove { mv: MobMove; n: number; fps: number; loop: boolean; old: string }
const M = HEADSMAN_2, X = M.more as Readonly<Record<string, MobMove>>;
/** His lists, as many pictures at as many a second as today's (godot/assets/monsters/lists.json). */
export const HA_MOVES: Readonly<Record<string, HaMove>> = {
  idle: { mv: M.stand, n: 20, fps: 10, loop: true, old: 'stand' },
  walk: { mv: M.walk, n: 10, fps: 15, loop: true, old: 'walk' },
  attack: { mv: M.attack, n: 46, fps: 30, loop: false, old: 'attack' },
  die: { mv: M.dying, n: 53, fps: 20, loop: false, old: 'dying' },
  reel: { mv: M.reel, n: 10, fps: 30, loop: false, old: 'reel' },
  setOff: { mv: X.setOff, n: 11, fps: 30, loop: false, old: 'setOff' },
  halt: { mv: X.halt, n: 13, fps: 30, loop: false, old: 'halt' },
  flurry: { mv: X.flurry, n: 72, fps: 30, loop: false, old: 'flurry' },
  wheel: { mv: X.wheel, n: 72, fps: 30, loop: false, old: 'wheel' },
  vault: { mv: X.vault, n: 76, fps: 30, loop: false, old: 'vault' },
  dashL: { mv: X.dashL, n: 16, fps: 30, loop: false, old: 'dashL' },
  dashR: { mv: X.dashR, n: 16, fps: 30, loop: false, old: 'dashR' },
};
export const HA_LISTS = Object.keys(HA_MOVES);

const last = (h: Hung[]): Hung => h[h.length - 1];
export function hungOf(list: string): Hung[] {
  const m = HA_MOVES[list], base: ClothWay = { n: m.n, fps: m.fps, loop: m.loop };
  if (list === 'idle' || list === 'walk') return clothOf(list, M, m.mv, base);
  const idle = hungOf('idle')[0];
  if (list === 'halt') return clothOf(list, M, m.mv, { ...base, from: last(hungOf('walk')), to: idle });
  if (list === 'setOff') return clothOf(list, M, m.mv, { ...base, from: idle, to: hungOf('walk')[0] });
  const [sx, sy] = H2_SHIFT[list] ?? [0, 0];
  if (list === 'reel') return clothOf(list, M, m.mv, { ...base, from: idle, push: (t, s) => (t < 0.1 ? [s.face[0][0] * 5200 + s.face[1][0] * 5200, s.face[0][1] * 5200 + s.face[1][1] * 5200, 500] : [0, 0, 0]) });
  return clothOf(list, M, m.mv, { ...base, from: idle, to: list === 'die' ? undefined : idle, shift: [sx * TILE3, sy * TILE3] });
}
export function momentAt(list: string, i: number): Moment {
  const m = HA_MOVES[list];
  return momentOf(M, m.mv, i / m.fps, list === 'attack' ? M.hit : m.mv.blurAt);
}
function extraOf(m: Moment, st: Stage): HaExtra {
  const x: HaExtra = { eyes: 1 + 0.7 * Math.min(1, m.glint) };
  if (m.move === VAULT_NAME && fromHisSide(st)) { const k = Math.min(1, Math.max(0, m.t / 0.2)); x.lead = m.t < 1.4 ? k * k * (3 - 2 * k) : 0; }
  return x;
}
export function paintHaAt(list: string, i: number, side: WuSide): { px: Px; g: Built; m: Moment } {
  const { w, h, ax, ay } = H2_CANVAS, st = stage(EIGHT_VIEW[side], ax, ay, { w, h }), m = momentAt(list, i), H = hungOf(list);
  const g = buildHa(m, H[i], extraOf(m, st), st.eye);
  // (standing, his light is that of the round's first picture: no plate flickers as he breathes)
  const still = list === 'idle' && i ? buildHa(momentAt(list, 0), H[0], extraOf(m, st), st.eye) : null;
  return { ...paintHa(g, st, still), g, m };
}
/** Today's, for the pictures side by side. */
export function paintOldAt(list: string, i: number, side: WuSide): { px: Px } {
  const m = HA_MOVES[list];
  return paintMob(M, m.old, i / m.fps, side === 'front' ? 'front' : side === 'back' ? 'back' : (EIGHT_VIEW[side] as 'front'));
}
