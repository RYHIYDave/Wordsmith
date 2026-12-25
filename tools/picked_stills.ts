// OCTOBER AND NEW, DOT FOR DOT, for the page a monster painted as he picked it is shown on (docs/audit/2026-12-24/briefs/monsters-as-picked.md; laid out by
// tools/picked_page.py): node --import tsx tools/picked_stills.ts <who> <out dir>. Writes old_<n>.png, new_<n>.png (one dot a dot, all of one size, the floor's
// point under him at one place), flat_<n>.png (grey: both; red: October's alone; blue: new alone) and stills.json with how much of each covers the other.
import fs from 'node:fs';
import { PALETTE, SIDES } from '../src/art/dead_solid';
import type { Picture } from '../src/art/dead_solid';
import { paintChampion } from '../src/art/champion_picked';
import { CHAMPION, canvasOf, momentOf, paintMobOn } from '../src/art/new_mobs3';
import type { Mob } from '../src/art/new_mobs3';
import { HURL_GOLEM } from '../src/art/action_f4_fx';
import { paintGolem } from '../src/art/golem_picked';
import { CULT_PALETTE } from '../src/art/cult_picked';
import { BLAZE_THROWER, LOB_HIT } from '../src/art/action_f6_cult';
import { POTS_DIES } from '../src/art/act1_cultists';
import { MINI_RAISE } from '../src/art/cultists';
import { MINI_HIT, miniActionMob } from '../src/art/fleshmancer_action';
import { paintMini } from '../src/art/minifm_picked';
import { paintFirepot } from '../src/art/firepot_picked';
import { BLOW_HIT, GURNEY_HIT, GURNEY_ORDERLY } from '../src/art/action_f11_orderly';
import { paintOrderly } from '../src/art/orderly_picked';
import { BARRAGE_HIT, BARRAGE_WARDEN, SLAM_HIT } from '../src/art/action_f11_warden';
import { paintWarden } from '../src/art/bookwarden_picked';
import { CB_SHOT, CROSSBOWMAN } from '../src/art/keep_crossbowmen_moves';
import { paintCrossbowman } from '../src/art/xbow_picked';
import { CITY_PALETTE } from '../src/art/city_picked';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';

type Paint = (move: string, t: number, v: number) => Picture & { flat: Uint8Array };
interface Him { mob: Mob; paint: Paint; box: readonly [left: number, up: number, right: number, down: number]; rows: readonly (readonly [move: string, t: number, title: string])[]; pal?: readonly (readonly number[])[] }
/** `rows`: which moments are shown, each from his four sides. */
const WHO: Record<string, Him> = { champion: { mob: CHAMPION, paint: paintChampion, box: [66, 92, 66, 26], rows: [['stand', 0, 'STANDING, his four sides'], ['attack', 0.6, 'THE TOP OF THE WIND-UP'], ['attack', CHAMPION.hit, 'THE BLOW']] },
  golem: { mob: HURL_GOLEM, paint: paintGolem, box: [84, 140, 84, 30], rows: [['stand', 0, 'STANDING, his four sides'], ['walk', 0.25, 'A STEP'], ['attack', 0.7, 'THE TOP OF THE BLOW'], ['attack', HURL_GOLEM.hit, 'THE BLOW'], ['throw', 1.2, 'THE THROW: a whole skeleton hauled out of the floor, held up']] } };
WHO.firepot = { mob: BLAZE_THROWER, paint: paintFirepot, pal: CULT_PALETTE, box: [66, 96, 66, 26], rows: [['stand', 0.3, 'STANDING, his four sides'], ['walk', 0.25, 'A STEP'], ['attack', LOB_HIT - 0.1, 'THE TOP OF THE LOB: the lit pot whirled, held back'], ['attack', LOB_HIT, 'IT IS LET GO'], ['dying', POTS_DIES.burst + 0.14, 'HIS OWN POTS GO OFF']] };
WHO.orderly = { mob: GURNEY_ORDERLY, paint: paintOrderly, pal: CITY_PALETTE, box: [72, 124, 72, 34], rows: [['stand', 0, 'STANDING, his four sides'], ['walk', 0.25, 'A STEP'], ['attack', 0.7, 'THE TOP OF THE BLOW: raised over his head, held'], ['attack', BLOW_HIT, 'THE BLOW'], ['attack', BLOW_HIT + 2 / 30, 'AND TWO PICTURES ON'], ['gurney', 0.8, 'THE TOP OF THE SWING at the gurney'], ['gurney', GURNEY_HIT, 'IT IS STRUCK'], ['dying', 2.4, 'WHERE HE LIES']] };
WHO.bookwarden = { mob: BARRAGE_WARDEN, paint: paintWarden, pal: CITY_PALETTE, box: [84, 128, 84, 50], rows: [['stand', 0, 'STANDING, his four sides'], ['walk', 0.25, 'A STEP'], ['attack', 0.7, 'THE TOP OF THE SLAM: the head whirled over him'], ['attack', SLAM_HIT, 'THE BLOW'], ['attack', SLAM_HIT + 2 / 30, 'AND TWO PICTURES ON'], ['barrage', 0.8, 'THE BARRAGE: his hand up, held'], ['barrage', BARRAGE_HIT, 'FLUNG'], ['dying', 2.4, 'HE LIES']] };
WHO.xbow = { mob: CROSSBOWMAN, paint: paintCrossbowman, pal: CITY_PALETTE, box: [76, 104, 76, 34], rows: [['stand', 0, 'STANDING behind his shield, his four sides'], ['walk', 0.25, 'HE JOGS TO HIS SPOT, the shield on his back'], ['plant', 0.5, 'THE SHIELD PLANTED'], ['attack', 1.0, 'THE AIM, held'], ['attack', CB_SHOT.hit, 'THE SHOT'], ['reload', 0.7, 'THE CRANK'], ['dying', 0.12, 'THROWN BACK: the last bolt'], ['dying', 2.5, 'HE LIES, his shield fallen']] };
const MINI = miniActionMob();
WHO.minifm = { mob: MINI, paint: paintMini, pal: CULT_PALETTE, box: [66, 100, 66, 22], rows: [['stand', 0.3, 'STANDING, he floats; his four sides'], ['walk', 0.25, 'HIS GLIDE'], ['attack', 0.6, 'HIS FIRE, the top of the wind-up: both claws cocked'], ['attack', MINI_HIT + 0.034, 'IT BURSTS from between his claws'], ['raise', MINI_RAISE.rise, 'HE CALLS THE DEAD'], ['dying', 0.7, 'HIS OWN FIRE TAKES HIM'], ['dying', 1.95, 'WHAT IS LEFT: his mask on the heap of his robe']] };
// (as the game paints October's as he falls: what bursts, burst)
const falling = (m: Mob): Mob => ({ ...m, bits: (st, q) => m.bits(st, { ...q, dying: true }) });
const VIEWS = ['front', 'rear', 'frontL', 'rearL'] as const;
const [who, dir] = process.argv.slice(2), H = WHO[who], [L, U, R, B] = H.box, w = L + R, h = U + B, can = canvasOf(H.mob);
fs.mkdirSync(dir, { recursive: true });
const said: object[] = [];
let n = 0;
for (const [move, t] of H.rows) for (let v = 0; v < 4; v++, n++) {
  const st = stage(VIEWS[v], can.ax, can.ay, can), old = paintMobOn(move === 'dying' ? falling(H.mob) : H.mob, move, t, st).px, [ax, ay] = st.at([0, 0, 0]).map(Math.round), p = H.paint(move, t, v);
  const a = Buffer.alloc(w * h * 4), b = Buffer.alloc(w * h * 4), f = Buffer.alloc(w * h * 4, 255);
  let both = 0, oldOnly = 0, newOnly = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, ox = x - L + ax, oy = y - U + ay, px = x - L - p.x, py = y - U - p.y;
    const o = ox >= 0 && oy >= 0 && ox < old.w && oy < old.h ? (oy * old.w + ox) * 4 : -1, q = px >= 0 && py >= 0 && px < p.w && py < p.h ? py * p.w + px : -1;
    if (o >= 0) for (let k = 0; k < 4; k++) a[i + k] = old.d[o + k];
    if (q >= 0) for (let k = 0; k < 4; k++) b[i + k] = (H.pal ?? PALETTE)[p.d[q]][k];
    const has = o >= 0 && old.d[o + 3] > 200, is = q >= 0 && p.flat[q] > 0;
    if (has && is) both++; else if (has) oldOnly++; else if (is) newOnly++;
    [f[i], f[i + 1], f[i + 2]] = has && is ? [134, 132, 150] : has ? [226, 62, 62] : is ? [48, 118, 230] : [240, 238, 232];
  }
  for (const [name, d] of [['old', a], ['new', b], ['flat', f]] as const) fs.writeFileSync(`${dir}/${name}_${n}.png`, encodePng(w, h, d));
  said.push({ n, move, t, side: VIEWS[v], octoberCovered: both / (both + oldOnly), newInside: both / (both + newOnly) });
  console.log(`${move} ${t} ${VIEWS[v]}: new covers ${((100 * both) / (both + oldOnly)).toFixed(1)}% of October's, ${((100 * both) / (both + newOnly)).toFixed(1)}% of the new lies in October's`);
}
// (THE HEAD, seven times enlarged, as it stands: the upper row in light, the lower in shade; October's and the new)
const Z = 7, N = 28, W = N * Z * 4, HH = N * Z * 2, [move0, t0] = H.rows[0], at0 = momentOf(H.mob, H.mob.stand, t0).s.head;
for (const name of ['old', 'new']) {
  const o = Buffer.alloc(W * HH * 4, 255);
  for (let v = 0; v < 4; v++) {
    const st = stage(VIEWS[v], can.ax, can.ay, can), old = paintMobOn(H.mob, move0, t0, st).px, [ax, ay] = st.at([0, 0, 0]).map(Math.round), p = H.paint(move0, t0, v), S = SIDES[v], hx = Math.round((at0[0] * S.f[0] + at0[1] * S.l[0]) * 1.1547), hy = Math.round((at0[0] * S.f[1] + at0[1] * S.l[1]) * 0.57735 - at0[2]);
    for (let y = 0; y < HH; y++) for (let x = 0; x < N * Z; x++) {
      const dark = y >= N * Z, X = Math.floor(x / Z) - N / 2 + hx, Y = Math.floor((y % (N * Z)) / Z) - N / 2 + hy, bg = dark ? [30, 26, 54] : [170, 140, 104], k = dark ? [0.45, 0.43, 0.64] : [1, 1, 1];
      let c: readonly number[] = [0, 0, 0, 0];
      if (name === 'old') { const i = ((Y + ay) * old.w + X + ax) * 4; if (X + ax >= 0 && Y + ay >= 0 && X + ax < old.w && Y + ay < old.h) c = [...old.d.subarray(i, i + 4)]; } else if (X >= p.x && Y >= p.y && X < p.x + p.w && Y < p.y + p.h) c = (H.pal ?? PALETTE)[p.d[(Y - p.y) * p.w + X - p.x]];
      for (let j = 0; j < 3; j++) o[(y * W + v * N * Z + x) * 4 + j] = bg[j] * (1 - c[3] / 255) + (c[j] * k[j] * c[3]) / 255;
    }
  }
  fs.writeFileSync(`${dir}/head_${name}.png`, encodePng(W, HH, o));
}
fs.writeFileSync(`${dir}/stills.json`, JSON.stringify({ w, h, said, rows: H.rows.map((r) => r[2]) }));
