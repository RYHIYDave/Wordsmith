# The Hollow Stag's entrance: how it is made

- Drawn: `src/art/stag_scene.ts` (the split tree, the mist), `src/art/stag_scene_move.ts` (the whole move, its times `T`). Test: `tests/stag_entrance.test.ts`.
- Baked: `npx tsx tools/bake_stag_entrance.ts`, then `godot --headless --path godot --import`. Its own figure for each side the hero comes from.
- Played: `godot/scripts/boss_cines/stag.gd`. Switch: `ON` there, off; `--stagintro=1`. His place in each laying: `AT` there.
- Film: `WS_LAYING=floor9 tools/boss_intro_film.sh stag <out dir> --stagintro=1`.
