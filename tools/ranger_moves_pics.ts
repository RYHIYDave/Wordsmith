// THE RANGER'S NEW MOVES, pictures of them raw, each a PNG on his own canvas, and what they throw.
//   node --import tsx tools/ranger_moves_pics.ts <dir> <move:side:picture | was.<name>:side:picture | fx:shot:deg:i | fx:snap:deg:i | fx:strike:deg:i[:big] | fx:lane:deg:far:i[:k]> ...
//   (<move>:<side>:<picture>:<bow>: with that bow, and no feather)
//   -> <dir>/<n>.png and told.json (his foot, his bow hand, the arrow's head)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BOW_SKIN_OF } from '../src/art/bow_skins';
import * as FX from '../src/art/ranger_moves_anew_fx';
import { paintRm } from '../src/art/ranger_moves_anew';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { ARROW_LONG } from '../src/art/moves3';
import { RU_BODY, RU_MOVES } from '../src/art/ranger_up_moves';
import { paintRuMove } from '../src/art/ranger_up_art';
import type { RuSide } from '../src/art/ranger_up';
import { add, mul } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
import { FEATHER, TAIL_PATCH, Tails } from '../src/engine/tails';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
paintWithoutCanvas();
RANGER_ANEW.on = true;
const [dir, ...what] = process.argv.slice(2), told: object[] = [];
mkdirSync(dir, { recursive: true });
// (HIS CAP'S FEATHER, which the game hangs on his picture: godot/scripts/tails.gd, here its twin of engine/tails.ts; let go of for a second, then moved through the
// five pictures before this one)
FEATHER.barbs = true;
const DEFS = JSON.parse(readFileSync('godot/assets/heroes/clips.json', 'utf8')).tails;
const paintAt = (key: string, side: RuSide, t: number): ReturnType<typeof paintRm> => (key.startsWith('was.') ? paintRuMove(RU_MOVES[key.slice(4)], t, side) : paintRm(key, t, side));
function feathered(key: string, side: RuSide, i: number): ReturnType<typeof paintRm> {
  const from = Math.max(0, Math.ceil(i) - 5), all = Array.from({ length: Math.ceil(i) - from }, (_, k) => paintAt(key, side, (from + k) / 30)), f = paintAt(key, side, i / 30), tails = new Tails(DEFS);
  const face = ['front', 'side', 'toward', 'back'].includes(side) ? 1 : -1, step = (p: typeof f): void => tails.step(1 / 30, (p.tails ?? []).map((r) => ({ ...r, x: r.x / 2, y: r.y / 2 })), p.ax / 2, p.ay / 2, face, 0, 0);
  for (let k = 0; k < 40; k++) step(all[0] ?? f);
  all.slice(1).forEach(step); step(f);
  for (const over of [false, true]) {
    const buf = new Uint8ClampedArray(TAIL_PATCH.w * TAIL_PATCH.h * 4), box = tails.paint(buf, over);
    if (box) for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { const q = (y * TAIL_PATCH.w + x) * 4, X = x - TAIL_PATCH.hw + f.ax, Y = y - TAIL_PATCH.up + f.ay, o = (Y * f.px.w + X) * 4; if (buf[q + 3] && X >= 0 && Y >= 0 && X < f.px.w && Y < f.px.h && (over || !f.px.d[o + 3])) f.px.d.set(buf.subarray(q, q + 4), o); }
  }
  return f;
}
what.forEach((w, n) => {
  const file = `${dir}/${String(n).padStart(3, '0')}.png`, [key, a, ...r] = w.split(':');
  if (key === 'fx') {
    const v = r.map(Number), p = a === 'shot' ? FX.shot(v[0], v[1]) : a === 'snap' ? FX.snap(v[0], v[1]) : a === 'strike' ? FX.strike(v[0], v[1], v[2] ?? 1) : FX.lane(v[0], v[1], v[2], v[3] ?? 1);
    writeFileSync(file, encodePng(p.px.w, p.px.h, new Uint8Array(p.px.d)));
    told.push({ w, ax: p.ax, ay: p.ay });
    return;
  }
  const p = r[1] ? paintRm(key, Number(r[0]) / 30, a as RuSide, r[1] === 'plain' ? undefined : BOW_SKIN_OF[r[1] as keyof typeof BOW_SKIN_OF]) : feathered(key, a as RuSide, Number(r[0]));
  writeFileSync(file, encodePng(p.px.w, p.px.h, new Uint8Array(p.px.d)));
  const st = turnedStage(p.drawn.st, p.spin), at = (q: readonly [number, number, number]): number[] => { const [x, y] = st.at(q); return [Math.round(x - p.ax), Math.round(y - p.ay)]; };
  told.push({ w, ax: p.ax, ay: p.ay, bow: at(p.s.handL), tip: at(add(p.s.handR, mul(p.s.point, ARROW_LONG * RU_BODY.tall))), string: at(p.s.handR) });
});
writeFileSync(`${dir}/told.json`, JSON.stringify(told));
