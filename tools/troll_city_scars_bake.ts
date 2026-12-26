// What the Chieftain does to the ground of the trolls' city, on one sheet (src/art/troll_city_scars.ts):   npx tsx tools/troll_city_scars_bake.ts
// and his roast (chief_jungle_meat.ts): on the spit, sixteen ways round (`roast0`..); the gnawed bone end over end (`gnaw0`..), and as it lies (`gnawn`).
// godot/assets/trollcity/scars.png, scars.json {name: [x, y, w, h, ax, ay]}, turf.png, earth.png (the two cloths, each by itself, that they can be laid on without an end).
import { writeFileSync } from 'node:fs';
import { paintSolid } from '../src/art/chief_anew';
import { gnawed, onTheSpit } from '../src/art/chief_jungle_meat';
import type { Solid7 } from '../src/art/anew_solid';
import * as T from '../src/art/troll_city_scars';
import { encodePng } from './png.mjs';
const all: T.Cloth[] = [T.pit(0), T.pit(1), T.pit(2), ...T.sods(), T.nick(0), T.nick(1), T.nick(2), T.nick(3), T.wreck(0), T.wreck(1), T.wreck(2)];
for (let k = 0; k < 8; k++) for (let n = 0; n < 3; n++) all.push(T.lane(k, n, 'rim'), T.lane(k, n, 'earth'));
// (the fire's light from under it: warm on what hangs lowest)
const underlit = (c: T.Cloth): void => { for (let x = 0; x < c.w; x++) { let y = c.h - 1; while (y >= 0 && !c.d[(y * c.w + x) * 4 + 3]) y--; for (let q = 1; q < 9 && y - q >= 0; q++) { const k = ((y - q) * c.w + x) * 4; if (!c.d[k + 3]) break; const v = q < 5 ? 0.62 - 0.09 * q : (x + q) & 1 ? 0.24 : 0; [255, 150, 60].forEach((t, z) => (c.d[k + z] += (t - c.d[k + z]) * v)); } } };
const solid = (name: string, b: Solid7): void => { const s = paintSolid(b, 'front', { w: 260, h: 200, ax: 130, ay: 110 }, false); all.push({ name, w: s.px.w, h: s.px.h, ax: s.ax, ay: s.ay, d: s.px.d }); };
for (let k = 0; k < 16; k++) { solid(`roast${k}`, onTheSpit(k * 22.5)); underlit(all[all.length - 1]); }
for (let k = 0; k < 8; k++) solid(`gnaw${k}`, gnawed(k * 45));
solid('gnawn', gnawed(12, true));
const cut = all.map((c) => { let x0 = c.w, x1 = 0, y0 = c.h, y1 = 0; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.d[(y * c.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }).sort((a, b) => b.h - a.h);
const W = 1024, at: Record<string, number[]> = {}; let x = 1, y = 1, row = 0;
for (const q of cut) { if (x + q.w + 1 > W) { x = 1; y += row + 1; row = 0; } at[q.c.name] = [x, y, q.w, q.h, q.c.ax - q.x0, q.c.ay - q.y0]; x += q.w + 1; row = Math.max(row, q.h); }
const H = y + row + 1, d = new Uint8ClampedArray(W * H * 4);
for (const q of cut) { const [gx, gy] = at[q.c.name]; for (let j = 0; j < q.h; j++) { const s = ((j + q.y0) * q.c.w + q.x0) * 4; d.set(q.c.d.subarray(s, s + q.w * 4), ((gy + j) * W + gx) * 4); } }
const DIR = 'godot/assets/trollcity/';
writeFileSync(`${DIR}scars.png`, encodePng(W, H, d)); writeFileSync(`${DIR}scars.json`, JSON.stringify(at));
for (const k of ['turf', 'earth'] as const) { const c = T.weave(k); let s = [0, 0, 0]; for (let i = 0; i < c.d.length; i += 4) for (const z of [0, 1, 2]) s[z] += c.d[i + z]; writeFileSync(`${DIR}${k}.png`, encodePng(c.w, c.h, c.d)); console.log(k, 'its middle tone', s.map((v) => Math.round(v / (c.w * c.h)).toString(16).padStart(2, '0')).join('')); }
console.log(`scars: ${cut.length} pictures, ${W} by ${H}`);
