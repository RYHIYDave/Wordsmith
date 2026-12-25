// THE PORTAL BAKED FOR GODOT (src/art/portal_anew.ts makes it, godot/scripts/portal.gd draws it): godot/assets/portal/<town>.solid: what lies over that town's own picture
//   where the portal stands, the wheel at each step of its turn, the tongue; godot/assets/portal/shared.solid: the light in it, the places seen in it, the colours of its light.
//   Every picture two bytes a dot. 1: its number in the town's own colours (254 a cut in a stone, dark; 253 one in a black stone). 2: how strongly the wheel's light falls on it (0 to 7),
//   and times 8, on the wheel: whose stone it is (31 none), on the ground: how far along the line of light it lies (1 to 31; 0 not of it).
//   npx tsx tools/godot_portal.ts hall | shared [places' pictures dir]          (WS_EVERY=8 before it: only every eighth step of the turn, for a look)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as A from '../src/art/solid/world';
import { jointsAt, layTown, setOverFloor } from '../src/art/town_anew';
import * as P from '../src/art/portal_anew';
import { chalk, setPortal, take } from '../src/art/town_things';
import { TOWNS } from './portal_towns';

const TMP = process.env.WS_TMP ?? 'node_modules/.cache/solid', OUT = 'godot/assets/portal', HANDS = 4, EVERY = Number(process.env.WS_EVERY ?? 1);
const args = process.argv.slice(2), town = args[0];
void [jointsAt, layTown, setOverFloor, chalk, setPortal, take];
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
  for (let y = Y0; y < Y1; y++) if ((y >> 3) % HANDS === k) rows.push(y);
  const ringRow = (n: number): boolean => { const r = Math.floor((n - 1) / 9); return A.rowsNow().some((q) => q[3] !== q[0] && (r === (q[3] - 1) / 9 || r === (q[4] - 1) / 9)); };
  // (the place as it is, then with the portal in it: what differs, and what the light falls on)
  const both = [false, true].map((on) => {
    T.lay(on);
    if (on) A.stood(P.gather(() => P.well(at)));
    const g = new Uint8Array(w * rows.length), s = new Uint8Array(w * rows.length);
    const gl = new Uint8Array(w * rows.length), sl = new Uint8Array(w * rows.length), own = new Map<number, { d: number; tag: number; p: number[] }>(), wells: number[] = [];
    rows.forEach((y, r) => { for (let i = 0; i < w; i++) {
      const x = X0 + i, c = r * w + i;
      P.LIT.well = false; A.AT.y = -9;
      const o = A.look(x, y, true); g[c] = o.c;
      if (on && P.LIT.well) { g[c] = 0; wells.push(x, y, Math.round((P.LIT.u + 1.2) * 100), Math.round((P.LIT.v + 1.2) * 100)); } else if (on && o.c) {
        gl[c] = A.AT.y > -9 ? P.strength(at) : 0;
        if (A.AT.flat && A.AT.what === 1 && T.line) { const [t, e] = P.lineAt(A.AT.x, A.AT.y); if (e < 0.075) gl[c] = (1 + Math.min(30, Math.floor(t * 31))) * 8 + (e < 0.017 ? 7 : e < 0.034 ? 5 : 2); }
      }
      A.AT.y = -9;
      const q = A.look(x, y, false);
      if (!q.stand) continue;
      s[c] = q.c;
      if (on) { sl[c] = A.AT.y > -9 && !q.tag ? P.strength(at) : 0; let e = own.get(q.id); if (!e) own.set(q.id, (e = { d: q.d, tag: q.tag, p: [] })); e.p.push(x, y, c); }
    } });
    return { g, s, gl, sl, own, wells };
  });
  const [a, b] = both, ground = new Dots();
  rows.forEach((y, r) => { for (let i = 0; i < w; i++) { const c = r * w + i, n = b.g[c]; if (!n || (n === a.g[c] && !b.gl[c]) || (n === a.g[c] && ringRow(n))) continue; ground.put(X0 + i, y, n, b.gl[c]); } });
  const gp = ground.out(`ground${k}`); if (gp) pics.push(gp);
  for (const [id, e] of b.own) {
    const D = new Dots();
    for (let i = 0; i < e.p.length; i += 3) { const c = e.p[i + 2], n = b.s[c]; if (n === a.s[c] && (!b.sl[c] || ringRow(n))) continue; D.put(e.p[i], e.p[i + 1], n, b.sl[c]); }
    const p = D.out(`stand${id}`, e.d); if (p) pics.push(p);
  }
  // THE WHEEL, step by step: the place as it stands hides what it hides
  const [cx, cy] = [Math.round((at.x - at.y) * 32), Math.round((at.x + at.y) * 16)], box = [cx - 110, cy - 232, cx + 118, cy + 60];
  const step = (key: string, things: () => void, told: boolean): void => {
    A.withThings(P.gather(things), () => {
      const D = new Dots();
      for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
        P.TOLD.stone = 31; P.TOLD.cut = 0; A.AT.y = -9;
        const o = A.look(x, y, false); if (!o.c) continue;
        if (!told) { D.put(x, y, o.c, 31 * 8 + (A.AT.y > -9 ? P.strength(at) : 1)); continue; }
        const cut = P.TOLD.cut && P.TOLD.stone < 20;
        D.put(x, y, cut ? (P.isBlack(P.TOLD.stone) ? 253 : 254) : o.c, P.TOLD.stone * 8 + P.strength(at, true));
      }
      const p = D.out(key); if (p) pics.push(p);
    });
  };
  for (let n = 0; n < P.STEPS; n += EVERY) if ((n / EVERY) % HANDS === k) { const turn = (n / P.STEPS) * Math.PI * 2; step(`turn${n}`, () => { P.wheel(at, turn); P.roller(at, -1, turn); P.roller(at, 1, turn); }, true); }
  P.TONGUE.forEach((q, n) => { if (n % HANDS === k) step(`tongue${n}`, () => P.tongue(at, T.beam(), q), false); });
  fs.writeFileSync(`${TMP}/portal_${town}_${k}.json`, JSON.stringify({ pics: pics.map((p) => ({ ...p, b: p.b.toString('base64') })), wells: b.wells, night: A.NIGHT, day: A.DAY }));
  process.exit(0);
}
if (town === 'shared') {
  await import('./portal_shared').then((m) => m.bake(pack, args[1]));
} else {
  const self = process.argv[1].endsWith('.ts') ? ['--import', 'tsx', process.argv[1]] : [process.argv[1]];
  await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, [...self, town, 'hand', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${town} ${k}`)) : ok())); })));
  const H = Array.from({ length: HANDS }, (_, k) => JSON.parse(fs.readFileSync(`${TMP}/portal_${town}_${k}.json`, 'utf8'))), all: Pic[] = H.flatMap((h) => h.pics.map((p: any) => ({ ...p, b: Buffer.from(p.b, 'base64') })));
  // (the ground's four combs put together; the pieces' too)
  const by = new Map<string, Pic[]>();
  for (const p of all) { const key = p.key.startsWith('ground') ? 'ground' : p.key; by.set(key, [...(by.get(key) ?? []), p]); }
  const pics = [...by].map(([key, L]) => { const D = new Dots(); for (const p of L) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const q = (y * p.w + x) * 2; if (p.b[q]) D.put(p.x + x, p.y + y, p.b[q], p.b[q + 1]); } return D.out(key, L[0].d)!; });
  // (where the light in it is seen: each dot's place in its mouth)
  const M = new Dots(); for (const h of H) for (let i = 0; i < h.wells.length; i += 4) M.put(h.wells[i], h.wells[i + 1], h.wells[i + 2], h.wells[i + 3]);
  pics.push(M.out('mouth')!);
  const T = TOWNS[town];
  pack(town, { steps: P.STEPS, every: EVERY, at: [T.at.x, T.at.y, T.at.z], places: P.PLACE_OF }, pics);
}
