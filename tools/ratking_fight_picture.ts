// A PICTURE FOR A DECISION (docs/audit/2026-12-23/ratking/king_in_his_fight.png): the King as his entrance draws him, standing in his fight, and
// the same place with today's knot. Nothing of it is in the game.   npx tsx tools/ratking_fight_picture.ts <dir>   then, as tools/ratking_poses.ts:
//   WS_RK_SHOTS=<dir>/shots.json ... --only=ratkingposes --shots=<out>
import { writeFileSync } from 'node:fs';
import { Comp, placedBits, about } from '../src/art/ratking_parts';
import * as B from '../src/art/ratking_giant';
import * as H from '../src/art/ratking_herald';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const DIR = process.argv[2];
const HOME = [116.5, 88.5];
const c = new Comp(440, 330, 210, 250, 1);
// (his tail behind him along the floor: in his fight it comes out of no wall)
const P = { ...B.REARED, tail: [[-56, 0, 18], [-88, 6, 9], [-112, 26, 7], [-126, 54, 6], [-120, 82, 5]] as typeof B.REARED.tail };
B.giantInto(c, P, [0, 0, 0], 38);
c.add(placedBits(H.heraldBits(H.CROWNED), about(B.browOf(P), [0, 0, 1], 38), 18, H.HERALD_S));
c.light({ points: B.giantLights(P, [0, 0, 0], 38, 1), edge: { c: [120, 130, 158], w: 4.2, k: 0.7 }, lift: 1.28 });
const px = c.done(ENEMY_RIM);
writeFileSync(`${DIR}/king1.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
const hero = [HOME[0] + 3.7, HOME[1] - 1.7];
const base = { bars: false, hero, face: [-1, 0.4], frames: 330 };
writeFileSync(`${DIR}/shots.json`, JSON.stringify([
  { ...base, name: 'fight_king', fight: 'king', pics: [{ file: `${DIR}/king1.png`, ax: 210, ay: 250, scale: 1, at: HOME, before: 0 }], lights: [[...HOME, 45, 90, 1], [...HOME, 90, 60, 0.6], [...HOME, 8, 90, 0.8]], glows: [[HOME[0] + 1.6, HOME[1] - 1.2, 100, 0.4]] },
  { ...base, name: 'fight_knot', fight: 'own' },
]));
