// The Prince's entrance: its motion on contact sheets (nothing baked).  npx tsx tools/prince_motion_peek.ts <out dir>
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintHim } from '../src/art/prince_entrance';
import { windowLight, POOL } from '../src/art/prince_mask';
import * as S from '../src/art/prince_scene';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const out = process.argv[2];
const sheet = (n: string, list: Px[], cols: number, x0: number, y0: number, w: number, h: number, bg: [number, number, number]): void => {
  const p = new Px(w * cols, h * Math.ceil(list.length / cols));
  for (let i = 0; i < p.d.length; i += 4) p.d.set([...bg, 255], i);
  list.forEach((q, k) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * q.w + x + x0) * 4; const a = q.d[i + 3] / 255; if (a) { const o = ((Math.floor(k / cols) * h + y) * p.w + (k % cols) * w + x) * 4; for (let c = 0; c < 3; c++) p.d[o + c] = p.d[o + c] * (1 - a) + q.d[i + c] * a; } } });
  writeFileSync(`${out}/${n}.png`, Buffer.from(encodePng(p.w, p.h, p.d)));
};
const over = (a: Px, b: Px): Px => { const o = new Px(a.w, a.h); for (let i = 0; i < a.d.length; i += 4) { const k = b.d[i + 3] / 255; for (let c = 0; c < 3; c++) o.d[i + c] = a.d[i + c] * (1 - k) + b.d[i + c] * k; o.d[i + 3] = a.d[i + 3]; } return o; };
const L = windowLight();
sheet('m_waltz', Array.from({ length: 16 }, (_, i) => { const w = S.waltzAt((i / 16) * S.ROUND); return paintHim(w.pose, w.say, S.TURN); }), 8, 75, 65, 150, 130, [40, 24, 32]);
sheet('m_offer', Array.from({ length: 24 }, (_, i) => { const w = S.offerAt((i / 24) * 3.2); return paintHim(w.pose, w.say, S.TURN); }), 8, 75, 65, 150, 130, [40, 24, 32]);
sheet('m_shadow', [...Array.from({ length: 8 }, (_, i) => over(L, S.waltzShadow((i / 8) * S.ROUND))), ...[0.4, 1.35, 1.75, 2.25].map((s) => over(L, S.offerShadow(s)))], 12, 0, 0, POOL.w, POOL.h, [16, 14, 18]);
