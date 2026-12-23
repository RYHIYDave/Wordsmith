// A PLACE MADE SOLID, baked for Godot (src/art/solid/ knows how, tools/solid_places.ts which; read by godot/scripts/solid_place.gd):
//   <out>/<laying>.solid   one file a laying: its ground in blocks of 512 dots, what stands cut into pieces on one sheet, what moves step by
//                          step, how its floor is lit; every dot one byte. <out>/shared.solid: the colours, the deep. (Packed by
//                          tools/godot_solid_pack.py; `*.solid` is in every export's own list.)
//   npx tsx tools/godot_solid.ts <place> [laying ...] [deep]          all of it, on four hands: some five minutes a laying
//   WS_MOVERS=1 before it: only what moves baked again, the rest as it was last (seconds)
//   npx tsx tools/godot_solid.ts <place> <laying> --at=x,y [--day]    one screen round (x, y) to look at: $WS_TMP/look.png, seconds
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as D from '../src/art/solid/deep';
import { PLACES } from './solid_places';
import { encodePng } from './png.mjs';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid';
fs.mkdirSync(TMP, { recursive: true });
const HANDS = 4, B = 512;
const args = process.argv.slice(2), place = PLACES[args[0]];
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
    if (place.deep) for (const far of [false, true]) {
      D.layDeep(place.deep, far, A.rowOf(place.mist));
      const a = new Uint8Array(D.PW * D.PH / HANDS);
      let r = 0;
      for (let y = 0; y < D.PH; y++) if ((y >> 3) % HANDS === k) { for (let x = 0; x < D.PW; x++) a[r * D.PW + x] = D.deepDot(x, y); r++; }
      out[far ? 'far' : 'near'] = Buffer.from(a).toString('base64');
    }
    out.night = A.NIGHT; out.day = A.DAY;
    if (place.sky) (out.cloud = A.CLOUD), (out.cloud_day = A.CLOUD_DAY);
  } else {
    const laid = place.lay(name), blocks = A.blocks(B), cut = new Cut();
    if (!again) out.blocks = [];
    // (dealt out one after another, so that each hand has near ones and far ones)
    blocks.forEach(([bx, by], n) => {
      if (again || n % HANDS !== k) return;
      const g = new Uint8Array(B * B);
      let any = false;
      for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
        const X = bx * B + x, Y = by * B + y, o = A.look(X, Y, false);
        if (!o.c) continue;
        if (o.stand) { cut.put(o.id, o.d, X, Y, o.c, o.tag); g[y * B + x] = A.look(X, Y, true).c; } else g[y * B + x] = o.c;
        any = true;
      }
      if (any) out.blocks.push({ x: bx * B, y: by * B, c: Buffer.from(g).toString('base64') });
    });
    if (!again) out.pieces = told(cut.out());
    out.movers = [];
    laid.movers.forEach((m, n) => {
      if (n % HANDS !== k) return;
      const steps = m.steps.map((things) => {
        const c = new Cut();
        if (m.well) {
          const w = m.well;
          A.withWell(w, () => { const [x0, y0, x1, y1] = onScreen([w.x0, w.y0, 0, w.x1, w.y1, 0]); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = A.look(x, y, true); if (o.c) c.put(1, 0, x, y, o.c); } });
        } else A.withThings(things!, () => {
          for (const t of things!) { const [x0, y0, x1, y1] = onScreen(t.box); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = A.look(x, y, false); if (o.c) c.put(1, t.d ?? 0, x, y, o.c); } }
        });
        return { stand: !!things?.[0].stand, pics: told(c.out()) };
      });
      out.movers.push({ kind: m.kind, i: m.i, x: m.x, y: m.y, steps });
    });
    if (k === 0) {
      const F = A.W > 500 || place.sea ? 4 : 8, w = A.W * F, h = A.H * F, f = new Uint8Array(w * h);
      // (one byte: 128 the light, 64 water, the rest how warm)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = A.floorAt((x + 0.5) / F, (y + 0.5) / F); f[y * w + x] = (q[0] ? 128 : 0) + (q[2] ? 64 : 0) + Math.round(q[1] * 63); }
      out.floor = { w, h, fine: F, c: Buffer.from(f).toString('base64') };
      out.lamps = A.lampList().filter((l) => !l.dark).map((l) => [l.x, l.y, l.z, l.k].map((v) => Math.round(v * 1000) / 1000));
      out.more = laid.more;
    }
  }
  fs.writeFileSync(`${TMP}/${name}_${k}.json`, JSON.stringify(out));
  process.exit(0);
}
if (args[1] === 'look') {
  const [, , name, x, y, k] = args, cx = Math.round((Number(x) - Number(y)) * 32), cy = Math.round((Number(x) + Number(y)) * 16), w = 1266, h = 584;
  place.lay(name);
  const a = new Uint8Array((w * h) / HANDS + w * 8);
  let r = 0;
  for (let j = 0; j < h; j++) if ((j >> 3) % HANDS === Number(k)) { for (let i = 0; i < w; i++) a[r * w + i] = A.look(cx - 633 + i, cy - 292 + j, false).c; r++; }
  fs.writeFileSync(`${TMP}/look_${k}`, a);
  fs.writeFileSync(`${TMP}/look_tones`, JSON.stringify([A.NIGHT, A.DAY]));
  process.exit(0);
}
const hands = (...a: string[]): Promise<void> => Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => {
  spawn(process.execPath, ['--max-old-space-size=3000', '--import', 'tsx', 'tools/godot_solid.ts', args[0], ...a, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${a} ${k}`)) : ok()));
}))).then(() => {});
const at = args.find((q) => q.startsWith('--at='));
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
  for (const name of names.length ? names : ['deep', ...place.layings]) {
    const t = Date.now();
    if (!args.includes('--pack')) await hands('hand', name); // (--pack: what was baked last, packed again)
    console.log(execFileSync('python3', ['tools/godot_solid_pack.py', TMP, name, place.out, JSON.stringify(place.layings)]).toString().trim(), `${((Date.now() - t) / 1000).toFixed(0)} s`);
  }
}
