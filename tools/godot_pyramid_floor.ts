// THE PYRAMID'S FLOOR baked for Godot (art/pyramid_floor.ts; read by godot/scripts/pyramid.gd): godot/assets/pyramid_floor/
//   g_<x>_<y>.png     the ground by blocks of 512 dots, as numbers (red: its stuff x 8 + which way it faces; green: its own light x 28;
//                     blue: its height x 32); tones.png: each stuff's nine tones
//   stands.png        what stands free, as numbers too: the door's front in slices, the stumps; things.png: in colours: mirrors, jars,
//                     blades, spears, the mummies leaving the wall
//   wall.png          the procession: bodies, heads, white shapes, for each wall and each way
//   floor.json        where everything goes; layout.json, monsters.json: as every floor's
//   npx tsx tools/godot_pyramid_floor.ts [ground <k> <n>] [things] [data]   (nothing given: all of it, the ground on four hands)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { FIG, MIRRORS, SIGHT, ZPX, figure, ghost, head, jar, mirror, roomAt } from '../src/art/pyramid';
import type { FigureKind, Flat } from '../src/art/pyramid';
import * as F from '../src/art/pyramid_floor';
import { WM, wallMummy } from '../src/art/wall_mummy';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/pyramid_floor';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const all = args.length === 0;
const B = 512;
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
const code = (d: F.Dot): [number, number, number] => [d[0] * 8 + d[3], Math.round(d[1] * 28), Math.min(255, Math.round(d[2] * 32))];
function tight(p: Pic): { p: Pic; x: number; y: number } {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  const o = pic(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1));
  for (let y = 0; y < o.h; y++) o.d.set(p.d.subarray(((y + y0) * p.w + x0) * 4, ((y + y0) * p.w + x1 + 1) * 4), y * o.w * 4);
  return { p: o, x: x0, y: y0 };
}
function sheet(list: Pic[], W: number): { p: Pic; at: [number, number][] } {
  const order = list.map((_, i) => i).sort((a, b) => list[b].h - list[a].h);
  const at: [number, number][] = [];
  let x = 0, y = 0, row = 0;
  for (const i of order) {
    if (x + list[i].w > W) (x = 0), (y += row + 1), (row = 0);
    at[i] = [x, y];
    x += list[i].w + 1;
    row = Math.max(row, list[i].h);
  }
  const p = pic(W, y + row);
  list.forEach((s, i) => { for (let b = 0; b < s.h; b++) p.d.set(s.d.subarray(b * s.w * 4, (b + 1) * s.w * 4), ((at[i][1] + b) * W + at[i][0]) * 4); });
  return { p, at };
}
/** The blocks that hold anything but the dark. */
function blocks(): [number, number][] {
  const s = new Set<string>();
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
    if (F.awayAt(x + 0.5, y + 0.5) > 7) continue;
    const up = F.heightOf(x, y) > 1 ? 190 : x > 96 && y < 92 && y > 62 ? 300 : 20;
    for (const [dx, dy] of [[-32, -up], [32, -up], [-32, 32], [32, 32]]) s.add(`${Math.floor(((x - y) * 32 + dx) / B)},${Math.floor(((x + y) * 16 + dy) / B)}`);
  }
  return [...s].map((q) => q.split(',').map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

if (args[0] === 'ground') {
  const [k, n] = [Number(args[1] ?? 0), Number(args[2] ?? 1)];
  blocks().forEach(([bx, by], i) => {
    if (i % n !== k) return;
    const p = pic(B, B);
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) put(p, x, y, code(F.dotAt(bx * B + x, by * B + y)));
    save(`g_${bx}_${by}`, p);
  });
}
if (all) await Promise.all([0, 1, 2, 3].map((k) => new Promise<void>((ok, no) => spawn('npx', ['tsx', 'tools/godot_pyramid_floor.ts', 'ground', String(k), '4'], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`ground ${k}`)) : ok())))));

if (all || args[0] === 'things') {
  const tp = pic(9, 32);
  F.TONES.forEach((r, j) => r.forEach((c, i) => put(tp, i, j, c)));
  save('tones', tp);
  // THE PROCESSION, for each wall and each way
  {
    const H = FIG.h + FIG.w / 2 + 2;
    const pics: Pic[] = [], key: string[] = [], off: [number, number][] = [];
    const add = (k: string, f: Flat): void => {
      for (const wall of ['y', 'x']) for (const dir of [-1, 1]) {
        const flip = (wall === 'x') === (dir === -1);
        const p = pic(FIG.w, H);
        for (const [q, c] of f) {
          const x = q % FIG.w, y = Math.floor(q / FIG.w), X = flip ? FIG.w - 1 - x : x;
          put(p, X, y + Math.floor((wall === 'y' ? X - FIG.mid : FIG.mid - X) / 2) + FIG.w / 4, rgb(c));
        }
        const t = tight(p);
        key.push(`${k}_${wall}${dir < 0 ? '' : 'r'}`);
        off.push([t.x - FIG.mid, t.y - FIG.foot - FIG.w / 4]);
        pics.push(t.p);
      }
    };
    for (const k of ['bearer', 'dancer', 'ox', 'spear', 'bow', 'bow2'] as FigureKind[]) {
      add(k, figure(k));
      if (k !== 'bow2') for (const l of ['on', 'out', 'back'] as const) add(`${k}_${l}`, head(k, l));
      if (k === 'spear') add(`${k}_gone`, ghost(k));
    }
    const s = sheet(pics, 512);
    save('wall', s.p);
    part('wall', { size: [s.p.w, s.p.h], at: Object.fromEntries(key.map((k, i) => [k, [...s.at[i], pics[i].w, pics[i].h, ...off[i]]])) });
    console.log(`wall ${s.p.w} x ${s.p.h}`);
  }
  // WHAT STANDS, AS NUMBERS: the door's front and its two halves cut a tile at a time by their depth; the stumps
  {
    type S = { id: string; d: number; x: number; y: number; p: Pic };
    const out: S[] = [];
    const mid = [(F.FRONT.x0 + F.FRONT.x1) / 2, F.FRONT.y];
    const ox = Math.round((mid[0] - mid[1]) * 32) - 300, oy = Math.round((mid[0] + mid[1]) * 16) - 380;
    for (const leaf of [0, 1, 2] as const) {
      const by = new Map<number, Pic>();
      for (let y = 0; y < 560; y++) for (let x = 0; x < 600; x++) {
        const r = F.frontDot(ox + x, oy + y, leaf);
        if (!r) continue;
        if (!by.has(r.at)) by.set(r.at, pic(600, 560));
        put(by.get(r.at)!, x, y, code(r.d));
      }
      for (const [d, p] of by) { const t = tight(p); out.push({ id: leaf ? `leaf${leaf}` : 'front', d: d - (leaf ? 0.6 : 0), x: ox + t.x, y: oy + t.y, p: t.p }); }
    }
    for (const [x, y, h] of F.STUMPS) {
      const bs = F.stumpBlock(x, y, h);
      const p = pic(80, 110);
      const sx = Math.round((x - y) * 32) - 40, sy = Math.round((x + y) * 16) - 84;
      for (let b = 0; b < 110; b++) for (let a = 0; a < 80; a++) { const d = F.blocksDot(sx + a, sy + b, bs); if (d) put(p, a, b, code(d)); }
      const t = tight(p);
      out.push({ id: 'stump', d: x + y, x: sx + t.x, y: sy + t.y, p: t.p });
    }
    const s = sheet(out.map((q) => q.p), 512);
    save('stands', s.p);
    part('stands', out.map((q, i) => ({ id: q.id, d: q.d, x: q.x, y: q.y, w: q.p.w, h: q.p.h, sx: s.at[i][0], sy: s.at[i][1] })));
    console.log(`stands ${s.p.w} x ${s.p.h}, ${out.length} pieces`);
  }
  // THINGS IN THEIR COLOURS, each from its floor point
  {
    const pics: Pic[] = [], key: string[] = [], off: [number, number][] = [];
    const add = (k: string, w: number, h: number, ax: number, ay: number, f: (x: number, y: number) => readonly number[] | null, ink = false): void => {
      const p = pic(w, h);
      const has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && !!f(x - ax, y - ay);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x - ax, y - ay); if (c) put(p, x, y, c); else if (ink && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) put(p, x, y, [26, 18, 40]); }
      const t = tight(p);
      key.push(k); off.push([t.x - ax, t.y - ay]); pics.push(t.p);
    };
    const room = (bs: ReturnType<typeof jar>, dim: number) => { const R = { ...MIRRORS, blocks: bs, beam: [], glow: [], dim }; return (x: number, y: number): readonly number[] | null => roomAt(R as never, x, y, true)?.c ?? null; };
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; add(`mirror${i}`, 100, 130, 50, 105, room(mirror('m', 0, 0, 1.6, [Math.cos(a), Math.sin(a), i > 3 && i < 7 ? -0.55 : 0.85], 0.72), 2.9), true); }
    (['#b8623c', '#3558bc', '#2f8a64'] as const).forEach((c, i) => {
      add(`jar${i}`, 50, 70, 25, 50, room(jar(0, 0, [1.05, 0.9, 1.15][i], c), 3.0), true);
      // (broken: its foot, and pieces of it lying round)
      const bits = Array.from({ length: 9 }, (_, k) => [Math.cos(k * 2.4 + i) * (6 + (k % 3) * 5), Math.sin(k * 2.4 + i) * (3 + (k % 3) * 2.4), 2 + ((k * 7) % 4)]);
      add(`shards${i}`, 60, 40, 30, 20, (x, y) => { for (const [u, v, r] of bits) if (Math.abs(x - u) + Math.abs(y - v) * 1.7 < r) return y < v ? rgb(c).map((q) => Math.min(255, q * 0.95)) : rgb(c).map((q) => q * 0.5); return null; }, true);
    });
    // THE BLADE at nine places of its swing, on the plane of its way: its middle is its place
    for (let i = 0; i < 9; i++) {
      const t = ((i - 4) / 4) * 0.545;
      const at = (x: number, y: number): readonly number[] | null => {
        const s = -x / 32, z = (16 * s - y) / ZPX;
        const u = s * Math.cos(t) + z * Math.sin(t), v = -s * Math.sin(t) + z * Math.cos(t);
        const r = Math.hypot(u, v), top = Math.hypot(u, v - 0.62);
        if (Math.abs(u) < 0.055 && v > 0 && v < 2.2) return Math.abs(u) < 0.02 ? [196, 128, 52] : [110, 60, 36];
        if (r < 0.95 && top > 0.8 && v < 0.35) return r > 0.86 ? [255, 246, 214] : r > 0.76 ? [214, 206, 200] : Math.abs(u) < 0.12 ? [196, 128, 52] : v > -0.2 ? [112, 104, 132] : [148, 140, 164];
        return null;
      };
      add(`blade${i}`, 130, 200, 65, 130, (x, y) => at(x, y) ?? (at(x - 2, y - 1) || at(x - 1, y) ? [60, 48, 78] : null), true);
    }
    add('spear', 13, 58, 6, 54, (x, y) => (y > 0 || y < -50 ? null : y < -34 ? (Math.abs(x) < Math.min(4.2, (y + 51) * 0.5) ? (x < 0 ? [255, 236, 190] : [178, 142, 120]) : null) : Math.abs(x) < 1.6 ? (x < 0 ? [196, 128, 52] : [110, 60, 36]) : null), true);
    const RIM = rgb(ENEMY_RIM);
    for (const w of ['y', 'x'] as const) for (let i = 0; i < 4; i++) {
      const d = wallMummy(w, i / 3);
      add(`mummy_${w}${i}`, WM.w, WM.h, WM.ax, WM.ay, (x, y) => { const X = x + WM.ax, Y = y + WM.ay; const c = d.px.get(X, Y); if (c) return rgb(c); return d.px.get(X - 1, Y) || d.px.get(X + 1, Y) || d.px.get(X, Y - 1) || d.px.get(X, Y + 1) ? RIM : null; });
    }
    const s = sheet(pics, 512);
    save('things', s.p);
    part('things', Object.fromEntries(key.map((k, i) => [k, [...s.at[i], pics[i].w, pics[i].h, ...off[i]]])));
    console.log(`things ${s.p.w} x ${s.p.h}`);
  }
}
if (all || args[0] === 'data') {
  const walk: number[] = [], tiles: number[] = [];
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
    const f = F.isFloor(x, y);
    walk.push(f ? 1 : 0);
    tiles.push(f ? 1 : F.isFloor(x + 1, y) || F.isFloor(x - 1, y) || F.isFloor(x, y + 1) || F.isFloor(x, y - 1) || F.isFloor(x + 1, y + 1) || F.isFloor(x - 1, y - 1) || F.isFloor(x + 1, y - 1) || F.isFloor(x - 1, y + 1) ? 2 : 0);
  }
  const block = (x: number, y: number): void => { walk[Math.floor(y) * F.W + Math.floor(x)] = 0; };
  for (const [x, y] of F.STUMPS) block(x, y);
  for (const m of F.MIRRORS_ON) block(m.x, m.y);
  const dice = (n: number, k: number): number => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  // JARS to smash: a store full of them, some in every hall; and the chests
  const props: Record<string, unknown>[] = [];
  const set = (kind: string, tx: number, ty: number, more = {}): void => {
    if (walk[ty * F.W + tx] !== 1) throw new Error(`${kind} at ${tx},${ty}: no room`);
    props.push({ i: props.length, kind, x: tx + 0.5, y: ty + 0.5, tx, ty, state: 0, solid: true, ...more });
    walk[ty * F.W + tx] = 0;
  };
  const jars: [number, number][] = [];
  for (let y = 25; y < 37; y++) for (let x = 74; x < 87; x++) if (((x < 77 || x > 84 || y < 28) || (x > 78 && x < 82 && y > 30 && y < 33)) && dice(x * 31 + y, 7) < 0.62) jars.push([x, y]);
  jars.push([24, 49], [25, 49], [23, 64], [33, 64], [32, 49], [33, 50], [61, 64], [62, 65], [81, 64], [81, 63], [96, 110], [95, 109], [115, 93], [115, 110], [114, 111], [21, 101], [22, 102], [21, 92], [44, 106], [49, 17]);
  for (const [x, y] of jars) set('urn', x, y, { pic: Math.floor(dice(x, y) * 3) });
  for (const [x, y] of [[21, 97], [80, 26], [32, 65], [81, 47], [96, 93], [113, 76]]) set('chest', x, y);

  // WHO WAITS IN IT. THE SIX KINDS OF THE PYRAMID, and who stands in for each till it is in the game: change this table alone.
  const KINDS: Record<string, { from: string; kind: string; name: string; life: number; dmg: number; speed: number; xp: number }> = {
    mummy: { from: 'floor1v4', kind: 'skeleton', name: 'Shambling Mummy', life: 175, dmg: 22, speed: 1.9, xp: 22 },
    scarab: { from: 'floor6v3', kind: 'rubbling', name: 'Scarab', life: 80, dmg: 14, speed: 2.5, xp: 11 },
    cobra: { from: 'floor8v3', kind: 'scorpion', name: 'Tomb Cobra', life: 300, dmg: 30, speed: 2.0, xp: 40 },
    guard: { from: 'floor4v3', kind: 'boneward', name: 'Cursed Guard', life: 260, dmg: 28, speed: 1.8, xp: 32 },
    bow: { from: 'floor3v4', kind: 'archer', name: 'Tomb Archer', life: 125, dmg: 19, speed: 2.2, xp: 22 },
    priest: { from: 'floor4v3', kind: 'priest', name: 'Jackal Priest', life: 280, dmg: 26, speed: 1.7, xp: 48 },
    guardian: { from: 'floor6v3', kind: 'qgolem', name: 'Stone Guardian', life: 3200, dmg: 66, speed: 1.1, xp: 400 },
  };
  /** (all of them, over the dunes' three floors before) */
  const TOUGH = { life: 1.55, dmg: 1.35 };
  // [name, where, how it waits, who, its rank]. `stand`: in sight; `under`: hidden till he is among them; `wall`: painted till he comes by;
  // `rank`: painted, till he has all but gone by the whole of it: then all at once
  type Pack = [string, number, number, 'stand' | 'under' | 'wall' | 'rank' | 'guard', Record<string, number>, ('leader' | 'blue')?];
  const PACKS: Pack[] = [
    ['a1', 30, 18.5, 'stand', { mummy: 7 }], ['a1b', 41, 18.5, 'under', { scarab: 14 }], ['a2', 48.5, 28, 'stand', { mummy: 8, guard: 2 }],
    ['a3', 39, 34.5, 'stand', { mummy: 9, bow: 2 }], ['rank', 34, 34.5, 'rank', { mummy: 15 }], ['a4', 20.5, 43, 'under', { scarab: 16 }],
    ['hall1', 26, 57, 'stand', { mummy: 17 }], ['hall1w', 15, 57, 'wall', { mummy: 8 }], ['hall1b', 30, 61, 'stand', { guard: 6, priest: 2 }, 'blue'],
    ['b1', 47, 56.5, 'stand', { mummy: 13, bow: 3 }], ['hall2', 66, 58, 'stand', { guard: 8, bow: 4 }], ['hall2w', 69, 48, 'wall', { mummy: 9 }], ['hall2b', 76, 53, 'stand', { mummy: 14, priest: 2 }, 'leader'],
    ['store', 80.5, 34, 'under', { scarab: 24 }], ['c1', 71.5, 75, 'stand', { mummy: 11 }], ['c2', 64, 86.5, 'stand', { guard: 6, mummy: 6 }], ['c2w', 49, 86.5, 'wall', { mummy: 8 }], ['c2b', 48, 86.5, 'stand', { mummy: 8, bow: 3 }],
    ['tomb', 26, 97, 'stand', { cobra: 9 }], ['c3', 42.5, 96, 'under', { scarab: 20 }], ['c4', 53, 104.5, 'stand', { mummy: 12, guard: 3 }], ['c4b', 71, 104.5, 'stand', { guard: 9, bow: 4 }, 'blue'], ['c4w', 84, 104.5, 'wall', { mummy: 11 }],
    ['hall3', 104, 106, 'stand', { mummy: 16, priest: 2 }, 'leader'], ['hall3w', 95, 97, 'wall', { mummy: 6 }], ['hall3b', 111, 103, 'stand', { guard: 9, bow: 4 }], ['neck', 80, 42, 'stand', { mummy: 9 }], ['hall1c', 21.5, 63, 'stand', { mummy: 12 }], ['hall2c', 65, 49.5, 'stand', { mummy: 9, bow: 3 }], ['b1b', 56, 56.5, 'under', { scarab: 18 }],
    ['c2c', 54, 86.5, 'stand', { guard: 6, priest: 1 }], ['tombb', 36.5, 97, 'under', { scarab: 16 }], ['c4c', 88, 105, 'stand', { cobra: 3, mummy: 8 }], ['guardian', 110.5, 94.3, 'guard', { guardian: 1 }],
  ];
  const src: Record<string, { monsters: Record<string, unknown>[]; defs: Record<string, unknown> }> = {};
  const model = (k: string): Record<string, unknown> => {
    const K = KINDS[k];
    src[K.from] ??= JSON.parse(fs.readFileSync(`godot/assets/${K.from}/monsters.json`, 'utf8'));
    const l = src[K.from].monsters.filter((m) => m.kind === K.kind);
    if (!l.length) throw new Error(`no ${K.kind} on ${K.from}`);
    return { ...(l.find((m) => !m.elite && !m.champion && !m.rarity) ?? l[0]), elite: false, champion: false, rarity: undefined };
  };
  const monsters: Record<string, unknown>[] = [];
  const packs: Record<string, unknown> = {};
  const free = (x: number, y: number): boolean => [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45], [0.36, 0.36], [-0.36, 0.36], [0.36, -0.36], [-0.36, -0.36]].every(([a, b]) => walk[Math.floor(y + b) * F.W + Math.floor(x + a)] === 1);
  const WORDS = [['frost'], ['fire', 'swift'], ['lightning'], ['power', 'fire']];
  let ranked = 0;
  const figs = F.FIGURES_ON;
  PACKS.forEach(([name, cx, cy, how, who, rank], pid) => {
    const list = Object.entries(who).flatMap(([k, n]) => Array.from({ length: n }, () => k)).sort((a, b) => (b === 'priest' ? 1 : 0) - (a === 'priest' ? 1 : 0));
    let at: [number, number][] = [];
    const mine = figs.map((f, i) => [f, i] as const).filter(([f]) => f.pack === name);
    if (how === 'wall' || how === 'rank') {
      if (mine.length !== list.length) throw new Error(`rank ${name}: ${mine.length} painted for ${list.length}`);
      at = mine.map(([f]) => (f.wall === 'y' ? [f.along, f.at + 0.75] : [f.at + 0.75, f.along]));
      at.forEach(([x, y]) => { if (!free(x, y)) throw new Error(`rank ${name}: ${x},${y} is no floor`); });
    } else {
      for (let k = 0; at.length < list.length && k < 2500; k++) {
        const a = k * 2.39996, r = 0.6 * Math.sqrt(k);
        const x = cx + Math.cos(a) * r + (dice(k, pid) - 0.5) * 0.5, y = cy + Math.sin(a) * r + (dice(k, pid + 50) - 0.5) * 0.5;
        if (free(x, y) && (list[at.length] !== 'guardian' || (free(x + 0.7, y) && free(x - 0.7, y) && free(x, y + 0.7) && free(x, y - 0.7))) && at.every(([p, q]) => Math.hypot(p - x, q - y) > 0.86)) at.push([x, y]);
      }
      if (at.length < list.length) throw new Error(`pack ${name}: room for ${at.length} of ${list.length}`);
    }
    const words = rank ? WORDS[ranked++ % 4] : [];
    const nm = words.map((v) => ({ fire: 'Flame', swift: 'Swift', frost: 'Frost', lightning: 'Lightning', power: 'Power' })[v]).join(' ');
    at.forEach(([x, y], i) => {
      const K = KINDS[list[i]];
      const lead = rank === 'leader' && i === 0;
      const big = lead ? 4 : rank === 'blue' && i < 5 ? 2 : 1;
      const more = lead ? { rarity: 'leader', elite: true, words, carries: [words[0]], name: `${nm} ${K.name}` } : rank === 'leader' ? { rarity: 'minion', words, half: words } : rank === 'blue' && i < 5 ? { rarity: 'blue', champion: true, words, name: `${nm} ${K.name}`, carries: i === 0 ? words : [] } : {};
      monsters.push({ ...model(list[i]), id: monsters.length + 1, name: K.name, x, y, packId: pid, life: Math.round(K.life * TOUGH.life * big), maxLife: Math.round(K.life * TOUGH.life * big), dmgMin: K.dmg * TOUGH.dmg * 0.8, dmgMax: K.dmg * TOUGH.dmg * 1.2, speed: K.speed, xp: K.xp * (big > 1 ? 3 : 1), state: 'sleep', words: [], half: [], carries: [], seed: dice(monsters.length, 5), ...more });
    });
    packs[pid] = { name, how, x: cx, y: cy, figs: mine.map(([, i]) => i) };
  });
  const defs = Object.assign({}, ...Object.values(src).map((q) => q.defs));
  const start = [18.5, 18.5];
  part('monsters', { hero: { x: start[0], y: start[1] }, monsters, defs });
  const zero = walk.map(() => 0);
  part('layout', {
    depth: 13, seed: 1, w: F.W, h: F.H, title: { name: 'The Pyramid', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero, stair: null, step: null, open: tiles.map((t) => (t === 1 ? 1 : 0)),
    start: { x: start[0], y: start[1], fx: 1, fy: 0 }, boss: { x: F.GOLD[0], y: F.GOLD[1] },
    rooms: [
      { id: 0, x: 16, y: 16, w: 12, h: 5, kind: 'start', path: 0 },
      ...F.RECTS.filter((r) => ['hall1', 'hall2', 'hall3'].includes(r.name)).map((r, i) => ({ id: i + 1, x: r.x, y: r.y, w: r.w, h: r.h, kind: 'normal', path: i + 1 })),
      ...F.RECTS.filter((r) => ['store', 'tomb'].includes(r.name)).map((r, i) => ({ id: i + 4, x: r.x, y: r.y, w: r.w, h: r.h, kind: 'treasure', path: i + 4 })),
      { id: 9, x: 99, y: 69, w: 16, h: 16, kind: 'boss', path: 9 },
    ],
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: Object.keys(packs).map(Number), arena: null,
  });
  const way = [start, [48.5, 18.5], [48.5, 34.5], [20.5, 34.5], [20.5, 50], [24.5, 58.5], [36, 57], [58, 57], [66, 57], [75, 58], [80, 53], [80, 34], [80, 50], [75, 58], [71, 60], [70.8, 68], [70.8, 87], [60, 87], [43, 87.3], [43, 97], [27, 97], [43, 97], [43, 104.8], [92, 105.2], [103, 105.6], [108.6, 105.6], [108.6, 98], [105.5, 93.8], [105.5, 86], [108.5, 82]];
  part('floor', {
    w: F.W, h: F.H, block: B, blocks: blocks(), gold: F.GOLD, dais: F.DAIS, apse: -5.2, zpx: ZPX, sight: SIGHT, way,
    figures: figs.map((f) => [f.k, f.wall, Math.round(f.along * 100) / 100, f.at, f.dir, f.pack, f.up]), ranks: F.RANKS, archers: F.ARCHERS, mirrors: F.MIRRORS_ON, beam_up: F.BEAM_UP,
    plates: F.PLATES, blades: F.BLADES, front: F.FRONT, stumps: F.STUMPS, packs,
  });
  console.log(`data: ${monsters.length} monsters in ${PACKS.length} packs, ${props.length} props, ${blocks().length} blocks, ${figs.length} painted figures`);
}
