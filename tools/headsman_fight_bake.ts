// THE HEADSMAN'S FIGHT, BAKED FOR GODOT (src/art/headsman_anew_fight.ts), as he was painted anew (tools/headsman_anew_bake.ts):
//   npx tsx tools/headsman_fight_bake.ts [lists=a,b]     (a part: painted again, the rest from the last bake's cache in node_modules/.cache/hf)
// Makes godot/assets/monsters/headsman_fight.json and its sheets, ONE BYTE A DOT, his colours in headsman_fight_ink.png (256 by 1; places 1 to 8 are the
// eight pieces of his edge, from the beard up: headsman_fight.gd paints them white or dead); where his edge and his left hand are in each
// picture (headsman_fight_points.json); his heads (headsman_head: a monster's figure, eight sides); his axe alone and his basket (fx/headsman_things).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { Solid7 } from '../src/art/anew_solid';
import { EDGE, EDGE_COLOURS, HF_CANVAS, HF_LISTS, HF_MOVES, axeAlone, axeSpun, basket, paintHfAt, paintThing, head } from '../src/art/headsman_anew_fight';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, CACHE = 'node_modules/.cache/hf';
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
mkdirSync(CACHE, { recursive: true });
interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[]; edge: number[] | null; hand: number[] }
const cut = (px: Px): { x0: number; y0: number; w: number; h: number; b: Buffer } => {
  const { w: W, h: H, d } = px; let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = x1 = y0 = y1 = 0; }
  if (x0 === 0 && x1 > 0 || y0 === 0 && y1 > 0 || x1 === W - 1 || y1 === H - 1) console.log('CUT by its canvas');
  const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
  return { x0, y0, w, h, b };
};
if (arg('worker')) {
  for (const job of (arg('worker') as string).split('|')) {
    const [side, list] = job.split(':'), metas: Meta[] = [], bufs: Buffer[] = []; let at = 0;
    for (let i = 0; i < HF_MOVES[list].n; i++) {
      const p = paintHfAt(list, i, side as 'front'), c = cut(p.px);
      metas.push({ list, i, w: c.w, h: c.h, ax: HF_CANVAS.ax - c.x0, ay: HF_CANVAS.ay - c.y0, at, lights: p.lights.map((l) => ({ ...l, x: Math.round((l.x - c.x0 / 2) * 100) / 100, y: Math.round((l.y - c.y0 / 2) * 100) / 100 })), edge: p.points.edge, hand: p.points.hand });
      bufs.push(c.b); at += c.b.length;
    }
    writeFileSync(`${CACHE}/${side}_${list}.bin`, Buffer.concat(bufs)); writeFileSync(`${CACHE}/${side}_${list}.json`, JSON.stringify(metas));
  }
  process.exit(0);
}
const t0 = performance.now(), want = arg('lists')?.split(',') ?? [...HF_LISTS];
if (!process.argv.includes('--pack')) {
  // (longest first, shared out over four hands)
  const jobs = ORDER.flatMap((s) => HF_LISTS.filter((l) => want.includes(l) || !existsSync(`${CACHE}/${s}_${l}.json`)).map((l) => ({ j: `${s}:${l}`, n: HF_MOVES[l].n + 6 }))).sort((a, b) => b.n - a.n), hands: { n: number; j: string[] }[] = Array.from({ length: 4 }, () => ({ n: 0, j: [] }));
  for (const q of jobs) { const h = hands.reduce((a, b) => (b.n < a.n ? b : a)); h.n += q.n; h.j.push(q.j); }
  await Promise.all(hands.filter((h) => h.j.length).map((h) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${h.j.join('|')}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('worker')) : ok())); })));
  console.log(`painted, ${Math.round((performance.now() - t0) / 1000)} s`);
}
const got = ORDER.map((s) => ({ s, l: HF_LISTS.map((l) => ({ l, m: JSON.parse(readFileSync(`${CACHE}/${s}_${l}.json`, 'utf8')) as Meta[], b: readFileSync(`${CACHE}/${s}_${l}.bin`) })) }));
const words = (b: Buffer): Uint32Array => new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const count = new Map<number, number>();
for (const g of got) for (const q of g.l) { const v = words(q.b); let last = -1, n = 0; for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; } if (n) count.set(last, (count.get(last) ?? 0) + n); }
const clear = (c: number): boolean => c >>> 24 === 0, E = EDGE_COLOURS.map(([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0);
const cols = [...E, ...[...count].filter(([c]) => !clear(c) && !E.includes(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c)], INK = cols.slice(0, 255), near = new Map<number, number>();
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
INK.forEach((c, i) => near.set(c, i + 1));
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (i >= EDGE && dist(c, q) < dist(c, INK[p]) ? i : p), EDGE) + 1);
const dir = 'godot/assets/monsters', NAME = 'headsman_fight';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png$`).test(f)) rmSync(path.join(dir, f));
const TOGETHER = [['idle', 'walk', 'setOff', 'halt'], ['dashL', 'dashR', 'reel'], ['spring', 'run'], ['chase', 'claw'], ['reach', 'caught', 'miss']], of = (l: string): string[] => TOGETHER.find((g) => g.includes(l)) ?? [l];
const pack = (ms: { w: number; h: number }[]): { w: number; h: number; pos: number[][] } => {
  const area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0), wide = Math.max(...ms.map((m) => m.w)); let best: { w: number; h: number; pos: number[][] } | null = null;
  for (let w = Math.max(wide, Math.ceil(Math.sqrt(area) * 0.8)); w <= Math.min(4096, Math.sqrt(area) * 1.6 + 300); w += 16) { let x = 0, y = 0, row = 0; const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; }); const h = y + row; if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos }; }
  return best!;
};
const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, lens = ORDER.map(() => HF_LISTS.map(() => 0)), partOf = new Map<string, number>(), points: Record<string, unknown[]> = {}, sizes: Record<string, number> = {};
let mem = 0, disk = 0;
for (const g of got) {
  const si = ORDER.indexOf(g.s), done = new Set<string>();
  for (const { l: l0 } of g.l) {
    if (done.has(l0)) continue;
    const heap = of(l0).filter((l) => HF_LISTS.includes(l)); heap.forEach((l) => done.add(l));
    const ms = g.l.filter((q) => heap.includes(q.l)).flatMap((q) => { const v = words(q.b); return q.m.map((m) => ({ ...m, v })); }).sort((a, b) => b.h - a.h || a.at - b.at), best = pack(ms), d = new Uint8Array(best.w * best.h), n = sheets.length;
    ms.forEach((m, k) => {
      const [X, Y] = best.pos[k];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best.w + X + x] = near.get(c)!; }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
      const li = HF_LISTS.indexOf(m.list); at.push(si, li, m.i, frames.length); frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]); lens[si][li] = Math.max(lens[si][li], m.i + 1);
      ((points[m.list] ??= ORDER.map(() => []))[si] as unknown[])[m.i] = [...(m.edge ?? [0, 0, 0]), ...m.hand].slice(0, m.edge ? 4 : 5);
    });
    const png = encodeGrey(best.w, best.h, d); sheets.push(`${NAME}-${n}.png`); writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
    for (const l of heap) groups[`${si}:${HF_LISTS.indexOf(l)}`] = [n];
    if (g.s === 'side') sizes[heap.join('+')] = Math.round((best.w * best.h) / 1e4) / 100;
    mem += best.w * best.h; disk += png.length;
  }
}
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'fight', figure: NAME, sheets, frames, parts, lens, at, groups }));
writeFileSync(path.join(dir, `${NAME}_points.json`), JSON.stringify(points));
const ink = new Uint8Array(1024); INK.forEach((c, i) => { ink.set([c & 255, (c >> 8) & 255, (c >> 16) & 255, c >>> 24], (i + 1) * 4); });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
// --- his heads: a small monster's own figure, in its own colours
const MADE = (who: number): Record<string, { n: number; fps: number; make: (i: number) => Solid7 }> => ({
  idle: { n: 2, fps: 5, make: (i) => { const b = new Solid7(); head(b, [0, 0, 12], norm([1, 0, 0.12]), [0, 0, 1], 11.5, i ? 0.25 : 0.7, who, 0, i ? 0 : 2); return b; } },
  walk: { n: 6, fps: 14, make: (i) => { const b = new Solid7(), u = i / 6, z = 12 + 15 * Math.sin(Math.PI * u), tip = [0.3, 0.45, 0.2, -0.1, -0.35, -0.15][i]; head(b, [0, 0, z], norm([1, 0, tip]), [-tip, 0.12 * Math.sin(u * 6.28), 1], 11.5, [0.2, 0.7, 1, 1, 0.6, 0.1][i], who); return b; } },
  bite: { n: 2, fps: 9, make: (i) => { const b = new Solid7(); head(b, [0, 0, 12], norm([1, 0, i ? 0.3 : -0.1]), [i ? 0.3 : -0.2, 0.2, 1], 11.5, i ? 0.8 : 0.1, who); return b; } },
  fly: { n: 6, fps: 18, make: (i) => { const b = new Solid7(), a = (i / 6) * Math.PI * 2; head(b, [0, 0, 24], norm([Math.cos(a), 0, Math.sin(a)]), [-Math.sin(a), 0, Math.cos(a)], 11.5, 0.9, who); return b; } },
});
// (three men's heads: `walk`, `walk1`, `walk2`)
const HEADS = Object.fromEntries([0, 1, 2].flatMap((w) => Object.entries(MADE(w)).map(([l, h]) => [w ? l + w : l, h] as const)));
{
  const H = Object.keys(HEADS), pics: { si: number; li: number; i: number; w: number; h: number; ax: number; ay: number; b: Buffer }[] = [];
  ORDER.forEach((s, si) => H.forEach((l, li) => { for (let i = 0; i < HEADS[l].n; i++) { const p = paintThing(HEADS[l].make(i), s), c = cut(p.px); pics.push({ si, li, i, w: c.w, h: c.h, ax: p.ax - c.x0, ay: p.ay - c.y0, b: c.b }); } }));
  pics.sort((a, b) => b.h - a.h); const best = pack(pics), d = Buffer.alloc(best.w * best.h * 4), fr: number[][] = [], pa: unknown[] = [], a2: number[] = [], le = ORDER.map(() => H.map((l) => HEADS[l].n));
  pics.forEach((m, k) => { const [X, Y] = best.pos[k]; for (let y = 0; y < m.h; y++) m.b.copy(d, ((Y + y) * best.w + X) * 4, y * m.w * 4, (y + 1) * m.w * 4); a2.push(m.si, m.li, m.i, k); fr.push([0, X, Y, m.w, m.h, k]); pa.push({ w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: [] }); });
  writeFileSync(`${dir}/headsman_head-0.png`, encodePng(best.w, best.h, d)); writeFileSync(`${dir}/headsman_head.json`, JSON.stringify({ mark: 'fight', figure: 'headsman_head', sheets: ['headsman_head-0.png'], frames: fr, parts: pa, lens: le, at: a2 }));
  writeFileSync(`${dir}/headsman_fight_lists.json`, JSON.stringify({ [NAME]: { sides: 8, lists: HF_LISTS.map((l) => ({ name: l, fps: HF_MOVES[l].fps })) }, headsman_head: { sides: 8, lists: H.map((l) => ({ name: l, fps: HEADS[l].fps })) } }));
  console.log(`heads: ${pics.length} pictures, ${best.w}x${best.h}`);
}
// --- his axe alone, thrown round (sixteen ways), stuck in a post, lying; his basket standing and kicked over
{
  const T: [string, () => Solid7][] = [...Array.from({ length: 16 }, (_, i): [string, () => Solid7] => [`spin${i}`, () => axeSpun(i * 22.5)]), ['stuck', () => axeAlone({ butt: [-104, 0, 66], pt: norm([1, 0, 0.1]), out: norm([0.12, 0.1, -1]) as V3 })], ['basket0', () => { const b = new Solid7(); basket(b, 0); return b; }], ['basket1', () => { const b = new Solid7(); basket(b, 1); return b; }]];
  const pics = T.map(([name, f]) => { const p = paintThing(f(), 'side'), c = cut(p.px); return { name, w: c.w, h: c.h, ax: p.ax - c.x0, ay: p.ay - c.y0, b: c.b }; }).sort((a, b) => b.h - a.h), best = pack(pics), d = Buffer.alloc(best.w * best.h * 4), J: Record<string, number[]> = {};
  pics.forEach((m, k) => { const [X, Y] = best.pos[k]; for (let y = 0; y < m.h; y++) m.b.copy(d, ((Y + y) * best.w + X) * 4, y * m.w * 4, (y + 1) * m.w * 4); J[m.name] = [X, Y, m.w, m.h, m.ax, m.ay]; });
  writeFileSync('godot/assets/fx/headsman_things.png', encodePng(best.w, best.h, d)); writeFileSync('godot/assets/fx/headsman_things.json', JSON.stringify(J)); console.log(`things: ${best.w}x${best.h}`);
}
console.log(sizes); console.log(`${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held, ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
