// THE CLOCKWORK DRAGON, looked at while it is made: rows of poses from eight ways, enlarged.   node --import tsx tools/tinkerer_dragon_try.ts <out.png> [k]
import { writeFileSync } from 'node:fs';
import { dragon } from '../src/art/tinkerer_dragon';
import type { DragonPose } from '../src/art/tinkerer_dragon';
import { paintShop } from '../src/art/tinkerer_machines';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [out, k0] = process.argv.slice(2), K = Number(k0 ?? 4), S = 72, A = { w: S, h: S, ax: S / 2, ay: S / 2 };
const base: DragonPose = { yaw: 0, pitch: 0, roll: 0, open: 1, raise: 12, sweep: 6, jaw: 0.3, key: 20, fire: 1, neck: 0.6 };
const ROWS: [string, Partial<DragonPose>][] = [['spread', {}], ['beat up', { raise: 46, sweep: 0 }], ['beat down', { raise: -22, sweep: 14 }], ['shut, climbing', { open: 0, raise: 30, sweep: 40, pitch: 68, jaw: 0, neck: 0.1 }], ['banked', { roll: 38, raise: 14, sweep: 20 }], ['dive', { pitch: -38, open: 0.8, raise: 26, sweep: 40, jaw: 1, neck: 0.1 }]];
const W = S * K * 8, H = S * K * ROWS.length, px = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) px.set([74, 78, 104, 255], i * 4);
const t0 = Date.now();
ROWS.forEach(([, p], r) => { for (let i = 0; i < 8; i++) { const d = paintShop(dragon({ ...base, ...p, yaw: i * 45, key: i * 40 }), [0, 0, 0], A).px; for (let y = 0; y < S * K; y++) for (let x = 0; x < S * K; x++) { const o = (Math.floor(y / K) * S + Math.floor(x / K)) * 4, a = d.d[o + 3] / 255; if (!a) continue; const q = ((r * S * K + y) * W + i * S * K + x) * 4; for (let c = 0; c < 3; c++) px[q + c] = d.d[o + c] * a + px[q + c] * (1 - a); } } });
console.log((Date.now() - t0) / (8 * ROWS.length), 'ms a picture');
writeFileSync(out, pngRGBA({ w: W, h: H, d: px } as never));
