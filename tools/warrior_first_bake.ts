// THE WARRIOR DRAWN LARGE, BAKED FOR GODOT: his stand, his run and his three blows in a dungeon, with his great sword, from eight sides (src/art/warrior_first.ts,
// _moves.ts): godot/assets/heroes/warrior-first-moves.json and its sheets, read by godot/scripts/baked_hero.gd like any hero's; what is his alone, godot/
// scripts/heroes_first.gd reads: with each picture where his scarf is tied, and the strokes of his blade as pictures of their own (`names`: "stroke14" ...), cut
// out by whatever of him stands before them.      npx tsx tools/warrior_first_bake.ts [moves, stand,run,...]
//   (each of four processes paints two sides; the pictures are laid on sheets by the first)
import { spawnSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { edge } from '../src/art/kit';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { laySplinters, layStroke } from '../src/art/first_sweep';
import { WF_CANVAS, paintFirst, swordOf } from '../src/art/warrior_first';
import type { Coat } from '../src/art/warrior_first';
import { WF_LISTS, WF_REACH, drape, skeletonAt, splintersOf, strokeOf } from '../src/art/warrior_first_moves';
import { UNITS_PER_TILE } from '../src/art/moves3';
import { viewOf } from '../src/art/skin';
import type { WfMove } from '../src/art/warrior_first_moves';
import { Px } from '../src/engine/px';
import { WU_SPIN, spun } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';
// @ts-expect-error (plain JavaScript)
import { encodePng } from './png.mjs';

const SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'godot/assets/heroes'), NAME = 'warrior-first-moves';
/** The strokes' lists: the blow's own number and this. */
const STROKES = 50, LISTS = 120;
interface Pic { side: number; list: number; f: number; w: number; h: number; ax: number; ay: number; file: string; knot?: number[]; eye?: number[]; at?: number }
const r1 = (v: number): number => Math.round(v * 10) / 10;

if (process.argv[2] === '--sides') work(process.argv[3].split(',').map(Number), process.argv[4], process.argv[5]);
else await all(process.argv[2] ?? '');

/** One process: some of his sides, every picture of them cut out and written down raw. */
function work(sides: readonly number[], dir: string, only: string): void {
  const pics: Pic[] = [];
  const save = (px: Px, side: number, list: number, f: number, more: Partial<Pic> = {}): void => {
    let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    if (x0 <= 1 || y0 <= 1 || x1 >= px.w - 2 || y1 >= px.h - 2) console.log(`CUT OFF at the canvas's edge: ${SIDES[side]} list ${list} picture ${f}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4), file = `${side}_${list}_${f}.raw`;
    for (let y = 0; y < h; y++) Buffer.from(px.d.buffer, px.d.byteOffset + ((y + y0) * px.w + x0) * 4, w * 4).copy(b, y * w * 4);
    fs.writeFileSync(path.join(dir, file), b);
    pics.push({ side, list, f, w, h, ax: WF_CANVAS.ax - x0, ay: WF_CANVAS.ay - y0, file, ...more });
  };
  const coats = new Map<string, Coat[]>();
  for (const { move, list, after } of WF_LISTS) {
    const from = after ? coats.get(after.move)?.[after.at] : undefined;
    coats.set(move.name, drape(move, from));
    if (only && !only.split(',').includes(move.name)) continue;
    const coat = coats.get(move.name) as Coat[];
    for (const side of sides) {
      const name = SIDES[side], spin = WU_SPIN[name].spin;
      const body = Array.from({ length: move.n }, (_, f) => paintFirst(skeletonAt(move, f, move.fps), name, { coat: coat[f] }));
      const calm = move.loop && move.name === 'stand' ? body.map((_, f) => steadied(body.map((b) => b.drawn), f)) : body.map((b) => b.drawn.px);
      for (let f = 0; f < move.n; f++) {
        const s = skeletonAt(move, f, move.fps), k = body[f].knot, at = [k.p, s.pelvis, s.neck].flatMap((p) => spun(p, spin)).map(r1);
        // (where his slit is seen: the middle of its dots from his feet, and how many: heroes_first.gd draws its streak)
        const seen = body[f].drawn, slit = seen.names.indexOf('slit'), burns = [0, 0, 0];
        for (let i = 0; i < seen.part.length; i++) if (seen.part[i] === slit) { burns[0] += (i % WF_CANVAS.w) + 0.5 - WF_CANVAS.ax; burns[1] += Math.floor(i / WF_CANVAS.w) + 0.5 - WF_CANVAS.ay; burns[2]++; }
        save(calm[f], side, list, f, { knot: [...at, k.over ? 1 : 0], ...(burns[2] > 1 ? { eye: [r1(burns[0] / burns[2]), r1(burns[1] / burns[2]), burns[2]] } : {}) });
        const q = strokeOf(move, f), sp = splintersOf(move, f);
        if (!q && !sp) continue;
        const both = paintFirst(s, name, { coat: coat[f], with: (form, cam) => { if (q) layStroke(form, q.path, { left: q.left, seed: list }); if (sp) laySplinters(form, sp.at, sp.way, cam.eye, sp.t, 6, list); } }, null);
        const over = new Px(WF_CANVAS.w, WF_CANVAS.h), d = both.drawn;
        for (let i = 0; i < d.part.length; i++) if (d.part[i] >= 0 && d.names[d.part[i]].startsWith('sweep')) for (let c = 0; c < 4; c++) over.d[i * 4 + c] = d.px.d[i * 4 + c];
        const ring = new Px(WF_CANVAS.w, WF_CANVAS.h);
        ring.d.set(over.d);
        edge(ring, FRIEND_RIM);
        for (let i = 0; i < d.part.length; i++) if (!over.d[i * 4 + 3] && ring.d[i * 4 + 3] && !calm[f].d[i * 4 + 3]) for (let c = 0; c < 4; c++) over.d[i * 4 + c] = ring.d[i * 4 + c];
        save(over, side, list + STROKES, f);
      }
    }
  }
  fs.writeFileSync(path.join(dir, `pics_${sides.join('')}.json`), JSON.stringify(pics));
}
/** A tone that lies just at the edge of two does not blink as he breathes: each dot of one part takes the middle one of the pictures round it. */
function steadied(all: readonly ReturnType<typeof paintFirst>['drawn'][], f: number, wide = 3): Px {
  const n = all.length, me = all[f], near = Array.from({ length: 2 * wide + 1 }, (_, i) => all[(((f + i - wide) % n) + n) % n]), out = new Px(me.px.w, me.px.h);
  out.d.set(me.px.d);
  const lum = (d: Uint8ClampedArray, i: number): number => d[i] * 3 + d[i + 1] * 6 + d[i + 2];
  for (let i = 0; i < me.part.length; i++) {
    const p = me.part[i];
    if (p < 0) continue;
    for (let w = wide; w > 0; w--) {
      const q = near.slice(wide - w, wide + w + 1);
      if (!q.every((a) => a.part[i] === p)) continue;
      const mid = q.map((a) => [lum(a.px.d, i * 4), a] as const).sort((a, b) => a[0] - b[0])[w][1];
      for (let c = 0; c < 3; c++) out.d[i * 4 + c] = mid.px.d[i * 4 + c];
      break;
    }
  }
  return out;
}

async function all(only: string): Promise<void> {
  const t0 = Date.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wfbake-')), me = fileURLToPath(import.meta.url);
  void spawnSync;
  await Promise.all([[0, 1], [2, 3], [4, 5], [6, 7]].map((s) => new Promise<void>((ok, no) => {
    const c = spawn('npx', ['tsx', me, '--sides', s.join(','), dir, only], { stdio: 'inherit', cwd: ROOT });
    c.on('exit', (k) => (k ? no(new Error(`sides ${s.join(',')}: ${k}`)) : ok()));
  })));
  const pics: Pic[] = fs.readdirSync(dir).filter((f) => f.startsWith('pics_')).flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Pic[]);
  // --- laid on sheets, row by row, the highest first; the same picture once
  const SIZE = 2048, seen = new Map<string, Pic & { x?: number; y?: number; s?: number }>(), uniq: (Pic & { x?: number; y?: number; s?: number; raw: Buffer })[] = [], who = new Map<Pic, number>();
  for (const p of pics) {
    const raw = fs.readFileSync(path.join(dir, p.file)), key = `${p.w}x${p.h}:${raw.toString('base64')}`, had = seen.get(key);
    if (had) { who.set(p, uniq.indexOf(had as never)); continue; }
    const q = { ...p, raw };
    seen.set(key, q); who.set(p, uniq.push(q) - 1);
  }
  const order = uniq.map((_, i) => i).sort((a, b) => uniq[b].h - uniq[a].h || uniq[b].w - uniq[a].w);
  const sheets: { buf: Buffer; h: number }[] = [];
  let [x, y, row, s] = [0, 0, 0, -1];
  for (const i of order) {
    const p = uniq[i];
    if (s < 0 || (x + p.w > SIZE && y + row + p.h > SIZE)) { sheets.push({ buf: Buffer.alloc(SIZE * SIZE * 4), h: 0 }); s++; x = 0; y = 0; row = p.h; } else if (x + p.w > SIZE) { x = 0; y += row; row = p.h; }
    for (let j = 0; j < p.h; j++) p.raw.copy(sheets[s].buf, ((y + j) * SIZE + x) * 4, j * p.w * 4, (j + 1) * p.w * 4);
    p.x = x; p.y = y; p.s = s;
    sheets[s].h = Math.max(sheets[s].h, y + p.h);
    x += p.w;
  }
  for (const f of fs.readdirSync(DIR)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) fs.rmSync(path.join(DIR, f));
  const names: string[] = [];
  let bytes = 0;
  sheets.forEach((t, i) => { const png = encodePng(SIZE, t.h, t.buf.subarray(0, SIZE * t.h * 4)) as Buffer; names.push(`${NAME}-${i}.png`); fs.writeFileSync(path.join(DIR, names[i]), png); bytes += png.length; });
  // --- and written down as any hero's
  const parts: object[] = [], frames: number[][] = [], lens = SIDES.map(() => new Array<number>(LISTS).fill(0)), at: number[] = [];
  for (const p of pics.sort((a, b) => a.side - b.side || a.list - b.list || a.f - b.f)) {
    const u = uniq[who.get(p) as number], part: Record<string, unknown> = { w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2 };
    if (p.knot) { part.aura = { x: p.ax / 2, y: Math.max(0, p.ay / 2 - 17), r: 27, color: '#28dcf0', a: 0.2 }; part.knot = p.knot; if (p.eye) part.eye = p.eye; }
    frames.push([u.s as number, u.x as number, u.y as number, p.w, p.h, parts.push(part) - 1]);
    lens[p.side][p.list] = Math.max(lens[p.side][p.list], p.f + 1);
    at.push(p.side, p.list, p.f, frames.length - 1);
  }
  const strokes: Record<string, number> = {};
  for (const { move, list } of WF_LISTS) if (move.hit !== undefined) strokes[`stroke${list}`] = list + STROKES;
  fs.writeFileSync(path.join(DIR, `${NAME}.json`), JSON.stringify({ group: NAME, sheets: names, frames, parts, keys: [{ cls: 'warrior', place: 'dungeon', vet: false, lens, at }], packs: [], tails: {}, names: strokes, strokes: pics.filter((p) => p.list >= 64).map((p) => `${p.side}:${p.list}:${p.f}`) }));
  fs.rmSync(dir, { recursive: true });
  // --- the blade's way as numbers, as tools/swing_paths.ts writes everybody's (its head says the form): for the sheet a word lays along it, and for where its
  // point tears the floor (godot/scripts/swing_path.gd, blow_answers.gd). `reach`: tiles
  const clips: Record<string, unknown> = {}, SUB = 8;
  WF_LISTS.filter((l) => l.move.hit !== undefined).forEach(({ move, list }, n) => {
    const p: number[] = [];
    for (let k = -SUB; k <= 5 * SUB; k++) { const s = skeletonAt(move, 9 + k / SUB, move.fps), w = swordOf(s); for (const v of [w.guard, w.tip, s.neck]) p.push(...v.map(r1)); }
    clips[list] = { n: move.n, sub: SUB, at: [9, 14], hit: move.hit, reach: r1(WF_REACH[n] * UNITS_PER_TILE), p };
  });
  fs.writeFileSync(path.join(ROOT, `godot/assets/swings/${NAME}.json`), JSON.stringify({ tile: Number(UNITS_PER_TILE.toFixed(4)), cam: viewOf('front').rows.map((r) => r.map((v) => Number(v.toFixed(5)))), spin: SIDES.map((s) => WU_SPIN[s].spin), clips }));
  const dots = uniq.reduce((n, p) => n + p.w * p.h, 0);
  console.log(`baked ${NAME}: ${pics.length} pictures, ${uniq.length} different, ${sheets.length} sheets, ${(dots / 1e6).toFixed(1)} M dots, ${(bytes / 1e6).toFixed(2)} MB of files, ${Math.round((Date.now() - t0) / 1000)} s`);
}
