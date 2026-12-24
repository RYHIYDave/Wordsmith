// HIS INSTRUMENTS FLUNG ROUND YOU AS HE OPERATES, baked (src/art/physician_anew.ts `instrument`):  npx tsx tools/physician_anew_fx_bake.ts
// Makes godot/assets/fx/physician_anew_tools.png: five kinds down, each turned 24 ways across, 72 dots a cell, its middle in the cell's middle, flat to
// us; each painted anew for its way, so that the light stays where it is. act2/ph_anew_marks.gd draws them.
import { writeFileSync } from 'node:fs';
import { BRASS, STEEL, instrument } from '../src/art/physician_anew';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const C = 72, WAYS = 24, KINDS = [0, 1, 2, 5, 4], L = 52;
const d = Buffer.alloc(C * WAYS * C * KINDS.length * 4);
KINDS.forEach((kind, r) => {
  for (let k = 0; k < WAYS; k++) {
    const st = stage('toward', C / 2, C / 2, { w: C, h: C }), a = (k / WAYS) * Math.PI * 2;
    // (a step across the picture and one down it, in the figure's own space)
    const bk = st.back, col = (i: number): V3 => norm([bk[0][i], bk[1][i], bk[2][i]]);
    const w = add(mul(col(0), Math.cos(a)), mul(col(1), Math.sin(a))), o = add(mul(col(0), -Math.sin(a)), mul(col(1), Math.cos(a)));
    const b = new Solid7();
    const steel = b.stuff({ ramp: STEEL, gain: 1.7, lift: 0.16, bold: 2.2, least: 2 }), hilt = b.stuff({ ramp: BRASS, gain: 1.7, lift: 0.08, bold: 1.8, least: 1 });
    instrument(b, 't', { steel, hilt }, kind, mul(w, -L / 2), w, o, L);
    const p = paint7(b, st, [], C, C, null).px;
    edge(p, ENEMY_RIM);
    for (let y = 0; y < C; y++) Buffer.from(p.d.buffer, p.d.byteOffset + y * C * 4, C * 4).copy(d, ((r * C + y) * C * WAYS + k * C) * 4);
  }
});
const png = encodePng(C * WAYS, C * KINDS.length, d);
writeFileSync('godot/assets/fx/physician_anew_tools.png', png);
console.log(`${WAYS * KINDS.length} pictures, ${((C * WAYS * C * KINDS.length * 4) / 1e6).toFixed(1)} MB in memory, ${(png.length / 1e3).toFixed(0)} kB on disk`);
