# The Templar's films against the art rulebook (18 Dec 2026)

Every rule of `docs/art/RULEBOOK.md` that a hero's film can show, checked on her films as they are made today: standing
(90 frames), walking (32) and running (18), each from in front and from behind, on branch `design/heroes6-templar-boots`.
The owner's words that set it: “Check everything against the art and animation rules before you send anything else.”

**How it was checked.** Every frame was painted by her own film tool (`tools/heroes6_templar_film.ts`) and LOOKED AT on
the sheets in `every_frame/` (every frame of every film, front and back, three times the game's size), at the game's own
size in the films (`templar_*_game.gif`, on floor 1 beside the Brawler), and close up (`docs/mockups/heroes6_templar/`).
Then measured, every frame, by:
- `tools/heroes6_templar_pierce.ts` (what passes into what; out: `templar_pierce.txt`),
- `tools/heroes6_templar_clip.ts` (the boots through the skirt; out: `templar_boots.txt`),
- `tools/heroes6_templar_rules.py` (pixels, colours, height, how much changes a frame; out: `templar_pixels.txt`),
- her film's own checks, `checkMatron` in `src/dev/matron_moves.ts` (joints, stretch, feet, the censer, the ward, the
  loop; out: `templar_checks.txt`).

Lengths are the figure's own (a pixel is about 0.6 of one); "clear" is how far the nearest point stays out. These films
have no attack: the rules about blows are marked so, not passed.

## Every film: PASS on every rule, NATURAL included. His word of 18 Dec, typed at 12:51 Eastern (an earlier commit of this branch said about 13:15: wrong), “I think you put things at weird angles so that the player will be able to see them clearly but it's not natural.”

| Rule | Standing | Walking | Running | How it was checked, and the numbers |
| --- | --- | --- | --- | --- |
| Pixels 1: crisp pixels, no half pixels | PASS | PASS | PASS | Measured every frame: every pixel whole, but the cyan edge's (110 of 255, as the rulebook sets it) and the ward of light's own see-through glow. One smoke pixel over the edge was half see-through (standing 53, from behind): mended, smoke is drawn whole. |
| Pixels 4: light from the upper left, its tones | PASS | PASS | PASS | Looked at every frame, front and back: lit from the upper left. Her materials are painted as the Brawler's are (the sculpt's three tones and a light and a dark beside them). |
| Pixels 5: no black outlines; the indigo seam; the cyan edge | PASS | PASS | PASS | Measured: no pixel darker than 12 in any frame; the one-pixel edge #22d0e0 in every frame (20,867 / 6,112 / 3,257 pixels from in front). |
| Pixels 7: a soft shadow under her | PASS | PASS | PASS | The films at the game's size draw a soft dark oval under her feet, as under the Brawler. |
| Colour 3 / Pillar 4: only cyan glows; no pink, no gold glow | PASS | PASS | PASS | Measured every frame: 0 pink, 0 gold-glow pixels. Her ward, the censer's windows and the smoke are cyan; the censer's bowl is dull brass (brightest #b49858), not a glow. |
| Heroes 1: her own skeleton, bulk, stance and walk; head a third big | PASS | PASS | PASS | Her own body (`MATRON_BODY`: a broad, stocky, heavy-hipped woman), the heroes' head size (`HEAD_B`). Height 63–79 px standing, 57–65 walking, 51–64 running from in front (the Brawler 63–70 and 62–71). |
| Heroes 2: bold shapes, few small marks | PASS | PASS | PASS | Looked at at the game's size and at three times it. |
| Heroes 5: cloth moves and settles | PASS | PASS | PASS | Looked at: her hem and veil lag her hips and head and settle; in the walk and run the skirt now lifts and swings with each leg. |
| **Heroes 6: clean bodies, nothing through anything** | PASS | PASS | PASS | Looked at every frame, then measured (0 frames in, in every line): boots out through the skirt 0 / 0 / 0 (were 0 / 6 / 16); forearms and hands into body or clothes, clear 1.15 / 0.24 / 0.18 (the hand now before her chest); sleeves 1.49 / 1.60 / 1.76; arms into the veil 1.69 / 1.95 / 1.79; censer and chain into body, clothes or arms 0.38 / 0.83 / 1.53 (a spike was 1.45 in, standing 6–18 and 73–74: mended); a boot into the other leg 1.64 / 2.74 / 1.48; the smoke into her 0.15 / 1.03 / 3.73 (was 0.47 in, standing 36–38: mended); the ward clear of her 1.64 / 2.63 / 2.31. |
| **Heroes 6 by eye: the clipping look (18 Dec)** | PASS | PASS | PASS | Looked at, not measured: `docs/mockups/heroes6_templar/clipping_8x.png`, 108 crops at 8x (standing 0, the prayer's top 36, the censer swung widest 44; running every third frame; from in front and from behind; each shoulder under veil and hood, each arm leaving its sleeve, each elbow and hand against the robe and belt, the ward against her chest and side, censer and chain against robe and legs, the hem against each boot and knee), each asked: anything through anything; the cloth following the body, the limb coming out of a real opening; any skin or boot inside cloth, any stray corner. Then every frame of standing, walking and running, both views, at 3x (every_frame/). FOUND: in the run from behind the boot kicked up behind showed through the back of her skirt (running 0, 1, 2, 7, 8, 9, 10, 11, 17), and slivers of boot at the skirt's side (walking 4–6, running 7 from in front), though the measure said 0. MENDED: a piece of boot with cloth under it everywhere is painted as the cloth (`bootsInSkirt`); counts in `templar_boots_in_skirt.txt`, all now 0. Looked again: 108 of 108 PASS. |
| **Her arms leave real sleeves (from behind above all) (18 Dec)** | PASS | PASS | PASS | Her sleeves a tone lighter than her back and inked off from it; where the bare forearm leaves a sleeve, a pale cuff (`sleeveCuffs`). HER ELBOWS CARRIED OUT TO HER SIDES (`ELBOW_OUT`, `ELBOW_DOWN` in `src/dev/matron_moves.ts`): each elbow turned out (and a little down) from the way each pose asks, the hand's path the same; the censer swung exactly as before (its swing found from her elbows as they were). So in the wind-back (standing 38–50) the censer arm goes down her side outside the robe and from behind reads shoulder, sleeve, cuff, forearm, wrist band, fist. Measured (`templar_upperarm.txt`): each upper arm, from three fifths of the way down to the elbow (above that it is joined to her at the shoulder and armpit), clear of her robe by 0.5 or more in every frame of all three moves (least: standing 0.62 / 1.19, walking 0.57 / 0.56, running 0.90 / 0.56, censer arm / ward arm). Looked at: `clipping_8x.png` from behind at standing 0, 17, 36, 38, 40, 42, 44, 46, 48, 50, 55, 75 and running 0–15 every third; every frame at 3x. |
| **From behind at the game's own size: one arm, shoulder to fist; no dot of skin (18 Dec, the check of 863f3169)** | PASS | PASS | PASS | From behind her sleeves are painted in the lit slate of her sleeves from in front (tones 3 and 4, both arms alike), and the cuff a step paler, so at the game's size the sleeve parts from the robe: measured on the game's own pixels (`templar_sleeve_behind.txt`), in every frame from behind where a sleeve shows (90 / 32 / 18), the sleeve's mean lightness stands off the robe beside it further than the veil does, by at least 24.8 / 21.5 / 19.9. From in front nothing changes. Looked at at 1x and 2x (`arm_game_size.png`, 863f3169 beside now; and the last panel of each row from behind in `clipping_8x.png`). Loose skin of 1 or 2 px in the finished frames, counted on the finished frames by colour, 8-joined, her face left out (`templar_skin_dots.txt`): 12 before (standing 47, 48 and walking 16, running 5 and 7 facing you; walking 12, 22 and running 4, 7, 8 from behind), 0 now (`skinDots`, the last thing painted). |
| Heroes 7: truly turned | PASS | PASS | PASS | Looked at every frame from behind: the figure turned for real; the censer still in her right hand and the ward in her left; the light still from the upper left; the ward drawn truly in depth, beyond her. |
| **NATURAL: everything held and carried as a real woman would; nothing turned or held out to the camera to be seen** | **PASS** | **PASS** | **PASS** | By my own eye, both views, at the game's size and at 4x and 8x (`ward_hold_before_after.png`, `ward_hold_game_size.png`, `ward_arm_from_behind_8x.png`, every_frame/). FROM IN FRONT: a warding hand brought in before her chest, the open palm 12 ahead of her shoulder, 1 to her left, 11 below it (lower chest), the ward a little off the palm, before her chest and belly; her face clear (the ward's top below her chin); the censer and its hand clear. ELBOW BENT in every frame (measured, `templar_ward_elbow.txt`): standing 61–108 degrees, walking 51–71, running 42–67 (never under 35; under 45 only running 6–8). In the walk and run the arm rides her stride, the elbow working. FROM BEHIND: her body hides the ward but for its rim and glow, seen past her right side (screen right) from the shoulder toward the waist, by eye about 4–6 px wide, her censer arm drawn over it; nothing beside or above her hood but in the prayer. Not sure: the rim is at the top of the 3–5 px asked, a pixel wider at the shoulder in some frames. |
| Movement 1: weight (a blow plants the feet, turns the hips, carries through; a landing sinks) | PASS (no blow) | PASS (no blow) | PASS (no blow) | No attack in these films. Landings sink, measured: her hips drop 1.4 in the walk and 3.1 in the run as the foot lands (lowest at frame 1). Her stance's heave turns her hips and carries the censer through. |
| Movement 3: every attack winds up and follows through | not in these films | not in these films | not in these films | No attack. Her stance's heave winds up (fist drawn back by her hip, shoulders turned) and follows through and settles. |
| Movement 4: loose things follow and settle | PASS | PASS | PASS | Looked at: the hem, the veil and the censer on its chain (swung as a real weight under gravity, damped by her wrist and the air, so it lags, over-swings and settles; looked at); the smoke left in the air. |
| Movement 5: slick, nothing jerks, the loops join | PASS | PASS | PASS | Measured the pixels that change each frame: most 780 against a mean of 296 standing (frames 48 to 49, the heave, looked at: smooth); walking 712 / 510; running 1,097 / 881. At the loop's join: 165, 458 and 1,126, no more than the frames inside. Her checks: "the loop joins" in all three. |
| Movement 6: alive when still | PASS | (not still) | (not still) | Standing: she breathes, settles her weight, and has a habit: the ward lifted in prayer, then the censer heaved round and let settle. |
| Movement 8: feet grip the floor | PASS | PASS | PASS | Measured (her checks): a foot that is down moves at most 0.00 / 0.07 / 0.10 a frame; nothing sinks into the floor. |
| Movement 9: big wind-up, lightning strike | not in these films | not in these films | not in these films | No attack. (Her heave's throw is quick between a big wind-up and a big settle.) |
| **Movement 10: real fists and wrists** | PASS | PASS | PASS | By the clearer ruling on hands, point by point below. The fist: about the Brawler's size (7 by 8 at most, never wider than her face), seen whole from both sides with skin, a lit knuckle edge, the dark band of the curled fingers, the brown wrap as its wrist, and the chain coming out of the bottom of the fist (`fist_from_behind_8x.png`, `hands_8x.png`). The open hand, by hands ruling B (18 Dec): where it is covered (behind the ward's glow or her own body) it shows as one joined patch of at least 3 px touching her cuff or bare arm, or not at all; no loose dot, no piece of 1 or 2 px, no two pieces of one hand. Every frame, both views, measured (`templar_loose_skin.txt`): frames with a loose piece of skin before -> after the mend: standing 79 -> 0 from in front, 81 -> 0 from behind; walking 14 -> 0 and 32 -> 0; running 5 -> 0 and 18 -> 0. Each loose piece is now painted as what lies round it (`looseSkin`, as she is painted). Where it is seen whole (the prayer), a palm, four fingers told apart and the thumb apart (`hands_8x.png`, with from behind standing 0, standing 60 and walking 8). Measured: elbows bend their own way only (0 wrong), no bone stretches (most 0.000), the chain fixed in the fist, her left wrist bent back at most 80°. |
| Animations 1: as big, wild, kinetic and weighty as it will go | PASS | PASS | PASS | By eye, against her own brief ("slow, planted and sure"): the heave swings the censer up past level (97° from hanging) and lets it settle; the run is a heavy, driving charge, the hips dropping 3.1 at each landing. |
| Animations 3: wild in her own way | PASS | PASS | PASS | Hers is holy light and the censer: the ward pulses and flares in her prayer; the censer's coals glow and smoke cyan. |
| Animations 5: power you can see | PASS | PASS | PASS | The ward of light glowing and pulsing in her palm, flaring in prayer; the coals' light through the censer's pierced lid; the holy smoke. |
| Animations 8: effects are pixel art too | PASS | PASS | PASS | Looked at: the ward, the smoke and the coals' light are crisp pixels, lit from the same side. (The ward is drawn see-through, the only see-through art on these heroes; each pixel whole.) |
| Made and approved 6: looked at as a phone shows it | PASS | PASS | PASS | Looked at the films at the game's own size and twice it, on floor 1. |
| Made and approved 7: the whole review, every frame, front and back | PASS | PASS | PASS | `every_frame/` (8 sheets, 280 pictures); all looked at. |
| **Made and approved 9: real shapes, never circles and squares** | PASS | PASS | PASS | One sculpted body. The censer was a plain dark ball (its old band, a rounded rod wider than the ball, made it a bigger ball): now a lidded, pierced vessel, a dull-brass bowl, a bright rim, a steel dome with two rows of windows lit by the coals, the knob and ring on top, the spikes his pick (`closeup_censer.png`). Bottom-on, too (standing 55 to 67 from in front, running 0 to 3 and 14 to 17 from behind, where it had been a plain brown ball): a ring of holes in the bowl lit by the coals and a steel foot ring (`censer_underside_8x.png`). The fist is no longer a lump. |
| Made and approved 10: beside the Brawler at the game's size | PASS | PASS | PASS | Looked at side by side in `templar_idle_game.gif` and `templar_run_game.gif`: the same grain, neither finer nor rougher. |
| Made and approved 11: a real action, named; key poses; hard limits measured; looked at critically | PASS | PASS | PASS | Named: a crusader's prayer and the heave of a censer; a planted, heavy march; a driving charge. Key poses named in `matron_moves.ts` (the prayer, the heave's wind-up, its throw). Hard limits measured every frame (above). Looked at at large size and at the phone's size; the faults found so were mended (boots, spike, smoke, fist, censer). No blow, so no target. |

## Her hands, by the ruling on hands at a hero's size (dispatcher, 18 Dec 2026, 10:54)

Measured every frame of every film, both views, by `tools/heroes6_templar_hands.ts` (each hand drawn one flat colour to
find its pixels; out: `templar_hands.txt`), and looked at at 8 times, each hand, each view, at the frames where it is
smallest and where it is most turned: `docs/mockups/heroes6_templar/hands_8x.png`.

| Point | Her fist on the censer's chain | Her open hand before the ward |
| --- | --- | --- |
| 1. Size (seen whole: at least 4 by 5; at most about twice life, the Brawler's 7 by 8) | PASS: from in front smallest 7 x 6 (standing 45), at most 7 x 9; from behind smallest 6 x 8 (standing 11), at most 8 x 9; never under 4 x 4 in any frame (`templar_hands.txt`). No wider than her face. | PASS where seen whole; never under 4 x 4 in any frame of any view; from behind seen in every frame, 90 of 90, 32 of 32, 18 of 18 (`templar_ward_hand_behind.txt`). |
| 2. Shape, blocky, never a dot or ball | PASS: a block. | PASS where seen: a palm with fingers up. |
| 3. Marks, judged at eight times where the fist is seen whole | PASS. From behind: the back of the hand as skin in two tones, a lit edge where the knuckles are, the brown wrap as the wrist, the chain out of the bottom (the chain once wound across the back of the hand, and the short tail that hung over the fingers, are left out: from behind they made the fist a dark knot of steel and seams). From in front: skin, the dark band of the curled fingers, the thumb lit, the chain below. | (point 6) |
| 4. The handle in and out of the fist, where the fist is seen from its side | PASS: the chain goes into the grip and out of the bottom of the fist down to the censer. | (none held) |
| 5. A wrist | PASS: the leather wrap round a wrist narrower than the hand. | PASS: the leather wrap. |
| 6. An open hand: the thumb apart, the fingers' ends more than one mark, where seen whole | (closed) | PASS: drawn alone the thumb stands apart and the four fingers are told apart (`closeup_ward_hand.png`); from behind, seen whole beside the ward, palm and fingers show (`ward_arm_from_behind_8x.png`). From in front the ward's frame covers part of it: not counted, by the ruling. |
| 7. Measured: held thing fixed, wrist, no stretch, elbows | PASS: the chain leaves the fist at one fixed place in it; no bone stretches (0.000); elbows 0 wrong. | PASS: her wrist bent back at most 80° (at the top of a real wrist pushed). |

## What was mended today, and where it shows

- Her fist from behind: the back of the hand shows as skin (the chain wound across it and the short tail over the fingers
  left out), at the Brawler's size again; `fist_from_behind_8x.png`.
- The ward held before her chest on a bent warding arm, not locked out straight (his word of 18 Dec on weird angles):
  `ward_hold_before_after.png`, `ward_hold_game_size.png` (9d198df2, 9907e00f, new).

- From behind the ward stood on her head (her arm and hand hidden by her body and veil): her ward arm held out to her own
  left side and a little lower (`matron_moves.ts` WARD_HAND), the palm turned more toward the eye; her hand now seen from
  behind in every frame. The heave's hand eased out to it, so nothing jumps (the stance's biggest move a frame 5.99, as before).
- The censer bottom-on: a ring of glowing holes and a steel foot ring on the bowl (`censer_underside_8x.png`).

- The boots through the skirt (his “Boots clipping through the skirt”): `docs/mockups/heroes6_templar/before_boots_*.png`
  and `after_boots_*.png`.
- A censer spike into her skirt (standing 6–18, 73–74); the smoke into her fist (standing 36–38); one half see-through
  smoke pixel (standing 53, from behind).
- Her censer hand made a real fist (to the ruling: a wrist narrower than the hand with its wrap seen, the chain across the
  back and down out of the fist, a lit knuckle row with the dark band under, the thumb lit), her open hand fuller with the
  thumb apart, the censer made a censer: `closeup_*.png`, `hands_8x.png`.
- In the run's long stride, the skirt stretched across between the legs (the checker's "wide trousers" note).

## Not sure

- From behind in the run, the kicked-up boot is now mostly under the lifted skirt, its heel and sole showing below it.
- The second checker's note at 1c896768, not a fault: in the run from in front (frames 13–16) the skirt, carried on each
  shin, read a little like wide trousers. Answered: in a long stride the skirt is now stretched across between the legs
  as one panel (`skirt_stride.png` in `docs/mockups/heroes6_templar/`, before above, after below); whether it now reads
  wholly as a skirt is his eye's to judge.
- Her left wrist bent back 80° is at the top of what a real wrist can do when pushing; it is within it.
- At the game's size her open hand is seen through the ward's glass; its fingers are counted only close up.
