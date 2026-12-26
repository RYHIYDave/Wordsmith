// THE MAGE'S NEW MOVES AS PICTURES: a moment of one, painted, with what the painter wants to know of the moments before it.
import { lightsOut } from './kit';
import { MM_BODY, mageAt } from './mage_moves_anew';
import type { MageMove } from './mage_moves_anew';
import { MM_CANVAS, paintMageMoves } from './mage_moves_anew_paint';
import { MAGE_CALM, paintMageMovesCalm } from './mage_calm';
import type { MmFrame } from './mage_moves_anew_paint';
import type { MuSide, StaffSkin } from './mage_up';
import { STAFF_UP } from './moves3';
import { add, mul } from './skeleton';
import type { V3 } from './skeleton';

const FRAME = 1 / 30;
/** `bare`: no streak behind the staff (it is the game's to draw, along the staff's own way). */
export function mmFrame(m: MageMove, t: number, side: MuSide, staff?: StaffSkin | null, bare = true): MmFrame & { orb: number } {
  const now = mageAt(m, t), trail: [V3, V3][] = [];
  // (a thrust sweeps nothing: only the last of its way out is seen)
  const far = m.name === 'wave2' ? FRAME * 0.42 : FRAME;
  if (!bare) for (let i = 0; i <= 8; i++) {
    const a = mageAt(m, m.round ? t - (far * i) / 8 : Math.max(0, t - (far * i) / 8)), up = STAFF_UP + a.loose.slide;
    trail.push([add(a.s.handR, mul(a.s.point, up * 0.5)), add(a.s.handR, mul(a.s.point, up))]);
  }
  const more = { wind: (t / 1.2) % 1, trail: bare ? undefined : trail, ...(staff !== undefined ? { staff } : {}) };
  const f = MAGE_CALM.on ? paintMageMovesCalm(now.s, now.q, side, MM_BODY, now.loose, MM_CANVAS, more) : paintMageMoves(now.s, now.q, side, MM_BODY, now.loose, more);
  return { ...f, ...(now.q.out > 0.01 ? lightsOut(f as never, now.q.out) as object : {}), orb: now.orb };
}
