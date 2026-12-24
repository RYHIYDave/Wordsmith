// THE BRAWLER ANEW, BAKED: every list of his from all eight sides, painted by art/brawler_anew.ts and laid out just as today's files are (godot/assets/heroes:
// what he always holds, and a pack for each move from each side), into godot/assets/brawler_anew. godot/scripts/baked_hero.gd BRAWLER_ANEW reads them.
//   tools/brawler_anew_bake.sh does all of it, one side a job. By hand:
//   node --import tsx tools/brawler_anew_bake.ts paint <side 0..7> <group,group,...> [pack,pack,...]     his pictures of that side, kept in .bake/brawler_anew (a side painted is
//                                                                                    kept; packs named: only those and what he always holds, for a look in the game)
//   node --import tsx tools/brawler_anew_bake.ts lay <group,group,...>                 the sheets and the file
//   groups: brawler, brawler-<a unique's wraps>, cards (of the class cards only his)
// @ts-ignore - node typings are not part of this project
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { createHash } from 'node:crypto';
import { encodePng } from './png.mjs';
import type { Sprite } from '../src/engine/px';
import { BRAWLER_ANEW } from '../src/art/brawler_anew';
import { bakeLists } from '../src/art/heroes3';
import { makeVeteranArt, makeVeteranCardArt } from '../src/art/veteran_art';
import { heroSides } from '../src/art/sides';
import { WRAP_SKIN_LIST } from '../src/art/wrap_skins';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';

declare const process: { argv: string[] };
declare const Buffer: { concat(b: readonly Uint8Array[]): Uint8Array; from(b: ArrayBufferLike | Uint8Array, o?: number, n?: number): Uint8Array };
paintWithoutCanvas();
gameSwitches();
BRAWLER_ANEW.on = true;
const root = new URL('../godot/assets/', import.meta.url).pathname, tmp = new URL('../.bake/brawler_anew/', import.meta.url).pathname;
mkdirSync(tmp, { recursive: true });
mkdirSync(`${root}brawler_anew`, { recursive: true });
interface Key { cls: string; place: string; lens: number[][]; at: number[] }
interface Pack { name: string; sheet: string; frames: number[][]; at: number[] }
interface Today { keys: Key[]; packs?: Pack[]; frames: number[][] }
const todayOf = (g: string): Today => JSON.parse(readFileSync(`${root}heroes/${g}.json`, 'utf8') as string);
/** A frame kept: its part (as JSON), its size, where its dots lie in the side's file. */
type Kept = Record<string, [string, number, number, number]>;

const [what, a, b, only] = process.argv.slice(2);
if (what === 'paint') {
  const side = Number(a), some = only?.split(','), t0 = Date.now();
  // (all the groups together, a picture of each after the other: his body is the same in all of them and is found once)
  const jobs = b.split(',').filter((group) => !existsSync(`${tmp}${group}-${side}.json`)).map((group) => {
    const today = todayOf(group), wraps = WRAP_SKIN_LIST.find((w) => group === `brawler-${w.id}`), k0 = today.keys.findIndex((k) => k.cls === 'brawler'), key = today.keys[k0];
    const sides = heroSides(group === 'cards' ? makeVeteranCardArt() : makeVeteranArt(wraps)), lists = side < sides.length ? bakeLists(sides[side]) : [];
    (key.lens[side] ?? []).forEach((len, l) => { if (len && lists[l]?.length !== len) throw new Error(`${group} side ${side} list ${l}: ${lists[l]?.length} frames, today's ${len}`); });
    const want: [number, number][] = [];
    for (let i = 0; i < key.at.length; i += 4) if (key.at[i] === side) want.push([key.at[i + 1], key.at[i + 2]]);
    for (const p of today.packs ?? []) if (!some || some.includes(p.name.split(':')[0])) for (let i = 0; i < p.at.length; i += 5) if (p.at[i] === k0 && p.at[i + 1] === side) want.push([p.at[i + 2], p.at[i + 3]]);
    want.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return { group, lists, want, kept: {} as Kept, bits: [] as Uint8Array[], at: new Map<Sprite, string>(), off: 0 };
  });
  const most = Math.max(0, ...jobs.map((j) => j.want.length));
  for (let n = 0; n < most; n++) for (const j of jobs) {
    if (n >= j.want.length) continue;
    const [l, i] = j.want[n], s = j.lists[l][i], same = j.at.get(s);
    if (same) { j.kept[`${l}|${i}`] = j.kept[same]; continue; }
    const { img: _img, ...rest } = s as Sprite & { img?: unknown }, p = paintingOf(s);
    j.kept[`${l}|${i}`] = [JSON.stringify(rest), p.w, p.h, j.off];
    j.at.set(s, `${l}|${i}`);
    j.bits.push(Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength));
    j.off += p.d.byteLength;
  }
  for (const j of jobs) {
    const out = `${tmp}${j.group}-${side}`;
    writeFileSync(`${out}.bin`, Buffer.concat(j.bits));
    writeFileSync(`${out}.part`, JSON.stringify(j.kept));
    renameSync(`${out}.part`, `${out}.json`);
  }
  console.log(`side ${side}: ${jobs.map((j) => `${j.group} ${j.bits.length}`).join(', ')} pictures, ${Math.round((Date.now() - t0) / 1000)} s`);
} else {
  for (const group of a.split(',')) {
    const today = todayOf(group), sideOf: { kept: Kept; bin: Uint8Array }[] = [];
    for (let v = 0; v < 8; v++) sideOf.push(existsSync(`${tmp}${group}-${v}.json`) ? { kept: JSON.parse(readFileSync(`${tmp}${group}-${v}.json`, 'utf8') as string), bin: readFileSync(`${tmp}${group}-${v}.bin`) as unknown as Uint8Array } : { kept: {}, bin: new Uint8Array(0) });
    const parts: unknown[] = [], partAt = new Map<string, number>();
    const partOf = (j: string): number => { let n = partAt.get(j); if (n === undefined) partAt.set(j, (n = parts.push(JSON.parse(j)) - 1)); return n; };
    let disk = 0, held = 0, all = 0;
    /** Pictures laid on one sheet, `wide` dots across, in rows, the tallest first; each the same dots only once. Gives each its place. */
    const lay = (name: string, want: [number, string][], wide: number): Map<string, number[]> => {
      const at = new Map<string, number[]>(), seen = new Map<string, number[]>(), put: { w: number; h: number; d: Uint8Array; r: number[] }[] = [];
      for (const [v, k] of want) {
        const e = sideOf[v].kept[k];
        if (!e) throw new Error(`${group}: ${v}|${k} is not painted`);
        const d = sideOf[v].bin.subarray(e[3], e[3] + e[1] * e[2] * 4), mark = createHash('md5').update(d).update(e[0]).digest('hex');
        let r = seen.get(mark);
        if (!r) { seen.set(mark, (r = [0, 0, e[1], e[2], partOf(e[0])])); put.push({ w: e[1], h: e[2], d, r }); }
        at.set(`${v}|${k}`, r);
      }
      let x = 0, y = 0, row = 0, W = 0;
      for (const p of put.slice().sort((p, q) => q.h - p.h)) {
        if (x + p.w > wide) { x = 0; y += row; row = 0; }
        p.r[0] = x; p.r[1] = y;
        x += p.w; W = Math.max(W, x); row = Math.max(row, p.h);
      }
      const H = y + row, out = new Uint8Array(W * H * 4);
      for (const p of put) for (let j = 0; j < p.h; j++) out.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((p.r[1] + j) * W + p.r[0]) * 4);
      const png = encodePng(W, H, out);
      writeFileSync(`${root}brawler_anew/${name}`, png);
      if (H > 4096) throw new Error(`${name}: ${W}x${H}`);
      disk += png.length; all += W * H * 4;
      return at;
    };
    const keys = today.keys.filter((k) => k.cls === 'brawler'), k0 = today.keys.indexOf(keys[0]);
    const own: [number, string][] = [];
    for (const k of keys) for (let i = 0; i < k.at.length; i += 4) if (!own.some(([v, s]) => v === k.at[i] && s === `${k.at[i + 1]}|${k.at[i + 2]}`)) own.push([k.at[i], `${k.at[i + 1]}|${k.at[i + 2]}`]);
    const heldAt = lay(`${group}-0.png`, own, 2048), frames: number[][] = [], num = new Map<number[], number>();
    held = all;
    for (const r of heldAt.values()) if (!num.has(r)) num.set(r, frames.push([0, ...r]) - 1);
    const outKeys = keys.map((k) => ({ ...k, at: k.at.map((n, i) => (i % 4 === 3 ? (num.get(heldAt.get(`${k.at[i - 3]}|${k.at[i - 2]}|${k.at[i - 1]}`) as number[]) as number) : n)) }));
    // (a pack whose pictures were not painted, for a look: left out)
    const packs = (today.packs ?? []).filter((p) => sideOf[p.at[1]].kept[`${p.at[2]}|${p.at[3]}`]).map((p) => {
      const want: [number, string][] = [];
      for (let i = 0; i < p.at.length; i += 5) if (p.at[i] === k0) want.push([p.at[i + 1], `${p.at[i + 2]}|${p.at[i + 3]}`]);
      const sheet = `${group}-${p.name.replace(':', '-')}.png`, at = lay(sheet, want, 2048), fr: number[][] = [], n2 = new Map<number[], number>();
      for (const r of at.values()) if (!n2.has(r)) n2.set(r, fr.push(r) - 1);
      return { name: p.name, sheet, frames: fr, at: p.at.map((n, i) => (i % 5 === 4 ? (n2.get(at.get(`${p.at[i - 3]}|${p.at[i - 2]}|${p.at[i - 1]}`) as number[]) as number) : n)) };
    });
    writeFileSync(`${root}brawler_anew/${group}.json`, JSON.stringify({ mark: 'anew', group, sheets: [`${group}-0.png`], frames, parts, keys: outKeys, ...(packs.length ? { packs } : {}) }));
    console.log(`${group}: ${frames.length} pictures held (today ${today.frames.length}), ${packs.length} packs of ${packs.reduce((n, p) => n + p.frames.length, 0)}; ${(disk / 1e6).toFixed(2)} MB on disk; held ${(held / 1e6).toFixed(1)} MB in memory, all packs ${((all - held) / 1e6).toFixed(1)} MB`);
  }
}
