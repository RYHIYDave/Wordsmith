// THE SNOW'S OTHER FIVE, pictures: node --import tsx tools/snowfolk_look.ts figs2 <out dir> [kind] [yaw yaw], or
// scene <out dir> half|xbow|wall|horse|engine|all (about 15 s each; the far army is kept in the out folder once painted)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { Shot } from '../src/art/snow_army';
import type { Canvas } from '../src/art/snow_kit';
import { FOLK_CANVAS, crossbowman, halfThawed } from '../src/art/snowfolk_men';
import { WALL_CANVAS, shieldWall } from '../src/art/snowfolk_wall';
import { HIGH_CANVAS, highHorse } from '../src/art/snowfolk_horse';
import { ENGINE_CANVAS, catapult } from '../src/art/snowfolk_engine';
import type { State } from '../src/art/snowfolk_kit';
import { flying, stuck, BOLT_CANVAS } from '../src/art/snowfolk_kit';
import { flown } from '../src/art/snowfolk_engine';
import { MAN_CANVAS, POSES, man } from '../src/art/snow_army';
import { hash } from '../src/art/snow_kit';
import { BROW, SNOW, Scene, castOf, lay, motes, oval, paintPlain, plates, steam, thawed, vn } from '../src/art/snow_battle';
import type { Mark, Placed, RGB } from '../src/art/snow_battle';
import { clash, farOff, finish, floorOf, heldOf, heroShade, png, setHero, toward, trail } from './snow_look';
import type { Held } from './snow_look';

type Make = (yaw: number, st: State) => Shot;
const KINDS: Readonly<Record<string, readonly [Make, Canvas]>> = {
  half: [halfThawed, FOLK_CANVAS], xbow: [crossbowman, FOLK_CANVAS], wall: [(y, s) => shieldWall(y, s), WALL_CANVAS], horse: [highHorse, HIGH_CANVAS], engine: [(y, s) => catapult(y, s), ENGINE_CANVAS],
};
const [what, out, only] = process.argv.slice(2);
if (what === 'figs2') {
  mkdirSync(out, { recursive: true });
  for (const [k, [make, C]] of Object.entries(KINDS)) {
    if (only && k !== only) continue;
    const t0 = Date.now();
    const cut = k === 'half' || k === 'xbow' ? [200, 150, 100, 122] : k === 'wall' ? [270, 220, 135, 160] : k === 'horse' ? [270, 230, 135, 190] : [400, 400, 200, 320];
    const [cw, ch, cx, cy] = cut, W = cw * 3, H = ch * 2, d = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < W * H; i++) d.set([214, 150, 156, 255], i * 4);
    (['ice', 'awake', 'blow'] as const).forEach((st, i) => [Number(process.argv[6] ?? 50), Number(process.argv[7] ?? 215)].forEach((yaw, j) => {
      const s = make(yaw, st).d.px;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const o = ((y - cy + C.ay) * s.w + x - cx + C.ax) * 4; if (s.d[o + 3]) d.set(s.d.subarray(o, o + 4), ((j * ch + y) * W + i * cw + x) * 4); }
    }));
    writeFileSync(`${out}/${k}.png`, png(W, H, d));
    console.log(k, Date.now() - t0, 'ms');
  }
}

// ------------------------------------------------------------------------------------------------ ON THE SNOW, AT THE PHONE'S SIZE
/** Where each stands; `yaw` null: toward the hero. */
interface Seat { k: string; st: State; x: number; y: number; yaw?: number; lean?: number }
interface Plan { hero: readonly [number, number]; ring: readonly [number, number]; seats: readonly Seat[]; men?: number }
const WIDE: Readonly<Record<string, number>> = { half: 18, xbow: 12, wall: 46, horse: 30, engine: 70 };
const PLANS: Readonly<Record<string, Plan>> = {
  half: { hero: [633, 330], ring: [330, 165], seats: [
    { k: 'half', st: 'ice', x: 180, y: 290, yaw: 60 }, { k: 'half', st: 'awake', x: 440, y: 270 }, { k: 'half', st: 'blow', x: 800, y: 262, yaw: 20 },
    { k: 'half', st: 'ice', x: 1080, y: 400, yaw: 205 }, { k: 'half', st: 'awake', x: 850, y: 420 }, { k: 'half', st: 'blow', x: 430, y: 430, yaw: 150 }] },
  xbow: { hero: [633, 330], ring: [330, 165], seats: [
    { k: 'xbow', st: 'ice', x: 180, y: 290, yaw: 50 }, { k: 'xbow', st: 'awake', x: 410, y: 262 }, { k: 'xbow', st: 'blow', x: 850, y: 258 },
    { k: 'xbow', st: 'ice', x: 1080, y: 400, yaw: 215 }, { k: 'xbow', st: 'awake', x: 880, y: 424 }, { k: 'xbow', st: 'blow', x: 390, y: 440 }] },
  wall: { hero: [625, 372], ring: [420, 200], seats: [
    { k: 'wall', st: 'ice', x: 150, y: 290, yaw: 45 }, { k: 'wall', st: 'awake', x: 420, y: 262, yaw: 42 }, { k: 'wall', st: 'blow', x: 800, y: 268, yaw: -48, lean: 82 },
    { k: 'wall', st: 'ice', x: 1110, y: 400, yaw: 222 }, { k: 'wall', st: 'awake', x: 870, y: 440, yaw: 222 }, { k: 'wall', st: 'blow', x: 430, y: 450, yaw: 138 }] },
  horse: { hero: [633, 345], ring: [420, 200], seats: [
    { k: 'horse', st: 'ice', x: 170, y: 310, yaw: 55 }, { k: 'horse', st: 'awake', x: 400, y: 290, yaw: 50 }, { k: 'horse', st: 'blow', x: 790, y: 292, yaw: -62 },
    { k: 'horse', st: 'ice', x: 1110, y: 420, yaw: 220 }, { k: 'horse', st: 'awake', x: 890, y: 455, yaw: 222 }, { k: 'horse', st: 'blow', x: 440, y: 432, yaw: 112 }] },
  engine: { hero: [645, 400], ring: [500, 230], seats: [
    { k: 'engine', st: 'ice', x: 115, y: 420, yaw: 50 }, { k: 'engine', st: 'awake', x: 345, y: 292, yaw: 50 }, { k: 'engine', st: 'blow', x: 850, y: 300, yaw: -45 },
    { k: 'engine', st: 'ice', x: 1165, y: 390, yaw: 222 }, { k: 'engine', st: 'awake', x: 975, y: 505, yaw: 222 }, { k: 'engine', st: 'blow', x: 395, y: 540, yaw: 128 }] },
  all: { hero: [633, 335], ring: [250, 125], men: 30, seats: [
    { k: 'wall', st: 'awake', x: 425, y: 282, yaw: 42 }, { k: 'engine', st: 'awake', x: 880, y: 282, yaw: -42 }, { k: 'horse', st: 'awake', x: 452, y: 446, yaw: 118 },
    { k: 'half', st: 'blow', x: 812, y: 418, yaw: -10 }, { k: 'xbow', st: 'awake', x: 640, y: 238 }] },
};
/** SNOW THROWN UP: torn tongues of it, each thrown its own way, lit on the sun's side and blue behind, powder round their ends; low toward
 *  the eye, high on the far side, so that whoever threw it is seen. */
function spray(S: Scene, x: number, y: number, tongues: number, far: number, high: number, a0: number, wide: number, seed: number, from = 8): void {
  for (let i = 0; i < tongues; i++) {
    const a = a0 + ((i + hash(i, 1, seed)) / tongues - 0.5) * wide, fore = Math.sin(a) > 0 ? 1 - (from > 8 ? 0.85 : 0.62) * Math.sin(a) : 1;
    const l = far * (0.5 + hash(i, 2, seed) * 0.6), hi = high * fore * (0.35 + hash(i, 3, seed) * 0.85), w0 = 5 + hash(i, 4, seed) * 7, bent = (hash(i, 5, seed) - 0.5) * 0.5;
    const N = Math.ceil(l * 1.6 + hi);
    for (let k = 0; k < N; k++) {
      const t = k / N, b = a + bent * t, q = from + t * l, up = Math.sin(t * 2.1 + 0.12) * hi;
      const gx = x + Math.cos(b) * q, gy = y + Math.sin(b) * q * 0.5, w = w0 * (1 - t) ** 0.7 + 0.8, near = 1.5 * gy + 0.5 * up;
      // (its breadth lies across the way it goes over the picture)
      const px = Math.cos(b) * l, py = Math.sin(b) * l * 0.5 - Math.cos(t * 2.1 + 0.12) * 2.1 * hi, pl = Math.hypot(px, py) || 1, cx = -py / pl * (px < 0 ? -1 : 1), cy = px / pl * (px < 0 ? -1 : 1);
      for (let v = -w; v <= w; v += 0.7) {
        const e = vn(v / 2.6 + i * 9, k / 9, seed) * 0.65 + vn(v / 1.3, k / 3.5 + i, seed + 1) * 0.35;
        if (e < 0.22 + t * 0.42 + (Math.abs(v) / w) ** 3 * 0.25) continue;
        const lit = -v / w * (Math.cos(b) > 0 ? 1 : 0.4) + (e - 0.5) * 1.6;
        S.at(gx + v * cx, gy - up + v * cy, near, SNOW[lit > 0.45 ? 10 : lit > 0 ? 8 : lit > -0.5 ? 6 : 3]);
      }
      if (hash(k, i, seed + 3) < 0.1 + t * 0.35) { const o = (hash(k, i, seed + 4) - 0.5) * (10 + t * 26), big = hash(k, i, seed + 6) > 0.8; S.at(gx + o, gy - up - hash(k, i, seed + 5) * 13 * t, near, SNOW[big ? 9 : 10]); if (big) { S.at(gx + o + 1, gy - up - hash(k, i, seed + 5) * 13 * t, near, SNOW[6]); } }
    }
  }
}
/** (the sky, the mountain and the far army: the same in every picture, so kept once in the out folder) */
function farOnce(S: Scene): void {
  const f = `${out}/far.raw`;
  if (existsSync(f)) { S.rgb.set(readFileSync(f)); return; }
  farOff(S); writeFileSync(f, S.rgb);
}
function scene(name: string): void {
  const P = PLANS[name], [hx, hy] = P.hero, S = new Scene(1266, 585);
  farOnce(S);
  const stand: { p: Placed; s: Shot; q: Seat }[] = [], marks: Mark[] = [];
  const held: Held[] = [{ at: floorOf(hx, hy), a: null, b: null, wide: 16 }];
  const add = (s: Shot, C: Canvas, q: Seat): void => { stand.push({ s, q, p: { d: s.d, ax: C.ax, ay: C.ay, x: q.x, y: q.y, ...(q.st === 'ice' ? { sink: 2.2 } : {}) } }); };
  for (const q of P.seats) { const [make, C] = KINDS[q.k], yaw = q.yaw ?? toward(q.x, q.y, hx, hy); add(q.lean === undefined ? make(yaw, q.st) : shieldWall(yaw, q.st, q.lean), C, q); held.push({ at: floorOf(q.x, q.y), a: null, b: null, wide: WIDE[q.k] }); }
  const warm = (x: number, y: number): number => Math.hypot((x - hx) / P.ring[0], (y - hy) / P.ring[1]);
  // THE ARMY among them: white outside the ring, awake in it
  let men = 0;
  const who = ['level', 'drive', 'high', 'stoop', 'reach', 'gape', 'knee'] as const, coats = ['red', 'gold', 'wine'] as const;
  for (let i = 0; men < (P.men ?? 0) && i < 900; i++) {
    const x = 20 + hash(i, 1, 77) * 1226, y = 236 + hash(i, 2, 77) * 320, w = warm(x, y);
    if (y < BROW(x) + 10 || (w > 0.92 && w < 1.12) || w < 0.4 || (y > 500 && x > 490 && x < 850) || (x > 1160 && y > 470)) continue;
    if (stand.some((o) => { const big = o.q.k === 'engine' ? 128 : o.q.k === 'wall' ? 82 : o.q.k === 'man' ? 46 : o.q.k === 'horse' ? 92 : 68; return Math.abs(o.p.x - x) < big && Math.abs(o.p.y - y) < big * 0.62; })) continue;
    const in0 = w < 1, yaw = in0 ? toward(x, y, hx, hy) : 107 + (hash(i, 3, 77) - 0.5) * 22;
    const s = man(yaw, { ...POSES[who[i % 7]], seed: i + 900, coat: coats[i % 3], ice: in0 ? 0 : 1.3, eyes: in0 ? 'awake' : 'shut', look: in0 ? yaw : 40, shout: 1, ...(in0 ? { shaft: [22, 50] as const } : {}) });
    const h = heldOf(s, x, y, 9);
    if (clash(h, held)) continue;
    held.push(h); men++;
    add(s, MAN_CANVAS, { k: 'man', st: in0 ? 'awake' : 'ice', x: Math.round(x), y: Math.round(y) });
    if (!in0) trail(marks, x, y, 5, i);
  }
  const more: Placed[] = [];
  const tracks: { x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const { q } of [...stand]) {
    const dx = hx - q.x, dy = hy - q.y, l = Math.hypot(dx, dy * 2);
    if (q.k === 'half' && q.st === 'blow') {
      // THE SLIDE: the way he came, polished; two of his own bowled over behind him
      const ux = dx / l, uy = dy / l;
      tracks.push({ x0: q.x - ux * 250, y0: q.y - uy * 250, x1: q.x, y1: q.y });
      ([[118, 1, 62, 26], [176, -1, -74, 8]] as const).slice(0, P.men ? 0 : 2).forEach(([b, sd, fall, up], i) => {
        const X = Math.round(q.x - ux * b - uy * 2 * sd * (dy < 0 ? -40 : 40)), Y = Math.round(q.y - uy * b + ux * 0.5 * sd * (dy < 0 ? -34 : 34));
        const s = man(100 + i * 70, { ...POSES.gape, kind: 'empty', handR: [14, -14, 50], handL: [8, 16, 54], footR: [-12, -6, 10], footL: [13, 6, 12], seed: 40 + i, coat: i ? 'gold' : 'wine', ice: 0.1, eyes: 'awake', shout: 1, fall: [fall, 24 * sd], lift: up });
        more.push({ d: s.d, ax: MAN_CANVAS.ax, ay: MAN_CANVAS.ay, x: X, y: Y });
      });
    }
    if (q.k === 'xbow' && q.st === 'blow') { const s = flying(toward(q.x, q.y, hx, hy), 46); more.push({ d: s.d, ax: BOLT_CANVAS.ax, ay: BOLT_CANVAS.ay + 40, x: Math.round(q.x + dx * 0.47), y: Math.round(q.y + dy * 0.47) }); }
    if (q.k === 'engine' && q.st === 'blow') {
      const t = q.y > hy ? 0.86 : 0.72, s = flown(toward(q.x, q.y, hx, hy), q.y > hy ? 190 : 120, 130);
      more.push({ d: s.d, ax: ENGINE_CANVAS.ax, ay: ENGINE_CANVAS.ay, x: Math.round(q.x + dx * t), y: Math.round(q.y + dy * t) });
    }
  }
  if (name === 'xbow' || name === 'all') for (let i = 0; i < (P.men ? 7 : 13); i++) {
    // THE FENCE: those that missed him, standing round
    const a = i * 0.49 + 0.35 + hash(i, 1, 5) * 0.2; if (Math.sin(a) < -0.9) continue; const r = 66 + hash(i, 2, 5) * 26, s = stuck(toward(0, 0, -Math.cos(a), -Math.sin(a) * 0.5) + (hash(i, 3, 5) - 0.5) * 50, i, 0.35);
    more.push({ d: s.d, ax: BOLT_CANVAS.ax, ay: BOLT_CANVAS.ay, x: Math.round(hx + Math.cos(a) * r), y: Math.round(hy + 4 + Math.sin(a) * r * 0.5) });
  }
  const all = [...stand.map((o) => o.p), ...more];
  for (const p of all) castOf(S, p);
  heroShade(S, 'hero_ready', hx, hy);
  const slid = (x: number, y: number, shut: boolean): RGB | null => {
    for (const t of tracks) {
      const vx = t.x1 - t.x0, vy = (t.y1 - t.y0) * 2, L = Math.hypot(vx, vy), a = ((x - t.x0) * vx + (y - t.y0) * 2 * vy) / L, b = (-(x - t.x0) * vy + (y - t.y0) * 2 * vx) / L + Math.sin(a / 46) * 5;
      const w = 20 + (vn(a / 14, 3, 4) - 0.5) * 5;
      if (a < (vn(b / 6, 1, 9)) * 40 || a > L) continue;
      if (Math.abs(b) < w) { const k = vn(b / 2.2, a / 70, 6) * 0.7 + vn(x / 24, y / 9, 8) * 0.3; return Math.abs(b) > w - 2.5 ? SNOW[1] : SNOW[k > 0.62 ? (shut ? 5 : 10) : k > 0.46 ? 4 : k > 0.32 ? 3 : 2]; }
      if (Math.abs(b) < w + 5 + vn(a / 9, b > 0 ? 1 : 5, 3) * 9) return SNOW[shut ? 4 : b * vx < 0 ? 10 : 7];
    }
    return null;
  };
  paintPlain(S, marks, [], (x, y) => 0.2 * Math.max(0, 1 - Math.hypot((x - hx) / 420, (y - hy) / 210)) - 0.2 * Math.max(0, (y - 470) / 115), () => 0, (x, y, shut) => slid(x, y, shut) ?? thawed(x, y, warm(x, y), 0, shut));
  for (const { p, q } of stand) oval(S, p.x, p.y, q.k === 'man' || q.k === 'xbow' ? 15 : q.k === 'half' ? 24 : q.k === 'horse' ? 26 : 30);
  for (const p of all) lay(S, p);
  oval(S, hx, hy, 17);
  setHero(S, 'hero_ready', hx, hy);
  for (const { p, q, s } of stand) {
    const dx = hx - p.x, dy = hy - p.y, l = Math.hypot(dx, dy), a = Math.atan2(dy * 2, dx), ux = dx / l, uy = dy / l, near = 1.5 * p.y + 60;
    if (q.st === 'awake') { const h = q.k === 'engine' ? 120 : q.k === 'horse' ? 110 : 60; for (let i = 0; i < (q.k === 'man' ? 1 : q.k === 'engine' ? 3 : 2); i++) steam(S, p.x - 2 + (i - 1) * (WIDE[q.k] ?? 0) * 0.5, p.y - h, 17, 48, 0.5, p.x + i * 9, near); if (q.k !== 'man') plates(S, p.x + ux * 14, p.y - h * 0.6, near + 30, 9, 40, Math.atan2(dy, dx), 3, p.x, 0.9); }
    if (q.st !== 'blow') continue;
    if (q.k === 'half') { for (const sd of [1, -1]) spray(S, p.x + ux * 12, p.y + uy * 8, 6, 50, 20, a + sd * 1.25, 1.0, p.x + sd); plates(S, p.x, p.y - 16, near, 12, 46, Math.atan2(-dy, -dx), 2.4, p.x, 1); }
    if (q.k === 'xbow') {
      // (the bolt gone from it, and the air it tore: broken dust in the ground's own colours)
      const n = (s as Shot & { nose: readonly [number, number, number] }).nose, W = s.g.W(n as unknown as [number, number, number]);
      const sx = p.x + (W[0] + W[1]) * 0.8165, sy = p.y + (W[0] - W[1]) * 0.40825 * -1 * -1 - W[2];
      const tx = hx - uy * 26, ty = hy - 34, L = Math.hypot(tx - sx, ty - sy), vx = (tx - sx) / L, vy = (ty - sy) / L;
      for (let i = 0; i < 150; i++) { const u = hash(i, 1, 8), o = (hash(i, 2, 8) - 0.5) * (5 + (1 - u) * 15) + Math.sin(u * 9) * 2, t = u * L * 0.5; if (vn(u * 12, i / 40, 8) > 0.42) for (let c = 0; c < 2 + hash(i, 4, 8) * 9; c++) S.at(sx + vx * (t + c) - vy * o, sy + vy * (t + c) + vx * o, near + 40, SNOW[[4, 6, 7, 5][i % 4]]); }
      for (let i = 0; i < 46; i++) { const r = hash(i, 5, 8) * 11, b = hash(i, 6, 8) * 6.3; S.at(sx + Math.cos(b) * r * 1.3, sy + Math.sin(b) * r, near + 40, SNOW[7 + (i % 3)]); }
      spray(S, p.x - ux * 14, p.y - uy * 7, 5, 30, 13, a + Math.PI, 1.8, p.x);
    }
    if (q.k === 'wall' && q.lean) {
      // FLAT: all along its front and out from under both its ends the snow is driven, as broad as it is
      const Y = (q.yaw ?? 0) * Math.PI / 180, at = (f: number, w: number): [number, number] => [p.x + (Math.sin(Y) * f + Math.sin(Y + Math.PI / 2) * w) * 1.1547, p.y + (Math.cos(Y) * f + Math.cos(Y + Math.PI / 2) * w) * 0.577];
      const [x0, y0] = at(0, 0), [x1, y1] = at(10, 0), [x2, y2] = at(0, 10), f = Math.atan2((y1 - y0) * 2, x1 - x0), side = Math.atan2((y2 - y0) * 2, x2 - x0);
      for (let i = -3; i <= 3; i++) { const [X, Y1] = at(84, i * 15); spray(S, X, Y1, 5, 50, 34, f + i * 0.09, 1.3, p.x + i); }
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const [X, Y1] = at(24 + i * 18, s * 50); spray(S, X, Y1, 4, 54, 46, side + (s < 0 ? Math.PI : 0), 1.2, p.x + 20 + i + s); }
      plates(S, ...at(80, 0), near + 60, 18, 90, -Math.PI / 2, 4, p.x, 1.4);
    } else if (q.k === 'wall') { spray(S, p.x - ux * 10, p.y - uy * 5, 10, 58, 24, a + Math.PI, 2.2, p.x); plates(S, p.x, p.y - 20, near, 16, 60, Math.atan2(-dy, -dx), 2.6, p.x, 1.1); }
    if (q.k === 'horse') { const X = p.x + ux * 40, Y = p.y + uy * 32; spray(S, X, Y, 22, 84, 62, a, 6.2, p.x, 24); plates(S, X + ux * 26, Y - 14, near + 50, 15, 110, -Math.PI / 2, 3.8, p.x, 1.5); }
    if (q.k === 'engine') { spray(S, p.x, p.y + 2, 26, 112, 13, a, 6.2, p.x); plates(S, p.x + ux * 20, p.y - 150, near + 90, 20, 60, Math.atan2(dy, dx), 3, p.x, 1.1); }
  }
  motes(S, 160, 3, (x, y) => warm(x, y) > 1.2);
  finish(S, 'screen', `${out}/s_${name}.png`);
  console.log('SCENE', name, stand.length - men, 'of the five,', men, 'spearmen');
}
if (what === 'scene') scene(only);

// (how large its pictures must be, over its three states and four ways of standing: the biggest box of each, and its colours)
if (what === 'size') {
  const [make, C] = KINDS[only], cols = new Set<number>();
  let x0 = 999, x1 = 0, y0 = 999, y1 = 0, cyan = 0;
  for (const st of ['ice', 'awake', 'blow'] as const) for (const yaw of [45, 135, 225, -45]) {
    const { w, h, d } = make(yaw, st).d.px;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (!d[o + 3]) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); cols.add(d[o] * 65536 + d[o + 1] * 256 + d[o + 2]); if (d[o] < 120 && d[o + 1] > 170 && d[o + 2] > 170) cyan++; }
  }
  const cut = x0 === 0 || y0 === 0 || x1 === C.w - 1 || y1 === C.h - 1;
  console.log('SIZE', only, `${x1 - x0 + 1} x ${y1 - y0 + 1}`, 'above the foot', C.ay - y0, 'colours', cols.size, 'cyan dots', cyan, cut ? 'CUT OFF BY ITS CANVAS' : 'whole');
}
