// THE WARRIOR PAINTED ANEW: raw pictures of him, today's painter or the new one, his scarf's two ends hung and moved as the game does it
// (engine/tails.ts), each an RGBA PNG on one canvas; tools/warrior_anew_sheet.py lays the sheets out.
//   (weapon: axe, hammer, or a unique's id: art/sword_skins.ts, art/heavy_skins.ts; with an axe or a hammer the move is `rear` or `strike`)
//   npx tsx tools/warrior_anew_pics.ts <dir> <today|new> <move:seconds:side[:weapon]> [...]      -> <dir>/<who>_<n>.png
// @ts-ignore - node typings are not part of this project
import { deflateSync, crc32 } from 'node:zlib';
// @ts-ignore
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Tails } from '../src/engine/tails';
import type { TailRoot } from '../src/engine/tails';
import { WARRIOR_TAILS } from '../src/art/hero_warrior';
import { CANVAS3 } from '../src/art/skin';
import { paintWu } from '../src/art/warrior_up_art';
import { WARRIOR_ANEW, WA_TAILS } from '../src/art/warrior_anew';
import { AXE_CLEAVE, AXE_STAND, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_SMASH, HAMMER_STAND } from '../src/art/warrior_up_hammer_moves';
import { HEAVY_SKIN_OF } from '../src/art/heavy_skins';
import { SWORD_SKIN_OF } from '../src/art/sword_skins';
import type { WuFrame } from '../src/art/warrior_up';
import { WU_MOVES } from '../src/art/warrior_up_moves';
import { WU_SPIN } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';

declare const process: { argv: string[] };
paintWithoutCanvas();

function png(w: number, h: number, d: Uint8ClampedArray): Uint8Array {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const chunk = (type: string, data: Uint8Array): number[] => {
    const b = [...type].map((c) => c.charCodeAt(0)).concat([...data]);
    const u = (n: number): number[] => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    return [...u(data.length), ...b, ...u(crc32(new Uint8Array(b)) >>> 0)];
  };
  const hd = new Uint8Array(13), dv = new DataView(hd.buffer);
  dv.setUint32(0, w); dv.setUint32(4, h); hd[8] = 8; hd[9] = 6;
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', hd), ...chunk('IDAT', deflateSync(raw)), ...chunk('IEND', new Uint8Array(0))]);
}

const W = CANVAS3.w + 16, H = CANVAS3.h, PAX = CANVAS3.ax + 8, PAY = CANVAS3.ay;
const TW = 192, TH = 152, THW = 96, TUP = 112;
function picture(key: string, t: number, side: WuSide, weapon = ''): Px {
  const m = WU_MOVES[key], a = (WU_SPIN[side].spin * Math.PI) / 180, fx = Math.cos(a), fy = -Math.sin(a);
  const heavy = HEAVY_SKIN_OF[weapon as keyof typeof HEAVY_SKIN_OF], kind = heavy?.kind ?? weapon;
  const arms = kind === 'axe' ? { rear: AXE_STAND, strike: AXE_CLEAVE } : kind === 'hammer' ? { rear: HAMMER_STAND, strike: HAMMER_SMASH } : null;
  const at = (u: number): WuFrame => (arms ? paintAxe(arms[key as 'rear'], u, side, undefined, heavy) : paintWu(m, u, side, undefined, SWORD_SKIN_OF[weapon as keyof typeof SWORD_SKIN_OF]));
  const tails = new Tails(WARRIOR_ANEW.on ? WA_TAILS : WARRIOR_TAILS), runs = key.includes('run'), loop = m.motion.loop !== undefined;
  const was = WARRIOR_ANEW.on;
  let ox = 0, oy = 0;
  const lay = (dst: Px, over: boolean): void => {
    const buf = new Uint8ClampedArray(TW * TH * 4);
    if (!tails.paint(buf, over)) return;
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const i = (y * TW + x) * 4, X = x + PAX - THW, Y = y + PAY - TUP;
      if (buf[i + 3] === 0 || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      dst.d.set([buf[i], buf[i + 1], buf[i + 2], 255], (Y * W + X) * 4);
    }
  };
  const last = at(t);
  const dx = PAX - last.ax;
  // (the scarf's way up to the moment: a few pictures of today's painter would give the same roots, so the newest is asked only for its last)
  WARRIOR_ANEW.on = true;
  for (let u = loop ? t - 1 : -0.4; u <= t + 1e-6; u += 1 / 30) {
    const f = Math.abs(u - t) < 1e-3 ? last : at(Math.min(Math.max(0, u), t));
    if (runs) { ox += (fx - fy) * 16 * (4.6 / 30); oy += (fx + fy) * 8 * (4.6 / 30); }
    const roots: TailRoot[] = (f.tails ?? []).map((r) => ({ ...r, x: (r.x + dx) / 2, y: r.y / 2 }));
    for (let i = 0; i < 2; i++) tails.step(1 / 60, roots, PAX / 2, PAY / 2, fx - fy < -1e-6 ? -1 : 1, ox, oy);
  }
  WARRIOR_ANEW.on = was;
  const out = new Px(W, H);
  lay(out, false);
  for (let y = 0; y < H; y++) for (let x = 0; x < CANVAS3.w; x++) {
    const i = (y * CANVAS3.w + x) * 4, X = x + dx;
    if (last.px.d[i + 3] === 0 || X < 0 || X >= W) continue;
    out.d.set(last.px.d.subarray(i, i + 4), (y * W + X) * 4);
  }
  lay(out, true);
  return out;
}

const [dir, who, ...what] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
WARRIOR_ANEW.on = who === 'new';
const t0 = Date.now();
what.forEach((w, n) => {
  const [key, t, side, weapon] = w.split(':');
  const p = picture(key, Number(t), side as WuSide, weapon);
  writeFileSync(`${dir}/${who}_${String(n).padStart(2, '0')}.png`, png(W, H, p.d));
});
const [k0, , s0] = what[0].split(':');
const t1 = Date.now();
for (let i = 0; i < 12; i++) paintWu(WU_MOVES[k0], i / 12, s0 as WuSide);
console.log(`${who}: ${what.length} pictures in ${((t1 - t0) / 1000).toFixed(1)} s; one frame ${((Date.now() - t1) / 12).toFixed(0)} ms`);
