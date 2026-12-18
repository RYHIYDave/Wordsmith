# The Necromancer's films against the art rulebook (mock-up, not in the game)

The owner, 18 Dec 2026: “Check everything against the art and animation rules before you send anything else.”

Branch `design/heroes6-necromancer-scythe`. Every film she has:
- her idle, from in front and from behind (90 pictures each);
- her glide, from in front and from behind (32 each);
- the slow turn through her eight sides (240).

**Looked at**, every picture, enlarged three times, on the sheets:
- `necromancer_every_idle_front.png`, `necromancer_every_idle_back.png`
- `necromancer_every_glide_front.png`, `necromancer_every_glide_back.png`
- `necromancer_every_turn.png`

There were also close-ups at six or seven times, and the films at the game's own size beside the Brawler (`necromancer_idle_game.gif`, `necromancer_walk_game.gif`).

**Measured** on every picture by `necromancer_checks.ts`. Its output is in `necromancer_checks.txt`. Distances are in her own units, about one picture pixel.

| Rule | Idle, in front | Idle, behind | Glide, in front | Glide, behind | The turn | How checked |
|---|---|---|---|---|---|---|
| Pixels 1, crisp | PASS | PASS | PASS | PASS | PASS | Measured: 0 pixels neither whole nor empty, apart from the one-pixel edge. Looked at: no blur. |
| Pixels 4, light from the upper left, three tones | PASS | PASS | PASS | PASS | PASS | Looked at: gown, face and haft lit from the upper left on every side, the halo's bones too. The same sculpt and light as before. |
| Pixels 5, no black outline; indigo seam; cyan edge | PASS | PASS | PASS | PASS | PASS | Measured: 0 black pixels. Looked at: the one-pixel cyan edge all round in every picture; seams indigo. |
| Pixels 7, a soft shadow | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | The films first drew a hard-edged oval. Then a soft one, too faint: the second check could not make it out on floor 1. Now a soft oval as strong as the game's own (render.ts SHADOW 0.7), wider than her hem (`necromancer_idle.py` `shadow`). Looked at, brightened and at the game's size. |
| Colour 3 / pillar 4, only cyan glows | PASS | PASS | PASS | PASS | PASS | Measured: vivid pink 0, vivid gold 0. The soul, her eyes, the gem and the skull's eyes are cyan. |
| Heroes 1, her own body; head about a third bigger | **FAIL** | **FAIL** | **FAIL** | **FAIL** | **FAIL** | Measured from her build: her head is 1.53 times life (HEAD_B 1.3 × QUEEN_HEAD 1.18), against the rule's "about a third" (1.33). Every picture. Her own frame (tallest, slightest) passes. Not mended: see note 1. |
| Heroes 2, bold shapes | PASS | PASS | PASS | PASS | PASS | Looked at, at the game's size: gown, halo and scythe read; fine marks only on her face, blade and soul. |
| Heroes 5, cloth moves | PASS | PASS | PASS | PASS | PASS | Looked at: a stir round her hem standing; gown streaming and rippling, a hem trail and mist, feathers blown back as she glides. |
| Heroes 6, clean bodies | PASS | PASS | PASS | PASS | PASS | Measured in 3D, every picture: nothing of the scythe, her forearms or her hands inside her trunk, gown, collar, head or halo, and no leg out through her skirt. The scythe comes nearest her feather collar: 0.7 standing and gliding, clear. Looked at every picture. Before the mend, the hold from behind ran the haft into her skirt (2.6 / 9.7) and her right leg (1.6). |
| Heroes 7, truly turned | PASS | PASS | PASS | PASS | PASS | Every picture is her truly turned (0°, 90°, and all round in the turn), the scythe always in her right hand. See note 2 for the game's mirrors. |
| Movement 1, weight | — | — | PASS | PASS | — | No blow in these films. The glide leans hard from her hips into two surges a loop, the scythe a beat behind. |
| Movement 3 and 9, wind-up and follow-through; lightning strike | — | — | — | — | — | No attack in these films. |
| Movement 4, loose things follow and settle | PASS | PASS | PASS | PASS | PASS | Looked at: the hem, feathers and halo bones trail her surges and settle between them. No film of her stopping yet. |
| Movement 5, slick (no jump, nor at the loop) | PASS | PASS | PASS | PASS | PASS | Measured, each picture's step of her blade point, haft head, hands and head. Standing: at most 0.2, the loop's seam 0.2. Gliding: at most 1.1 against a middling 0.7, the seam 0.9. Looked at on the sheets and in the films. |
| Movement 6, alive when still | PASS | PASS | — | — | PASS | Looked at: breath (chest and chin), weight sway, the soul swelling, halo bones drifting, her habit (the scythe turned slowly in her fist, the light running down its blade). |
| Movement 8, feet grip the floor | PASS | PASS | — (flier) | — (flier) | PASS | Measured standing: her feet moved 0.0, the haft's foot 0.0 on the floor, its height a steady 0.4. Gliding she is a flier, the rule's exception. |
| Movement 10, real fists and wrists | PASS | PASS | PASS | PASS | PASS | Measured: arm bones stretch 0.00%; elbows bent 102° to 124°; the fist on the haft's line (0.0 off) and the haft never sliding through it (0.0); wrists bent at most 13° standing and 23° gliding (the fist), 0° (the open hand). Looked at at ×6: a fist with knuckles and a thumb round the haft, the haft seen through it; an open palm with fingers and a thumb under the soul. Gliding, the haft no longer seems to slide (the second check's fault 3; mended, below). |
| Animations 1, as big as it will go | PASS | PASS | PASS | PASS | PASS | Looked at: the glide's two surges, the lean and the streaming gown are big. See note 3: her habit's turn of the blade is now ±8° (it was ±22°). |
| Animations 3, wild in her own way | PASS | PASS | PASS | PASS | PASS | Cold and regal: she glides and the dead stir round her (mist, soul, halo). No crackle (the mage's). |
| Animations 5, power you can see | PASS | PASS | PASS | PASS | PASS | The soul in her palm burns cyan, swelling with her breath; the mist off her hem. |
| Animations 8, effects are pixel art | PASS | PASS | PASS | PASS | PASS | Soul flame and mist: the same grain and crisp edges (measured crisp above). |
| Approval 6, at the phone's size | PASS | PASS | PASS | PASS | PASS | Looked at, at the game's size on floor 1 (×1 and ×2), in the turn film and the `_game` films. |
| Approval 7, the whole review | PASS | PASS | PASS | PASS | PASS | This table: every picture, from in front and from behind. |
| Approval 9, real shapes | PASS | PASS | PASS | PASS | PASS | Looked at: one sculpted body, the parts grown into each other; a waist, the hang of the gown, knuckles. |
| Approval 10, beside the Brawler at the game's size | PASS | PASS | PASS | PASS | — | Looked at in `necromancer_idle_game.gif` and `necromancer_walk_game.gif`: neither finer nor rougher than him. |
| Approval 11, a real action, named; hard limits measured | PASS | PASS | PASS | PASS | PASS | Standing: a queen leaning on a planted scythe, turning it in her fist. Gliding: borne along, leaning into it, the scythe carried. Its key poses are in `necromancer_idle.ts`. Hard limits measured above. |

**Note 1 (Heroes 1, her head): FAIL, NOT MENDED.** Her head is 1.53 times life, against the rule's "about a third" (1.33). It was set on 10 Dec at his “Why doesn’t she have a face?”, and he said yes to her drawn so. This job was told not to change her body, so it stays a FAIL until he settles it: by the rule as written, these films are not to be shown to him with it.

**Note 2 (Heroes 7, the game): FAIL in the game, not in these films.** The game today shows a hero's left-facing sides as mirrors of the two painted ones. Mirrored, the scythe goes to her left hand. The cure is wiring, not drawing: show her eight painted sides (`queenSideFrame`), as the Warrior's are made. Until that is done she must not go in with mirrors.

**Note 3 (Animations 1 against the scythe):** her habit's turn of the blade was cut from ±22° to ±8°. At ±22 it brought the blade edge-on, a line of 1 pixel, from four of her eight sides for a third to a half of her idle. This makes her habit smaller, against "a notch too high". The light still runs down the blade as she turns it.

**The second check** (`docs/mockups/heroes6_review/necromancer.md` on `review/heroes6-a`, made from b69576970, before this branch). Each of its faults answered. Its second pass, at 43b48f1a, withdrew fault 3, found 1 and 2 passing, and failed Heroes 1 (her head, as above) and Pixels 7 (the shadow, mended since):

1. **Not the same scythe turned round (Heroes 7):** MENDED on this branch (f317adeb). One hold from every side; front and back are now the same scythe at the same moment, her figure turned 90°. See `necromancer_turn_after.png` and the films.
2. **From behind, the shaft drawn over her back (Heroes 6):** MENDED with the same mend. The hold from behind (in close, its haft through her skirt, measured 2.6 to 9.7 deep) is gone. From behind the haft now stands clear at her right side, its foot on the floor (`necromancer_every_idle_back.png`).
3. **In the glide, the shaft slides in her hand (Movement 10):** MENDED. Measured, it never slid: 42.9 of haft under her fist in every picture. But it swung toward and away from the eye, so on the screen it lengthened and shortened by 15% (42.6 to 49.1 picture px), which reads as sliding. Its swing is now smaller (`GLIDE_SWAY` 0.06 for 0.2): on the screen 45.2 to 48.0 (6%), the rest of her body's own lean and rise.

**Also seen, not counted as faults:**
- Gliding, the scythe swings with its weight twice a loop, 6° to 16° off upright (from behind, 7° to 17° on the screen). Before the mend it swung 25° from behind.
- From behind, her upper arm is dark sleeve against her dark gown, so her right forearm seems to come out of her side to the fist.
- Side-on left, standing, the scythe is hidden behind her (it is on her far side).

**Not checked:** played back frame against frame at speed by a script. Movement 5's measure is the step of five points of her, not of every pixel. The clipping measure takes points along each solid's middle, so a graze thinner than about half a unit would not show; the pictures were looked at for one.
