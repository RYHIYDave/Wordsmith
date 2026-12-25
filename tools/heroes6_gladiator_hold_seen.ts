// WHAT ONE SEES OF THE SWORD from a side: the dots that are the sword's (painted with it and without), in pieces; a piece that does not begin at his fist comes out from behind something: where?
import { G_CANVAS, G_SIDES, paintGladiator } from '../src/art/heroes6/gladiator';
import type { GPosed, GSide } from '../src/art/heroes6/gladiator';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
import type { V3 } from '../src/art/skeleton';
import { add, mul } from '../src/art/skeleton';
type Pic = { w: number; h: number; d: Uint8ClampedArray | Uint8Array | number[] };
export interface Seen { dots: number; atFist: number; /** pieces that first show over his face or helm, a shoulder, or the crest: how many dots */ wrong: number; where: string; length: number }
/** `a`: him with his swords, `b`: the same without. With `tidy` a scrap of blade that comes out at his face, a shoulder or the crest is taken away in `a`: what is behind his head stays behind it;
 * `also`: the same two in the bake's own marks (the blade is known by its marks there), tidied at the same dots. */
export function looked(p: GPosed, side: GSide, a: Pic, b: Pic, tidy = false, also?: readonly [Pic, Pic]): Seen {
  const W = a.w, on = new Uint8Array(W * a.h), other = (j: number): number => Math.abs(a.d[j] - b.d[j]) + Math.abs(a.d[j + 1] - b.d[j + 1]) + Math.abs(a.d[j + 2] - b.d[j + 2]) + Math.abs(a.d[j + 3] - b.d[j + 3]);
  // (the rim round him is drawn round the sword as well: only what is neither rim nor ink counts)
  const st = turnedStage(stage('front', G_CANVAS.ax, G_CANVAS.ay, G_CANVAS), G_SIDES[side]);
  if (also) for (let i = 0; i < W * a.h; i++) { const d = also[0].d, j = i * 4; if (d[j + 3] === 255 && (d[j] === 2 || d[j] === 3) && d[j + 1] === 0 && d[j + 2] < 7) on[i] = 1; }
  else for (let i = 0; i < W * a.h; i++) { const j = i * 4, rim = a.d[j] === 0x22 && a.d[j + 1] === 0xd0; if (!rim && a.d[j + 3] && other(j) > 40 && a.d[j] + a.d[j + 1] + a.d[j + 2] > 150) on[i] = 1; }
  const at = (v: V3): [number, number] => { const [x, y] = st.at(v); return [x, y]; }, fists = p.blades.map((w) => at(w.hilt)), out: Seen = { dots: 0, atFist: 0, wrong: 0, where: '', length: 0 };
  const spots: [string, [number, number], number][] = [['face', at(p.s.head), 9], ['shoulderL', at(p.s.shoulderL), 5], ['shoulderR', at(p.s.shoulderR), 5], ['crest', at(add(p.s.head, mul(p.s.face[2], 14))), 8]];
  const done = new Uint8Array(W * a.h);
  for (let i = 0; i < W * a.h; i++) {
    if (!on[i] || done[i]) continue;
    const q = [i], cells: number[] = []; done[i] = 1;
    while (q.length) { const c = q.pop() as number; cells.push(c); for (const o of [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]) if (on[c + o] && !done[c + o]) { done[c + o] = 1; q.push(c + o); } }
    out.dots += cells.length;
    let near = 1e9, n = [0, 0], who = 0, far = 0;
    for (const c of cells) fists.forEach((f, k) => { const d = Math.hypot((c % W) - f[0], Math.floor(c / W) - f[1]); if (d < near) { near = d; n = [c % W, Math.floor(c / W)]; who = k; } });
    for (const c of cells) far = Math.max(far, Math.hypot((c % W) - fists[who][0], Math.floor(c / W) - fists[who][1]));
    if (near < 9) { out.atFist += cells.length; out.length = Math.max(out.length, far); continue; }
    for (const [nm, [x, y], r] of spots) if (Math.hypot(n[0] - x, n[1] - y) < r) {
      out.wrong += cells.length; out.where += `${nm} ${cells.length} `;
      if (tidy) for (const c of cells) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const k = c + u + v * W; if (k >= 0 && k < W * a.h && (!on[k] || cells.includes(k)) && other(k * 4)) for (const [to, of] of also ? [[a, b], also] : [[a, b]]) for (let z = 0; z < 4; z++) to.d[k * 4 + z] = of.d[k * 4 + z]; }
      break;
    }
  }
  return out;
}
export const seen = (p: GPosed, side: GSide): Seen => looked(p, side, paintGladiator(p, side).px as unknown as Pic, paintGladiator(p, side, { no: 'blades' }).px as unknown as Pic);
