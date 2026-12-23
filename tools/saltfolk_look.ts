// THE SALT FLAT'S MONSTERS, pictures to look at: node --import tsx tools/saltfolk_look.ts <out.png> <name[@yaw]> ... [--z=2] [--cols=4]
// or every pose apart, for the flat itself to be shot with (scripts/saltfolk/look.gd): --all=<dir> [--only=<start of a name>]
import fs from 'node:fs';
import { Px } from '../src/engine/px';
import { SALT_POSES, saltPose } from '../src/art/saltfolk_looks';
import { encodePng } from './png.mjs';

const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const all = opt('all', '');
if (all) {
  fs.mkdirSync(all, { recursive: true });
  for (const n of Object.keys(SALT_POSES)) if (n.startsWith(opt('only', ''))) for (const [i, y] of [45, 135, -45, 225].entries()) {
    const { px, C } = saltPose(n, y);
    fs.writeFileSync(`${all}/${n}_${i}.png`, encodePng(px.w, px.h, Buffer.from(px.d)));
    fs.writeFileSync(`${all}/${n}_${i}.json`, JSON.stringify([C.ax, C.ay]));
  }
} else {
  const [out, ...names] = args.filter((a) => !a.startsWith('--'));
  const z = Number(opt('z', '2'));
  const cols = Number(opt('cols', '4'));
  const cw = 200;
  const ch = 170;
  const W = cols * cw * z;
  const H = Math.ceil(names.length / cols) * ch * z;
  const d = new Uint8Array(W * H * 4);
  for (let k = 0; k < W * H; k++) { const x = Math.floor((k % W) / (cw * z)); const y = Math.floor(k / W) % (ch * z); d.set(y > ch * z * 0.8 && x % 2 ? [0xb4, 0xac, 0xb6, 255] : [0x6c, 0x4c, 0x74, 255], k * 4); }
  names.forEach((nm, i) => {
    const [n, y] = nm.split('@');
    const { px, C } = saltPose(n, Number(y ?? 45)) as { px: Px; C: { ax: number; ay: number } };
    const ox = (i % cols) * cw * z;
    const oy = Math.floor(i / cols) * ch * z;
    for (let Y = 0; Y < ch * z; Y++) for (let X = 0; X < cw * z; X++) {
      const sx = Math.floor(X / z) + C.ax - cw / 2;
      const sy = Math.floor(Y / z) + C.ay - 125;
      if (sx < 0 || sy < 0 || sx >= px.w || sy >= px.h) continue;
      const q = (sy * px.w + sx) * 4;
      const a = px.d[q + 3] / 255;
      const o = ((oy + Y) * W + ox + X) * 4;
      for (let c = 0; c < 3; c++) d[o + c] = d[o + c] * (1 - a) + px.d[q + c] * a;
    }
  });
  fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
}
