// (a still of his: one list's one picture, a style given) tsx tools/_uf2_still.ts <list> <i> <out.png> [style json]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { UF2_CANVAS, UF2_STYLE, sculptUnfinished2 } from '../src/art/unfinished2_sculpt';
import { UF2_LISTS } from '../src/art/unfinished2_moves';
import { encodePng } from './png.mjs';
(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const [name, i, out, style = '{}'] = process.argv.slice(2);
Object.assign(UF2_STYLE, JSON.parse(style));
const L = UF2_LISTS.find((l) => l.name === name)!;
const d = sculptUnfinished2((process.env.VIEW ?? 'front') as 'front', L.at(Number(i)), 45, UF2_CANVAS);
writeFileSync(out, Buffer.from(encodePng(d.px.w, d.px.h, d.px.d)));
