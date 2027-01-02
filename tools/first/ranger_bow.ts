// A UNIQUE BOW LAID OVER HIS PLAIN PICTURES: only the dots that are not as they are with his own longbow, the same lists, the same floor point (godot/scripts/first/ranger.gd lays them on).
// Each bow is a file of its own, made by the same baker AFTER his own pictures (it reads them from .bake/first/ranger):
//   npx tsx tools/first/bake.ts ranger && for b in rainwalker threefold poachers fledgling runnersbow longshot; do npx tsx tools/first/bake.ts ranger_$b; done
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import type { BowName } from '../../src/art/first/ranger';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { LISTS, listShown, paintShown } from '../../src/art/first/ranger_shown';
import type { FirstHero, FirstList, Shot } from './bake';
import { CANVAS, HOT, pick } from './ranger_lists';
// (bake.ts SIDES, in its order; it cannot be taken from there: bake.ts waits for this file)
const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const KEPT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.bake/first/ranger');
interface Was { w: number; h: number; ax: number; ay: number; d: string }
const had = new Map<string, Was[][]>();
const plain = (name: string): Was[][] => { let w = had.get(name); if (!w) { if (had.size > 3) had.clear(); had.set(name, (w = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(KEPT, `${name}.json.gz`))).toString()) as Was[][])); } return w; };
export function bowed(bow: BowName): FirstHero {
  return {
    hero: `ranger_${bow}`, tall: 72, hot: HOT,
    lists: Object.fromEntries(LISTS.map((l): [string, FirstList] => [l.name, {
      n: l.n,
      shot: (side, i): Shot => {
        const d = paintShown(listShown(l.name)[pick(l, i)], side as RfSide, CANVAS, bow, pick(l, i)).drawn.px.d, c = plain(l.name)[SIDES.indexOf(side)][i], b = Buffer.from(c.d, 'base64'), x0 = CANVAS.ax - c.ax, y0 = CANVAS.ay - c.ay;
        for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const o = ((y + y0) * CANVAS.w + x + x0) * 4, q = (y * c.w + x) * 4; if (d[o + 3] === b[q + 3] && (!d[o + 3] || (d[o] === b[q] && d[o + 1] === b[q + 1] && d[o + 2] === b[q + 2]))) d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; }
        return { w: CANVAS.w, h: CANVAS.h, d, ax: CANVAS.ax, ay: CANVAS.ay };
      },
    }])),
  };
}
