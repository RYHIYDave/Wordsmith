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

## Every film: PASS. No FAIL left.

| Rule | Standing | Walking | Running | How it was checked, and the numbers |
| --- | --- | --- | --- | --- |
| Pixels 1: crisp pixels, no half pixels | PASS | PASS | PASS | Measured every frame: every pixel whole, but the cyan edge's (110 of 255, as the rulebook sets it) and the ward of light's own see-through glow. One smoke pixel over the edge was half see-through (standing 53, from behind): mended, smoke is drawn whole. |
| Pixels 4: light from the upper left, its tones | PASS | PASS | PASS | Looked at every frame, front and back: lit from the upper left. Her materials are painted as the Brawler's are (the sculpt's three tones and a light and a dark beside them). |
| Pixels 5: no black outlines; the indigo seam; the cyan edge | PASS | PASS | PASS | Measured: no pixel darker than 12 in any frame; the one-pixel edge #22d0e0 in every frame (20,702 / 6,261 / 3,309 pixels from in front). |
| Pixels 7: a soft shadow under her | PASS | PASS | PASS | The films at the game's size draw a soft dark oval under her feet, as under the Brawler. |
| Colour 3 / Pillar 4: only cyan glows; no pink, no gold glow | PASS | PASS | PASS | Measured every frame: 0 pink, 0 gold-glow pixels. Her ward, the censer's windows and the smoke are cyan; the censer's bowl is dull brass (brightest #b49858), not a glow. |
| Heroes 1: her own skeleton, bulk, stance and walk; head a third big | PASS | PASS | PASS | Her own body (`MATRON_BODY`: a broad, stocky, heavy-hipped woman), the heroes' head size (`HEAD_B`). Height 63–79 px standing, 57–65 walking, 51–64 running from in front (the Brawler 63–70 and 62–71). |
| Heroes 2: bold shapes, few small marks | PASS | PASS | PASS | Looked at at the game's size and at three times it. |
| Heroes 5: cloth moves and settles | PASS | PASS | PASS | Looked at: her hem and veil lag her hips and head and settle; in the walk and run the skirt now lifts and swings with each leg. |
| **Heroes 6: clean bodies, nothing through anything** | PASS | PASS | PASS | Looked at every frame, then measured (0 frames in, in every line): boots out through the skirt 0 / 0 / 0 (were 0 / 6 / 16); forearms and hands into body or clothes, clear 1.15 / 1.67 / 1.83; sleeves 1.49 / 1.60 / 1.76; arms into the veil 1.69 / 1.95 / 1.79; censer and chain into body, clothes or arms 0.38 / 0.83 / 1.53 (a spike was 1.45 in, standing 6–18 and 73–74: mended); a boot into the other leg 1.64 / 2.74 / 1.48; the smoke into her 0.15 / 1.03 / 3.73 (was 0.47 in, standing 36–38: mended); the ward clear of her 2.64 / 5.60 / 3.47. |
| Heroes 7: truly turned | PASS | PASS | PASS | Looked at every frame from behind: the figure turned for real; the censer still in her right hand and the ward in her left; the light still from the upper left. |
| Movement 1: weight (a blow plants the feet, turns the hips, carries through; a landing sinks) | PASS (no blow) | PASS (no blow) | PASS (no blow) | No attack in these films. Landings sink, measured: her hips drop 1.4 in the walk and 3.1 in the run as the foot lands (lowest at frame 1). Her stance's heave turns her hips and carries the censer through. |
| Movement 3: every attack winds up and follows through | not in these films | not in these films | not in these films | No attack. Her stance's heave winds up (fist drawn back by her hip, shoulders turned) and follows through and settles. |
| Movement 4: loose things follow and settle | PASS | PASS | PASS | Looked at: the hem, the veil and the censer on its chain (swung as a real weight under gravity, damped by her wrist and the air, so it lags, over-swings and settles; looked at); the smoke left in the air. |
| Movement 5: slick, nothing jerks, the loops join | PASS | PASS | PASS | Measured the pixels that change each frame: most 813 against a mean of 312 standing (frames 41 to 42, the ward coming down, looked at: smooth); walking 732 / 545; running 1,191 / 935. At the loop's join: 196, 500 and 1,183, no more than the frames inside. Her checks: "the loop joins" in all three. |
| Movement 6: alive when still | PASS | (not still) | (not still) | Standing: she breathes, settles her weight, and has a habit: the ward lifted in prayer, then the censer heaved round and let settle. |
| Movement 8: feet grip the floor | PASS | PASS | PASS | Measured (her checks): a foot that is down moves at most 0.00 / 0.07 / 0.10 a frame; nothing sinks into the floor. |
| Movement 9: big wind-up, lightning strike | not in these films | not in these films | not in these films | No attack. (Her heave's throw is quick between a big wind-up and a big settle.) |
| **Movement 10: real fists and wrists** | PASS | PASS | PASS | Her censer hand is now a fist: the back of the hand, four fingers each its own folded round the chain, a thumb; about 7 px at the game's size, as the Brawler's (`closeup_censer_hand.png`, `closeup_game_size.png`). The chain leaves the fist at one fixed place in it and swings only as her wrist turns. Her open hand: a palm, four fingers and a thumb (`closeup_ward_hand.png`). Measured: elbows bend their own way only (0 wrong), no bone stretches (most 0.000), knees forward only. Her left wrist is bent back at most 80° (pushing the ward out from the palm), at the top of what a wrist does pushed. |
| Animations 1: as big, wild, kinetic and weighty as it will go | PASS | PASS | PASS | By eye, against her own brief ("slow, planted and sure"): the heave swings the censer up past level (97° from hanging) and lets it settle; the run is a heavy, driving charge, the hips dropping 3.1 at each landing. |
| Animations 3: wild in her own way | PASS | PASS | PASS | Hers is holy light and the censer: the ward pulses and flares in her prayer; the censer's coals glow and smoke cyan. |
| Animations 5: power you can see | PASS | PASS | PASS | The ward of light glowing and pulsing in her palm, flaring in prayer; the coals' light through the censer's pierced lid; the holy smoke. |
| Animations 8: effects are pixel art too | PASS | PASS | PASS | Looked at: the ward, the smoke and the coals' light are crisp pixels, lit from the same side. (The ward is drawn see-through, the only see-through art on these heroes; each pixel whole.) |
| Made and approved 6: looked at as a phone shows it | PASS | PASS | PASS | Looked at the films at the game's own size and twice it, on floor 1. |
| Made and approved 7: the whole review, every frame, front and back | PASS | PASS | PASS | `every_frame/` (8 sheets, 280 pictures); all looked at. |
| **Made and approved 9: real shapes, never circles and squares** | PASS | PASS | PASS | One sculpted body. The censer was a plain dark ball (its old band, a rounded rod wider than the ball, made it a bigger ball): now a lidded, pierced vessel, a dull-brass bowl, a bright rim, a steel dome with two rows of windows lit by the coals, the knob and ring on top, the spikes his pick (`closeup_censer.png`). The fist is no longer a lump. |
| Made and approved 10: beside the Brawler at the game's size | PASS | PASS | PASS | Looked at side by side in `templar_idle_game.gif` and `templar_run_game.gif`: the same grain, neither finer nor rougher. |
| Made and approved 11: a real action, named; key poses; hard limits measured; looked at critically | PASS | PASS | PASS | Named: a crusader's prayer and the heave of a censer; a planted, heavy march; a driving charge. Key poses named in `matron_moves.ts` (the prayer, the heave's wind-up, its throw). Hard limits measured every frame (above). Looked at at large size and at the phone's size; the faults found so were mended (boots, spike, smoke, fist, censer). No blow, so no target. |

## What was mended today, and where it shows

- The boots through the skirt (his “Boots clipping through the skirt”): `docs/mockups/heroes6_templar/before_boots_*.png`
  and `after_boots_*.png`.
- A censer spike into her skirt (standing 6–18, 73–74); the smoke into her fist (standing 36–38); one half see-through
  smoke pixel (standing 53, from behind).
- Her censer hand made a real fist, her open hand fuller, the censer made a censer: `closeup_*.png`.
- In the run's long stride, the skirt stretched across between the legs (the checker's "wide trousers" note).

## Not sure

- From behind in the run, the kicked-up boot is now mostly under the lifted skirt, its heel and sole showing below it.
- The second checker's note at 1c896768, not a fault: in the run from in front (frames 13–16) the skirt, carried on each
  shin, read a little like wide trousers. Answered: in a long stride the skirt is now stretched across between the legs
  as one panel (`skirt_stride.png` in `docs/mockups/heroes6_templar/`, before above, after below); whether it now reads
  wholly as a skirt is his eye's to judge.
- Her left wrist bent back 80° is at the top of what a real wrist can do when pushing; it is within it.
- At the game's size her open hand is seen through the ward's glass; its fingers are counted only close up.
