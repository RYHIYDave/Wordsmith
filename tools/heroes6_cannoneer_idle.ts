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

/** A 4 x 4 ordered threshold: smoke thins out pixel by pixel as it goes, never blurred (crisp pixels). */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TONES = [rgb(CYAN[0]), rgb(CYAN[2]), rgb(CYAN[3])];

/**
 * THE SMOKE laid into a painted frame: each puff a soft-edged round of the friend's cyan in three tones, lit from the upper left
 * (its upper left side lightest, its lower right darkest), thinned out by the ordered threshold as it goes; only where nothing
 * of him is nearer the eye than it.
 */
function smokeInto(dr: Drawn, at: (p: readonly [number, number, number]) => readonly [number, number, number], puffs: Puff[]): void {
  const { px, z, st } = dr;
  const W = px.w;
  // (the oldest first, so the fresh ones lie over them)
  for (const pf of [...puffs].sort((a, b) => b.gone - a.gone)) {
    const sp = at(pf.p);
    const [cx, cy] = st.at(sp);
    const near = st.near(sp);
    const r = pf.r;
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        if (x < 0 || y < 0 || x >= W || y >= px.h) continue;
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 1) continue;
        // (whole while fresh, its edge crisp; thinned pixel by pixel only as it goes, from its rim inward)
        const thin = pf.gone < 0.5 ? 0 : (pf.gone - 0.5) / 0.5;
        if (thin > 0 && (1 - thin) * Math.min(1, (1.15 - d) * 2.2) <= BAYER[(y & 3) * 4 + (x & 3)]) continue;
        const i = y * W + x;
        if (z[i] > near + 0.6) continue;
        // (lit from the upper left; fresh smoke brighter than old)
        const lit = -(dx + dy) / (r * 1.414) + 0.35 * pf.glow * (1 - pf.gone) - 0.25 * pf.gone - 0.15 * (1 - pf.glow);
        const t = lit > 0.3 ? 2 : lit > -0.35 ? 1 : 0;
        const [R, G, B] = TONES[t];
        px.d[i * 4] = R;
        px.d[i * 4 + 1] = G;
        px.d[i * 4 + 2] = B;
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
      if (smoke) smokeInto(dr, (p) => fig.sc.at(p), smoke(f));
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
