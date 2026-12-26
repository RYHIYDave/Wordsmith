// THE RANGER PAINTED ANEW, BAKED WHOLE: every list of his from all eight sides, in the dungeon, in town and on his class card, and the
// same with each of his six unique bows: the groups `ranger_anew` and `ranger_anew-<bow>` in godot/assets/heroes, each with the keys and
// the lists of today's group of his, its own frames only; his class card is `ranger_anew-card`. Painted in plain node, no browser (tools/bake_heroes.mjs paints the same lists
// in one; when he is live his switch goes on in src/art/ranger_anew.ts and that tool bakes him with the others).
//   node --import tsx tools/ranger_anew_bake.ts part <group> <side>,<side>.. <dir>   (some sides of a group painted; run the shares at once)
//   node --import tsx tools/ranger_anew_bake.ts lay <group> <dir>                    (its shares laid on sheets, held to today's lists)
// The whole of it: tools/ranger_anew_bake.sh
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { BOW_SKIN_OF } from '../src/art/bow_skins';
import type { BowId } from '../src/art/heroes';
import { bakeLists } from '../src/art/heroes3';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { makeRangerUpArt } from '../src/art/ranger_up_art';
import { heroSides, listLengths } from '../src/render/baked';
import { paintingOf, paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { godotLayout } from './godot_layout.mjs';
// @ts-ignore
import { encodePng } from './png.mjs';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
const OUT = 'godot/assets/heroes', SHEET = 2048;
type Cell = { places: [number, number, number, number][]; w: number; h: number; at: number; part: object; hash: string };
const [what, group, a, b] = process.argv.slice(2);
// (his class card a small group of its own, so that the title takes in no more than it shows)
const CARD = group.endsWith('-card');
const bowId = group.includes('-') && !CARD ? (group.split('-')[1] as BowId) : null;
const PLACES = (CARD ? ['card'] : ['town', 'dungeon']) as ('town' | 'dungeon' | 'card')[];
paintWithoutCanvas();
RANGER_ANEW.on = true;
// (in the paint of the other ten: src/art/ranger_calm.ts; PAINT=anew: as he was before that)
RANGER_CALM.on = process.env.PAINT !== 'anew';
const share = new Map();
const arts = PLACES.map((p) => heroSides(makeRangerUpArt(p, share, bowId ? BOW_SKIN_OF[bowId] : undefined)));
if (what === 'part') {
  mkdirSync(b, { recursive: true });
  const t0 = performance.now();
  for (const v of a.split(',').map(Number)) {
    const cells: Cell[] = [], bytes: Uint8Array[] = [], bySprite = new Map<unknown, Cell>(), byHash = new Map<string, Cell>();
    let at = 0;
    arts.forEach((sides, key) => {
      bakeLists(sides[v]).forEach((list, l) => {
        for (let i = 0; i < (list?.length ?? 0); i++) {
          const sp = list![i];
          if (!sp) continue;
          let c = bySprite.get(sp);
          if (!c) {
            const px = paintingOf(sp), { img: _img, ...part } = sp;
            let h1 = 0x811c9dc5, h2 = 7;
            for (const x of px.d) { h1 = Math.imul(h1 ^ x, 0x01000193); h2 = Math.imul(h2 + x, 0x5bd1e995) ^ (h2 >>> 13); }
            const hash = `${px.w}x${px.h}:${h1}:${h2}:${JSON.stringify(part)}`;
            c = byHash.get(hash);
            if (!c) {
              c = { places: [], w: px.w, h: px.h, at, part, hash };
              byHash.set(hash, c);
              cells.push(c);
              bytes.push(new Uint8Array(px.d));
              at += px.d.length;
            }
            bySprite.set(sp, c);
          }
          c.places.push([key, v, l, i]);
        }
      });
    });
    const all = new Uint8Array(at);
    cells.forEach((k, j) => all.set(bytes[j], k.at));
    writeFileSync(`${b}/${group}.${v}.json`, JSON.stringify(cells));
    writeFileSync(`${b}/${group}.${v}.raw`, all);
    console.log(`${group} side ${v}: ${cells.length} pictures, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  }
} else if (what === 'lay') {
  const old = JSON.parse(readFileSync(`${OUT}/${CARD ? 'cards' : group.replace('ranger_anew', 'ranger')}.json`, 'utf8'));
  const oldCard = JSON.parse(readFileSync(`${OUT}/cards.json`, 'utf8')).keys.find((k: { cls: string }) => k.cls === 'ranger');
  const got: (Cell & { d: Uint8Array })[] = [], byHash = new Map<string, Cell & { d: Uint8Array }>();
  for (let v = 0; v < 8; v++) {
    const raw = new Uint8Array(readFileSync(`${a}/${group}.${v}.raw`));
    for (const x of JSON.parse(readFileSync(`${a}/${group}.${v}.json`, 'utf8')) as Cell[]) {
      const same = byHash.get(x.hash);
      if (same) { same.places.push(...x.places); continue; }
      const c = { ...x, d: raw.subarray(x.at, x.at + x.w * x.h * 4) };
      byHash.set(x.hash, c);
      got.push(c);
    }
  }
  if (CARD) {
    // (of the card only the places today's card has: it shows him from in front, but for a run and a turn; the Godot copy's numbers for
    // the lists after the Veteran's are ten lower, tools/godot_layout.mjs)
    const want = new Set<string>();
    for (let i = 0; i < oldCard.at.length; i += 4) want.add(`${oldCard.at[i]}:${oldCard.at[i + 1]}:${oldCard.at[i + 2]}`);
    for (const c of got) c.places = c.places.filter(([, v, l, i]) => want.has(`${v}:${l > 57 ? l - 10 : l}:${i}`));
    got.splice(0, got.length, ...got.filter((c) => c.places.length > 0));
  }
  const keys = PLACES.map((p, n) => {
    const o = p === 'card' ? oldCard : old.keys[n];
    return { cls: 'ranger', place: p === 'card' ? 'card' : o.place, vet: false, lens: listLengths(arts[n]), at: [] as number[] };
  });
  const f = { mark: old.mark, group, sheets: [] as string[], frames: [] as number[][], parts: [] as object[], keys };
  for (const n of readdirSync(OUT)) if (n.startsWith(`${group}-`) && /-\d+\.png$/.test(n) && n.replace(/-\d+\.png$/, '') === group) rmSync(`${OUT}/${n}`);
  let sheet = new Uint8Array(SHEET * SHEET * 4), x = 0, y = 0, row = 0, bytes = 0, lost = 0;
  const partNo = new Map<string, number>();
  const close = (): void => {
    const u = new Uint32Array(sheet.buffer, 0, SHEET * (y + row));
    // (a sheet of 256 colours or fewer is a third of the size: the few least seen, single dots of a glow, take their nearest)
    const count = new Map<number, number>();
    for (const c of u) count.set(c, (count.get(c) ?? 0) + 1);
    if (count.size > 256) {
      const by = [...count].sort((p, q) => q[1] - p[1]), keep = by.slice(0, 256).map((p) => p[0]), to = new Map<number, number>();
      for (const [c, n] of by.slice(256)) {
        let best = keep[0], most = Infinity;
        for (const k of keep) {
          const e = [0, 8, 16].reduce((s, sh) => s + (((c >>> sh) & 255) - ((k >>> sh) & 255)) ** 2, 0) + 9 * ((c >>> 24) - (k >>> 24)) ** 2;
          if (e < most) { most = e; best = k; }
        }
        to.set(c, best);
        lost += n;
      }
      for (let i = 0; i < u.length; i++) { const t = to.get(u[i]); if (t !== undefined) u[i] = t; }
    }
    const png = encodePng(SHEET, y + row, new Uint8Array(sheet.buffer, 0, u.length * 4));
    const name = `${group}-${f.sheets.length}.png`;
    writeFileSync(`${OUT}/${name}`, png);
    bytes += png.length;
    f.sheets.push(name);
    sheet = new Uint8Array(SHEET * SHEET * 4);
    x = y = row = 0;
  };
  for (const k of got) {
    if (x + k.w > SHEET) { x = 0; y += row; row = 0; }
    if (y + Math.max(row, k.h) > SHEET) { close(); }
    for (let r = 0; r < k.h; r++) sheet.set(k.d.subarray(r * k.w * 4, (r + 1) * k.w * 4), ((y + r) * SHEET + x) * 4);
    for (const [key, v, l, i] of k.places) keys[key].at.push(v, l, i, f.frames.length);
    const pj = JSON.stringify(k.part);
    if (!partNo.has(pj)) { partNo.set(pj, f.parts.length); f.parts.push(k.part); }
    f.frames.push([f.sheets.length, x, y, k.w, k.h, partNo.get(pj)!]);
    x += k.w;
    row = Math.max(row, k.h);
  }
  close();
  godotLayout(f);
  keys.forEach((k, n) => {
    const o = PLACES[n] === 'card' ? oldCard : old.keys[n];
    if (JSON.stringify(k.lens) !== JSON.stringify(o.lens)) throw new Error(`${group} ${k.place}: its lists are not as today's`);
    const had = new Set<string>(), has = new Set<string>();
    for (let i = 0; i < o.at.length; i += 4) had.add(`${o.at[i]}:${o.at[i + 1]}:${o.at[i + 2]}`);
    for (let i = 0; i < k.at.length; i += 4) has.add(`${k.at[i]}:${k.at[i + 1]}:${k.at[i + 2]}`);
    const miss = [...had].filter((p) => !has.has(p));
    if (miss.length) throw new Error(`${group} ${k.place}: ${miss.length} of today's places have no picture, the first ${miss[0]}`);
  });
  writeFileSync(`${OUT}/${group}.json`, JSON.stringify(f));
  console.log(`${group}: ${got.length} pictures for ${keys.length} places, ${f.sheets.length} sheets, ${(bytes / 1e6).toFixed(2)} MB on disk, ${(f.frames.reduce((n, k) => n + k[3] * k[4] * 4, 0) / 1048576).toFixed(1)} MB in memory (today ${old.frames.length} pictures, ${(old.frames.reduce((n: number, k: number[]) => n + k[3] * k[4] * 4, 0) / 1048576).toFixed(1)}); ${lost} dots of its rarest colours given their nearest; every place of today's has its picture`);
}
