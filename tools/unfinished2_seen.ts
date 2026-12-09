// (THE UNFINISHED MADE AGAIN) Whether his mark and his eyes face the eye in each of his pictures, so that the game's lights of the
// fire in him are laid only where it is seen: not glowing through his back as he turns away, nor in his pictures from behind.
// Adds two numbers to each picture's line of tools/unfinished2_film.ts's meta_*.json: how far his chest, then his face, turns to
// the eye (1 straight at it, 0 edge on, less than 0 turned away). Read by tools/godot_bake_unfinished2.py.
//   tsx tools/unfinished2_seen.ts [/tmp/uf2b]
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { UF2_LISTS } from '../src/art/unfinished2_moves';
import type { V3 } from '../src/art/skeleton';

const root = process.argv[2] ?? '/tmp/uf2b';
const D = Math.PI / 180;
// (the way to the eye, in his own space at the front view's turn: in front of him, off his right, above; from behind, behind him)
const EYE: Record<string, V3> = { front: [1 / Math.sqrt(3), -1 / Math.sqrt(3), 1 / Math.sqrt(3)], rear: [-1 / Math.sqrt(3), -1 / Math.sqrt(3), 1 / Math.sqrt(3)] };

/** A way of his body turned as art/unfinished2_sculpt.ts turns it: tipped, pitched, turned at the waist; his whole turn; his fall. */
function turned(v: V3, lean: number, twist: number, tilt: number, turn: number, fall: number): V3 {
  const cl = Math.cos(lean * D), sl = Math.sin(lean * D), ct = Math.cos(twist * D), st = Math.sin(twist * D);
  const cti = Math.cos(tilt * D), sti = Math.sin(tilt * D);
  const l0 = v[1] * cti - v[2] * sti;
  const u0 = v[1] * sti + v[2] * cti;
  const f1 = v[0] * cl + u0 * sl;
  const u1 = -v[0] * sl + u0 * cl;
  let q: V3 = [f1 * ct - l0 * st, f1 * st + l0 * ct, u1];
  const cf = Math.cos(fall * D), sf = Math.sin(fall * D);
  q = [q[0] * cf + q[2] * sf, q[1], -q[0] * sf + q[2] * cf];
  const cu = Math.cos(turn * D), su = Math.sin(turn * D);
  return [q[0] * cu - q[1] * su, q[0] * su + q[1] * cu, q[2]];
}
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

let n = 0;
const TURN: Record<string, number> = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
for (const view of ['front', 'rear', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']) {
  for (const L of UF2_LISTS) {
    const dir = `${root}/${view}/${L.name}`;
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.startsWith('meta_') && x.endsWith('.json'))) {
      const meta: Record<string, number[]> = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
      for (const k of Object.keys(meta)) {
        const p = L.at(Number(k));
        const lean = p.lean ?? 0, twist = p.twist ?? 0, tilt = p.tilt ?? 0, turn = (p.turn ?? 0) + (TURN[view] ?? 0), fall = p.fall ?? 0;
        const chest = turned([1, 0, 0], lean, twist, tilt, turn, fall);
        // (his face: his body's way, then his head's own turn and lift)
        const hu = (p.headUp ?? 0) * D, ht = (p.headTurn ?? 0) * D;
        const head0: V3 = [Math.cos(hu) * Math.cos(ht), Math.cos(hu) * Math.sin(ht), Math.sin(hu)];
        const face = turned(head0, lean, twist, tilt, turn, fall);
        meta[k] = [...meta[k].slice(0, 6), Math.round(dot(chest, EYE[view] ?? EYE.front) * 1000) / 1000, Math.round(dot(face, EYE[view] ?? EYE.front) * 1000) / 1000];
        n++;
      }
      writeFileSync(`${dir}/${f}`, JSON.stringify(meta));
    }
  }
}
console.log(`seen: ${n} pictures`);
