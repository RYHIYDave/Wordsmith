// THE RANGER'S RUN REDRAWN, BAKED FOR THE GODOT COPY (art/ranger_up_moves.ts RANGER_RUN_REDRAW; his words, 5 Dec 2026: “I'm being
// told the ranger runs like he has to shit”). Bakes the Ranger's group with the new run (WS_RANGER_RUN2=1: tools/lib.mjs bundles
// the switch on), every list of his, so that his setting off, his coming to a stand and his shots on the move are all on the new
// run; and copies it into godot/assets/heroes as a group of its own, `ranger-run2` (`ranger-run2.json`, `ranger-run2-N.png`),
// beside today's `ranger`, which is left as it is. The game takes the one or the other by hero.gd RANGER_RUN_REDRAW.
//   node tools/bake_ranger_run2.mjs        (from the repository's root)
process.env.WS_RANGER_RUN2 = '1';
process.env.FULL = '1';
const fs = await import('node:fs');
const path = await import('node:path');
const { bakeHeroes } = await import('./bake_heroes.mjs');

const OUT = 'godot/assets/heroes';
const NAME = 'ranger-run2';
const r = await bakeHeroes({ only: ['ranger'] });
const f = JSON.parse(fs.readFileSync(path.join(r.dir, 'ranger.json'), 'utf8'));
const sheets = [];
for (const [n, s] of f.sheets.entries()) {
  const to = `${NAME}-${n}.png`;
  fs.copyFileSync(path.join(r.dir, s), path.join(OUT, to));
  sheets.push(to);
}
fs.writeFileSync(path.join(OUT, `${NAME}.json`), JSON.stringify({ ...f, group: NAME, sheets }));
console.log(`${NAME}: the Ranger's group with his run redrawn, mark ${r.mark}, ${f.frames.length} frames, ${sheets.length} sheets into ${OUT}`);
