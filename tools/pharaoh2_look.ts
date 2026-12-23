// A LOOK AT THE PHARAOH'S SOLID, nothing of the game: npx tsx tools/pharaoh2_look.ts <moment> <out.png> [grain] [turned, radians]
import fs from 'node:fs';
import { moment } from '../src/art/pharaoh2_poses';
import { paint } from '../src/art/pharaoh2_solid';
import { encodePng } from './png.mjs';
const [name, out, g = '1', turn = '0'] = process.argv.slice(2);
const t0 = Date.now(), { o, L } = moment(name, Number(turn));
const p = paint(o, { rim: true, g: Number(g), ...L });
for (let i = 0; i < p.d.length; i += 4) if (p.d[i + 3] < 255) { const a = p.d[i + 3] / 255; [26, 20, 44].forEach((c, j) => { p.d[i + j] = c + (p.d[i + j] - c) * a; }); p.d[i + 3] = 255; }
fs.writeFileSync(out, encodePng(p.w, p.h, p.d));
console.log(name, p.w, p.h, o.tris.length, 'pieces', Date.now() - t0, 'ms');
