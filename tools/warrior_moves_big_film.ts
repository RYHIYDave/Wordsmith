// THE WARRIOR'S ROLL, BIG MOVES AND NEW BLOWS, one run of a weapon from one side, picture by picture at 30 a second, his scarf carried through all of it, for
// tools/warrior_moves_big_film.py.      npx tsx tools/warrior_moves_big_film.ts <dir> <sword|axe|hammer> <side>      -> <dir>/<n>.png, <dir>/run.json
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { Tails } from '../src/engine/tails';
import { CANVAS3, stage } from '../src/art/skin';
import { WA_TAILS, WARRIOR_ANEW } from '../src/art/warrior_anew';
import { BIG } from '../src/art/warrior_moves_anew_big';
import { UNITS_PER_TILE } from '../src/art/moves3';
import { GREAT_BLADE, STEP, add, isEmpty, mul, paintBig, posed, swept, wider } from '../src/art/warrior_moves_anew_kit';
import type { Arm, BigMove } from '../src/art/warrior_moves_anew_kit';
import { WM_CUT1, WM_CUT2, WM_CUT3, WM_SWEPT } from '../src/art/warrior_moves_anew';
import type { Move3 } from '../src/art/moves3';
import * as ART from '../src/art/warrior_up_art';
import { AXE_STAND, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_STAND } from '../src/art/warrior_up_hammer_moves';
import { WU_REAR3 } from '../src/art/warrior_up_moves';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import type { WuFrame, WuSide } from '../src/art/warrior_up';
import { onTake } from '../src/art/warrior_up_weapons';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas(); wider(); WARRIOR_ANEW.on = true;
for (const k of Object.keys(WM_SWEPT)) delete (WM_SWEPT as Record<string, unknown>)[k];
const [dir, arm, side] = process.argv.slice(2) as [string, Arm, WuSide], M = BIG[arm], W = CANVAS3.w, H = CANVAS3.h, TW = 192, TH = 152, THW = 96, TUP = 112;
mkdirSync(dir, { recursive: true });
interface Shot { pic: () => WuFrame; far: number; lift: number; path: () => number[][] | null; say: string; cut?: boolean }
const shots: Shot[] = [], spin = WU_SPIN[side], st = turnedStage(stage(spin.camera as never, spin.ax, CANVAS3.ay), spin.spin);
let far = 0, say = '', cut = true;
const ends = (m: BigMove, f: number): [V3, V3] => { const p = posed(m, f), u = p.placed; return u ? [onTake(u, [10, 0, 0]), onTake(u, [arm === 'axe' ? 29 : 27, 0, 0])] : [add(p.s.handR, mul(p.s.point, 9)), add(p.s.handR, mul(p.s.point, 1.3 + GREAT_BLADE))]; };
const seen = (a: [V3, V3], by: number, lift: number): number[] => { const [x0, y0] = st.at(a[0]), [x1, y1] = st.at(a[1]), s = st.seen([by, 0, 0]); return [x0 - spin.ax - s[0], y0 - CANVAS3.ay - lift - s[1], x1 - spin.ax - s[0], y1 - CANVAS3.ay - lift - s[1], st.near(a[1]) - st.near([0, 0, 30])].map((v) => Math.round(v * 10) / 10); };
const push = (s: Omit<Shot, 'say' | 'cut'>): void => { shots.push({ ...s, say, ...(cut ? { cut } : {}) }); cut = false; };
const stand = (n: number): void => { for (let i = 0; i < n; i++) push({ far, lift: 0, path: () => null, pic: () => (arm === 'sword' ? ART.paintWu(WU_REAR3, i / 30, side) : paintAxe(arm === 'axe' ? AXE_STAND : HAMMER_STAND, i / 30, side)) }); };
/** a move from picture a to z (`by`: how many pictures of it to one of the film) */
function play(m: BigMove, a: number, z: number, by = 1): void {
  if (m.step) far += STEP;
  const f0 = m.carried?.(a) ?? 0, from = far;
  for (let f = a; f <= z + 1e-6; f += by) {
    const g = f, blade = swept(m, g) || (m.swept ?? []).some(([p, q]) => g > p && g < q + 1.01);
    far = from + (m.carried ? m.carried(g) - f0 : 0);
    push({ far, lift: m.lift?.(g) ?? 0, pic: () => paintBig(m, g, side, undefined, false, false), path: () => (!blade || isEmpty(m, g) ? null : Array.from({ length: 25 }, (_, i) => { const u = Math.max(0, g - i / 8), s = m.step ? STEP * (Math.max(0, 1 - u / 4) - Math.max(0, 1 - g / 4)) * 0 : 0; return seen(ends(m, u), (m.carried ? m.carried(g) - m.carried(u) : 0) + s, m.lift?.(u) ?? 0); })) });
  }
}
function old(m: Move3, a: number, z: number): void {
  far += STEP;
  for (let f = a; f <= z; f++) push({ far, lift: 0, pic: () => ART.paintWu(m, f / 30, side), path: () => (f < 9 || f > 11 ? null : Array.from({ length: 25 }, (_, i) => { const s = ART.wuPosed(m, Math.max(0, f - i / 8) / 30).s; return seen([add(s.handR, mul(s.point, 9)), add(s.handR, mul(s.point, 1.3 + GREAT_BLADE))], 0, 0); })) });
}
const N = { sword: 'SWORD', axe: 'AXE', hammer: 'HAMMER' }[arm];
say = `${N}: TAP, TAP, TAP`; stand(8);
if (arm === 'sword') { old(WM_CUT1, 0, 27); old(WM_CUT2, 0, 27); old(WM_CUT3, 0, 29); } else { play(M.tap1, 0, 27); play(M.tap2, 0, 27); play(M.tap3, 0, M.tap3.n); }
stand(6);
if (M.hold) { cut = true; far = 0; say = `${N}: HOLD`; stand(6); play(M.hold, 0, M.hold.n); if (M.hold_on) { play(M.hold_on, 0, 29); play(M.hold_end, 0, M.hold_end.n); } stand(6); }
cut = true; far = 0; say = 'SWIPE: THE ROLL'; stand(8); play(M.roll, 0, 12); stand(8); play(M.roll, 0, 12); stand(8);
cut = true; far = 0; say = `SWIPE AND HOLD: ${{ sword: 'LUNGE', axe: 'LEAPING CHOP', hammer: 'BULL RUSH' }[arm]}`; stand(6); play(M.big_in, 0, 10);
if (M.big_on) { play(M.big_on, 0, 31); play(M.big_on_l, 0, 7); play(M.big_on, 8, 15); play(M.big_end, 0, M.big_end.n); } else { play(M.big_1, 0, 13); play(M.big_2, 0, 23); play(M.big_3, 0, 23); play(M.big_go, 0, M.big_go.n); play(M.big_end, 1, M.big_end.n); }
stand(8);
if (arm === 'sword') { cut = true; far = 0; say = 'HIS TREE, SKEWER'; play(M.big_3, 0, 9); play(M.big_go, 0, 8); play(M.big_slam, 0, 36); stand(6); }
else { cut = true; far = 0; say = 'STRUCK, FROM IN FRONT AND FROM BEHIND'; stand(6); play(M.struck_f, 0, 12); stand(10); play(M.struck_b, 0, 12); stand(8); say = 'HIS FALL'; play(M.fall, 0, 74, 4 / 3); for (let i = 0; i < 12; i++) push({ ...shots[shots.length - 1] }); }
const an = (spin.spin * Math.PI) / 180, fx = Math.cos(an), fy = -Math.sin(an), tails = new Tails(WA_TAILS), told: object[] = [];
let was = 0, ox = 0, oy = 0;
shots.forEach((s, n) => {
  const p = s.pic(), up = Math.round(s.lift), out = new Uint8ClampedArray(W * H * 4), go = s.cut ? 0 : Math.max(-0.4, Math.min(0.4, (s.far - was) / UNITS_PER_TILE));
  was = s.far; ox += (fx - fy) * 16 * go; oy += (fx + fy) * 8 * go;
  const roots = (p.tails ?? []).map((r) => ({ ...r, x: r.x / 2, y: (r.y - s.lift) / 2 }));
  for (let i = 0; i < 2; i++) tails.step(1 / 60, roots, p.ax / 2, CANVAS3.ay / 2, fx - fy < -1e-6 ? -1 : 1, ox, oy);
  const lay = (over: boolean): void => { const buf = new Uint8ClampedArray(TW * TH * 4); if (!tails.paint(buf, over)) return; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = (y * TW + x) * 4, X = x + p.ax - THW, Y = y + CANVAS3.ay - TUP + up; if (buf[i + 3] && X >= 0 && Y >= 0 && X < W && Y < H) out.set([buf[i], buf[i + 1], buf[i + 2], 255], (Y * W + X) * 4); } };
  lay(false); for (let i = 0; i < W * H * 4; i += 4) if (p.px.d[i + 3]) out.set(p.px.d.subarray(i, i + 4), i); lay(true);
  writeFileSync(`${dir}/${n}.png`, encodePng(W, H, Buffer.from(out.buffer)));
  const g = st.seen([s.far, 0, 0]);
  told.push({ x: g[0], y: g[1], lift: up, ax: p.ax, ay: CANVAS3.ay, path: s.path(), say: s.say });
});
writeFileSync(`${dir}/run.json`, JSON.stringify(told));
console.log(`${dir}: ${told.length} pictures`);
