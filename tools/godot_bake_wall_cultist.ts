// THE GODOT PORT: FLOOR 2'S WALL CLIMBER (art/wall_cultist.ts), baked into godot/assets/monsters as the other figures are, by its
// painter, in node, from all eight sides, each truly turned (never a mirror), a move at a time as the cell row's figures
// (tools/godot_bake_cell_row_figs.ts):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_wall_cultist.ts [figure|dust|all]
//     figure  `climber8.json`, `climber8-<n>.png`; its lists: idle, walk (its run), attack (the hook lunge), die, reel, and its
//             own: climb, perch, skitter, leap, fall, land
//     dust    the dust of its landing, a film of its own with no edge: godot/assets/climber/dust.png (its frames side by side) and
//             dust.json
// Its lists and their speeds go into godot/assets/climber/lists.json, and the moments the game needs (the hooks landing, the
// warning, when it leaves the wall, when it strikes the ground, how fast its climb rises, its paces) into climber8.json as
// `climber`.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { framesOf } from '../src/art/bestiary';
import { heroSides } from '../src/art/sides';
import { lazyFrames, toSprite } from '../src/art/kit';
import { CLIP_FPS, paintSide, sideSet } from '../src/art/cell_row_figs';
import { EIGHT_ORDER } from '../src/art/sides';
import type { EightArt } from '../src/art/sides';
import type { WuSide } from '../src/art/warrior_up';
import type { Clip } from '../src/art/actor_types';
import { CLIMBER, CLIMBER_TIMES, CLIMB_CANVAS, LAND_DUST, MORE_LOOPS, landingDust } from '../src/art/wall_cultist';
import { PARTED } from '../src/art/skin';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

// (no line of ink round it: art/parting.ts)
PARTED.on = true;
const asked = process.argv[2] ?? 'all';
const MON = path.resolve('godot/assets/monsters');
const OWN = path.resolve('godot/assets/climber');
const SHEET = 2048;
const NAME = 'climber8';
const NAMES = ['idle', 'walk', 'attack', 'die', 'reel', 'climb', 'perch', 'skitter', 'leap', 'fall', 'land'];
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

/** Its pictures from all eight sides: the bones' own lists (art/cell_row_figs.ts sideSet), its loops at their own counts and speeds (MORE_LOOPS: no frame twice where a loop comes round). */
function eight(): EightArt {
  const can = CLIMB_CANVAS;
  const out: Partial<Record<WuSide, ReturnType<typeof sideSet>>> = {};
  for (const side of EIGHT_ORDER) {
    const set = sideSet(CLIMBER, side);
    const moves: Record<string, Clip> = { ...(set.clips?.moves ?? {}) };
    for (const [name, lp] of Object.entries(MORE_LOOPS)) {
      moves[name] = { frames: lazyFrames(lp.frames, (i) => toSprite(paintSide(CLIMBER, name, i / lp.fps, side), CLIMBER.aura, can.ax, can.ay)), fps: lp.fps };
    }
    // (in the order the lists are named: climb, perch, skitter, leap, fall, land)
    const ordered: Record<string, Clip> = {};
    for (const n of NAMES.slice(5)) ordered[n] = moves[n];
    out[side] = { ...set, clips: { ...set.clips!, moves: ordered } };
  }
  return out as EightArt;
}

function bake(): void {
  const art = eight();
  const sets = heroSides(art);
  const lists = sets.map(framesOf);
  const lens = lists.map((ls) => ls.map((l) => l.length));
  if (NAMES.length !== lists[0].length) throw new Error(`${NAME}: ${lists[0].length} lists, ${NAMES.length} names`);
  const fps: number[] = [CLIMBER.idleFps, CLIMBER.walkFps, CLIP_FPS, 20, CLIP_FPS];
  for (const n of NAMES.slice(5)) fps.push((MORE_LOOPS as Record<string, { fps: number }>)[n]?.fps ?? CLIP_FPS);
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
  for (const f of fs.readdirSync(MON)) if (f.startsWith(`${NAME}-`) && f.endsWith('.png')) fs.rmSync(path.join(MON, f));
  const close = (): void => {
    if (!laid || !wide) return;
    const W = wide;
    const H = y + row;
    const d = new Uint8ClampedArray(W * H * 4);
    for (const p of laid) for (let j = 0; j < p.px.h; j++) d.set(p.px.d.subarray(j * p.px.w * 4, (j + 1) * p.px.w * 4), ((p.y + j) * W + p.x) * 4);
    const png = encodePng(W, H, Buffer.from(d.buffer));
    const file = `${NAME}-${sheets.length}.png`;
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
    console.log(`${NAME} side ${v} list ${NAMES[l]}: ${ls.length} frames; ${frames.length} in all (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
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
  const file = { mark: 'godot', figure: NAME, frames, parts, lens, at, sheets, groups, climber: CLIMBER_TIMES };
  fs.writeFileSync(path.join(MON, `${NAME}.json`), JSON.stringify(file));
  fs.mkdirSync(OWN, { recursive: true });
  const lists_ = { [NAME]: { sides: 8, lists: NAMES.map((n, i) => ({ name: n, fps: fps[i] })) } };
  fs.writeFileSync(path.join(OWN, 'lists.json'), JSON.stringify(lists_, null, 1) + '\n');
  console.log(`baked ${NAME}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

/** The dust of its landing: its frames side by side, each the canvas's own size, its anchor the canvas's floor point. */
function dust(): void {
  fs.mkdirSync(OWN, { recursive: true });
  const can = CLIMB_CANVAS;
  // (cropped round the floor point: the dust never reaches past these)
  const CW = 120;
  const CH = 64;
  const X0 = can.ax - CW / 2;
  const Y0 = can.ay - 40;
  const n = LAND_DUST.frames;
  const W = CW * n;
  const d = new Uint8ClampedArray(W * CH * 4);
  for (let i = 0; i < n; i++) {
    const px = landingDust(i).px;
    for (let j = 0; j < CH; j++) d.set(px.d.subarray(((Y0 + j) * px.w + X0) * 4, ((Y0 + j) * px.w + X0 + CW) * 4), (j * W + i * CW) * 4);
  }
  fs.writeFileSync(path.join(OWN, 'dust.png'), encodePng(W, CH, Buffer.from(d.buffer)));
  const meta = { frames: n, fps: LAND_DUST.fps, w: CW, h: CH, ax: CW / 2, ay: 40, scale: 1 };
  fs.writeFileSync(path.join(OWN, 'dust.json'), JSON.stringify(meta, null, 2) + '\n');
  console.log(`dust.png: ${n} frames`);
}

if (asked === 'dust' || asked === 'all') dust();
if (asked === 'figure' || asked === 'all') bake();
