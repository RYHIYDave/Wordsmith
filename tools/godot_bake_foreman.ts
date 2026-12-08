// THE GODOT PORT: THE QUARRY'S FOREMAN (docs/gameplay/quarry_foreman.md; his own fight, behind godot/scripts/act1/foreman.gd FOREMAN,
// off), his pictures baked into godot/assets/foreman by his painters (art/foreman_art.ts), in node (no page: his pictures are sculpted,
// every pixel worked out here):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_foreman.ts paint <part> <parts> [cache]   paint a share of his frames (run
//        `parts` of these side by side, one a core), each frame kept in the cache as it is painted (stopped, run it again: it goes on)
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_foreman.ts pack [cache] [folder]          lay them on sheets: `foreman.json`,
//        `foreman-<n>.png`, `lists.json` (his lists and their paces), `foreman_moves.json` (how far each move carries him, 120 to a second;
//        where the tally stones come to lie)
// His EIGHT SIDES each truly turned, never mirrored (art/foreman_art.ts FM_SIDES): what he does facing any way from all eight; his moves
// from the four ways his rules square him to, the four between showing those; the floor's pieces he cuts from in front and from behind
// (the game turns them over for the other two: they are the same either way). Taken in a move at a time, as the Troll Chieftain's are
// (scripts/baked_figure.gd `groups`): what he does facing any way on sheets of its own, each move from each side on its own, his death,
// the pieces.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Px } from '../src/engine/px';
import type { Light } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { FM_LISTS, FM_SIDES, TALLY_SCATTER, fmAura, fmPainted, fmPiece } from '../src/art/foreman_art';
import type { FmList } from '../src/art/foreman_art';
import { FM_CLIPS, fmCarry } from '../src/art/foreman_moves';
import type { FmMove } from '../src/art/foreman_moves';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const how = process.argv[2] ?? 'pack';
const MOVE_SIDES = [0, 1, 3, 5];
const PIECE_SIDES = [0, 1];
/** The sides a list is painted from. */
const sidesOf = (L: FmList): number[] => (L.kind === 'any' ? [0, 1, 2, 3, 4, 5, 6, 7] : L.kind === 'move' ? MOVE_SIDES : PIECE_SIDES);
/** Every frame to paint, in the order they are laid: what he does facing any way (but his death), each move from each side, his death, the pieces. */
function jobs(): { v: number; l: number; i: number }[] {
  const out: { v: number; l: number; i: number }[] = [];
  const add = (v: number, l: number): void => {
    for (let i = 0; i < FM_LISTS[l].frames; i++) out.push({ v, l, i });
  };
  FM_LISTS.forEach((L, l) => {
    if (L.kind === 'any' && L.name !== 'die') for (const v of sidesOf(L)) add(v, l);
  });
  FM_LISTS.forEach((L, l) => {
    if (L.kind === 'move') for (const v of sidesOf(L)) add(v, l);
  });
  const die = FM_LISTS.findIndex((L) => L.name === 'die');
  for (const v of sidesOf(FM_LISTS[die])) add(v, die);
  FM_LISTS.forEach((L, l) => {
    if (L.kind === 'piece') for (const v of sidesOf(L)) add(v, l);
  });
  return out;
}

if (how === 'paint') {
  const part = Number(process.argv[3] ?? 0);
  const parts = Number(process.argv[4] ?? 1);
  const cache = path.resolve(process.argv[5] ?? '.foreman_bake');
  fs.mkdirSync(cache, { recursive: true });
  const all = jobs();
  // (a share of them: each side and list whole in one part, so that its after-images are painted from what it has kept)
  const keys = [...new Set(all.map((j) => `${j.v}:${j.l}`))];
  const mine = new Set(keys.filter((_, k) => k % parts === part));
  const t0 = Date.now();
  let n = 0;
  for (const j of all) {
    if (!mine.has(`${j.v}:${j.l}`)) continue;
    const file = path.join(cache, `${j.v}-${j.l}-${j.i}.bin`);
    if (fs.existsSync(file)) continue;
    const L = FM_LISTS[j.l];
    const turn = FM_SIDES[j.v].turn;
    const f = L.kind === 'piece' ? fmPiece(L, j.i, turn) : fmPainted(L, j.i, turn);
    const s = toSprite({ px: f.px, lights: f.lights }, fmAura(L), f.ax, f.ay);
    const img = s.img as unknown as Px;
    const { img: _img, ...rest } = s;
    const head = Buffer.from(JSON.stringify({ ...rest, pw: img.w, ph: img.h }));
    const body = zlib.deflateSync(Buffer.from(img.d.buffer, img.d.byteOffset, img.d.byteLength), { level: 1 });
    const len = Buffer.alloc(4);
    len.writeUInt32LE(head.length);
    fs.writeFileSync(file + '.tmp', Buffer.concat([len, head, body]));
    fs.renameSync(file + '.tmp', file);
    n++;
    if (n % 50 === 0) console.log(`part ${part}: ${n} painted (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  console.log(`part ${part} done: ${n} painted (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
} else {
  const cache = path.resolve(process.argv[3] ?? '.foreman_bake');
  const dir = path.resolve(process.argv[4] ?? 'godot/assets/foreman');
  fs.mkdirSync(dir, { recursive: true });
  const name = 'foreman';
  const SHEET = 2048;
  const parts: Record<string, unknown>[] = [];
  const partsOf = new Map<string, number>();
  const frames: [number, number, number, number, number, number][] = [];
  const byHash = new Map<string, number>();
  const at: number[] = [];
  const sheets: string[] = [];
  let bytes = 0;
  let cur: { px: Px; x: number; y: number }[] | null = null;
  let x = 0;
  let y = 0;
  let row = 0;
  let wide = 0;
  const close = (): void => {
    if (!cur || !wide) return;
    const W = wide;
    const H = y + row;
    const d = new Uint8ClampedArray(W * H * 4);
    for (const p of cur) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
    const png = encodePng(W, H, Buffer.from(d.buffer));
    const file = `${name}-${sheets.length}.png`;
    fs.writeFileSync(path.join(dir, file), png);
    sheets.push(file);
    bytes += png.length;
    cur = null;
    x = 0;
    y = 0;
    row = 0;
    wide = 0;
  };
  const hashOf = (d: Uint8ClampedArray, other: string): string => {
    let a = 0x811c9dc5;
    let b = 0x9747b28c;
    const u = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2);
    for (let i = 0; i < u.length; i++) {
      a = Math.imul(a ^ u[i], 0x01000193);
      b = Math.imul(b ^ u[i], 0x5bd1e995) ^ (b >>> 13);
    }
    for (let i = 0; i < other.length; i++) a = Math.imul(a ^ other.charCodeAt(i), 0x01000193);
    return `${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}:${other.length}`;
  };
  const take = (file: string): number => {
    const buf = fs.readFileSync(file);
    const hl = buf.readUInt32LE(0);
    const head = JSON.parse(buf.subarray(4, 4 + hl).toString()) as Record<string, unknown> & { pw: number; ph: number };
    const raw = zlib.inflateSync(buf.subarray(4 + hl));
    const img = new Px(head.pw, head.ph);
    img.d.set(new Uint8ClampedArray(raw.buffer, raw.byteOffset, raw.byteLength));
    const { pw: _pw, ph: _ph, ...rest } = head;
    const pj = JSON.stringify(rest);
    let pi = partsOf.get(pj);
    if (pi === undefined) {
      pi = parts.length;
      parts.push(JSON.parse(pj));
      partsOf.set(pj, pi);
    }
    const hk = `${img.w}x${img.h}:${hashOf(img.d, pj)}`;
    const had = byHash.get(hk);
    if (had !== undefined) return had;
    if (x + img.w > SHEET) {
      y += row;
      x = 0;
      row = 0;
    }
    if (y + img.h > SHEET) close();
    if (!cur) cur = [];
    cur.push({ px: img, x, y });
    const fi = frames.length;
    frames.push([sheets.length, x, y, img.w, img.h, pi]);
    byHash.set(hk, fi);
    x += img.w;
    wide = Math.max(wide, x);
    row = Math.max(row, img.h);
    return fi;
  };
  const lens: number[][] = FM_SIDES.map(() => FM_LISTS.map(() => 0));
  let last = '';
  for (const j of jobs()) {
    const L = FM_LISTS[j.l];
    // (each move from each side on sheets of its own; what he does facing any way together; his death; the pieces)
    const group = L.kind === 'move' ? `m:${j.v}:${j.l}` : L.kind === 'piece' ? 'piece' : L.name === 'die' ? 'die' : 'any';
    if (group !== last) {
      close();
      last = group;
    }
    const file = path.join(cache, `${j.v}-${j.l}-${j.i}.bin`);
    if (!fs.existsSync(file)) throw new Error(`not painted: ${file}`);
    at.push(j.v, j.l, j.i, take(file));
    lens[j.v][j.l] = Math.max(lens[j.v][j.l], j.i + 1);
  }
  close();
  // (the four sides between: their moves the side's named for them)
  FM_SIDES.forEach((S, v) => {
    if (S.of === undefined) return;
    FM_LISTS.forEach((L, l) => {
      if (L.kind !== 'move') return;
      lens[v][l] = lens[S.of as number][l];
      const n = at.length;
      for (let i = 0; i < n; i += 4) if (at[i] === S.of && at[i + 1] === l) at.push(v, l, at[i + 2], at[i + 3]);
    });
  });
  const groups: Record<string, number[]> = {};
  for (let i = 0; i < at.length; i += 4) {
    const k = `${at[i]}:${at[i + 1]}`;
    const s = frames[at[i + 3]][0];
    if (!(groups[k] ??= []).includes(s)) groups[k].push(s);
  }
  for (const k of Object.keys(groups)) groups[k].sort((a, b) => a - b);
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ mark: 'godot', figure: name, frames, parts, lens, at, sheets, groups }));
  fs.writeFileSync(path.join(dir, 'lists.json'), JSON.stringify({ [name]: { sides: 8, lists: FM_LISTS.map((L) => ({ name: L.name, fps: L.fps })) } }, null, 1));
  // HOW FAR EACH MOVE CARRIES HIM (his own lengths, 120 to a second: foreman.gd `carried`), and where the tally stones come to lie
  const carry: Record<string, number[]> = {};
  for (const m of Object.keys(FM_CLIPS) as FmMove[]) {
    const c = FM_CLIPS[m];
    if (!c.carry) continue;
    const n = Math.round(c.long * 120) + 1;
    carry[m] = Array.from({ length: n }, (_, i) => Math.round(fmCarry(m, i / 120) * 1000) / 1000);
  }
  const stones = TALLY_SCATTER.map((s) => [Math.round(s.to[0] * 10) / 10, Math.round(s.to[1] * 10) / 10, Math.round((0.2 + s.long) * 100) / 100]);
  fs.writeFileSync(path.join(dir, 'foreman_moves.json'), JSON.stringify({ carry, stones }));
  void ({} as Light);
  console.log(`baked ${name}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG`);
}
