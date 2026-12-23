// THE PAIR'S ENTRANCE, ITS POSES (step 1): the pictures godot/scripts/check_pair_poses.gd lays on floor 13 for the stills. Nothing of it is in the game.
//   npx tsx tools/pair_poses.ts <dir>
// then: godot ... --only=pairposes --posedir=<dir> --shots=<dir> --phone=1266x585 --touch=1
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { PORTRAITS, lineOf } from '../src/art/pair_portraits';
import type { HeroOf } from '../src/art/pair_portraits';
import * as S from '../src/art/pair_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const save = (name: string, h: S.Held, x: number, y: number, front = 0): Record<string, unknown> => {
  writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(h.px.w, h.px.h, h.px.d)));
  return { file: `${name}.png`, x: Math.round(x), y: Math.round(y), ax: h.ax, ay: h.ay, front };
};
const floor = (name: string, parts: S.Held[]): Record<string, unknown> => {
  const px = new Px(S.FLOOR.w, S.FLOOR.h);
  for (const p of parts) S.over(px, p.px);
  return save(name, { px, ax: S.FLOOR.ax, ay: S.FLOOR.ay }, 0, 0);
};
const sheet = S.pulpSheet();
const out: Record<string, unknown> = {};
{
  const upto = 0.438;
  const q = lineOf('warrior', 0.35, 1).find((d) => d.s >= upto) as S.InkDot;
  const [x, y] = S.toFloor(q.x, q.y);
  const h = S.heron(S.writing(0.1), 86);
  out.a = { floor: floor('a_floor', [sheet, S.inkLine('warrior', upto)]), figs: [save('a_quill', h, x - h.nib[0], y - h.nib[1])], hero: [-200, 14], cam: [-24, -56, 2.6] };
}
out.b = { floor: floor('b_floor', [sheet, S.inkLine('warrior', 1)]), figs: [save('b_quill', S.heron(S.content(), 62), 186, 36)], hero: [-214, 30], cam: [-6, -8, 1.95] };
{
  const k = 0.6;
  const B = S.breaking(k);
  const F = S.furrows(k);
  const [x, y] = S.HOLE;
  out.c = { floor: floor('c_floor', [sheet, S.gouges(F), S.inkLine('warrior', 1, F)]), figs: [save('c_scraper', B.under, x, y), save('c_curls', S.curling(k), x, y, 1), save('c_claws', B.claws, x, y, 2)], hero: [-176, 6], cam: [-22, -76, 2.5] };
}
{
  const F = S.scraped();
  const lying = S.strewn(0);
  const px = new Px(S.FLOOR.w, S.FLOOR.h);
  S.over(px, lying.px, 0, -60);
  out.d = {
    floor: floor('d_floor', [sheet, S.gouges(F), S.inkLine('warrior', 1, F), { px, ax: S.FLOOR.ax, ay: S.FLOOR.ay }]),
    figs: [save('d_scraper', S.risen(72), 26, 16), save('d_quill', S.heron(S.looking(8), 60), 148, -16)],
    hero: [-196, 30],
    cam: [-8, -34, 2.25],
  };
}
for (const who of Object.keys(PORTRAITS) as HeroOf[]) {
  out[`six_${who}`] = { floor: floor(`six_${who}`, [sheet, S.inkLine(who, 1)]), figs: [save(`six_quill`, S.heron(S.content(), 62), 186, 36)], hero: [-214, 30], cam: [-6, -8, 1.95], cls: who };
}
writeFileSync(`${dir}/poses.json`, JSON.stringify(out));
