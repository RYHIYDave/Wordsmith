# How to add a boss's entrance

**AN ENTRANCE IS MADE FOR THE BOSS, WITH NEW DRAWING: a scene of his own, in his own arena, as the Unfinished's tearing out of his
wall was made for him. Playing one of his attack moves under black bars is NOT an entrance. His words, 20 Dec 2026: “Are you
actually crafting entrances for these bosses or just playing one of their attack animations with a couple black bars?”; asked
whether each boss should get an entrance made specially for him: “Yes.  Once again we've taken the easiest route to least favorable
outcome”. If a cheaper route ever seems worth it, STOP and say so in your report: the main chat asks him BEFORE anything is built
that way. A boss's entrance file goes into the game only after his yes to its film.**

A boss's entrance plays as his fight begins (his gate falls behind the hero, or the hero comes into his ground). The camera goes to
him, black bars come in, the hero is held facing him, the boss plays the scene made for him, says his line and shows his name, then
the fight begins exactly as it does without the entrance. Everything stays behind the switch `BOSS_INTROS` (off) until the owner has
seen the boss's own film and said yes.

The shared part (the stage) is `godot/scripts/boss_cine.gd`. The Headsman's file, `godot/scripts/boss_cines/headsman.gd`, shows the
shape of a file (the keys, the beats). It is the only boss file on the stage.

**(Since 23 Dec 2026 eleven more scenes are on this stage: the last section of this page, WHAT THE STAGE CAN DO, is the newer word on its keys.)**

**The eight older files are NOT on the stage**: the Warden, the Ossuary Amalgamation, the Fleshmancer and the Chained One
(`feat/boss-intros-a`, commit `19f0df2de`, `godot/scripts/boss_cines/`), and the Carrion Queen, the Cantor, the Hollow Stag and the
Crier (`feat/boss-intros-b`, commit `6376bf1f0`, same folder). They are of the attack-move kind and are being replaced by entrances
made for each boss. Read them for beats and timing only (where a move lands, how long the line wants). Their own per-file `Sweep`
is gone: on the stage a mark is handed over with `c.hand(...)` (below).

## The steps

1. **Read his code and his drawings first.**
   - His rules script, the one named for his kind in `godot/scripts` or its `act1`, `act2` and `act3` folders.
   - His figure and drawn moves: the `lists` of his figure in `godot/assets/monsters/lists.json`.
   - His arena: his floor, his room or his open ground, what stands in it.
   - His line: `godot/scripts/doors.gd` `LINES`.
   - His row in `SURVEY.md` (this folder) says how his fight starts today.
2. **The scene is drawn for him.** What he does in his entrance, in his own arena, is new drawing, made as the art rulebook
   (`docs/art/RULEBOOK.md`) and, for anything with a blow in it, `docs/art/ATTACK_STANDARD.md` say. Pictures first: nothing of it goes
   live before his yes to its film. **How a move made for an entrance alone is painted, baked and played: `HOW_TO_DRAW.md` (this
   folder)**, with its worked example, the Headsman's whetstone (`src/art/headsman2_whet.ts`, its test
   `tests/headsman2_entrance.test.ts` (the whetstone, the light and the turn together), about 4 s; the bake `tools/godot_bake_entrance_move.ts`; the grip probe `tools/whet_grip_probe.ts`).
   The whetstone itself is not played on the stage.

   **WARNING, `tools/godot_monster_lists.ts`:** run on its own, it rewrites `godot/assets/monsters/lists.json` and already DROPS
   entries other bake tools added (the `unfinished2` entry, 53 lines); that was so before the entrance work, and it is not mended
   here. Do not run it and commit its `lists.json` without looking at the diff: the Unfinished's lists must stay.
3. **Make `godot/scripts/boss_cines/<kind>.gd`**, named exactly for his kind (`queen.gd`, `cantor.gd`, ...). It holds one
   `const ENTRANCE := {...}` and, for `own` beats, static functions of its own. What each key does is written at the top of
   `godot/scripts/boss_cine.gd`:
   - **`beats`:** `clip` (play a drawn list of his, optionally `from` seconds into it), `line`, `name`, `slam`, `kick`, `hold`,
     `sound`, `move`, `idle`, `face`, and `own`. With `own`, a static function `fn(c, beat)` in his own file does anything only he
     needs (`c` is the entrance: `c.m` the boss, `c.hero`, `c.t`).
   - **Camera:** `zoom` (keep it a whole number, 2), `toward`, `up`, `ease`, `follow`, `both`.
   - **`tall`:** `"top"` (the default) or `"feet"`. Where one picture of his is taller than the band between the bars, which end is
     kept in. `"feet"` is for pictures that carry something far above him.
   - **`line_at`:** `"beside"` tries his line beside him before over him (for a boss whose line would lie across his own picture).
   - **Light:** `light`, a hole cut in the dark round him, plus a pool under him in gold or pink (`pool_from`, `pool_in`).
   - **`long`:** seconds until the fight begins.
   - **`wait`:** `{"at": fn, "clip": list, "out": s, "min_lead": s}`: with the switch on, he waits from the moment his floor is laid at a place
     his file's static `fn(boss)` works out from his ground's own pieces (`{"at": point, "face": way}`, or `{}` to wait as today),
     his list `clip` going round; the entrance goes on from it when his fight begins (its beats wait for his work to come round to
     its first frame, or to `out` seconds round it, at least `min_lead` seconds). The Headsman's file is the example (`work_at`).

   **Do not edit any shared file** (`boss_cine.gd`, `doors.gd`, `main.gd`, the check). The game finds his file by his kind's name.
4. **Check it** (import the project once first: `godot --headless --path godot --import`):
   ```
   timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=bossintro --bosskind=<kind> --bossfrom=above --shots=<ABS dir> --phone=1266x585 --touch=1
   ```
   and once more with `--bossfrom=below` (the hero meets him from the other side of the screen). It walks the hero in the game's own
   way: through his gate, or onto his open ground. It runs with the switch OFF (today's opening) and ON (his entrance), then, if his
   entrance laid marks, once CUT short, then the retry both ways. Its last line must be `BOSSINTRO: N checks, 0 wrong`. Then run his
   floor's own boss check with the switch off and on (for floor 2: `--only=boss --floor=2 --bossintros=0`, and `=1`).
5. **Film it:** `tools/boss_intro_film.sh <kind> <out dir>`. It makes `<kind>_intro.mp4`, `<kind>_for_him.mp4` (the one the owner
   sees: 1.2 s before the bars to 1.5 s after they go, with sound), `<kind>_sheet.png` and `<kind>_dense.png`. **Films and sheets
   never go to `main`**: keep them on your own branch, or outside the repository.
6. **Look at every frame of the dense sheet at full size, against the rules below.** Mend what fails and film again. If one thing
   fails twice, stop and say what is in the way.
7. **Report:** what he does second by second, the checks' last lines word for word, and what you are not sure of.

## What the stage does for every boss

- **SAFE FRAMING.** While his entrance holds the screen, his whole drawn picture (at its tallest in every move his entrance plays)
  and his line stay inside the clear band between the two black bars, 6 screen px in (`SAFE`), wherever the hero stands and from
  whichever side he came. `up`, `toward` and `both` only choose a place within that; where he and the hero cannot both be in the
  frame, he wins. A move whose pictures together are bigger than the band is framed a picture at a time. His line goes over him
  where there is room, else beside him, else under him. The check's line **"ON: framed safe"** reads every frame from the framing in
  to the fight: his picture as it is actually drawn and his line's box inside the band (the screen's kick left out). Frames where
  one picture alone is taller than the band are counted and named in that line.
- **`--bossfrom=above|below`** puts the hero on that side of the boss on the screen first. Run both.
- **NOTHING LEFT BEHIND (the shared sweep).** Every mark an entrance's own beat lays on the floor (perils.gd: a ring, arms, bars, a
  pit) must be harmless (no blow, or laid already struck, and never within reach of the hero), and is handed to the stage as it is
  laid:
  ```
  static func arms(c, _b: Dictionary) -> void:
      var P = c.m.mgr.perils
      P.am_ring(x, y, r, n)
      c.hand(P.list.back())
  ```
  The stage takes every mark handed to it off the floor (perils.gd `drop`, which frees its pictures) the moment the entrance is over:
  at its end, or cut short (the boss or the hero falls, the floor goes). Its log line, `BOSSCINE SWEEP ... N handed, B of its marks
  on the floor, A after`, is printed in the check's runs only (`boss_cine.gd SWEEP_LOG`), never in the game. The check reads the
  floor itself too: **"ON: nothing of his entrance left on the floor"**, and, for an entrance that handed marks over, **"CUT: the
  hero fallen ... into his entrance"**. The stage's own `slam` beat (the Headsman's) lays the game's vault slam, which ends by
  itself; it is not handed over.
- **Floor 3's fire.** The Chained One's gateway is barred by the furnace's fire until the Stoker falls and the crank is turned. The
  check puts it out the game's own way (`check_boss_intro.gd _fire_out`) before it walks through any gate. Anything else that walks
  into his hall must do the same.

## Retries: his entrance does not play again

His word, 20 Dec 2026, about a boss's entrance when you walk back in after dying to him: “No his entrance should not play again”.
So `BOSS_INTROS_ON_RETRY` (`boss_cine.gd`) is **false**: on the game's own retry (fallen in his fight, "Fight again") a boss opens
with his line and his name over the 3.2 s wait, nobody held, as bosses open today. The check proves the switch is false as the game
has it, and runs the retry both ways.

## The Unfinished

He keeps his own opening (`act1/unfinished.gd` `cine_intro`, `act1/unfinished_cine.gd`), which is live. The stage never takes him
(he has no file), and the shared retry switch does not touch him: his whole opening plays again on a retry, as on `main`, until his
own switch is on. His switches, both off:

- `UNF_NO_REPLAY` (`act1/unfinished.gd`), `--unfnoreplay=0/1`: on, he comes out of his wall at once on the game's own retry, and the
  short opening plays.
- `UNF_INTRO_MENDS` (`act1/unfinished.gd`), `--unfintro=0/1`: his line over his figure and his name during his opening.

His check: `--only=bossintro --bosskind=unfinished --bossintros=1` (no `--touch`).

## A boss with no file

He opens exactly as today, whatever `BOSS_INTROS` says, and his retry too. The check proves it: `--bosskind=<kind> --bossintros=1`
for a kind with no file runs today's opening and today's retry (lines "NO FILE ...").

**Not walked by the check** (their way in is their own; each needs its own helper and its own way in):
- the Drowned Eye (floor 10, the stone's rule);
- the Moth (floor 20, her tower);
- the Warped Wordsmith (the bottom of the shaft, `final_arena.gd`);
- the pairs: the Scraper and the Quill, and the Keybearers;
- floor 9's side bosses and the Stoker (no opening today).

## Finding a boss's file in the exported game

On a phone the scripts are packed. The game never lists the folder to find a boss's file: `spec_of` asks
`ResourceLoader.exists("res://scripts/boss_cines/<kind>.gd")` and then `load`s it. `kinds()` (a listing of the folder) is for the
check and the tools only; it takes a trailing `.remap` off each name.

## The rules of an entrance

- **Made for him, with new drawing** (the rule at the top). His own figure, his own arena; sounds the game has or that the sound
  rules allow. A boss with no line today gets none. You may propose one in the report, but a line needs the owner's yes, and it must
  sound like someone in the game's world speaking, never like game rules.
- **He is plain to see from the first frame the camera shows him:** whole, lit and readable at phone size. Not hidden behind a wall or
  anything else, not dark on dark. No light or glow lies on a wall or shows through anything.
- **Action within the first half second.** Weight in it: a held frame, a kick of the screen, a burst. No lull anywhere: in every half
  second something moves or is said.
- **The camera** goes to him fast and stays close, at a whole-number zoom so his pixels stay sharp. The hero is held and faces him.
- **Line, then name.** His line comes after his big moment, readable. His name comes after the line, low on the screen and clear of
  him.
- **About 4 to 5 seconds to the fight.** Then the fight begins exactly as today: his place, his first move, his life unchanged. His
  own floor's check passes with the switch off and on. Nothing of the entrance is left on the floor.
- **Colours:** gold and pink are the enemy's. Cyan is never his.
- **Before filming,** hold it against `docs/art/RULEBOOK.md` and `docs/art/ATTACK_STANDARD.md`: big, kinetic, weighty. A small or limp
  entrance is worse than none.

## Switches and flags

- `BOSS_INTROS` (`boss_cine.gd`), `--bossintros=0/1`: off until the owner says yes.
- `BOSS_INTROS_ON_RETRY` (`boss_cine.gd`), `--bossintrosretry=0/1`: **false** (his word, above). True plays the whole entrance again
  after a death and "Fight again".
- `UNF_NO_REPLAY` (`act1/unfinished.gd`), `--unfnoreplay=0/1`: off. The Unfinished's retry, above.
- `UNF_INTRO_MENDS` (`act1/unfinished.gd`), `--unfintro=0/1`: off. The Unfinished's two mends, above.
- `--bossfrom=above|below`, `--bosskind=<kind>`: the check's own.

## WHAT THE STAGE CAN DO, KEY BY KEY (23 Dec 2026)

Every key goes in a file's `ENTRANCE` and does nothing unless it is there. "The file's function" is a static function of that file, named
by the key. `c` is the entrance: `c.m` the boss, `c.hero`, `c.t` its clock (below 0 while his work comes round), `c._out` as it goes out.

**Whether and when**

| key | what it does | an example |
|---|---|---|
| `switch` | a `static var` of the file: off, he has no entrance and opens as ever. EVERY new scene has one from its first commit | all but the first two |
| `not_in` | the layings of his floor it does not play in | |
| `long` | seconds till his fight begins | all |
| `wait` {at, clip, out, min_lead, sound, db, near, far} | he is at his work, or not to be seen, from the moment the floor is laid. `at`: the file's function (boss) -> {at, face}, or {} to open as ever | Headsman, Rat King |
| `at_once` | the scene begins the moment his fight does, not as his work comes round | Cantor |
| `meet` | no gate: his fight begins as the hero comes within so many tiles, on every floor out in the open | Queen, Crier, Censor |
| `gate_at` | the second at which his gate falls behind the hero, for a scene whose own that blow is; without it, as it begins | Warden |
| `pair` | true: two bosses in the one scene, both held, both let go: `names` (what the card says), `breath_other` (so much longer for the other) | the Quill and the Scraper |
| `no_roar` | out on his ground he wakes without his roar as it begins | Moth |
| `breath` | his first move no sooner than so many seconds after the scene | most |

**The camera: `cam`, or the stage's own**

| key | what it does | an example |
|---|---|---|
| `cam` | the file's function (c, the screen's size) -> {at, zoom}: the camera is the scene's. {} hands it to the stage, frame by frame: so a scene has it for a part, and `shot` beats after | Queen; for a part: Fleshmancer |
| `cam_out` | with `cam`: it is asked as the framing goes out too | Amalgamation |
| `zoom`, `toward`, `up`, `ease`, `follow`, `both`, `tall` | the stage's own framing, which keeps him whole between the bars (SAFE FRAMING) | Headsman, Chained One |
| `shot` beats | the stage's camera, shot by shot | Headsman |
| `hero_out` | with the stage's own framing: the hero left out of the picture till the first shot | Fleshmancer |

**The line**

ONE SIZE FOR THE LINE is a switch, `LINE_ONE_SIZE` in `boss_cine.gd`, OFF till the owner has seen it: off, a line is as big as the scene's camera makes it. One
scene alone can ask for it: `line_one_size`. What follows holds with it on.

ONE SIZE ON THE GLASS in every scene, whatever the camera does: `LINE_BIG` in `boss_cine.gd`, drawn by `monster.gd` `say_big`. There is
no key for it. It grows from the end nearest him, so leave room for its length away from him: about 25 dots of the screen a letter at most.
It never leaves the picture: with no room by him it is pushed in, or stands on his other side, or under the upper bar.

| key | what it does |
|---|---|
| `line` beats, or an `own` beat that calls `c.m.call_line` | his line said and shown; give the beat `says: true` |
| `line_beside` | how far from his middle it begins, game pixels |
| `line_at` | "beside": beside him before over him |
| `no_line` | he never speaks (Censor, Moth, Princess) |
| `line_one_size` | true: the one size for this scene alone, whatever the switch (Physician) |
| `c.m._say_kept` | set after `call_line`: a place of the scene's own for the line (Rat King, Drowned Eye) |

**The hero**

Nothing hurts the hero and the other monsters stand aside, in every scene, by the stage (`scene_safe.gd`). The life bar and the thumb's
marks are put away in every scene by `HERO_BAR_OFF` (on; `--herobaroff=0` for a run with them). There is no key for either.

| key | what it does | an example |
|---|---|---|
| `walk` {to, until} | the hero walks to where the file's function (c) says, till then | most |
| `looks` | the file's function (c): the point of the floor the hero, held, looks at, instead of at him | Cantor, Moth |
| `throw` beats | the hero flung back, no harm done | Headsman |
| `hero_seen` | the file's function (c) -> 0 to 1: how much of the hero is drawn | Queen |
| `alone` | the Warlock's Bound Demon out of the picture | Queen, Fleshmancer |
| `tails.pull` | a wind of the scene's own on the scarf, any way; put it back to nothing | Moth |
| `hero.scene_wind` | a wind on the hero's scarf; put it back to 0 | Crier |
| `hero_echo.gd` | a second hero, in the hero's own pictures, late | Cantor |

**What is under him, light, sound**

| key | what it does | an example |
|---|---|---|
| `no_ring`, `no_shadow` | no ring of his words; no shadow either (with `no_ring`) | all; Rat King |
| `light` | a hole in the dark and a pool on the floor round him | Headsman, Crier |
| meta `drawn_on` on the boss | his shadow lies where his pictures have him | Censor |
| meta `cine_unseen` on the boss | nothing of him drawn: not there yet | Amalgamation |
| `music.quiet(secs)` | the music alone let down, asked for again each frame; it comes back by itself | Moth |
| `no_sound` {from, to} | every sound cut dead between those seconds, and always given back (its check: `--only=silence`) | Crier |

**For the check only**

| key | what it says |
|---|---|
| `open` [[from, to]] | seconds in which he may reach past the bars |
| `flips` | how often the hero goes in or out of the picture |
| `hero_whole` [from, to] | the hero, feet and shadow, is whole then: the check asks it |
| `line_gap` | how far from his figure his line may stand, dots of the screen; 40 unless said |
| `head_at` | the file's function (c): where the top of his head is drawn, when that is not over the place he stands on: his line is measured from it |
| `walks` | he himself walks in it, at most 0.12 of a tile a frame |
| `way` | the file's function (boss) -> {from, to}: where the hero is set down and walks to |

**The check's own flags** (`--only=bossintro --bosskind=<kind>`, with the scene's switch): `--bossfromat=x,y` the hero is set down there (Rat King, Censor); `--bosscut=a,b` cut
short so many seconds in, and nothing else (for a scene kept on the boss as the meta `<kind>_scene`); `--bossend=1` his fight to its end;
`--eyepart=off,on,cut,retry` the Drowned Eye's parts; `--cls=`, `--companion=1`. Every scene is cut short once in a whole run.

**The switches of all scenes**: `docs/audit/2026-12-23/entrances/ALL.md`. For a run: `--herobaroff=0`, `--lineonesize=1`.

**A boss met some other way than by a gate or his ground**: what meets him calls `boss_cine.gd` `begin(boss, hero, main)` and the stage does the
rest: the Drowned Eye (`act1/colossus.gd` tick), the Moth (`act3/tower.gd`, her pictures taken in while the screen is dark), the Warped
Wordsmith (`final_arena.gd`; his check is `--only=wsintro`).

**The hero's picture changes under the camera.** `cam` is asked before the hero's picture of the frame is set. A shot that leaves the hero out must keep clear of the
WIDEST they are (the Mage's staff and the Ranger's bow reach 50 to a side), or a corner of them comes in for one frame as they turn (Cantor, `Hw`).

**No roar at the door.** The owner, 23 Dec 2026: “Why does every intro have a weird roar?” A boss with an entrance wakes without one (`monsters.gd` `_staged`); fought again after a fall,
only a voice of his own is heard. No scene plays `boss_roar`: where a roar would stand, the sound of the thing that moves (cloth, steel, breath, floor), or nothing. A boss with a voice of his
OWN uses it ONCE, in the one great moment it belongs to; not at the start, not twice. The check says WRONG if `boss_roar` is heard before the fight begins, and prints every sound (`BOSSINTRO HEARD`).

**A figure's picture goes up through `ink.gd`.** Its sheets are kept one byte a dot, and shown any other way it comes out grey: `Ink.wear(sprite, tex)` in place of `sprite.texture = tex` (after a material
is put on it, not before), `Ink.among(node, tex, &"<kind>")` before drawing it by hand, `Ink.image(tex)` to read it back, `Ink.path(png)` round a sheet loaded by its name. Look with `python3 tools/pack_pictures.py` once,
then `--inkwatch=1` on the check: every `INKWATCH` line must end "0 unread" (it sees sprites only: what is drawn by hand is looked at in the pictures).
