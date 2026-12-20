# How to add a boss's entrance

A boss's entrance plays as his fight begins (his gate falls behind the hero, or the hero comes into his ground). The camera goes to
him, black bars come in, the hero is held facing him, the boss does one big move of his own, says his line and shows his name, then
the fight begins exactly as it does without the entrance. Everything stays behind the switch `BOSS_INTROS` (off) until the owner has
seen the boss's own film and said yes.

The Headsman's is the pattern: `godot/scripts/boss_cines/headsman.gd`.

## The steps

1. **Read his code and his drawings first.**
   - His rules script, the one named for his kind in `godot/scripts` or its `act1`, `act2` and `act3` folders.
   - His drawn moves: the `lists` of his figure in `godot/assets/monsters/lists.json`.
   - His line: `godot/scripts/doors.gd` `LINES`.
   - His row in `SURVEY.md` (this folder) says how his fight starts today and proposes an entrance.
   - Look at the frames of the move you want (the vault strip in the round-one report shows how to cut one out of his sheets).
   - Find where in the move he leaves the floor, lands and strikes, in seconds.
2. **Make `godot/scripts/boss_cines/<kind>.gd`**, named exactly for his kind (`queen.gd`, `cantor.gd`, ...). It holds one
   `const ENTRANCE := {...}`. Copy the Headsman's file and change the numbers. What each key does is written at the top of
   `godot/scripts/boss_cine.gd`:
   - **`beats`:** `clip` (play his drawn move, optionally `from` seconds into it), `line`, `name`, `slam`, `kick`, `hold`, `sound`,
     `move`, `idle`, `face`, and `own`. With `own`, a static function in his own file does anything only he needs.
   - **Camera:** `zoom` (keep it a whole number, 2), `toward`, `up`, `ease`, `follow`, `both`.
   - **Light:** `light`, a hole cut in the dark round him, plus a pool under him in gold or pink.
   - **`long`:** seconds until the fight begins.

   **Do not edit any shared file** (`boss_cine.gd`, `doors.gd`, `main.gd`, the check). The game finds his file by his kind's name.
3. **Check it:**
   ```
   cd godot
   timeout 900 xvfb-run -a godot --path . --rendering-driver opengl3 --fixed-fps 30 -- --only=bossintro --bosskind=<kind> --shots=<ABS dir> --phone=1266x585 --touch=1
   ```
   It walks the hero in the game's own way: through his gate, or onto his open ground. It runs with the switch OFF (today's opening)
   and ON (his entrance), then the retry both ways. Its last line must be `BOSSINTRO: N checks, 0 wrong`. Then run his floor's own
   boss check with the switch off and on (for floor 2: `--only=boss --floor=2 --bossintros=0`, and `=1`).
4. **Film it:** `tools/boss_intro_film.sh <kind> <out dir>`. It makes:
   - `<kind>_intro.mp4`: 2 s before the entrance to 4 s into the fight;
   - `<kind>_for_him.mp4`: 1.2 s before the bars come on to 1.5 s after they go, with sound. This is the one the owner sees.
   - `<kind>_sheet.png`: 12 frames through the entrance;
   - `<kind>_dense.png`: ten frames a second for the first 2 s, then five a second to half a second past the end, each marked with
     the time since the bars came on.

   The project must be imported once first (`godot --headless --path godot --import`).
5. **Look at every frame of the dense sheet at full size, against the rules below.** Mend what fails and film again. If one thing
   fails twice, stop and say what is in the way.
6. **Report:** what he does second by second, the checks' last lines word for word, and what you are not sure of.

**Not walked by the check** (their way in is their own; each needs its own helper and its own way in):
- the Drowned Eye (floor 10, the stone's rule);
- the Moth (floor 20, her tower);
- the Warped Wordsmith (the bottom of the shaft, `final_arena.gd`);
- the pairs: the Scraper and the Quill, and the Keybearers;
- floor 9's side bosses and the Stoker (no opening today).

**The Unfinished keeps his own opening** (`act1/unfinished.gd`).

## The rules of an entrance

- **Only what exists:** his own drawings, moves and sounds. Nothing new drawn, nothing generated or bought. A boss with no line today
  gets none. You may propose one in the report, but a line needs the owner's yes, and it must sound like someone in the game's world
  speaking, never like game rules.
- **He is plain to see from the first frame the camera shows him:** whole, lit and readable at phone size. Not hidden behind a wall or
  anything else, not dark on dark. No light or glow lies on a wall or shows through anything.
- **Action within the first half second.** One big move of his own with weight in it: a held frame, a kick of the screen, a burst, a
  mark left on the ground. No lull anywhere: in every half second something moves or is said.
- **The camera** goes to him fast and stays close, at a whole-number zoom so his pixels stay sharp. Then it eases out to take in him
  and the hero before the fight. The hero is held and faces him.
- **Line, then name.** His line comes after his big move, over him and readable. His name comes after the line, low on the screen and
  clear of him.
- **About 4 to 5 seconds to the fight.** Then the fight begins exactly as today: his place, his first move, his life unchanged. His
  own floor's check passes with the switch off and on.
- **Colours:** gold and pink are the enemy's. Cyan is never his.
- **Before filming,** hold it against `docs/art/RULEBOOK.md` and `docs/art/ATTACK_STANDARD.md`: big, kinetic, weighty. A small or limp
  entrance is worse than none.

## Switches and flags

- `BOSS_INTROS` (`boss_cine.gd`), `--bossintros=0/1`: off until the owner says yes.
- `BOSS_INTROS_ON_RETRY` (`boss_cine.gd`), `--bossintrosretry=0/1`: true, as today, means the whole entrance plays again after a death
  and "Fight again". False gives the short opening of before on the game's own retry (the line, the name and the 3.2 s wait, nobody
  held); the Unfinished comes straight out of his wall.
- `UNF_INTRO_MENDS` (`act1/unfinished.gd`), `--unfintro=0/1`: the Unfinished's line over him and his name during his opening.
