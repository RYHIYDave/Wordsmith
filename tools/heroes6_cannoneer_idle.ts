// THE HARBOUR BRUTE'S STANCE, WALK AND RUN, PAINTED TO FILES (heroes6, 11 Dec 2026): every frame of his stance (90), his walk
// (28) and his run (20) from in front and from behind (truly turned, +90°, as the Brawler is), each a PNG of the painter's own pixels on the
// Brawler's canvas, the cyan smoke out of the bore laid in where it is not behind him; and the Brawler (the Veteran, as the
// game has him: dev/veteran_moves.ts) standing (60) and running (16), for the measure. tools/heroes6_cannoneer_films.py makes
// the films and the strip of them.
//   npx tsx tools/heroes6_cannoneer_idle.ts <out dir> [idle,walk,run,brawler]
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { BRUTE_CANVAS, sculptBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { IDLE_LONG, RUN, WALK, idleAt, runAt, smokeAt, walkAt } from '../src/dev/heroes6/cannoneer_moves';
import type { Puff } from '../src/dev/heroes6/cannoneer_moves';
import { draw } from '../src/dev/sculpt';
import type { Drawn } from '../src/dev/sculpt';
import { CYAN } from '../src/art/kit';
import { VET_RUN, VET_STAND, spinAt, vetAt } from '../src/dev/veteran_moves';
import { paintVeteran } from '../src/dev/sculpt_veteran';

const out = process.argv[2] ?? 'shots/heroes6/cannoneer_idle';
const only = new Set((process.argv[3] ?? 'idle,walk,run,brawler').split(','));
const save = (dir: string, i: number, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, dir, `f${String(i).padStart(3, '0')}.png`), encodePng(px.w, px.h, px.d));
};
const VIEWS = [['front', 0], ['back', 90]] as const;

const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TONES = [rgb(CYAN[0]), rgb(CYAN[2]), rgb(CYAN[3])];
const smooth = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** A number from 0 to 1 that a puff's seed always gives the same (its lobes lie their own way, frame after frame). */
const hash = (n: number): number => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

interface Lobe { x: number; y: number; r: number }
const inClump = (lobes: Lobe[], X: number, Y: number): boolean => lobes.some((l) => (X - l.x) ** 2 + (Y - l.y) ** 2 <= l.r * l.r);

/**
 * A PUFF'S CLUMP, in canvas pixels: a round core with lobes bulging out of it (a real cloud's shape, not a disc). Fresh, the
 * lobes sit close round the core, one rounded clump; as it goes the core shrinks away and the lobes drift apart and up, each
 * smaller, so the clump breaks into little wisps; a lobe under a pixel is gone whole (never thinned into dots).
 */
function clumpOf(cx: number, cy: number, r: number, gone: number, seed: number, wisp: boolean): Lobe[] {
  const brk = smooth(0.35, 1, gone);
  const out: Lobe[] = [];
  // (the thin wisp's small puffs: one round body each, swelling as it rises; late, it splits in two that part and shrink, each
  // gone whole before it is a lone pixel)
  if (wisp) {
    const split = smooth(0.5, 0.92, gone);
    const one = r * (1 - brk * 0.3) * (1 - split * 0.42);
    // (gone whole before it is a speck: 1.05 and 1.4 below until 18 Dec 2026, when, drawn 1.45 times bigger, the fading puffs
    // broke into specks of two or three pixels)
    if (one < 1.6) return [];
    if (split <= 0) return [{ x: cx, y: cy, r: one }];
    const a = hash(seed) * Math.PI;
    const far = r * 0.6 * split;
    return [-1, 1].map((k) => ({ x: cx + Math.cos(a) * far * k, y: cy + Math.sin(a) * far * k * 0.6 - split * r * 0.4, r: one }));
  }
  const core = r * 0.78 * (1 - brk * 1.15);
  if (core >= 1.4) out.push({ x: cx, y: cy, r: core });
  const n = r < 3.6 ? 3 : 5;
  const turn = hash(seed) * Math.PI * 2;
  for (let j = 0; j < n; j++) {
    const a = turn + (j / n) * Math.PI * 2 + (hash(seed + j * 13) - 0.5) * 1.1;
    const far = r * (0.42 + 0.12 * hash(seed + j * 5)) * (1 + brk * 1.1);
    const lr = r * (0.5 + 0.16 * hash(seed + j * 29)) * (1 - brk * 0.72);
    if (lr < 2.2) continue;
    // (the screen's y runs down: a lobe drifts up, and a little the way it lies, as it breaks away)
    out.push({ x: cx + Math.cos(a) * far, y: cy + Math.sin(a) * far * 0.85 - brk * r * 0.5, r: lr });
  }
  return out;
}

/**
 * THE SMOKE laid into a painted frame: each puff a clump of round lobes in the friend's cyan, three tones lit from the upper left
 * (each lobe's upper left lightest, its lower right darkest, the clump as a whole darker to its lower right too), its edge crisp;
 * fresh smoke brighter than old. It thins by breaking up, never by dots in a grid. Laid in only where nothing of him is nearer.
 */
function smokeInto(dr: Drawn, at: (p: readonly [number, number, number]) => readonly [number, number, number], puffs: Puff[]): void {
  const { px, z, st } = dr;
  const W = px.w;
  // (the oldest first, so the fresh ones lie over them)
  for (const pf of [...puffs].sort((a, b) => b.gone - a.gone)) {
    const sp = at(pf.p);
    const [cx, cy] = st.at(sp);
    const near = st.near(sp);
    const lobes = clumpOf(cx, cy, pf.r, pf.gone, pf.seed, pf.glow === 0);
    if (!lobes.length) continue;
    const x0 = Math.floor(Math.min(...lobes.map((l) => l.x - l.r)));
    const x1 = Math.ceil(Math.max(...lobes.map((l) => l.x + l.r)));
    const y0 = Math.floor(Math.min(...lobes.map((l) => l.y - l.r)));
    const y1 = Math.ceil(Math.max(...lobes.map((l) => l.y + l.r)));
    const R = Math.max(1, pf.r * 1.3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || y < 0 || x >= W || y >= px.h) continue;
        const X = x + 0.5;
        const Y = y + 0.5;
        // (each lobe a ball: the pixel shows the ball whose face stands nearest the eye there)
        let top = -1;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        let lr = 1;
        for (const l of lobes) {
          const dx = (X - l.x) / l.r;
          const dy = (Y - l.y) / l.r;
          const q = 1 - dx * dx - dy * dy;
          if (q < 0) continue;
          const h = Math.sqrt(q) * l.r;
          if (h > top) {
            top = h;
            nx = dx;
            ny = dy;
            nz = Math.sqrt(q);
            lr = l.r;
          }
        }
        if (top < 0) continue;
        const i = y * W + x;
        if (z[i] > near + 0.6) continue;
        // (lit from the upper left and a little in front: the ball's own round, and the clump's as a whole a shade darker to
        // its lower right; fresh smoke brighter than old)
        // (a small ball takes the clump's light, so it is not split pixel by pixel into three tones; a big one its own round)
        const own = Math.min(1, Math.max(0, (lr - 1.2) / 2.5));
        const ball = -nx * 0.62 - ny * 0.62 + nz * 0.48;
        const clump = 0.48 - ((X - cx) + (Y - cy)) / (R * 1.414) * 0.85;
        const lit = ball * own + clump * (1 - own) + 0.25 * pf.glow * (1 - pf.gone) - 0.14 * pf.gone;
        // (the darkest tone only on the clump's shaded rim, its lower right edge, never speckled inside it: smoke stays smoke
        // on the dark floor)
        const rim = !inClump(lobes, X + 1, Y) || !inClump(lobes, X, Y + 1);
        const t = lit > 0.55 ? 2 : lit > -0.3 || !rim ? 1 : 0;
        const [r, g, b] = TONES[t];
        px.d[i * 4] = r;
        px.d[i * 4 + 1] = g;
        px.d[i * 4 + 2] = b;
        px.d[i * 4 + 3] = 255;
      }
    }
  }
}

function brute(dir: string, n: number, frame: (f: number) => ReturnType<typeof idleAt>, smoke?: (f: number) => Puff[]): void {
  for (const [view, turn] of VIEWS) {
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      const fig = sculptBrute(frame(f).hold, turn);
      const dr = draw(fig.sc, 'front', BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, CYAN[2]);
      // (the smoke grown with him: its puffs where they were on him, each as much bigger)
      if (smoke) smokeInto(dr, (p) => fig.sc.at(p), smoke(f).map((pf) => ({ ...pf, r: pf.r * fig.sc.zoom })));
      save(`${dir}_${view}`, f, dr.px);
    }
    console.log(`${dir} ${view}: ${n} frames, ${Date.now() - t0} ms`);
  }
}

if (only.has('idle')) brute('idle', IDLE_LONG, idleAt, smokeAt);
if (only.has('walk')) brute('walk', WALK.long, walkAt);
if (only.has('run')) brute('run', RUN.long, runAt);
if (only.has('brawler')) {
  for (const m of [VET_STAND, VET_RUN]) {
    for (const [view, turn] of VIEWS) {
      for (let f = 0; f < m.long; f++) save(`brawler_${m.id}_${view}`, f, paintVeteran(vetAt(m, f), turn + spinAt(m, f)).px);
      console.log(`brawler ${m.id} ${view}: ${m.long} frames`);
    }
  }
}
fs.writeFileSync(path.join(out, 'films.json'), JSON.stringify({ idle: IDLE_LONG, walk: WALK.long, walkPace: WALK.pace, run: RUN.long, runPace: RUN.pace, brawlerStand: VET_STAND.long, brawlerRun: VET_RUN.long, brawlerPace: 4.6, fps: 30 }));
