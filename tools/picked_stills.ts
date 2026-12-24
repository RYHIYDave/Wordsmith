// OCTOBER AND NEW, DOT FOR DOT, for the page a monster painted as he picked it is shown on (docs/audit/2026-12-24/briefs/monsters-as-picked.md; laid out by
// tools/picked_page.py): node --import tsx tools/picked_stills.ts <who> <out dir>. Writes old_<n>.png, new_<n>.png (one dot a dot, all of one size, the floor's
// point under him at one place), flat_<n>.png (grey: both; red: October's alone; blue: new alone) and stills.json with how much of each covers the other.
import fs from 'node:fs';
import { PALETTE } from '../src/art/dead_solid';
import type { Picture } from '../src/art/dead_solid';
import { paintChampion } from '../src/art/champion_picked';
import { CHAMPION, canvasOf, paintMobOn } from '../src/art/new_mobs3';
import type { Mob } from '../src/art/new_mobs3';
import { HURL_GOLEM } from '../src/art/action_f4_fx';
import { paintGolem } from '../src/art/golem_picked';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';

type Paint = (move: string, t: number, v: number) => Picture & { flat: Uint8Array };
interface Him { mob: Mob; paint: Paint; box: readonly [left: number, up: number, right: number, down: number]; rows: readonly (readonly [move: string, t: number, title: string])[] }
/** `rows`: which moments are shown, each from his four sides. */
const WHO: Record<string, Him> = { champion: { mob: CHAMPION, paint: paintChampion, box: [66, 92, 66, 26], rows: [['stand', 0, 'STANDING, his four sides'], ['attack', 0.6, 'THE TOP OF THE WIND-UP'], ['attack', CHAMPION.hit, 'THE BLOW']] },
  golem: { mob: HURL_GOLEM, paint: paintGolem, box: [84, 118, 84, 30], rows: [['stand', 0, 'STANDING, his four sides'], ['walk', 0.25, 'A STEP'], ['attack', 0.7, 'THE TOP OF THE BLOW'], ['attack', HURL_GOLEM.hit, 'THE BLOW'], ['throw', 1.2, 'THE THROW: a whole skeleton hauled out of the floor, held up']] } };
const VIEWS = ['front', 'rear', 'frontL', 'rearL'] as const;
const [who, dir] = process.argv.slice(2), H = WHO[who], [L, U, R, B] = H.box, w = L + R, h = U + B, can = canvasOf(H.mob);
fs.mkdirSync(dir, { recursive: true });
const said: object[] = [];
let n = 0;
for (const [move, t] of H.rows) for (let v = 0; v < 4; v++, n++) {
  const st = stage(VIEWS[v], can.ax, can.ay, can), old = paintMobOn(H.mob, move, t, st).px, [ax, ay] = st.at([0, 0, 0]).map(Math.round), p = H.paint(move, t, v);
  const a = Buffer.alloc(w * h * 4), b = Buffer.alloc(w * h * 4), f = Buffer.alloc(w * h * 4, 255);
  let both = 0, oldOnly = 0, newOnly = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, ox = x - L + ax, oy = y - U + ay, px = x - L - p.x, py = y - U - p.y;
    const o = ox >= 0 && oy >= 0 && ox < old.w && oy < old.h ? (oy * old.w + ox) * 4 : -1, q = px >= 0 && py >= 0 && px < p.w && py < p.h ? py * p.w + px : -1;
    if (o >= 0) for (let k = 0; k < 4; k++) a[i + k] = old.d[o + k];
    if (q >= 0) for (let k = 0; k < 4; k++) b[i + k] = PALETTE[p.d[q]][k];
    const has = o >= 0 && old.d[o + 3] > 200, is = q >= 0 && p.flat[q] > 0;
    if (has && is) both++; else if (has) oldOnly++; else if (is) newOnly++;
    [f[i], f[i + 1], f[i + 2]] = has && is ? [134, 132, 150] : has ? [226, 62, 62] : is ? [48, 118, 230] : [240, 238, 232];
  }
  for (const [name, d] of [['old', a], ['new', b], ['flat', f]] as const) fs.writeFileSync(`${dir}/${name}_${n}.png`, encodePng(w, h, d));
  said.push({ n, move, t, side: VIEWS[v], octoberCovered: both / (both + oldOnly), newInside: both / (both + newOnly) });
  console.log(`${move} ${t} ${VIEWS[v]}: new covers ${((100 * both) / (both + oldOnly)).toFixed(1)}% of October's, ${((100 * both) / (both + newOnly)).toFixed(1)}% of the new lies in October's`);
}
fs.writeFileSync(`${dir}/stills.json`, JSON.stringify({ w, h, said, rows: H.rows.map((r) => r[2]) }));
