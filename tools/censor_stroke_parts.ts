// WHAT THE CENSOR'S STROKE IS BAKED WITH (tools/bake_censor_entrance.ts, censor_stroke_look.ts): the brush and his hands alone, to go before the letters;
// and where the bristles touch them.
import { Px } from '../src/engine/px';
import type { Drawn } from '../src/dev/sculpt';
import { BRUSH_STUFF } from '../src/art/censor2_sculpt';
import * as M from '../src/art/censor_scene';

/** The brush and his hands, with the ink line and the edge of light that are theirs; nothing where he hides them. */
export function frontOf(d: Drawn): Px {
  const { w, h } = d.px;
  const out = new Px(w, h);
  const mine = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && BRUSH_STUFF.has(d.stuff[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!d.px.d[i + 3]) continue;
    let on = mine(x, y);
    if (!on) {
      const beside = mine(x - 1, y) || mine(x + 1, y) || mine(x, y - 1) || mine(x, y + 1);
      const dark = d.px.d[i] + d.px.d[i + 1] + d.px.d[i + 2] < 90;
      on = beside && (dark || d.stuff[y * w + x] < 0);
      if (!on && d.stuff[y * w + x] < 0) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) on ||= mine(x + a, y + b);
    }
    if (on) out.d.set(d.px.d.subarray(i, i + 4), i);
  }
  return out;
}
/** Where the bristles are on the letters, `u` seconds into the stroke, dots from his floor point; null when they are not on them. */
export function touchAt(u: number): readonly number[] | null {
  if (u < M.OUT - 1e-6 || u > M.OUT + M.ACROSS + 1e-6) return null;
  const p = M.momentAt(M.STRIKE + u).pose;
  return M.hairAt(p, p.turn);
}
