// THE CULT ANEW, pictures to look at: node --import tsx tools/cult_look.ts <out.png> <who:look:pose,...> ... [--sides=0,1,2,3] [--z=3]
// [--crop=x,y,w,h from the foot] [--bg=2a2636]. A pose: `rest`, or <list>/<frame> of art/cult_moves.ts.
import fs from 'node:fs';
import { CULT_CANVAS as C, REST_OF, paintCult } from '../src/art/cult_anew';
import type { CuPose, Who } from '../src/art/cult_anew';
import { DESERT_SIDES } from '../src/art/desert_kit';
import { encodePng } from './png.mjs';

const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const [out, ...rows] = args.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1,2,3').split(',').map(Number);
const z = Number(opt('z', '3'));
const [cx, cy, cw, ch] = opt('crop', '-34,-74,68,92').split(',').map(Number);
const bg = parseInt(opt('bg', '2a2636'), 16);
const moves = fs.existsSync(new URL('../src/art/cult_moves.ts', import.meta.url)) ? await import('../src/art/cult_moves') : null;
const cells = rows.map((r) => { const [w, l, ps] = r.split(':'); return ps.split(',').flatMap((p) => sides.map((s) => ({ w: w as Who, l: Number(l), p, s }))); });
const W = Math.max(...cells.map((c) => c.length)) * cw * z;
const H = rows.length * ch * z;
const d = new Uint8Array(W * H * 4);
for (let k = 0; k < W * H; k++) d.set([bg >> 16, (bg >> 8) & 255, bg & 255, 255], k * 4);
const t0 = Date.now();
cells.forEach((row, j) => row.forEach((c, i) => {
  const [list, f] = c.p.split('/');
  const q: CuPose = c.p === 'rest' || !moves ? REST_OF[c.w] : (moves as { poseOf: (w: Who, l: number, m: string, f: number) => CuPose }).poseOf(c.w, c.l, list, Number(f));
  const p = paintCult(c.w, c.l, DESERT_SIDES[c.s].yaw, q).px;
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const X = C.ax + cx + Math.floor(x / z), Y = C.ay + cy + Math.floor(y / z);
    if (X < 0 || Y < 0 || X >= p.w || Y >= p.h) continue;
    const q0 = (Y * p.w + X) * 4;
    const a = p.d[q0 + 3] / 255;
    if (!a) continue;
    const o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    for (let n = 0; n < 3; n++) d[o + n] = d[o + n] * (1 - a) + p.d[q0 + n] * a;
  }
}));
console.log(`${Date.now() - t0} ms`);
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
