// THE DEMON PAINTED ANEW, ALL HIS LISTS (src/art/demon_anew.ts): the file godot/scripts/baked_hero.gd reads, TWO BYTES A DOT: which colour, and how solid.
//   godot/assets/heroes/demon-anew.json      as every hero's packs, and `inks`: the list of colours, `low` and `hot` (his ring at its least and its
//                                            widest), and `kinds`: for each kind of talon (in the order of their icons) which numbers change, and to what
//   godot/assets/heroes/demon-anew-<list>-<side>.png   grey: each dot the number of its colour; and its own alpha (what draws only his outline,
//                                            a ghost, a silhouette, reads that and needs no list)
// Each of the eight sides truly turned (the light is always from the left: a mirror would turn it).
//   npx tsx tools/demon_anew_bake.ts paint <side 0-7> <dir>   paints one side to <dir> (about four minutes; run four at once)
//   npx tsx tools/demon_anew_bake.ts paint doll <dir>         him standing, a size smaller, for the gear page
//   npx tsx tools/demon_anew_bake.ts join <dir>               lays the eight together
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { DROP_PICTURES, REARS, ROAR_LONG, SHADOW_RUN_ROUND, SHADOW_STAND_LONG, SLASH_WAYS, drawShadowAt, shadowMoves, shadowRoar } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';
import { SLASH_SCENE, burnOutAll, burnOutScene, damningScene, slashScene } from '../src/dev/shadow_fx';
import { DAMN_HIT, RK, SS } from '../src/dev/demon_moves';
import { RIG_CANVAS } from '../src/dev/sculpt_demon_rig';
import { Sculpt } from '../src/dev/sculpt';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import type { Px } from '../src/engine/px';
import { DEMON_ANEW, HOT, KINDS, LOW, PARTS, kindOf } from '../src/art/demon_anew';
import { inkOf } from '../src/art/demon_solid';

const DIR = 'godot/assets/heroes/';
const SIDES: MoreSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
interface One { list: number; i: number; w: number; h: number; ax: number; ay: number; d: string }
interface Side { colours: number[]; pics: One[] }

type Shot = () => { px: Px; ax: number; ay: number };
function listsOf(turn: number): [number, Shot[]][] {
  const all = shadowMoves(), [stand, run, slashL, slashR, drop] = all, W = SLASH_WAYS.length;
  const rears = all.slice(5, 5 + REARS), walkL = all.slice(5 + REARS, 5 + REARS + W), walkR = all.slice(5 + REARS + W, 5 + REARS + 2 * W);
  const [damning, step, , burn, reel, lurch] = all.slice(5 + REARS + 2 * W);
  const it = (m: ShadowMove, t: number): Shot => () => ({ px: drawShadowAt('front', m, t, turn).px, ax: RIG_CANVAS.ax, ay: RIG_CANVAS.ay });
  const scene = (f: () => Px): Shot => () => ({ px: f(), ax: SLASH_SCENE.ax, ay: SLASH_SCENE.ay });
  const round = (long: number, fps: number, at: (t: number) => Shot): Shot[] => Array.from({ length: Math.max(1, Math.round(long * fps)) }, (_, i) => at(i / fps));
  const clip = (t0: number, t1: number, at: (t: number) => Shot): Shot[] => Array.from({ length: Math.max(1, Math.ceil((t1 - t0) * 30 - 1e-6) + 1) }, (_, i) => at(Math.min(t1, t0 + i / 30)));
  const spread = (t0: number, t1: number, n: number, at: (t: number) => Shot): Shot[] => Array.from({ length: n }, (_, i) => at(t0 + ((t1 - t0) * i) / (n - 1)));
  const slash = (m: ShadowMove): Shot[] => clip(0, m.long, (t) => scene(() => slashScene(m, t, 'front', turn)));
  const total = burnOutAll(burn), roar = shadowRoar();
  return [
    [0, round(SHADOW_STAND_LONG, 30, (t) => it(stand, t))],
    [1, Array.from({ length: DROP_PICTURES + 1 }, (_, i) => it(drop, Math.min(drop.long, i / 60)))],
    [2, round(SHADOW_RUN_ROUND, 60, (t) => it(run, t))],
    ...rears.map((r, k): [number, Shot[]] => [6 + k, clip(0, r.long, (t) => it(r, t))]),
    [14, slash(slashL)],
    ...walkL.map((m, k): [number, Shot[]] => [15 + k, slash(m)]),
    [19, slash(slashR)],
    [20, clip(0, damning.long, (t) => scene(() => damningScene(damning, t, 'front', turn)))],
    [39, spread(SS.burst / 30, SS.out / 30, 10, (t) => it(step, t))],
    [45, clip(SS.out / 30, step.long, (t) => it(step, t))],
    [46, clip(0, reel.long, (t) => it(reel, t))],
    [47, clip(0, lurch.long, (t) => it(lurch, t))],
    // (his fall: the sagging of the burning out, no further: heroes/demon.gd `last`)
    [56, spread(0, total, Math.round(total * 30) + 1, (t) => scene(() => burnOutScene(burn, t, 'front', turn))).slice(0, 53)],
    ...walkR.map((m, k): [number, Shot[]] => [125 + k, slash(m)]),
    // (his roar, a list of its own place: `roar`)
    [200, Array.from({ length: Math.round(ROAR_LONG * 15) + 1 }, (_, i) => it(roar, Math.min(ROAR_LONG, i / 15)))],
  ];
}
function png(w: number, h: number, d: Uint8Array, alphas: Uint8Array): Buffer {
  const pack = (f: number): Buffer => {
    const L = w * 2 + 1, raw = Buffer.alloc(L * h);
    for (let y = 0; y < h; y++) {
      raw[y * L] = f;
      for (let x = 0; x < w; x++) {
        const v = d[y * w + x], u = f === 2 && y ? d[(y - 1) * w + x] : 0;
        raw[y * L + 1 + x * 2] = (v - u) & 255;
        raw[y * L + 2 + x * 2] = (alphas[v] - (f === 2 && y ? alphas[u] : 0)) & 255;
      }
    }
    return deflateSync(raw, { level: 9, memLevel: 9 });
  };
  const body = [pack(0), pack(2)].sort((a, b) => a.length - b.length)[0];
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 4;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
}

/**
 * FEWER PICTURES WHERE THE EYE DOES NOT MISS THEM (the limit on what he may weigh): which picture is shown for picture `i` of a list. Every one of a
 * blow, from its wind-up held to its follow-through, is kept; his run thirty a second (its list is sixty); his standing, his getting up out of a blow,
 * his fall: every second. The lists stay as long as they are: a picture is only shown twice.
 */
function shown(list: number, i: number, n: number): number {
  const two = i - (i % 2);
  if (list === 0 || list === 2 || list === 56 || list === 46 || list === 47) return two;
  if (list >= 6 && list <= 13) return i < 3 ? i : i - ((i - 3) % 2);
  if (list === 14 || list === 19 || (list >= 15 && list <= 18) || (list >= 125 && list <= 128)) return i >= SWING[0] && i <= SWING[1] ? i : i < SWING[0] ? two : i - ((i - SWING[1]) % 2);
  if (list === 20) return i >= RIP[0] && i <= RIP[1] ? i : two;
  if (list === 45) return i < 7 ? i : i - ((i - 7) % 2);
  void n;
  return i;
}
/** HE STANDS WITHOUT A SHIMMER: a dot of his standing that is one colour for a picture or two, and before and after that another, the same, stays that other. */
function calm(ps: { w: number; h: number; ax: number; ay: number; px: Uint8Array }[]): void {
  const n = ps.length, at = (k: number, x: number, y: number): number => {
    const p = ps[((k % n) + n) % n], X = x + p.ax, Y = y + p.ay;
    return X < 0 || Y < 0 || X >= p.w || Y >= p.h ? 0 : p.px[Y * p.w + X];
  };
  for (let pass = 0; pass < 3; pass++) ps.forEach((p, k) => {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const c = p.px[y * p.w + x], X = x - p.ax, Y = y - p.ay, a = at(k - 1, X, Y);
      if (a === c) continue;
      for (let far = 1; far <= 3; far++) if (at(k + far, X, Y) === a) { p.px[y * p.w + x] = a; break; }
    }
  });
}
/**
 * ROOM FOR IT: what `calm` takes over from the pictures beside a picture may lie outside that picture's own box, and there it was cut off straight (his claws, from front left and from front right). So for as long as
 * it lasts each of them has the room of them all together; after it each has its own box again, as much larger as what it was given needs, and his place on the floor goes along.
 */
function calmed(ps: { w: number; h: number; ax: number; ay: number; px: Uint8Array }[]): void {
  const most = (of: (p: { w: number; h: number; ax: number; ay: number }) => number): number => Math.max(...ps.map(of)), was = ps.map(({ w, h, ax, ay }) => ({ w, h, ax, ay }));
  const ax = most((p) => p.ax), ay = most((p) => p.ay), w = ax + most((p) => p.w - p.ax), h = ay + most((p) => p.h - p.ay);
  for (const p of ps) {
    const px = new Uint8Array(w * h);
    for (let y = 0; y < p.h; y++) px.set(p.px.subarray(y * p.w, (y + 1) * p.w), (y + ay - p.ay) * w + ax - p.ax);
    Object.assign(p, { w, h, ax, ay, px });
  }
  calm(ps);
  ps.forEach((p, k) => {
    const o = was[k];
    let x0 = ax - o.ax, y0 = ay - o.ay, x1 = x0 + o.w - 1, y1 = y0 + o.h - 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.px[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= (ax - x0) % 2; y0 -= (ay - y0) % 2;
    const W = Math.ceil((x1 - x0 + 1) / 2) * 2, H = Math.ceil((y1 - y0 + 1) / 2) * 2, px = new Uint8Array(W * H);
    for (let y = 0; y < H && y + y0 < h; y++) px.set(p.px.subarray((y + y0) * w + x0, Math.min((y + y0) * w + x0 + W, (y + y0 + 1) * w)), y * W);
    Object.assign(p, { w: W, h: H, ax: ax - x0, ay: ay - y0, px });
  });
}
const SWING = [RK.held - 1, RK.freeze + 1];
const RIP = [Math.round(DAMN_HIT * 30) - 4, Math.round(DAMN_HIT * 30) + 5].map((v) => v - (v % 2));
const [mode, a1, a2] = process.argv.slice(2);
if (mode === 'paint') {
  paintWithoutCanvas();
  gameSwitches();
  DEMON_ANEW.on = true;
  // (a size smaller, his dots as big as ever: dev/sculpt.ts SMALL)
  if (a1 === 'doll') Sculpt.SMALL = 0.76;
  const side = a1 === 'doll' ? 0 : Number(a1), colours: number[] = [], at = new Map<number, number>(), pics: One[] = [];
  mkdirSync(a2, { recursive: true });
  for (const [list, shots] of listsOf(MORE_TURN[SIDES[side]]).filter(([l]) => a1 !== 'doll' || l === 0)) shots.forEach((s, i) => {
    const { px, ax, ay } = s();
    let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = ax; x1 = ax; y0 = ay; y1 = ay; }
    x0 -= Math.abs(ax - x0) % 2; y0 -= Math.abs(ay - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + x0, Y = y + y0;
      if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) continue;
      const q = (Y * px.w + X) * 4, al = px.d[q + 3];
      if (!al) continue;
      const own = al === 255 ? inkOf(px.d[q], px.d[q + 1], px.d[q + 2]) : -1;
      if (own >= 0) { d[y * w + x] = own + 1; continue; }
      const c = ((px.d[q] << 24) | (px.d[q + 1] << 16) | (px.d[q + 2] << 8) | al) >>> 0;
      let n = at.get(c);
      if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); }
      d[y * w + x] = LOW.length + 1 + n;
    }
    pics.push({ list, i, w, h, ax: ax - x0, ay: ay - y0, d: Buffer.from(d.buffer).toString('base64') });
  });
  writeFileSync(`${a2}/${a1}.json.gz`, gzipSync(JSON.stringify({ colours, pics } as Side)));
  console.log(`side ${a1}: ${pics.length} pictures, ${colours.length} colours of effects`);
} else {
  // (the ninth: the gear page's, `doll`)
  const sides = [...SIDES.map((_, s) => `${s}`), 'doll'].map((s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${s}.json.gz`)).toString()) as Side);
  const colours: number[] = [], at = new Map<number, number>();
  for (const s of sides) for (const c of s.colours) if (!at.has(c)) { at.set(c, colours.length); colours.push(c); }
  if (LOW.length + colours.length > 250) throw new Error(`${LOW.length} + ${colours.length} colours: over 255`);
  for (const f of readdirSync(DIR)) if (/^demon-anew-.*\.png$/.test(f)) unlinkSync(DIR + f);
  // (moves that follow one another lie on one sheet: standing; running and what leads in and out of it; and so on)
  const GROUPS: [string, number[]][] = [['stand', [0]], ['run', [1, 2]], ['rear', [6, 7, 8, 9, 10, 11, 12, 13]], ['slash', [14, 19]], ['walkL', [15, 16, 17, 18]], ['walkR', [125, 126, 127, 128]], ['damning', [20]], ['step', [39, 45]], ['struck', [46, 47]], ['fall', [56]], ['roar', [200]]];
  // (EACH COLOUR'S NUMBER IS ABOUT HOW LIGHT IT IS, each its own: what looks at his picture without the list, an after-image in three tones, sees him
  // in greys and not in noise)
  const list = [...LOW.map((c, i) => ({ low: [...c, 255], hot: [...HOT[i], 255] })), ...colours.map((c) => { const v = [(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255, c & 255]; return { low: v, hot: v }; })];
  const light = (c: number[]): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const num = new Uint8Array(256), alphas = new Uint8Array(256), slots: ({ low: number[]; hot: number[] } | null)[] = new Array(256).fill(null);
  list.map((c, i) => ({ c, i })).sort((a, b) => light(a.c.low) - light(b.c.low)).reduce((last, { c, i }, k) => {
    const n = Math.min(255 - (list.length - 1 - k), Math.max(last + 1, Math.round(light(c.low))));
    num[i + 1] = n; slots[n] = c; alphas[n] = c.low[3];
    return n;
  }, 0);
  const parts: object[] = [], packs: object[] = [], lens = sides.map(() => new Array(129).fill(0) as number[]), roars = sides.map(() => new Array(129).fill(0) as number[]);
  let dots = 0, bytes = 0, most = 0;
  const dolls = SIDES.map(() => new Array(129).fill(0) as number[]);
  sides.forEach((s, nth) => (nth === 8 ? ([['doll', [0]]] as [string, number[]][]) : GROUPS).forEach(([name, lists]) => {
    const doll = nth === 8, side = doll ? 0 : nth;
    const all = s.pics.filter((p) => lists.includes(p.list)), many = (l: number): number => all.filter((p) => p.list === l).length;
    const own = all.filter((p) => shown(p.list, p.i, many(p.list)) === p.i).map((p) => {
      const raw = Buffer.from(p.d, 'base64');
      return { ...p, px: Uint8Array.from(new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), (v) => num[v > LOW.length ? LOW.length + 1 + (at.get(s.colours[v - LOW.length - 1]) as number) : v]) };
    });
    if (lists[0] === 0) calmed(own);
    const by = [...own].sort((a, b) => b.h - a.h), WIDE = 2048, pos = new Map<One, [number, number]>();
    let x = 0, y = 0, tall = 0;
    for (const p of by) { if (x + p.w > WIDE) { x = 0; y += tall; tall = 0; } pos.set(p, [x, y]); x += p.w; tall = Math.max(tall, p.h); }
    const W = y ? WIDE : x, H = y + tall, sheet = new Uint8Array(W * H);
    const frames: number[][] = [], a: number[] = [];
    own.forEach((p, n) => {
      const [X, Y] = pos.get(p) as [number, number];
      for (let r = 0; r < p.h; r++) sheet.set(p.px.subarray(r * p.w, (r + 1) * p.w), (Y + r) * W + X);
      frames.push([X, Y, p.w, p.h, parts.length]);
      parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, aura: { x: p.ax / 2, y: p.ay / 2 - 28, r: 40, color: '#28dcf0', a: 0.18 } });
      void n;
    });
    for (const p of all) {
      const roar = p.list === 200, as = shown(p.list, p.i, many(p.list));
      (doll ? dolls : roar ? roars : lens)[side][roar ? 56 : p.list]++;
      a.push(doll ? 2 : roar ? 1 : 0, side, roar ? 56 : p.list, p.i, own.findIndex((q) => q.list === p.list && q.i === as));
    }
    const file = `demon-anew-${name}-${side}.png`, b = png(W, H, sheet, alphas);
    writeFileSync(DIR + file, b);
    dots += W * H; bytes += b.length; most = Math.max(most, W * H);
    packs.push({ name: `${name}:${side}`, sheet: file, frames, at: a });
  }));
  const hex = (c: readonly number[]): string => c.map((v) => v.toString(16).padStart(2, '0')).join('');
  // (each kind of talon: the numbers its colours take, then those colours, low and hot)
  const kinds = KINDS.map((_, k) => { const c = kindOf(k); return (['iron', 'plate', 'strap'] as const).flatMap((p) => c[p].low.map((l, i) => [num[PARTS[p] + 1 + i], hex([...l, 255]), hex([...c[p].hot[i], 255])])); });
  const inks = { low: slots.map((c) => (c ? hex(c.low) : '00000000')), hot: slots.map((c) => (c ? hex(c.hot) : '00000000')), kinds };
  const json = JSON.stringify({ group: 'demon-anew', sheets: [], frames: [], parts, keys: [{ cls: 'demon', place: 'demon', vet: false, lens, at: [] }, { cls: 'demon', place: 'roar', vet: false, lens: roars, at: [] }, { cls: 'demon', place: 'doll', vet: false, lens: dolls, at: [] }], packs, inks });
  writeFileSync(`${DIR}demon-anew.json`, json);
  console.log(`${parts.length} pictures, ${packs.length} sheets, ${(bytes / 1048576).toFixed(1)} MB and ${(json.length / 1048576).toFixed(1)} MB of json; ${((dots * 2) / 1048576).toFixed(0)} MB if all were in memory, the biggest sheet ${((most * 2) / 1048576).toFixed(1)}; ${LOW.length} + ${colours.length} colours`);
  console.log('lists:', lens[0].map((n, i) => (n ? `${i}:${n}` : '')).filter(Boolean).join(' '));
}
