// THE RACK, looked at while it is made: asleep, half awake, awake, from eight sides.   node --import tsx tools/tinkerer_rack_try.ts <out.png> [k]
import { writeFileSync } from 'node:fs';
import { FAN, ON, burrow, footOf, halfWheel } from '../src/art/tinkerer_dragon';
import { P, frame, paintShop } from '../src/art/tinkerer_machines';
import { MORE_TURN } from '../src/art/sides_more';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [out, k0] = process.argv.slice(2), K = Number(k0 ?? 4), S = 84, A = { w: S, h: S, ax: S / 2, ay: S / 2 + 14 };
const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;
const W = S * K * 8, H = S * K * 3, px = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) px.set([74, 78, 104, 255], i * 4);
for (let r = 0; r < 3; r++) SIDES.forEach((side, i) => {
  const yaw = MORE_TURN[side] - 45, F = frame([0, 0, 0], yaw), parts = FAN.map((_, n) => ({ n, p: P(F, ...(footOf(n, i) as [number, number, number])) }));
  const lay = (d: { w: number; h: number; d: Uint8ClampedArray }): void => { for (let y = 0; y < S * K; y++) for (let x = 0; x < S * K; x++) { const o = (Math.floor(y / K) * S + Math.floor(x / K)) * 4, a = d.d[o + 3] / 255; if (!a) continue; const q = ((r * S * K + y) * W + i * S * K + x) * 4; for (let c = 0; c < 3; c++) px[q + c] = d.d[o + c] * a + px[q + c] * (1 - a); } };
  const units = parts.sort((a, b) => b.p[1] - a.p[1]).map(({ n, p }) => { const on = r === 2 || (r === 1 && n < 4); return () => burrow({ yaw, fan: FAN[n], tip: 0, lid: on ? 1 : 0, out: on ? 1 : 0, look: yaw + [0, 20, -30, 35, 10, -15, 25, -25][n], jaw: n % 3 === 1 ? 0.8 : 0, eyes: 1 }, p); });
  lay(paintShop(halfWheel(yaw, P(F, ON[i], 0, 0)), [0, 0, 0], A).px as never); for (const u of units) lay(paintShop(u(), [0, 0, 0], A).px as never); for (const u of units) lay(paintShop(u(), [0, 0, 0], A, null).px as never);
});
writeFileSync(out, pngRGBA({ w: W, h: H, d: px } as never));
