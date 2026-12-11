// A FLOOR LAID NEW ON EACH VISIT (godot/scripts/new_floor.gd; docs/design/floor_each_visit.md): a floor's other layings, made as the
// game is built. For each, the game's own map-maker lays the floor with a seed of its own (screened first: tools/new_floor_screen.ts,
// the same pieces as today's, its size and fights, everything reached), and the same tools that made today's floor make its files and
// its recorded look, under a name of its own: godot/assets/<base>_n<k>/ and godot/assets/looks/<base>_n<k>*. The list of every
// floor's layings, today's first: godot/assets/newfloor/layouts.json.
//   node tools/godot_new_floors.mjs <floor> [--count 3] [--from 101] [--seeds 102,103] [--screen]
//     --count: how many layings besides today's; --from: the first seed tried; --seeds: these seeds, screened all the same;
//     --screen: only say which seeds would do.
//   Floors 1 to 10 (their tools below); the layings made are packed small at the end (tools/new_floor_pack.py); then
//   `godot --headless --path godot --import` for the new pictures (commit their .webp.import files).
//   (floors 6 to 10: the look and each stronghold's hall recorded in a browser, as floor 3's; a laying 10 to 26 MB)
// (floor 3's look is recorded in a browser: dist/godot_rec.html, node tools/build_to.mjs dist/godot_rec.html; WS_CHROME a browser
// of the machine's own where Playwright's is not there; WS_PAINT_WAIT on a busy machine)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const floor = Number(args[0]);
const count = Number(opt('count', '3'));
const from = Number(opt('from', '101'));
const given = opt('seeds', '');
const screenOnly = args.includes('--screen');

const tsx = (file, argv, env) => ['npx', ['tsx', file, ...argv], env];
const py = (file, argv, env) => ['python3', [file, ...argv], env];
/** Each floor: the name today's files go by, the seed they were laid with, the switches, and the steps that make a laying `name` of seed `seed`. */
const FLOORS = {
  // (floor 1, THE KING'S TOMB opened up: main.gd OPEN_ROOMS, its look by tools/godot_looks.ts)
  1: {
    base: 'floor1v4', today: 13, env: { WS_LEVELS2: '1', WS_OPEN_ROOMS: '1', WS_OUT_SUFFIX: 'v4' },
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), '1'], { WS_OUT_NAME: name }),
      tsx('tools/godot_looks.ts', ['floor1'], { WS_OUT_NAME: name, WS_SEED: String(seed) }),
    ],
  },
  // (floor 2, THE PRISON'S GROUNDS laid longer with the cell row: main.gd LONGER 2; its look by tools/godot_looks.ts and floor 2's own
  // companions, in the order godot/README.md gives them)
  2: {
    base: 'floor2v3', today: 3, env: { WS_CELL_ROW: '1', WS_OUT_SUFFIX: 'v3' },
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), '2'], { WS_OUT_NAME: name }),
      tsx('tools/godot_looks.ts', ['floor2'], { WS_OUT_NAME: name, WS_SEED: String(seed) }),
      py('tools/f2_keep.py', [], { WS_PLACE: name }),
      py('tools/godot_f2_night.py', [], { WS_PLACE: name }),
      tsx('tools/godot_f2_cliff.ts', [], { WS_PLACE: name }),
      py('tools/godot_f2_night.py', [], { WS_PLACE: name }),
      py('tools/f2_rock.py', [], { WS_PLACE: name }),
      py('tools/wall_tops.py', [name], {}),
      tsx('tools/godot_yard_gate.ts', [], { WS_PLACE: name, WS_SEED: String(seed) }),
    ],
  },
  // (floor 3, THE CHAINED ONE'S PIT opened up and longer: main.gd OPEN_ROOMS, LONGER 3; its look recorded from the game in a browser)
  3: {
    base: 'floor3v4', today: 9, env: { WS_OPEN_ROOMS: '1', WS_LONGER: '3,4,5', WS_OUT_SUFFIX: 'v4' },
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), '3'], { WS_OUT_NAME: name }),
      ['node', ['tools/godot_record.mjs', '3', '--seed', String(seed), '--name', name], {}],
    ],
  },
  // (floor 4, THE OSSUARY opened up and longer, with the diggers' breach: main.gd OPEN_ROOMS, LONGER 4; its look recorded in a browser
  // as floor 3's; the breach itself laid on the floor by the Godot game from the layout's `breach`: diggers_breach.gd lay_floor)
  4: {
    base: 'floor4v4', today: 2101, env: { WS_OPEN_ROOMS: '1', WS_LONGER: '3,4,5', WS_OUT_SUFFIX: 'v4' },
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), '4'], { WS_OUT_NAME: name }),
      ['node', ['tools/godot_record.mjs', '4', '--seed', String(seed), '--name', name], {}],
    ],
  },
  // (floor 5, THE FLESHMANCER'S LAIR opened up and longer, the cult's temple beyond its chained door: main.gd OPEN_ROOMS, LONGER 5; its
  // look recorded in a browser as floor 3's)
  5: {
    base: 'floor5v4', today: 1201, env: { WS_OPEN_ROOMS: '1', WS_LONGER: '3,4,5', WS_OUT_SUFFIX: 'v4' },
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), '5'], { WS_OUT_NAME: name }),
      ['node', ['tools/godot_record.mjs', '5', '--seed', String(seed), '--name', name], {}],
    ],
  },
  // THE OPEN FLOORS, 6 TO 10 (the descent): each laying's files by the export, its strongholds (holds.json, with floor 7's eyrie's edge
  // and floor 10's obelisks), its boss's ground (boss.json, where today's has one), its look recorded from the game in a browser,
  // and each stronghold's hall recorded on its own (looks/<name>_hold<n>); the files today's floor has and no others (land.json
  // left out of floors 7 and 10, as today's). Their bosses and named ones as today's (tools/godot_export.ts, as today).
  // (floor 6, THE QUARRY laid longer: main.gd LONGER 6; its carvers' floor and spoil pit, the Foreman as today's)
  6: outdoor(6, 'floor6v3', { WS_LONGER: '6', WS_OUT_SUFFIX: 'v3' }),
  // (floor 7, THE LEDGE ROAD laid longer: main.gd LONGER 7; its look with THE LOOKOUTS DRESSED, as the game shows it (main.gd
  // LOOKOUT_ART, look_of: today's look floor7v3_lookouts), recorded under the laying's own name with their views of the town below)
  7: outdoor(7, 'floor7v3', { WS_LONGER: '7', WS_OUT_SUFFIX: 'v3' }, { WS_LOOKOUT_ART: '1' }),
  // (floor 8, ECHO CANYON laid longer: main.gd LONGER 8; its second hollow)
  8: outdoor(8, 'floor8v3', { WS_LONGER: '8', WS_OUT_SUFFIX: 'v3' }),
  // (floor 9, THE PINEWOOD as it is, no switch: its lairs, the chieftain's camp and the mist wolf's glade, game/f9_lairs.ts F9_LAIRS
  // (on in the game); the Hollow Stag, the troll chieftain and the mist wolf as today's)
  9: outdoor(9, 'floor9', {}),
  // (floor 10, THE SUNKEN FEN laid longer: main.gd LONGER 10; the Colossus's stone, its jetty and landing, the sunken shrine)
  // (and THE FEN'S WALKWAYS REMADE, each laying its own: tools/godot_f10_walkways.ts, act1/f10_walkways.gd)
  10: outdoor(10, 'floor10v3', { WS_LONGER: '10', WS_OUT_SUFFIX: 'v3' }, {}, (name, seed) => [tsx('tools/godot_f10_walkways.ts', [String(seed)], { WS_OUT_NAME: name })]),
};
/** An open floor's laying: export, strongholds, the boss's ground, the look, each stronghold's hall. `lookEnv`: the look's own switches. */
function outdoor(n, base, env, lookEnv = {}, more = () => []) {
  const today = path.join(ROOT, 'godot/assets', base);
  const holds = JSON.parse(fs.readFileSync(path.join(today, 'holds.json'), 'utf8')).holds.length;
  const boss = fs.existsSync(path.join(today, 'boss.json'));
  return {
    base, today: JSON.parse(fs.readFileSync(path.join(today, 'layout.json'), 'utf8')).seed, env, outdoor: true,
    steps: (name, seed) => [
      tsx('tools/godot_export.ts', [String(seed), String(n)], { WS_OUT_NAME: name }),
      tsx('tools/godot_holds.ts', [String(seed)], { WS_OUT_NAME: name }),
      ...(boss ? [tsx('tools/godot_boss_ground.ts', [String(seed), String(n)], { WS_OUT_NAME: name })] : []),
      ...more(name, seed),
      ['node', ['tools/godot_record.mjs', String(n), '--seed', String(seed), '--name', name], lookEnv],
      ...Array.from({ length: holds }, (_, k) => ['node', ['tools/godot_record.mjs', String(n), '--seed', String(seed), '--name', name, '--hold', String(k)], {}]),
    ],
  };
}
const F = FLOORS[floor];
if (!F) { console.error(`floor ${floor}: no tools for it yet (floors ${Object.keys(FLOORS).join(', ')})`); process.exit(1); }

const run = ([cmd, argv, env]) => execFileSync(cmd, argv, { cwd: ROOT, env: { ...process.env, ...F.env, ...env }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28 });

// THE SEEDS: screened, a batch at a time, until there are enough
const chosen = [];
const tried = [];
// (some seeds lay the very same map as another: the map-maker's own number made from the seed; each laying a map of its own)
const twin = (r) => chosen.some((c) => c.hash === r.hash);
const screen = (list) => run(tsx('tools/new_floor_screen.ts', [String(floor), F.base, list.join(',')], {})).trim().split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
if (given) {
  for (const r of screen(given.split(',').map(Number))) {
    tried.push(r);
    if (r.ok && !twin(r)) chosen.push(r);
  }
} else {
  for (let s = from; chosen.length < count && s < from + 400; s += 20) {
    for (const r of screen(Array.from({ length: 20 }, (_, i) => s + i))) {
      tried.push(r);
      if (r.ok && chosen.length < count && !twin(r)) chosen.push(r);
    }
  }
}
for (const r of tried) console.log(`seed ${r.seed}: ${r.ok ? 'fit' : 'not: ' + r.why.join('; ')} (${r.w}x${r.h}, ground ${r.ground}, ${r.monsters} monsters, ${r.chests} chests, ${r.rooms} rooms)`);
console.log(`floor ${floor}: ${chosen.length} seeds fit of ${tried.length}: ${chosen.map((r) => r.seed).join(', ')}`);
if (screenOnly) process.exit(0);

// THE LIST, as it is: the layings already made of this floor kept, today's first
const listFile = path.join(ROOT, 'godot/assets/newfloor/layouts.json');
fs.mkdirSync(path.dirname(listFile), { recursive: true });
const list = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
const entry = list[F.base] ?? { floor, layings: [{ name: F.base, seed: F.today }] };
// (written with what the file holds now: another floor's tool may have written it meanwhile)
const write = () => {
  const now = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
  now[F.base] = entry;
  fs.writeFileSync(listFile, JSON.stringify(now, null, 1) + '\n');
};
let k = Math.max(0, ...entry.layings.map((e) => Number((e.name.match(/_n(\d+)$/) ?? [0, 0])[1])));
for (const r of chosen) {
  if (entry.layings.some((e) => e.seed === r.seed)) { console.log(`seed ${r.seed}: made already`); continue; }
  const name = `${F.base}_n${++k}`;
  const t0 = Date.now();
  console.log(`--- ${name}: seed ${r.seed}`);
  for (const step of F.steps(name, r.seed)) {
    const out = run(step);
    const tail = out.trim().split('\n').slice(-3).join('\n    ');
    console.log(`  ${step[1][step[0] === 'npx' ? 1 : 0]}:\n    ${tail}`);
    if (/!! NOT the level|films not made/.test(out)) throw new Error(`${name}: ${out.match(/.*(!! NOT the level|films not made).*/)[0]}`);
  }
  // (the look's preview is for the eye, not the game: not kept; nor floor 2's cliffs' raw rock, made PNG by godot_f2_night.py)
  for (const f of [`${name}_preview.png`, `${name}_cliff_l.raw`, `${name}_cliff_r.raw`]) fs.rmSync(path.join(ROOT, 'godot/assets/looks', f), { force: true });
  // (the open floors: the files today's floor has, no more (floors 7 and 10 have no land.json, as before), none missing)
  if (F.outdoor) {
    const own = (d) => fs.readdirSync(path.join(ROOT, 'godot/assets', d)).filter((f) => !f.endsWith('.import'));
    const want = own(F.base);
    for (const f of own(name)) if (!want.includes(f)) { fs.rmSync(path.join(ROOT, 'godot/assets', name, f), { force: true }); console.log(`  ${name}/${f}: left out, as today's floor has none`); }
    const missing = want.filter((f) => !fs.existsSync(path.join(ROOT, 'godot/assets', name, f)));
    if (missing.length) throw new Error(`${name}: no ${missing.join(', ')} (today's ${F.base} has them)`);
  }
  entry.layings.push({ name, seed: r.seed, w: r.w, h: r.h, ground: r.ground, monsters: r.monsters, chests: r.chests, secs: Math.round((Date.now() - t0) / 1000) });
  write();
  console.log(`  ${name} made in ${Math.round((Date.now() - t0) / 1000)} s`);
}
write();
console.log(`${F.base}: ${entry.layings.length} layings (${entry.layings.map((e) => `${e.name} seed ${e.seed}`).join(', ')})`);
// (THE LAYINGS PACKED SMALL, tools/new_floor_pack.py: the floor's new layings' data zipped, their pictures lossless WebP, files the same
// as another laying's kept once; read by the game as they were, godot/scripts/packed.gd; then `godot --headless --path godot --import`)
console.log(execFileSync('python3', ['tools/new_floor_pack.py', F.base], { cwd: ROOT, encoding: 'utf8' }).trim());
