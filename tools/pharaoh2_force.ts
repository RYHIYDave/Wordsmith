// THE POINTS OF THE PHARAOH'S BLOWS for tools/force_card.mjs, from the sculpt itself, frame by frame at 30 a second, every effect off:
// npx tsx tools/pharaoh2_force.ts   ->   docs/art/attacks/pharaoh2/<move>.json      (seen from his side 7, down and to the left)
import fs from 'node:fs';
import { CLIPS, shot, yawOf } from '../src/art/pharaoh2_moves';
import { PXA, PXB, PXZ } from '../src/art/pharaoh2_solid';
import type { V3 } from '../src/art/pharaoh2_solid';
const OUT = 'docs/art/attacks/pharaoh2';
fs.mkdirSync(OUT, { recursive: true });
/** How far each move of his carries him along his way (tiles), by frame: pharaoh2.gd's own (CARRY). */
export const CARRY: Record<string, [number, number, number]> = { lunge: [17, 21, 4.2] };
const SIDE = 7, yaw = yawOf(SIDE);
const px = (p: V3): [number, number] => [Math.round(p[0] * PXA * 10) / 10, Math.round((p[1] * PXB - p[2] * PXZ) * 10) / 10];
const H = Math.round(6.9 * 0.87 * PXZ + 0);
for (const [name, what, from, ends, fx] of [
  ['flail', 'weapon', 0, 'buried', { smear: 300, burst: 520, hold: 0.12, kick: 7, thrown: 22, flash: true }],
  ['crook', 'hook', 0, 'buried', { smear: 210, burst: 470, hold: 0.1, kick: 5, thrown: 20, flash: true }],
  ['sweep', 'hook', 0, 'through', { smear: 300, burst: 470, hold: 0.1, kick: 6, thrown: 26, flash: true }],
  ['lunge', 'hands', 0, 'buried', { smear: 210, burst: 470, hold: 0.12, kick: 6, thrown: 24, flash: true }],
] as const) {
  const c = CLIPS.find((q) => q.name === name)!, W: [number, number][] = [], C: [number, number][] = [], end = Math.min(c.len, c.hit! + 40);
  for (let t = from; t < end; t++) {
    const s = shot(c, t, yaw, true), k = CARRY[name], go = k ? Math.max(0, Math.min(1, (t - k[0]) / (k[1] - k[0]))) * k[2] : 0, on = (p: V3): V3 => [p[0] + Math.sin(yaw) * go, p[1] + Math.cos(yaw) * go, p[2]];
    W.push(px(on(s.pts[what]))); C.push(px(on(s.pts.chest)));
  }
  const hit = c.hit!;
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ move: `the Pharaoh's ${name}`, class: 'BOSS', made: 'new', view: 'facing you, turned left (his side 7)', points: 'from the sculpt: tools/pharaoh2_force.ts', H, struckH: 76, gameHitFrame: hit, beats: { start: 0, contact: hit, end: end - 1 }, endsOn: ends, weapon: W, chest: C, target: W[hit], fx }));
}
