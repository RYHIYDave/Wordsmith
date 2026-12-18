// THE TEMPLAR'S BOOTS AND SKIRT, MEASURED (heroes6, 18 Dec 2026). His word on her films, 18 Dec: “Boots clipping through the
// skirt”. A boot is in the skirt where it is above the hem; there, any of its skin that lies outside the cloth is a boot
// come through the skirt. Every frame of her stance, walk and run: points all over each boot's skin, and of those above the
// hem the farthest any one lies out of the skirt (the cloth's own solids, each leg's and the back's), and the frames it does.
//   npx tsx tools/heroes6_templar_clip.ts [idle,walk,run] [a folder: the frames painted, plain and marked]
import { add, cross, dot, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { primDist } from '../src/dev/sculpt';
import type { Cone, Prim } from '../src/dev/sculpt';
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { draw } from '../src/dev/sculpt';
import { FRIEND_RIM } from '../src/art/hero3_knight';
import { MATRON_CANVAS, SKIRT_ON_SHIN } from '../src/dev/sculpt_matron3';
import { LONG, matronAt, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';

const save = (dir: string, name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), encodePng(px.w, px.h, px.d));
};
const CLOTH = new Set(['thigh', 'shin', 'skirt', 'between', 'fold', 'hem', 'seat']);
const BOOT = new Set(['laced', 'top']);
const HEM = 6.2;
/** Out of the cloth by more than this (a length of the figure; a pixel is about 0.6 of one) counts. */
export const SLACK = 0.1;

function coneSkin(c: Cone): V3[] {
  const ax = sub(c.b, c.a);
  const d = norm(ax);
  const o1 = norm(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const o2 = cross(d, o1);
  const pts: V3[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const r = c.ra + (c.rb - c.ra) * t;
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2;
      pts.push(add(add(c.a, mul(ax, t)), add(mul(o1, Math.cos(a) * r), mul(o2, Math.sin(a) * r))));
    }
  }
  // (its rounded top)
  for (let k = 0; k < 32; k++) for (const e of [0.4, 0.75]) {
    const a = (k / 32) * Math.PI * 2;
    pts.push(add(c.a, add(mul(d, -c.ra * Math.sin(e * Math.PI / 2)), add(mul(o1, Math.cos(a) * c.ra * Math.cos(e * Math.PI / 2)), mul(o2, Math.sin(a) * c.ra * Math.cos(e * Math.PI / 2))))));
  }
  return pts;
}

/** The points of a boot's skin above the hem and out of the skirt by more than SLACK, in one frame. */
/** Is this point of a boot under its leg's skirt: above the hem's level, and above where the cloth carried on the shin ends? */
function underSkirt(fig: ReturnType<typeof matronAt>, piece: string, q: V3): boolean {
  if (q[2] <= HEM + 0.05) return false;
  const knee = piece === 'legL' ? fig.s.kneeL : fig.s.kneeR;
  const ankle = piece === 'legL' ? fig.s.ankleL : fig.s.ankleR;
  const sh = sub(ankle, knee);
  return dot(sub(q, knee), sh) / dot(sh, sh) < SKIRT_ON_SHIN - 0.02;
}

export function bootOut(fig: ReturnType<typeof matronAt>): V3[] {
  const cloth = fig.sc.prims.filter((p: Prim) => !p.carve && CLOTH.has(p.tag ?? ''));
  const out: V3[] = [];
  for (const p of fig.sc.prims) {
    if (p.k !== 'cone' || !BOOT.has(p.tag ?? '')) continue;
    for (const q of coneSkin(p)) {
      if (!underSkirt(fig, p.piece, q)) continue;
      let d = Infinity;
      for (const c of cloth) d = Math.min(d, primDist(c, q));
      if (d > SLACK) out.push(q);
    }
  }
  return out;
}

export interface BootClip { frames: number; bad: number[]; worst: number; worstAt: number; side: string }
export function bootClip(m: MMove): BootClip {
  const bad: number[] = [];
  let worst = -Infinity;
  let worstAt = -1;
  let side = '';
  for (let f = 0; f < LONG[m]; f++) {
    const fig = matronAt(m, f);
    const cloth = fig.sc.prims.filter((p: Prim) => !p.carve && CLOTH.has(p.tag ?? ''));
    let fw = -Infinity;
    for (const p of fig.sc.prims) {
      if (p.k !== 'cone' || !BOOT.has(p.tag ?? '')) continue;
      for (const q of coneSkin(p)) {
        if (!underSkirt(fig, p.piece, q)) continue;
        let d = Infinity;
        for (const c of cloth) d = Math.min(d, primDist(c, q));
        if (d > fw) fw = d;
        if (d > worst) { worst = d; worstAt = f; side = p.piece; }
      }
    }
    if (fw > SLACK) bad.push(f);
  }
  return { frames: LONG[m], bad, worst, worstAt, side };
}

if (process.argv[1]?.endsWith('heroes6_templar_clip.ts')) {
  const moves = (process.argv[2] ?? 'idle,walk,run').split(',') as MMove[];
  // with a folder: each move's frames, from in front and behind, painted plain and with the boot out of the skirt marked red
  const dir = process.argv[3];
  if (dir) {
    for (const m of moves) for (const turn of [0, 90]) for (let f = 0; f < LONG[m]; f++) {
      const v = turn ? 'back' : 'front';
      const plain = paintMatronAt(m, f, turn);
      save(path.join(dir, `${m}_${v}`), `f${String(f).padStart(3, '0')}.png`, plain.px);
      const fig = matronAt(m, f, turn);
      for (const q of bootOut(fig)) fig.sc.mark(q, '#ff2040', 1, 1, 0, 0, 0.6);
      const d = draw(fig.sc, 'front', MATRON_CANVAS.ax, MATRON_CANVAS.ay, MATRON_CANVAS, undefined, FRIEND_RIM);
      save(path.join(dir, `${m}_${v}_marked`), `f${String(f).padStart(3, '0')}.png`, d.px);
    }
  }
  for (const m of moves) {
    const r = bootClip(m);
    console.log(`${m}: ${r.bad.length} of ${r.frames} frames a boot out through the skirt (by more than ${SLACK}); the most ${r.worst.toFixed(2)} (frame ${r.worstAt}, ${r.side})${r.bad.length ? '; frames ' + r.bad.join(',') : ''}`);
  }
}
