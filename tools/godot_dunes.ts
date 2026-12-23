// THE OPEN DUNES baked for Godot (art/dunes.ts; read by godot/scripts/desert.gd): godot/assets/dunes/
//   layout.json, monsters.json   the floor's walk grid and what stands on it, as every floor's
//   heights.bin                  the land's height, HG to a tile, picture pixels (float32); shade.bin: 1 where the sand is in shade
//   ground_<k>.png               the sand, each a piece of it; letters.png, land.json: the letters cut into slices by depth
//   npx tsx tools/godot_dunes.ts [--only start|middle|boss] [--data] [--letters]   (nothing given: all of it)
import fs from 'node:fs';
import { LAND, LETTERS, SPOTS, ZPX, clearAt, crests, foldAt, heightAt, letterHit, quickHeight, sandAt, shadeAt } from '../src/art/dunes';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/dunes';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const all = args.length === 0;
const HG = 4;
/** The pieces painted: picture pixels round each spot (the still's room to every side). */
const VIEW = { w: 1664, h: 1024 };
const pieceOf = (at: readonly [number, number]): { x: number; y: number } => ({
  x: Math.round((at[0] - at[1]) * 32) - VIEW.w / 2,
  y: Math.round((at[0] + at[1]) * 16 - heightAt(at[0], at[1]) * ZPX) - VIEW.h / 2 - 20,
});
for (const [k, at] of Object.entries(SPOTS)) {
  if (!(all || only === k)) continue;
  const t0 = Date.now();
  const o = pieceOf(at);
  const d = new Uint8Array(VIEW.w * VIEW.h * 4);
  for (let j = 0; j < VIEW.h; j++)
    for (let i = 0; i < VIEW.w; i++) {
      const { c } = sandAt(o.x + i, o.y + j);
      const q = (j * VIEW.w + i) * 4;
      d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
    }
  fs.writeFileSync(`${OUT}/ground_${k}.png`, encodePng(VIEW.w, VIEW.h, d));
  console.log(`${k}: painted in ${Math.round((Date.now() - t0) / 1000)} s`);
}
if (all || args.includes('--letters')) {
  // each letter's picture, cut into slices by the depth its stone is met at (a tile of x + y each), packed in rows on one sheet
  type Slice = { id: string; d: number; x: number; y: number; w: number; h: number; px: Map<number, readonly number[]> };
  const slices: Slice[] = [];
  for (const L of LETTERS) {
    const gx = Math.round((L.at[0] - L.at[1]) * 32), gy = Math.round((L.at[0] + L.at[1]) * 16 - (L.at[2] + heightAt(L.at[0], L.at[1])) * ZPX);
    const R = 340;
    const by = new Map<number, { x: number; y: number; c: readonly number[] }[]>();
    const seen = new Map<number, number>();
    const hits = new Map<number, { d: number; c: readonly number[] }>();
    for (let y = gy - R; y < gy + R; y++)
      for (let x = gx - R; x < gx + R; x++) {
        const h = letterHit(x, y, [L]);
        if (h) hits.set((y - gy + R) * R * 2 + x - gx + R, { d: h.d, c: h.c });
      }
    for (const [k, h] of hits) {
      const x = (k % (R * 2)) + gx - R, y = Math.floor(k / (R * 2)) + gy - R;
      let c = h.c;
      // (the thin seam of ink where one part of it stands in front of another, or it ends in front of the sand in its own shade)
      const r = hits.get(k - 1), u = hits.get(k - R * 2);
      if ((r && r.d < h.d - 1.1) || (u && u.d < h.d - 1.5)) c = [42, 33, 56];
      const b = Math.floor(h.d);
      if (!by.has(b)) by.set(b, []);
      by.get(b)!.push({ x, y, c });
    }
    void seen;
    for (const [b, list] of by) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of list) (x0 = Math.min(x0, p.x)), (y0 = Math.min(y0, p.y)), (x1 = Math.max(x1, p.x)), (y1 = Math.max(y1, p.y));
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      slices.push({ id: L.id, d: b + 0.5, x: x0, y: y0, w, h, px: new Map(list.map((p) => [(p.y - y0) * w + p.x - x0, p.c])) });
    }
  }
  slices.sort((a, b) => b.h - a.h);
  const W = 1024;
  let cx = 0, cy = 0, row = 0;
  const put = slices.map((s) => {
    if (cx + s.w > W) (cx = 0), (cy += row + 1), (row = 0);
    const p = { sx: cx, sy: cy };
    cx += s.w + 1;
    row = Math.max(row, s.h);
    return p;
  });
  const H = cy + row;
  const d = new Uint8Array(W * H * 4);
  slices.forEach((s, n) => {
    for (const [k, c] of s.px) {
      const q = ((put[n].sy + Math.floor(k / s.w)) * W + put[n].sx + (k % s.w)) * 4;
      d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255;
    }
  });
  fs.writeFileSync(`${OUT}/letters.png`, encodePng(W, H, d));
  fs.writeFileSync(`${OUT}/letters.json`, JSON.stringify(slices.map((s, n) => ({ id: s.id, d: s.d, x: s.x, y: s.y, w: s.w, h: s.h, ...put[n] }))));
  console.log(`letters: ${slices.length} slices on ${W} x ${H}`);
}
if (all || args.includes('--data')) {
  const { w, h } = LAND;
  const hs = new Float32Array((w * HG + 1) * (h * HG + 1));
  const sh = new Uint8Array(hs.length);
  let worst = 0;
  for (let j = 0; j <= h * HG; j++)
    for (let i = 0; i <= w * HG; i++) {
      const x = i / HG, y = j / HG, o = j * (w * HG + 1) + i;
      hs[o] = heightAt(x, y) * ZPX;
      sh[o] = shadeAt(x, y, quickHeight(x, y) + 0.02) ? 1 : 0;
      const f = foldAt(x, y);
      if (f > worst) worst = f;
    }
  fs.writeFileSync(`${OUT}/heights.bin`, Buffer.from(hs.buffer));
  fs.writeFileSync(`${OUT}/shade.bin`, Buffer.from(sh));
  const walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) walk.push(x > 1 && y > 1 && x < w - 2 && y < h - 2 && clearAt(x + 0.5, y + 0.5) && clearAt(x + 0.2, y + 0.5) && clearAt(x + 0.8, y + 0.5) && clearAt(x + 0.5, y + 0.2) && clearAt(x + 0.5, y + 0.8) ? 1 : 0);
  const zero = walk.map(() => 0);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 7, seed: 1, w, h, title: { name: 'The Open Dunes', level: '' }, ways: null, body: null, tiles: walk.map(() => 1), variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: walk, start: { x: SPOTS.start[0], y: SPOTS.start[1], fx: 0.7071, fy: 0.7071 }, boss: { x: SPOTS.boss[0], y: SPOTS.boss[1] },
    rooms: [{ id: 0, x: 2, y: 2, w: w - 4, h: h - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
  }));
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ w, h, hg: HG, pieces: Object.fromEntries(Object.entries(SPOTS).map(([k, at]) => [k, pieceOf(at)])), spots: SPOTS, crests: crests().map((c) => [c[0], c[1], c[2] * ZPX, c[3]].map((v) => Math.round(v * 100) / 100)) }));
  // (the game's own monsters standing in for the desert's: as they are laid on their own floors, set round each spot)
  const from = (f: string, k: string): Record<string, unknown> => {
    const all: Record<string, unknown>[] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).monsters.filter((m: Record<string, unknown>) => m.kind === k);
    const m = all.find((e) => !e.elite && !e.champion) ?? all[0];
    if (!m) throw new Error(`no ${k} on ${f}`);
    return { ...m, elite: false, champion: false, rarity: undefined };
  };
  const defs = Object.assign({}, ...['floor1', 'floor2', 'floor7', 'floor8', 'floor10'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs));
  const KIND: Record<string, Record<string, unknown>> = { skeleton: from('floor1', 'skeleton'), archer: from('floor1', 'archer'), brute: from('floor1', 'brute'), scorpion: from('floor8', 'scorpion'), vulture: from('floor7', 'vulture'), dagger: from('floor10', 'dagger') };
  const PACK = ['skeleton', 'skeleton', 'brute', 'skeleton', 'dagger', 'scorpion', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'scorpion', 'brute', 'skeleton', 'archer', 'skeleton', 'dagger', 'skeleton', 'skeleton', 'vulture'];
  // (which way they come from at each spot, and how far off the nearest of them are)
  const COME: Record<string, [number, number]> = { start: [0.15, 6.5], middle: [2.7, 5.5], boss: [-0.6, 5] };
  const monsters: unknown[] = [];
  for (const [k, [a, near]] of Object.entries(COME)) {
    const [cx, cy] = SPOTS[k as keyof typeof SPOTS];
    PACK.forEach((kind, i) => {
      const t = a + (((i * 0.618) % 1) - 0.5) * 2.1;
      let r = near + ((i * 0.37) % 1) * 5.5 + (kind === 'vulture' ? 3 : 0);
      while (!clearAt(cx + Math.cos(t) * r, cy + Math.sin(t) * r) && r < 14) r += 0.5;
      monsters.push({ ...KIND[kind], id: monsters.length + 1, x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r, packId: monsters.length + 1, state: 'chase', words: [], carries: [], half: [] });
    });
  }
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: SPOTS.start[0], y: SPOTS.start[1] }, monsters, defs }));
  console.log(`data: the steepest ground falling away from the eye ${worst.toFixed(2)} of the line of sight (1: ground hidden)`);
}
