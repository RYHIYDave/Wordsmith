# The Templar (the Chain Matron): second check

**FAILS at 90a00827: 3 faults**

Checked: branch `design/heroes6-art-e` at 90a00827, the films as last drawn: standing (90 frames), walking (32) and
running (18), each from in front and from behind. Every frame was painted by her own film tool
(`tools/heroes6_templar_film.ts`, the painter's own pixels on the Brawler's canvas), not taken from a gif.
I looked at every frame on sheets at 3× the game's size (the standing film at every third frame first, then all of
it), at 5× to 8× for the legs, the censer and the hands, and once at 1:1.

## The rules

| Rule | Verdict | How it was checked |
| --- | --- | --- |
| Pixels 1: crisp pixels | PASS, with a note | Measured every frame. Her body is all whole pixels (alpha 0 or 255) apart from the cyan edge (110). Her ward of light and its glow are drawn see-through (alpha 153 to 160, three cyan colours) in every frame. Each pixel is still whole-sized and nothing is blurred, so I pass it, but it is the only see-through art on any of the three heroes. |
| Pixels 4: light from the upper left | PASS | Looked at every frame. |
| Pixels 5: no black outlines; seam; cyan edge | PASS | Measured: no opaque pixel darker than 12 in any frame; the edge is #22d0e0. |
| Pixels 7: soft shadow | not in this film | The frames are the figure alone. |
| Colour 3 / Pillar 4: only cyan glows | PASS | Measured: none of the enemy's colours in any frame. The ward, the chain's glints and the smoke are cyan. |
| Heroes 1: her own body; head a third big | PASS (by eye) | A broad, planted, heavy-hipped matron, not the Brawler's frame. Height 65–79 px from the front (the Brawler is 65–72). |
| Heroes 2: bold shapes | PASS | Looked at 1:1. |
| Heroes 5: cloth moves | PASS (by eye) | The hem and veil lag and settle in the walk and run. |
| Heroes 6: clean bodies | FAIL | Faults 1, 2 and 3: her boots come through her skirt. The maker measured the censer clear of her (nearest 0.99); I found no other clip by eye. |
| Heroes 7: truly turned | PASS (by eye) | From behind, the censer is still in her right hand and the ward in her left. |
| Movement 1, 3, 9: weight, wind-up, strike | not in this film | No attack. Her habit's heave of the censer winds up and settles. |
| Movement 4: loose things follow | PASS (by eye) | Hem, veil and the censer on its chain. |
| Movement 5: slick | PASS | Measured the pixels that change each frame (largest step 822, frames 41→42 standing, against a mean of 307) and looked at frames 39–44: the ward comes down smoothly. The loop joins smoothly in all three films. |
| Movement 6: alive when still | PASS | Breathes, and has a habit: she lifts the ward in prayer, then heaves the censer round. |
| Movement 8: feet grip | measured by the maker only | Her `checks.txt`: a foot down moves at most 0.00 / 0.07 / 0.10 a frame (stand / walk / run). I did not measure it myself. |
| Movement 10: real fists and wrists | doubtful, not counted | Her censer hand is a small pink lump at this size (standing frames 0, 42, 48). The chain does leave from it, and it does not slide. |
| Animations 1, 3, 5, 8 | not in this film | No attack. The ward's glow is crisp-edged. |
| Made and approved 6: phone size | looked | At 1:1 the boots in the run show as brown flecks in the skirt. |
| Made and approved 9: real shapes | doubtful, not counted | The censer's head reads as a plain dark ball with a few studs. |
| Made and approved 10: beside the Brawler | PASS (by eye) | Same grain. |
| Made and approved 11 | partly | Named action ("slow, planted and sure") and measured bones; but her checks never measured the boots against the skirt. |

## The faults

**1. RUNNING, FROM BEHIND, frames 0–2, 4–8 and 13–17: the boot kicked up behind comes out through the back of her
skirt.** The brown boot lies across the skirt's back panel, halfway up, not below the hem. I saw it by eye. The maker's
own measure (`tools/heroes6_templar_clip.ts`, on `design/heroes6-templar-boots`) counts 16 of 18 run frames on this
version, the worst 1.55 out of the cloth.
Close-up: `templar/run_from_behind_boot_through_skirt.png` (frames 0, 2, 15, 16).

**2. RUNNING, FROM IN FRONT, frames 7 and 8: the forward boot comes up through the front of her skirt.** The laced
boot top shows well above the hem, inside the skirt's outline.
Close-up: `templar/run_from_front_boot_through_skirt.png` (frames 6 for comparison, then 7 and 8).

**3. WALKING, FROM BEHIND, frames 4–6 and 20–22: boot pixels show through the back of the skirt above the hem.**
Small (the maker measured at most 0.19 out of the cloth), but seen: a fleck of brown sole on the skirt in frames 5
and 21.
Close-up: `templar/walk_from_behind_boot_through_skirt.png` (frames 5, 21).

The standing film has no boot fault: the maker measured 0 of 90, and I saw none.
