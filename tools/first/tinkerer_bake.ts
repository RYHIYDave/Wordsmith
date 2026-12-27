// THE TINKERER DRAWN LARGE, BAKED, step one: every picture of one side, kept raw for tools/first/tinkerer_pack.py, which lays them on sheets.
//   npx tsx tools/first/tinkerer_bake.ts <dir> <side 0-7> [list ...]
// Her body is one picture; THE SWEEP of the wrench is another (over her, under her): it takes no light, throws no shadow and has no edge of light round it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { TF_CANVAS as C, tfCam } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { alongWith, herAt, sweepAt } from '../../src/art/first/tinkerer_blows';
import { BLOWS, mouthOf, stateAt, turretAt } from '../../src/art/first/tinkerer_moves';
/** The game's order (godot/scripts/baked_hero.gd SIDES). */
export const ORDER: TfSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const [dir, v, ...only] = process.argv.slice(2), side = ORDER[Number(v)], cam = tfCam(side), raw: Uint8Array[] = [], told: object[] = [];
mkdirSync(dir, { recursive: true });
let off = 0;
const keep = (d: Uint8Array | Uint8ClampedArray): number => { raw.push(new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.length))); return off++; };
const r = (x: number): number => Math.round(x * 10) / 10;
for (const b of Object.values(BLOWS)) {
  if (only.length && !only.includes(b.name)) continue;
  const along = alongWith(b);
  for (let f = 0; f < b.n; f++) {
    const she = herAt(b, f, side, along), sw = sweepAt(b, f, side, she), s = stateAt(b, f).s, t = turretAt(b, f), p = mouthOf(s), [px, py] = cam.at(p), any = (q: Uint8Array | Uint8ClampedArray): boolean => { for (let i = 3; i < q.length; i += 4) if (q[i]) return true; return false; };
    const at = t ? cam.at(t) : null;
    told.push({ list: b.name, i: f, pic: keep(she.drawn.px.d), over: sw.any && any(sw.over.d) ? keep(sw.over.d) : -1, under: sw.any && any(sw.under.d) ? keep(sw.under.d) : -1,
      // (the turret in the air: where, whether before her; the mouth of her pipe: where, whether before her)
      turret: at && t ? [r(at[0] - C.ax), r(at[1] - C.ay), cam.near(t) > cam.near(s.ribs) ? 1 : 0, r(-t[2])] : null, pipe: [r(px - C.ax), r(py - C.ay), cam.near(p) > cam.near(s.ribs) ? 1 : 0] });
  }
}
writeFileSync(`${dir}/${v}.bin`, Buffer.concat(raw));
writeFileSync(`${dir}/${v}.json`, JSON.stringify({ w: C.w, h: C.h, ax: C.ax, ay: C.ay, side, told, blows: Object.fromEntries(Object.values(BLOWS).map((b) => [b.name, { n: b.n, hit: b.hit, next: b.next, spit: b.spit, meet: b.meet.map(r) }])) }));
console.log(side, told.length, 'pictures', off, 'kept');
