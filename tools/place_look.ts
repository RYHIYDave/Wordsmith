// THE OTHER TWO TOWNS ANEW, LOOKED AT as the phone shows them, before anything of them is baked: the place itself and its grounds, each by the real painter, one screen
// round the camera; its people and the hero laid in at their own depth.
//   WS_TMP=<dir> npx tsx tools/place_look.ts <camp|rim> <out.png> --at=x,y [--day] [--bare] [--state=port:9,stair:0] [--movers=water0:2,cart0:0:<dx>:<dy>] [--step=<what is laid anew>]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import type { Layout } from '../src/art/solid/world';
import { O } from '../src/art/yard_kit';
import { GROUNDS } from './grounds_places';
import { MAIN } from './town_mains';
import { FIRES, flame, take } from '../src/art/town_things';
import { people } from './town_people';
import { standIn } from '../src/art/townsfolk_anew';
import type { Folk } from '../src/art/townsfolk_anew';
import { encodePng } from './png.mjs';
const args = process.argv.slice(2), [who, out] = args, opt = (n: string): string | undefined => args.find((q) => q.startsWith(`--${n}=`))?.slice(n.length + 3), TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', HANDS = 4, w = 1266, h = 584;
const [cx, cy] = opt('at')!.split(',').map(Number), X0 = Math.round((cx - cy) * 32) - 633, Y0 = Math.round((cx + cy) * 16) - 315, tag = `${who}_${opt('at')}`.replace(/[^\w.]/g, '_'), hand = opt('hand');
const read = (f: string): Layout => JSON.parse(fs.readFileSync(f, 'utf8'));
if (hand !== undefined) {
  const k = Number(hand) % HANDS, g = Number(hand) >= HANDS, c = new Uint8Array(w * h), d = new Float32Array(w * h).fill(-3);
  if (g) { for (const q of (opt('state') ?? '').split(',').filter(Boolean)) { const [key, n] = q.split(':'); GROUNDS[who].patches!.find((p) => p.key === key)!.set(Number(n)); } GROUNDS[who].lay(); } else {
    const laid = MAIN[who].lay(read(MAIN[who].layout), Number(opt('step') ?? 0)) as { movers: { kind: string; i: number; steps: (Parameters<typeof A.stood>[0] | null)[] }[] };
    for (const q of (opt('movers') ?? MAIN[who].still ?? '').split(',').filter(Boolean)) {
      const [key, n, dx, dy] = q.split(':'), T = laid.movers.find((m) => `${m.kind}${m.i}` === key)!.steps[Number(n)]!, a = Number(dx ?? 0), b = Number(dy ?? 0);
      A.stood(T.map((t) => { const at = (f: any): any => (typeof f === 'function' ? (x: number, y: number, z: number) => f(x - a, y - b, z) : f), B = t.box; return { ...t, f: at(t.f), m: at(t.m), v: at(t.v), d: (t.d ?? 0) + a + b, box: [B[0] + a, B[1] + b, B[2], B[3] + a, B[4] + b, B[5]] }; }));
    }
    for (const f of FIRES) A.stood(take(() => flame(f, 3))); }
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) for (let i = 0; i < w; i++) { const o = A.look(X0 + i, Y0 + j + (g ? O * 32 : 0), false), n = j * w + i; c[n] = o.c; if (o.c && !g) d[n] = o.stand ? o.d : -1; }
  fs.writeFileSync(`${TMP}/pl_${tag}_${hand}`, Buffer.concat([Buffer.from(c.buffer), Buffer.from(d.buffer)]));
  if (!k) fs.writeFileSync(`${TMP}/pl_${tag}_t${g ? 1 : 0}`, JSON.stringify([A.NIGHT, A.DAY]));
  process.exit(0);
}
fs.mkdirSync(TMP, { recursive: true });
const one = (q: number): Promise<void> => new Promise((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/place_look.ts', ...args, `--hand=${q}`], { stdio: 'inherit' }).on('exit', (e) => (e ? no(new Error(`hand ${q}`)) : ok())));
await Promise.all([0, 1, 2, 3].map(one)); await Promise.all([4, 5, 6, 7].map(one));
const T = [0, 1].map((g) => JSON.parse(fs.readFileSync(`${TMP}/pl_${tag}_t${g}`, 'utf8'))[args.includes('--day') ? 1 : 0]), rgba = new Uint8Array(w * h * 4), D = new Float32Array(w * h).fill(-3);
for (const g of [1, 0]) for (let k = 0; k < HANDS; k++) {
  const b = fs.readFileSync(`${TMP}/pl_${tag}_${k + g * HANDS}`), e = new Float32Array(b.buffer.slice(b.byteOffset + w * h, b.byteOffset + w * h * 5));
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) for (let n = j * w; n < j * w + w; n++) if (b[n]) { rgba.set([...T[g][b[n]], 255], n * 4); if (!g) D[n] = e[n]; }
}
for (let q = 0; q < 8; q++) fs.rmSync(`${TMP}/pl_${tag}_${q}`);
standIn(who);
if (!args.includes('--bare')) people(rgba, D, w, h, X0, Y0, MAIN[who].folk as [Folk, number, number][], [cx, cy]);
let bare = 0; for (let n = 0; n < w * h; n++) if (!rgba[n * 4 + 3]) bare++;
fs.writeFileSync(out, encodePng(w, h, rgba)); console.log(out, `${bare} dots with nothing painted,`, 'colours', T.map((t) => t.length).join(' and '));
