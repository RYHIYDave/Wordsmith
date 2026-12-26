// THE NECROMANCER, DESIGNED NEW, C (art/necro_new_c.ts), looked at:  npx tsx tools/necro_new_c_look.ts <out dir> [look] [side,side] [norim]
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { paint7 } from '../src/art/anew_solid';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
import { LOOKS, NC_CANVAS, buildNecro } from '../src/art/necro_new_c';
import { encodePng } from './png.mjs';
const SPIN: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const [dir, name = 'c', sides = 'front,back,toward,side', norim] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const put = (n: string, p: Px): void => writeFileSync(`${dir}/${n}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
for (const s of sides.split(',')) {
  const C = NC_CANVAS, st = turnedStage(stage('front', C.ax, C.ay, C), SPIN[s]);
  put(s, paint7(buildNecro(LOOKS[name], st.eye), st, [], C.w, C.h, norim ? null : FRIEND_RIM).px);
}
