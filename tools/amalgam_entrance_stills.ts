// THE AMALGAMATION'S ENTRANCE, STILLS ONLY (nothing baked for good): its pictures painted into a folder outside the game, for
// godot/scripts/check_amalgam_poses.gd to lay in its hall:   npx tsx tools/amalgam_entrance_stills.ts <dir>
// Each <name>.png, and stills.json: {name: [anchor x, y]} (dots; a dot is one world unit).
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { LOOSE_CANVAS, LOOSE_KINDS, LOOSE_TURNS, amalgamRiseMob, loosePainted } from '../src/art/amalgam_rise';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const at: Record<string, number[]> = {};
const out = (name: string, px: Px, ax: number, ay: number): void => {
  writeFileSync(`${dir}/${name}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
  at[name] = [ax, ay];
};
for (const view of ['front', 'frontL'] as const) {
  for (const which of ['crown', 'pour', 'drift', 'drift2'] as const) {
    const mob = amalgamRiseMob(which, view === 'front' ? -30 : 30);
    const can = sideCanvas(mob, view);
    out(`${which}_${view}`, paintMobOn(mob, 'stand', 0.7, sideStage(mob, view), which.startsWith('drift') ? null : undefined).px, can.ax, can.ay);
  }
}
for (const k of LOOSE_KINDS) for (let i = 0; i < LOOSE_TURNS; i++) out(`${k}_${i}`, loosePainted(k, i, 'front', null).px, LOOSE_CANVAS.ax, LOOSE_CANVAS.ay);
out('skull_lit', loosePainted('skull', 0, 'front', '#ff4f8a', 1, 1.2).px, LOOSE_CANVAS.ax, LOOSE_CANVAS.ay);
writeFileSync(`${dir}/stills.json`, JSON.stringify(at));
