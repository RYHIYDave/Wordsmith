// THE GIANT AMALGAMATION'S PICTURES A SIDE AND A MOVE AT A TIME (read by godot/scripts/amalgam_ink.gd): each `side<n>.bin` tools/bake_amalgam_giant.ts made, cut into
// `s<n>_base.bin` (it stands, it walks: held for all eight sides) and one for each move (held for the sides near the one it faces); the whole one taken away.
//      npx tsx tools/split_amalgam.ts [--keep]      (after tools/bake_amalgam_giant.ts and before tools/bake_amalgam_small.ts)
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { readOut, written } from './lay_close';
declare const process: { argv: string[] };
const DIR = 'godot/assets/amalgam_giant', fight = JSON.parse(readFileSync(`${DIR}/fight.json`, 'utf8')) as { sides: Record<string, number[]>[] };
const BASE = ['idle', 'walk'], groupOf = (k: string): string => { const n = k.split(':')[0]; return BASE.includes(n) ? 'base' : n; };
let held = 0, disk = 0, most = 0;
const sides = await Promise.all(fight.sides.map(async (at, n) => {
  if (!existsSync(`${DIR}/side${n}.bin`)) throw new Error(`side${n}.bin is not there: bake it first (tools/bake_amalgam_giant.ts)`);
  const pics = readOut(`${DIR}/side${n}.bin`, at), out: Record<string, number[]> = {};
  for (const g of [...new Set(Object.keys(at).map(groupOf))]) {
    // (a picture two moves share lies on both sheets)
    const r = await written(`${DIR}/s${n}_${g}.bin`, pics.map((p) => ({ ...p, keys: p.keys.filter((k) => groupOf(k) === g) })).filter((p) => p.keys.length));
    Object.assign(out, r.at); held += r.held; disk += r.disk; most = Math.max(most, r.held);
  }
  return out;
}));
fight.sides = sides;
writeFileSync(process.argv.includes('--keep') ? `${DIR}/fight_split.json` : `${DIR}/fight.json`, JSON.stringify(fight));
if (!process.argv.includes('--keep')) for (let n = 0; n < 8; n++) unlinkSync(`${DIR}/side${n}.bin`);
console.log(`all of them ${(held / 1e6).toFixed(1)} MB, the largest ${(most / 1e6).toFixed(2)}; ${(disk / 1e6).toFixed(1)} MB on disk`);
