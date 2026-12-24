// WHAT IS THE CANTOR'S IN HIS GORGE, painted anew (src/art/cantor_gorge.ts), baked for Godot:  npx tsx tools/bake_cantor_gorge.ts     then: godot --headless --path godot --import
// Makes godot/assets/act1/cantor_gorge.png and .json: each piece's place on it, and for each of floor 8's layings which of its pictures each stands in for.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GORGE, gorgePic } from '../src/art/cantor_gorge';
import { encodePng } from './png.mjs';
const names = Object.keys(GORGE) as (keyof typeof GORGE)[], pics: Record<string, number[]> = {}, cuts: { d: Uint8Array; w: number; h: number; x: number }[] = [];
let X = 0, H = 0;
for (const n of names) {
  const { px, ax, ay } = gorgePic(n);
  let x0 = px.w, x1 = -1, y0 = px.h, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) d.set(px.d.subarray(((y0 + y) * px.w + x0) * 4, ((y0 + y) * px.w + x1 + 1) * 4), y * w * 4);
  pics[n] = [X, 0, w, h, ax - x0, ay - y0]; cuts.push({ d, w, h, x: X }); X += w + 2; H = Math.max(H, h);
}
const sheet = new Uint8Array(X * H * 4);
for (const c of cuts) for (let y = 0; y < c.h; y++) sheet.set(c.d.subarray(y * c.w * 4, (y + 1) * c.w * 4), (y * X + c.x) * 4);
writeFileSync('godot/assets/act1/cantor_gorge.png', Buffer.from(encodePng(X, H, sheet)));
const layings: Record<string, Record<string, string>> = {};
for (const l of ['floor8v3', 'floor8v3_n1', 'floor8v3_n2', 'floor8v3_n3']) {
  const f = `godot/assets/looks/${l}_pics.json`, was = JSON.parse((existsSync(`${f}.gz`) ? gunzipSync(readFileSync(`${f}.gz`)) : readFileSync(f)).toString()) as Record<string, number[]>, to: Record<string, string> = {};
  for (const [k, p] of Object.entries(was)) if (p[6] >= 0) for (const n of names) if (GORGE[n].was.every((v, i) => p[i + 2] === v)) to[k] = n;
  layings[l] = to; console.log(l, JSON.stringify(to));
}
writeFileSync('godot/assets/act1/cantor_gorge.json', JSON.stringify({ pics, layings }));
console.log('sheet', X, H);
