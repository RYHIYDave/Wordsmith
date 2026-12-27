// THE CLERIC DRAWN LARGE, BAKED FOR THE GAME: one byte a dot, laid out as godot/scripts/heroes/six_art.gd reads a hero (sheets, frames, parts, keys; `lists` by their names; `inks`).
//    npx tsx tools/first/cleric_bake.ts paint <side 0-7> <scratch dir>        npx tsx tools/first/cleric_bake.ts join <scratch dir>        (tools/first/cleric_bake.sh: all of it)
// What flies from a blow is in her own pictures, cut behind and before her dot by dot. A picture is as large as what is on it.
// @ts-ignore
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { CF_FLAIL } from '../../src/art/first/cleric_bones';
import { layBlow } from '../../src/art/first/cleric_fx';
import { Form, camera, paint } from '../../src/art/first/cleric_paint';
import { FR } from '../../src/art/first/cleric_moves';
import { LISTS, SPIN, figure, poseIn } from './cleric_figure';
import type { Of } from './cleric_figure';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: any;
const SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, DIR = 'godot/assets/first/cleric/', GROUP = process.env.GROUP ?? 'cleric_anew', C = { w: 560, h: 440, ax: 280, ay: 290 };
interface Pic { k: string; w: number; h: number; ax: number; ay: number; tip: [number, number]; far: number; d: string }
const [mode, a1, a2] = process.argv.slice(2), WANT = [...new Map(Object.values(LISTS).flatMap((l) => l.of).map((k) => [k.join(':'), k])).values()], argb = (r: number, g: number, b: number, a = 255): number => ((a << 24) | (r << 16) | (g << 8) | b) >>> 0;
if (mode === 'paint') {
  const side = SIDES[Number(a1)], cam = camera(SPIN[side], C.ax, C.ay, C.w, C.h), colours: number[] = [], at = new Map<number, number>(), pics: Pic[] = [], W = C.w, H = C.h;
  for (const [mv, f] of WANT) {
    const p = poseIn(mv, f), him = figure(mv, f, side, cam), d = him.px.d, on = (k: number): boolean => him.part[k] >= 0;
    // (the friend's edge of light, one dot, over a dark floor's tone)
    const own = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) own[k] = d[k * 4 + 3] ? 1 : 0;
    void on;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!own[k] && (own[k - 1] || own[k + 1] || own[k - W] || own[k + W])) d.set([0x1f, 0x7f, 0x92, 255], k * 4); }
    if (mv.startsWith('tap')) { const fm = new Form(); layBlow(fm, mv, f, cam.eye); const fx = paint(fm, cam, { rim: null }); for (let k = 0; k < W * H; k++) if (fx.part[k] >= 0 && !(own[k] && fx.z[k] < him.z[k] - 1)) d.set(fx.px.d.subarray(k * 4, k * 4 + 4), k * 4); }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 < 2 || y0 < 2 || x1 > W - 3 || y1 > H - 3) console.log(`CUT OFF BY ITS CANVAS: ${mv} ${side} ${f}: ${x0} ${y0} ${x1} ${y1}`);
    // (on a grid of four dots round her foot, so that many pictures share one part)
    x0 -= (((x0 - C.ax) % 4) + 4) % 4; y0 -= (((y0 - C.ay) % 4) + 4) % 4;
    const w = Math.ceil((x1 - x0 + 1) / 4) * 4, h = Math.ceil((y1 - y0 + 1) / 4) * 4, o = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = ((y + y0) * W + x + x0) * 4; if (x + x0 >= W || y + y0 >= H || !d[q + 3]) continue; const c = argb(d[q], d[q + 1], d[q + 2]); let n = at.get(c); if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); } o[y * w + x] = n + 1; }
    const [ix, iy] = cam.at(p.iron);
    pics.push({ k: `${mv}:${f}`, w, h, ax: C.ax - x0, ay: C.ay - y0, tip: [Math.round((ix - C.ax) * 5) / 10, Math.round((iy - C.ay) * 5) / 10], far: cam.near([p.iron[0], p.iron[1], 0]) >= cam.near([p.s.pelvis[0], p.s.pelvis[1], 0]) ? 0 : 1, d: Buffer.from(o.buffer).toString('base64') });
  }
  mkdirSync(a2, { recursive: true });
  writeFileSync(`${a2}/${a1}.json.gz`, gzipSync(JSON.stringify({ colours, pics })));
  console.log(`${side}: ${pics.length} pictures, ${colours.length} colours`);
} else {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${s}.json.gz`)).toString()) as { colours: number[]; pics: Pic[] });
  const seen = new Map<number, number>(), rgb = (c: number): number[] => [(c >>> 16) & 255, (c >>> 8) & 255, c & 255], lum = (c: number): number => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
  for (const sd of sides) for (const p of sd.pics) { const b = Buffer.from(p.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2); for (const n of v) if (n) seen.set(sd.colours[n - 1], (seen.get(sd.colours[n - 1]) ?? 0) + 1); }
  // (254 colours at the most: the least seen go to their nearest)
  const by = [...seen.keys()].sort((a, b) => (seen.get(b) as number) - (seen.get(a) as number)), cols = by.slice(0, 254), to = new Map<number, number>(cols.map((c) => [c, c])), far = (a: number, b: number): number => { const p = rgb(a), q = rgb(b); return 2 * (p[0] - q[0]) ** 2 + 4 * (p[1] - q[1]) ** 2 + 3 * (p[2] - q[2]) ** 2; };
  for (const c of by.slice(254)) to.set(c, cols.reduce((m, q) => (far(q, c) < far(m, c) ? q : m), cols[0]));
  if (by.length > 254) console.log(`${by.length} colours: ${by.length - 254} went to their nearest`);
  const num = new Map<number, number>();
  [...cols].sort((a, b) => lum(a) - lum(b)).reduce((last, c, k) => { const n = Math.min(255 - (cols.length - 1 - k), Math.max(last + 1, Math.round(lum(c)))); num.set(c, n); return n; }, 0);
  const png = (w: number, h: number, d: Uint8Array): any => {
    const pack = (f: number): any => { const L = w + 1, raw = Buffer.alloc(L * h); for (let y = 0; y < h; y++) { raw[y * L] = f; for (let x = 0; x < w; x++) raw[y * L + 1 + x] = (d[y * w + x] - (f === 2 && y ? d[(y - 1) * w + x] : 0)) & 255; } return deflateSync(raw, { level: 9, memLevel: 9 }); };
    const body = [pack(0), pack(2)].sort((a, b) => a.length - b.length)[0], part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
  };
  mkdirSync(DIR, { recursive: true });
  for (const f of readdirSync(DIR) as string[]) if (new RegExp(`^${GROUP}-\\d+\\.png$`).test(f)) unlinkSync(DIR + f);
  const names = Object.keys(LISTS), parts: object[] = [], frames: number[][] = [], sheets: string[] = [], partAt = new Map<string, number>(), idx = new Map<string, number>(), keys = [{ cls: 'cleric', place: 'dungeon', vet: false, lens: SIDES.map(() => names.map((n) => LISTS[n].of.length)), at: [] as number[] }];
  const partOf = (p: Pic): number => { const k = [p.w, p.h, p.ax, p.ay].join(), was = partAt.get(k); if (was !== undefined) return was; partAt.set(k, parts.length); parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, aura: { x: p.ax / 2, y: p.ay / 2 - 18, r: 27, color: '#28dcf0', a: 0.2 } }); return parts.length - 1; };
  const all = SIDES.flatMap((_, s) => sides[s].pics.map((p) => ({ s, p }))).sort((a, b) => b.p.h - a.p.h || b.p.w - a.p.w), WIDE = 2048, TALL = 2048;
  let i = 0, bytes = 0, dots = 0;
  while (i < all.length) {
    const here: { s: number; p: Pic; x: number; y: number }[] = [], shelves: { y: number; h: number; x: number }[] = [];
    let y = 0;
    for (; i < all.length; i++) { const { s, p } = all[i]; let sh = shelves.find((q) => q.x + p.w <= WIDE && q.h >= p.h); if (!sh) { if (y + p.h > TALL) break; sh = { y, h: p.h, x: 0 }; shelves.push(sh); y += p.h; } here.push({ s, p, x: sh.x, y: sh.y }); sh.x += p.w; }
    const W = Math.max(...shelves.map((q) => q.x)), sheet = new Uint8Array(W * y), n = sheets.length, file = `${GROUP}-${n}.png`;
    for (const { s, p, x, y: Y } of here) { const rb = Buffer.from(p.d, 'base64'), raw = new Uint16Array(rb.buffer, rb.byteOffset, rb.length / 2), c = sides[s].colours; for (let r = 0; r < p.h; r++) for (let q = 0; q < p.w; q++) { const v = raw[r * p.w + q]; if (v) sheet[(Y + r) * W + x + q] = num.get(to.get(c[v - 1]) as number) as number; } idx.set(`${s}|${p.k}`, frames.length); frames.push([n, x, Y, p.w, p.h, partOf(p)]); }
    const b = png(W, y, sheet); writeFileSync(DIR + file, b); sheets.push(file); bytes += b.length; dots += W * y;
  }
  names.forEach((n, li) => SIDES.forEach((_, s) => LISTS[n].of.forEach((k, j) => keys[0].at.push(s, li, j, idx.get(`${s}|${k.join(':')}`) as number))));
  const pic = (s: number, k: [string, number]): Pic => sides[s].pics.find((p) => p.k === k.join(':')) as Pic;
  const lists = Object.fromEntries(names.map((n, at) => { const l: Of = LISTS[n]; return [n, { at, n: l.of.length, fps: 30, secs: l.of.length / 30, ...(l.hit !== undefined ? { hit: Math.round((l.hit / 30) * 1000) / 1000, hit_picture: l.hit } : {}), ...(l.loop !== undefined ? { loop: l.loop / 30 } : {}), ...(l.stride ? { stride: l.stride } : {}), tip: SIDES.map((_, s) => l.of.map((k) => pic(s, k).tip)), behind: SIDES.map((_, s) => l.of.map((k) => pic(s, k).far).join('')) }]; }));
  const inks = new Array(256).fill('#00000000'); for (const c of cols) inks[num.get(c) as number] = '#' + rgb(c).map((v) => v.toString(16).padStart(2, '0')).join('');
  writeFileSync(`${DIR}${GROUP}.json`, JSON.stringify({ group: GROUP, sheets, frames, parts, keys, names: Object.fromEntries(names.map((n, k) => [n, k])), packs: [], lists, inks }));
  console.log(`${GROUP}: ${frames.length} pictures, ${cols.length} colours, ${sheets.length} sheets, ${(dots / 1048576).toFixed(1)} MB of dots, files ${(bytes / 1048576).toFixed(2)} MB`);
}
void existsSync; void CF_FLAIL; void FR;
