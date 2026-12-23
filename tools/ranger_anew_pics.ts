// THE RANGER PAINTED ANEW: raw pictures of him, today's painter or the new one (tools/ranger_anew_pics.py lays them out). Nothing of
// the game imports it.
//   node --import tsx tools/ranger_anew_pics.ts <dir> <up|anew> <move>:<seconds>:<side> ...
// Each is a 176 x 176 PNG with his floor point at (84, 132), his feather hung as the game hangs it.
// @ts-ignore - node typings are not part of this project
import { deflateSync } from 'node:zlib';
// @ts-ignore
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { FEATHER, Tails } from '../src/engine/tails';
import { RANGER_TAILS } from '../src/art/hero_ranger';
import { CANVAS3 } from '../src/art/skin';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { paintRuMove } from '../src/art/ranger_up_art';
import type { RuSide } from '../src/art/ranger_up';
import { RU_MOVES } from '../src/art/ranger_up_moves';

declare const process: { argv: string[] };
const W = CANVAS3.w, H = CANVAS3.h;
const TW = 192, TH = 152, THW = 96, TUP = 112;

const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b: Uint8Array): number => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
export function pngOf(w: number, h: number, d: ArrayLike<number> & { subarray(a: number, b: number): ArrayLike<number> }): Uint8Array {
  const chunk = (type: string, data: Uint8Array): Uint8Array => {
    const o = new Uint8Array(12 + data.length), dv = new DataView(o.buffer);
    dv.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) o[4 + i] = type.charCodeAt(i);
    o.set(data, 8);
    dv.setUint32(8 + data.length, crc(o.subarray(4, 8 + data.length)));
    return o;
  };
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const ih = new Uint8Array(13), dv = new DataView(ih.buffer);
  dv.setUint32(0, w);
  dv.setUint32(4, h);
  ih[8] = 8;
  ih[9] = 6;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** Him at a moment, his feather hung as it would be: the bones played from half a second before (painted by today's painter, for
 * where the quill is only), then the moment itself. */
function still(key: string, t: number, side: RuSide, anew: boolean): Px {
  const tails = new Tails(RANGER_TAILS);
  const facing = side === 'frontL' || side === 'sideL' || side === 'backL' ? -1 : 1;
  let f = null as ReturnType<typeof paintRuMove> | null;
  for (let i = 12; i >= 0; i--) {
    RANGER_ANEW.on = FEATHER.barbs = anew;
    f = paintRuMove(RU_MOVES[key], Math.max(0, t - i / 30), side);
    tails.step(1 / 30, f.tails!.map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), f.ax / 2, f.ay / 2, facing, 0, 0);
  }
  const g = f!, out = new Px(W, H), sh = g.ax - CANVAS3.ax;
  const lay = (d: ArrayLike<number>, w: number, h: number, dx: number, dy: number): void => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, X = x + dx, Y = y + dy;
      if (!d[i + 3] || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      for (let k = 0; k < 4; k++) out.d[(Y * W + X) * 4 + k] = k === 3 && w === TW ? 255 : d[i + k];
    }
  };
  for (const over of [false, true]) {
    const b = new Uint8ClampedArray(TW * TH * 4);
    if (tails.paint(b, over)) lay(b, TW, TH, CANVAS3.ax - THW, g.ay - TUP);
    if (!over) lay(g.px.d, W, H, -sh, 0);
  }
  return out;
}

if (process.argv[1].endsWith('ranger_anew_pics.ts')) {
  const [dir, who, ...jobs] = process.argv.slice(2);
  mkdirSync(dir, { recursive: true });
  let ms = 0;
  for (const j of jobs) {
    const [m, t, side] = j.split(':');
    const t0 = performance.now();
    writeFileSync(`${dir}/${who}_${m}_${t}_${side}.png`, pngOf(W, H, still(m, +t, side as RuSide, who === 'anew').d));
    ms += performance.now() - t0;
  }
  console.log(who, jobs.length, 'pictures,', (ms / jobs.length / 13).toFixed(0), 'ms a frame');
}
