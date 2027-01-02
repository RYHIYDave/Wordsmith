// THE GHOST SHIP OF THE CANNONEER'S UNIQUE (godot/scripts/heroes/cannoneer_own_look.gd): node --import tsx tools/ghost_ship.ts <raw file>; on the bag's bench, as large as a ship. Eight ports in a row, no flag.
import { writeFileSync } from 'node:fs';
import { frame, paintThing, poly, ramp7 } from '../src/art/items_bench';
import type { P2, Smith } from '../src/art/items_bench';
import { INK, LIGHT } from '../src/art/items_inks';
const HULL = ramp7('#0c2c46', '#124660', '#1e6480', '#348a9e', '#62b4be', '#a2dcdc', '#eafffc'), SAIL = ramp7('#1a5a74', '#2f8296', '#5cb0ba', '#8cd2d4', '#b6e8e6', '#dcf8f4', '#ffffff');
function ship(s: Smith): void {
  const f = frame(0), hull = s.told(HULL), sail = s.told(SAIL), ink = s.told(INK), lit = s.told(LIGHT, true);
  // the hull: a high stern to the left, a long low waist, the bow and its spar to the right; below it thins out to nothing in rags
  s.tone(f, hull, [[-20, 2.4], [-15.4, 2], [-14.6, -1], [13, -1.4], [17.4, 0.6], [15.4, -5], [12.6, -8.4], [10, -7.4], [7, -9.4], [3, -8], [-1, -9.8], [-5, -8.2], [-9, -9.6], [-12, -8], [-16, -8.6], [-18.6, -4]], 2, 1, 'hull');
  s.tone(f, hull, [[-20, 2.4], [-15.4, 2], [-14.6, -1], [13, -1.4], [17.4, 0.6], [16.9, -0.8], [13, -2.4], [-15, -2], [-15.8, 1], [-19.8, 1.4]], 5, 1.2, 'rail');
  for (const [y, t] of [[-3, 3], [-6, 1], [-7.3, 1]] as const) s.tone(f, hull, [[-18, y + 0.22], [14.4 + y * 0.1, y + 0.1], [14.2 + y * 0.1, y - 0.12], [-17.8, y - 0.1]], t, 1.3, 'wale');
  for (let i = 0; i < 13; i++) { const x = -16.6 + i * 2.4 + (i % 3) * 0.3; s.tone(f, hull, [[x, -3.1], [x + 0.14, -3.1], [x + 0.14, -7.6 + (i % 4) * 0.4], [x, -7.6 + (i % 4) * 0.4]], 1, 1.35, 'plank'); }
  for (const [x, y, w] of [[-9.6, -7, 1.5], [4.6, -7.2, 1.9]]) s.tone(f, ink, [[x, y], [x + w * 0.5, y + 0.9], [x + w, y + 0.2], [x + w * 0.8, y - 1], [x + w * 0.2, y - 0.9]], 0, 1.5, 'hole');
  // the stern's lit windows, the spar
  for (const x of [-18.9, -17.6, -16.3]) s.tone(f, lit, [[x, 0.9], [x + 0.8, 0.9], [x + 0.8, -0.3], [x, -0.3]], 3, 1.6, 'window');
  s.tone(f, hull, [[15.6, 0], [21.6, 3.6], [21.8, 3.2], [16, -0.8]], 4, 0.8, 'spar');
  // eight ports, each open, a muzzle in it
  for (let i = 0; i < 8; i++) { const x = -13 + i * 3.4; s.tone(f, hull, [[x - 1, -3.1], [x + 1, -3.1], [x + 1, -2.6], [x - 1, -2.6]], 6, 1.9, 'lid'); s.tone(f, ink, [[x - 1, -3.2], [x + 1, -3.2], [x + 1, -5.2], [x - 1, -5.2]], 0, 1.8, 'port'); s.tone(f, hull, poly(8, 0.74, 0.74, x, -4.3), 5, 2, 'gun'); s.tone(f, lit, poly(6, 0.4, 0.4, x, -4.3), 3, 2.1, 'mouth'); }
  // three masts, two sails on each, all of them torn
  for (const [x, h, w, torn] of [[-11, 14, 4.6, 0], [0, 18, 6, 1], [10, 13.4, 4.4, 2]] as const) {
    s.tone(f, hull, [[x - 0.32, -1], [x + 0.32, -1], [x + 0.2, h + 1.4], [x - 0.2, h + 1.4]], 3, 0.4, 'mast');
    for (const [top, low, k] of [[h, h * 0.56, 0.74], [h * 0.52, 1.8, 1]] as const) {
      const W = w * k, d = top - low, belly = 0.9, R = (u: number, v: number): P2 => [x + 0.4 + u * W + belly * Math.sin(v * Math.PI) * 1.1, top - v * d + 0.3 * u * (1 - v)];
      const rag: P2[] = Array.from({ length: 9 }, (_, i) => { const u = 1 - i / 4; return R(u, 1 - (i % 2 ? 0.02 : 0.16 + 0.12 * ((i * 3 + torn) % 4))); });
      s.tone(f, sail, [R(-1, 0), R(0, 0), R(1, 0), R(1, 0.5), ...rag, R(-1, 0.5)], 4, 0.6, 'sail');
      s.tone(f, sail, [R(-1, 0), R(-0.45, 0), R(-0.5, 0.5), R(-0.55, 0.78), R(-1, 0.72), R(-1, 0.4)], 5, 0.7, 'sail'); s.tone(f, sail, [R(0.55, 0), R(1, 0), R(1, 0.72), R(0.6, 0.76), R(0.5, 0.4)], 3, 0.7, 'sail');
      const a = R(0.1 - torn * 0.2, 0.42); s.tone(f, ink, [a, [a[0] + 0.9, a[1] - 0.5], [a[0] + 0.5, a[1] - 1.7], [a[0] - 0.5, a[1] - 1.1]], 0, 0.8, 'tear');
      s.tone(f, hull, [[x - W - 0.5, top + 0.35], [x + W + 0.8, top + 0.55], [x + W + 0.8, top + 0.1], [x - W - 0.5, top - 0.15]], 4, 0.9, 'yard');
    }
  }
  for (const [a, b] of [[[0, 19], [-11, 15]], [[0, 19], [10, 14.4]], [[10, 14.4], [21.6, 3.4]], [[-11, 15], [-19.6, 2.4]]] as const) s.tone(f, hull, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] - 0.22], [a[0], a[1] - 0.22]], 4, 0.2, 'rope');
}
const px = paintThing({ build: ship, rim: null }, 330);
writeFileSync(process.argv[2], Buffer.concat([Buffer.from(Uint32Array.of(px.w, px.h).buffer), Buffer.from(Uint8Array.from(px.d))]));
