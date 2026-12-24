// THE OPEN DUNES' SIX, IN MOTION: a film at the phone's size (1266 x 584, 30 a second), a part at a time (so that parts run side by side).
//   node --import tsx tools/desert_film.ts <part> <out.mkv> [from,to]     parts: jackal devil grub raider archer giant horde
//   ... tools/desert_film.ts sheet:<kind> <out.png>              its attack frame by frame (tools/desert_sheets.py puts the numbers on)
//   tools/desert_film.sh <out.mp4>                               all of them, joined
// It is composed here from the painters' own pictures and the live hero's, on the dunes' three sands: not a shot of the game.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import { DESERT, desertFrame, devilApart } from '../src/art/desert_looks';
import type { Kind, Move } from '../src/art/desert_looks';
import { Fig, hash } from '../src/art/desert_kit';
import { broken, crown, dot, spark } from '../src/art/desert_show';
import { project } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import type { V3 } from '../src/art/skeleton';

const W = 1266;
const H = 584;
const [part, out, range] = process.argv.slice(2);
type P2 = [number, number];

// ---- the hero, from his live pictures
const HD = JSON.parse(fs.readFileSync('godot/assets/heroes/warrior.json', 'utf8'));
const HS: { d: Buffer; w: number }[] = HD.sheets.map((s: string) => {
  const f = `godot/assets/heroes/${s}`;
  const b = fs.readFileSync(f);
  const w = b.readUInt32BE(16);
  return { w, d: execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 }) };
});
const HAT = new Map<string, number>();
for (let i = 0, a = HD.keys[0].at; i < a.length; i += 4) HAT.set(`${a[i]},${a[i + 1]},${a[i + 2]}`, a[i + 3]);
const EIGHT = [0, 7, 1, 6, 5, 4, 3, 2];
interface Pic { d: Uint8ClampedArray | Buffer; w: number; x0: number; y0: number; pw: number; ph: number; ax: number; ay: number }
const heroPic = (idx: number): Pic => {
  const [s, x, y, w, h, p] = HD.frames[idx];
  const P = HD.parts[p];
  return { d: HS[s].d, w: HS[s].w, x0: x, y0: y, pw: w, ph: h, ax: Math.round(P.ax * 2), ay: Math.round(P.ay * 2) };
};
const heroOf = (side: number, list: number, f: number): Pic => heroPic(HAT.get(`${side},${list},${f}`) ?? HAT.get(`0,${list},${f}`) ?? HAT.get(`${side},0,0`)!);

// ---- the six
const pics = new Map<string, Pic>();
const cut = (px: Px, C: { ax: number; ay: number }): Pic => {
  const b = px.bounds(1) ?? { x: 0, y: 0, w: 1, h: 1 };
  const d = new Uint8ClampedArray(b.w * b.h * 4);
  for (let y = 0; y < b.h; y++) d.set(px.d.subarray(((y + b.y) * px.w + b.x) * 4, ((y + b.y) * px.w + b.x + b.w) * 4), y * b.w * 4);
  return { d, w: b.w, x0: 0, y0: 0, pw: b.w, ph: b.h, ax: C.ax - b.x, ay: C.ay - b.y };
};
const picOf = (k: string, m: Move, f: number, side: number): Pic => {
  const key = `${k},${m},${f},${side}`;
  let p = pics.get(key);
  if (!p) {
    p = cut(desertFrame(k, m, f, side), DESERT[k].C);
    pics.set(key, p);
  }
  return p;
};
const figs = new Map<number, Fig>();
/** Its own lengths on the floor, on the screen. */
const onScreen = (k: string, side: number, c: readonly [number, number]): P2 => {
  const yaw = DESERT[k].yaws[side];
  let g = figs.get(yaw);
  if (!g) figs.set(yaw, (g = new Fig(yaw)));
  const q = project(g.W([c[0], c[1], 0]), 'front');
  return [q[0], q[1]];
};
/** A move, for so many frames, from its frame so and so, turned to a side of its own if it says. */
type Beat = readonly [Move, number, number?, number?];
interface Actor { k: string; side: number; beats: Beat[]; x: number; y: number; from: number }
const clipOf = (k: string, m: Move): Kind<unknown>['clips'][Move] => (DESERT[k] as unknown as Kind<unknown>).clips[m];
/** Where an actor is and what it shows at frame `t` of the film: its beats one after another, each carried on from where the last left it. */
function at(a: Actor, t: number): { x: number; y: number; m: Move; f: number; side: number; beat: number; gone: boolean } {
  let { x, y, side } = a;
  let left = t - a.from;
  for (let b = 0; b < a.beats.length; b++) {
    const [m, n, off = 0, to] = a.beats[b];
    if (to !== undefined) side = to;
    const c = clipOf(a.k, m);
    const last = b === a.beats.length - 1;
    const f = Math.max(0, Math.min(left, last ? 1e9 : n));
    const go = c.carry && m !== 'stand' ? ((): readonly [number, number] => { const L = c.loop ? Math.min(f, n) : Math.min(f, c.frames - 1); const p = c.carry!(L + off); const q = c.carry!(off); return [p[0] - q[0], p[1] - q[1]]; })() : ([0, 0] as const);
    const s = onScreen(a.k, side, go);
    if (left < n || last) {
      const fr = c.loop ? (Math.max(0, Math.floor(left)) + off) % c.frames : Math.min(c.frames - 1, Math.max(0, Math.floor(left)));
      return { x: x + s[0], y: y + s[1], m, f: fr, side, beat: b, gone: m === 'die' && left > c.frames + 30 };
    }
    x += s[0];
    y += s[1];
    // (it comes down facing back the way it came)
    if (a.k === 'jackal' && m === 'attack') side = 3 - side;
    left -= n;
  }
  throw new Error('no beat');
}
/** An actor whose attack (its beat `n`) lands on `on` at frame `when`. */
function striking(k: string, side: number, beats: Beat[], when: number, on: P2, n = beats.findIndex((b) => b[0] === 'attack')): Actor {
  const c = clipOf(k, 'attack');
  const hit = c.hit as number;
  const K = DESERT[k] as unknown as Kind<unknown>;
  const w: V3 = K.weapon(c.pose(hit));
  const cc = c.carry?.(hit) ?? [0, 0];
  const far = k === 'archer' ? 190 : k === 'devil' ? cc[0] + 4 : w[0] + cc[0] - (k === 'raider' ? 8 : 0);
  let before = 0;
  for (let i = 0; i < n; i++) before += beats[i][1];
  const a: Actor = { k, side, beats, x: 0, y: 0, from: when - hit - before };
  const p = at(a, when - hit);
  const s = onScreen(k, p.side, [far, k === 'archer' || k === 'devil' ? 0 : w[1] * 0.5]);
  a.x = on[0] - s[0] - p.x;
  a.y = on[1] - s[1] - p.y;
  return a;
}

/** Which of his eight sides faces along the screen from (0, 0) to (`x`, `y`). */
const sideTo = (x: number, y: number): number => EIGHT[((Math.round((Math.PI / 4 - Math.atan2(y * 2, x)) / (Math.PI / 4)) % 8) + 8) % 8];

// ---- the sand
const LIT = [224, 178, 108];
const MID = [196, 143, 90];
const SHADE = [140, 95, 104];
const DEEP = [90, 68, 96];
function sand(which: 'lit' | 'mid' | 'shade' | 'all'): Px {
  const p = new Px(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = (((y + 5 * Math.sin(x / 47 + y / 90) + 3 * Math.sin(x / 19 + 1.7)) % 15) + 15) % 15 < 1.2;
    const big = Math.sin(x / 210 + 9) + Math.sin(y / 85 + x / 300);
    let w = which === 'all' ? (y < 170 + 0.16 * x + 26 * Math.sin(x / 170) - 60 ? 'shade' : big < -0.25 ? 'mid' : 'lit') : which;
    if (which !== 'all' && big > 1.35) w = which === 'lit' ? 'mid' : which === 'mid' ? 'lit' : 'shade';
    let c = w === 'lit' ? LIT : w === 'mid' ? MID : SHADE;
    if (r) c = w === 'lit' ? [210, 160, 99] : w === 'mid' ? [208, 158, 97] : [123, 86, 101];
    if (hash(x, y, 1) < 0.004) c = c.map((v) => v - 14);
    void DEEP;
    p.d.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
  }
  return p;
}
function lay(dst: Px, p: Pic, x: number, y: number, white = 0): void {
  const X0 = Math.round(x) - p.ax;
  const Y0 = Math.round(y) - p.ay;
  for (let j = Math.max(0, -Y0); j < p.ph && j + Y0 < H; j++) for (let i = Math.max(0, -X0); i < p.pw && i + X0 < W; i++) {
    const s = ((p.y0 + j) * p.w + p.x0 + i) * 4;
    const a = p.d[s + 3] / 255;
    if (!a) continue;
    const o = ((j + Y0) * W + i + X0) * 4;
    for (let q = 0; q < 3; q++) dst.d[o + q] = dst.d[o + q] * (1 - a) + (p.d[s + q] * (1 - white) + 255 * white) * a;
  }
}
const SHADOWS = new Map<number, Pic>();
function shadow(dst: Px, x: number, y: number, r: number): void {
  let p = SHADOWS.get(r);
  if (!p) {
    const w = r * 2 + 2;
    const h = r + 2;
    const d = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = Math.hypot((i - r) / r, (j - r / 2) / (r / 2)); if (k < 1) d.set([30, 16, 44, 150 * Math.min(1, (1 - k) * 2)], (j * w + i) * 4); }
    SHADOWS.set(r, (p = { d, w, x0: 0, y0: 0, pw: w, ph: h, ax: r, ay: r >> 1 }));
  }
  lay(dst, p, x, y);
}
const RAD: Record<string, number> = { jackal: 22, devil: 22, grub: 20, raider: 21, archer: 18, giant: 60 };

// ---- a scene
interface Blow { t: number; k: string; from: P2; a: Actor }
interface Scene { n: number; on: Px; hero: P2; actors: Actor[]; }
const HERO: P2 = [640, 330];

const SCENES: Record<string, () => Scene> = {
  jackal: () => ({ n: 104, on: sand('lit'), hero: HERO, actors: [
    striking('jackal', 0, [['walk', 34], ['attack', 58], ['walk', 40]], 46, HERO), striking('jackal', 2, [['walk', 46, 5], ['attack', 58], ['walk', 40]], 74, HERO),
    { k: 'jackal', side: 0, x: 210, y: 210, from: -4, beats: [['walk', 44, 3], ['stand', 90]] }, { k: 'jackal', side: 1, x: 250, y: 520, from: 0, beats: [['walk', 36, 8], ['stand', 90]] }, { k: 'jackal', side: 3, x: 1020, y: 520, from: 6, beats: [['walk', 30, 2], ['stand', 90]] },
  ] }),
  devil: () => ({ n: 112, on: sand('lit'), hero: HERO, actors: [striking('devil', 0, [['walk', 30], ['attack', 60], ['walk', 30]], 40, HERO), striking('devil', 3, [['walk', 44, 7], ['attack', 60], ['walk', 40]], 92, HERO)] }),
  grub: () => ({ n: 112, on: sand('mid'), hero: HERO, actors: [
    striking('grub', 0, [['walk', 26], ['attack', 52], ['stand', 60]], 44, HERO), striking('grub', 3, [['walk', 44, 5], ['attack', 52], ['stand', 60]], 80, HERO), { k: 'grub', side: 1, x: 360, y: 510, from: 0, beats: [['walk', 60], ['stand', 90]] },
  ] }),
  raider: () => ({ n: 122, on: sand('mid'), hero: HERO, actors: [
    striking('raider', 0, [['walk', 40], ['attack', 48], ['walk', 60]], 52, HERO), striking('raider', 1, [['walk', 72, 9], ['attack', 48], ['stand', 60]], 98, HERO), { k: 'raider', side: 2, x: 860, y: 190, from: 0, beats: [['walk', 200, 4]] },
  ] }),
  archer: () => ({ n: 128, on: sand('shade'), hero: HERO, actors: [striking('archer', 0, [['walk', 16], ['attack', 64], ['walk', 60, 0, 1]], 50, HERO), striking('archer', 2, [['walk', 34, 6], ['attack', 64], ['walk', 60, 0, 3]], 88, HERO), striking('archer', 1, [['stand', 60], ['attack', 64], ['stand', 60]], 116, HERO)] }),
  giant: () => ({ n: 158, on: sand('shade'), hero: [640, 390], actors: [striking('giant', 0, [['walk', 26], ['attack', 116], ['stand', 60]], 66, [640, 390]), striking('giant', 2, [['walk', 60, 20], ['attack', 116], ['stand', 60]], 118, [640, 390])] }),
  horde: () => {
    const C: P2 = [620, 350];
    const S = (k: string, side: number, when: number, pre: number, off = 0, after: Beat[] = [['walk', 400]]): Actor => striking(k, side, [['walk', pre, off], ['attack', clipOf(k, 'attack').frames], ...after], when, C);
    return { n: 326, on: sand('all'), hero: C, actors: [
      S('jackal', 1, 26, 40, 0, [['walk', 12], ['stand', 14], ['die', 90]]), S('jackal', 3, 40, 50, 4), S('jackal', 1, 96, 90, 7, [['walk', 300]]), S('jackal', 2, 84, 90, 2, [['stand', 8], ['die', 90]]), S('jackal', 0, 178, 150, 9), S('jackal', 3, 192, 160, 5),
      { k: 'jackal', side: 1, x: -260, y: 700, from: 0, beats: [['walk', 74, 3], ['stand', 60], ['walk', 200]] }, { k: 'jackal', side: 3, x: 1500, y: 640, from: 10, beats: [['walk', 60, 8], ['stand', 300]] }, { k: 'jackal', side: 3, x: 1650, y: 560, from: 16, beats: [['walk', 60, 1], ['stand', 50], ['walk', 200]] },
      S('devil', 0, 112, 110), S('devil', 3, 222, 170, 4), { k: 'devil', side: 2, x: 1240, y: 90, from: 0, beats: [['walk', 118], ['stand', 260]] },
      S('grub', 0, 58, 50, 0, [['stand', 4], ['die', 100]]), S('grub', 3, 76, 60, 3, [['stand', 90], ['die', 100]]), { k: 'grub', side: 0, x: 400, y: 260, from: 10, beats: [['walk', 60], ['stand', 260]] }, { k: 'grub', side: 3, x: 860, y: 520, from: 0, beats: [['walk', 40], ['stand', 300]] }, { k: 'grub', side: 1, x: 250, y: 560, from: 0, beats: [['walk', 70], ['stand', 300]] },
      S('raider', 0, 68, 60, 0, [['walk', 90], ['stand', 20], ['hurt', 13], ['die', 100]]), S('raider', 2, 206, 130, 5), { k: 'raider', side: 3, x: 960, y: 500, from: 0, beats: [['walk', 400, 11]] }, { k: 'raider', side: 1, x: 330, y: 470, from: 0, beats: [['walk', 100, 3], ['stand', 60], ['walk', 200]] },
      S('archer', 0, 50, 20, 0, [['walk', 26, 0, 1], ['stand', 30, 0, 0], ['attack', 64], ['stand', 190]]), S('archer', 2, 88, 26, 3, [['walk', 30, 0, 1], ['attack', 64, 0, 2], ['stand', 190]]), { k: 'archer', side: 2, x: 1010, y: 160, from: 0, beats: [['stand', 60], ['walk', 18, 0, 1], ['attack', 64, 0, 2], ['stand', 200]] },
      S('giant', 0, 150, 110, 0, [['stand', 6], ['hurt', 14], ['die', 200]]),
    ].map((a) => a as Actor) };
  },
};

/** A picture seen through (so that he hides nothing of what strikes him). */
const faded = (p: Pic): Pic => { const d = new Uint8ClampedArray(p.pw * p.ph * 4); for (let y = 0; y < p.ph; y++) for (let x = 0; x < p.pw; x++) { const s = ((p.y0 + y) * p.w + p.x0 + x) * 4; d.set([p.d[s], p.d[s + 1], p.d[s + 2], p.d[s + 3] * 0.42], (y * p.pw + x) * 4); } return { ...p, d, w: p.pw, x0: 0, y0: 0 }; };
// ---- how each stands, goes, is hurt and dies: a row from the front, a row from behind
if (part.startsWith('ends:')) {
  const k = part.slice(5);
  const [cw, ch, cx, cy] = k === 'giant' ? [280, 230, 150, 176] : [138, 124, 62, 92];
  const N = (m: Move): number => clipOf(k, m).frames;
  const list: [Move, number][] = [['stand', 0], ['walk', 0], ['walk', Math.round(N('walk') / 4)], ['walk', Math.round(N('walk') / 2)], ['walk', Math.round((N('walk') * 3) / 4)], ['hurt', 2], ['hurt', 6], ...[0.05, 0.13, 0.24, 0.36, 0.5, 0.66, 0.99].map((q): [Move, number] => ['die', Math.round(q * (N('die') - 1))])];
  const big = new Px(cw * list.length, ch * 2);
  const g = sand('mid');
  [0, 1].forEach((side, r) => list.forEach(([m, f], i) => {
    const p = new Px(W, H);
    p.d.set(g.d);
    if (m !== 'die' || f < N('die') * 0.4) shadow(p, cx, cy, RAD[k]);
    lay(p, picOf(k, m, f, side), cx, cy);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (let q = 0; q < 4; q++) big.d[((r * ch + y) * big.w + i * cw + x) * 4 + q] = x === 0 || y === 0 ? (q === 3 ? 255 : 60) : p.d[(y * W + x) * 4 + q];
  }));
  fs.writeFileSync(out, encodePng(big.w, big.h, Buffer.from(big.d.buffer)));
  process.exit(0);
}
// ---- its attack, frame by frame: the floor held still, him standing where the blow lands
if (part.startsWith('sheet:')) {
  const k = part.slice(6);
  const c = clipOf(k, 'attack');
  const hit = c.hit as number;
  const list: number[] = [];
  for (let f = 0; f < c.frames; f += Math.abs(f - hit) <= (k === 'devil' ? 3 : 4) || Math.abs(f + 1 - hit) <= 4 ? 1 : k === 'giant' ? 5 : 3) list.push(f);
  const [cw, ch, hx, hy] = ({ jackal: [310, 190, 150, 100], devil: [340, 240, 120, 130], grub: [200, 150, 118, 112], raider: [220, 160, 132, 122], archer: [180, 130, 220, 200], giant: [430, 400, 300, 340] } as Record<string, number[]>)[k];
  const cols = Math.max(4, Math.floor(1700 / cw));
  const rows = Math.ceil(list.length / cols);
  const a = striking(k, 0, [['attack', c.frames]], hit, k === 'archer' ? [80 + 190 * 0.8165, 108 + 190 * 0.408] : [hx, hy]);
  const g = sand('lit');
  const big = new Px(cw * cols, ch * rows);
  list.forEach((f, i) => {
    const p = new Px(W, H);
    p.d.set(g.d);
    const me = at(a, f);
    const him = heroOf(sideTo(-1, -0.5), 0, 0);
    shadow(p, me.x, me.y, RAD[k]);
    const show = [{ y: me.y, go: (): void => lay(p, picOf(k, 'attack', f, 0), me.x, me.y) }];
    if (k !== 'archer') { shadow(p, hx, hy, 20); show.push({ y: -1, go: () => lay(p, faded(him), hx, hy) }); }
    show.sort((u, v) => u.y - v.y).forEach((o) => o.go());
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const line = x === 0 || y === 0;
      const s = (y * W + x) * 4;
      const o = ((Math.floor(i / cols) * ch + y) * big.w + (i % cols) * cw + x) * 4;
      for (let q = 0; q < 3; q++) big.d[o + q] = line ? 60 : p.d[s + q];
      big.d[o + 3] = 255;
    }
  });
  fs.writeFileSync(out, encodePng(big.w, big.h, Buffer.from(big.d.buffer)));
  fs.writeFileSync(`${out}.json`, JSON.stringify({ list, cw, ch, cols, hit }));
  process.exit(0);
}

const S = SCENES[part]();
const G = S.actors;
const blows: Blow[] = [];
/** What each blow does to him: how long the game holds, how the screen kicks, how far he is thrown. */
const HITS: Record<string, { hold: number; kick: number; throw: number; up: number; long: number }> = {
  jackal: { hold: 1, kick: 3, throw: 12, up: 0, long: 8 }, devil: { hold: 1, kick: 5, throw: 0, up: 46, long: 26 }, grub: { hold: 2, kick: 4, throw: 6, up: 0, long: 8 },
  raider: { hold: 2, kick: 7, throw: 30, up: 12, long: 12 }, archer: { hold: 1, kick: 3, throw: 10, up: 0, long: 8 }, giant: { hold: 4, kick: 16, throw: 74, up: 50, long: 20 },
};
const FLY = 4;
interface Sand { t: number; x: number; y: number; size: number }
const puffs: Sand[] = [];
const cracks: Sand[] = [];
for (const a of G) {
  let t = a.from;
  a.beats.forEach(([m, n]) => {
    const t0 = t;
    const see = (f: number): P2 => { const p = at(a, t0 + f); return [p.x, p.y]; };
    if (m === 'attack' && t0 + (clipOf(a.k, m).hit as number) < S.n) {
      const hit = clipOf(a.k, m).hit as number;
      const p = at(a, t0 + hit);
      // (only a blow that has him before it lands on him)
      const K = DESERT[a.k] as unknown as Kind<unknown>;
      const w = K.weapon(clipOf(a.k, m).pose(hit));
      const lands = onScreen(a.k, p.side, [w[0], w[1]]);
      const q: P2 = [p.x + lands[0], p.y + lands[1]];
      const near = a.k === 'archer' || Math.hypot(q[0] - S.hero[0], (q[1] - S.hero[1]) * 2) < 60;
      if (near) blows.push({ t: t0 + hit + (a.k === 'archer' ? FLY : 0), k: a.k, from: [p.x, p.y], a });
      if (a.k === 'giant') { puffs.push({ t: t0 + hit, x: q[0], y: q[1], size: 92 }); cracks.push({ t: t0 + hit, x: q[0], y: q[1], size: 130 }); }
      if (a.k === 'jackal') { puffs.push({ t: t0 + 18, x: see(18)[0], y: see(18)[1], size: 15 }); puffs.push({ t: t0 + 31, x: see(33)[0], y: see(33)[1], size: 17 }); puffs.push({ t: t0 + 48, x: see(48)[0], y: see(48)[1], size: 10 }); }
      if (a.k === 'raider') puffs.push({ t: t0 + 24, x: p.x + lands[0] * 0.4, y: p.y + lands[1] * 0.4, size: 14 });
    }
    if (m === 'walk' && a.k === 'giant') for (let f = 0; f < Math.min(n, S.n - t0); f++) for (const [ph, l] of [[0, -20], [26, 19]] as const) if ((f + (a.beats[0][2] ?? 0)) % 52 === ph) { const p = see(f); const s = onScreen('giant', a.side, [16, l]); puffs.push({ t: t0 + f, x: p[0] + s[0], y: p[1] + s[1], size: 26 }); }
    if (m === 'die' && a.k === 'giant') for (const f of [16, 24, 36, 46, 56, 64, 79]) { const p = see(f); puffs.push({ t: t0 + f, x: p[0] + (hash(f, 1, 1) - 0.5) * 70, y: p[1] + (hash(f, 2, 1) - 0.5) * 30, size: f > 60 ? 52 : 34 }); }
    if (m === 'die' && (a.k === 'raider' || a.k === 'archer')) { const p = see(26); puffs.push({ t: t0 + 26, x: p[0] + 12, y: p[1] + 6, size: 20 }); }
    if (m === 'die' && a.k === 'jackal') { const p = see(10); puffs.push({ t: t0 + 9, x: p[0], y: p[1], size: 14 }); }
    t += n;
  });
}
blows.sort((a, b) => a.t - b.t);

interface Him { x: number; y: number; up: number; white: number; pic: Pic; inside: Actor | null }
/** HIM, frame by frame: standing to what comes at him; struck, thrown, swung round inside a devil; on his feet and back; and his own blows,
 *  each landing on the frame something near him is hurt or killed. */
const landed: { t: number; k: string; x: number; y: number }[] = [];
const HIM: Him[] = [];
{
  const swings: { t: number; a: Actor }[] = [];
  for (const a of G) {
    let t = a.from;
    a.beats.forEach(([m, n], i) => {
      if ((m === 'hurt' || (m === 'die' && a.beats[i - 1][0] !== 'hurt')) && t < S.n) swings.push({ t: t - 10, a });
      t += n;
    });
  }
  let x = S.hero[0];
  let y = S.hero[1];
  let b: Blow | null = null;
  let x0 = x;
  let y0 = y;
  let sw: { t: number; side: number } | null = null;
  for (let t = 0; t < S.n; t++) {
    const hits = blows.filter((q) => q.t === t);
    if (hits.length && !(b && b.k === 'devil' && t < b.t + HITS.devil.long) && Math.hypot(x - S.hero[0], y - S.hero[1]) < 40) { b = hits[0]; x0 = x; y0 = y; sw = null; landed.push({ t, k: b.k, x, y }); }
    let up = 0;
    let white = 0;
    let pic: Pic | null = null;
    let inside: Actor | null = null;
    if (b && t < b.t + HITS[b.k].long) {
      const h = HITS[b.k];
      const k = (t - b.t) / h.long;
      if (t - b.t < 2) white = 0.85;
      up = Math.sin(k * Math.PI) * h.up;
      if (b.k === 'devil') {
        const p = at(b.a, t);
        const lean = onScreen('devil', p.side, [16, 0]);
        x += (p.x + lean[0] - x) * 0.6;
        y += (p.y + lean[1] - y) * 0.6;
        inside = b.a;
        pic = heroOf(EIGHT[(t - b.t) % 8], 0, 0);
      } else {
        const d = Math.atan2((y0 - b.from[1]) * 2, x0 - b.from[0]);
        const o = Math.sin(k * Math.PI * 0.5);
        x = x0 + Math.cos(d) * h.throw * o;
        y = y0 + Math.sin(d) * 0.5 * h.throw * o;
        if (h.up > 10 && k > 0.08 && k < 0.92) pic = heroPic(1053 + (Math.floor(k * 3) % 2) * 27);
      }
    } else {
      const s = swings.find((q) => q.t === t);
      if (s) { const p = at(s.a, t + 10); sw = { t, side: sideTo(p.x - x, p.y - y) }; }
      const hx = S.hero[0] - x;
      const hy = S.hero[1] - y;
      const far = Math.hypot(hx, hy * 2);
      if (sw && t < sw.t + 24) pic = heroOf(sw.side, 14, t - sw.t);
      else if (far > 3) {
        const go = Math.min(6, far);
        x += (hx / far) * go;
        y += (hy / far) * go;
        pic = heroOf(sideTo(hx, hy), 2, t % 15);
      }
    }
    if (!pic) {
      const next = blows.find((q) => q.t >= t - 2) ?? blows[blows.length - 1];
      const p = at(next.a, Math.min(t, next.t));
      pic = heroOf(sideTo(p.x - x, p.y - y), 0, Math.floor(t / 3) % 12);
    }
    HIM.push({ x, y, up, white, pic, inside });
  }
}

function frame(t: number): { px: Px; kick: number } {
  const px = new Px(W, H);
  px.d.set(S.on.d);
  for (const c of cracks) broken(px, c.x, c.y, (t - c.t) / 30, c.size);
  const now = G.map((a) => ({ a, p: at(a, t) })).filter(({ a, p }) => !p.gone && t >= a.from - 0 && p.x > -260 && p.x < W + 260 && p.y > -60 && p.y < H + 300);
  const him = HIM[t];
  const { x: hx, y: hy, up, white, pic } = him;
  for (const { a, p } of now) if (!(a.k === 'grub' && (p.m === 'walk' || p.m === 'attack')) && !(p.m === 'die' && p.f > 20)) shadow(px, p.x, p.y, RAD[a.k]);
  shadow(px, hx, hy, 20);
  const all: { y: number; go: () => void }[] = now.map(({ a, p }) => ({ y: p.m === 'die' && p.f > 12 ? p.y - 14 : p.y, go: () => { if (a !== him.inside) lay(px, picOf(a.k, p.m, p.f, p.side), p.x, p.y); } }));
  all.push({ y: him.inside ? at(him.inside, t).y : hy, go: () => {
    if (!him.inside) { lay(px, pic, hx, hy - up, white); return; }
    // (inside it: its far sand, him, its near sand torn open in streaks before him)
    const p = at(him.inside, t);
    const { far, near } = devilApart(p.f, p.side);
    const C = DESERT.devil.C;
    lay(px, cut(far, C), p.x, p.y);
    lay(px, pic, hx, hy - up, white);
    const X0 = Math.round(hx) - pic.ax - Math.round(p.x) + C.ax;
    const Y0 = Math.round(hy - up) - pic.ay - Math.round(p.y) + C.ay;
    for (let y = Math.max(0, Y0); y < Math.min(near.h, Y0 + pic.ph); y++) for (let x = Math.max(0, X0); x < Math.min(near.w, X0 + pic.pw); x++) if (hash(Math.floor((x + y / 2 + t * 5) / 7), y, t) < 0.66) near.d[(y * near.w + x) * 4 + 3] = 0;
    lay(px, cut(near, C), p.x, p.y);
  } });
  all.sort((a, b) => a.y - b.y).forEach((o) => o.go());
  for (const p of puffs) crown(px, p.x, p.y, (t - p.t) / 30, p.size, Math.round(p.x));
  // (an arrow on its way to him)
  for (const b of blows) if (b.k === 'archer' && t >= b.t - FLY && t < b.t) {
    const k = (t - b.t + FLY + 0.6) / FLY;
    const s: P2 = [b.from[0], b.from[1] - 50];
    const e: P2 = [S.hero[0], S.hero[1] - 32];
    const L = Math.hypot(e[0] - s[0], e[1] - s[1]);
    const u: P2 = [(e[0] - s[0]) / L, (e[1] - s[1]) / L];
    for (let r = 0; r < 70; r++) { const x = s[0] + (e[0] - s[0]) * k - u[0] * r; const y = s[1] + (e[1] - s[1]) * k - u[1] * r; if ((x - s[0]) * u[0] + (y - s[1]) * u[1] < 12) break; dot(px, x, y, r < 5 ? '#ffffff' : r < 26 ? '#4c3230' : r % 2 ? '#ff4f8a' : '#ffb070', r < 5 ? 3 : 2, r < 26 ? 255 : 255 - (r - 26) * 5); }
  }
  for (const b of landed) spark(px, b.x, b.y - (b.k === 'grub' ? 22 : 34), t - b.t, b.k === 'giant' ? 40 : b.k === 'raider' ? 26 : 17);
  let kick = 0;
  for (const b of landed) if (t >= b.t && t < b.t + 9) kick = Math.max(kick, HITS[b.k].kick * (1 - (t - b.t) / 9));
  for (const p of puffs) if (p.size > 24 && p.size < 60 && t >= p.t && t < p.t + 6) kick = Math.max(kick, 2.5 * (1 - (t - p.t) / 6));
  return { px, kick };
}
const [f0, f1] = range ? range.split(',').map(Number) : [0, S.n];
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-c:v', 'ffv1', out], { stdio: ['pipe', 'inherit', 'inherit'] });
let n = 0;
const push = async (px: Px, kick: number): Promise<void> => {
  const dx = Math.round(Math.sin(n * 2.7) * kick);
  const dy = Math.round(Math.cos(n * 3.9) * kick * 0.8);
  const b = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    const sy = Math.max(0, Math.min(H - 1, y + dy));
    for (let x = 0; x < W; x += 1) { const s = (sy * W + Math.max(0, Math.min(W - 1, x + dx))) * 4; const o = (y * W + x) * 4; b[o] = px.d[s]; b[o + 1] = px.d[s + 1]; b[o + 2] = px.d[s + 2]; b[o + 3] = 255; }
  }
  n++;
  if (!ff.stdin.write(b)) await new Promise<void>((r) => ff.stdin.once('drain', () => r()));
};
for (let t = f0; t < f1; t++) {
  const { px, kick } = frame(t);
  await push(px, kick);
  // (the game's hold at the hit)
  const b = landed.find((q) => q.t === t - 1);
  if (b) for (let i = 0; i < HITS[b.k].hold; i++) await push(px, kick);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
console.log(part, n, 'frames;', blows.map((b) => `${b.k}@${b.t}`).join(' '), `${(process.uptime()).toFixed(0)} s`);
