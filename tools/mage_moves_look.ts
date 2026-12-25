// THE MAGE'S NEW MOVES, LOOKED AT: a sheet of pictures, a row to a side.   npx tsx tools/mage_moves_look.ts <out.png> <zoom> <sides,..> <move:from:to:by> ...      (STAFF=crook|ebb|icicle|resonance|rod|walkingstick|none)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { mmFrame } from '../src/art/mage_moves_anew_art';
import { MM_MOVES } from '../src/art/mage_moves_anew';
import { STAFF_SKIN_OF } from '../src/art/staff_skins';
import type { MuSide } from '../src/art/mage_up';
// @ts-ignore
import { encodePng } from './png.mjs';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
const STAFF = process.env.STAFF, skin = STAFF === 'none' ? null : STAFF ? STAFF_SKIN_OF[STAFF as keyof typeof STAFF_SKIN_OF] : undefined;
const [out, zoom, sides, ...asks] = process.argv.slice(2), Z = Number(zoom), W = 156, H = 124;
const rows: { m: string; f: number[]; s: MuSide }[] = [];
for (const s of sides.split(',')) for (const a of asks) {
  const [m, from, to, by] = a.split(':'), f: number[] = [];
  for (let i = Number(from ?? 0); i <= Number(to ?? from) + 1e-6; i += Number(by ?? 1)) f.push(i);
  rows.push({ m, f, s: s as MuSide });
}
const cols = Math.max(...rows.map((r) => r.f.length)), px = new Px(cols * W * Z, rows.length * H * Z);
for (let i = 0; i < px.d.length; i += 4) px.d.set([92, 88, 104, 255], i);
rows.forEach((r, y) => r.f.forEach((n, x) => {
  const m = MM_MOVES[r.m], f = mmFrame(m, n / m.fps, r.s, skin), X0 = f.ax - 78, Y0 = f.ay - 102;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = ((Y0 + j) * f.px.w + X0 + i) * 4, line = i === 0 || j === 0 || (j === 102 && i % 6 < 2);
    if (!f.px.d[k + 3] && !line) continue;
    const c = f.px.d[k + 3] ? [f.px.d[k], f.px.d[k + 1], f.px.d[k + 2], 255] : [70, 66, 82, 255];
    for (let b = 0; b < Z; b++) for (let a = 0; a < Z; a++) px.d.set(c, (((y * H + j) * Z + b) * px.w + (x * W + i) * Z + a) * 4);
  }
}));
writeFileSync(out, encodePng(px.w, px.h, new Uint8Array(px.d)));
