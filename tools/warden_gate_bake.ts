// WHAT THE WARDEN'S HALL DOES, BAKED (src/art/warden_prison.ts): the great gate, its door, the wall of spikes, the holes it leaves, the floor broken by his
// stone.   npx tsx tools/warden_gate_bake.ts
// Makes godot/assets/monsters/warden_gate.png and .json: name -> [x, y, w, h, the floor's point in it x, y]. `..up`: hanging, `UP` lengths over the floor.
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { WD_TURN } from '../src/art/warden2_sculpt';
import { brokenSpike, dent, fxSolid, greatGate, lampSolid, lockKey, paintAlone, paintPrison, shackle, wallPoint } from '../src/art/warden_prison';
import { PINNED, PRISON_STAND, struck } from '../src/art/warden_prison_poses';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const T = 39.191835884530846, UP = 70, C = { w: 460, h: 520, ax: 230, ay: 420 }, at = (b: Parameters<typeof paintAlone>[0], rim = true): Px => paintAlone(b, WD_TURN.front, C, rim);
const all: [string, Px][] = [['bars', at(greatGate(2 * T, false, 0))], ['barsup', at(greatGate(2 * T, false, UP))], ['door', at(greatGate(4 * T, true, 0, T, 88))], ['doorup', at(greatGate(4 * T, true, UP, T, 88))]];
for (let k = 0; k < 3; k++) all.push([`in${k}`, at(wallPoint(T, false, k))]);
all.push(['up', at(wallPoint(T, true, 0))]);
for (let k = 0; k < 4; k++) all.push([`hole${k}`, at(brokenSpike(k, true), false)]);
for (let k = 0; k < 4; k++) all.push([`dent${k}`, at(dent(k + 3), false)]);
all.push(['block', at(fxSolid({ block: [0, 0, 12] }))], ['shackle', at(shackle())], ['lamp', at(lampSolid())], ['key', at(lockKey(), false)]);
all.push(['rubble', at(fxSolid({ stones: Array.from({ length: 9 }, (_, i) => [[Math.cos(i * 2.4) * (4 + 2.2 * i), Math.sin(i * 2.4) * (4 + 2.2 * i), 3], 7 - 0.5 * i] as const) }))]);
// (his hammer, lying where it fell out of his hand)
all.push(['hammer', paintPrison({ ...struck({ ...PINNED, grip: [-40, 0, 24], az: 0 }, 18, true), onlyHammer: 1 }, PRISON_STAND, WD_TURN.front, C).px]);
const cut = all.map(([n, p]) => {
  let [x0, x1, y0, y1] = [p.w, -1, p.h, -1];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!x0 || !y0 || x1 === p.w - 1 || y1 === p.h - 1) console.log(`CUT: ${n}`);
  return { n, p, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}).sort((a, b) => b.h - a.h);
const W = 1024;
let [X, Y, row] = [0, 0, 0];
const map: Record<string, number[]> = {}, put = cut.map((c) => { if (X + c.w > W) { X = 0; Y += row + 1; row = 0; } const q = { c, X, Y }; map[c.n] = [X, Y, c.w, c.h, C.ax - c.x0, C.ay - c.y0]; X += c.w + 1; row = Math.max(row, c.h); return q; });
const H = Y + row, o = new Uint8ClampedArray(W * H * 4);
for (const { c, X: x, Y: y } of put) for (let j = 0; j < c.h; j++) o.set(c.p.d.subarray(((c.y0 + j) * C.w + c.x0) * 4, ((c.y0 + j) * C.w + c.x0 + c.w) * 4), ((y + j) * W + x) * 4);
writeFileSync('godot/assets/monsters/warden_gate.png', Buffer.from(encodePng(W, H, o)));
writeFileSync('godot/assets/monsters/warden_gate.json', JSON.stringify({ up: UP, pics: map }));
console.log(`WARDEN GATE: ${all.length} pictures, ${W} by ${H}`);
