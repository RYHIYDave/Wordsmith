// A PLACE MADE SOLID, baked for Godot (src/art/solid/ knows how, tools/solid_places.ts which; read by godot/scripts/solid_place.gd):
//   <out>/<laying>.solid   one file a laying: its ground in blocks of 512 dots, what stands cut into pieces on one sheet, what moves step by
//                          step, how its floor is lit; every dot one byte. <out>/shared.solid: the colours, the deep. (Packed by
//                          tools/godot_solid_pack.py; `*.solid` is in every export's own list.)
//                          (a place with `heights`: under each block of the ground, in 32 rows more, how high every fourth dot of it is;
//                          one with a `film`: <out>/<its name>.solid, its pictures on one sheet and its shadow)
//   npx tsx tools/godot_solid.ts <place> [laying ...] [deep] [film]          all of it, on four hands: some five minutes a laying
//   WS_MOVERS=1 before it: only what moves baked again, the rest as it was last (seconds)
//   (WS_NEAR="x,y;x,y": only the ground round these places is baked, for a look at them in the game itself; never for a release)
//   WS_ONLY='x,y;x,y' before it: only the ground's blocks a screen round these places shows ($WS_TMP/<laying>_0.json to _3; put into a baked laying by tools/solid_patch.py)
//   npx tsx tools/godot_solid.ts <place> <laying> --at=x,y [--day]    one screen round (x, y) to look at: $WS_TMP/look.png, seconds (WS_STEP=8 before it: all of the place, small)
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as D from '../src/art/solid/deep';
import { PLACES } from './solid_places';
import { encodePng } from './png.mjs';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid';
fs.mkdirSync(TMP, { recursive: true });
const HANDS = 4, B = 512, HB = B / 4;
const args = process.argv.slice(2), place = PLACES[args[0]];
const LOOK = place.dot ?? A.look;
type Piece = { id: number; d: number; tag: number; x: number; y: number; w: number; h: number; c: Uint8Array };
/** The dots of a stretch cut into pieces, one a thing. */
class Cut {
  m = new Map<number, { d: number; tag: number; x0: number; y0: number; x1: number; y1: number; p: number[] }>();
  put(id: number, d: number, x: number, y: number, c: number, tag = 0): void {
    let q = this.m.get(id);
    if (!q) this.m.set(id, (q = { d, tag, x0: x, y0: y, x1: x, y1: y, p: [] }));
    q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x); q.y0 = Math.min(q.y0, y); q.y1 = Math.max(q.y1, y);
    q.p.push(x, y, c);
  }
  out(): Piece[] {
    return [...this.m].map(([id, q]) => {
      const w = q.x1 - q.x0 + 1, h = q.y1 - q.y0 + 1, c = new Uint8Array(w * h);
      for (let i = 0; i < q.p.length; i += 3) c[(q.p[i + 1] - q.y0) * w + q.p[i] - q.x0] = q.p[i + 2];
      return { id, d: q.d, tag: q.tag, x: q.x0, y: q.y0, w, h, c };
    });
  }
}
const told = (P: Piece[]): object[] => P.map((p) => ({ ...p, c: Buffer.from(p.c).toString('base64') }));
/** The box on the screen of a box in the place. */
const onScreen = (b: number[]): [number, number, number, number] => {
  const [x0, y0, z0, x1, y1, z1] = b;
  return [Math.floor((x0 - y1) * 32) - 1, Math.floor((x0 + y0) * 16 - z1 * A.ZPX) - 1, Math.ceil((x1 - y0) * 32) + 1, Math.ceil((x1 + y1) * 16 - z0 * A.ZPX) + 1];
};

if (args[1] === 'hand') {
  const name = args[2], k = Number(args[3]), again = process.env.WS_MOVERS === '1', out: any = again ? JSON.parse(fs.readFileSync(`${TMP}/${name}_${k}.json`, 'utf8')) : {};
  if (name === 'deep') {
    A.colours([], [], (c) => c);
    place.lay(place.layings[0]);
    const far = place.sky ?? place.sea;
    if (far) {
      for (const [n, w, h, dot] of far.pictures) {
        const a: number[] = [];
        for (let y = 0; y < h; y++) if ((y >> 3) % HANDS === k) for (let x = 0; x < w; x++) a.push(dot(x, y));
        (out.pictures ??= {})[n] = { w, h, c: Buffer.from(a).toString('base64') };
      }
      if (place.sky) (out.sky = place.sky.tones()), (out.sky_more = place.sky.more);
      if (place.sea) (out.sea = place.sea.more()), (out.rows = place.sea.rows());
    }
    if (place.wheel) {
      // (what turns in the deep: hand k its steps, every fourth)
      const [x0, y0, w, h] = place.wheel.box;
      D.layDeep(place.deep!, false, A.rowOf(place.mist));
      out.wheel = [];
      for (let n = k; n < place.wheel.steps; n += HANDS) { place.wheel.at(n); const a = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = D.deepDot(x0 + x, y0 + y); out.wheel.push({ n, x: x0, y: y0, w, h, c: Buffer.from(a).toString('base64') }); }
      place.wheel.at(-1);
    }
    if (place.deep) for (const two of place.deep2 ? [false, true] : [false]) for (const far of [false, true]) {
      D.layDeep(two ? place.deep2! : place.deep, far, A.rowOf(two ? place.mist2! : place.mist));
      const a = new Uint8Array(D.PW * D.PH / HANDS);
      let r = 0;
      for (let y = 0; y < D.PH; y++) if ((y >> 3) % HANDS === k) { for (let x = 0; x < D.PW; x++) a[r * D.PW + x] = D.deepDot(x, y); r++; }
      out[(far ? 'far' : 'near') + (two ? '2' : '')] = Buffer.from(a).toString('base64');
    }
    out.night = A.NIGHT; out.day = A.DAY;
    if (place.beam) out.beam = place.beam();
    if (place.sky) (out.cloud = A.CLOUD), (out.cloud_day = A.CLOUD_DAY);
    if (place.deepMore) out.more = place.deepMore;
    if (place.rows) out.rows = { ...Object.fromEntries(Object.entries(place.rows).map(([k, m]) => [k, A.rowOf(m)])), all: A.rowsNow() };
  } else if (name === 'film') {
    const q = place.film!;
    q.lay();
    out.frames = [];
    for (let n = k; n < q.n; n += HANDS) {
      const c = new Cut(), T = q.things(n);
      A.withThings(T, () => {
        const b = [0, 1, 2].map((i) => Math.min(...T.map((t) => t.box[i]))).concat([3, 4, 5].map((i) => Math.max(...T.map((t) => t.box[i])))), [x0, y0, x1, y1] = onScreen(b);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = A.look(x, y, false); if (o.c) c.put(1, 0, x, y, o.c); }
      });
      out.frames.push({ n, ...(told(c.out())[0] as object) });
    }
    const [X, Y, Z] = q.at;
    out.at = [(X - Y) * 32, (X + Y) * 16 - Z * A.ZPX];
    const N = 512, a = new Uint8Array(N * N);
    if (k === 0) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = q.shade(((x + 0.5) / N - 0.5) * q.wide, ((y + 0.5) / N - 0.5) * q.wide) * 255;
    out.shade = Buffer.from(a).toString('base64');
  } else {
    const laid = place.lay(name), seen = (process.env.WS_ONLY ?? '').split(';').filter(Boolean).map((q) => q.split(',').map(Number)).map(([a, b]) => [(a - b) * 32, (a + b) * 16]), blocks = A.blocks(B).filter(([bx, by]) => !seen.length || seen.some(([X, Y]) => (bx + 1) * B > X - 660 && bx * B < X + 660 && (by + 1) * B > Y - 360 && by * B < Y + 330)), cut = new Cut();
    if (!again) out.blocks = [];
    // (dealt out one after another, so that each hand has near ones and far ones)
    const near = (process.env.WS_NEAR ?? '').split(';').filter(Boolean).map((q) => q.split(',').map(Number)).map(([x, y]) => [(x - y) * 32, (x + y) * 16]);
    const wanted = near.length ? blocks.filter(([bx, by]) => near.some(([x, y]) => bx * B < x + 760 && bx * B + B > x - 760 && by * B < y + 420 && by * B + B > y - 420)) : blocks;
    wanted.forEach(([bx, by], n) => {
      if (again || n % HANDS !== k) return;
      const g = new Uint8Array(B * B + (place.heights ? HB * HB : 0));
      let any = false;
      for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
        const X = bx * B + x, Y = by * B + y; if (place.seen && !place.seen(X, Y)) continue;
        const o = LOOK(X, Y, false);
        if (!o.c) continue;
        if (place.heights && x % 4 === 2 && y % 4 === 2) { const st = o.stand, z = st ? A.look(X, Y, true).z : o.z; g[B * B + (y >> 2) * HB + (x >> 2)] = Math.max(1, Math.min(255, Math.round(((z + 1) / 6) * 255))); if (st) A.look(X, Y, false); }
        if (o.stand) { cut.put(o.id, o.d, X, Y, o.c, o.tag); if (o.tag > 1) { const q = A.lookBehind(X, Y); if (q.c && q.stand) cut.put(q.id, q.d, X, Y, q.c, q.tag); } g[y * B + x] = LOOK(X, Y, true).c; } else g[y * B + x] = o.c;
        any = true;
      }
      if (any) out.blocks.push({ x: bx * B, y: by * B, c: Buffer.from(g).toString('base64') });
    });
    if (!again) out.pieces = told(cut.out());
    out.movers = [];
    if (seen.length) { fs.writeFileSync(`${TMP}/${name}_${k}.json`, JSON.stringify(out)); process.exit(0); }
    // (`like`: movers that are the same thing somewhere else, whole tiles or halves away: baked once a hand, its pictures moved)
    const had = new Map<string, any>();
    laid.movers.forEach((m: any, n) => {
      if (n % HANDS !== k || m.again) return;
      const as = m.like && had.get(m.like);
      if (as) {
        const a = m.x - as.x, b = m.y - as.y, X = (a - b) * 32, Y = (a + b) * 16;
        if (X % 1 === 0 && Y % 1 === 0) { out.movers.push({ kind: m.kind, i: m.i, x: m.x, y: m.y, steps: as.steps.map((s: any) => ({ stand: s.stand, pics: s.pics.map((p: any) => ({ ...p, x: p.x + X, y: p.y + Y, d: p.d + a + b })) })) }); return; }
      }
      const steps = m.steps.map((things: any) => {
        const c = new Cut();
        if (m.well) {
          const w = m.well;
          A.withWell(w, () => { const [x0, y0, x1, y1] = onScreen([w.x0, w.y0, 0, w.x1, w.y1, 0]); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = A.look(x, y, true); if (o.c) c.put(1, 0, x, y, o.c); } });
        } else if (things) A.withThings(things, () => {
          for (const t of things!) { const [x0, y0, x1, y1] = onScreen(t.box); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = A.look(x, y, false); if (o.c) c.put(o.id, o.d, x, y, o.c); } }
        }, !!m.own);
        return { stand: !!things?.[0]?.stand, pics: told(c.out()) };
      });
      out.movers.push({ kind: m.kind, i: m.i, x: m.x, y: m.y, steps });
      if (m.like && !as) had.set(m.like, out.movers[out.movers.length - 1]);
    });
    if (k === 0) {
      const F = place.sea ? 4 : 8, w = A.W * F, h = A.H * F, f = new Uint8Array(w * h);
      // (one byte: 128 the light, 64 water, the rest how warm)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = A.floorAt((x + 0.5) / F, (y + 0.5) / F); f[y * w + x] = (q[0] ? 128 : 0) + (q[2] ? 64 : 0) + Math.round(q[1] * 63); }
      out.floor = { w, h, fine: F, c: Buffer.from(f).toString('base64') };
      out.lamps = A.lampList().filter((l) => !l.dark).map((l) => (l.sort ? [l.x, l.y, l.z, l.k, l.sort] : [l.x, l.y, l.z, l.k]).map((v) => Math.round(v * 1000) / 1000));
      out.more = laid.more;
    }
  }
  // (what lays the place itself anew at each of its steps: last, as the place is then no longer whole)
  if (k === 1 && !['film', 'deep'].includes(name)) for (const m of place.lay(name).movers) if (m.again) {
    // (`tall`: what stands there, each thing at its own depth; else the ground)
    const [x0, y0, x1, y1] = onScreen(m.again), w = x1 - x0 + 1;
    const at = (): { a: Uint8Array; id: Int32Array; d: Float64Array } => {
      const n = w * (y1 - y0 + 1), a = new Uint8Array(n), id = new Int32Array(n), d = new Float64Array(n);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const g = m.shadows && !m.tall ? A.look(x, y, false) : null, o = g && !g.stand ? g : A.look(x, y, !m.tall), k = (y - y0) * w + x - x0; if (m.tall && !o.stand) continue; a[k] = o.c; id[k] = o.id; d[k] = o.d; }
      return { a, id, d };
    };
    place.lay(name); const whole = at(), steps = m.steps.map((_, n) => {
      const c = new Cut();
      if (n) { place.lay(name, ((m as { from?: number }).from ?? 0) + n); const q = at(); q.a.forEach((v, i) => { if (v && v !== whole.a[i]) c.put(m.tall ? q.id[i] : 1, m.tall ? q.d[i] + 0.02 : 0, x0 + (i % w), y0 + Math.floor(i / w), v); }); place.lay(name); }
      return { stand: !!m.tall, pics: told(c.out()) };
    });
    out.movers.push({ kind: m.kind, i: m.i, x: m.x, y: m.y, steps });
  }
  fs.writeFileSync(`${TMP}/${name}_${k}.json`, JSON.stringify(out));
  process.exit(0);
}
if (args[1] === 'look') {
  const step = Number(process.env.WS_STEP ?? 1);
  const [, , name, x, y, k] = args, cx = Math.round((Number(x) - Number(y)) * 32), cy = Math.round((Number(x) + Number(y)) * 16), w = 1266, h = 584;
  // (what moves, at its first step; WS_LAST=1: at its last)
  for (const m of place.lay(name).movers) if (!process.env.WS_BARE) { const q = m.steps[process.env.WS_LAST ? m.steps.length - 1 : 0]; if (q) A.stood(q); }
  const a = new Uint8Array((w * h) / HANDS + w * 8);
  let r = 0;
  for (let j = 0; j < h; j++) if ((j >> 3) % HANDS === Number(k)) { for (let i = 0; i < w; i++) a[r * w + i] = LOOK(cx + (i - 633) * step, cy + (j - 292) * step, false).c; r++; }
  fs.writeFileSync(`${TMP}/look_${k}`, a);
  fs.writeFileSync(`${TMP}/look_tones`, JSON.stringify([A.NIGHT, A.DAY]));
  process.exit(0);
}
/** (bundled first by esbuild, `--bundle --platform=node --format=esm`, it runs faster: then its hands are the same bundle) */
const SELF = process.argv[1].endsWith('.ts') ? ['--import', 'tsx', 'tools/godot_solid.ts'] : [process.argv[1]];
const hands = (...a: string[]): Promise<void> => Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => {
  spawn(process.execPath, ['--max-old-space-size=3000', ...SELF, args[0], ...a, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${a} ${k}`)) : ok()));
}))).then(() => {});
const at = args.find((q) => q.startsWith('--at='));
const crop = args.find((q) => q.startsWith('--crop='));
if (crop) process.env.WS_CROP = crop.slice(7);
if (at) {
  const [x, y] = at.slice(5).split(',');
  await hands('look', args[1], x, y);
  if (place.sea) { // (water one sees into is Godot's own to paint: here its bed, and the light it stands in by --lit=0 to 3)
    const lit = Number((args.find((q) => q.startsWith('--lit=')) ?? '--lit=0').slice(6)), rows = (place.lay(args[1]), place.sea.rows()), B = place.sea.pictures[0], cx = Math.round((Number(x) - Number(y)) * 32) - 633, cy = Math.round((Number(x) + Number(y)) * 16) - 292, bed = A.rowOf(place.mist + 1), o = new Uint8Array(1266 * 584 * 4);
    for (let k = 0; k < HANDS; k++) { const a = fs.readFileSync(`${TMP}/look_${k}`); let r = 0; for (let j = 0; j < 584; j++) if ((j >> 3) % HANDS === k) { for (let i = 0; i < 1266; i++) {
      const e = Math.hypot((i - 633) / 440, (j - 330) / 225), st = lit ? Math.max(0, Math.min(3, Math.floor(4.2 - e * 3.4))) : 0;
      let n = a[r * 1266 + i];
      if (!n) { const X = cx + i, Y = cy + j, q = Math.floor(Y / B[2]); n = bed - 1 + (st ? B[3]((((X - q * 1536) % B[1]) + B[1]) % B[1], Y - q * B[2]) : 4); }
      const c = rows[st][n]; o.set([c[0], c[1], c[2], 255], (j * 1266 + i) * 4); } r++; } }
    fs.writeFileSync(`${TMP}/look.png`, encodePng(1266, 584, o));
    process.exit(0);
  }
  const w = 1266, h = 584, d = new Uint8Array(w * h * 4), T = JSON.parse(fs.readFileSync(`${TMP}/look_tones`, 'utf8'))[args.includes('--day') ? 1 : 0];
  for (let k = 0; k < HANDS; k++) { const a = fs.readFileSync(`${TMP}/look_${k}`); let r = 0; for (let j = 0; j < h; j++) if ((j >> 3) % HANDS === k) { for (let i = 0; i < w; i++) { const c = a[r * w + i] ? T[a[r * w + i]] : [60, 0, 60]; d.set([c[0], c[1], c[2], 255], (j * w + i) * 4); } r++; } }
  fs.writeFileSync(`${TMP}/look.png`, encodePng(w, h, d));
} else {
  const names = args.slice(1).filter((q) => !q.startsWith('--'));
  for (const name of names.length ? names : ['deep', ...(place.film ? ['film'] : []), ...place.layings]) {
    const t = Date.now();
    if (!args.includes('--pack')) await hands('hand', name); // (--pack: what was baked last, packed again)
    if (process.env.WS_ONLY) continue;
    console.log(execFileSync('python3', ['tools/godot_solid_pack.py', TMP, name === 'film' ? place.film!.name : name, place.out, JSON.stringify(place.layings), String(place.widest ?? 4096)]).toString().trim(), `${((Date.now() - t) / 1000).toFixed(0)} s`);
  }
}
