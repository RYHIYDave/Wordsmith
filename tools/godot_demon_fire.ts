// THE GODOT PORT: THE DEMON'S FIRE (godot/scripts/heroes/demon_look.gd): what his Blaze is drawn with, and where on him it burns.
//   his fire's tongues, four sizes, eight pictures each, cool (his cyan) and white-hot (the ring at its widest): `f<size>:<i>`, `w<size>:<i>`
//   the fire ripped up out of the floor under each he pays out (Damning): a tall jet of it, `rip:<i>`
//   demon_fire.json `at`: where his claws, wrists, elbows, shoulders and back are in every picture of his (art/shadow_art.ts
//     shadowDemonSet's lists, and list 200, his roar), game pixels from his floor point, and whether each is behind him as he is seen:
//     from the sculpt's own bones, so that the fire is on his claws and not near them. Bytes, base64: for each picture POINTS times
//     (x + 128, y + 160, 1 before him / 0 behind).
//   npx tsx tools/godot_demon_fire.ts   -> godot/assets/heroes/demon_fire.png + demon_fire.json
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { Light, fire } from '../src/dev/warlock_fx';
import { HELL } from '../src/dev/sculpt_warlock';
import { jet, nearEye, onRig } from '../src/dev/demon_fx';
import { RIG_CANVAS } from '../src/dev/sculpt_demon_rig';
import { SS } from '../src/dev/demon_moves';
import { WOLF_B } from '../src/dev/demon_new';
import { SHADOW_STAND_LONG, shadowMoves, shadowPose } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';
import { solve } from '../src/art/skeleton';
import type { Posed, V3 } from '../src/art/skeleton';
import { SHADOW_MIRRORS } from '../src/art/shadow_art';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';

paintWithoutCanvas();
gameSwitches();
const G = 2;
const WHITE = ['#22d0e0', '#b8fff8', '#ffffff', '#ffffff'];
const pics = new Map<string, Sprite>();
const piece = (w: number, h: number, ax: number, ay: number, pal: readonly string[], paint: (l: Light) => void): Sprite => {
  const px = new Px(w, h);
  const l = new Light();
  paint(l);
  l.lay(px, pal);
  return px.sprite(ax, ay, G);
};
const SIZES = [2.4, 3.9, 5.8, 8.2];
SIZES.forEach((s, k) => {
  for (let i = 0; i < 8; i++) {
    pics.set(`f${k}:${i}`, piece(130, 90, 65, 68, HELL, (l) => fire(l, 65, 68, s, i * 0.09 + k)));
    pics.set(`w${k}:${i}`, piece(130, 90, 65, 68, WHITE, (l) => fire(l, 65, 68, s * 1.12, i * 0.09 + k)));
  }
});
for (let i = 0; i < 14; i++) {
  const u = i / 13;
  const size = u < 0.15 ? 5 + u * 40 : 11 * (1 - (u - 0.15) / 0.85);
  pics.set(`rip:${i}`, piece(120, 110, 60, 92, u < 0.35 ? WHITE : HELL, (l) => jet(l, 60, 92 - Math.round(u * 26), size, u * 0.7, 0, 96)));
}

// WHERE HE BURNS
const SIDES: MoreSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
// (his hands as he holds them since he is painted anew: src/dev/shadow_moves.ts holding)
DEMON_ANEW.on = !process.argv.includes('mirrors');
const moves = shadowMoves();
const at30 = (n: number): number[] => Array.from({ length: n }, (_, i) => i / 30);
const over = (t0: number, t1: number, n: number): number[] => Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * i) / (n - 1));
const long30 = (m: ShadowMove, t0 = 0): number[] => Array.from({ length: Math.ceil((m.long - t0) * 30 - 1e-6) + 1 }, (_, i) => Math.min(m.long, t0 + i / 30));
const others = moves.slice(-6);
const lists: Record<string, { m: ShadowMove; t: number[]; way?: number }> = {
  0: { m: moves[0], t: at30(Math.round(SHADOW_STAND_LONG * 30)) },
  2: { m: moves[1], t: Array.from({ length: Math.round(moves[1].long * 60) }, (_, i) => i / 60) },
  1: { m: moves[4], t: Array.from({ length: Math.round(moves[4].long * 60) + 1 }, (_, i) => i / 60) },
  14: { m: moves[2], t: long30(moves[2]) },
  19: { m: moves[3], t: long30(moves[3]) },
  20: { m: others[0], t: long30(others[0]) },
  39: { m: others[1], t: over(SS.burst / 30, SS.out / 30, 10) },
  45: { m: others[1], t: long30(others[1], SS.out / 30) },
  200: { m: others[2], t: long30(others[2]) },
};
for (let r = 0; r < 8; r++) lists[6 + r] = { m: moves[5 + r], t: long30(moves[5 + r]) };
for (let w = 0; w < 4; w++) {
  lists[15 + w] = { m: moves[13 + w], t: long30(moves[13 + w]), way: w };
  lists[125 + w] = { m: moves[17 + w], t: long30(moves[17 + w]), way: w };
}
const mid = (a: V3, b: V3, k = 0.5): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** His points, from his claws up: both claws, both forearms, both elbows, both upper arms, both shoulders, his back from between them down. */
function spots(m: ShadowMove, t: number): V3[] {
  const s = solve(WOLF_B, shadowPose(m, t) as Posed);
  const hips = mid(s.hipL as V3, s.hipR as V3);
  const top = mid(s.shoulderL as V3, s.shoulderR as V3);
  return [s.handL, s.handR, mid(s.handL, s.elbowL), mid(s.handR, s.elbowR), s.elbowL, s.elbowR, mid(s.elbowL, s.shoulderL), mid(s.elbowR, s.shoulderR),
    s.shoulderL, s.shoulderR, mid(hips, top, 0.35), mid(hips, top, 0.7), mid(hips, top, 1.05)] as V3[];
}
const at: Record<string, string[]> = {};
const lens: Record<string, number> = {};
let points = 0;
for (const key of Object.keys(lists)) {
  at[key] = SIDES.map((side) => {
    // (since he is painted anew, tools/demon_anew_bake.ts, each of his eight sides is truly turned; `mirrors`: as the pictures before, three of them mirrored)
    const of = process.argv.includes('mirrors') ? (SHADOW_MIRRORS as Record<string, MoreSide | undefined>)[side] : undefined;
    // (his roar, among the man's own pictures, is truly turned from every side)
    const flip = of !== undefined && key !== '200';
    const turn = MORE_TURN[flip ? (of as MoreSide) : side];
    let l = lists[key];
    // (mirrored, his walking to his left is the picture's walking to his right: art/shadow_art.ts `ways`)
    if (flip && (l.way === 1 || l.way === 3)) l = lists[Number(key) + (l.way === 1 ? 2 : -2)];
    const out: number[] = [];
    for (const t of l.t) {
      const ps = spots(l.m, t);
      points = ps.length;
      const body = nearEye(ps[11], 'front', turn);
      for (const p of ps) {
        const [x, y] = onRig(p, 'front', turn);
        const dx = (x - RIG_CANVAS.ax) / 2 * (flip ? -1 : 1);
        const dy = (y - RIG_CANVAS.ay) / 2;
        out.push(Math.max(0, Math.min(255, Math.round(dx + 128))), Math.max(0, Math.min(255, Math.round(dy + 160))), nearEye(p, 'front', turn) >= body - 1 ? 1 : 0);
      }
    }
    lens[key] = l.t.length;
    return Buffer.from(out).toString('base64');
  });
}

function png(w: number, h: number, rgba: Uint8ClampedArray): Uint8Array {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const be = (n: number): number[] => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const chunk = (type: string, data: Uint8Array): number[] => {
    const td = new Uint8Array(4 + data.length);
    for (let i = 0; i < 4; i++) td[i] = type.charCodeAt(i);
    td.set(data, 4);
    return [...be(data.length), ...td, ...be(crc32(td) >>> 0)];
  };
  return new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', new Uint8Array([...be(w), ...be(h), 8, 6, 0, 0, 0])), ...chunk('IDAT', deflateSync(raw, { level: 9 })), ...chunk('IEND', new Uint8Array(0))]);
}
// (each trimmed to what is painted in it, its anchor moved with it)
const SHEET_W = 1024;
const placed: Record<string, [number, number, number, number, number, number]> = {};
const trims = new Map<string, { x0: number; y0: number; w: number; h: number }>();
let cx = 0;
let cy = 0;
let rowH = 0;
for (const [key, s] of pics) {
  const p = paintingOf(s);
  let x0 = p.w;
  let y0 = p.h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3] > 0) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = 0; y1 = 0; }
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  trims.set(key, { x0, y0, w, h });
  if (cx + w > SHEET_W) { cx = 0; cy += rowH + 1; rowH = 0; }
  // (density 2: a picture pixel of the painting is one of the sheet's; the anchor in picture pixels, from the trimmed corner)
  placed[key] = [cx, cy, w, h, s.ax * 2 - x0, s.ay * 2 - y0];
  cx += w + 1;
  rowH = Math.max(rowH, h);
}
const H = cy + rowH;
const sheet = new Uint8ClampedArray(SHEET_W * H * 4);
for (const [key, s] of pics) {
  const [sx, sy, w, h] = placed[key];
  const t = trims.get(key)!;
  const p = paintingOf(s);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = ((t.y0 + j) * p.w + t.x0 + i) * 4;
    const d = ((sy + j) * SHEET_W + sx + i) * 4;
    for (let c = 0; c < 4; c++) sheet[d + c] = p.d[o + c];
  }
}
writeFileSync('godot/assets/heroes/demon_fire.png', png(SHEET_W, H, sheet));
writeFileSync('godot/assets/heroes/demon_fire.json', JSON.stringify({ pics: placed, points, lens, at }));
console.log(`demon fire: ${pics.size} pictures in a ${SHEET_W}x${H} sheet; ${points} points in ${Object.values(lens).reduce((a, b) => a + b, 0) * 8} pictures of his`);
