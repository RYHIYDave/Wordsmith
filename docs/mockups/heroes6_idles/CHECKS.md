# The Necromancer's films against the art rulebook (mock-up, not in the game)

The owner, 18 Dec 2026: “Check everything against the art and animation rules before you send anything else.” His words on her: “Her scythe doesn’t look right as she turns”.

Branch `design/heroes6-necromancer-scythe`. Every film she has:
- her idle, from in front and from behind (90 pictures each);
- her glide, from in front and from behind (32 each);
- the slow turn through her eight sides (240).

**Looked at, every picture:**
- the sheets of every picture at ×3: `necromancer_every_idle_front.png`, `necromancer_every_idle_back.png`, `necromancer_every_glide_front.png`, `necromancer_every_glide_back.png`, `necromancer_every_turn.png`;
- her eight sides standing and gliding, each alone at ×6: `necromancer_eight_sides_x6.png`;
- close-ups at ×5 to ×9 of her face and of the scythe at her head from each side-on view;
- the films at the game's own size beside the Brawler (`necromancer_idle_game.gif`, `necromancer_walk_game.gif`; her face there: `necromancer_face_game_size.png`).

**Measured** on every picture by `necromancer_checks.ts`; its output is in `necromancer_checks.txt`. Distances are in her own units, about one picture pixel.

## What changed in this round (the dispatcher's look at each side alone, 18 Dec)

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
| front (down-right) | PASS: an upright crescent beside her head | PASS: the haft passes left of her face | PASS: three-quarter face, a lit eye | PASS |
| toward you | PASS | PASS | PASS: full face, two lit eyes | PASS |
| down-left | PASS: a level crescent above her | PASS | PASS | PASS |
| side-on left | PASS: a broad crescent over her head | PASS | PASS: a pale profile under her black mask band (see note 3) | PASS |
| up-left, behind | PASS | PASS | (her back) | PASS |
| away | PASS | PASS | (her back) | PASS |
| up-right, behind | PASS: a level blade above | PASS | (her back) | PASS |
| side-on right | PASS: the blade runs above her head | PASS, but the closest of the eight: the blade crosses just over the tips of her halo, with her face clear below | PASS: a pale profile | PASS |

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
| Heroes 6, clean bodies | PASS | PASS | PASS | PASS | PASS | Measured in 3D, every picture: nothing of the scythe, her forearms or her hands inside her trunk, gown, collar, head or halo; no leg out through her skirt. The scythe comes nearest her feather collar: 3.3 standing, 1.6 gliding. Looked at every picture. |
| Heroes 7, truly turned | PASS | PASS | PASS | PASS | PASS | One hold on every side, the scythe in her right hand, the light from the upper left. The game's mirrors are a separate matter: see note 2. |
| Movement 1, weight | — | — | PASS | PASS | — | No blow. The glide leans hard from her hips into two surges a loop. |
| Movement 3 and 9, wind-up, follow-through, strike | — | — | — | — | — | No attack in these films. |
| Movement 4, loose things follow and settle | PASS | PASS | PASS | PASS | PASS | Looked at: hem, feathers and halo bones trail her surges. No film of her stopping yet. |
| Movement 5, slick (no jump, nor at the loop) | PASS | PASS | PASS | PASS | PASS | Measured, each picture's step of her blade point, haft head, hands and head. Standing: at most 0.7, the seam 0.7. Gliding: at most 1.8 against a middling 1.3, the seam 1.4. Looked at on the sheets. |
| Movement 6, alive when still | PASS | PASS | — | — | PASS | Looked at: breath, sway, the soul swelling, halo bones drifting, the scythe turned slowly in her fist (±22°), the light running down its blade. |
| Movement 8, feet grip the floor | PASS | PASS | — (flier) | — (flier) | PASS | Measured standing: feet 0.0, the haft's foot 0.0 on the floor, its height a steady 0.4. Gliding she is a flier, the rule's exception. |
| Movement 10, real fists and wrists | PASS | PASS | PASS | PASS | PASS | Measured: bones stretch 0.00%; elbows bent 58° to 128°; the haft on the fist's line (0.0 off) and never sliding (0.0); wrists at most 7° standing and 5° gliding (the fist), 0° (the open hand). Looked at: a fist round the haft, an open palm under the soul. |
| Animations 1, as big as it will go | PASS | PASS | PASS | PASS | PASS | Her habit is back to ±22°, and the scythe is now taller than she is. The glide's swing toward and away from the eye is smaller than drawn at first (0.06 for 0.2, so the haft does not seem to slide). |
| Animations 3, wild in her own way | PASS | PASS | PASS | PASS | PASS | Cold and regal: she glides, the dead stir round her (mist, soul, halo). |
| Animations 5, power you can see | PASS | PASS | PASS | PASS | PASS | The soul burns cyan in her palm and swells with her breath. |
| Animations 8, effects are pixel art | PASS | PASS | PASS | PASS | PASS | The flame and mist are crisp (measured above). |
| Approval 6, at the phone's size | PASS | PASS | PASS | PASS | PASS | Looked at, at the game's size on floor 1 (×1 and ×2). |
| Approval 7, the whole review | PASS | PASS | PASS | PASS | PASS | This table. |
| Approval 9, real shapes | PASS | PASS | PASS | PASS | PASS | Looked at: one sculpted body; the blade a curved crescent, not a slab. |
| Approval 10, beside the Brawler at the game's size | PASS | PASS | PASS | PASS | — | Looked at in the `_game` films. She stands taller with her scythe; neither finer nor rougher than him. |
| Approval 11, a real action; hard limits measured | PASS | PASS | PASS | PASS | PASS | Standing: a queen beside a planted reaper's scythe, turning it in her fist. Gliding: borne along, the scythe carried upright. Hard limits measured above. |

**Note 1, the second check.** `review/heroes6-a`, `docs/mockups/heroes6_review/necromancer.md`, read at 67eb48c1. Its last open fault, Heroes 1 (her head), is mended above. It has not yet seen this round.

**Note 2, Heroes 7 in the game.** The game shows a hero's left-facing sides as mirrors of the two painted ones, which would put the scythe in her left hand. These films are truly turned. The game must show her eight painted sides (`queenSideFrame`), as the Warrior's. That is wiring for the main chat, not a drawing.

**Note 3, her eyes from the side.** From both side-on views her face shows as a pale profile, but her lit eyes do not. They lie in her black mask band, on the front of her face; to show an eye side-on, her face would have to be drawn again. Left as it is: the brief kept her body and face.

**Also not sure of:**
- Side-on right, the blade passes just over the tips of her halo, not her face.
- The scythe is now taller than she is. That makes her picture taller beside the other heroes (her pictures still fit the game's canvas).
- No script played the films frame against frame at speed.
- The clipping measure samples each solid's middle line.
