// THE PORTAL BAKED FOR GODOT (src/art/portal_anew.ts makes it, godot/scripts/portal.gd draws it): godot/assets/portal/<town>.solid: what lies over that town's own picture
//   where the portal stands, the wheel at each step of its turn, the tongue; godot/assets/portal/shared.solid: the light in it, the places seen in it, the colours of its light.
//   Every picture two bytes a dot. 1: its number in the town's own colours (254 a cut in a stone, dark; 253 one in a black stone). 2: how strongly the wheel's light falls on it (0 to 7),
//   and times 8, on the wheel: whose stone it is (31 none), on the ground: how far along the line of light it lies (1 to 31; 0 not of it).
//   npx tsx tools/godot_portal.ts hall | camp | rim | shared | greats          (WS_EVERY=8 before it: only every eighth step of the turn, for a look)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { TOWNS } from './portal_towns';
import * as A from '../src/art/solid/world';
import * as P from '../src/art/portal_anew';
import { EMBER } from '../src/art/town_things';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', OUT = 'godot/assets/portal', HANDS = 4, EVERY = Number(process.env.WS_EVERY ?? 1);
const args = process.argv.slice(2), town = args[0];
/** Which hand paints a row of dots. */
const comb = (y: number): number => ((y >> 3) + 4000) % HANDS;
type Pic = { key: string; x: number; y: number; w: number; h: number; d?: number; b: Buffer };
/** Dots put together into the smallest picture that holds them. */
class Dots {
  p: number[] = []; x0 = 1e9; y0 = 1e9; x1 = -1e9; y1 = -1e9;
  put(x: number, y: number, a: number, b: number): void { this.p.push(x, y, a, b); this.x0 = Math.min(this.x0, x); this.x1 = Math.max(this.x1, x); this.y0 = Math.min(this.y0, y); this.y1 = Math.max(this.y1, y); }
  out(key: string, d?: number): Pic | null {
    if (!this.p.length) return null;
    const w = this.x1 - this.x0 + 1, h = this.y1 - this.y0 + 1, b = Buffer.alloc(w * h * 2);
    for (let i = 0; i < this.p.length; i += 4) { const q = ((this.p[i + 1] - this.y0) * w + this.p[i] - this.x0) * 2; b[q] = this.p[i + 2]; b[q + 1] = this.p[i + 3]; }
    return { key, x: this.x0, y: this.y0, w, h, d, b };
  }
}
export function pack(file: string, more: object, pics: Pic[]): void {
  let at = 0;
  const blobs: Buffer[] = [], list = pics.map((p) => { const z = zlib.gzipSync(p.b, { level: 9 }), o = { key: p.key, x: p.x, y: p.y, w: p.w, h: p.h, d: p.d, at, n: z.length, whole: p.b.length }; blobs.push(z); at += z.length; return o; });
  const raw = Buffer.from(JSON.stringify({ ...more, pics: list })), head = zlib.gzipSync(raw, { level: 9 }), h = Buffer.alloc(12);
  h.write('PRTL', 0, 'latin1'); h.writeUInt32LE(head.length, 4); h.writeUInt32LE(raw.length, 8);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${file}.solid`, Buffer.concat([h, head, ...blobs]));
  console.log(file, pics.length, 'pictures,', (at / 1024).toFixed(0), 'KB; laid open', (pics.reduce((s, p) => s + p.b.length, 0) / 1048576).toFixed(1), 'MB');
}

if (args[1] === 'hand') {
  const k = Number(args[2]), T = TOWNS[town], at = T.at, pics: Pic[] = [];
  const [X0, Y0, X1, Y1] = T.box, w = X1 - X0, rows: number[] = [];
  for (let y = Y0; y < Y1; y++) if (comb(y) === k) rows.push(y);
  // (the place as it is, then with the portal in it, dot by dot: its ground, what stands and whose it is, how the light falls on both, the mouth)
  const both = [false, true].map((on) => {
    T.lay(on);
    if (on) A.stood(P.gather(() => P.well(at)));
    const n = w * rows.length, g = new Uint8Array(n), s = new Uint8Array(n), gl = new Uint8Array(n), sl = new Uint8Array(n), id = new Int32Array(n), d = new Float32Array(n), m = new Uint16Array(n);
    rows.forEach((y, r) => { for (let i = 0; i < w; i++) {
      // (as tools/godot_solid.ts reads a dot: what is seen; and where that stands, the ground behind it too)
      const x = X0 + i, c = r * w + i, light = (): number => {
        if (A.AT.y < -8) return 0;
        if (A.AT.flat && A.AT.what === 1 && T.line) { const [t, e] = P.lineAt(A.AT.x, A.AT.y); if (e < 0.075) return (1 + Math.min(29, Math.floor(t * 30))) * 8 + (e < 0.017 ? 7 : e < 0.034 ? 5 : 2); }
        return P.strength(at);
      };
      P.LIT.well = false; A.AT.y = -9;
      let q = A.look(x, y, false);
      if (q.stand) {
        s[c] = q.c; id[c] = q.id; d[c] = q.d;
        if (on && A.AT.y > -9 && !q.tag) sl[c] = P.strength(at);
        P.LIT.well = false; A.AT.y = -9;
        q = A.look(x, y, true);
      }
      g[c] = q.c;
      if (on && P.LIT.well) m[c] = Math.round((P.LIT.u + 1.2) * 100) * 256 + Math.round((P.LIT.v + 1.2) * 100); else if (on && q.c) gl[c] = light();
    } });
    return { g, s, gl, sl, id, d, m };
  });
  const b64 = (q: { buffer: ArrayBufferLike }): string => Buffer.from(q.buffer as ArrayBuffer).toString('base64'), combs = both.map((q) => Object.fromEntries(Object.entries(q).map(([k, v]) => [k, b64(v as any)])));
  // THE WHEEL, step by step: the place as it stands hides what it hides
  const [cx, cy] = [Math.round((at.x - at.y) * 32), Math.round((at.x + at.y) * 16)], box = [cx - 110, cy - 232, cx + 118, cy + 60];
  const step = (key: string, things: () => void, told: boolean): void => {
    A.withThings(P.gather(things), () => {
      const D = new Dots();
      for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
        P.TOLD.stone = 31; P.TOLD.cut = 0; A.AT.y = -9;
        const o = A.look(x, y, false); if (!o.c) continue;
        if (!told) { D.put(x, y, o.c, 31 * 8 + (A.AT.y > -9 ? P.strength(at) : 1)); continue; }
        const cut = P.TOLD.cut && P.TOLD.stone < P.STONES;
        D.put(x, y, cut ? (P.isBlack(P.TOLD.stone) ? 253 : 254) : o.c, P.TOLD.stone * 8 + P.strength(at, true));
      }
      const p = D.out(key); if (p) pics.push(p);
    });
  };
  for (let n = 0; n < P.STEPS; n += EVERY) if ((n / EVERY) % HANDS === k) { const turn = (n / P.STEPS) * Math.PI * 2; step(`turn${n}`, () => { P.wheel(at, turn); if (T.rolls) { P.roller(at, -1, turn); P.roller(at, 1, turn); } }, true); }
  P.TONGUE.forEach((q, n) => { if (n % HANDS === k) step(`tongue${n}`, () => P.tongue(at, T.beam(), q), false); });
  P.SWINGS.forEach((q, n) => { if (n % HANDS === k) step(`swing${n}`, () => P.tongue(at, T.beam(), 0, q), false); });
  fs.writeFileSync(`${TMP}/portal_${town}_${k}.json`, JSON.stringify({ pics: pics.map((p) => ({ ...p, b: p.b.toString('base64') })), combs, rows: A.rowsNow() }));
  process.exit(0);
}
if (town === 'shared') {
  await import('./portal_shared').then((m) => m.bake(pack));
} else if (town === 'greats') {
  await import('./portal_greats').then((m) => m.bake(pack));
} else {
  const self = process.argv[1].endsWith('.ts') ? ['--import', 'tsx', process.argv[1]] : [process.argv[1]];
  await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [...self, town, 'hand', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${town} ${k}`)) : ok())); })));
  const H = Array.from({ length: HANDS }, (_, k) => JSON.parse(fs.readFileSync(`${TMP}/portal_${town}_${k}.json`, 'utf8'))), all: Pic[] = H.flatMap((h) => h.pics.map((p: any) => ({ ...p, b: Buffer.from(p.b, 'base64') })));
  const T = TOWNS[town], [X0, Y0, X1, Y1] = T.box, w = X1 - X0, h = Y1 - Y0, n = w * h;
  type Whole = { g: Uint8Array; s: Uint8Array; gl: Uint8Array; sl: Uint8Array; id: Int32Array; d: Float32Array; m: Uint16Array };
  const [a, b] = [0, 1].map((z) => {
    const o: any = { g: new Uint8Array(n), s: new Uint8Array(n), gl: new Uint8Array(n), sl: new Uint8Array(n), id: new Int32Array(n), d: new Float32Array(n), m: new Uint16Array(n) };
    H.forEach((q, k) => { for (const f of Object.keys(o)) { const raw = Buffer.from(q.combs[z][f], 'base64'), v = new o[f].constructor(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)); let r = 0; for (let y = Y0; y < Y1; y++) if (comb(y) === k) { o[f].set(v.subarray(r * w, r * w + w), (y - Y0) * w); r++; } } });
    return o as Whole;
  });
  // WHAT STANDS THERE NO MORE: a thing of the town's own that the new one has not, in the same box and as deep: its piece's box on the screen is told, godot puts it by
  const things = [false, true].map((on) => { T.lay(on); return A.objsNow().filter((q) => q.stand && !q.ghost).map((q) => ({ id: q.id, d: q.d, box: [q.x0, q.y0, q.z0, q.x1, q.y1, q.z1].join() })); });
  const kept = new Set(things[1].map((q) => `${q.d} ${q.box}`)), gone = new Set(things[0].filter((q) => !kept.has(`${q.d} ${q.box}`)).map((q) => q.id)), told: number[][] = [], M = new Map<number, number[]>();
  for (let c = 0; c < n; c++) if (gone.has(a.id[c] % 1e6)) { const x = X0 + (c % w), y = Y0 + Math.floor(c / w), e = M.get(a.id[c]); if (!e) M.set(a.id[c], [x, y, x, y, Math.round(a.d[c] * 1000) / 1000]); else (e[0] = Math.min(e[0], x)), (e[1] = Math.min(e[1], y)), (e[2] = Math.max(e[2], x)), (e[3] = Math.max(e[3], y)); }
  for (const e of M.values()) told.push(e);
  for (let c = 0; c < n; c++) if (gone.has(a.id[c] % 1e6)) a.s[c] = 0;
  const R: number[][] = H[0].rows, burns = new Set(R.flatMap((q) => (q[3] !== q[0] ? [q[3], q[4]] : []))), ringRow = (v: number): boolean => burns.has(v - ((v - 1) % 9));
  // (where a lamp's or a fire's own light lies the wheel's takes hold less; what burns by itself takes none)
  const lessOn = R.map((q) => (q[1] !== q[0] ? [q[1], q[2]] : [])), lone = R[EMBER][0], less = (v: number, g: number): number => { if (g > 7) return g; const at = v - ((v - 1) % 9); return at === lone ? 0 : Math.max(0, g - (lessOn.some((q) => q[1] === at) ? 2 : lessOn.some((q) => q[0] === at) ? 1 : 0)); };
  for (let c = 0; c < n; c++) (b.gl[c] = less(b.g[c], b.gl[c])), (b.sl[c] = less(b.s[c], b.sl[c]));
  const ground = new Dots(), mouth = new Dots(), stand = new Map<number, Dots>(), deep = new Map<number, number>();
  for (let c = 0; c < n; c++) {
    const x = X0 + (c % w), y = Y0 + Math.floor(c / w), v = b.g[c], s = b.s[c];
    if (b.m[c]) mouth.put(x, y, b.m[c] >> 8, b.m[c] & 255);
    else if (v && !(v === a.g[c] && (!b.gl[c] || ringRow(v)))) ground.put(x, y, v, b.gl[c]);
    if (s && !(s === a.s[c] && (!b.sl[c] || ringRow(s)))) { let D = stand.get(b.id[c]); if (!D) stand.set(b.id[c], (D = new Dots())); D.put(x, y, s, b.sl[c]); deep.set(b.id[c], b.d[c]); }
  }
  const pics = [ground.out('ground')!, mouth.out('mouth')!, ...[...stand].map(([id, D]) => D.out(`stand${id}`, deep.get(id))!), ...all];
  console.log(told.length, 'pieces of the town put by:', told.map((q) => q.join(' ')).join(' | '));
  pack(town, { steps: P.STEPS, every: EVERY, at: [T.at.x, T.at.y, T.at.z], places: P.PLACE_OF, gone: told, from: T.from ?? null }, pics);
}
