// WHAT ONE SEES OF HIM, counted in dots, from the four sides the game shows: each foot, the pine, the eyes, the head, and the hole between arms and head.
//   node --import tsx tools/golem_right_seen.ts <list:f,f,..> ...   (or a still: rear, holds, stand)
import { PALETTE, X, golem } from '../src/art/golem_right';
import { GOLEM, STILLS } from '../src/art/golem_right_poses';
import { paintStone } from '../src/art/golem_right_stone';
import type { Shape } from '../src/art/golem_right_stone';
export const FOUR = [0, 1, 3, 5];
const T = 9, id = (c: number): number => Math.floor((c - 3) / T);
export function seen(o: Shape, v: number): { L: number; R: number; pine: number; eyes: number; head: number; hole: number; turf: number } {
  const keep = o.pieces.map((_, i) => i).filter((i) => o.pieces[i].bone !== 'loose'), P: Shape = { ...o, pieces: keep.map((i) => o.pieces[i]), go: (p, i) => o.go(p, keep[i]) };
  const p = paintStone(P, v, (pc) => ({ m: pc.bone === 'footL' ? X.iron : pc.bone === 'footR' ? X.rust : /^pine/.test(pc.bone) ? X.needle : pc.m === X.eye ? X.eye : pc.m === X.turf && pc.bone === 'chest' ? X.turf : pc.bone === 'head' || pc.bone === 'jaw' ? X.fresh : X.rock, k: 0 })), n = (m: number): number => p.d.reduce((a, c) => a + (c > 2 && id(c) === m ? 1 : 0), 0);
  // (holes: empty dots no way leads to from the edge; the largest of them)
  const D = new Uint8Array(p.d.length); let hole = 0;
  for (let q = 0; q < p.d.length; q++) { if (p.d[q] || D[q]) continue; const st = [q]; let c = 0, edge = false; D[q] = 1; while (st.length) { const e = st.pop()!, x = e % p.w, y = (e / p.w) | 0; c++; if (!x || !y || x === p.w - 1 || y === p.h - 1) edge = true; for (const g of [x ? e - 1 : -1, x < p.w - 1 ? e + 1 : -1, e - p.w, e + p.w]) if (g >= 0 && g < p.d.length && !p.d[g] && !D[g]) { D[g] = 1; st.push(g); } } if (!edge) hole = Math.max(hole, c); }
  return { L: n(X.iron), R: n(X.rust), pine: n(X.needle), eyes: n(X.eye), head: n(X.fresh), hole, turf: n(X.turf) };
}
if (process.argv[1]?.endsWith('golem_right_seen.ts')) for (const w of process.argv.slice(2)) { const [l, fs] = w.split(':'); for (const f of (fs ?? '0').split(',').map(Number)) for (const v of FOUR) { const s = seen(fs ? GOLEM[l].draw(f, v) : STILLS[l](v), v); console.log(`${l} ${f} side ${v}: left foot ${s.L}, right foot ${s.R}, pine ${s.pine}, turf ${s.turf}, eyes ${s.eyes}, head ${s.head}, hole ${s.hole}`); } }
void PALETTE; void golem;
