// THE TROLL CHIEFTAIN'S KILT MENDED: WHERE HIS PICTURES CHANGED. Each pose he is painted at (every frame of his stand, walk and
// struck; every 4th of his moves and death), from each side it is painted from, sculpted twice: with the kilt as main has it
// (`kilt: false`) and mended. Every pixel that differs is counted, and counted again if it is more than 3 pixels from any pixel of
// the kilt, the belt or its iron (old or new; the sculpt's own record of whose each pixel is): those would be changes elsewhere.
//   node_modules/.bin/tsx tools/audit/chieftain_kilt_where.ts
import { CHIEF8_SIDES } from '../../src/art/f9_bosses_art';
import { CHIEF9_CANVAS, CK, sculptChief9 } from '../../src/art/f9_bosses_sculpt';
import { CHIEF_MOVES, CHIEF_PLAY, chiefRedrawn } from '../../src/art/f9_bosses_moves';
import type { ChiefShown } from '../../src/art/f9_bosses_moves';

const YAW = 45;
const F9_FPS = 30;
const F9_DIE_FPS = 20;
// (his materials, in the order his sculpt makes them: the hide 0, the kilt 1, the belt's leather 2, the kilt's fur 3, ..., iron 6)
const KILTY = new Set([1, 2, 3, 6]);
const lists: [ChiefShown, number, number, number, boolean][] = [
  ['idle', CHIEF_PLAY.idle.frames, CHIEF_PLAY.idle.fps, 1, true],
  ['walk', CHIEF_PLAY.walk.frames, CHIEF_PLAY.walk.fps, 1, true],
  ['smash', Math.round(CHIEF_MOVES.smash.long * F9_FPS) + 1, F9_FPS, 4, false],
  ['die', Math.round(CHIEF_PLAY.dies * F9_DIE_FPS) + 1, F9_DIE_FPS, 4, true],
  ['reel', Math.round(CHIEF_PLAY.reel * F9_FPS) + 1, F9_FPS, 1, true],
  ['slam', Math.round(CHIEF_MOVES.slam.long * F9_FPS) + 1, F9_FPS, 4, false],
  ['warcry', Math.round(CHIEF_MOVES.warcry.long * F9_FPS) + 1, F9_FPS, 4, false],
  ['rush', Math.round(CHIEF_MOVES.rush.long * F9_FPS) + 1, F9_FPS, 4, false],
];
let frames = 0;
let changed = 0;
let px = 0;
let far = 0;
const farAt: string[] = [];
for (const [kind, n, fps, every, allSides] of lists) {
  let lf = 0;
  let lpx = 0;
  for (const [side, w] of Object.entries(CHIEF8_SIDES)) {
    if (!allSides && !w.moves) continue;
    for (let i = 0; i < n; i += every) {
      const pose = chiefRedrawn(kind, i / fps);
      const a = sculptChief9(w.view, pose, YAW + w.turn, CHIEF9_CANVAS, { arm: true, k: CK, kilt: false });
      const b = sculptChief9(w.view, pose, YAW + w.turn, CHIEF9_CANVAS, { arm: true, k: CK });
      frames++;
      const W = a.px.w;
      const H = a.px.h;
      const near = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = y * W + x;
        if (!KILTY.has(a.stuff[k]) && !KILTY.has(b.stuff[k])) continue;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const yy = y + dy;
          const xx = x + dx;
          if (yy >= 0 && yy < H && xx >= 0 && xx < W) near[yy * W + xx] = 1;
        }
      }
      let d = 0;
      let f = 0;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (let k = 0; k < W * H; k++) {
        const o = k * 4;
        if (a.px.d[o] === b.px.d[o] && a.px.d[o + 1] === b.px.d[o + 1] && a.px.d[o + 2] === b.px.d[o + 2] && a.px.d[o + 3] === b.px.d[o + 3]) continue;
        d++;
        if (!near[k]) {
          f++;
          y0 = Math.min(y0, Math.floor(k / W));
          y1 = Math.max(y1, Math.floor(k / W));
        }
      }
      if (d) changed++;
      px += d;
      far += f;
      lpx += d;
      if (d) lf++;
      if (f) farAt.push(`${side} ${kind} frame ${i}: ${f} pixels, rows ${y0} to ${y1}`);
    }
  }
  console.log(`${kind}: ${lf} poses changed, ${lpx} pixels`);
}
console.log(`ALL: ${changed} of ${frames} poses changed; ${px} pixels changed; ${far} of them more than 3 pixels from the kilt or belt`);
for (const s of farAt.slice(0, 40)) console.log(`  ${s}`);
