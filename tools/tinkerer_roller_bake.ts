// THE ROLLER AND THE TURRETS, BAKED, step one: every picture raw from each of the eight sides.   node (bundled) <raw dir> <part> <parts> [look]     step two: tools/tinkerer_roller_pack.py
//   sides: as the game turns a figure (heroes/tinkerer_look.gd EIGHT). `look`: only a few pictures of each, to look at.
import { mkdirSync, writeFileSync } from 'node:fs';
import { bolts, bombs, flames, paintShop, roller, roomStage } from '../src/art/tinkerer_machines';
import type { Shop, Told } from '../src/art/tinkerer_machines';
import { FPS, HITS, KINDS, LEANS, LISTS, T_FPS, T_LISTS, rollerAt, turretAt } from '../src/art/tinkerer_roller_lists';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const [dir, p0, p1] = process.argv.slice(2), K = Number(p0), N = Number(p1), ROOM = { w: 200, h: 170, ax: 100, ay: 130 };
mkdirSync(dir, { recursive: true });
export const EIGHT: MoreSide[] = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'];
const st = roomStage(ROOM), o = st.at([0, 0, 0]), at = (p?: V3): number[] | undefined => { if (!p) return undefined; const [x, y] = st.at(p); return [Math.round(x - o[0]), Math.round(y - o[1])]; };
const told: Record<string, unknown> = {}; let n = 0;
const turned = (s: Shop, t: Told, yaw: number): [Shop, Told] => {
  // (he is told facing the picture's right; all of him turned to the side he is seen from)
  const c = Math.cos((yaw * Math.PI) / 180), w = Math.sin((yaw * Math.PI) / 180), R = (p: V3): V3 => [p[0] * c - p[1] * w, p[0] * w + p[1] * c, p[2]], I = (p: V3): V3 => [p[0] * c + p[1] * w, -p[0] * w + p[1] * c, p[2]];
  for (const q of s.b.tris) { const m = q as { p: readonly [V3, V3, V3]; n: V3 }; m.p = [R(m.p[0]), R(m.p[1]), R(m.p[2])]; m.n = R(m.n); }
  for (const f of s.b.stuffs) if (f.paint) { const g = f.paint; f.paint = (u, v, t2, p) => g(u, v, t2, I(p)); }
  return [s, { mouth: t.mouth && R(t.mouth), way: t.way && R(t.way), eye: t.eye && R(t.eye) }];
};
const put = (key: string, made: () => [Shop, Told], tell = false): void => { if (n++ % N !== K) return; const [s, t] = made(); if (key.split(':').length === 4) s.b.parted = true; /* (a turret has no dark line: anew_solid.ts `parted`) */ if (tell) told[key] = { mouth: at(t.mouth), horns: t.horns?.map((h) => at(h)) }; writeFileSync(`${dir}/${key.replaceAll(':', '~')}.png`, pngRGBA(paintShop(s, [0, 0, 0], ROOM).px)); };
for (const side of EIGHT) {
  const yaw = MORE_TURN[side] - 45;
  for (const l of Object.keys(LISTS) as (keyof typeof LISTS)[]) for (const [j, lean] of (l === 'roll' ? LEANS : [0]).entries()) for (let i = 0; i < LISTS[l]; i++) put(`${side}:${l}${l === 'roll' ? j : ''}:${i}`, () => { const [s, t] = roller(rollerAt(l, i, lean, side)); return turned(s, t, yaw); });
  for (const k of KINDS) for (const l of Object.keys(T_LISTS) as (keyof typeof T_LISTS)[]) { if (l === 'tumble' && side !== 'side') continue; for (let i = 0; i < T_LISTS[l]; i++) put(`${k}:${side}:${l}:${i}`, () => ({ bombs, bolts, flames })[k](turretAt(k, l, i, yaw)), l === 'stand' || (l === 'shot' && i < 3)); }
}
writeFileSync(`${dir}/told_${K}.json`, JSON.stringify(told));
if (K === 0) writeFileSync(`${dir}/lists.json`, JSON.stringify({ LISTS, FPS, HITS, T_LISTS, T_FPS, foot: [ROOM.ax, ROOM.ay], pics: n }));
