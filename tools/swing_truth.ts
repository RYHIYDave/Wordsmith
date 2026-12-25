// WHERE THE PAINTER PAINTED THE BLADE, for godot/scripts/measure_swipe_true.gd to hold the swipe's front edge against: every group, list, side and striking picture is
// painted, and the blade's two ends taken from what the painter drew (dots of the picture from the floor point under him), not from the numbers the game reads.
//   npx tsx tools/swing_truth.ts <out.json>
// @ts-ignore - node typings are not part of this project
import { readFileSync, writeFileSync } from 'node:fs';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { stage } from '../src/art/skin';
import { WU_SIDES, WU_SPIN, turnedStage } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';
import { EIGHT_ORDER } from '../src/art/sides';
import { paintWu } from '../src/art/warrior_up_art';
import { WU_SLASH3, WU_STRIKE3, WU_THRUST3, WU_WHIRL3 } from '../src/art/warrior_up_moves';
import { WM_CUT1, WM_CUT2, WM_CUT3, WM_LUNGE, WM_WHIRL1, WM_WHIRLWIND } from '../src/art/warrior_moves_anew';
import { AXE, AXE_CHOP, AXE_CLEAVE, AXE_CLEAVE2, paintAxe } from '../src/art/warrior_up_axe_moves';
import { HAMMER_QUAKE, HAMMER_SMASH, HAMMER_SMASH2, MAUL } from '../src/art/warrior_up_hammer_moves';
import { onTake } from '../src/art/warrior_up_weapons';
import type { WeaponTake } from '../src/art/warrior_up_weapons';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
paintWithoutCanvas();
void WU_SIDES;

type Any = any; // eslint-disable-line
const FR = 1 / 30, out: Record<string, number[]> = {}, d1 = (v: number): number => Math.round(v * 10) / 10;
const span = (a: number, b: number) => (i: number): number => a + ((b - a) * i) / 15, on = (b: number) => (i: number): number => b + i * FR, plain = (i: number): number => i * FR;
const far = (t: WeaponTake): [number, number] => { let f: [number, number] = [t.top, 0]; for (const e of t.edges) for (const [x, y] of e) if (x + Math.abs(y) > f[0] + Math.abs(f[1])) f = [x, y]; return f; };
const CHOP = AXE_CHOP.arc!, D1 = WU_THRUST3.arc!.until, D2 = WM_LUNGE.arc!.until;
const ALL: [string, boolean, Record<number, [Any, (i: number) => number]>, WeaponTake?][] = [
  ['warrior', false, { 14: [WU_STRIKE3, plain], 19: [WU_SLASH3, plain], 44: [WU_WHIRL3, plain], 39: [WU_THRUST3, span(0, D1)], 45: [WU_THRUST3, on(D1)] }],
  ['warrior-moves', true, { 14: [WM_CUT1, plain], 19: [WM_CUT2, plain], 20: [WM_CUT3, plain], 44: [WM_WHIRL1, plain], 41: [WM_WHIRLWIND, plain], 39: [WM_LUNGE, span(0, D2)], 45: [WM_LUNGE, on(D2)] }],
  ['warrior-axe', true, { 14: [AXE_CLEAVE, plain], 19: [AXE_CLEAVE2, plain], 39: [AXE_CHOP, span(CHOP.from ?? 0, CHOP.until)], 45: [AXE_CHOP, on(CHOP.until)] }, AXE],
  ['warrior-hammer', true, { 14: [HAMMER_SMASH, plain], 19: [HAMMER_SMASH2, plain], 20: [HAMMER_QUAKE, plain] }, MAUL],
];
const only = process.argv[3];
for (const [group, anew, clips, take] of ALL) {
  if (only && only !== group) continue;
  WARRIOR_ANEW.on = anew;
  WARRIOR_ANEW.calm = false;
  WARRIOR_ANEW.still = false;
  const file = JSON.parse(readFileSync(`godot/assets/swings/${group}.json`, 'utf8'));
  for (const [list, [m, t]] of Object.entries(clips)) {
    const [a, b] = file.clips[list].at;
    for (let side = 0; side < 8; side++) for (let i = a; i <= b; i++) {
      const name = EIGHT_ORDER[side] as WuSide;
      let e: number[];
      if (take) {
        const f = paintAxe(m, t(i), name) as Any, st = turnedStage(stage('front', f.ax), WU_SPIN[name].spin), [x, y] = far(take);
        const p = st.at(onTake(f.placed, [take.top * 0.45, 0, 0])), q = st.at(onTake(f.placed, [x, y, 0]));
        e = [p[0] - f.ax, p[1] - f.ay, q[0] - f.ax, q[1] - f.ay];
      } else {
        const f = paintWu(m, t(i), name) as Any, l = f.blade;
        e = [l.x0 - f.ax, l.y0 - f.ay, l.x1 - f.ax, l.y1 - f.ay];
      }
      out[`${group}|${list}|${side}|${i}`] = e.map(d1);
    }
  }
}
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(process.argv[2], Object.keys(out).length, 'pictures painted');
