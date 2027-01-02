// THE PYRAMID'S FLOOR baked for Godot (art/pyramid_floor.ts; read by godot/scripts/pyramid.gd): godot/assets/pyramid_floor/
//   g_<x>_<y>.png     the ground by blocks of 512 dots, as numbers (red: its stuff x 8 + which way it faces; green: its own light x 28;
//                     blue: its height x 32); tones.png: each stuff's nine tones
//   stands.png        what stands free, as numbers too: the door's front in slices, the stumps; things.png: in colours: mirrors, jars,
//                     blades, spears, the mummies leaving the wall
//   wall.png          the procession: bodies, heads, white shapes, for each wall and each way
//   swim.png          the painted fish and the crocodile, as numbers; water.bin.gz: where there is painted water
//   floor.json        where everything goes; layout.json, monsters.json: as every floor's
//   THREE LAYINGS (WS_PYRAMID=0, 1, 2; art/pyramid_floor.ts WAYS): the second's and third's own files in assets/pyramid_floor_n1, _n2; the
//   pictures all three share (tones, things, wall) in the first's.
//   npx tsx tools/godot_pyramid_floor.ts [ground <k> <n>] [things] [data]   (nothing given: all of it, the ground on four hands)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MIRRORS, SIGHT, ZPX, jar, mirror, roomAt } from '../src/art/pyramid';
import { BAND, headKey, headOf, placed } from '../src/art/pyramid_scenes';
import type { Dots, Scene } from '../src/art/pyramid_scenes';
import { GUARDS, SCENES, archer, ghostOf, guard } from '../src/art/pyramid_walls';
import * as F from '../src/art/pyramid_floor';
import { FIRE_UP, SHAFT, SWIM, bowl, flame } from '../src/art/pyramid_river';
import { WM, wallMummy } from '../src/art/wall_mummy';
import { ENEMY_RIM } from '../src/art/mkit';
import { encodePng } from './png.mjs';

const SHARED = 'godot/assets/pyramid_floor';
const OUT = F.LAYING ? `${SHARED}_n${F.LAYING}` : SHARED;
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
const save = (n: string, p: Pic, dir = OUT): void => fs.writeFileSync(`${dir}/${n}.png`, encodePng(p.w, p.h, p.d));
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
    const up = F.heightOf(x, y) > 1 ? 190 : Math.abs(x - F.GOLD[0]) < 11 && Math.abs(y - F.GOLD[1]) < 11 ? 300 : 20;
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

if (all || args[0] === 'things' || args[0] === 'stands') {
  const shared = F.LAYING === 0 && args[0] !== 'stands';
  const tp = pic(9, 32);
  F.TONES.forEach((r, j) => r.forEach((c, i) => put(tp, i, j, c)));
  if (shared) save('tones', tp);
  // WHAT IS PAINTED, flat (pyramid_floor.gd leans it to its wall, and turns it over for the other way): each scene without the heads that turn,
  // each head by itself with its looks, the guards, the archers
  if (shared) {
    const pics: Pic[] = [], key: string[] = [], off: [number, number][] = [];
    const add = (k: string, f: Dots, wide = 0): void => {
      const l = [...f].map(([q, c]) => [...placed(q), c] as [number, number, string]).filter(([x, y]) => !wide || (x >= 0 && x < wide && y >= -3 && y < BAND));
      const xs = l.map((q) => q[0]), ys = l.map((q) => q[1]), x0 = Math.min(...xs), y1 = Math.max(...ys);
      const p = pic(Math.max(...xs) - x0 + 1, y1 - Math.min(...ys) + 1);
      for (const [x, y, c] of l) put(p, x - x0, y1 - y, rgb(c));
      pics.push(p); key.push(k); off.push([x0, y1 + 1]);
    };
    const scenes: Record<string, unknown> = {}, had = new Set<string>();
    const scene = (n: string, s: Scene): void => {
      add(n, s.d, s.w);
      if (s.tug) s.tug.d.forEach((d, i) => add(`${n}_tug${i}`, d));
      scenes[n] = { w: s.w, heads: s.heads.map((h) => [h.x, h.y, h.f, headKey(h.head), h.way]), ...(s.tug ? { tug: s.tug.before } : {}) };
      for (const h of s.heads) for (const l of h.way === 'never' ? (['a'] as const) : h.way === 'eyes' ? (['a', 'g'] as const) : (['a', 'o'] as const)) {
        const k = `${headKey(h.head)}_${l}`;
        if (!had.has(k)) had.add(k), add(k, headOf(h.head, l));
      }
    };
    for (const [n, f] of Object.entries(SCENES)) scene(n, f());
    for (let i = 0; i < GUARDS; i++) { const s = guard(i); scene(`guard${i}`, s); add(`guard${i}_gone`, ghostOf(s)); }
    for (let i = 0; i < 4; i++) { scene(`bow${i}`, archer(i, true)); scene(`draw${i}`, archer(i, false)); }
    const s = sheet(pics, 1024);
    save('wall', s.p);
    part('wall', { size: [s.p.w, s.p.h], at: Object.fromEntries(key.map((k, i) => [k, [...s.at[i], pics[i].w, pics[i].h, ...off[i]]])), scenes });
    console.log(`wall ${s.p.w} x ${s.p.h}, ${pics.length} pictures, ${had.size} heads`);
  }
  // WHAT SWIMS IN THE FLOOR, as numbers, one under another
  if (shared) {
    const p = pic(128, SWIM.reduce((a, q) => a + q.h, 0));
    let y0 = 0;
    part('swim', Object.fromEntries(SWIM.map((q) => {
      for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const d = q.dot(x - q.w / 2 + 0.5, y - q.h / 2 + 0.5); if (d) put(p, x, y0 + y, [F.STUFF.indexOf(d[0]) * 8, Math.round((3 + d[1]) * 28), 0]); }
      y0 += q.h;
      return [q.k, [0, y0 - q.h, q.w, q.h]];
    })));
    save('swim', p);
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
  if (shared) {
    const pics: Pic[] = [], key: string[] = [], off: [number, number][] = [];
    const add = (k: string, w: number, h: number, ax: number, ay: number, f: (x: number, y: number) => readonly number[] | null, ink = false): void => {
      const p = pic(w, h);
      const has = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && !!f(x - ax, y - ay);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x - ax, y - ay); if (c) put(p, x, y, c); else if (ink && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) put(p, x, y, [26, 18, 40]); }
      const t = tight(p);
      key.push(k); off.push([t.x - ax, t.y - ay]); pics.push(t.p);
    };
    const room = (bs: ReturnType<typeof jar>, dim: number) => { const R = { ...MIRRORS, blocks: bs, beam: [], glow: [], dim }; return (x: number, y: number): readonly number[] | null => roomAt(R as never, x, y, true)?.c ?? null; };
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; const n: [number, number, number] = [Math.cos(a), Math.sin(a), i > 3 && i < 7 ? -0.55 : 0.85];
      add(`mirror${i}`, 100, 130, 50, 105, room(mirror('m', 0, 0, 1.6, n, 0.72, true), 2.9), true);
      // (caught: sunk a little into its socket, its bronze gone to bright gold, a gold collar round its foot)
      const f = room(mirror('m', 0, 0, 1.6, n, 0.72, true), 2.9);
      const has = (x: number, y: number): boolean => { const c = f(x, y - 3); return !!c && y < -26; };
      add(`caught${i}`, 116, 146, 58, 116, (x, y) => {
        const c = f(x, y - 3);
        if (c && c[2] > 100 && y < -26) return c;
        // (its rim gone to thick bright gold, notched all round like a sun; the foot gold too, in a gold collar)
        let d = 9;
        if (y < -22) for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (Math.hypot(a, b) < d && has(x + a, y + b)) d = Math.hypot(a, b);
        if (c || d < 5.2) {
          if (!c && d > 4.1) return [104, 46, 30];
          const l = c ? (c[0] * 0.5 + c[1] * 0.4) / 230 : 1.15 - d * 0.14;
          const notch = !c && Math.floor((Math.atan2(y + 63, x) / Math.PI) * 14 + 28) % 2 === 0;
          return notch ? [196, 108, 24] : [Math.min(255, 120 + l * 140), Math.min(228, 50 + l * 160), Math.min(110, 14 + l * 60)];
        }
        const e = Math.hypot(x / 25, (y - 1) / 12.5);
        return e < 1 && e > 0.62 && y > -4 ? (e > 0.86 ? [255, 206, 84] : [196, 118, 30]) : null;
      }, true); }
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
    // A BOWL OF FIRE on its bracket, for each way a pier faces; its flame, eight pictures
    for (const w of ['y', 'x'] as const) add(`bowl_${w}`, 60, 130, 30, 110, (x, y) => { const c = bowl(x, y, w); return c ? rgb(c) : null; }, true);
    for (let i = 0; i < 8; i++) add(`flame${i}`, 60, 90, 30, 80, (x, y) => { const c = flame(x, -y, i); return c ? rgb(c) : null; });
    // THE DISC OVER THE DOOR, blazing (from the middle of the door's foot, on the front's face)
    add('disc', 260, 240, 130, 210, (x, y) => { const q = x / 32; return F.discAt((F.FRONT.door[0] + F.FRONT.door[1]) / 2 + q, (q * 16 - y) / ZPX); });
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
    tiles.push(f ? 1 : F.isPit(x, y) ? 3 : F.isFloor(x + 1, y) || F.isFloor(x - 1, y) || F.isFloor(x, y + 1) || F.isFloor(x, y - 1) || F.isFloor(x + 1, y + 1) || F.isFloor(x - 1, y - 1) || F.isFloor(x + 1, y - 1) || F.isFloor(x - 1, y + 1) ? 2 : 0);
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
  for (const [x, y] of F.LAY.jars) set('urn', x, y, { pic: Math.floor(dice(x, y) * 3) });
  for (const [x, y] of F.LAY.chests) set('chest', x, y);

  // WHO WAITS IN IT. THE SIX KINDS OF THE PYRAMID, and who stands in for each till it is in the game: change this table alone.
  const KINDS: Record<string, { from: string; kind: string; name: string; life: number; dmg: number; speed: number; xp: number }> = {
    mummy: { from: 'floor1v4', kind: 'skeleton', name: 'Shambling Mummy', life: 175, dmg: 22, speed: 1.9, xp: 22 },
    scarab: { from: 'floor6v3', kind: 'rubbling', name: 'Scarab', life: 80, dmg: 14, speed: 2.5, xp: 11 },
    cobra: { from: 'floor8v3', kind: 'scorpion', name: 'Tomb Cobra', life: 300, dmg: 30, speed: 2.0, xp: 40 },
    guard: { from: 'floor4v3', kind: 'boneward', name: 'Cursed Guard', life: 450, dmg: 28, speed: 1.8, xp: 32 },
    // (the bowmen's places: young cobras, and in the last hall one priest more)
    asp: { from: 'floor8v3', kind: 'scorpion', name: 'Tomb Cobra', life: 210, dmg: 26, speed: 2.0, xp: 22 },
    priest: { from: 'floor4v3', kind: 'priest', name: 'Jackal Priest', life: 280, dmg: 26, speed: 1.7, xp: 48 },
    guardian: { from: 'floor6v3', kind: 'qgolem', name: 'Stone Guardian', life: 3200, dmg: 66, speed: 1.1, xp: 400 },
  };
  /** (all of them, over the dunes' three floors before) */
  const TOUGH = { life: 1.55, dmg: 1.35 };
  const PACKS = F.LAY.packs;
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
  // (nobody waits where a row of statues' thrones go)
  const free = (x: number, y: number): boolean => !F.inRow(F.LAY.statues, x, y) && [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45], [0.36, 0.36], [-0.36, 0.36], [0.36, -0.36], [-0.36, -0.36]].every(([a, b]) => walk[Math.floor(y + b) * F.W + Math.floor(x + a)] === 1);
  const WORDS = [['frost'], ['fire', 'swift'], ['lightning'], ['power', 'fire']];
  let ranked = 0;
  const figs = F.FIGURES_ON;
  PACKS.forEach(([name, cx, cy, how, who, rank], pid) => {
    const mine = figs.map((f, i) => [f, i] as const).filter(([f]) => f.pack === name);
    // (a wall's pack is as many as are painted on it)
    const list = Object.entries(how === 'wall' || how === 'rank' ? { mummy: mine.length } : who).flatMap(([k, n]) => Array.from({ length: n }, () => k))
      .map((k, i, l) => (k !== 'bow' ? k : name === 'hall3b' && l.indexOf('bow') === i ? 'priest' : 'asp')).sort((a, b) => (b === 'priest' ? 1 : 0) - (a === 'priest' ? 1 : 0));
    let at: [number, number][] = [];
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
    packs[pid] = { name, how, x: cx, y: cy, figs: mine.map(([, i]) => i), bait: name === F.LAY.bait };
  });
  const defs = Object.assign({}, ...Object.values(src).map((q) => q.defs));
  const start = [18.5, 18.5];
  part('monsters', { hero: { x: start[0], y: start[1] }, monsters, defs });
  const zero = walk.map(() => 0);
  part('layout', {
    depth: 13, seed: F.LAYING + 1, w: F.W, h: F.H, title: { name: 'The Pyramid', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero, stair: null, step: null, open: tiles.map((t) => (t === 1 || t === 3 ? 1 : 0)),
    start: { x: start[0], y: start[1], fx: 1, fy: 0 }, boss: { x: F.GOLD[0], y: F.GOLD[1] },
    rooms: [
      { id: 0, x: 16, y: 16, w: 12, h: 5, kind: 'start', path: 0 },
      ...F.RECTS.filter((r) => ['hall1', 'hall2', 'hall3'].includes(r.name)).map((r, i) => ({ id: i + 1, x: r.x, y: r.y, w: r.w, h: r.h, kind: 'normal', path: i + 1 })),
      ...F.RECTS.filter((r) => ['store', 'tomb'].includes(r.name)).map((r, i) => ({ id: i + 4, x: r.x, y: r.y, w: r.w, h: r.h, kind: 'treasure', path: i + 4 })),
      { id: 9, x: F.LAY.last[0] + 5, y: F.LAY.last[1] - 23, w: 16, h: 16, kind: 'boss', path: 9 },
    ],
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: Object.keys(packs).map(Number), arena: null,
  });
  const way = F.LAY.way;
  // WHERE THERE IS PAINTED WATER, four to a tile each way, a bit each (the fish keep to it)
  const wet = new Uint8Array(Math.ceil((F.W * 4 * F.H * 4) / 8));
  for (let y = 0; y < F.H * 4; y++) for (let x = 0; x < F.W * 4; x++) if (F.isFloor(x >> 2, y >> 2) && F.FLOW.water((x + 0.5) / 4, (y + 0.5) / 4)) { const k = y * F.W * 4 + x; wet[k >> 3] |= 1 << (k & 7); }
  fs.writeFileSync(`${OUT}/water.bin.gz`, gzipSync(wet, { level: 9 }));
  const two = (v: number): number => Math.round(v * 100) / 100;
  part('floor', {
    w: F.W, h: F.H, block: B, blocks: blocks(), gold: F.GOLD, dais: F.DAIS, apse: -5.2, zpx: ZPX, sight: SIGHT, way,
    figures: figs.map((f) => [f.k, f.wall, Math.round(f.along * 100) / 100, f.at, f.dir, f.pack, f.up]), ranks: F.RANKS, archers: F.ARCHERS, mirrors: F.MIRRORS_ON, beam_up: F.BEAM_UP,
    plates: F.PLATES, blades: F.BLADES, front: F.FRONT, stumps: F.STUMPS, packs, pits: F.PITS, last: F.LAY.last, statues: F.LAY.statues,
    fires: F.FLOW.fires.map((q) => [two(q.x), two(q.y), q.wall]), fire_up: FIRE_UP, shafts: F.FLOW.shafts.map((q) => [two(q.x), two(q.y), q.wall]), shaft: SHAFT, schools: F.FLOW.schools.map((q) => q.map(two)), croc: F.FLOW.croc.map(two),
    paintings: F.PAINTINGS.map((p) => ({ ...p, from: Math.round(p.from * 100) / 100, turned: (p.wall === 'x') === ((F.RUNS.find((q) => q.wall === p.wall && q.at === p.at && q.from < p.from + p.wide && q.to > p.from)?.rect.dir ?? -1) === -1) })),
  });
  console.log(`data: ${monsters.length} monsters in ${PACKS.length} packs, ${props.length} props, ${blocks().length} blocks, ${figs.length} painted figures`);
}
