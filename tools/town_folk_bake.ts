// THE TOWN'S FOUR BAKED for Godot: every list of townsfolk_anew_moves.ts, one byte a dot, a row of colours to each of them (the wordsmith two: his ring dark, his ring burning),
// each picture once however often it is shown.  WS_TMP=<dir> [WS_PLACE=camp|rim] npx tsx tools/town_folk_bake.ts   writes godot/assets/<town|camp|rim>_anew/folk.solid (tools/town_folk_pack.py; read by godot/scripts/town_folk.gd)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { steady } from '../src/art/anew_solid';
import type { Drawn7 } from '../src/art/anew_solid';
import { FOLK_CANVAS, drawFolk, standIn } from '../src/art/townsfolk_anew';
import type { Folk } from '../src/art/townsfolk_anew';
import { BEATS, CARRIED, lists } from '../src/art/townsfolk_anew_moves';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', WHO: Folk[] = ['armourer', 'mystic', 'wordsmith', 'stranger'], HANDS = 4;
const PLACE = process.env.WS_PLACE ?? 'town';
standIn(PLACE);
fs.mkdirSync(TMP, { recursive: true });
// (the longest lists dealt out first)
const jobs = WHO.flatMap((who) => Object.entries(lists(who)).flatMap(([name, l]) => (who === 'wordsmith' && !/^(act|cut)/.test(name) ? [[who, name, l.n * 2]] : [[who, name, l.n]]))) as [Folk, string, number][];
jobs.sort((a, b) => b[2] - a[2]);
const load = new Array(HANDS).fill(0), of: [Folk, string][][] = load.map(() => []);
for (const [w, n, c] of jobs) { const k = load.indexOf(Math.min(...load)); load[k] += c; of[k].push([w, n]); }
if (process.argv[2] === 'hand') {
  const k = Number(process.argv[3]), out: Record<string, Record<string, unknown[]>> = {};
  for (const [who, name] of of[k]) {
    const L = lists(who)[name], both = who === 'wordsmith', W = FOLK_CANVAS.w, H = FOLK_CANVAS.h;
    const all = (cold: boolean): Uint8ClampedArray[] => {
      const raw: Drawn7[] = Array.from({ length: L.n }, (_, i) => drawFolk(who, L.at(i), cold, L.still ? L.at(0) : undefined));
      // (a tone stands still between a picture and its neighbours)
      return raw.map((r, i) => { const near = L.loop ? [raw[(i + L.n - 1) % L.n], r, raw[(i + 1) % L.n]] : [raw[Math.max(0, i - 1)], r, raw[Math.min(L.n - 1, i + 1)]]; return steady(near, 1, 1).d as unknown as Uint8ClampedArray; });
    };
    const hot = all(false), cold = both ? (/^(act|cut)/.test(name) ? hot : all(true)) : null;
    ((out[who] ??= {})[name] = hot.map((d, n) => {
      const e = cold ? cold[n] : d; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] || e[i * 4 + 3]) { const x = i % W, y = Math.floor(i / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * (cold ? 8 : 4));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y + y0) * W + x + x0) * 4, t = (y * w + x) * (cold ? 8 : 4); for (let c = 0; c < 4; c++) { b[t + c] = d[s + c]; if (cold) b[t + 4 + c] = e[s + c]; } }
      return [x0 - FOLK_CANVAS.ax, y0 - FOLK_CANVAS.ay, w, h, b.toString('base64')];
    }));
  }
  fs.writeFileSync(`${TMP}/folk_${k}.json`, JSON.stringify(out));
  process.exit(0);
}
if (!process.argv.includes('--pack')) await Promise.all(load.map((_, k) => new Promise<void>((ok, no) => spawn(process.execPath, ['--max-old-space-size=3000', '--import', 'tsx', 'tools/town_folk_bake.ts', 'hand', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())))));
console.log(execFileSync('python3', ['tools/town_folk_pack.py', TMP, `godot/assets/${PLACE}_anew/folk.solid`, JSON.stringify({ beats: BEATS, carried: CARRIED })]).toString().trim());
