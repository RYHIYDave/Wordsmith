// THE GODOT PORT: what each list of a baked monster is. The baked file (render/monsters_bake_list.ts MonsterBakeFile) has
// only the lists' lengths; their names and paces are in the game's art (art/bestiary.ts framesOf: idle, walk, then attack,
// heavy, die and reel where the figure has them, then its other moves by name). Made here as the bake's page makes the
// figures (src/dev/bake_monsters_page.ts: the same three switches, then the bestiary), without painting a frame (reading a
// list's length paints nothing: art/kit.ts lazyFrames), and checked against the baked lengths.
//   npx tsx tools/godot_monster_lists.ts [folder]       (default godot/assets/monsters; writes lists.json there)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { makeBestiary } from '../src/art/bestiary';
import type { AnimSet } from '../src/art/actor_types';
import { heroSides } from '../src/art/sides';
import { bakedFigures, bakeName } from '../src/render/monsters_bake_list';
import { act1Looks } from '../src/art/act1_figs/index';
import { ALL_OF_IT, useAllOfIt } from '../src/game/all_of_it';
import { ENEMY_MOVES, useEnemyMoves } from '../src/game/enemy_moves';
import { FLOOR_LOOKS, useFloorLooks } from '../src/game/floor_looks';

declare const process: { argv: string[] };
const dir = process.argv[2] ?? 'godot/assets/monsters';
useEnemyMoves(ENEMY_MOVES.on);
useFloorLooks(FLOOR_LOOKS.on);
useAllOfIt(ALL_OF_IT.on);
const bestiary = makeBestiary();

interface List { name: string; fps: number; n: number }
function listsOf(set: AnimSet): List[] {
  const s = set as AnimSet & { idleFps?: number; walkFps?: number };
  // (render/figure.ts: a monster stands at 2 frames a second and walks at 8 unless its set says otherwise)
  const out: List[] = [
    { name: 'idle', fps: s.idleFps ?? 2, n: set.idle.length },
    { name: 'walk', fps: s.walkFps ?? 8, n: set.walk.length },
  ];
  const c = set.clips;
  if (c) {
    for (const k of ['attack', 'heavy', 'die', 'reel'] as const) {
      const clip = c[k];
      if (clip) out.push({ name: k, fps: clip.fps, n: clip.frames.length });
    }
    for (const [k, clip] of Object.entries(c.moves ?? {})) out.push({ name: k, fps: clip.fps, n: clip.frames.length });
  }
  // (a name held twice, a move named as one of the clips (the Carrion Queen's and the old Unfinished's `reel`): the later one named
  // `<name>_2` and so on, its place kept, as the bake's lists are by place; the game reads a list by its name, and the later of two
  // had none of its front's and back's pictures: struck, she showed her first stand: the launch audit, 13 Dec 2026)
  const seen = new Map<string, number>();
  for (const l of out) {
    const n = (seen.get(l.name) ?? 0) + 1;
    seen.set(l.name, n);
    if (n > 1) l.name = `${l.name}_${n}`;
  }
  return out;
}

const all: Record<string, { sides: number; lists: { name: string; fps: number }[] }> = {};
let ok = 0;
const wrong: string[] = [];
// (and the kinds' other looks the release does not bake, baked for Godot by tools/godot_bake_figures.mjs: the palace guard's)
const baked = bakedFigures();
// (and the Moth, floor 20's boss, and endless mode's final boss, too big for the release's bake and baked for Godot a move at a
// time: tools/godot_bake_moth.mjs moth, wsboss)
for (const figure of [...baked, ...act1Looks().filter((f) => !baked.includes(f as never)), 'moth', 'wsboss'] as typeof baked) {
  const name = bakeName(figure);
  const file = `${dir}/${name}.json`;
  if (!existsSync(file)) continue;
  const baked = JSON.parse(readFileSync(file, 'utf8')) as { lens: number[][]; entrance?: Record<string, { index: number }> };
  const sets = heroSides(bestiary.of(figure));
  const lists = sets.map(listsOf);
  // (AN ENTRANCE'S OWN MOVES, laid after his own lists by tools/godot_bake_entrance_move.ts: not the bestiary's, so left out of
  // the comparing and named again after his own, at 30 frames a second, in the order they were laid)
  const extra = Object.entries(baked.entrance ?? {}).filter(([k]) => k !== "props").sort((a, b) => a[1].index - b[1].index);
  const lens = extra.length ? baked.lens.map((l) => l.slice(0, extra[0][1].index)) : baked.lens;
  const same = lens.length === lists.length && lens.every((l, v) => l.length === lists[v].length && l.every((n, i) => n === lists[v][i].n));
  if (same) ok++;
  else wrong.push(`${name}: baked ${JSON.stringify(lens[0])}, now ${JSON.stringify(lists[0].map((l) => l.n))}`);
  all[name] = { sides: lists.length, lists: [...lists[0].map((l) => ({ name: l.name, fps: l.fps })), ...extra.map(([n]) => ({ name: n, fps: 30 }))] };
}
writeFileSync(`${dir}/lists.json`, JSON.stringify(all, null, 1));
console.log(`${ok} figures' lists named and matching their bake; ${wrong.length} not:`);
for (const w of wrong) console.log('  ' + w);
