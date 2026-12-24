// THE PAIR PAINTED ANEW, BAKED FOR GODOT (src/art/scraper_anew.ts, quill_anew.ts, pair_anew_moves.ts):
//   npx tsx tools/pair_anew_bake.ts            both of them; `who=sa` or `who=ql` one of them; `sides=front` only for a look (the rest as it stands is lost)
// Makes godot/assets/monsters/scraper_anew.json and quill_anew.json and their sheets, figures as baked_figure.gd reads one, held a move and a side at a time
// (`groups`), ONE BYTE A DOT: each a place in its list of colours (*_ink.png, 256 by 1; godot/scripts/pair_anew.gd). And pair_anew_at.gd: where the needle's eye is.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import path from 'node:path';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { TILE3 } from '../src/art/new_mobs3';
import { LISTS_OF, MOVES_OF, framesOf, pairPainted, shownFor } from '../src/art/pair_anew_moves';
import type { Who } from '../src/art/pair_anew_moves';
import { headOf, needleEye, pointOf } from '../src/art/quill_anew';
import { clawOf, tipsOfClaw } from '../src/art/scraper_anew';
import type { SaFrame } from '../src/art/scraper_anew';
import type { QaFrame } from '../src/art/quill_anew';
import { worldOf as saWorld } from '../src/art/scraper';
import { worldOf as qaWorld } from '../src/art/quill';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const;
const NAMES = { sa: 'scraper_anew', ql: 'quill_anew' } as const;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const whos = (arg('who')?.split(',') ?? ['sa', 'ql']) as Who[];
const sides = arg('sides')?.split(',') ?? [...ORDER];

interface Meta { list: string; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
if (arg('worker')) {
  const [who, side, out] = (arg('worker') as string).split('|') as [Who, string, string];
  const metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (const list of LISTS_OF[who]) {
    const m = MOVES_OF[who][list];
    for (let i = 0; i < m.n; i++) {
      if (shownFor(m, i) !== i) continue;
      const p = pairPainted(who, list, i, EIGHT_VIEW[side as 'front']), fr = framesOf(who, list)[i];
      const { w: W, h: H, d } = p.px;
      let x0 = W, x1 = -1, y0 = H, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${who} ${side} ${list} ${i}`);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
      // (what it gives off, faint: its eyes; its shears' edges and its needle as it readies)
      const L: unknown[] = [], r2 = (v: number): number => Math.round(v * 50) / 100;
      const gives = (q: V3, r: number, a: number): void => { const [gx, gy] = p.at(q); L.push({ x: r2(gx - x0), y: r2(gy - y0), r: Math.round(r), color: '#ff4f8a', a: Math.round(a * 100) / 100 }); };
      if (who === 'sa') {
        const P = (fr as SaFrame).P;
        if (P.eyes > 0.3) gives(saWorld(P, [34, 0, 19]), 9, 0.12 * Math.min(1.3, P.eyes));
        if (P.glint > 0.5) for (const k of [0, 1]) { const c = clawOf(P, k); gives(saWorld(P, add(c.hand, mul(c.fwd, 24))), 11, 0.14 * P.glint); }
      } else {
        const P = (fr as QaFrame).P, h = headOf(P);
        if (P.eye > 0.3) gives(qaWorld(P, add(h.c, mul(h.f, 4))), 6, 0.11 * Math.min(1.3, P.eye));
        if (P.glint > 0.5) gives(qaWorld(P, add(h.c, mul(h.f, 32))), 9, 0.16 * P.glint);
      }
      metas.push({ list, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: L });
      bufs.push(b);
      at += b.length;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}

const t0 = performance.now();
const tmp = mkdtempSync(path.join(tmpdir(), 'pair-'));
const queue = whos.flatMap((who) => sides.map((side) => ({ who, side })));
await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => {
  for (let q = queue.shift(); q; q = queue.shift()) {
    const { who, side } = q;
    await new Promise<void>((ok, no) => {
      const c = spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${who}|${side}|${path.join(tmp, who + side)}`], { stdio: 'inherit' });
      c.on('exit', (code) => (code ? no(new Error(`${who} ${side}: ${code}`)) : ok()));
    });
    console.log(`${who} ${side} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  }
}));
const dir = 'godot/assets/monsters', all: Record<string, unknown> = JSON.parse(readFileSync(path.join(dir, 'pair_anew_lists.json'), { encoding: 'utf8', flag: 'a+' }) || '{}');
for (const who of whos) {
  const NAME = NAMES[who], LISTS = LISTS_OF[who] as readonly string[], MOVES = MOVES_OF[who];
  const got = sides.map((s) => ({ s, m: JSON.parse(readFileSync(path.join(tmp, `${who}${s}.json`), 'utf8')) as Meta[], b: readFileSync(path.join(tmp, `${who}${s}.bin`)) }));
  // --- its list of colours
  const count = new Map<number, number>();
  for (const g of got) {
    const v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
    let last = -1, n = 0;
    for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; }
    if (n) count.set(last, (count.get(last) ?? 0) + n);
  }
  const clear = (c: number): boolean => c >>> 24 === 0;
  const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map<number, number>();
  const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
  INK.forEach((c, i) => near.set(c, i + 1));
  for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
  // --- the sheets: a side's quiet lists together, each of its moves by itself
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
  const QUIET = ['idle', 'walk', 'reel'], ARMED = [['nidle', 'nwalk'], ['sidle', 'swalk']].map((q) => q.filter((l) => LISTS.includes(l))).filter((q) => q.length), frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {};
  const lens = ORDER.map(() => LISTS.map((l) => MOVES[l].n));
  let mem = 0, disk = 0;
  const partOf = new Map<string, number>();
  for (const g of got) {
    const si = ORDER.indexOf(g.s as 'front'), v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
    for (const heap of [QUIET, ...ARMED, ...LISTS.filter((l) => !QUIET.includes(l) && !ARMED.flat().includes(l)).map((l) => [l])]) {
      const ms = g.m.filter((m) => heap.includes(m.list)).sort((a, b) => b.h - a.h || a.at - b.at), area = ms.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0);
      let best: { w: number; h: number; pos: number[][] } | null = null;
      for (let w = Math.max(Math.ceil(Math.sqrt(area) * 0.8), ...ms.map((m) => m.w)); w <= Math.min(4096, Math.sqrt(area) * 1.6 + 400); w += 16) {
        let x = 0, y = 0, row = 0;
        const pos = ms.map((m) => { if (x + m.w > w) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += m.w + 1; row = Math.max(row, m.h); return q; });
        const h = y + row;
        if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
      }
      if (!best) throw new Error(`no room: ${who} ${g.s} ${heap}`);
      const d = new Uint8Array(best.w * best.h), n = sheets.length;
      ms.forEach((m, k) => {
        const [X, Y] = best!.pos[k];
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = v[m.at / 4 + y * m.w + x]; if (!clear(c)) d[(Y + y) * best!.w + X + x] = near.get(c)!; }
        const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
        if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
        const li = LISTS.indexOf(m.list), M = MOVES[m.list];
        for (let i = m.i; i < M.n && shownFor(M, i) === m.i; i++) at.push(si, li, i, frames.length);
        frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
      });
      const png = encodeGrey(best.w, best.h, d);
      sheets.push(`${NAME}-${n}.png`);
      writeFileSync(path.join(dir, `${NAME}-${n}.png`), png);
      for (const l of heap) (groups[`${si}:${LISTS.indexOf(l)}`] ??= []).push(n);
      mem += best.w * best.h; disk += png.length;
    }
  }
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, groups }));
  const ink = new Uint8Array(256 * 4);
  INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
  writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
  all[NAME] = { sides: 8, lists: LISTS.map((l) => ({ name: l, fps: MOVES[l].fps })) };
  console.log(`${NAME}: ${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB if all were held (a side ${(mem / sides.length / 1e6).toFixed(1)}), ${(disk / 1e6).toFixed(1)} MB on disk`);
}
writeFileSync(path.join(dir, 'pair_anew_lists.json'), JSON.stringify(all));
// --- where the needle's eye and its point are in each picture of what it sews and stabs with: tiles before it, tiles to its left, picture dots up
if (whos.includes('ql')) {
  const v3 = (c: V3): string => `\tVector3(${[c[0] / TILE3, c[1] / TILE3, c[2]].map((q) => q.toFixed(3)).join(', ')}),`;
  let gd = `## WRITTEN BY tools/pair_anew_bake.ts, never by hand: where the needle's EYE and its POINT are in each picture of a move (30 a second): tiles before the Quill,\n## tiles to its left, picture dots up.\nextends RefCounted\n\n`;
  for (const l of ['attack', 'lines', 'write', 'swoop', 'net', 'hem', 'haul']) {
    const F = framesOf('ql', l) as QaFrame[];
    gd += `const EYE_${l.toUpperCase()}: Array[Vector3] = [\n${F.map((f) => v3(needleEye(f.P))).join('\n')}\n]\nconst POINT_${l.toUpperCase()}: Array[Vector3] = [\n${F.map((f) => { return v3(pointOf(f.P)); }).join('\n')}\n]\n`;
  }
  // (and where the Scraper's left shears hold the net's other end)
  gd += `const CLAW_NET: Array[Vector3] = [\n${(framesOf('sa', 'net') as SaFrame[]).map((f) => v3(saWorld(f.P, tipsOfClaw(f.P, 0)[0]))).join('\n')}\n]\n`;
  writeFileSync('godot/scripts/pair_anew_at.gd', gd);
}
rmSync(tmp, { recursive: true });
console.log(`${Math.round((performance.now() - t0) / 1000)} s`);
