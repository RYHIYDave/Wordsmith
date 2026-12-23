// THE TINKERER PAINTED ANEW, BAKED: every list of hers, from all eight sides, in every place, painted by art/tinkerer_anew.ts and laid out just as
// today's files are (godot/assets/heroes): the same lists, as long, in the same places, her own sheets, into godot/assets/heroes_anew. The game reads
// them with godot/scripts/heroes/tinkerer_anew.gd ON.
//   node --import tsx tools/tinkerer_anew_bake.ts <group> [side]      groups: tinkerer, tinkerer-<wrench>, cards (hers alone: cards-tinkerer)
//     with a side (0 to 7): only that side painted, kept in <TMPDIR or /tmp>/tinkbake; `<group> join` lays the eight together
//   tools/tinkerer_anew_bake.sh does all of them, four at a time; then: godot --headless --path godot --import
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { Px } from '../src/engine/px';
import { bakeLists } from '../src/art/heroes3';
import { MORE_SIDES } from '../src/art/sides_more';
import { TINKERER_ANEW } from '../src/art/tinkerer_anew';
import { TINK_RATE, makeTinkererArt, makeTinkererCardArt } from '../src/art/tinkerer_art';
import { WRENCH_SKIN_OF } from '../src/art/wrench_skins';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
// @ts-ignore - plain JavaScript
import { encodePng } from './png.mjs';

type Frame = { w: number; h: number; d: Uint8Array; part: string };
/** One side's pictures, and where each stands: list, picture, which. */
type Side = { frames: Frame[]; at: number[] };
const [group, what] = process.argv.slice(2);
const root = new URL('../godot/assets/', import.meta.url).pathname, tmp = `${process.env.TMPDIR ?? '/tmp'}/tinkbake`, SIZE = 2048;
mkdirSync(tmp, { recursive: true });
mkdirSync(`${root}heroes_anew`, { recursive: true });
const today = JSON.parse(readFileSync(`${root}heroes/${group}.json`, 'utf8')), card = group === 'cards';
const keys = today.keys.filter((k: { cls: string }) => k.cls === 'tinkerer');
const t0 = performance.now();

if (what !== 'join') {
  paintWithoutCanvas();
  gameSwitches();
  TINKERER_ANEW.on = true;
  const v = Number(what), lens = keys[0].lens[v] as number[] | undefined;
  if (lens) {
    if (keys.some((k: { lens: number[][] }) => JSON.stringify(k.lens[v]) !== JSON.stringify(lens))) throw new Error('town and dungeon differ');
    TINK_RATE.idle = TINKERER_ANEW.stand = lens[0] / 6;
    TINK_RATE.fly = lens[39] ?? 0;
    const skin = group.startsWith('tinkerer-') ? WRENCH_SKIN_OF[group.slice(9) as keyof typeof WRENCH_SKIN_OF] : undefined;
    const art = (card ? makeTinkererCardArt() : makeTinkererArt(skin)) as Record<string, Parameters<typeof bakeLists>[0]>;
    const now = bakeLists(art[MORE_SIDES[v]]).filter((l) => l.length > 0), was = lens.map((n, i) => [n, i]).filter(([n]) => n > 0);
    // (a list there but not of today's file, her Contraption's throw, is not in the game's bake either; the rest must be just as long and in order)
    const side: Side = { frames: [], at: [] }, seen = new Map<string, number>();
    let k = 0;
    for (const [n, list] of was) {
      while (k < now.length && now[k].length !== n) k++;
      if (k >= now.length) throw new Error(`${group} side ${v}: list ${list} of ${n} is not among hers (${now.map((l) => l.length)})`);
      for (let i = 0; i < n; i++) {
        const s = now[k][i], p = paintingOf(s), { img: _img, ...rest } = s, part = JSON.stringify(rest);
        const mark = createHash('md5').update(p.d).update(`${p.w}x${p.h}${part}`).digest('hex');
        let f = seen.get(mark);
        if (f === undefined) seen.set(mark, (f = side.frames.push({ w: p.w, h: p.h, d: new Uint8Array(p.d), part }) - 1));
        side.at.push(list, i, f);
      }
      k++;
    }
    writeFileSync(`${tmp}/${group}.${v}`, serialize(side));
    console.log(`${group} side ${v}: ${side.frames.length} pictures, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  }
} else {
  const name = card ? 'cards-tinkerer' : group, all: Frame[] = [], parts: unknown[] = [], partAt = new Map<string, number>(), lists: number[][] = [], seen = new Map<string, number>();
  for (let v = 0; v < keys[0].lens.length; v++) {
    const side = deserialize(readFileSync(`${tmp}/${group}.${v}`)) as Side;
    const own = side.frames.map((f) => {
      const mark = createHash('md5').update(f.d).update(`${f.w}x${f.h}${f.part}`).digest('hex');
      if (!seen.has(mark)) seen.set(mark, all.push(f) - 1);
      return seen.get(mark) as number;
    });
    for (let i = 0; i < side.at.length; i += 3) lists.push([v, side.at[i], side.at[i + 1], own[side.at[i + 2]]]);
  }
  // (laid row by row, the tallest first by eights, so that little of a sheet is empty, and in their own order within that: neighbours look alike and pack well)
  const frames: number[][] = [], order = all.map((_, i) => i).sort((a, b) => (all[b].h >> 3) - (all[a].h >> 3) || a - b);
  const sheets: string[] = [];
  let px = new Px(SIZE, SIZE), x = 0, y = 0, row = 0, bytes = 0, dots = 0;
  for (const f of readdirSync(`${root}heroes_anew`)) if (new RegExp(`^${name}-\\d+\\.png$`).test(f)) rmSync(`${root}heroes_anew/${f}`);
  const close = (): void => {
    const out = new Px(SIZE, y + row);
    out.d.set(px.d.subarray(0, SIZE * (y + row) * 4));
    const png = encodePng(out.w, out.h, Buffer.from(out.d.buffer, 0, out.w * out.h * 4)) as Uint8Array;
    writeFileSync(`${root}heroes_anew/${name}-${sheets.length}.png`, png);
    sheets.push(`${name}-${sheets.length}.png`);
    bytes += png.length;
    dots += SIZE * (y + row);
    px = new Px(SIZE, SIZE);
    x = y = row = 0;
  };
  for (const i of order) {
    const f = all[i];
    if (x + f.w > SIZE) { x = 0; y += row; row = 0; }
    if (y + f.h > SIZE) close();
    for (let j = 0; j < f.h; j++) px.d.set(f.d.subarray(j * f.w * 4, (j + 1) * f.w * 4), ((y + j) * SIZE + x) * 4);
    if (!partAt.has(f.part)) partAt.set(f.part, parts.push(JSON.parse(f.part)) - 1);
    frames[i] = [sheets.length, x, y, f.w, f.h, partAt.get(f.part) as number];
    x += f.w;
    row = Math.max(row, f.h);
  }
  close();
  writeFileSync(`${root}heroes_anew/${name}.json`, JSON.stringify({ mark: 'anew', group: name, sheets, frames, parts, keys: keys.map((k: object) => ({ ...k, at: lists.flat() })) }));
  if (!existsSync(`${root}heroes_anew/${name}.json`)) throw new Error('not written');
  console.log(`${name}: ${frames.length} pictures (today ${today.frames.length}), ${sheets.length} sheets, ${(bytes / 1e6).toFixed(2)} MB on disk, ${((dots * 4) / 1e6).toFixed(1)} MB in memory`);
}
