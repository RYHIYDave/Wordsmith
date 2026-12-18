# The Necromancer's films against the art rulebook (mock-up, not in the game)

The owner, 18 Dec 2026: “Check everything against the art and animation rules before you send anything else.” His words on her: “Her scythe doesn’t look right as she turns”.

Branch `design/heroes6-necromancer-scythe`. Every film she has:
- her idle, from in front and from behind (90 pictures each);
- her glide, from in front and from behind (32 each);
- the slow turn through her eight sides (240).

**Looked at, every picture:**
- the sheets of every picture at ×3: `necromancer_every_idle_front.png`, `necromancer_every_idle_back.png`, `necromancer_every_glide_front.png`, `necromancer_every_glide_back.png`, `necromancer_every_turn.png`;
- her eight sides standing and gliding, each alone at ×6: `necromancer_eight_sides_x6.png`;
- her hands at ×8, each hand, each side, standing and gliding, at the picture where it is smallest and where it is most turned: `necromancer_hands_x8.png` (made by `necromancer_hands.ts` and `necromancer_hands.py`);
- close-ups at ×5 to ×9 of her face and of the scythe at her head from each side-on view;
- the films at the game's own size beside the Brawler (`necromancer_idle_game.gif`, `necromancer_walk_game.gif`; her face there: `necromancer_face_game_size.png`).

**Measured** on every picture by `necromancer_checks.ts`; its output is in `necromancer_checks.txt`. Distances are in her own units, about one picture pixel.

## This round: the second checker's three faults at 1d5a60bb6, and the ruling on hands (18 Dec)

The second checker (`review/heroes6-a`, read at 9c682476) failed 1d5a60bb6 on three faults. Each answered:

1. **Fault 2, side-on right: the blade lay across the top of her head, at her brow.** MENDED, standing and gliding.
   - Why it came down there: from her right side-on, "out to her right" points at the eye. Her fist was held out (`FIST_OUT`) while the haft's foot stayed where it was, so the haft's top leaned toward the eye, and a haft leaning toward the eye is drawn shorter. Its blade came down to her brow.
   - Standing: the haft's foot now follows her fist half the way out (`FOOT_FOLLOW` 0.5) and stands a little behind it (`FOOT_BACK` 3), so the haft stands straighter and its top leans a little forward. Gliding: the haft no longer leans out to her right (`GLIDE_OUT` -0.02; it was 0.08).
   - Now the blade runs above her crown on that side; only the tips of her crown come up to it. Looked at alone at ×6.
   - Tried and turned down: standing the haft fully upright, or leaning it further forward. Both lift the blade higher there, but from in front they bring the haft across her face. The values kept leave the haft left of her face from in front.
   - The scythe cannot simply be made taller: at 1.5 times her height its blade already comes within 7 pixels of the top of the game's canvas.
2. **Fault 3, side-on left: her crown hangs over her face.** NOT MENDED; mended only in part.
   - Her face is now set straight ahead (`FACE_TURN` 0; it was -14, turned a little to her right, away from this side). From her left that shows a little more of her pale cheek under the crown; from her right it still shows.
   - Looked at, of -45 to +40: turning her face further toward her left does not help. Her halo, which stands behind her head, comes round over it.
   - Why it stays: her crown is a broad fan of bones behind her head. Side-on it is seen edge-on, as a band across the side of her head, over where her face is. To show her face clearly from that side, the crown itself would have to be drawn again (smaller, or set further back). That changes her look, which this job was not to do. **Counted as a FAIL** until the dispatcher rules on it.
3. **Fault 5, her hands.** MENDED to the ruling on hands; the table below.
   - Both hands are 1.6 times the size they were (`HAND_GROW`), and are painted for the game's size (`handMarks`).
   - Her fist: about 7 pixels across and 8 down where it faces you.
     - The knuckles are a narrow lit ridge standing out from the fist, with the curled fingers a darker band beside them. Because the haft stands upright, the "row" of knuckles runs up and down the fist.
     - The thumb is brought round onto the front of the fist as a pale mark of its own.
     - The haft's grip is wrapped in teal where her fist holds it, so the haft is seen going in above the fist and out below.
   - Her open hand:
     - Its fingers are slimmer and spread, their ends rising apart. The thumb is set further out.
     - The soul floats a little higher over her palm, so the fingers' ends show under it as separate marks.

## The round before (the dispatcher's look at each side alone, 18 Dec)

1. **Side-on right, the blade lay across her face and chest:** MENDED.
   - The scythe now stands taller than she is: its head at 1.5 times her height (`HAFT_TALL`); it was 1.15, at her cheek.
   - Its blade is laid nearly flat (`BLADE_FLAT` 0.85). The eye looks down on her, so a flat blade is never seen edge-on from any side.
   - The blade is turned back behind her (`HOLD_TURN` -60). That turn was chosen by measuring, of -80 to +40, which keeps the blade furthest off her head on all eight sides.
   - Her fist is held a little out and forward (`FIST_OUT` 8, `FIST_FWD` 3), so the haft stands clear of her face.
   - Gliding, the scythe leans a little forward, into where she goes (`GLIDE_LEAN`); it leaned back over her head.
2. **Side-on left, no scythe and no face:** MENDED.
   - The tall scythe stands over her there, its blade a broad crescent above her head.
   - Her face no longer goes dark from that side. Its paint had always shaded her left cheek, which is only right from in front; now it shades the cheek away from the light, whichever way she faces (`faceFlip`). Her face is also turned less toward the eye (`FACE_TURN` -14; it was -32).
   - Her halo now stays fixed on her head as she turns. My earlier change had swung it round to face the eye, and side-on that put it over her face.
3. **Her head (Heroes 1):** MENDED. Now 1.34 times life (`QUEEN_HEAD` 1.03 × the heroes' 1.3); it was 1.53. Her face still reads at the game's size, pale against the hood with a lit eye (`necromancer_face_game_size.png`).
4. **Her shadow (Pixels 7):** kept. Close-up: `necromancer_shadow_closeup.png`.
5. **Her habit:** her slow turn of the scythe is back to its full ±22°. A flat blade cannot go edge-on, so the earlier cut to ±8° is no longer needed.

## Each of her eight sides, judged alone at ×6, standing and gliding (`necromancer_eight_sides_x6.png`)

| Side | (a) The blade reads as a blade | (b) Nothing of the scythe over her face | (c) Her face shows | (d) The scythe can be told |
|---|---|---|---|---|
| front (down-right) | PASS: an upright crescent beside her crown | PASS: the haft passes left of her face | PASS: three-quarter face, a lit eye | PASS |
| toward you | PASS | PASS | PASS: full face, two lit eyes | PASS |
| down-left | PASS: a level crescent above her | PASS | PASS | PASS |
| side-on left | PASS: a broad crescent high over her head | PASS | **FAIL**: only a little of her pale cheek shows under her crown (fault 3 above, not mended) | PASS |
| up-left, behind | PASS | PASS | (her back) | PASS |
| away | PASS | PASS | (her back) | PASS |
| up-right, behind | PASS: a level blade above | PASS | (her back) | PASS |
| side-on right | PASS: the blade runs above her crown, standing and gliding (mended) | PASS: only the tips of her crown come up to the blade; her brow and face are clear below | PASS: a pale profile | PASS |

## Her hands, by the ruling on hands (Movement 10, 18 Dec), at ×8 (`necromancer_hands_x8.png`)

Every hand on every side, standing and gliding, at the picture where it is smallest and where it is most turned. One pixel of the game's picture is one square on the sheet. The pictures are pasted 1:1 beside the Brawler in the `_game` films, so these are the same pixels as his.

| Rule | Her right fist on the haft | Her open left hand | How checked |
|---|---|---|---|
| 1, size (at least 4 × 4; 5 across for a hero known by what she holds) | PASS: 7 to 9 across and 8 to 10 down, on every side where it is seen (the Brawler's fist is about 7 × 8) | PASS: 12 to 17 across and 4 to 7 down, standing and gliding | Counted on the ×8 sheet, the smallest pictures. |
| 2, shape (blocky, never a dot or ball) | PASS: a block, square-cornered | PASS: a flat palm with fingers | Looked at, ×8. |
| 3, marks (lit knuckle row, darker band beside it, the thumb its own mark, the hand's tone apart from what it holds) | PASS: in front, toward you, down-left and side-on right, the knuckles are a lit ridge up the fist with a darker band beside it. From behind (away, up-right), the thumb is a pale mark of its own on top. The hand is pale against the dark haft. Doubtful, side-on left: there the fist is on her shaded side, a dark block with only a lit edge and a few lighter marks. | PASS: the thumb apart, pale against the dark gown and the cyan soul | Looked at, ×8, every side. |
| 4, the handle seen going in one side and out the other | PASS: the haft runs out above and below the fist, its grip wrapped in teal, on every side where the fist is seen | — | Looked at, ×8. |
| 5, a wrist | PASS: her dark sleeve narrows into the fist | PASS: her sleeve narrows into the palm | Looked at, ×8. |
| 6, an open hand shows the thumb apart and the fingers' ends as more than one mark | — | PASS: the thumb a prong apart; the fingers' ends 2 to 4 marks, apart under the soul | Looked at, ×8, every side, standing and gliding. |
| 7, measured: held fast, the wrist in range, no stretch, the elbows the right way | PASS: the haft 0.0 off the fist's line and never slides (0.0); wrist at most 8° standing, 5° gliding; bones stretch 0.00% | PASS: wrist 0°; bones stretch 0.00% | `necromancer_checks.ts`, every picture. |

Not seen: from up-left behind, her body hides her fist. From away and up-right behind, her open hand is mostly behind her. Those squares on the sheet show her gown.

## The rules, film by film

| Rule | Idle, in front | Idle, behind | Glide, in front | Glide, behind | The turn | How checked |
|---|---|---|---|---|---|---|
| Pixels 1, crisp | PASS | PASS | PASS | PASS | PASS | Measured: 0 pixels neither whole nor empty, apart from the one-pixel edge. Every picture also lies within the game's hero canvas (176 × 176): 0 touch its edge. |
| Pixels 4, light from the upper left, three tones | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | Looked at: gown, haft and blade lit from the upper left on every side. Her face is now lit from the upper left on every side too (it was always dark seen from her left: mended, `faceFlip`). |
| Pixels 5, no black outline; indigo seam; cyan edge | PASS | PASS | PASS | PASS | PASS | Measured: 0 black pixels. Looked at: the one-pixel cyan edge all round. |
| Pixels 7, a soft shadow | PASS | PASS | PASS | PASS | PASS | A soft oval, 0.7 strong, as the game's own. Looked at, brightened, at the game's size: `necromancer_shadow_closeup.png`. |
| Colour 3 / pillar 4, only cyan glows | PASS | PASS | PASS | PASS | PASS | Measured: vivid pink 0, vivid gold 0. |
| Heroes 1, her own body; head about a third bigger | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | Her head is 1.34 times life (it was 1.53). Her own frame, tallest and slightest, is unchanged. |
| Heroes 2, bold shapes | PASS | PASS | PASS | PASS | PASS | Looked at, at the game's size: a tall dark gown, the halo and the tall scythe read at a glance. |
| Heroes 5, cloth moves | PASS | PASS | PASS | PASS | PASS | Looked at: a stir round her hem standing; the gown streaming and rippling, the hem trail and mist, the feathers blown back as she glides. |
| Heroes 6, clean bodies | PASS | PASS | PASS | PASS | PASS | Measured in 3D, every picture: nothing of the scythe, her forearms or her hands inside her trunk, gown, collar, head or halo; no leg out through her skirt. The scythe comes nearest her feather collar: 3.3 standing, 1.8 gliding. Looked at every picture. |
| Heroes 7, truly turned | PASS | PASS | PASS | PASS | PASS | One hold on every side, the scythe in her right hand, the light from the upper left. The game's mirrors are a separate matter: see note 2. |
| Movement 1, weight | — | — | PASS | PASS | — | No blow. The glide leans hard from her hips into two surges a loop. |
| Movement 3 and 9, wind-up, follow-through, strike | — | — | — | — | — | No attack in these films. |
| Movement 4, loose things follow and settle | PASS | PASS | PASS | PASS | PASS | Looked at: hem, feathers and halo bones trail her surges. No film of her stopping yet. |
| Movement 5, slick (no jump, nor at the loop) | PASS | PASS | PASS | PASS | PASS | Measured, each picture's step of her blade point, haft head, hands and head. Standing: at most 0.7, the seam 0.7. Gliding: at most 1.9 (the haft's head) against a middling 1.3, the seam 1.4. Looked at on the sheets. |
| Movement 6, alive when still | PASS | PASS | — | — | PASS | Looked at: breath, sway, the soul swelling, halo bones drifting, the scythe turned slowly in her fist (±22°), the light running down its blade. |
| Movement 8, feet grip the floor | PASS | PASS | — (flier) | — (flier) | PASS | Measured standing: feet 0.0, the haft's foot 0.0 on the floor, its height a steady 0.4. Gliding she is a flier, the rule's exception. |
| Movement 10, real fists and wrists, and the ruling on hands | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | PASS (mended) | Measured: bones stretch 0.00%; elbows bent 52° to 123° standing, 64° to 114° gliding; the haft on the fist's line (0.0 off) and never sliding (0.0); wrists at most 8° standing and 5° gliding (the fist), 0° (the open hand). The ruling on hands: the table above. |
| Animations 1, as big as it will go | PASS | PASS | PASS | PASS | PASS | Her habit is back to ±22°, and the scythe is now taller than she is. The glide's swing toward and away from the eye is smaller than drawn at first (0.06 for 0.2, so the haft does not seem to slide). |
| Animations 3, wild in her own way | PASS | PASS | PASS | PASS | PASS | Cold and regal: she glides, the dead stir round her (mist, soul, halo). |
| Animations 5, power you can see | PASS | PASS | PASS | PASS | PASS | The soul burns cyan in her palm and swells with her breath. |
| Animations 8, effects are pixel art | PASS | PASS | PASS | PASS | PASS | The flame and mist are crisp (measured above). |
| Approval 6, at the phone's size | PASS | PASS | PASS | PASS | PASS | Looked at, at the game's size on floor 1 (×1 and ×2). |
| Approval 7, the whole review | PASS | PASS | PASS | PASS | PASS | This table. |
| Approval 9, real shapes | PASS | PASS | PASS | PASS | PASS | Looked at: one sculpted body; the blade a curved crescent, not a slab. |
| Approval 10, beside the Brawler at the game's size | PASS | PASS | PASS | PASS | — | Looked at in the `_game` films. She stands taller with her scythe; neither finer nor rougher than him. |
| Approval 11, a real action; hard limits measured | PASS | PASS | PASS | PASS | PASS | Standing: a queen beside a planted reaper's scythe, turning it in her fist. Gliding: borne along, the scythe carried upright. Hard limits measured above. |

**Note 1, the second check.** `review/heroes6-a`, `docs/mockups/heroes6_review/necromancer.md`, read at 9c682476 (its check of 1d5a60bb6: 3 faults). Faults 2 and 5 are mended this round. Fault 3 is not; see above. It has not yet seen this round.

**Note 2, Heroes 7 in the game.** The game shows a hero's left-facing sides as mirrors of the two painted ones, which would put the scythe in her left hand. These films are truly turned. The game must show her eight painted sides (`queenSideFrame`), as the Warrior's. That is wiring for the main chat, not a drawing.

**Note 3, her eyes from the side.** From side-on right her face shows as a pale profile, and from side-on left as a little of her pale cheek; her lit eyes show from neither. They lie in her black mask band, on the front of her face; to show an eye side-on, her face would have to be drawn again. Left as it is: the brief kept her body and face.

**Also not sure of:**
- Side-on right, the tips of her crown come up to the underside of the blade. Her brow and face are clear.
- Side-on left, her face: the one FAIL left, as above.
- The scythe is now taller than she is. That makes her picture taller beside the other heroes (her pictures still fit the game's canvas).
- No script played the films frame against frame at speed.
- The clipping measure samples each solid's middle line.
