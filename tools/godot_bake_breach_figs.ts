// THE GODOT PORT: FLOOR 4'S DIGGERS' BREACH, ITS FIGURES (docs/gameplay/cell_row_and_diggers_breach.md, 2f 15 and 16), baked into
// godot/assets/monsters as the other figures are, from the front and the back (the game mirrors them for the other two; the lesser
// fleshmancer from as many sides as render/monster_sides.ts declares him, each truly turned):
//   node node_modules/tsx/dist/cli.mjs tools/godot_bake_breach_figs.ts [dead|fm|all]
//     dead  the tide's dead (art/diggers_breach_figs.ts tideDead): `breachdead.json`, `breachdead-<n>.png`; its lists: idle, walk,
//           attack, die, crawl (up out of the floor, as the floor's raised dead), out (stumbling out of the breach), heapOut (up out of
//           the heap's side)
//     fm    the lesser fleshmancer at the breach (BREACH_FM, his hem grey with the heap's dust): `breachfm.json`, `breachfm-<n>.png`;
//           his lists: the mini fleshmancer's (idle, walk, attack, die, reel, raise, setOff, halt) and his three new ones, atHeap,
//           heapRaise, slide
//     golem the Ossuary Golem at the breach (art/breach_golem.ts, white with the heap's bone dust): `breachgolem.json`,
//           `breachgolem-<n>.png`; its lists: the game's golem's as floor 5 has them (idle, walk, attack, die, reel, throw, slam,
//           hurled: art/action_f4_fx.ts makeHurlGolemArt, at the rules' pace) and its own, heapRise (up out of the heap)
// Their lists and speeds go into godot/assets/breach/lists.json (not the monsters' lists.json, which tools/godot_monster_lists.ts
// writes afresh from the release's figures), and the moments the game needs into the figure's json as `breach`.
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { framesOf } from '../src/art/bestiary';
import { mobSet } from '../src/art/new_mobs3';
import { AT_HEAP, BREACH_FM, DEAD_LISTS, HEAP_RAISE, OUT_TIME, SLIDE_CLIP, dustyHem, tideDead } from '../src/art/diggers_breach_figs';
import { PARTED } from '../src/art/skin';
import { encodePng } from './png.mjs';
import { makeHurlGolemArt, HURL, HURL_FROM, HURL_HIT } from '../src/art/action_f4_fx';
import { RISE, RISE_CANVAS, RISE_FPS, dustedGolem, riseAura, riseFrame } from '../src/art/breach_golem';
import { toSprite } from '../src/art/kit';
import { turnedSet } from '../src/art/mob_turned';
import { EIGHT_ORDER } from '../src/art/sides';
import { FOUR_ORDER, sidesOf } from '../src/render/monster_sides';
import type { WuSide } from '../src/art/warrior_up';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

// (no line of ink round it: art/parting.ts)
PARTED.on = true;
const asked = process.argv[2] ?? 'all';
const MON = path.resolve('godot/assets/monsters');
const BR = path.resolve('godot/assets/breach');
const SHEET = 2048;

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

/** A figure baked from its two sides' lists (`lists[side][list]`), named `names`, at `fps`; `extra` kept in its json. */
function bake(name: string, lists: Sprite[][][], names: string[], fps: number[], extra: Record<string, unknown>): void {
  const lens = lists.map((ls) => ls.map((l) => l.length));
  const parts: Omit<Sprite, 'img'>[] = [];
  const partsOf = new Map<string, number>();
  const frames: number[][] = [];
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
  for (let l = 0; l < lists[0].length; l++) {
    for (let v = 0; v < lists.length; v++) {
      const ls = lists[v][l];
      for (let i = 0; i < ls.length; i++) at.push(v, l, i, take(ls[i]));
    }
    console.log(`${name} ${names[l]}: ${lists[0][l].length} frames a side; ${frames.length} in all (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  close();
  if (names.length !== lists[0].length) throw new Error(`${name}: ${lists[0].length} lists, ${names.length} names`);
  const file = { mark: 'godot', figure: name, frames, parts, lens, at, sheets, breach: extra };
  fs.writeFileSync(path.join(MON, `${name}.json`), JSON.stringify(file));
  fs.mkdirSync(BR, { recursive: true });
  const lj = path.join(BR, 'lists.json');
  const all = fs.existsSync(lj) ? JSON.parse(fs.readFileSync(lj, 'utf8')) : {};
  all[name] = { sides: lists.length, lists: names.map((n, i) => ({ name: n, fps: fps[i] })) };
  fs.writeFileSync(lj, JSON.stringify(all, null, 1) + '\n');
  console.log(`baked ${name}: ${frames.length} frames, ${sheets.length} sheets, ${(bytes / 1048576).toFixed(1)} MB of PNG (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

if (asked === 'dead' || asked === 'all') {
  const lists = [tideDead('front'), tideDead('back')];
  bake('breachdead', lists, DEAD_LISTS.map((l) => l[0]), DEAD_LISTS.map((l) => l[1]), { out: OUT_TIME });
}
if (asked === 'fm' || asked === 'all') {
  const names: string[] = [];
  const fps: number[] = [];
  // (THE MONSTERS' TRUE FACINGS: from as many sides as he is declared, render/monster_sides.ts; each other side truly turned, art/mob_turned.ts)
  const n = sidesOf('breachfm');
  const sides: readonly WuSide[] = n === 8 ? EIGHT_ORDER : n === 4 ? (FOUR_ORDER as readonly WuSide[]) : ['front', 'back'];
  const lists = sides.map((view) => {
    const set = view === 'front' || view === 'back' ? mobSet(BREACH_FM, view, 1) : turnedSet(BREACH_FM, view, 1);
    const c = set.clips;
    if (!names.length) {
      names.push('idle', 'walk');
      fps.push(set.idleFps ?? 2, set.walkFps ?? 8);
      for (const [n, clip] of [['attack', c?.attack], ['heavy', c?.heavy], ['die', c?.die], ['reel', c?.reel]] as const) if (clip) {
        names.push(n);
        fps.push(clip.fps);
      }
      for (const [n, clip] of Object.entries(c?.moves ?? {})) {
        names.push(n);
        fps.push(clip.fps);
      }
    }
    // (his hem grey with the heap's bone dust, in every frame)
    const ls = framesOf(set);
    const done = new Set<unknown>();
    for (const l of ls) for (const s of l) if (!done.has(s.img)) {
      done.add(s.img);
      dustyHem(s.img as unknown as Px);
    }
    return ls;
  });
  bake('breachfm', lists, names, fps, { atHeap: AT_HEAP, heapRaise: HEAP_RAISE, slide: SLIDE_CLIP });
}
if (asked === 'golem' || asked === 'all') {
  // (the rules' pace for it, the game's: game/defs.ts MONSTERS.golem.speed; floor 5's golem is baked at it)
  const PACE = 1.3;
  const art = makeHurlGolemArt(PACE);
  const names: string[] = [];
  const fps: number[] = [];
  const riseN = Math.round(RISE.long * RISE_FPS) + 1;
  const lists = (['front', 'back'] as const).map((view) => {
    const set = view === 'front' ? art.front : art.back;
    const c = set.clips;
    if (!names.length) {
      names.push('idle', 'walk');
      fps.push(set.idleFps ?? 10, set.walkFps ?? 8);
      for (const [n, clip] of [['attack', c?.attack], ['heavy', c?.heavy], ['die', c?.die], ['reel', c?.reel]] as const) if (clip) {
        names.push(n);
        fps.push(clip.fps);
      }
      for (const [n, clip] of Object.entries(c?.moves ?? {})) {
        names.push(n);
        fps.push(clip.fps);
      }
      names.push('heapRise');
      fps.push(RISE_FPS);
    }
    // (white with the heap's bone dust, in every frame, shedding it as it goes)
    const ls = framesOf(set);
    const done = new Set<unknown>();
    ls.forEach((l, li) => l.forEach((s, i) => {
      if (done.has(s.img)) return;
      done.add(s.img);
      dustedGolem(s.img as unknown as Px, i, li === 1 ? 1 : li === 0 ? 0.3 : 0.5);
    }));
    ls.push(Array.from({ length: riseN }, (_, i) => {
      const t = i / RISE_FPS;
      return toSprite(riseFrame(t, view, i), riseAura(t), RISE_CANVAS.ax, RISE_CANVAS.ay);
    }));
    return ls;
  });
  bake('breachgolem', lists, names, fps, { rise: RISE, life: 100, pace: PACE, hurl: { hit: HURL_HIT, spin: HURL.spin, land: HURL.land, from: HURL_FROM, r: HURL.r } });
}
