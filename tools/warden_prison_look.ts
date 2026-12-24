// THE WARDEN WEARS THE PRISON (art/warden_prison.ts): pictures of him, each a file.   npx tsx tools/warden_prison_look.ts <out dir> <pose,pose> <side,side>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_CANVAS, WD_TURN } from '../src/art/warden2_sculpt';
import { brokenSpike, fxSolid, greatGate, lampSolid, lockKey, paintAlone, paintGate, paintPrison, smashFx, spikeWall } from '../src/art/warden_prison';
import { PRISON_POSES, PRISON_STAND } from '../src/art/warden_prison_poses';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [dir, names, sides] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
// (what his hall does: `hall`: the great gate, its door, the wall of spikes, his lantern on the floor, the block and its chain)
if (names === 'hall') {
  const T = 39.19, C = { w: 420, h: 420, ax: 210, ay: 340 }, put = (n: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => writeFileSync(`${dir}/${n}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  for (const [n, l] of [['', 0], ['up', 70]] as const) { put(`gg${n}`, paintAlone(greatGate(2 * T, false, l), WD_TURN.front, C)); put(`ggdoor${n}`, paintAlone(greatGate(2 * T, true, l), WD_TURN.front, C)); }
  for (let k = 0; k < 3; k++) put(`sp${k}`, paintAlone(spikeWall(T, 0, k), WD_TURN.front, C));
  for (let k = 0; k < 4; k++) { put(`bs${k}`, paintAlone(brokenSpike(k), WD_TURN.front, C)); put(`ho${k}`, paintAlone(brokenSpike(k, true), WD_TURN.front, C, false)); put(`sm${k}`, paintAlone(smashFx(k + 60), WD_TURN.front, C, false)); put(`spu${k}`, paintAlone(spikeWall(T, 1, k), WD_TURN.front, C)); }
  put('lockkey', paintAlone(lockKey(), WD_TURN.front, C));
  put('lamp', paintAlone(lampSolid(), WD_TURN.front, C)); put('block', paintAlone(fxSolid({ block: [0, 0, 12], chains: [[[10, 0, 8], [1.7 * T, 0, 4], 6]] }), WD_TURN.front, C)); put('blockb', paintAlone(fxSolid({ block: [0, 0, 12], chains: [[[10, 0, 8], [0.7 * T, 6, 3], 6]] }), WD_TURN.front, C));
  process.exit(0);
}
// (the lockdown's gates: `gate <0..1>`, 2.75 tiles long, both ways of the floor)
if (names === 'gate') { for (const s of ['front', 'frontL']) { const px = paintGate(2.75 * 39.19, Number(sides), WD_TURN[s], WD_CANVAS); writeFileSync(`${dir}/gate${sides}_${s}.png`, Buffer.from(encodePng(px.w, px.h, px.d))); } process.exit(0); }
for (const n of names.split(',')) for (const s of (sides ?? 'front').split(',')) {
  if (!PRISON_POSES[n]) throw new Error(n);
  const px = paintPrison(PRISON_POSES[n], PRISON_STAND, WD_TURN[s], WD_CANVAS).px;
  writeFileSync(`${dir}/pri_${n}_${s}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
}
