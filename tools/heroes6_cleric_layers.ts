// THE CLERIC'S PICTURES WITH ALL THAT IS OF HER ROUND THEM, as layers to lay on a floor: npx tsx tools/heroes6_cleric_layers.ts <spec.json> <out dir>
// spec: [{ name, move, f, side, smoke?, life?, before?: [move, picture], ward?, hits?, splinters?, judge?, coals?: [picture, n], element?, weapon?, heat?, flat? }]
//   -> <name>.png (she and what stands up) and <name>_floor.png (what lies on the floor), 640 x 420, the floor point under her at (320, 270).
// @ts-ignore
import { readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { Px } from '../src/engine/px';
import { CANVAS, WEAPONS, paintCleric, recoloured } from '../src/art/heroes6/cleric_anew';
import type { Element, Side } from '../src/art/heroes6/cleric_anew';
import { coalsFlung, judgement, smoke, splinters, ward } from '../src/art/heroes6/cleric_fx';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
import { stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
interface Spec { name: string; move: string; f: number; side: Side; smoke?: boolean; life?: number; before?: [string, number]; ward?: number; hits?: number; pane?: number; splinters?: number; judge?: number; coals?: [number, number]; element?: Element; weapon?: string; heat?: number; flat?: boolean; alone?: boolean }
export const W = 640, H = 420, AX = 320, AY = 270;
const over = (a: Px, b: Px, dx = 0, dy = 0): void => { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = (y * b.w + x) * 4, al = b.d[i + 3] / 255, X = x + dx, Y = y + dy; if (!al || X < 0 || Y < 0 || X >= a.w || Y >= a.h) continue; const j = (Y * a.w + X) * 4, was = a.d[j + 3] / 255; if (al >= 1 || !was) { for (let k = 0; k < 4; k++) a.d[j + k] = b.d[i + k]; continue; } for (let k = 0; k < 3; k++) a.d[j + k] = Math.round(a.d[j + k] * (1 - al) + b.d[i + k] * al); a.d[j + 3] = Math.max(a.d[j + 3], b.d[i + 3]); } };
const [spec, out] = process.argv.slice(2);
for (const s of JSON.parse(readFileSync(spec, 'utf8')) as Spec[]) {
  const m = MOVES[s.move], t = s.f * FR, el = s.element ?? 'light', big = turnedStage(stage('front', AX, AY, { w: W, h: H }), WU_SPIN[s.side].spin);
  const lie = new Px(W, H), up = new Px(W, H), pose = poseOf(m, t), front = [big.near([1, 0, 0]) > big.near([0, 0, 0])][0];
  const g = paintCleric(pose, s.side, { heat: s.heat, weapon: s.weapon ? WEAPONS[s.weapon] : undefined });
  recoloured(g.px, el);
  const sm = s.smoke ? smoke(m, t, big, W, H, { life: s.life, element: el, before: s.before ? { m: MOVES[s.before[0]], at: s.before[1] * FR } : undefined }) : null;
  if (s.judge !== undefined) judgement(lie, up, big, poseOf(MOVES.big_go, 9 * FR).iron, s.judge, el);
  const wall = up.d.slice(); up.d.fill(0);
  if (!front) { const q = new Px(W, H); q.d.set(wall); over(up, q); }
  if (sm) over(up, sm.back);
  if (s.ward && !front) ward(up, big, s.ward, s.hits ?? 0, s.pane, el);
  if (s.splinters !== undefined && !front) splinters(up, big, s.splinters, s.hits ?? 3, el);
  if (!s.alone) over(up, g.px, AX - CANVAS.ax, AY - CANVAS.ay);
  if (sm) over(up, sm.front);
  if (s.ward && front) ward(up, big, s.ward, s.hits ?? 0, s.pane, el);
  if (s.splinters !== undefined && front) splinters(up, big, s.splinters, s.hits ?? 3, el);
  if (s.coals) coalsFlung(up, m, s.coals[0] * FR, t, big, el, s.coals[1]);
  if (front) { const q = new Px(W, H); q.d.set(wall); over(up, q); }
  if (s.flat) for (let i = 0; i < up.d.length; i += 4) if (up.d[i + 3]) { up.d[i] = 26; up.d[i + 1] = 24; up.d[i + 2] = 44; }
  writeFileSync(`${out}/${s.name}.png`, encodePng(W, H, Buffer.from(up.d)));
  writeFileSync(`${out}/${s.name}_floor.png`, encodePng(W, H, Buffer.from(lie.d)));
}
