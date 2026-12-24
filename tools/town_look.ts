// THE TOWN ANEW, LOOKED AT as the phone shows it, before anything of it is baked: the real tool (src/art/solid/world.ts) on the real layout, one screen round the
// camera; then its people and the hero laid in at their own depth, as Godot would (townsfolk_anew.ts); snow in the air.
//   WS_TMP=<dir> npx tsx tools/town_look.ts --at=x,y [--box=x,y,w,h: only a piece of it] [--keep: the place as it was made last, only the people anew] [--bare]
//   out: <dir>/town.png (1266 x 584, or the piece)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as D from '../src/art/solid/deep';
import { MIST, layTown } from '../src/art/town_anew';
import { DEEP_AT, LIT_WINDOW, TOWN_DEEP } from '../src/art/town_deep';
import { encodePng } from './png.mjs';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', HANDS = 4, args = process.argv.slice(2), opt = (n: string): string | undefined => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const [cx, cy] = (opt('at') ?? '12.9,11.8').split(',').map(Number), [bx, by, w, h] = (opt('box') ?? '0,0,1266,584').split(',').map(Number);
const X0 = Math.round((cx - cy) * 32) - 633 + bx, Y0 = Math.round((cx + cy) * 16) - 315 + by; // (the phone's camera looks a little over the hero's head: he stands 23 dots under the middle)
if (args[0] === 'hand') {
  const k = Number(args[1]), laid = layTown(JSON.parse(fs.readFileSync('godot/assets/town/layout.json', 'utf8')), 1);
  // (what moves, at its first step; a new hero's town: a hatch, no cage)
  const at = Object.fromEntries((opt('steps') ?? '').split(',').filter(Boolean).map((q) => q.split(':'))) as Record<string, string>;
  for (const m of laid.movers) { const q = m.steps[Number(at[m.kind] ?? (m.kind === 'cage' ? 99 : 0))]; if (q) A.stood(q); }
  D.layDeep(TOWN_DEEP, false, A.rowOf(MIST));
  const c = new Uint8Array(w * h), d = new Float32Array(w * h), q = laid.stair, near: [number, number][] = [];
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) for (let i = 0; i < w; i++) {
    const x = X0 + i, y = Y0 + j, o = A.look(x, y, false), n = j * w + i, tx = ((x + 0.5) / 32 + (y + 0.5) / 16) / 2, ty = ((y + 0.5) / 16 - (x + 0.5) / 32) / 2;
    c[n] = o.c; d[n] = o.stand ? o.d : -1;
    if (o.z < 0.02 && !o.stand && tx > q.x0 && tx < q.x1 && ty > q.y0 && ty < q.y1) near.push([i, j]);
    // (beyond it: the near deep, and behind that the far one)
    if (!o.c) (c[n] = D.deepDot(D.wrap(x + DEEP_AT[0], D.PW), D.wrap(y + DEEP_AT[1], D.PH)) || 255), (d[n] = -2);
  }
  A.withWell(q, () => { for (const [i, j] of near) { const o = A.look(X0 + i, Y0 + j, false); if (o.c) c[j * w + i] = o.c; } });
  D.layDeep(TOWN_DEEP, true, A.rowOf(MIST));
  for (let n = 0; n < w * h; n++) if (c[n] === 255) c[n] = D.deepDot(D.wrap(X0 + (n % w), D.PW), D.wrap(Y0 + Math.floor(n / w), D.PH)) || 1;
  fs.writeFileSync(`${TMP}/town_${k}.bin`, Buffer.concat([Buffer.from(c.buffer), Buffer.from(d.buffer)]));
  if (!k) fs.writeFileSync(`${TMP}/town_tones.json`, JSON.stringify(A.NIGHT));
  process.exit(0);
}
if (!args.includes('--keep')) await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/town_look.ts', 'hand', String(k), ...args], { stdio: 'inherit' }).on('exit', (e) => (e ? no(new Error(`hand ${k}`)) : ok())))));
const T = JSON.parse(fs.readFileSync(`${TMP}/town_tones.json`, 'utf8')) as number[][], c = new Uint8Array(w * h), d = new Float32Array(w * h), rgba = new Uint8Array(w * h * 4);
for (let k = 0; k < HANDS; k++) { const b = fs.readFileSync(`${TMP}/town_${k}.bin`), e = new Float32Array(b.buffer.slice(b.byteOffset + w * h, b.byteOffset + w * h * 5)); for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) for (let n = j * w; n < j * w + w; n++) (c[n] = b[n]), (d[n] = e[n]); }
for (let n = 0; n < w * h; n++) rgba.set([...T[c[n]], 255], n * 4);
// (the one window lit out there: godot lays it; its place in the near deep's own dots)
for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const q = LIT_WINDOW, a = D.wrap(X0 + i + DEEP_AT[0] - (q.x - q.y) * 32 + 8, D.PW) - 8, b = D.wrap(Y0 + j + DEEP_AT[1] - (q.x + q.y) * 16 + q.z * A.ZPX + 12, D.PH) - 12; if (d[j * w + i] === -2 && a >= -2 && a < 2 && b >= -4 - a / 2 && b < 4 - a / 2) rgba.set([255, 206, 112, 255], (j * w + i) * 4); }
if (!args.includes('--bare') && fs.existsSync('src/art/townsfolk_anew.ts')) (await import('./town_people')).people(rgba, d, w, h, X0, Y0);
fs.writeFileSync(`${TMP}/town.png`, encodePng(w, h, rgba));
// (the three numbers of a place)
let dark = 0, light = 0; const L: number[] = [];
for (let n = 0; n < w * h; n++) { const v = Math.max(rgba[n * 4], rgba[n * 4 + 1], rgba[n * 4 + 2]); if (v < 16) dark++; if (v >= 128) light++; L.push(v); }
L.sort((a, b) => a - b);
console.log(`colours ${T.length}  nearly black ${((dark / w / h) * 100).toFixed(1)}%  light ${((light / w / h) * 100).toFixed(1)}%  middle ${L[L.length >> 1]}`);
