// THE DEMON'S NEW MOVES, raw pictures of him on his whole canvas (440 by 400, his foot's point at 220, 276).
//   npx tsx tools/demon_moves_pics.ts <dir> <name=move:picture:side[:hot]> [...]     also `stand`, `run`: his own
//   with a fifth part `L,12` (his left's talons, from picture 12; `LR` both; then how broad and how torn) also <name>_fx.png, what they leave, 90 dots larger to every side
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { DEMON_ANEW, HOT } from '../src/art/demon_anew';
import { inkOf } from '../src/art/demon_solid';
import { DEMON_MOVES_ANEW, drawDemonMove } from '../src/art/demon_moves_anew';
import { drawShadowAt, shadowMoves } from '../src/dev/shadow_moves';
import { talonSheets } from '../src/art/demon_moves_anew_fx';
import { tipsAt } from './demon_moves_check';
import { WARLOCK_MOVES_ANEW, paintWarlockAnew } from '../src/art/demon_moves_anew_warlock';
import { WL_MOVES, paintWarlockUp } from '../src/art/warlock_up_art';

paintWithoutCanvas();
gameSwitches();
DEMON_ANEW.on = true;
export function png(w: number, h: number, d: Uint8Array | Uint8ClampedArray): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw)), part('IEND', Buffer.alloc(0))]);
}
const HELL = ['#e8ffff', '#b0fbf6', '#5eeef0', '#22d0e0', '#1396ac', '#0c5468'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const [dir, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const old = shadowMoves();
for (const w of what) {
  const [name, rest] = w.split('='), [key, f, side, hot, fx] = rest.split(':'), turn = MORE_TURN[side as MoreSide];
  if (key.startsWith('w_')) {
    // (the Warlock, laid with his foot's point where the Demon's is)
    const m = WARLOCK_MOVES_ANEW[key.slice(2)], p = m ? paintWarlockAnew(m, Number(f), side as 'side') : paintWarlockUp(WL_MOVES()[key.slice(2) as 'stand'], Number(f) / 30, side as 'side'), q = new Uint8Array(440 * 400 * 4), [ax, ay] = p.st.at([0, 0, 0]).map(Math.round);
    for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const X = x - ax + 220, Y = y - ay + 276; if (X >= 0 && Y >= 0 && X < 440 && Y < 400) q.set(p.px.d.subarray((y * p.px.w + x) * 4, (y * p.px.w + x) * 4 + 4), (Y * 440 + X) * 4); }
    writeFileSync(`${dir}/${name}.png`, png(440, 400, q));
    continue;
  }
  const d = DEMON_MOVES_ANEW[key] ? drawDemonMove(DEMON_MOVES_ANEW[key], Number(f), turn) : drawShadowAt('front', old[{ stand: 0, run: 1, slashL: 2, slashR: 3, damning: 21 }[key] as number], Number(f) / 30, turn);
  if (fx) {
    const [c, from, wide, tear, to] = fx.split(','), m = DEMON_MOVES_ANEW[key];
    const g = talonSheets(m, d, Number(f), turn, (mm, t) => { const p = tipsAt(mm, t); return { L: p.L, R: p.R, hands: { L: p.s.handL, R: p.s.handR } }; }, { which: c.split('') as ('L' | 'R')[], from: Number(from), wide: Number(wide ?? 11), tear: Number(tear ?? 0.6), ...(to ? { to: Number(to) } : {}) });
    const q = new Uint8Array(g.w * g.h * 4);
    g.tone.forEach((v, i) => { if (v) q.set([...HELL[v - 1], 255], i * 4); });
    writeFileSync(`${dir}/${name}_fx.png`, png(g.w, g.h, q));
  }
  if (hot) for (let i = 0; i < d.px.d.length; i += 4) if (d.px.d[i + 3] === 255) { const q = inkOf(d.px.d[i], d.px.d[i + 1], d.px.d[i + 2]); if (q >= 0) d.px.d.set([...HOT[q]], i); }
  writeFileSync(`${dir}/${name}.png`, png(d.px.w, d.px.h, d.px.d));
}
