// THE WARRIOR PAINTED ANEW: DOES A PLATE'S TONE JUMP WHILE HE HARDLY MOVES? Every list of his is painted picture by picture, and each part of him
// (a plate, a tail of his coat: art/anew_solid.ts names them) compared with itself a picture before: how far its middle has gone (dots) and how much its mean
// brightness has changed (of 255: what the eye sees of a tone that jumps). A FLICKER: a part of 12 dots or more, gone less than a dot, its size changed less
// than a fifth, and 14 or more brighter or darker. Counted over the pictures in which HE hardly moves (no joint of him gone 0.6 of a dot since the picture
// before, nor turned as much ten dots out: `gone`), and over all.
//   npx tsx tools/warrior_anew_flicker.ts <sword|axe|hammer> [side,side,...] [nostill|nocalm]     (to compare: his light from each picture's own pose; his tones not held)
import { paintWithoutCanvas } from '../tests/helpers';
import { WARRIOR_ANEW, gone } from '../src/art/warrior_anew';
import { paintWu } from '../src/art/warrior_up_art';
import { WU_MOVES } from '../src/art/warrior_up_moves';
import { AXE_MOVES, AXE_RUN_MOVES, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_MOVES } from '../src/art/warrior_up_hammer_moves';
import type { WuFrame, WuSide } from '../src/art/warrior_up';
import type { Drawn7 } from '../src/art/anew_solid';

declare const process: { argv: string[] };
paintWithoutCanvas();
WARRIOR_ANEW.on = true;
const [arm = 'sword', which = 'front,sideL,back', how] = process.argv.slice(2);
if (how === 'nostill') WARRIOR_ANEW.still = WARRIOR_ANEW.calm = false;
if (how === 'nocalm') WARRIOR_ANEW.calm = false;
type List = { name: string; end: number; from: number; loops: boolean; at: (t: number, side: WuSide) => WuFrame };
const lists: List[] = arm === 'sword'
  ? Object.entries(WU_MOVES).map(([name, m]) => ({ name, end: m.motion.keys[m.motion.keys.length - 1].at, from: m.motion.loop ?? 0, loops: m.motion.loop !== undefined, at: (t, side) => paintWu(m, t, side) }))
  : Object.entries(arm === 'axe' ? { ...AXE_MOVES, ...AXE_RUN_MOVES } : HAMMER_MOVES).map(([name, m]) => ({ name, end: m.keys[m.keys.length - 1].at, from: m.loop ?? 0, loops: m.loop !== undefined, at: (t, side) => paintAxe(m, t, side) }));
type Part = { n: number; x: number; y: number; l: number };
const partsOf = (f: WuFrame): Map<string, Part> => {
  const d = f.drawn as unknown as Drawn7, out = new Map<string, Part>(), w = d.px.w;
  for (let k = 0; k < d.piece.length; k++) {
    if (d.stuff[k] < 0 || d.stuff[k] >= 1000) continue;
    const name = d.names[d.piece[k]];
    let p = out.get(name);
    if (!p) out.set(name, (p = { n: 0, x: 0, y: 0, l: 0 }));
    p.n++; p.x += k % w; p.y += Math.floor(k / w); p.l += 0.299 * d.px.d[k * 4] + 0.587 * d.px.d[k * 4 + 1] + 0.114 * d.px.d[k * 4 + 2];
  }
  return out;
};
let still = 0, bad = 0, calm = 0, calmBad = 0;
for (const l of lists) {
  const n = Math.max(1, Math.round((l.end - l.from) * 30)), worst: [number, string][] = [];
  let here = 0;
  for (const side of which.split(',') as WuSide[]) {
    let was: Map<string, Part> | null = null, pose: WuFrame['s'] | null = null;
    for (let i = 0; i <= n; i++) {
      const f = l.at(l.from + ((l.loops ? i % n : i) / 30), side), now = partsOf(f), quiet = !!pose && gone(f.s, pose) < 0.6;
      if (was) for (const [name, p] of now) {
        const o = was.get(name);
        if (!o || p.n < 12 || o.n < 12) continue;
        if (Math.hypot(p.x / p.n - o.x / o.n, p.y / p.n - o.y / o.n) >= 1 || Math.abs(p.n - o.n) > 0.2 * o.n) continue;
        still++;
        if (quiet) calm++;
        const change = Math.abs(p.l / p.n - o.l / o.n);
        if (change >= 14) { bad++; if (quiet) { calmBad++; here++; } if (quiet) worst.push([change, `${side} ${name} at ${i} (${p.n} dots) ${change.toFixed(0)}`]); }
      }
      was = now;
      pose = f.s;
    }
  }
  worst.sort((a, b) => b[0] - a[0]);
  console.log(`${arm} ${l.name}: ${n} pictures a side, ${here} flickers while he hardly moves${worst.length ? '; worst: ' + worst.slice(0, 3).map((w) => w[1]).join(', ') : ''}`);
}
console.log(`${arm}${how ? ' ' + how : ''} ${which}: while he hardly moves ${calmBad} of ${calm} parts flickered (${((100 * calmBad) / Math.max(1, calm)).toFixed(2)}%); in all pictures ${bad} of ${still} (${((100 * bad) / Math.max(1, still)).toFixed(2)}%)`);
