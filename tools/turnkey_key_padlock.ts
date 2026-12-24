// A STILL, NOT IN THE GAME: he locks one of the hero's own moves.  npx tsx tools/turnkey_key_padlock.ts <out dir>, then tools/turnkey_key_padlock.py
//   a.png  he holds up one key and turns it in the air;  b.png  it hangs in his mantle again and glows
import { writeFileSync } from 'node:fs';
import { Solid7, ramp7 } from '../src/art/anew_solid';
import { paintTk, plume } from '../src/art/turnkey_key';
import { LEAN, POST, TK_MOVES, frameOf } from '../src/art/turnkey_key_moves';
import type { TkMove } from '../src/art/turnkey_key_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { add, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const out = process.argv[2], C = { w: 760, h: 460, ax: 250, ay: 270 }, HOT = ramp7('#a0184c', '#e83c5c', '#ff7a4c', '#ffb454', '#ffe08c', '#fff8dc', '#ffffff');
const hold: TkMove = { long: 0.6, fps: 10, n: 6, pose: () => ({ ...LEAN, ...POST, px: 2, pz: -2, yaw: -8, twist: -14, pitch: -4, bend: -6, hunch: 8, fu: -6, ft: 6, nx: 10, nz: 12, lhx: 16, lhy: 7, lhz: 30, jaw: 0.7, eyes: 2, lfx: 8, rfx: -8 }) };
for (const [name, m, i, view] of [['a', hold, 3, 'front'], ['b', TK_MOVES.walk, 9, 'side']] as const) {
  const fr = frameOf(m, i);
  fr.glint = undefined;
  const more = (b: Solid7): void => {
    const heat = b.stuff({ ramp: HOT, takes: 0, glows: true, bold: 1.4, paint: (_u, _v, tn) => 4 - tn });
    if (name === 'a') { const h = fr.s.handL, at: V3 = add(h, [0, 0, 2]); plume(b, 'sheetheld', heat, heat, { c: add(at, [0, 0, 19]), d: norm([0.12, 0, -1] as V3).map((v) => -v * -1) as unknown as V3, n: norm([0.5, -1, 0]), L: 30, tip: true, seed: 1 }); b.glows.push({ a: add(h, [0, 0, 4]), b: add(h, [0, 0, 26]), r: 34, k: 0.9 }); }
    else { const k = fr.mantle[5]; plume(b, 'sheetlit', heat, heat, { ...k, c: add(k.c, [k.n[0] * 5, k.n[1] * 5, k.n[2] * 5]), L: k.L + 4, tip: true }); b.glows.push({ a: k.c, b: add(k.c, [k.d[0] * 30, k.d[1] * 30, k.d[2] * 30]), r: 30, k: 0.9 }); }
  };
  const p = paintTk(fr, EIGHT_VIEW[view], more, undefined, C).px;
  writeFileSync(`${out}/${name}.png`, encodePng(p.w, p.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength)));
}
