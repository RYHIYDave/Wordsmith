// THE PYRAMID baked for Godot (art/pyramid.ts, art/pharaoh.ts; read by godot/scripts/pyramid.gd): godot/assets/pyramid/
//   ground_<room>.png           each room without what stands free in it; free.png: those, one picture each on a sheet
//   wall.png                    the procession on both walls: bodies, their three heads, the white shapes, sheared to each wall
//   king_<seated|risen|unwound>.png, king_paint_<..>.png, mummy_<step|out>.png
//   pyramid.json                where everything goes; layout.json, monsters.json: as every floor's
//   npx tsx tools/godot_pyramid.ts [ground <room>] [free] [wall] [king] [data]   (nothing given: all of it)
import fs from 'node:fs';
import { APSE, DAIS, FIG, FIGURES, FIG_UP, ROOMS, ZPX, figure, figureLight, ghost, head, roomAt } from '../src/art/pyramid';
import type { Flat, Room } from '../src/art/pyramid';
import { KING_K, asPaint, sculptKing, sculptMummy, sculptUnwound } from '../src/art/pharaoh';
import { ENEMY_RIM } from '../src/art/mkit';
import type { Drawn } from '../src/dev/sculpt';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/pyramid';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const on = (k: string): boolean => args.length === 0 || args.includes(k);
type Pic = { w: number; h: number; d: Uint8Array };
const pic = (w: number, h: number): Pic => ({ w, h, d: new Uint8Array(w * h * 4) });
const put = (p: Pic, x: number, y: number, c: readonly number[], a = 255): void => {
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return;
  const q = (y * p.w + x) * 4;
  p.d[q] = c[0]; p.d[q + 1] = c[1]; p.d[q + 2] = c[2]; p.d[q + 3] = a;
};
const rgb = (s: string): [number, number, number] => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const save = (n: string, p: Pic): void => fs.writeFileSync(`${OUT}/${n}.png`, encodePng(p.w, p.h, p.d));
const part = (n: string, v: unknown): void => fs.writeFileSync(`${OUT}/${n}.json`, JSON.stringify(v));
const RIM = rgb(ENEMY_RIM);

for (const R of ROOMS) {
  if (!(args.length === 0 || (args[0] === 'ground' && (!args[1] || args[1] === R.name)))) continue;
  const t0 = Date.now();
  const p = pic(R.view.w, R.view.h);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) put(p, x, y, roomAt(R, x + R.view.x, y + R.view.y, false)!.c);
  save(`ground_${R.name}`, p);
  console.log(`${R.name}: ${Math.round((Date.now() - t0) / 100) / 10} s`);
}
/** Pictures packed in rows on one sheet. */
function sheet(list: Pic[], W: number): { p: Pic; at: [number, number][] } {
  let x = 0, y = 0, row = 0;
  const at = list.map((s): [number, number] => {
    if (x + s.w > W) (x = 0), (y += row + 1), (row = 0);
    const o: [number, number] = [x, y];
    x += s.w + 1;
    row = Math.max(row, s.h);
    return o;
  });
  const p = pic(W, y + row);
  list.forEach((s, i) => {
    for (let b = 0; b < s.h; b++) p.d.set(s.d.subarray(b * s.w * 4, (b + 1) * s.w * 4), ((at[i][1] + b) * W + at[i][0]) * 4);
  });
  return { p, at };
}
function tight(p: Pic): { p: Pic; x: number; y: number } {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  const o = pic(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < o.h; y++) o.d.set(p.d.subarray(((y + y0) * p.w + x0) * 4, ((y + y0) * p.w + x1 + 1) * 4), y * o.w * 4);
  return { p: o, x: x0, y: y0 };
}
if (on('free')) {
  const pics: Pic[] = [];
  const meta: Record<string, unknown>[] = [];
  for (const R of ROOMS)
    for (const name of new Set(R.blocks.map((b) => b.free).filter((v): v is string => !!v))) {
      const bs = R.blocks.filter((b) => b.free === name);
      const [cx, cy] = bs[0].c;
      const S = 150;
      const ox = Math.round((cx - cy) * 32) - S / 2, oy = Math.round((cx + cy) * 16) - S + 30;
      const z = new Float32Array(S * S).fill(-1);
      const p = pic(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const c = roomAt(R, x + ox, y + oy, true, name);
        if (c) (put(p, x, y, c.c), (z[y * S + x] = c.z));
      }
      // (its seam of ink)
      const ink: number[] = [];
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) if (z[y * S + x] < 0 && (z[y * S + x - 1] >= 0 || z[y * S + x + 1] >= 0 || z[(y - 1) * S + x] >= 0 || z[(y + 1) * S + x] >= 0)) ink.push(x, y);
      for (let i = 0; i < ink.length; i += 2) put(p, ink[i], ink[i + 1], [26, 18, 40]);
      const t = tight(p);
      pics.push(t.p);
      meta.push({ room: R.name, x: ox + t.x, y: oy + t.y, w: t.p.w, h: t.p.h, d: cx + cy });
    }
  const s = sheet(pics, 512);
  save('free', s.p);
  part('free', meta.map((m, i) => ({ ...m, sx: s.at[i][0], sy: s.at[i][1] })));
}
if (on('wall')) {
  // each picture of the procession, sheared to the wall it is on: along +x a dot down for every two across, along +y a dot up
  const H = FIG.h + FIG.w / 2 + 2;
  const pics: Pic[] = [];
  const key: string[] = [];
  const off: [number, number][] = [];
  const add = (k: string, f: Flat): void => {
    for (const wall of ['y', 'x']) {
      const p = pic(FIG.w, H);
      for (const [q, c] of f) {
        const x = q % FIG.w, y = Math.floor(q / FIG.w);
        const X = wall === 'y' ? x : FIG.w - 1 - x;
        const drop = wall === 'y' ? Math.floor((X - FIG.mid) / 2) : Math.floor((FIG.mid - X) / 2);
        put(p, X, y + drop + FIG.w / 4, rgb(c));
      }
      const t = tight(p);
      key.push(`${k}_${wall}`);
      off.push([t.x - FIG.mid, t.y - FIG.foot - FIG.w / 4]);
      pics.push(t.p);
    }
  };
  for (const k of FIGURES) {
    add(`${k}`, figure(k));
    for (const l of ['on', 'out', 'back'] as const) add(`${k}_${l}`, head(k, l));
    if (k === 'spear') add(`${k}_gone`, ghost(k));
  }
  const s = sheet(pics, 512);
  save('wall', s.p);
  part('wall', Object.fromEntries(key.map((k, i) => [k, [...s.at[i], pics[i].w, pics[i].h, ...off[i]]])));
}
if (on('king')) {
  const meta: Record<string, unknown> = {};
  const lay = (name: string, d: Drawn, ax: number, ay: number, colour: (x: number, y: number) => readonly number[] | null): void => {
    const p = pic(d.px.w, d.px.h);
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = colour(x, y); if (c) put(p, x, y, c); }
    const t = tight(p);
    save(name, t.p);
    meta[name] = { x: t.x - ax, y: t.y - ay, w: t.p.w, h: t.p.h };
  };
  const plain = (d: Drawn) => (x: number, y: number): readonly number[] | null => {
    const c = d.px.get(x, y);
    if (c) return rgb(c);
    // (the enemy's edge of light, a dot wide)
    return d.px.get(x - 1, y) || d.px.get(x + 1, y) || d.px.get(x, y - 1) || d.px.get(x, y + 1) ? RIM : null;
  };
  const C = { w: 1180, h: 640, ax: 590, ay: 420 };
  lay('king_seated', sculptKing('seated', 0, C), C.ax, C.ay, plain(sculptKing('seated', 0, C)));
  const risen = sculptKing('risen', 12, C);
  lay('king_risen', risen, C.ax, C.ay, plain(risen));
  const un = sculptUnwound(-8, C);
  lay('king_unwound', un, C.ax, C.ay, plain(un));
  // HIS PAINTING, over his throne: himself, flat, larger
  const big = { w: 460, h: 420, ax: 230, ay: 330 };
  for (const pose of ['seated', 'risen'] as const) {
    const d = sculptKing(pose, 0, big, null, KING_K * (pose === 'seated' ? 1.02 : 0.9));
    const f = asPaint(d);
    // (only what is within the wall's own panel)
    lay(`paint_${pose}`, d, big.ax, big.ay, (x, y) => { const c = Math.abs(x - big.ax) < 101 && y < big.ay + 8 ? f(x, y) : null; return c ? rgb(c) : null; });
    // (and gone out of it: his white shape)
    if (pose === 'risen') lay('paint_gone', d, big.ax, big.ay, (x, y) => (Math.abs(x - big.ax) < 101 && y < big.ay + 8 && f(x, y) ? (!f(x - 1, y) || !f(x, y - 1) ? [141, 106, 92] : [255, 249, 234]) : null));
  }
  for (const [n, out] of [['step', -1], ['out', null]] as const) {
    const d = sculptMummy(out, n === 'step' ? -38 : 8, n === 'step' ? 0 : 3);
    lay(`mummy_${n}`, d, 95, 128, plain(d));
  }
  part('king', meta);
}
if (on('data')) {
  const w = 180, h = 80;
  const roomOf = (x: number, y: number): Room | undefined => ROOMS.find((R) => R.floor(x - R.at[0], y - R.at[1]) && Math.abs(x - R.at[0]) < 24);
  const walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const R = roomOf(x + 0.5, y + 0.5);
    const free = R && !R.blocks.some((b) => b.mat !== 'wall' && b.mat !== 'goldwall' && b.mat !== 'mass' && b.c[2] < 2 && Math.hypot(b.c[0] + R.at[0] - x - 0.5, b.c[1] + R.at[1] - y - 0.5) < 0.6);
    walk.push(free ? 1 : 0);
  }
  const zero = walk.map(() => 0);
  const start = [ROOMS[0].at[0], ROOMS[0].at[1]];
  part('layout', {
    depth: 7, seed: 1, w, h, title: { name: 'The Pyramid', level: '' }, ways: null, body: null, tiles: walk, variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: walk, start: { x: start[0], y: start[1], fx: -0.7071, fy: 0.7071 }, boss: { x: ROOMS[2].at[0], y: ROOMS[2].at[1] },
    rooms: ROOMS.map((R, id) => ({ id, x: R.at[0] - 12, y: R.at[1] - 8, w: 24, h: 16, kind: id ? 'room' : 'start', path: id })), props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null,
  });
  part('pyramid', {
    zpx: ZPX, dais: DAIS, apse: APSE, figUp: FIG_UP,
    rooms: Object.fromEntries(ROOMS.map((R) => [R.name, { at: R.at, view: R.view, beam: R.beam, walls: R.walls.map((f) => ({ ...f, lit: figureLight(R, f.wall, f.along, f.at, f.up).map((v) => Math.round(v * 1000) / 1000) })) }])),
    paintLit: figureLight(ROOMS[2], 'y', 4, -6.2),
  });
  // (the game's own monsters standing in for the mummies)
  const from = (f: string, k: string): Record<string, unknown> => {
    const all: Record<string, unknown>[] = JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).monsters.filter((m: Record<string, unknown>) => m.kind === k);
    const m = all.find((e) => !e.elite && !e.champion) ?? all[0];
    if (!m) throw new Error(`no ${k} on ${f}`);
    return { ...m, elite: false, champion: false, rarity: undefined };
  };
  const defs = Object.assign({}, ...['floor1', 'floor10'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')).defs));
  const KIND: Record<string, Record<string, unknown>> = { s: from('floor1', 'skeleton'), a: from('floor1', 'archer'), b: from('floor1', 'brute'), d: from('floor10', 'dagger') };
  const KINDS = 'ssbsadssasdssbsssdsa';
  // each picture's twenty: where they stand, the room's own tiles
  const spots: Record<string, { room: string; hero: [number, number]; at: [number, number][] }> = {
    corridor: { room: 'corridor', hero: [0, 0.7], at: [[-2.4, 0.4], [-3.0, 1.6], [-4.6, 1.2], [-4.4, -0.2], [-5.8, 2.0], [-6.2, 0.6], [2.3, 1.0], [3.4, 0.2], [4.6, 1.3], [-8.4, 1.4], [-7.6, 2.2], [5.6, 0.3], [6.6, 1.2], [8.4, 0.6], [-9.6, 0.4], [9.4, 1.6], [7.8, 1.7], [10.4, 0.4], [-10.6, 1.7], [11.6, 1.2]] },
    mirror: { room: 'mirror', hero: [-0.4, 0.4], at: [[3.0, 1.5], [1.3, 2.4], [-2.8, -2.2], [-2.3, 0.4], [-1.2, -3.0], [0.8, -2.6], [-3.8, 0.6], [1.6, 4.3], [-0.6, 3.0], [-3.2, 2.2], [4.9, 0.3], [4.6, 2.2], [-4.4, 2.6], [-1.6, 4.4], [5.2, -2.0], [-4.2, -1.0], [0.6, -4.2], [3.4, 4.6], [-2.9, 4.0], [5.0, -4.0]] },
    throne: { room: 'gold', hero: [3.3, -2.9], at: [[-4.7, 3.4], [-4.6, 4.8], [-4.4, 6.3], [-4.6, 7.4], [-3.0, 7.6], [-1.6, 7.9], [3.4, -4.6], [4.8, -4.4], [6.3, -4.5], [7.5, -4.3], [7.8, -2.9], [8.0, -1.4], [8.0, 0.4], [8.0, 2.2], [0.2, 8.1], [2.0, 8.2], [3.8, 8.0], [7.9, 4.0], [5.4, 7.8], [7.8, 5.6]] },
    risen: { room: 'gold', hero: [4.9, 1.3], at: [[2.7, 4.2], [6.2, 0.6], [6.6, 3.4], [4.2, 5.6], [0.2, 5.4], [7.0, -1.4], [-2.4, 4.8], [5.4, -3.6], [-3.6, 3.6], [6.8, 5.2], [-1.4, 7.2], [2.0, 7.4], [8.2, 1.4], [3.6, -4.6], [-4.2, 6.0], [7.9, -3.4], [5.0, 7.6], [0.4, 8.2], [8.2, 3.6], [-3.2, 7.8]] },
    unwound: { room: 'gold', hero: [1.5, 4.5], at: [[-0.6, 5.6], [3.6, 5.2], [2.6, 7.0], [-2.4, 4.8], [5.4, 3.4], [0.4, 7.4], [-3.8, 3.8], [5.2, 6.2], [7.0, 1.6], [6.4, -0.6], [-2.0, 7.4], [6.0, -3.0], [-4.4, 6.2], [7.2, 4.4], [4.4, -4.4], [7.8, -2.4], [3.8, 8.2], [-3.6, 8.2], [8.2, 2.8], [7.6, 6.6]] },
  };
  const monsters: unknown[] = [];
  for (const s of Object.values(spots))
    s.at.forEach((p, i) => {
      const [dx, dy] = [p[0] - s.hero[0], p[1] - s.hero[1]];
      const r = Math.hypot(dx, dy), big = KINDS[i] === 'b';
      // (straight below him on the picture a tall one would hide him)
      const hides = Math.abs(dx - dy) < (big ? 2.6 : 1.1) && dx + dy > 0 && dx + dy < (big ? 6.5 : 3.4);
      if (hides) (p[0] += dx > dy ? 1.7 : -0.6), (p[1] += dx > dy ? -0.6 : 1.7);
      else if (r < 2.5) (p[0] = s.hero[0] + (dx / r) * 2.5), (p[1] = s.hero[1] + (dy / r) * 2.5);
    });
  for (const [k, s] of Object.entries(spots)) {
    const R = ROOMS.find((q) => q.name === s.room)!;
    s.at.forEach(([x, y], i) => monsters.push({ ...KIND[KINDS[i]], id: monsters.length + 1, x: x + R.at[0], y: y + R.at[1], packId: monsters.length + 1, state: k === 'throne' ? 'idle' : 'chase', words: [], carries: [], half: [], still: k }));
  }
  part('monsters', { hero: { x: start[0], y: start[1] }, monsters, defs });
  part('spots', Object.fromEntries(Object.entries(spots).map(([k, s], i) => { const R = ROOMS.find((q) => q.name === s.room)!; return [k, { room: s.room, hero: [s.hero[0] + R.at[0], s.hero[1] + R.at[1]], from: i * 20 }]; })));
}
