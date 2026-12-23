// THE KING OF THE OPEN DUNES, HIS FILM at the phone's size (1266 x 584, 30 a second), the Brawler there for scale; and any moment of it as
// a still. The hold, the kick and the hero thrown are the film's, not yet the game's.
//   python3 tools/sandking_film.py <dir>                                   (first: the sand and the hero)
//   npx tsx tools/sandking_film.ts <dir> film <part> <parts>               writes <dir>/part<n>.mp4 (run the parts side by side)
//   npx tsx tools/sandking_film.ts <dir> strip <move> <front|side> <bare 0|1> <frame> ...    writes <dir>/<move>-<side>-<frame>.rgb
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { paintSandking, skStage } from '../src/art/sandking';
import type { SkPose } from '../src/art/sandking';
import { SK_MOVES, setDown } from '../src/art/sandking_moves';
import type { Home } from '../src/art/sandking_moves';
import type { MoreSide } from '../src/art/sides_more';

const W = 1266, H = 584;
const [dir, what, ...rest] = process.argv.slice(2);
const SANDW = 1900;
const sand = readFileSync(`${dir}/sand.rgb`);
interface HF { side: number; list: number; f: number; w: number; h: number; ax: number; ay: number; at: number }
const HERO: HF[] = JSON.parse(readFileSync(`${dir}/hero.json`, 'utf8'));
const heroPx = readFileSync(`${dir}/hero.rgba`);
/** How long a blow keeps hold of him before he is flung (the crusher's jaws), in frames. */
const HELD: Record<string, number> = { snap: 13 };
const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const sm = (v: number): number => clamp(v) ** 2 * (3 - 2 * clamp(v));

interface Man { x: number; y: number; z: number; walk: boolean; clock: number; white: boolean; show: boolean }
function frame(P: SkPose, side: MoreSide, who: boolean | 'took', ax: number, ay: number, man: Man, kick: number, seed: number): Buffer {
  const kx = Math.round(kick * Math.sin(seed * 2.7)), ky = Math.round(kick * Math.cos(seed * 3.9));
  const can = { w: W, h: H, ax: ax + kx, ay: ay + ky };
  const f = paintSandking(P, side, can, who);
  const st = skStage(side, can);
  const out = Buffer.alloc(W * H * 3);
  const ox = 950 - can.ax, oy = 560 - can.ay;
  for (let y = 0; y < H; y++) sand.copy(out, y * W * 3, ((y + oy) * SANDW + ox) * 3, ((y + oy) * SANDW + ox + W) * 3);
  // soft shadows on the sand
  const w2 = W >> 1, h2 = H >> 1;
  let sh = new Float32Array(w2 * h2);
  const oval = (x: number, y: number, r: number, k: number): void => {
    x /= 2; y /= 2; r /= 2;
    for (let j = Math.max(0, Math.ceil(y - r / 2)); j <= Math.min(h2 - 1, y + r / 2); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(w2 - 1, x + r); i++) if (((i - x) / r) ** 2 + ((j - y) / (r / 2)) ** 2 < 1) sh[j * w2 + i] = Math.max(sh[j * w2 + i], k);
  };
  if (who === true) for (const b of f.bones) for (let i = 0; i <= 8; i++) {
    const z = b.a[2] + (b.b[2] - b.a[2]) * (i / 8);
    if (z < -b.r) continue;
    const [x, y] = st.at([b.a[0] + (b.b[0] - b.a[0]) * (i / 8), b.a[1] + (b.b[1] - b.a[1]) * (i / 8), 0]);
    oval(x, y, b.r * 1.15 + 3, 0.6 - Math.min(0.32, Math.max(0, z - 50) * 0.0022));
  }
  const [mx, my] = st.at([man.x, man.y, 0]);
  if (man.show) oval(mx, my, 19, 0.62);
  for (let pass = 0; pass < 2; pass++) for (const [dx, n] of [[1, w2], [w2, h2]] as const) {
    void n;
    const q = new Float32Array(sh.length);
    for (let i = 3 * dx; i < sh.length - 3 * dx; i++) q[i] = (sh[i - 2 * dx] + sh[i - dx] + sh[i] + sh[i + dx] + sh[i + 2 * dx]) / 5;
    sh = q;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = sh[Math.min(h2 - 1, y >> 1) * w2 + Math.min(w2 - 1, x >> 1)];
    if (k > 0.004) { const i = (y * W + x) * 3; out[i] = out[i] * (1 - k) + 56 * k; out[i + 1] = out[i + 1] * (1 - k) + 42 * k; out[i + 2] = out[i + 2] * (1 - k) + 60 * k; }
  }
  // him and his sand
  const d = f.px.d;
  for (let k = 0, i = 0, j = 0; k < W * H; k++, i += 4, j += 3) { const a = d[i + 3] / 255; if (a > 0) for (let q = 0; q < 3; q++) out[j + q] = out[j + q] * (1 - a) + d[i + q] * a; }
  // the hero, among them by how near he is
  if (man.show) {
    const own = HERO.filter((q) => q.side === (side === 'front' ? 5 : 4) && q.list === (man.walk ? 2 : 0));
    const h = own[Math.floor(man.clock * (man.walk ? 16 : 20)) % own.length];
    const z0 = st.near([man.x, man.y, 0]);
    for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) {
      const p = h.at + (y * h.w + x) * 4, a = heroPx[p + 3] / 255;
      const X = Math.round(mx) - h.ax + x, Y = Math.round(my - man.z) - h.ay + y;
      if (a === 0 || X < 0 || Y < 0 || X >= W || Y >= H) continue;
      if (f.near[Y * W + X] > z0 + 0.5 * Math.max(0, h.ay - y) + 6) continue;
      const j = (Y * W + X) * 3;
      for (let q = 0; q < 3; q++) out[j + q] = man.white && a === 1 ? 255 : out[j + q] * (1 - a) + heroPx[p + q] * a;
    }
  }
  for (const l of f.lights) {
    const n = parseInt(l.color.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255], [wx, wy] = [l.x, l.y];
    for (let y = Math.max(0, Math.ceil(wy - l.r)); y < Math.min(H, wy + l.r); y++) for (let x = Math.max(0, Math.ceil(wx - l.r)); x < Math.min(W, wx + l.r); x++) {
      const k = Math.max(0, 1 - ((x - wx) ** 2 + (y - wy) ** 2) / l.r ** 2) ** 2 * l.a * 0.36, j = (y * W + x) * 3;
      for (let q = 0; q < 3; q++) out[j + q] = Math.min(255, out[j + q] + k * c[q]);
    }
  }
  return out;
}

type Name = keyof typeof SK_MOVES;
interface Shot { side: MoreSide; move: Name; from?: number; to?: number; home: Home; hero: number; heroY?: number; cam: readonly [number, number]; still?: number }
const A = 'front' as const, B = 'side' as const;
const FILM: Shot[] = [
  { side: A, move: 'stand', from: 32, to: 95, home: [-148, 0, 0], hero: 300, cam: [500, 400] },
  { side: A, move: 'walkOn', home: [-148, 0, 0], hero: 300, cam: [470, 420] },
  { side: A, move: 'tail', home: [0, 0, 0], hero: 297, cam: [440, 440] },
  { side: A, move: 'snap', home: [0, 0, 0], hero: 360, cam: [440, 410] },
  { side: A, move: 'thrust', home: [0, 0, 0], hero: 424, cam: [430, 390] },
  { side: A, move: 'sweep', home: [0, 0, 0], hero: 462, cam: [450, 370] },
  { side: A, move: 'hurt', home: [0, 0, 0], hero: 330, cam: [450, 380] },
  { side: A, move: 'burrow', home: [0, 0, 0], hero: 420, cam: [430, 390] },
  { side: A, move: 'travel', home: [90, 0, 0], hero: 420, cam: [400, 390] },
  { side: A, move: 'comeup', home: [90, 0, 0], hero: 370, cam: [400, 462] },
  { side: A, move: 'death', home: [90, 0, 0], hero: 520, heroY: 60, cam: [400, 372], still: 10 },
  { side: B, move: 'walkOn', home: [-148, 0, 0], hero: 300, cam: [430, 450] },
  { side: B, move: 'tail', home: [0, 0, 0], hero: 297, cam: [430, 455] },
  { side: B, move: 'snap', home: [0, 0, 0], hero: 360, cam: [430, 430] },
  { side: B, move: 'thrust', home: [0, 0, 0], hero: 424, cam: [430, 420] },
  { side: B, move: 'sweep', home: [0, 0, 0], hero: 462, cam: [560, 350] },
  { side: B, move: 'burrow', home: [0, 0, 0], hero: 440, cam: [470, 400] },
  { side: B, move: 'comeup', home: [90, 0, 0], hero: 460, cam: [430, 512], still: 8 },
];
interface Tick { shot: number; f: number; hold: number; since: number }
const ticks: Tick[] = [];
FILM.forEach((s, i) => {
  const m = SK_MOVES[s.move], a = s.from ?? 0, b = s.to ?? m.frames - 1;
  for (let f = a; f <= b; f++) {
    const blow = m.hit !== undefined && s.move !== 'comeup' && f === m.hit;
    const since = m.hit !== undefined && f >= m.hit ? f - m.hit : -1;
    ticks.push({ shot: i, f, hold: 0, since });
    if (blow) for (let h = 1; h <= (s.move === 'thrust' ? 2 : 3); h++) ticks.push({ shot: i, f, hold: h, since });
  }
  for (let q = 0; q < (s.still ?? 0); q++) ticks.push({ shot: i, f: b, hold: 0, since: 99 });
});
function shotFrame(t: Tick, n: number): Buffer {
  const s = FILM[t.shot], m = SK_MOVES[s.move], prev = t.shot > 0 && FILM[t.shot - 1].side === s.side ? FILM[t.shot - 1] : s;
  const into = t.f - (s.from ?? 0);
  // (the camera drifts over to each place in its first second, as the game's follows)
  const c = sm(into / 24), ax = Math.round(prev.cam[0] + (s.cam[0] - prev.cam[0]) * c), ay = Math.round(prev.cam[1] + (s.cam[1] - prev.cam[1]) * c);
  const struck = m.hit !== undefined && s.move !== 'comeup' && prev === prev;
  const back = (q: Shot, since: number): number => (SK_MOVES[q.move].hit === undefined || q.move === 'comeup' || since < 0 ? 0 : 74 * (1 - (1 - clamp((since - (HELD[q.move] ?? 0)) / 9)) ** 2));
  const was = prev === s ? s.hero : prev.hero + back(prev, 99);
  const w = clamp((into - 2) / 16);
  let x = was + (s.hero - was) * w, z = 0;
  if (struck && t.since >= 0) { x = s.hero + back(s, t.since); z = 26 * Math.sin(Math.PI * clamp((t.since - (HELD[s.move] ?? 0)) / 8)); }
  const man: Man = { x, y: (prev === s ? 0 : prev.heroY ?? 0) * (1 - w) + (s.heroY ?? 0) * w, z, walk: w > 0 && w < 1 && Math.abs(s.hero - was) > 6, clock: n / 30, white: struck && t.since === 0 && t.hold < 2, show: true };
  const kick = t.since < 0 || (s.move === 'comeup' ? t.since > 9 : t.since > 9) || !(struck || s.move === 'comeup') ? 0 : (t.hold ? 7 : 7 * (1 - t.since / 10));
  return frame(setDown(m.pose(t.f), s.home), s.side, m.who ? m.who(t.f) : true, ax, ay, man, kick, n);
}
if (what === 'film') {
  const part = Number(rest[0]), parts = Number(rest[1]);
  const a = Math.round((ticks.length * part) / parts), b = Math.round((ticks.length * (part + 1)) / parts);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', `${dir}/part${part}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let n = a; n < b; n++) if (!ff.stdin.write(shotFrame(ticks[n], n))) await new Promise((r) => ff.stdin.once('drain', r));
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  if (part === 0) console.log(ticks.length, 'frames,', (ticks.length / 30).toFixed(1), 's');
} else {
  const [move, side, bare, ...fs] = rest;
  const s = FILM.find((q) => q.move === move && q.side === side) ?? { ...FILM.find((q) => q.move === move)!, side: side as MoreSide, cam: side === 'side' ? [430, 430] as const : [430, 400] as const };
  const m = SK_MOVES[move as Name];
  for (const q of fs) {
    const f = Number(q), since = m.hit !== undefined && f >= m.hit ? f - m.hit : -1;
    let P = setDown(m.pose(f), s.home);
    if (bare === '1') P = { ...P, spray: [], curtain: [], pour: 0 };
    const x = s.hero + (since < 0 || move === 'comeup' ? 0 : 74 * (1 - (1 - clamp((since - (HELD[move] ?? 0)) / 9)) ** 2));
    writeFileSync(`${dir}/${move}-${side}-${f}.rgb`, frame(P, s.side, m.who ? m.who(f) : true, s.cam[0], s.cam[1], { x, y: s.heroY ?? 0, z: since < 0 || move === 'comeup' ? 0 : 26 * Math.sin(Math.PI * clamp((since - (HELD[move] ?? 0)) / 8)), walk: false, clock: 0, white: since === 0 && bare !== '1' && move !== 'comeup', show: true }, 0, 0));
  }
}
