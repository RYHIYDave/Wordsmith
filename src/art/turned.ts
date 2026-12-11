// THE MONSTERS' TRUE FACINGS FOR A FIGURE PAINTED IN TWO DIMENSIONS (the art rulebook's Monsters 9; render/monster_sides.ts;
// docs/art/facings.md). A hand-drawn rig (art/kit.ts Rig) paints its figure facing screen-right only. Its two other sides, the
// front and the back FACING LEFT, are painted, not flipped: the rig paints the figure as it would be seen facing left, its geometry
// laid out facing right with WHAT IT HOLDS IN ITS OTHER ARM (the rig's own `swap`: so that, turned over, it is in the same hand as
// in its front, or back, picture) and its light falling from the upper right (kit.ts MIRROR_LIGHT); then the painting is turned
// over about the figure's floor point. Seen so, its weapon is in the hand it is always in, and its light falls from the upper left as
// on every other picture. (What a rig stamps from a map of its own, shaded in the map, keeps the map's shading: a figure whose look
// needs it gives its maps facing left too.)

import type { Light } from '../engine/px';
import { KAX, MIRROR_LIGHT } from './kit';
import type { Painted } from './kit';

/** `paint` (the figure laid out facing right, its arms swapped) painted lit from the upper right, and turned over about column `ax`. */
export function paintTurned(paint: () => Painted, ax = KAX): Painted {
  const was = MIRROR_LIGHT.on;
  MIRROR_LIGHT.on = true;
  let f: Painted;
  try {
    f = paint();
  } finally {
    MIRROR_LIGHT.on = was;
  }
  const src = f.px;
  const out = src.clone();
  const w = src.w;
  const h = src.h;
  const copy = src.d;
  out.d.fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tx = 2 * ax - x;
      if (tx < 0 || tx >= w) continue;
      const i = (y * w + x) * 4;
      const j = (y * w + tx) * 4;
      out.d[j] = copy[i];
      out.d[j + 1] = copy[i + 1];
      out.d[j + 2] = copy[i + 2];
      out.d[j + 3] = copy[i + 3];
    }
  }
  const lights: Light[] = f.lights.map((l) => ({ ...l, x: 2 * ax + 1 - l.x }));
  return { ...f, px: out, lights };
}
