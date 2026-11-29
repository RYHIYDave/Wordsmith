// THE GODOT PORT: THE TOWN'S CAGE COMING UP THROUGH ITS TRAP DOOR (art/town_trap.ts, the Art agent's, 29 Nov 2026), for
// godot/scripts/town_cage.gd. Behind a switch that is off (town.gd CAGE_RISES).
//   godot/assets/town/cage/stills.png + stills.json: the hatch shut, before (the film's first frame), and the cage standing over
//     it, after (its last): each in its layers (`flat` in the floor, `back` and `front` behind and in front of a hero in the cage).
//   godot/assets/town/cage/film.png + film.json: every frame of the film in those three layers, each picture cut to what is in it
//     and kept once (`pics`: [x, y, w, h, ox, oy], (ox, oy) where its top left lies from the shaft's middle on the floor, picture
//     pixels); `flat`, `back`, `front`: which picture each frame shows (-1 none); `lift`: the cage's floor over the hall's, frame by
//     frame (the hero stands on it); `open`: how far the leaves have slid; `jolts`: [frame, what, how hard]; `beats`: its moments.
//   npx tsx tools/godot_town_trap.ts            (a few seconds)
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas } from '../tests/helpers';
import { HATCH, TRAP, TRAP_AX, TRAP_AY, trapFrame, trapTimes } from '../src/art/town_trap';

paintWithoutCanvas();
const OUT = 'godot/assets/town/cage';
mkdirSync(OUT, { recursive: true });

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

/** A sheet being filled: each picture cut to what is in it, the same picture kept once. */
class Sheet {
  readonly cuts: { p: Px; x: number; y: number; w: number; h: number }[] = [];
  private readonly seen = new Map<string, number>();
  /** The number of this picture on the sheet (-1: nothing in it). */
  add(p: Px): number {
    const b = p.bounds();
    if (!b) return -1;
    let key = `${b.x},${b.y},${b.w},${b.h}:`;
    let hsh = 0;
    for (let y = b.y; y < b.y + b.h; y++) {
      const row = p.d.subarray((y * p.w + b.x) * 4, (y * p.w + b.x + b.w) * 4);
      hsh = (crc32(row, hsh) >>> 0) as number;
    }
    key += hsh;
    const had = this.seen.get(key);
    if (had !== undefined) return had;
    this.cuts.push({ p, ...b });
    this.seen.set(key, this.cuts.length - 1);
    return this.cuts.length - 1;
  }
  /** Laid in rows on a sheet `width` wide, and written: its PNG, and each picture's [x, y, w, h, ox, oy]. */
  write(name: string, width: number): { pics: number[][]; h: number } {
    const at: [number, number][] = [];
    let cx = 0;
    let cy = 0;
    let rowH = 0;
    // (the tallest first in each row would pack tighter; in their own order the film's frames lie in order, and are of a height)
    for (const c of this.cuts) {
      if (cx + c.w > width) { cx = 0; cy += rowH + 1; rowH = 0; }
      at.push([cx, cy]);
      cx += c.w + 1;
      rowH = Math.max(rowH, c.h);
    }
    const H = cy + rowH;
    const px = new Uint8ClampedArray(width * H * 4);
    this.cuts.forEach((c, i) => {
      for (let j = 0; j < c.h; j++) {
        const from = ((c.y + j) * c.p.w + c.x) * 4;
        px.set(c.p.d.subarray(from, from + c.w * 4), ((at[i][1] + j) * width + at[i][0]) * 4);
      }
    });
    writeFileSync(`${OUT}/${name}.png`, png(width, H, px));
    return { pics: this.cuts.map((c, i) => [at[i][0], at[i][1], c.w, c.h, c.x - TRAP_AX, c.y - TRAP_AY]), h: H };
  }
}

const film = new Sheet();
const stills = new Sheet();
const flat: number[] = [];
const back: number[] = [];
const front: number[] = [];
const N = TRAP.frames;
let before = { flat: -1, back: -1, front: -1 };
let after = { flat: -1, back: -1, front: -1 };
for (let f = 0; f < N; f++) {
  const fr = trapFrame(f);
  flat.push(film.add(fr.flat));
  back.push(film.add(fr.back));
  front.push(film.add(fr.front));
  if (f === 0) before = { flat: stills.add(fr.flat), back: stills.add(fr.back), front: stills.add(fr.front) };
  if (f === N - 1) after = { flat: stills.add(fr.flat), back: stills.add(fr.back), front: stills.add(fr.front) };
}
const fw = film.write('film', 2048);
const sw = stills.write('stills', 512);
const times = trapTimes();
writeFileSync(`${OUT}/film.json`, JSON.stringify({ fps: times.fps, frames: N, pics: fw.pics, flat, back, front, lift: times.lift, open: times.open, jolts: times.jolts, beats: TRAP, hatch: HATCH }));
writeFileSync(`${OUT}/stills.json`, JSON.stringify({ pics: sw.pics, before, after, hatch: HATCH }));
console.log(`the town's cage: ${N} frames, ${fw.pics.length} pictures on film.png (2048 x ${fw.h}), ${sw.pics.length} on stills.png (512 x ${sw.h})`);
