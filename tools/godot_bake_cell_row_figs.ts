// THE GODOT PORT: FLOOR 2'S CELL ROW, ITS TWO NEW FIGURES (docs/gameplay/cell_row_and_diggers_breach.md, 1h 8 to 10), baked into
// godot/assets/monsters as the other figures are, by their painters (art/cell_row_figs.ts), in node, from all eight sides, each
// truly turned (never a mirror):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_cell_row_figs.ts [irons|turnkey|fx|all]
//     irons    the dead in irons: `irons8.json`, `irons8-<n>.png`; its lists: idle, walk, attack, die, reel, out (out of a cell)
//     turnkey  the turnkey: `turnkey8.json`, `turnkey8-<n>.png`; his lists: idle, walk, attack (the cosh), die, reel, irons
//     fx       the irons off his hook: godot/assets/cellrow/irons_fly.png (a turn of their spin), irons_lie.png, irons_ankles.png
// Each figure's lists and their speeds go into godot/assets/cellrow/lists.json, and the moments the game needs (a blow landing, the irons let go and
// from where, the clank of the last iron) into the figure's json as `cell_row`. Laid A MOVE AT A TIME as the chieftain's
// (tools/godot_bake_chieftain.ts): what it does facing any way (stand, walk, struck) on sheets of its own, all eight sides
// together; each move from each side on its own; the death last.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { framesOf } from '../src/art/bestiary';
import { heroSides } from '../src/art/sides';
import { toSprite } from '../src/art/kit';
import {
  ANKLE_FRAMES,
  COLLAR_STILL,
  IRONS,
  IRONS_FX_CANVAS,
  IRONS_HIT,
  IRONS_SPIN_FRAMES,
  IRONS_SPIN_TURNS,
  KEY_OUT,
  RING_STILL,
  TK_DIE,
  TK_HOLD,
  TK_THROW,
  TK_UNHOOK,
  TK_WHIRL,
  TURNKEY,
  TURNKEY_COSH,
  eightOf,
  ironsFlying,
  ironsLying,
  ironsOnAnkles,
  turnkeyThrowFrom,
} from '../src/art/cell_row_figs';
import type { Mob } from '../src/art/new_mobs3';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const asked = process.argv[2] ?? 'all';
const MON = path.resolve('godot/assets/monsters');
const ROW = path.resolve('godot/assets/cellrow');
const SHEET = 2048;
const IDLE = 0, WALK = 1, DIE = 3, REEL = 4;

function hashOf(d: Uint8ClampedArray, w: number, h: number, other: string): string {
  let a = 0x811c9dc5 ^ w;
  let b = 0x9747b28c ^ h;
  const u = new Uint32Array(d.buffer, d.byteOffset, d.byteLength >> 2);
  for (let i = 0; i < u.length; i++) {
    a = Math.imul(a ^ u[i], 0x01000193);
    b = Math.imul(b ^ u[i], 0x5bd1e995) ^ (b >>> 13);
  }
  for (let i = 0; i < other.length; i++) a = Math.imul(a ^ other.charCodeAt(i), 0x01000193);
  return `${w}x${h}:${(a >>> 0).toString(16)}:${(b >>> 0).toString(16)}:${other.length}`;
}

/** A figure baked, from all eight sides; `extra` the moments the game needs, kept in its json. */
function bake(mob: Mob, name: string, names: string[], fps: number[], extra: Record<string, unknown>): void {
  const art = eightOf(mob);
  const sets = heroSides(art);
  const lists = sets.map(framesOf);
  const lens = lists.map((ls) => ls.map((l) => l.length));
  const parts: Omit<Sprite, 'img'>[] = [];
  const partsOf = new Map<string, number>();
  const frames: [number, number, number, number, number, number][] = [];
  const byHash = new Map<string, number>();
  const at: number[] = [];
  const sheets: string[] = [];
  let bytes = 0;
  let laid: { px: Px; x: number; y: number }[] | null = null;
  let x = 0;
  let y = 0;
  let row = 0;
  let wide = 0;
  for (const f of fs.readdirSync(MON)) if (f.startsWith(`${name}-`) && f.endsWith('.png')) fs.rmSync(path.join(MON, f));
  const close = (): void => {
    if (!laid || !wide) return;
    const W = wide;
    const H = y + row;
    const d = new Uint8ClampedArray(W * H * 4);
    for (const p of laid) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
    const png = encodePng(W, H, Buffer.from(d.buffer));
    const file = `${name}-${sheets.length}.png`;
    fs.writeFileSync(path.join(MON, file), png);
    sheets.push(file);
    bytes += png.length;
    laid = null;
    x = 0;
    y = 0;
    row = 0;
    wide = 0;
  };
  const take = (s: Sprite): number => {
    const img = s.img as unknown as Px;
    const { img: _img, ...rest } = s;
    const pj = JSON.stringify(rest);
    let pi = partsOf.get(pj);
    if (pi === undefined) {
      pi = parts.length;
      parts.push(JSON.parse(pj));
      partsOf.set(pj, pi);
    }
    const hk = hashOf(img.d, img.w, img.h, pj);
    const had = byHash.get(hk);
    if (had !== undefined) return had;
    const w = img.w;
    const h = img.h;
    if (x + w > SHEET) {
      y += row;
      x = 0;
      row = 0;
    }
    if (y + h > SHEET) close();
    laid ??= [];
    laid.push({ px: img, x, y });
    const fi = frames.length;
    frames.push([sheets.length, x, y, w, h, pi]);
    byHash.set(hk, fi);
    x += w;
    wide = Math.max(wide, x);
    row = Math.max(row, h);
    return fi;
  };
  const t0 = Date.now();
  const list = (v: number, l: number): void => {
    const ls = lists[v][l];
    for (let i = 0; i < ls.length; i++) at.push(v, l, i, take(ls[i]));
    console.log(`${name} side ${v} list ${names[l]}: ${ls.length} frames; ${frames.length} in all (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  };
  const V = sets.length;
  for (const l of [IDLE, WALK, REEL]) for (let v = 0; v < V; v++) list(v, l);
  close();
  for (let l = 0; l < lists[0].length; l++) {
    if (l === IDLE || l === WALK || l === REEL || l === DIE) continue;
    for (let v = 0; v < V; v++) {
      list(v, l);
      close();
    }
  }
  for (let v = 0; v < V; v++) list(v, DIE);
  close();
  const groups: Record<string, number[]> = {};
  for (let i = 0; i < at.length; i += 4) {
    const k = `${at[i]}:${at[i + 1]}`;
    const s = frames[at[i + 3]][0];
    (groups[k] ??= []).includes(s) || groups[k].push(s);
  }
  for (const k of Object.keys(groups)) groups[k].sort((a, b) => a - b);
  if (names.length !== lists[0].length) throw new Error(`${name}: ${lists[0].length} lists, ${names.length} names`);
  const file = { mark: 'godot', figure: name, frames, parts, lens, at, sheets, groups, cell_row: extra };
  fs.writeFileSync(path.join(MON, `${name}.json`), JSON.stringify(file));
  // (its lists and their speeds, for the game (scripts/baked_figure.gd): kept beside the row's own pieces, not in the monsters'
  // lists.json, which tools/godot_monster_lists.ts writes afresh from the release's figures)
  fs.mkdirSync(ROW, { recursive: true });
  const lj = path.join(ROW, 'lists.json');
  const all = fs.existsSync(lj) ? JSON.parse(fs.readFileSync(lj, 'utf8')) : {};
  all[name] = { sides: 8, lists: names.map((n, i) => ({ name: n, fps: fps[i] })) };
  fs.writeFileSync(lj, JSON.stringify(all, null, 1) + '\n');
  console.log(`baked ${name}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

/** A strip of small pictures, side by side, its anchor kept in a json beside it. */
function strip(file: string, ps: { px: Px }[]): void {
  const can = IRONS_FX_CANVAS;
  const W = can.w * ps.length;
  const d = new Uint8ClampedArray(W * can.h * 4);
  ps.forEach((p, i) => {
    for (let j = 0; j < can.h; j++) d.set(p.px.d.subarray(j * can.w * 4, (j + 1) * can.w * 4), (j * W + i * can.w) * 4);
  });
  fs.writeFileSync(path.join(ROW, file), encodePng(W, can.h, Buffer.from(d.buffer)));
  console.log(`${file}: ${ps.length} frames`);
}

if (asked === 'irons' || asked === 'all') {
  bake(IRONS, 'irons8', ['idle', 'walk', 'attack', 'die', 'reel', 'out'], [IRONS.idleFps, IRONS.walkFps, 30, 20, 30, 30], {
    hit: IRONS_HIT,
    clank: COLLAR_STILL,
    die: IRONS.dieTime,
  });
}
if (asked === 'turnkey' || asked === 'all') {
  const from = turnkeyThrowFrom();
  bake(TURNKEY, 'turnkey8', ['idle', 'walk', 'attack', 'die', 'reel', 'irons'], [TURNKEY.idleFps, TURNKEY.walkFps, 30, 20, 30, 30], {
    hit: TURNKEY_COSH,
    unhook: TK_UNHOOK,
    whirl: TK_WHIRL,
    hold: TK_HOLD,
    throw: TK_THROW,
    // (where the irons leave him, in picture pixels from his feet as he faces the front: x across, up, and how far ahead)
    from: [from[1], from[2], from[0]],
    clank: RING_STILL,
    key_out: KEY_OUT,
    die: TK_DIE,
  });
}
if (asked === 'fx' || asked === 'all') {
  fs.mkdirSync(ROW, { recursive: true });
  const fx = (p: { px: Px } | { px: unknown }): { px: Px } => p as { px: Px };
  strip('irons_fly.png', Array.from({ length: IRONS_SPIN_FRAMES }, (_, i) => fx(ironsFlying(i))));
  strip('irons_lie.png', [fx(ironsLying())]);
  strip('irons_ankles.png', Array.from({ length: ANKLE_FRAMES }, (_, i) => fx(ironsOnAnkles(i))));
  const meta = { canvas: IRONS_FX_CANVAS, spin_frames: IRONS_SPIN_FRAMES, spin_turns: IRONS_SPIN_TURNS, ankle_frames: ANKLE_FRAMES };
  fs.writeFileSync(path.join(ROW, 'irons_fx.json'), JSON.stringify(meta, null, 2) + '\n');
}
void toSprite;
