# The Necromancer's scythe as she turns (mock-up, not in the game)

His words, 18 Dec 2026: “Her scythe doesn’t look right as she turns”.

## What was wrong

- **She had two holds of the scythe, not one.**
  - From in front: planted out at her right side, the blade sweeping out behind her.
  - From behind: re-gripped in close against her, the haft leaning out, the blade turned 75° further.

  Turning from the one to the other, the scythe jumped to a new place and its blade swapped from one side of her to the other. Measured in 3D, the hold from behind also ran the haft through her skirt: 2.6 units deep standing, 9.7 gliding, and 1.6 into her right leg gliding.
- **The game mirrors a hero's two pictures for its other facings.** Mirrored, her down-left and up-left pictures put the scythe in her left hand, and the blade flips.
- **Her habit turns the blade 22° each way in her fist.** On top of the hold from behind, this brought the blade edge-on in some sides, a 1-pixel line, for a third to a half of her idle.

## What changed (src/dev/necromancer_idle.ts `ONE_HOLD`)

- **One hold, the one from in front, on every side.** Right fist, haft planted at her right side (carried as she glides), the blade turned 22° in her fist (`HOLD_TURN`). A flat blade is always edge-on from two opposite ways; this turn puts those two ways between the game's eight sides, not on them.
- **Her habit's turn of the blade cut from ±22° to ±8°** (`HABIT_KEEP`). She still turns it slowly, and the light still runs down the blade.
- **Gliding, the scythe swings less toward and away from the eye** (`GLIDE_SWAY`), so its haft no longer seems to slide through her fist.
- **Her halo turns with her** to face the eye from every side, as it already did from behind (45° steps in between, where before it jumped).

Nothing else about her changes: her body, face, crown, gown, colours, soul flame and glide.

## Measured

| | Before | After |
|---|---|---|
| Scythe in the same hand on all 8 sides | no (mirrors: left hand) | yes (all 8 truly turned) |
| Blade's width across the screen, worst side, over her idle (least, picture px) | 1 (down-left and up-left) | 5 (down-left); 6, 7, 8 (side-on left, up-right, side-on right); 21 to 24 on the other four |
| Pictures of her idle (15 of 90 looked at, each side) with the blade under 5 px across | down-left 5 of 15, up-left 7 of 15 | none |
| Scythe inside her (3D, nearest) | skirt -2.6 standing, -9.7 gliding; right leg -1.6 gliding (the hold from behind) | none: the nearest is her feather collar, 0.1 to 0.3 clear; halo 4.9, head 7.8 |
| Glow colours in 504 pictures | — | vivid cyan 203,154 px; pink 0; gold 0 |

## Pictures

- `necromancer_turn_before.png`: her eight sides as she was, standing and gliding, and the game's four (two painted, two mirrored).
- `necromancer_turn_after.png`: her eight sides, one hold.
- `necromancer_turn_before.gif` and `necromancer_turn_after.gif`: a whole turn on the spot in 8 seconds, ×3 and on floor 1 at the game's size.
- `necromancer_idle_frames.png`, `necromancer_walk_frames.png`, `necromancer_idle.gif`, `necromancer_walk.gif`, `necromancer_idle_game.gif`, `necromancer_walk_game.gif`: her standing and gliding, from in front and from behind, as before, with one hold (the last two at the game's size beside the Brawler).
- `CHECKS.md`: every film against the art rulebook, rule by rule; the sheets of every picture (`necromancer_every_*.png`).

## Not done

- **The game still mirrors.** For the scythe to stay in her right hand when the game shows her facing left, it must take her eight truly turned sides (`queenSideFrame`), as the Warrior's eight sides are made (art/warrior_up.ts `WU_SPIN`), not mirror her two. That is wiring for the main chat, not a drawing.
- **Side-on left, standing,** the scythe is hidden behind her, because it is on her right, the far side. As she glides, only its blade shows above her shoulder. That is true to a scythe in the right hand. It is not changed.

Made by `necromancer_turn.ts` (each side, the turn; `before` for her as she was) and `necromancer_turn.py` (the sheets and the turn film); `necromancer_idle.ts` and `necromancer_idle.py`, as before, for her idle and glide.

## Second round, the same day (the dispatcher's look at each side alone)

- **Side-on right, the blade lay across her face; side-on left, no scythe and no face.** Mended:
  - the scythe now stands taller than she is (1.5 times her height), its blade laid nearly flat and turned back behind her;
  - her fist is held a little out and forward, so the haft stands clear of her face;
  - her face is now lit from the upper left on every side (it was always dark seen from her left);
  - her halo stays on her head as she turns.
- **Her head brought to the rule:** 1.34 times life, from 1.53.
- **Her habit back to its full turn (±22°):** a flat blade cannot go edge-on.
- **Pictures:**
  - `necromancer_eight_sides_x6.png`: each side alone, standing and gliding;
  - `necromancer_face_game_size.png`: her face at the game's size beside the Brawler;
  - `necromancer_shadow_closeup.png`: her shadow, close up;
  - every film and sheet made again;
  - `CHECKS.md`: the whole table.

## Third round, the same day (the second checker's three faults, and the ruling on hands)

- **Side-on right, the blade lay across the top of her head:** mended.
  - The haft now stands straighter and leans a little forward, so the blade runs above her crown.
  - Standing, its foot follows her fist half the way out and stands a little behind it. Gliding, it no longer leans out to her right.
  - From in front, the haft still passes left of her face.
- **Side-on left, her crown over her face:** mended only in part.
  - Her face is set straight ahead, which shows a little more of her cheek from that side.
  - Her crown is a broad fan behind her head. Side-on it is seen edge-on, across the side of her head. Showing her face clearly there needs the crown drawn again.
  - Left for the dispatcher to rule on.
- **Her hands, to the ruling on hands:**
  - Both hands are 1.6 times the size they were.
  - Her fist has a lit knuckle ridge with a darker band beside it, and its thumb is a pale mark of its own. The haft's grip is wrapped in teal, so the haft is seen going in above her fist and out below.
  - Her open hand has slim, spread fingers whose ends show apart under the soul, and the thumb set out.
  - `necromancer_hands_x8.png`: each hand, each side, standing and gliding, where it is smallest and where most turned.
- **Every film and sheet made again; `CHECKS.md` brought up to date.**

## Fourth round, the same day (the dispatcher's look, 11:21 Eastern)

- **Her face on the down-left front quarter:** mended. Her face is set straight ahead, so both front quarters show the same face: the mask band with a lit eye, and pale cheek and jaw.
- **Side-on, one lit eye in her profile:** not done in the time.
- **The blade on her halo:** mended. She holds the scythe further out, its blade turned further out, and her slow turn of it is half as wide (±11°).
  - Measured in every picture of every film, on all eight sides: at least 3 pixels of air between the blade and her head and crown (`CHECKS.md` has the table).
  - Her right arm now reaches well out, near straight.
  - Standing, the scythe's foot still stands on the floor: its haft is a little longer below her fist.
- **Her fist:** 7 to 9 pixels across, a lit knuckle ridge, a thumb mark, the haft in and out. From behind-left her body covers most of it.
