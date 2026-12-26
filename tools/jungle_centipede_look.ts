// THE GIANT CENTIPEDE TO LOOK AT (src/art/jungle_centipede.ts):  node <bundle> <out dir> <what,...>    stands_<side>, bite_<n>, run_<n>_<side>, shape_<n>: a cut-out of each and its foot, at.json
import fs from 'node:fs';
import * as B from '../src/art/troll_way_beasts';
import * as C from '../src/art/jungle_centipede';
import { encodePng } from './png.mjs';
const [dir, want] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
for (const w of want.split(',')) {
  const [k, a = '0', b = '0'] = w.split('_'), n = Number(a), v = Number(b);
  const P = k === 'stands' ? C.centipede(n === 1 ? C.turnedOver(C.STANDS) : C.STANDS) : k === 'bite' ? C.centipede(C.BITE[n]) : k === 'run' ? C.centipede(C.runs(n / 8)) : C.centipede({ ...C.STANDS, spine: C.OTHERS[n][1] }, C.OTHERS[n][0]), yaw = ((k === 'stands' ? n : v) * Math.PI) / 2, t = Date.now(), o = B.beast(P, yaw);
  fs.writeFileSync(`${dir}/${w}.png`, encodePng(o.w, o.h, o.d)); const s = B.shade(P, yaw), sh = new Uint8Array(s.w * s.h * 4); for (let i = 0; i < s.w * s.h; i++) if (s.d[i]) sh.set([14, 16, 44, 120], i * 4); fs.writeFileSync(`${dir}/${w}_shade.png`, encodePng(s.w, s.h, sh));
  fs.writeFileSync(`${dir}/${w}.json`, JSON.stringify({ ax: o.ax, ay: o.ay, sx: s.ax, sy: s.ay })); console.log(w, o.w, o.h, `${Date.now() - t} ms`);
}
