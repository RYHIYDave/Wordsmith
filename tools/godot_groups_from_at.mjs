// A FIGURE'S SHEETS BY MOVE (the launch audit, 13 Dec 2026; fix G): `groups` written into a baked figure's file, for each "side:list"
// the sheets its frames lie on (from its `at` and `frames`), so that the game takes it in a move at a time (baked_figure.gd: a file
// with `groups` is `lazy`) rather than whole as he comes near (the Carrion Queen, 182 sheets of about 2000 x 2000: 2.5 GB held at once).
// No picture changes.
//   node tools/godot_groups_from_at.mjs queen [folder]
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const figure = process.argv[2] ?? 'queen';
const file = path.resolve(ROOT, process.argv[3] ?? 'godot/assets/monsters', `${figure}.json`);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const groups = {};
for (let v = 0; v < d.lens.length; v++) for (let l = 0; l < d.lens[v].length; l++) groups[`${v}:${l}`] = new Set();
for (let i = 0; i < d.at.length; i += 4) groups[`${d.at[i]}:${d.at[i + 1]}`]?.add(d.frames[d.at[i + 3]][0]);
let most = 0;
for (const k of Object.keys(groups)) {
  groups[k] = [...groups[k]].sort((a, b) => a - b);
  most = Math.max(most, groups[k].length);
}
d.groups = groups;
fs.writeFileSync(file, JSON.stringify(d));
console.log(`${figure}: ${Object.keys(groups).length} side:list groups, ${d.sheets.length} sheets, at most ${most} sheets a group`);
