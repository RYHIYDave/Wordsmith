// THE KING'S TOMB ANEW baked for Godot (art/king_tomb.ts; read by godot/scripts/prison_anew.gd): godot/assets/prison_anew/
//   <view>_g.png      the ground and all that can never hide him, a number a dot (0: the deep is seen there)
//   <view>_s.png      what stands: its pieces on one sheet, numbers too; <view>.json: where each goes and how deep it sorts
//   <view>_f.png      how the floor is lit, 8 to a tile: red the moon, green a torch's warmth, blue water
//   deep_near.png, deep_far.png   what goes on beyond and below, each laid end to end
//   tones.png         the colours the numbers stand for
//   npx tsx tools/godot_king_tomb.ts [view ...] [--look]   (--look: also one flat picture of each view, to look at)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import * as T from '../src/art/king_tomb';
import { VIEWS, layTomb } from './godot_king_tomb_views';
import * as D from '../src/art/king_tomb_deep';
import * as YD from '../src/art/yard_deep';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/prison_anew';
const TMP = process.env.WS_TMP ?? 'node_modules/.cache/king_tomb';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
const args = process.argv.slice(2);
const HANDS = 4;
D.setRows(T.rowOf(T.MIST), T.rowOf(T.WATER));
/** A picture of numbers: the number is its red, its green and its blue. */
const numbers = (f: string, w: number, h: number, a: Uint8Array): void => {
  const d = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) (d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = a[i]), (d[i * 4 + 3] = 255);
  fs.writeFileSync(f, encodePng(w, h, d));
};
const rectOf = (v: (typeof VIEWS)[string]): [number, number, number, number] => {
  const cx = Math.round((v.x - v.y) * 32), cy = Math.round((v.x + v.y) * 16);
  return [cx - 688, cy - 344, 1376, 672];
};

if (args[0] === 'part') {
  const name = args[1], k = Number(args[2]);
  if (name === 'yard_deep' || name === 'yard_clouds') {
    if (name === 'yard_deep') YD.lay();
    const [w, h, f] = name === 'yard_deep' ? [YD.PW, YD.PH, YD.dot] : [YD.CW, YD.CH, (x: number, y: number) => Math.round(YD.cloud(x, y) * 255)];
    const rows: number[] = [];
    for (let y = 0; y < h; y++) if ((y >> 3) % HANDS === k) rows.push(y);
    const a = new Uint8Array(rows.length * w);
    rows.forEach((y, r) => { for (let x = 0; x < w; x++) a[r * w + x] = f(x, y); });
    fs.writeFileSync(`${TMP}/${name}_${k}`, deflateSync(a, { level: 1 }));
  } else if (name.startsWith('deep')) {
    const far = name === 'deep_far';
    D.layDeep(far);
    const rows: number[] = [];
    for (let y = 0; y < D.PH; y++) if ((y >> 3) % HANDS === k) rows.push(y);
    const a = new Uint8Array(rows.length * D.PW);
    rows.forEach((y, r) => { for (let x = 0; x < D.PW; x++) a[r * D.PW + x] = D.deepDot(x, y); });
    fs.writeFileSync(`${TMP}/${name}_${k}`, deflateSync(a, { level: 1 }));
  } else {
    const v = VIEWS[name], [X, Y, w, h] = rectOf(v);
    layTomb(name);
    const rows: number[] = [];
    for (let y = 0; y < h; y++) if ((y >> 3) % HANDS === k) rows.push(y);
    const g = new Uint8Array(rows.length * w), s = new Uint8Array(rows.length * w), id = new Int32Array(rows.length * w), d = new Float32Array(rows.length * w);
    rows.forEach((y, r) => {
      for (let x = 0; x < w; x++) {
        const q = r * w + x, o = T.look(X + x, Y + y, false);
        if (o.stand && o.c) {
          s[q] = o.c; id[q] = o.id; d[q] = o.d;
          g[q] = T.look(X + x, Y + y, true).c;
        } else g[q] = o.c;
      }
    });
    fs.writeFileSync(`${TMP}/${name}_${k}`, deflateSync(Buffer.concat([g, s, Buffer.from(id.buffer), Buffer.from(d.buffer)]), { level: 1 }));
  }
  process.exit(0);
}

const run = (name: string): Promise<void> =>
  Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => {
    spawn(process.execPath, ['--import', 'tsx', 'tools/godot_king_tomb.ts', 'part', name, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${name} ${k}`)) : ok()));
  }))).then(() => {});
const each = (h: number, k: number): number[] => Array.from({ length: h }, (_, y) => y).filter((y) => (y >> 3) % HANDS === k);

const names = args.filter((a) => !a.startsWith('--'));
const tones = (f: string, rows = 1): void => {
  const p = new Uint8Array(256 * 4 * rows);
  [T.COLOURS, T.CLOUDED].slice(0, rows).forEach((L, r) => L.forEach((c, i) => p.set([...c, i ? 255 : 0], (r * 256 + i) * 4)));
  fs.writeFileSync(`${OUT}/${f}.png`, encodePng(256, rows, p));
};
tones('tones');
for (const name of names.length ? names : [...Object.keys(VIEWS), 'deep_near', 'deep_far']) {
  const t0 = Date.now();
  await run(name);
  if (name === 'yard_deep' || name === 'yard_clouds') {
    const [w, h] = name === 'yard_deep' ? [YD.PW, YD.PH] : [YD.CW, YD.CH], a = new Uint8Array(w * h);
    for (let k = 0; k < HANDS; k++) { const b = inflateSync(fs.readFileSync(`${TMP}/${name}_${k}`)); each(h, k).forEach((y, r) => a.set(b.subarray(r * w, (r + 1) * w), y * w)); }
    numbers(`${OUT}/${name}.png`, w, h, a);
    if (name === 'yard_deep') {
      const p = new Uint8Array(256 * 4);
      YD.COLOURS.forEach((c, i) => p.set([...c, i ? 255 : 0], i * 4));
      fs.writeFileSync(`${OUT}/yard_deep_tones.png`, encodePng(256, 1, p));
      if (args.includes('--look')) { const d = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) d.set([...YD.COLOURS[a[i]], 255], i * 4); fs.writeFileSync(`${TMP}/${name}.png`, encodePng(w, h, d)); }
    }
    console.log(name, ((Date.now() - t0) / 1000).toFixed(1), 's', YD.SKY);
    continue;
  }
  if (name.startsWith('deep')) {
    const a = new Uint8Array(D.PW * D.PH);
    for (let k = 0; k < HANDS; k++) { const b = inflateSync(fs.readFileSync(`${TMP}/${name}_${k}`)); each(D.PH, k).forEach((y, r) => a.set(b.subarray(r * D.PW, (r + 1) * D.PW), y * D.PW)); }
    numbers(`${OUT}/${name}.png`, D.PW, D.PH, a);
    if (args.includes('--look')) flat(`${TMP}/${name}.png`, D.PW, D.PH, [a]);
  } else {
    const [X, Y, w, h] = rectOf(VIEWS[name]), n = w * h;
    const g = new Uint8Array(n), s = new Uint8Array(n), id = new Int32Array(n), d = new Float32Array(n);
    for (let k = 0; k < HANDS; k++) {
      const b = inflateSync(fs.readFileSync(`${TMP}/${name}_${k}`)), R = each(h, k), m = R.length * w, bytes = new Uint8Array(b).buffer;
      const i0 = new Int32Array(bytes.slice(m * 2, m * 6)), d0 = new Float32Array(bytes.slice(m * 6, m * 10));
      R.forEach((y, r) => { g.set(b.subarray(r * w, (r + 1) * w), y * w); s.set(b.subarray(m + r * w, m + (r + 1) * w), y * w); id.set(i0.subarray(r * w, (r + 1) * w), y * w); d.set(d0.subarray(r * w, (r + 1) * w), y * w); });
    }
    numbers(`${OUT}/${name}_g.png`, w, h, g);
    // the pieces that stand, each cut out
    const P = new Map<number, { d: number; x0: number; y0: number; x1: number; y1: number }>();
    for (let i = 0; i < n; i++) if (id[i]) {
      const x = i % w, y = (i / w) | 0;
      let p = P.get(id[i]);
      if (!p) P.set(id[i], (p = { d: d[i], x0: x, y0: y, x1: x, y1: y }));
      p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y1 = y;
    }
    const L = [...P].sort((a, b) => b[1].y1 - b[1].y0 - (a[1].y1 - a[1].y0)), SW = 1024;
    let x = 0, y = 0, row = 0;
    const where = L.map(([k, p]) => { const pw = p.x1 - p.x0 + 1, ph = p.y1 - p.y0 + 1; if (x + pw > SW) (x = 0), (y += row + 1), (row = 0); const at = [x, y]; x += pw + 1; row = Math.max(row, ph); return { k, p, pw, ph, at }; });
    const sh = new Uint8Array(SW * (y + row + 1));
    for (const q of where) for (let b = 0; b < q.ph; b++) for (let a = 0; a < q.pw; a++) { const i = (q.p.y0 + b) * w + q.p.x0 + a; if (id[i] === q.k) sh[(q.at[1] + b) * SW + q.at[0] + a] = s[i]; }
    numbers(`${OUT}/${name}_s.png`, SW, y + row + 1, sh);
    // how the floor is lit
    layTomb(name);
    const v = VIEWS[name], fx = Math.floor(v.x) - 24, fy = Math.floor(v.y) - 24, F = 48 * 8, fl = new Uint8Array(F * F * 4);
    for (let b = 0; b < F; b++) for (let a = 0; a < F; a++) { const q = T.floorAt(fx + (a + 0.5) / 8, fy + (b + 0.5) / 8); fl.set([q[0] * 255, q[1] * 255, q[2] * 255, 255], (b * F + a) * 4); }
    fs.writeFileSync(`${OUT}/${name}_f.png`, encodePng(F, F, fl));
    fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ x: X, y: Y, w, h, hero: [v.x, v.y], floor: [fx, fy, F], pieces: where.map((q) => [q.at[0], q.at[1], q.pw, q.ph, X + q.p.x0, Y + q.p.y0, Math.round(q.p.d * 1000) / 1000]), ways: T.marks, lamps: T.lampList().filter((l) => !l.dark && Math.abs(l.x - v.x) < 26 && Math.abs(l.y - v.y) < 26).map((l) => [l.x, l.y, l.z, l.k]) }));
    if (name.startsWith('yard')) tones('yard_tones', 2);
    if (args.includes('--look')) flat(`${TMP}/${name}.png`, w, h, [g, s]);
  }
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1), 's');
}
function flat(f: string, w: number, h: number, L: Uint8Array[]): void {
  const d = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { let c = 0; for (const a of L) if (a[i]) c = a[i]; const k = c ? T.COLOURS[c] : [90, 0, 90]; d.set([k[0], k[1], k[2], 255], i * 4); }
  fs.writeFileSync(f, encodePng(w, h, d));
}
