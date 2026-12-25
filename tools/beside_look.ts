// A PIECE OF A TOWN AS GODOT PUTS IT TOGETHER, before anything is baked: its grounds, over them the town with the portal in it, the wheel at rest, all at one time; and three
// times enlarged. The place it is run from is the place that is painted (so an older copy of the painters beside it gives the picture before).
//   WS_TMP=<dir> npx tsx tools/beside_look.ts <hall|camp|rim> <out.png> --box=sx,sy,w,h (the town's own dots: x (x - y) * 32, y (x + y) * 16) [--big=3] [--bare: without the portal] [--day] [--grounds: them alone] [--steps=kind:step,..]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import { jointsAt, layTown } from '../src/art/town_anew';
import { flagJoints, layCamp } from '../src/art/camp_anew';
import { layRim, setBare } from '../src/art/rim_anew';
import * as P from '../src/art/portal_anew';
import { chalk, setPortal } from '../src/art/town_things';
import { O } from '../src/art/yard_kit';
import { GROUNDS } from './grounds_places';
import { TOWNS } from './portal_towns';
import { encodePng } from './png.mjs';
const args = process.argv.slice(2), opt = (n: string): string | undefined => args.find((q) => q.startsWith(`--${n}=`))?.slice(n.length + 3), HANDS = 4, TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid';
const [who, out] = args, [bx, by, w, h] = opt('box')!.split(',').map(Number), k = opt('hand'), bare = args.includes('--bare'), big = Number(opt('big') ?? 1), day = args.includes('--day') ? 1 : 0;
if (k !== undefined) {
  const G = GROUNDS[who === 'hall' ? 'town' : who], a = new Uint8Array(w * h), b = new Uint8Array(w * h), l = new Uint8Array(w * h), tones: number[][][] = [];
  const each = (f: (n: number, x: number, y: number) => void): void => { for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === Number(k)) for (let i = 0; i < w; i++) f(j * w + i, bx + i, by + j); };
  const part = opt('part'), file = `${TMP}/bl_${part}_${k}`;
  if (part === 'town') {
    const T = TOWNS[who], read = (n: string): any => JSON.parse(fs.readFileSync(`godot/assets/${n}/layout.json`, 'utf8'));
    // (what moves at its first step, as godot has it when nobody has come near)
    const at = Object.fromEntries((opt('steps') ?? '').split(',').filter(Boolean).map((q) => q.split(':'))) as Record<string, string>;
    // (as tools/portal_towns.ts lays it, but its movers are wanted here)
    const on = !bare;
    P.setChalk(chalk); P.setRoundIt(on && who === 'camp' ? { from: 17, y: P.CAMP.y } : null); setPortal(on ? (who === 'hall' ? P.hallThings : who === 'camp' ? P.campThings : P.rimThings) : null); setBare(on && who === 'rim' ? P.taken : () => false);
    if (on && who === 'hall') P.layLine(10.3, 12, 13.75, 7.02, jointsAt);
    if (on && who === 'camp') P.layLine(21.5 - 0.28, flagJoints(25.95).top, 20.45, 20.05, flagJoints);
    const laid: any = who === 'hall' ? layTown(read('town'), 0) : who === 'camp' ? layCamp(read('campclear')) : layRim(read('rim'));
    if (on) A.stood(P.gather(() => P.shadow(T.at)));
    for (const m of laid.movers ?? []) { const q = m.steps[Number(at[m.kind] ?? (m.kind === 'cage' || m.kind === 'fallen' || (on && (m.kind === 'leaves' || m.kind === 'bar')) ? 99 : 0))]; if (q) A.stood(q); }
    if (!bare) A.stood(P.gather(() => { P.wheel(T.at, 0); if (T.rolls) { P.roller(T.at, -1, 0); P.roller(T.at, 1, 0); } P.tongue(T.at, T.beam()); P.well(T.at); }));
    each((n, x, y) => { P.LIT.well = false; A.AT.y = -9; const q = A.look(x, y, false); b[n] = P.LIT.well ? 255 : q.c; if (!bare && q.c && A.AT.y > -9) l[n] = P.strength(T.at); });
    tones[1] = day ? A.DAY : A.NIGHT;
  } else {
    const over = args.includes('--grounds') ? null : fs.readFileSync(`${TMP}/bl_town_${k}`).subarray(w * h);
    G.done?.(); G.lay();
    each((n, x, y) => { if (!over || !over[n]) a[n] = A.look(x, y + O * 32, false).c; });
    tones[0] = day ? A.DAY : A.NIGHT;
  }
  fs.writeFileSync(file, Buffer.concat([a, b, l])); if (k === '0') fs.writeFileSync(`${TMP}/bl_tones_${part}`, JSON.stringify(tones));
  process.exit(0);
}
fs.mkdirSync(TMP, { recursive: true });
const t0 = Date.now();
const alone = args.includes('--grounds');
for (const part of alone ? ['grounds'] : ['town', 'grounds']) await Promise.all(Array.from({ length: HANDS }, (_, q) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/beside_look.ts', ...args, `--hand=${q}`, `--part=${part}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${q}`)) : ok())))));
const T0 = JSON.parse(fs.readFileSync(`${TMP}/bl_tones_grounds`, 'utf8'))[0], T1 = alone ? [] : JSON.parse(fs.readFileSync(`${TMP}/bl_tones_town`, 'utf8'))[1], d = new Uint8Array(w * h * 4), L: number[] = [], n = w * h, none = Buffer.alloc(n * 3);
for (let q = 0; q < HANDS; q++) { const g0 = fs.readFileSync(`${TMP}/bl_grounds_${q}`), f = alone ? none : fs.readFileSync(`${TMP}/bl_town_${q}`); for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === q) for (let i = j * w; i < j * w + w; i++) { const g = g0[i], s = f[n + i], c = s === 255 ? [44, 90, 150] : s ? P.under(s, f[2 * n + i], day ? 0.35 : 1, T1, P.CYAN_LIGHT) : g ? T0[g] : [19, 23, 52]; d.set([c[0], c[1], c[2], 255], i * 4); } }
for (let i = 0; i < w * h; i++) L.push(d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114);
const mean = L.reduce((s, v) => s + v, 0) / L.length; L.sort((p, q) => p - q);
const W = w * big, H = h * big, e = new Uint8Array(W * H * 4);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) e.set(d.subarray((Math.floor(j / big) * w + Math.floor(i / big)) * 4, (Math.floor(j / big) * w + Math.floor(i / big)) * 4 + 4), (j * W + i) * 4);
fs.writeFileSync(out, encodePng(W, H, e)); console.log(out, W, H, `middle ${L[L.length >> 1].toFixed(1)} mean ${mean.toFixed(1)}`, ((Date.now() - t0) / 1000).toFixed(1), 's');
