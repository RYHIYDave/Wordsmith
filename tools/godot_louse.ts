// THE MOUTH AND THE HERD baked for Godot (art/louse_mouth.ts, louse_queen.ts, beasts_herd.ts; read by godot/scripts/jungle/louse.gd):
// godot/assets/louse/<name>.bin one byte a dot, <name>_inks.png its list of colours, louse.json where each picture lies.
//   npx esbuild tools/godot_louse.ts --bundle --platform=node --format=esm --outfile=/tmp/louse.mjs && node /tmp/louse.mjs bake [only=head,her,young,back,herd]
//   node /tmp/louse.mjs look open=36 pose=sit out=<png>   one picture to look at
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { HERD, evening, farOne, herd } from '../src/art/beasts_herd';
import { Scene, fbm, norm, ramp, vn } from '../src/art/beasts_ink';
import type { Picture, V3 } from '../src/art/beasts_ink';
import { FR, LIGHT, SUN, behind, isHers, isLow, isUp, mouth, render } from '../src/art/louse_mouth';
import { POSE, emberStuff, limbStuff, moves, queen, shellStuff, young } from '../src/art/louse_queen';
import { BACKS, DEPTH, PERIOD, STRIDE, STRIPS, WALK, WFR, APART, back, leg, legView, strip, tree } from '../src/art/beasts_walk';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/louse', RIM: readonly [number, number, number] = [255, 79, 138];
/** How far the mouth is open in each of its pictures (degrees). */
const OPEN = [0, 3, 7, 12, 18, 23.5, 28.5, 31.5, 33], WIDE = 33;
const V = { w: 1240, h: 860, ox: 790, oy: 400 }, HV = { w: 860, h: 560, ox: 640, oy: 240 }, YV = { w: 72, h: 60, ox: 36, oy: 40 };
/** A back's picture (its middle at 0 0). */
const WV = { w: 1870, h: 620, ox: 1160, oy: 230 };
const cmd = process.argv[2], a = Object.fromEntries(process.argv.slice(3).map((q) => q.split('=')));
interface Cut { name: string; sheet: string; x: number; y: number; w: number; h: number; d: Buffer }
const SHADE: readonly number[] = [9, 8, 30, 118];
/** What is painted of a picture, cut to its own edges, placed from the stage's middle. */
function cut(name: string, sheet: string, p: Picture, v: { ox: number; oy: number }, shade = false, pad = 0): Cut {
  const { w, h, d } = p;
  if (shade) for (let j = 0; j < w * h; j++) if (!d[j * 4 + 3] && p.shade[j]) d.set(SHADE, j * 4);
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  x0 = Math.max(0, x0 - pad); x1 = Math.min(w - 1, x1 + pad);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let i = 0; i < W * 4; i++) o[y * W * 4 + i] = d[((y + y0) * w + x0) * 4 + i];
  return { name, sheet, x: x0 - v.ox, y: y0 - v.oy, w: W, h: H, d: o };
}
/** ALL THE WORK, each piece by its name: done by as many runs of this file as the machine has cores. */
function jobs(): { name: string; sheet: string; make: () => Cut[] }[] {
  const J: { name: string; sheet: string; make: () => Cut[] }[] = [];
  OPEN.forEach((o, i) => J.push({ name: `head${i}`, sheet: 'head', make: () => {
    const b = mouth({ open: o, lid: 0, spit: i < 2 || i > 7 ? 0 : [0, 0, 1, 1, 0.95, 0.8, 0.6, 0.35][i] }), p = render(b.s, { ...LIGHT, view: V });
    // (one picture taken apart: what of the lower jaw the upper head hides is never seen)
    const part = (is: (g: number, tag: number) => boolean): Picture => { const d = p.d.slice(); for (let j = 0; j < p.g.length; j++) if (!is(p.g[j], p.t![j])) d[j * 4 + 3] = 0; return { ...p, d }; };
    return [cut(`low_${i}`, 'low', part(isLow(b)), V), cut(`up_${i}`, 'up', part(isUp(b)), V)];
  } }));
  // (its eye half shut and shut, at both ends of the jaws' way: only the eye's own place)
  for (const i of [0, OPEN.length - 1]) for (const [n, lid] of [[1, 0.5], [2, 1]]) J.push({ name: `lid${i}_${n}`, sheet: 'head', make: () => {
    const b = mouth({ open: OPEN[i], lid }), e = b.up.to(3.5, 6.2, 3.9), v = { w: 150, h: 110, ox: Math.round(75 - e[0] * 45.255), oy: Math.round(55 - (e[1] * 22.627 - e[2] * 39.192)) };
    return [cut(`lid_${i}_${n}`, 'up', render(b.s, { ...LIGHT, view: v, keep: isUp(b) }), v)];
  } });
  for (const [k, list] of Object.entries(moves())) list.forEach((pose, i) => J.push({ name: `${k}_${i}`, sheet: 'her', make: () => {
    const b = mouth({ open: WIDE, lid: 0, pose }), mine = isHers(b);
    return [{ ...cut(`${k}_${i}`, 'her', render(b.s, { ...LIGHT, view: HV, keep: mine, casts: mine, rim: RIM, noRim: (g) => g === b.hers[4] }), HV, true), marks: b.marks } as Cut];
  } }));
  J.push({ name: 'young', sheet: 'young', make: () => {
    const out: Cut[] = [];
    [135, 45, -45, -135].forEach((yaw, q) => { for (let i = 0; i < 7; i++) {
      const s = new Scene(); s.sun = SUN;
      const c = Math.cos((yaw * Math.PI) / 180), d = Math.sin((yaw * Math.PI) / 180), F: V3 = norm([c, d, 0]), L: V3 = [d, -c, 0];
      young(s, [0, 0, 0], F, L, 0.46, i / 6, i === 6 ? 1 : 0, { shell: s.stuff(shellStuff), limb: s.stuff(limbStuff), ember: s.stuff(emberStuff) });
      out.push(cut(`young_${q}_${i}`, 'young', render(s, { view: YV, key: 0.55, sky: 0.3, rim: RIM, seam: 0.05 }), YV));
    } });
    return out;
  } });
  // (steam: torn rags of it, four tones, holes where it thins)
  J.push({ name: 'steam', sheet: 'steam', make: () => Array.from({ length: 10 }, (_, i) => {
    const big = i < 6, w = big ? 150 : 64, h = big ? 84 : 40, d = new Uint8ClampedArray(w * h * 4), T4 = ramp('#a07a70 #cda590 #efd2ae #fff3d2');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x / w - 0.5) * 2, v = (y / h - 0.5) * 2, q = big ? 0.03 : 0.07, n = fbm(x * q + i * 9 + 2 * vn(x * q, y * q, i), y * q * 1.5, i * 3.1), k = n * 1.5 - 0.42 - 0.62 * (u * u + v * v);
      if (k < 0.04 || (k < 0.2 && ((x + y) & 1) === 1) || (k < 0.11 && (x & 1) === 1)) continue;
      const c = T4[Math.max(0, Math.min(3, Math.floor((n - 0.28 - v * 0.22 - u * 0.14) * 6)))];
      d.set([c[0], c[1], c[2], 255], (y * w + x) * 4);
    }
    return cut(`steam_${i}`, 'steam', { w, h, d, z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) }, { ox: w / 2, oy: h / 2 });
  }) });
  // FROM BACK TO BACK (art/beasts_walk.ts): the three backs, the leg's stride, the trees apart, the forest's strips, the far herd's walk
  BACKS.forEach((_, i) => J.push({ name: `walk_${i}`, sheet: `walk${i}`, make: () => { const b = back(i); return [cut(`walk_${i}`, `walk${i}`, render(b.s, { ...b.look, view: WV, keep: b.keep }), WV)]; } }));
  for (let q = 0; q < 6; q++) J.push({ name: `leg_${q}`, sheet: 'walkleg', make: () => Array.from({ length: STRIDE / 6 }, (_, i) => cut(`leg_${q * (STRIDE / 6) + i}`, 'walkleg', leg((q * (STRIDE / 6) + i) / STRIDE), legView())) });
  J.push({ name: 'walktree', sheet: 'walktree', make: () => [...new Set(BACKS.flatMap((b) => b.trees.map((t) => t[0])))].map((n) => { const v = { w: 300, h: 300, ox: 150, oy: 250 }; return cut(`tree_${n}`, 'walktree', render(tree(n), { view: v, key: 0.78, sky: 0.25, ao: 0.4 }), v, false, 7); }) });
  J.push({ name: 'walkfar', sheet: 'walkfar', make: () => [...Array.from({ length: STRIPS }, (_, i) => cut(`strip_${i}`, 'walkfar', strip(i), { ox: 0, oy: 70 })), cut('sky', 'walkfar', { w: 1400, h: 300, d: evening(1400, 300, 299, 420, 0, 1), z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) }, { ox: 0, oy: 299 })] });
  J.push({ name: 'walkherd', sheet: 'walkherd', make: () => Array.from({ length: 24 }, (_, i) => { const v = { w: 300, h: 130, ox: 180, oy: 40 }; return cut(`far_${i}`, 'walkherd', farOne(i / 24, v), v); }) });
  J.push({ name: 'back', sheet: 'back', make: () => { const p = behind(); return [cut('back', 'back', p, { ox: 990, oy: 470 })]; } });
  J.push({ name: 'herd', sheet: 'herd', make: () => [cut('herd', 'herd', herd(), HERD)] });
  return J;
}

/** A LIST OF COLOURS for a set of pictures: what is there, brought down to `n` by the nearest (k-means over what is counted). */
function inksOf(cuts: Cut[], n: number): number[][] {
  const count = new Map<number, number>();
  for (const c of cuts) for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3] === 255) { const k = (c.d[i] << 16) | (c.d[i + 1] << 8) | c.d[i + 2]; count.set(k, (count.get(k) ?? 0) + 1); }
  const P = [...count].map(([k, w]) => [k >> 16, (k >> 8) & 255, k & 255, Math.pow(w, 0.6)]);
  if (P.length <= n) return P.map((p) => p.slice(0, 3));
  P.sort((p, q) => q[3] - p[3]);
  let C = [P[0].slice(0, 3)];
  const near = P.map((p) => (p[0] - C[0][0]) ** 2 + (p[1] - C[0][1]) ** 2 + (p[2] - C[0][2]) ** 2);
  while (C.length < n) { let b = 0, v = -1; for (let i = 0; i < P.length; i++) { const q = near[i] * P[i][3]; if (q > v) (v = q), (b = i); } const c = P[b].slice(0, 3); C.push(c); for (let i = 0; i < P.length; i++) near[i] = Math.min(near[i], (P[i][0] - c[0]) ** 2 + (P[i][1] - c[1]) ** 2 + (P[i][2] - c[2]) ** 2); }
  for (let it = 0; it < 6; it++) {
    const S = C.map(() => [0, 0, 0, 0]);
    for (const p of P) { let b = 0, v = 1e9; for (let i = 0; i < C.length; i++) { const q = (p[0] - C[i][0]) ** 2 + (p[1] - C[i][1]) ** 2 + (p[2] - C[i][2]) ** 2; if (q < v) (v = q), (b = i); } const s = S[b]; s[0] += p[0] * p[3]; s[1] += p[1] * p[3]; s[2] += p[2] * p[3]; s[3] += p[3]; }
    C = C.map((c, i) => S[i][3] ? S[i].slice(0, 3).map((v) => Math.round(v / S[i][3])) : c);
  }
  return C;
}

function pack(tmp: string, only: string[]): void {
  fs.mkdirSync(OUT, { recursive: true });
  const cuts: Cut[] = fs.readdirSync(tmp).filter((f) => f.endsWith('.json')).flatMap((f) => (JSON.parse(fs.readFileSync(`${tmp}/${f}`, 'utf8')) as Cut[]).map((c, i) => ({ ...c, d: zlib.inflateSync(fs.readFileSync(`${tmp}/${f}.${i}`)) })));
  const J = `${OUT}/louse.json`, at: Record<string, unknown> = fs.existsSync(J) ? JSON.parse(fs.readFileSync(J, 'utf8')) : {};
  let all = 0;
  for (const sheet of [...new Set(cuts.map((c) => c.sheet))]) {
    const C = cuts.filter((c) => c.sheet === sheet), solid = inksOf(C, 253), L = [...solid, SHADE, [...RIM, 254]], row = new Uint8Array(1024), memo = new Map<number, number>();
    L.forEach((c, i) => row.set([c[0], c[1], c[2], i === 253 ? SHADE[3] : 255], (i + 1) * 4));
    const place = (d: Buffer, i: number): number => {
      if (!d[i + 3]) return 0;
      if (d[i + 3] === 254) return solid.length + 2;
      if (d[i + 3] !== 255) return solid.length + 1;
      const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2], m = memo.get(k);
      if (m !== undefined) return m;
      let b = 0, v = 1e9;
      solid.forEach((c, j) => { const q = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2; if (q < v) (v = q), (b = j); });
      memo.set(k, b + 1);
      return b + 1;
    };
    row.set([SHADE[0], SHADE[1], SHADE[2], SHADE[3]], (solid.length + 1) * 4); row.set([...RIM, 255], (solid.length + 2) * 4);
    const W = Math.max(sheet === 'her' ? 2048 : sheet === 'young' ? 512 : sheet === 'up' ? 2700 : sheet === 'low' ? 2700 : sheet === 'walkleg' ? 2048 : sheet === 'walktree' || sheet === 'walkherd' ? 1200 : 0, ...C.map((c) => c.w));
    let x = 0, y = 0, high = 0;
    const spots = [...C].sort((p, q) => q.h - p.h).map((c) => { if (x + c.w > W) (x = 0), (y += high + 1), (high = 0); const s = { c, x, y }; x += c.w + 1; high = Math.max(high, c.h); return s; });
    const H = y + high, img = new Uint8Array(W * H);
    if (W > 4096 || H > 4096) throw new Error(`${sheet}: ${W} x ${H}`);
    for (const s of spots) { for (let j = 0; j < s.c.h; j++) for (let i = 0; i < s.c.w; i++) img[(s.y + j) * W + s.x + i] = place(s.c.d, (j * s.c.w + i) * 4); at[s.c.name] = [sheet, s.x, s.y, s.c.w, s.c.h, s.c.x, s.c.y]; }
    const head = Buffer.alloc(8); head.writeUInt32LE(W, 0); head.writeUInt32LE(H, 4);
    fs.writeFileSync(`${OUT}/${sheet}.bin`, Buffer.concat([head, zlib.deflateSync(img, { level: 9 })]));
    fs.writeFileSync(`${OUT}/${sheet}_inks.png`, encodePng(256, 1, row));
    all += W * H;
    console.log(`${sheet}: ${C.length} pictures, ${W} x ${H}, ${((W * H) / 1e6).toFixed(1)} MB held, ${(fs.statSync(`${OUT}/${sheet}.bin`).size / 1e6).toFixed(1)} MB on disk`);
  }
  // (where her points are, for the attack's card and for the blows)
  const marks = Object.fromEntries(cuts.filter((c) => (c as unknown as { marks?: unknown }).marks).map((c) => [c.name, (c as unknown as { marks: unknown }).marks]));
  if (Object.keys(marks).length) at.marks = marks;
  at.counts = Object.fromEntries(Object.entries(moves()).map(([k, v]) => [k, v.length]));
  fs.writeFileSync(J, JSON.stringify(at));
  console.log(`all: ${(all / 1e6).toFixed(1)} MB held (${only.join(' ') || 'everything'})`);
}

/** The place as every floor has one: a grid to walk on (tiles), where he starts, one of each to fight. */
function data(): void {
  const G = 48, walk = Array.from({ length: G * G }, (_, i) => (i % G > 1 && i % G < G - 2 && i >= 2 * G && i < (G - 2) * G ? 1 : 0)), zero = walk.map(() => 0), on = (p: V3): { x: number; y: number } => ({ x: G / 2 + (p[0] + p[1]) / Math.SQRT2, y: G / 2 + (p[1] - p[0]) / Math.SQRT2 });
  const start = on(FR.to(13.4, 1.2, 0));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({ depth: 7, seed: 1, w: G, h: G, title: { name: 'The Walking Beasts', level: '' }, ways: null, body: null, tiles: walk.map(() => 1), variant: zero, cut: null, height: null, walk, low: zero, stair: null, step: null, open: walk, start: { ...start, fx: 0, fy: -1 }, boss: start, rooms: [{ id: 0, x: 2, y: 2, w: G - 4, h: G - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null }));
  const def = (kind: string, name: string, life: number, r: number, size: string): Record<string, unknown> => ({ kind, name, life, dmgMin: 6, dmgMax: 9, speed: 3, radius: r, range: 1, windup: 0.4, cooldown: 1.2, xp: 1, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size });
  const one = (id: number, kind: string, name: string, life: number, r: number): Record<string, unknown> => ({ id, kind, name, ...on([0, 0, 0]), r, fx: 0, fy: 1, life, maxLife: life, dmgMin: 6, dmgMax: 9, speed: 3, elite: false, champion: false, boss: false, packId: id, xp: 1, seed: 0.5, figure: 'skeleton', words: [], half: [], carries: [] });
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: start, defs: { louseq: def('louseq', 'The Louse Queen', 4000, 1.5, 'large'), lousey: def('lousey', 'Her Young', 12, 0.4, 'small') }, monsters: [one(1, 'louseq', 'The Louse Queen', 4000, 1.5), one(2, 'lousey', 'Her Young', 12, 0.4)] }));
  fs.writeFileSync(`${OUT}/place.json`, JSON.stringify({ mid: G / 2, F: FR.F, L: FR.L, k: FR.k, nostril: [11.2, 2.75, 3.9], open: OPEN, chin: Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, f = Math.cos(a), l = Math.sin(a); return f > 0 ? [12.6 + 3.5 * f, 5.5 * l] : [12.6 + 1.0 * f, 5.5 * l]; }) }));
}
/** HER LUNGE'S FORCE CARD (docs/art/ATTACK_STANDARD.md, 4), from her sculpt's own points: 30 a second, as louse.gd shows them. */
function card(): void {
  const M = moves(), FPS: Record<string, number> = { sit: 9, wind: 13, wait: 14, strike: 30, bury: 12, turn: 15 }, SECS: Record<string, number> = { sit: 0.2, wait: 0.42 }, stuff = { shell: 0, limb: 0, belly: 0, tongue: 0, ember: 0, tooth: 0 };
  const on = (p: V3): [number, number] => [Math.round((p[0] * 45.255) * 100) / 100, Math.round((p[1] * 22.627 - p[2] * 39.192) * 100) / 100], weapon: number[][] = [], chest: number[][] = [];
  let contact = 0;
  for (const k of ['sit', 'wind', 'wait', 'strike', 'bury', 'turn']) {
    const n = Math.round((SECS[k] ?? M[k].length / FPS[k]) * 30);
    for (let i = 0; i < n; i++) { const m = queen(new Scene(), FR, M[k][Math.floor((i / 30) * FPS[k] + 1e-6) % M[k].length], stuff).marks; weapon.push(on(m.hooks[1])); chest.push(on(m.chest)); }
    if (k === 'strike') contact = weapon.length - 1;
  }
  fs.mkdirSync('docs/art/attacks/louse_queen/lunge', { recursive: true });
  fs.writeFileSync('docs/art/attacks/louse_queen/lunge/force.json', JSON.stringify({ move: 'The Louse Queen: out of the mouth along the lower jaw, her hooks into the moss (a proof)', class: 'BOSS', made: 'new', view: 'down and to the left, the only way she lies in the mouth', points: 'from the sculpt: tools/godot_louse.ts card', H: 68, struckH: 62, gameHitFrame: contact, beats: { start: 0, contact, end: weapon.length - 1 }, endsOn: 'buried', weapon, chest, target: weapon[contact], notes: { weapon: 'the point of her left hook', chest: 'the middle of her body', target: 'the ground on her line, where the hooks go in (the blow takes a lane: louse.gd _land)', H: 'the floor to the top of her head as she sits' } }));
}
/** THE WALKED HERD'S PLACE: three backs as they touch, what may be walked on, who stands on the second. */
function walk(): void {
  const G = 84, k = WFR.k, O: V3[] = [[1.5, 11.4, 0]];
  for (let i = 1; i < 3; i++) O.push([0, 1, 2].map((q) => O[i - 1][q] - WFR.L[q] * APART * k + WFR.F[q] * (BACKS[i - 1].far! - BACKS[i].near!) * k) as unknown as V3);
  const world = (p: V3): { x: number; y: number } => ({ x: G / 2 + (p[0] + p[1]) / Math.SQRT2, y: G / 2 + (p[1] - p[0]) / Math.SQRT2 });
  const at = (i: number, f: number, l: number): { x: number; y: number } => world(O[i].map((v, q) => v + (WFR.F[q] * f + WFR.L[q] * l) * k) as unknown as V3);
  const nav: number[] = [], tiles: number[] = [];
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const X = x + 0.5 - G / 2, Y = y + 0.5 - G / 2, a = (X - Y) / Math.SQRT2, b = (X + Y) / Math.SQRT2;
    let on = 0, near = 0;
    O.forEach((o, i) => {
      const d = [a - o[0], b - o[1]], f = (d[0] * WFR.F[0] + d[1] * WFR.F[1]) / k, l = (d[0] * WFR.L[0] + d[1] * WFR.L[1]) / k, e = Math.hypot((f + 0.6) / WALK.half[0], l / WALK.half[1]);
      const ledge = (B: number | null, s: number): boolean => B !== null && Math.abs(f - B) < WALK.lip.long - 0.5 && l * s > 0 && l * s < WALK.lip.l + WALK.lip.out + 0.4;
      if (e < 0.93 || ledge(BACKS[i].near, 1) || ledge(BACKS[i].far, -1)) on = 1;
      if (e < 1.0 || ledge(BACKS[i].near, 1) || ledge(BACKS[i].far, -1)) near = 1;
    });
    nav.push(on); tiles.push(near ? 1 : 3);
  }
  const zero = nav.map(() => 0), one = nav.map(() => 1), start = at(0, -9.2, 0.6), D = 'godot/assets/herdwalk';
  fs.mkdirSync(D, { recursive: true });
  fs.writeFileSync(`${D}/layout.json`, JSON.stringify({ depth: 2, seed: 1, w: G, h: G, title: { name: 'From Back to Back', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk: one, low: zero, stair: null, step: null, open: one, start: { ...start, fx: 0, fy: -1 }, boss: start, rooms: [{ id: 0, x: 2, y: 2, w: G - 4, h: G - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null }));
  // (the game's own, standing in for the jungle's: as they are laid on their own floors)
  const all = ['floor1', 'floor2', 'floor9'].map((f) => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8')) as { defs: Record<string, unknown>; monsters: Record<string, unknown>[] }), defs = Object.assign({}, ...all.map((a) => a.defs));
  const of = (kind: string): Record<string, unknown> => ({ ...(all.flatMap((a) => a.monsters).find((m) => m.kind === kind && !m.elite && !m.champion && !(m.words as unknown[])?.length) ?? { ...all.flatMap((a) => a.monsters).find((m) => m.kind === kind)!, life: 70, maxLife: 70 }), elite: false, champion: false, rarity: undefined, words: [], half: [], carries: [] });
  const WHO: [string, number, number][] = [['skeleton', -1, 0.5], ['skeleton', 2.6, -1.2], ['archer', 6, 0.8], ['skeleton', -4, -1.5], ['cultist', 3.8, 1.8], ['archer', -7, 0.4], ['skeleton', -6, 2.2], ['skeleton', 5.2, -2.6], ['brute', -2.6, -2.6], ['skeleton', 0.6, 2.6]];
  fs.writeFileSync(`${D}/monsters.json`, JSON.stringify({ hero: start, defs, monsters: WHO.map(([kind, f, l], i) => ({ ...of(kind), id: i + 1, packId: i + 1, ...at(1, f, l), state: 'sleep' })) }));
  fs.writeFileSync(`${D}/walk.json`, JSON.stringify({ mid: G / 2, k, F: WFR.F, L: WFR.L, at: O.map((o) => [o[0], o[1]]), half: WALK.half, lip: WALK.lip, backs: BACKS, nav, depth: DEPTH, period: PERIOD, stride: STRIDE }));
}
if (cmd === 'card') card();
else if (cmd === 'walk') walk();
else if (cmd === 'data') data();
else if (cmd === 'look') {
  const t0 = Date.now();
  let p: Picture;
  if (a.walk) { const b = back(Number(a.walk)); p = render(b.s, { ...b.look, view: WV, keep: b.keep }); fs.writeFileSync(a.out, encodePng(p.w, p.h, p.d)); console.log(a.out, Date.now() - t0); process.exit(0); }
  if (a.herd) p = herd(a.herd === 'fast'); else if (a.back) p = behind();
  else { const b = mouth({ open: Number(a.open ?? 36), lid: Number(a.lid ?? 0), pose: a.pose ? (POSE[a.pose] ?? moves()[a.pose.split('_')[0]][Number(a.pose.split('_')[1])]) : undefined, spit: Number(a.spit ?? 0) }); p = render(b.s, { ...LIGHT, view: { w: Number(a.w ?? V.w), h: Number(a.h ?? V.h), ox: Number(a.ox ?? V.ox), oy: Number(a.oy ?? V.oy) } }); }
  fs.writeFileSync(a.out, encodePng(p.w, p.h, p.d));
  console.log(a.out, Date.now() - t0);
} else if (cmd === 'part') {
  jobs().filter((j) => !a.only || a.only.split(',').includes(j.sheet)).forEach((j, i) => {
    if (i % Number(a.of) !== Number(a.n)) return;
    const c = j.make();
    fs.writeFileSync(`${a.tmp}/${j.name}.json`, JSON.stringify(c.map((q) => ({ ...q, d: null }))));
    c.forEach((q, k) => fs.writeFileSync(`${a.tmp}/${j.name}.json.${k}`, zlib.deflateSync(q.d, { level: 1 })));
  });
} else if (cmd === 'bake') {
  const tmp = fs.mkdtempSync('/tmp/louse-'), of = 4, t0 = Date.now();
  await Promise.all(Array.from({ length: of }, (_, n) => new Promise<void>((ok, no) => spawn(process.execPath, [process.argv[1], 'part', `n=${n}`, `of=${of}`, `tmp=${tmp}`, ...(a.only ? [`only=${a.only}`] : [])], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${n}`)) : ok())))));
  pack(tmp, a.only ? a.only.split(',') : []);
  fs.rmSync(tmp, { recursive: true });
  console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
}
