// WHAT GODOT NEEDS OF THE WAY TO THE TROLL CHIEFTAIN BESIDES ITS GROUND (jungle/troll_way.gd): the high grass in strips and where it stands (src/art/troll_way_grass.ts), where the river is
// and which way it runs. Written raw to <tmp>, then packed by tools/troll_way_pack.py into godot/assets/troll_city/way.solid (one byte a dot, lossless; the export takes every *.solid).
//   npx esbuild tools/troll_way_pictures.ts --bundle --platform=node --format=esm --outfile=<tmp>/p.mjs && node <tmp>/p.mjs <tmp dir> && python3 tools/troll_way_pack.py <tmp dir>
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as C from '../src/art/troll_city';
import * as G from '../src/art/troll_way_grass';
import { GH, GW, GX, GY } from '../src/art/troll_way_ground';
import { STEMS, WATER_TONES, wayStands } from '../src/art/troll_way';
import { MID, RIVER, STONES, inRiver, prints } from '../src/art/troll_way_plan';
import { cityJungle, cityLayout, cityWay } from './troll_city_files';

const dir = process.argv[2], floor = cityWay(), head: Record<string, unknown> = {}, put = (name: string, w: number, h: number, d: Uint8Array): void => { fs.writeFileSync(`${dir}/${name}.raw`, d); head[name] = { w, h }; };
fs.mkdirSync(dir, { recursive: true });
C.layCity(cityLayout(), cityJungle(), floor);
put('grass', G.SW, G.SH * G.STRIPS, G.strips());
const f = G.field(), fw = G.FIELD.w * G.FIELD.F, fh = G.FIELD.h * G.FIELD.F, sun = new Uint8Array(fw * fh);
for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) if (f.high[j * fw + i]) sun[j * fw + i] = A.floorAt(G.FIELD.x0 + (i + 0.5) / G.FIELD.F, G.FIELD.y0 + (j + 0.5) / G.FIELD.F)[0] ? 255 : 0;
put('high', fw, fh, f.high); put('tone', fw, fh, f.tone); put('sun', fw, fh, sun);
head.field = G.FIELD; head.strip = { w: G.SW, h: G.SH, n: G.STRIPS }; head.greens = [G.GREEN.split(' '), G.STRAW.split(' ')];
// (the river, one dot in two: how far from its bank, how far along; in the picture's dots from the hall's middle)
let x0 = GW, y0 = GH, x1 = 0, y1 = 0;
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (floor.wet[j * GW + i]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
x0 &= ~1; y0 &= ~1; const rw = (x1 - x0 + 2) >> 1, rh = (y1 - y0 + 2) >> 1, deep = new Uint8Array(rw * rh), run = new Uint8Array(rw * rh), side = new Uint8Array(rw * rh); let a0 = 1e9, a1 = 0;
const at = (i: number, j: number): [number, number, number] => { const sx = x0 + i * 2 + 1 - GX, sy = y0 + j * 2 + 1 - GY; return inRiver(MID + (sx / 32 + sy / 16) / 2, MID + (sy / 16 - sx / 32) / 2); };
for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) if (floor.wet[(y0 + j * 2) * GW + x0 + i * 2]) { const [, l] = at(i, j); a0 = Math.min(a0, l); a1 = Math.max(a1, l); }
for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) { const [d, l, s] = at(i, j), w = floor.wet[(y0 + j * 2) * GW + x0 + i * 2]; deep[j * rw + i] = w ? Math.max(8, Math.min(255, Math.round((d / 4.8) * 255))) : 0; side[j * rw + i] = Math.max(0, Math.min(255, Math.round(128 + (s / 6) * 127))); run[j * rw + i] = Math.max(0, Math.min(255, Math.round(((l - a0) / (a1 - a0)) * 255))); }
put('deep', rw, rh, deep); put('run', rw, rh, run); put('side', rw, rh, side);
head.river = { x: x0 - GX, y: y0 - GY, long: a1 - a0, wide: 4.8, tones: WATER_TONES.map((c) => c.map((v) => v.toString(16).padStart(2, '0')).join('')), stones: STONES };
// (his prints, [x, y, how fresh]; the river's middle; the stems he has broken: what moves on them, jungle/way_life.gd)
const r2 = (v: number): number => Math.round(v * 100) / 100;
head.prints = prints().map((p) => [r2(p.x), r2(p.y), r2(p.fresh)]); head.runs = RIVER; head.stems = STEMS; head.hard = wayStands().hard.map((q) => q.map(r2));
fs.writeFileSync(`${dir}/head.json`, JSON.stringify(head));
