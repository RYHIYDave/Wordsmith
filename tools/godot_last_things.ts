// THE LAST OLD THINGS, baked (src/art/last_things.ts, cult_hold.ts; the hall itself: tools/godot_solid.ts hold):
//   npx tsx tools/godot_last_things.ts [small] [gate] [look]
//   -> godot/assets/things/small.png + small.json     the fallen wordsmith (two, searched or not), gold, the drop of life: colours, on one sheet
//      godot/assets/things/gate.png + gate.json       the cult's gate, altar, brazier, banner: a byte a dot, its number in the hold's colours (`tones`)
import fs from 'node:fs';
import { encodePng } from './png.mjs';
import { paintWithoutCanvas } from '../tests/helpers';
import * as A from '../src/art/solid/world';
import * as C from '../src/art/cult_hold';
import * as L from '../src/art/last_things';

const OUT = 'godot/assets/things', want = process.argv.slice(2), all = !want.some((w) => w === 'small' || w === 'gate');
fs.mkdirSync(OUT, { recursive: true });
type Pic = { key: string; w: number; h: number; ox: number; oy: number; d: Uint8Array | Uint8ClampedArray };
/** The pictures laid in rows on one sheet, `by` bytes a dot. */
function sheet(P: Pic[], W: number, by: number): { w: number; h: number; d: Uint8Array; at: Record<string, number[]> } {
  const at: Record<string, number[]> = {}; let x = 0, y = 0, row = 0;
  for (const p of [...P].sort((a, b) => b.h - a.h)) { if (x + p.w > W) (x = 0), (y += row + 1), (row = 0); at[p.key] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
  const h = y + row, d = new Uint8Array(W * h * by);
  for (const p of P) { const [X, Y] = at[p.key]; for (let j = 0; j < p.h; j++) d.set(p.d.subarray(j * p.w * by, (j + 1) * p.w * by), ((Y + j) * W + X) * by); }
  return { w: W, h, d, at };
}
if (all || want.includes('small')) {
  paintWithoutCanvas();
  const P: Pic[] = [], put = (key: string, t: L.Thing): void => { P.push({ key, w: t.w, h: t.h, ox: t.ax, oy: t.ay, d: t.d }); };
  for (const i of [0, 1] as const) { put(`body${i}`, L.fallen(i, false)); put(`body${i}:searched`, L.fallen(i, true)); }
  for (const i of [0, 1, 2] as const) put(`gold:${i}`, L.gold(i));
  for (let f = 0; f < 4; f++) put(`orb:${f}`, L.life(f));
  for (const w of ['key', 'spring'] as const) put(`bird:${w}`, L.birdPiece(w));
  for (const f of [2, 6, 10, 19]) {
    const own = C.FLOOR_PAVING[f].split(' ').map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]);
    for (const w of [0, 1]) { put(`hole${f}:${w}`, L.holes(!!w, own)); put(`plate${f}:${w}`, L.plate(!!w, own)); }
    for (let k = 0; k < 7; k++) put(`spike${f}:${k}`, L.spike(k, own));
  }
  const s = sheet(P, 512, 4);
  fs.writeFileSync(`${OUT}/small.png`, encodePng(s.w, s.h, s.d)); fs.writeFileSync(`${OUT}/small.json`, JSON.stringify(s.at));
  console.log('small', s.w, s.h);
}
/** A tongue of fire: as solid_place.gd `_live` draws its flames, in the fire's own tones. */
function flame(n: number): { w: number; h: number; d: Uint8Array } {
  const w = 24, h = 36, d = new Uint8Array(w * h), r = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); }, F = A.rowOf(C.FIRE);
  const fill = (x: number, y: number, a: number, b: number, c: number): void => { for (let j = Math.max(0, y); j < Math.min(h, y + b); j++) for (let i = Math.max(0, x); i < Math.min(w, x + a); i++) d[j * w + i] = c; };
  for (let c = 0; c < 4; c++) { const wide = [10, 8, 4, 2][c], high = [32, 23, 14, 7][c], t = F + [3, 5, 7, 8][c]; for (let x = -wide; x < wide; x += 2) { const q = Math.round((high * (1 - Math.abs(x + 1) / (wide + 1)) ** 0.55 * (0.35 + 0.65 * r(x + 40, n))) / 2) * 2 + 2, lean = Math.round(r(n, 3) * 2 - 1) * 2; fill(12 + x, 34 - Math.floor(q * 0.55), 2, Math.floor(q * 0.55) + 2, t); fill(12 + x + lean, 34 - q, 2, q >> 1, t); } }
  return { w, h, d };
}
if (all || want.includes('gate')) {
  C.studio();
  const T = 20, P: Pic[] = [];
  const shot = (key: string, things: C.Put[], turned: boolean, fire = -1): void => {
    const L0 = turned ? things.map(C.across) : things;
    A.withThings(L0, () => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const t of L0) { const [a, b, c, d, e, f] = t.box; x0 = Math.min(x0, (a - e) * 32); x1 = Math.max(x1, (d - b) * 32); y0 = Math.min(y0, (a + b) * 16 - f * A.ZPX); y1 = Math.max(y1, (d + e) * 16 - c * A.ZPX); }
      x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - (fire >= 0 ? 40 : 1); x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
      const w = x1 - x0, h = y1 - y0, d = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = A.look(x0 + x, y0 + y, false).c;
      if (fire >= 0) { const f = flame(fire), X = -x0 - 12, Y = Math.round(2 * T * 16 - 0.92 * A.ZPX) - y0 - 33; for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (f.d[j * f.w + i]) d[(Y + j) * w + X + i] = f.d[j * f.w + i]; }
      let a0 = w, b0 = h, a1 = -1, b1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) (a0 = Math.min(a0, x)), (a1 = Math.max(a1, x)), (b0 = Math.min(b0, y)), (b1 = Math.max(b1, y));
      const W = a1 - a0 + 1, H = b1 - b0 + 1, o = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) o.set(d.subarray((y + b0) * w + a0, (y + b0) * w + a0 + W), y * W);
      P.push({ key, w: W, h: H, ox: -x0 - a0, oy: 2 * T * 16 - y0 - b0, d: o });
    }, true);
  };
  for (const y of [false, true]) {
    for (let f = 0; f < 4; f++) shot(`gate${y ? '_y' : ''}:${f}`, C.gate(false, f, T), y);
    shot(`gate${y ? '_y' : ''}:4`, C.gate(true, 0, T), y);
    shot(`altar${y ? '_y' : ''}:0`, C.altar(T), y);
  }
  for (let f = 0; f < 4; f++) { shot(`brazier:${f}`, C.fireBowl(T), false, f); shot(`banner:${f}`, C.banner(T, f), false); }
  const s = sheet(P, 1024, 1), g = new Uint8Array(s.w * s.h * 4);
  for (let i = 0; i < s.w * s.h; i++) g.set([s.d[i], s.d[i], s.d[i], 255], i * 4);
  fs.writeFileSync(`${OUT}/gate.png`, encodePng(s.w, s.h, g));
  // (the hold's colours on each floor: rows 0 to 19 the hall's, 20 to 39 the gate's)
  const t = new Uint8Array(256 * 40 * 4).fill(255);
  for (let f = 1; f <= 20; f++) for (const [hall, y] of [[true, f - 1], [false, f + 19]] as const) C.tonesOn(f, hall).forEach((c, x) => t.set([c[0], c[1], c[2]], (y * 256 + x) * 4));
  fs.writeFileSync(`${OUT}/tones.png`, encodePng(256, 40, t));
  // (the three hollows on the altar's picture, from its floor point: a word given is set in each)
  const hol = (y: boolean): number[][] => C.HOLLOWS.map((u) => [Math.round(y ? -u * 32 : u * 32), Math.round(u * 16 - 0.66 * A.ZPX)]);
  fs.writeFileSync(`${OUT}/gate.json`, JSON.stringify({ at: s.at, hollows: hol(false), hollows_y: hol(true) }));
  console.log('gate', s.w, s.h, Object.entries(s.at).map(([k, v]) => `${k} ${v.slice(2)}`).join('; '));
  if (want.includes('look')) { for (let i = 0; i < s.w * s.h; i++) { const c = s.d[i] ? A.NIGHT[s.d[i]] : [96, 88, 110]; g.set([c[0], c[1], c[2], 255], i * 4); } fs.writeFileSync(`${process.env.WS_TMP}/gate_look.png`, encodePng(s.w, s.h, g)); }
}
