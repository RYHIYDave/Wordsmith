// THE CULT ANEW, pictures to look at: node --import tsx tools/cult_look.ts <out.png> <who:look:pose,...> ... [--sides=0,1,2,3] [--z=3]
// [--crop=x,y,w,h from the foot] [--bg=2a2636]. A pose: `rest`, or <list>/<frame> of art/cult_moves.ts.
import fs from 'node:fs';
import { CULT_CANVAS, KIN_CANVAS, KIN_LOOK, REST_OF, TONGUE, paintCult, tongue, tongueSize } from '../src/art/cult_anew';
import type { CuDrawn, CuPose, Who } from '../src/art/cult_anew';
import type { Px } from '../src/engine/px';
/** Eight sides, as the game numbers them (baked_figure.gd EIGHT_ORDER); the first four are every monster's. */
const YAWS = [45, 135, -45, 225, 0, -90, 180, 90];
const KIN8 = [45, 135, 0, -45, -90, 225, 180, 90];
import { encodePng } from './png.mjs';

/** The Flame with his crown and his ring laid on, as the game lays them (godot/scripts/cult_anew.gd _Fires). */
function burning(d: CuDrawn, q: CuPose, k: number): Px {
  const out = d.px.crop(0, 0, d.px.w, d.px.h);
  const put = (front: boolean): void => d.fires.forEach((o, i) => {
    const s = (o.crown ? q.crown : q.hem) * k;
    const z = tongueSize(o.crown, s);
    if (o.front !== front || z < 0) return;
    const T = tongue(o.kind, z, (i * 5 + Math.floor(q.flick * 16)) % 8);
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) {
      const a = (y * T.w + x) * 4;
      if (!T.d[a + 3]) continue;
      const X = Math.round(o.x) - TONGUE.w / 2 + x, Y = Math.round(o.y) - TONGUE.h + 4 + y, b = (Y * out.w + X) * 4;
      if (X < 0 || Y < 0 || X >= out.w || Y >= out.h || (!front && d.px.d[b + 3] === 255)) continue;
      out.d.set(T.d.subarray(a, a + 4), b);
    }
  });
  put(false); put(true);
  return out;
}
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
  const C = KIN_LOOK[c.w] ? KIN_CANVAS : CULT_CANVAS;
  const d0 = paintCult(c.w, c.l, (KIN_LOOK[c.w] ? KIN8 : YAWS)[c.s], q, C);
  const p = d0.fires.length ? burning(d0, q, Number(opt('life', '1'))) : d0.px;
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
