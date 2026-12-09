# Floor 6's boss, the Unfinished, made again

Branch `art/quarry-boss`. Both queue cards: `redraw-the-stone-quarry-boss-he-looks-bad` (art) and
`make-the-stone-quarry-boss-able-to-actually-kill` (design). `UF2` (godot/scripts/act1/unfinished.gd) ON at his yes, 8 Dec 2026, by 23:08: “Yes, switch him on (Recommended)”; `--uf2=0` turns
it off for a run.

## His words

- 8 Dec 2026: “I need the quarry boss redone.  He looks really bad and his attacks aren't very scary.  I do like him throwing the big blocks, and then rolling the boulders down and you have to use the blocks to shield yourself from the boulders.”
- “Also following the rules in the art ruleset”
- “And animations being over the top, then reigned back if they are too crazy”
- Asked which lane this chat takes: “It doesn't matter just do both it's not a big deal”
- His look, asked: “Same idea, done right (Recommended)”. His fight, asked: “I want him to be in the wall as you walk up and tears himself out to start the fight.  And I want it to be cool and cinematic”
- The first look (`look_1_big.png`): “Eh try again”
- Two takes (`look_2_takes.png`: split down the middle, or a carved king rising out of the raw block): “Anywhere the rough rock is on his body I want to be in the wall before he breaks out” (read as take B, his raw rock the wall's)
- The first opening (`tear_1.mp4`): “Bigger, more over the top, and less stiff”
- The second (`tear_2.mp4`): “I don’t like the different colors of stone”
- One stone, two takes (`stone_2_takes.png`): “I don’t like that the rocks are kinda lumpy and don’t match the wall behind him.”
- The third (`tear_3.mp4`, the wall square and coursed like the cliff): asked what to change, “The wall he sleeps in, Im being told the blocks are too square.  And they don’t need grass on top”
- The fourth (`quarry_boss_opening_4.mp4`): “Maybe slightly less jagged?  More of a pile, with small crumbles at the bottom like chunks have been cut off already”
- The fifth (`quarry_boss_opening_5.mp4`, the wall a pile, the scree at its foot), asked whether to build it into the game: “Yes, build it (Recommended)”
- His moves (`quarry_boss_moves_1.mp4`): “The two handed slam is really bad.  Use the hammerfist from the brawler as a reference”
- The rockslide as a double hammerfist (`quarry_boss_hammerfist_1.mp4`): “Why don’t his go behind his head?  Are they not allowed to?  The swing is an arc, not a straight up and down motion.”
- The second (`quarry_boss_hammerfist_2.mp4`): “Okay, but it starts either behind his body or inside his body?  Breaks the clipping rule.  Start in front, hands arc back behind his head, then arc forward to the ground.”
- The third (`quarry_boss_hammerfist_3.mp4`): “Yes, put it in (Recommended)”
- The first film in the game (`quarry_boss_in_game_1.mp4`), asked to switch him on: “Are these animations exactly the same as the previous boss you’re supposed to be redoing from the ground up?”, and then “Redo means redo, not reuse”. Read as: nothing kept from the old boss. The block, the boulders, the cracks and the crashes drawn new in his stone; his own warnings in place of the game's rings and lines; his moves timed new for a giant (`quarry_boss_in_game_2.mp4`).
- The second film in the game (`quarry_boss_in_game_2.mp4`), asked to switch him on: “The block throw is bad.  It’s just the hammerfist with a stone in his hand.  This isn’t that difficult.  And his walk is too slow”. Read as: a real throw (the block ripped up, swung back past his shoulder on one hand, his body twisted away, a step and a whip, let go in front, the arm following through across him), and a quicker walk, his steps and his ground both.
- Then, the same evening: “We have new animation rules.”, and asked where, “It was just updated”: the art rulebook's Movement 10, real fists and wrists (main, 8e19098f). Checked against it before the next film: his hands made real hands, his wrists bending, his arms never stretched, the block fixed in his hand.
- The film with the real throw (`quarry_boss_in_game_4.mp4`), asked to switch him on: “The off throwing arm bends in a very weird way”. Read as his left arm, the one that does not throw: redone so it rises off the block to point at the hero, nearly straight, its elbow under it, and is pulled in hard to his chest as he whips round, kept tucked through the follow-through (`quarry_boss_in_game_5.mp4`).
- The throw up close (`quarry_boss_throw_close.mp4`), asked to switch him on: “Better, the hits need more.  He’s what, 30ft tall, weighs as much as a building, yet he throws these little baby punches into the ground with a tiny little crack AOE.  Give him so fucking oomph.  He’s unleashing his rage upon the player and the ground.  He’s hitting the mountain hard enough to cause an avalanche.  Show me how strong he is.” Read as: every blow on the ground to look like a building came down: the fist and the foot driven deep with all his weight, a crater as wide as the blow reaches with its slabs heaved up, the quake rolling out, chunks flung high, the screen kicked hard and the game held; rocks shaken off the cliffs coming down round the hero, their shadows first; the blows' reach wider.
- The blows up close (`quarry_boss_blows_close.mp4`): “Better, I want more rocks rolling down the hill after the two handed slam.  Like full lines of them so the only place that’s safe is behind a block he’s thrown.  And the aoes are still to small”. Read as: the rockslide's two waves made whole lines, a boulder every tile across, so that only behind a block (or tight by his body) is safe, and the rockslide made only while a block lies on the floor; the slam 3.2 tiles, the stomp 5.5 (its warning from the moment his knee starts up), the hammerfist's fists 3.6, the falling rocks 1.3, the thrown block 1.4.
- The rockslide up close (`quarry_boss_rockslide_close.mp4`): “Good”; asked whether to switch him on: “Yes, switch him on (Recommended)”. The art rulebook's new Monsters 9 that evening (“I want all mobs to have 4 real paintings for directions, and bosses to have 8”; “Rule only, as we touch them”): him being redone, painted from all eight sides before he went on the ready list.

## What is made

- **His body** (`src/art/unfinished2_sculpt.ts`): sculpted as the newest figures are (dev/sculpt.ts). A crowned, bearded king carved
  in the quarry's own stone (head, chest and right arm finished and polished, its cut lines, the bracer), rising out of the raw block
  that is still his belly, his legs and his left arm (hewn in clean planes, the drill's marks on them; a hoist rope snapped and hanging
  from his rock wrist; iron wedges in his rock shoulder), the cult's shrieking skull burning where the carving stops and cracks of
  its fire running through the raw rock. One stone: the cliff's lavender-grey by his perch (`UF2_STYLE.stone`, `cliff`).
- **The wall he sleeps in**: the cliff's own face (its colours, its courses' ledges, the drill's marks hanging from them), in slabs
  piled about him, softer cut, wider at the foot, with a scree of offcuts and crumbs about it; drawn on a sculpture of its own, without
  his edge of light, and laid with him nearest-first.
- **His moves** (`src/art/unfinished2_moves.ts`): asleep in the wall; tearing out (5.7 s: the fire waking, three heaves, his roar, his
  rock arm whipped out, his right leg wrenched up and stamped down, his left torn out, crashing down onto his fist, risen, his roar);
  standing, walking (grinding, every step sinking), the fist slam (the fist over and behind his head, held, down in a flash), the stomp,
  the hurled block (torn up out of the terrace, over his head, flung), the rockslide (both fists high, down twice), struck, fallen (the
  fire flaring and guttering, stiff, toppling like a felled statue, shattering along the floor).
- **What flies off him** (`tools/unfinished2_fx.py`): dust off the broken rock, rings of it where he comes down, chips off the
  terrace, sparks of the cult's fire off his mark as he roars: pixel art on the game's grain, painted into his own pictures.
- **In the game** (`godot/scripts/act1/unfinished.gd`, `unfinished_cine.gd`, `unfinished_marks.gd`; `doors.gd`, `monsters.gd`,
  `monster.gd`, `main.gd`): his pictures `unfinished2` (`tools/unfinished2_bake.sh`, `tools/godot_bake_unfinished2.py`); asleep in
  the wall, facing as he was carved, until the hero comes into his ground; then his tearing out is his opening (in place of the boss's
  wait and line): the camera drawn over to him and closed in, black bars, the hero held, the screen kicked at each break, his roars,
  his line, his name as he rises; untouchable till he is out; out a tile and a half from the wall, two slabs of the cliff thrown out as
  cover. His four moves made a giant's (`ACTS_2`, `UF_2`): the fist slam marked where it will land as it is wound up; the stomp's
  warning; the hurled block; the boulders in denser lanes and quicker, so the blocks are where to stand.
- **Made again, nothing of the old boss's** (after “Redo means redo, not reuse”): his own times (`unfinished2_moves.ts` SLAM_WARP and
  the rest: every wind-up longer, every blow as fast, the weight after it held; `ACTS_2` on them: slam 2.75 s, its blow at 1.5; stomp
  2.85 s at 1.5; hurl 3.55 s, the block torn up at 0.95, flung at 2.25; rockslide 3.85 s, its blows at 1.85 and 2.5); his own gait
  (`GAIT_2`, on his walk's pictures). What he throws and lays on the floor on a sheet of his own (`godot/assets/fx/uf2fx.png`,
  `tools/unfinished2_fx_pics.ts` and `tools/godot_bake_unfinished2_fx.py`): his block, a slab of the cliff tumbling, lying, cracked
  through; his boulder, rough-cut in planes, rolling; the terrace cracked under his foot and his fist, the fire in the cracks cooling;
  the crash of dust and chips where his rocks come down. His own warnings: the stomp's cracks glowing pink in the floor before it
  splits; his fist's shadow darkening and widening where it will fall, small cracks glowing under it; the block's shadow under where
  it will land; dust and pebbles running down a boulder's lane before it comes. Behind `UF2`; the old boss untouched when it is off.
- **The throw made a throw, the walk quicker** (after “The block throw is bad…”): `HURL` in `unfinished2_moves.ts`, 3.3 s: the
  block prised up out of the terrace on both palms (0.85), onto his right palm, swung back past his shoulder, his body twisted away and
  his left arm pointing, his left knee up: cocked, held, trembling (1.5 to 1.8); the left foot stamped a stride ahead, the whip, let go
  in front at full stretch (2.0); the follow-through across his body. The game's `ACTS_2` hurl on it (3.3 s, let go at 2.0, thrown
  from 3.8 tiles off and further, the block's flight from where it leaves his hand). His walk 1.45 tiles a second (was 0.9), his two
  steps 2 s round, setting off and halting in 0.6 s (`GAIT_2`; `monsters.gd` scales his speed with it).
- **Real fists and wrists** (the art rulebook's Movement 10, 8 Dec 2026): his hands are hands (`handOf` in `unfinished2_sculpt.ts`):
  a palm, four fingers in three joints curled toward it, a thumb across their front, the knuckles standing out on a fist; the
  statue's carved, the raw's roughed out the same way, bigger. Each hand turned about its forearm and bent at its wrist (`rollR`,
  `wristR` and the left's), cocked back on every wind-up and snapping through on every blow. An arm is never stretched: a hand set
  beyond reach is drawn at the end of the arm reached straight out (`tools/unfinished2_reach.ts` checks every picture: none is).
  The block rests on his right palm, out along his fingers, fixed there, turned only as his wrist turns. The fire's light on him only
  where his mark and his eyes face the eye (`tools/unfinished2_seen.ts`), never through his back.
- **His blows given their weight** (after “Give him so fucking oomph.”): the slam's fist and the stomp's foot driven into the terrace,
  all of him crashing down after them (`SLAM`, `STOMP`); his clasped fists in the rockslide now strike where they land too (`UF_2`
  slide `fist`, `fistR` 2.6 tiles). The slam reaches 2.2 tiles (was 1.35), the stomp 4.2 (was 3.3). Each blow on the ground
  (`_impact` in `unfinished.gd`): a crater as wide as it reaches, its slabs heaved up round a hollow punched deep, the cracks running
  out with his fire cooling in them (`crater_<blow>_<n>`); the quake, a ring of the cliff's dust rolling out past it
  (`quake_<blow>_<n>`); chunks of the terrace flung high, tumbling, bouncing, lying (`chunk`, `bit`); the screen kicked 13 to 16;
  the game held a tenth of a second. THE AVALANCHE (`_avalanche`, `UF_2` `fall`): the slam shakes 3 rocks off the cliffs, the stomp
  5, the first where the hero stands, the rest about him, each its shadow first (0.95 s), dropping out of the sky, striking within
  0.9 tiles. The warnings at each blow's new reach (`warn_<blow>_<n>`), the hammerfist's too.
- **All eight sides** (the art rulebook's Monsters 9): every list but his wall's painted from all eight sides, each him truly turned
  round before the one camera (`TURN` in `tools/unfinished2_film.ts`, the game's `EIGHT_ORDER`), never mirrored; his right always his
  right (`act["hand"]` 1). 4,843 pictures on 173 sheets, 55 MB of PNG; too many to hold at once on a phone, so taken in as he is shown
  (`groups` in his baked file: `baked_figure.gd` lazy; `monsters.gd` asks for his standing, walking and struck pictures from every
  side while the hero is near, `start` his move's from the side he is seen from): about 140 MB held standing, a move's 40 to 80 more,
  where the old two sides held all 582 MB while near. His wall's two lists from the front only, as before.
- **His harm, measured** (the design card: “make the stone quarry boss able to actually kill”; his profile “giant” in
  `check_boss_profile.gd`: his basic blow 35% of a whole hero, his heaviest 50%, no move with what it brings down past 80% at the top
  of his roll, the gameplay rulebook's rule 3): the slam 2.9, the stomp 4.6, his fists in the rockslide 3.0, a boulder 2.2, the thrown
  block 3.0, a rock off the cliffs 0.7. The profile check taught his new marks (his slam's, stomp's and fists' rounds, the block, the
  rocks, the boulder lanes as far as the first block across them), and run against the Warrior and the Mage of floor 6, today's game
  (`WS_PROFILE_CLS="warrior mage" WS_PROFILE_SIDES=off --only=bossprofile --boss=unfinished`): his basic blow 33%, his heaviest 35%,
  his worst move with what it brings down 65% at the top of his roll; the careless player falls 3.5 times a fight, the good one none,
  hit 3.4 times a minute; the good fight 72 s (`bossprofile_unfinished.txt`). Before the measure his stomp with its rocks reached
  103% of a hero at the top of his roll: the slam brought from 3.4 down, the rocks from 1.6.

## Pictures

- `pictures/look_1_big.png`, `look_1_game.png`: the first look.
- `pictures/look_2_takes.png`: the two takes.
- `pictures/tear_1.mp4` … `quarry_boss_opening_4.mp4`: his opening, each try.
- `pictures/stone_2_takes.png`: one stone, two takes.
- `pictures/quarry_boss_in_game_1.mp4`, `quarry_boss_in_game_2.mp4`: in the game (`--only=boss --floor=6 --uf2=1`), before and after “Redo means redo, not reuse”.
- `pictures/quarry_boss_in_game_4.mp4` and its stills: the real throw, the quicker walk, real hands.
- `pictures/quarry_boss_in_game_5.mp4` and its stills: the off arm pointing, then tucked.
- `pictures/quarry_boss_throw_close.mp4`: the throw up close (asked to switch him on after the off arm was redone: “Show me”): at speed, slowed three times, and from behind.
- `pictures/quarry_boss_in_game_6.mp4`, `quarry_boss_blows_close.mp4`: his blows given their weight: the craters, the quakes, the chunks flung, the avalanche; up close, at speed and slowed.
- `pictures/quarry_boss_in_game_7.mp4`, `quarry_boss_rockslide_close.mp4`: the rockslide's whole lines, the hero sheltered behind a block; his blows' wider reach.
- `pictures/quarry_boss_eight_sides.png`, `quarry_boss_in_game_8.mp4`: him from all eight sides (standing, the throw cocked, the fist slam), and in the game switched on.
- `quarry_perch_bg.png`: floor 6 by his perch, the monsters put away (`--only=walls --floor=6 --at=17.08,32.42 --dark=1`), the films' ground.

## Tools

- `tsx tools/unfinished2_look.ts <dir>`: him standing, front and back, and the Brawler.
- `tsx tools/unfinished2_film.ts <list> <dir> [front|rear]`: a list's pictures, with where his mark and eye are (`meta_*.json`).
- `python3 tools/unfinished2_fx.py <dir> [front|rear]`: what flies off him, painted in.
- `python3 tools/unfinished2_film.py <out.mp4> <spec>`: a film of them on the quarry.
- `tsx tools/unfinished2_fx_pics.ts <dir>`: his block and his boulder; `python3 tools/godot_bake_unfinished2_fx.py <dir> godot/assets/fx`: them, his cracks, his warnings and his crash on one sheet.
- `tsx tools/unfinished2_reach.ts`: every picture's hands within his arms' reach.
- `tsx tools/unfinished2_seen.ts /tmp/uf2b`: where his mark and eyes face the eye, for the lights.
- `sh tools/unfinished2_bake.sh`: all of it baked into the game.
