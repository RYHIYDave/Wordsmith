# The joined desert: how the next commit of a branch comes in

1. One switch: `desert.gd DESERT`, off. `--desert=1 --place=dunes|canyon|town|pyramid|salt`; a laying by name: `--place=dunes_n2`.
2. One table: `desert.gd PLACES` (folder, number, monsters, boss, song, corners). `FIRST_FLOOR` is the only place the number 21 stands.
3. Turned off alone: `--ownfolk=0 --sandking=0 --oasis=0 --saltflat=0 --saltfight=0` (`HANGS`); a new part's switch gets one line there.
4. Merge the branch. A place's own files (its script, its check, its assets, its baker) come in as they are.
5. In `main.gd` always keep this branch's side: it knows no place by name. What a branch did there goes in its row of `PLACES`, or in `put`, `before`, `begun`.
6. A place's script has `_init(dir)`, `lay(ground, map)`; if it needs them `begin()`, `chart()`, `var monsters`. Its check gets a line in `CHECKS`.
7. A boss: his row in `PLACES` (`boss`), his switch in `HANGS`, and one line in `begun`, where his place says he goes (flood spirit: canyon; djinn: town; pharaoh: pyramid, whose sleeping king, `_kings`, then goes). `end` is his spot.
8. Monsters of a place's own: `dunefolk/folk.gd dress` gives them by the stand-in's kind and the floor's file; then `own: true` in the row. How strong they are is reckoned as the floor is laid (`how_strong`): bake them as they stand to each other.
9. The pyramid's first look (`assets/pyramid`, `pyramid.gd`, `check_pyramid.gd`) stays deleted if git asks. `layouts.json`: keep every place's layings. `export_presets.cfg`: keep every `*.bin` line. `monster.gd BOSS_AI`: keep both sides.
10. Then: `--headless --import`, the place's own check (`rules`), and `--only=desert --which=door --floors=<its number>`; with the switch off, `--only=desert --which=off`.
