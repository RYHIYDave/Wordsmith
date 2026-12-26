// HELD LIKE PISTOLS, measured from the solid, every picture from all eight sides: node --import tsx tools/heroes6_spellslinger_pistol.ts
//   the grip, looked at along the barrel, at most 15 degrees off straight down; the barrel at most 20 degrees to the left or the right of the way he faces (up and down it may tilt). A barrel within 8
//   degrees of straight up has no way of its own on the floor: his one wand held up in the whirl's stop, told by itself.
// Free: the flourish in the middle of the reload, the turn of the whirl and the pictures into and out of its spread arms, the roll, the fall, the crossed arms he takes up now and then (stand2).
import { SL_TURN, measureSl } from '../src/art/heroes6/spellslinger';
import type { SlSide } from '../src/art/heroes6/spellslinger';
import { LISTS } from '../src/art/heroes6/spellslinger_lists';
const all = (n: number, but: (i: number) => boolean = () => false): number[] => Array.from({ length: n }, (_, i) => i).filter((i) => !but(i));
const FREE: Record<string, (i: number, n: number) => boolean> = {
  reload: (i, n) => i > 7 && i < 49 && i < n - 8, reload_run: (i, n) => i > 7 && i < n - 8, big_in: (i) => i > 4, big_end: (i) => i < 3, big_on: () => true, roll: () => true, fall: () => true, stand2: () => true,
};
let bad = 0, seen = 0, sky = 0;
for (const l of LISTS) {
  const at = all(l.n, (i) => (FREE[l.name] ? FREE[l.name](i, l.n) : false)), out: string[] = [];
  let g0 = 0, b0 = 0;
  for (const i of at) for (const side of Object.keys(SL_TURN) as SlSide[]) {
    const f = measureSl(l.at(i), SL_TURN[side]);
    seen++;
    let no = false;
    for (const h of [0, 1]) {
      const a = f.aims[h], up = (Math.asin(a[2]) * 180) / Math.PI, az = Math.abs((Math.atan2(a[1], a[0]) * 180) / Math.PI), grip = f.grips[h];
      if (up > 82) { if (!h || side !== 'front') { /* told once */ } else sky++; continue; }
      g0 = Math.max(g0, grip); b0 = Math.max(b0, az);
      if (grip > 15 || az > 20) { no = true; if (side === 'front') out.push(`${i}${'LR'[h]} grip ${grip.toFixed(0)} aside ${az.toFixed(0)} up ${up.toFixed(0)}`); }
    }
    if (no) bad++;
  }
  console.log(`${l.name.padEnd(10)} ${at.length ? `${at.length} of ${l.n} pictures, 8 sides: the worst grip ${g0.toFixed(1)}, the worst barrel ${b0.toFixed(1)}` : 'free'}  ${out.slice(0, 8).join('; ')}`);
}
console.log(`HELD LIKE PISTOLS: ${seen} pictures looked at, ${bad} break it; ${sky} with the right wand held straight up (the whirl's stop)`);
