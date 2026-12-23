HEROES: ONE BUILD (2)
=====================
Branch: feat/all-heroes-2. Start: 5d81dfe5833a4c5939d5d54e9e324b04d029cb97 (feat/all-heroes: cards true, talents true, the Tinkerer's turrets, the Demon). Read docs/audit/2026-12-23/heroes/HEROES.md there first: it says how the first join was made.
AIM: one branch on tonight's game with everything the heroes have got since, every piece behind its own switch, all off, so that the owner's yes to a piece is one line to change.

1. FIRST the base: merge 72fd99b79d188b263d8a9ab0dac1c7d662820dc4 (the game as it goes out this evening). Its lines win in main.gd, boss_cine.gd, unfinished_cine.gd, chained.gd.
2. THEN, one commit a piece, each brought in as a patch without docs and films (`git diff --binary <its base> <its head> -- . ':!docs'`; its base = `git merge-base` with 5d81dfe58, unless it says otherwise in its own report), never by merging the branch:
   a. THE TINKERER'S NEW TALENTS: feat/tinkerer-talents c4a6185bc39cae7d01c952b7bf2c7723c81a9f9b on e87605c6e759a86164300e14aa67968e76506857 (e87605c6e is in already).
   b. THE DEMON PAINTED ANEW with his tree, gear and claws: feat/demon-tree, the commit whose message begins "DEMON: DONE" (its message lists files, switches and what a merge touches).
   c. THE WARRIOR ANEW: art/warrior-anew ae8ff5fe9db3d19ec5cf3bca1e284008cafd7672, WARRIOR_ANEW.
   d. THE RANGER ANEW: art/ranger-anew 3d7abd63e20fded73fffbf21ca11ca1101fc629c, RANGER_ANEW.
   e. THE MAGE ANEW and the glow behind the heroes: art/mage-anew 520c508ef5b86b21ff3581d479aade6edfeda2ac, MAGE_ANEW, HERO_GLOW_BEHIND.
   c, d and e meet in src/art/anew_solid.ts, src/engine/tails.ts and godot/scripts/tails.gd: make ONE of each that does what all three ask of it, and bake one list of each hero again to prove it (the same bytes, or say what changed).
3. WHAT WAS LEFT OPEN: the reflections of floor 18 (src/art/reflections_up.ts) for the Ranger and the Mage in their new painting, as the Warrior has his; the class cards of the select screen and the doll in the bag for all three, if one of them still shows today's.
4. TOGETHER: with all of it on, the select screen, the bag, town, a fight, floor 18's mirrors, each of the seven heroes; what they hold in memory and add on disk, today's files and the new ones both still there; and the number if today's were taken away. A small table.
CHECKS: `--only=allheroes` whole, with all on and all off; off, its frames are 72fd99b79's. Each hero's own check once with his switch on. tsc: no new line.
PICTURE: docs/audit/2026-12-23/heroes/all_on.png: the select screen, and the seven heroes standing side by side in town at one times and at four times, all on.
Report's first line exactly: "HEROES: ONE BUILD (2)". The list of switches, one line each. Then end your turn.
