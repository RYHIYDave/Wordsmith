# The Cannoneer, bigger, his shirt's clipping mended, every rule checked: the report (18 Dec 2026)

Branch `design/heroes6-cannoneer-bigger`, off 15980b8a. Pictures only: nothing of the game is touched.
**The table of every rule for every film is in `CHECKS.md`, beside this file.**

## What was wrong, and what changed

1. **The vest's back stood up through his bare shoulders** (the owner's "The shire is clipping"): a fleck of stripes on top
   of his near shoulder in every walking and running frame facing you; the vest's front poking past his shoulder's outline
   facing away. Mended: the vest has straps over his trapezius; his big shoulder muscles stay bare.
2. **A hole in the vest from behind**, made by my first mend (2baeca505): with straps, the old back neckline became a ring,
   bare skin showing behind his cap in all 90 standing frames (1,710 px). Mended: the vest's back comes up to his neck.
3. **His right upper arm went into his side as he ran**, up to 1.11 into the vest and 0.49 into him, in all 20 frames.
   Mended: the run's right elbow kept in (`re` 10 -> -3).
4. **The heave jumped** (the second check's fault 2): standing, the cannon went from hip to chest in three frames. Mended:
   six frames (41 to 47), the slam four (49 to 53); the muzzle's biggest step 13.1 -> 10.1 game pixels, and smooth.
5. **The gun touched him** (at most 0.05 standing, 0.06 running): nudged clear (standing right fist 0.3 higher, run's carry
   0.3 further out). Now 0.00.
6. **The smoke's last wisps broke into specks** once he was drawn bigger (standing, frames 79 to 82): a puff now goes whole
   before it is a speck.
7. **He is drawn 1.45 times bigger**, the whole of him evenly (a new `Sculpt.zoom`; at zoom 1 his 276 frames come out
   identical, pixel for pixel), and the way he moves is as it was, but for items 3 to 5.
8. **His hands, to the ruling on hands**: the knuckle row is lit and the crease under it darker, the thumb a lighter mark
   apart from the fingers (`closeups/cannoneer_hands_8x.png`, eight times, each hand, each view, its smallest and most
   turned frames; measured by `tools/heroes6_cannoneer_hands.ts`).

## FACING AWAY FAILS: show only the films facing you

By eye, from behind, his near arm reads as coming out of the middle of his striped back (every film), and in the heave
(frames 45 to 50) his far arm reads as growing from the back of his head; his right hand is hidden or a sliver in some
walking and running frames. Not mended: turning him or moving the arm did not fix it (`CHECKS.md`, "Not mended"); at 135
degrees it reads right (`closeups/walk_frame_7_turned_...png`). It needs a new carry.

## How big: `cannoneer_sizes.png`

1.2, 1.3 and 1.45 beside the Brawler, for the owner to pick. The films are all at 1.45 until he picks.

## His size, in game pixels (first standing frame facing you, the cyan edge included)

Before 74 tall, 50 wide. **Now 106 tall, 71 wide** (over all his films at most 110 tall, 84 wide with the gun). The others,
rendered from their own branches: Brawler 66 x 41, Assassin 67 x 43, Templar 65 x 50, Spellslinger 76 x 38, Gladiator 81 x
48, Necromancer 97 x 58 (with her crown). 1.45 because it puts his cap 9 over her crown (at 1.40, 4). His footprint grows
with him (ankles at most 19.7 -> 28.5 apart); the game's 0.3-tile circle for a hero is the game's and untouched.

## Pictures (all looked at)

- `every_frame/`: every frame of every film, facing you and facing away, three times the game's size.
- `closeups/`: the things answered in `CHECKS.md`, the hands at eight times, and one frame turned four ways.
- `cannoneer_idle.gif`, `_walk.gif`, `_run.gif`: four times the game's size, both views.
- `cannoneer_idle_game.gif`, `_walk_game.gif`, `_run_game.gif`: at the game's own size and three times it, beside the
  Brawler on floor 1.
- `cannoneer_idle_frames.png`: 8 standing frames, both views.
- `cannoneer_before_after.png`: the same 8, before and after, both views (the "before" rows at the same frame numbers: the
  old heave falls a few frames later there).
- `cannoneer_lineup.png`: every hero standing, at the game's own size.

## The clipping, measured on every frame (`tools/heroes6_cannoneer_clip.ts`)

Now: skin through the vest 0, a hole in the vest 0, an arm into the trunk 0.00, an arm into the head 0.00, the gun into him
0.00, in every film both ways; the vest adrift 0 but for 3 px in the run (answered in `CHECKS.md`).
Before (15980b8a): the vest adrift up to 978 px a film (its back's fleck), an arm into the trunk 1.11 (the run).

## Not done

- The arms from behind (above): FAIL, not mended.
- The 3 px in the run (`CHECKS.md`): answered, not mended; every way I tried made it worse.
- His footprint is not narrowed: that would change how he stands.
- Heroes 5, Movement 3 and 9 have nothing to judge: no loose cloth, no attack in these films.

## Not sure of

- The straps and the high back change the vest's look a little (stripes over the top of each shoulder by the neck). He has
  not seen it.
- Whether 1.45 still reads "heavy but quick" to him: by my eye, yes.
- The folder holds about 20 MB of pictures and films.
