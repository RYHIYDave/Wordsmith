// THE NECROMANCER, DESIGNED NEW, C (art/necro_new_c.ts), looked at, each side a picture:  npx tsx tools/necro_new_c_look.ts <out dir> [look] [side,side] [norim]
import { mkdirSync, writeFileSync } from 'node:fs';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { LOOKS, paintNecro } from '../src/art/necro_new_c';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';
const [dir, name = 'c', sides = 'front,back,toward,side', norim] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
for (const s of sides.split(',')) { const p = paintNecro(s as WuSide, LOOKS[name], norim ? null : FRIEND_RIM).px; writeFileSync(`${dir}/${s}.png`, Buffer.from(encodePng(p.w, p.h, p.d))); }
