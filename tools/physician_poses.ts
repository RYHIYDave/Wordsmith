// THE PHYSICIAN'S ENTRANCE (floor 14), ITS GREAT PICTURES, painted once each to be looked at in the game (check_physician_poses.gd): nothing
// baked for good.   npx tsx tools/physician_poses.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintEye, paintFace, paintThrough, GLASS_AT } from '../src/art/physician_eye';
import { paintPose } from '../src/art/physician_entrance';
import { PH_ACT_CANVAS } from '../src/art/physician_action';
import { AUD, LAMPS, paintAudience } from '../src/art/physician_theatre';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const put = (name: string, p: Px): void => writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
put('bowed', paintAudience({ up: () => 0, lit: () => true }));
put('turned', paintAudience({ up: () => 1, lit: () => true }));
put('wipe', paintPose('wipe').px);
put('rap', paintPose('rap').px);
put('eye', paintEye({ open: 1, look: [0, 0], pupil: 1 }));
put('through', paintThrough());
put('face', paintFace());
writeFileSync(`${dir}/pics.json`, JSON.stringify({ aud: AUD, lamps: LAMPS, him: PH_ACT_CANVAS, glass: GLASS_AT }));
