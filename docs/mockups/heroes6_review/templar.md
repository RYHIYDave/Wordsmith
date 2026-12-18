PASSES EVERY RULE at 9d198df25
(a) From in front, does her ward arm held out to her side read as a woman holding a ward of light out from her open
    hand? **YES** (looked at every other walking frame at 7e6a9388, whose arm hold 9d198df2 keeps; standing and running
    sampled).
(b) From in front, does her run read as a run in a long skirt, not wide trousers? **YES** (every running frame at
    ba137f93: the skirt stretches across the stride; unchanged since).
Her censer hand and the censer's shape, once noted as doubtful, were remade at 3a5b93d9 and judged at de580cd1; her
fist and open hand pass the clearer ruling by her maker's hands tool, run by me at 9d198df2.

# The Templar (the Chain Matron): second check

**PASSES EVERY RULE at 9d198df2** (and at 7e6a9388) that a stance, walk and run can show (no attack yet). Her last fault, the open hand too small from in front, is mended by measure. At a768b3e2: 1 fault. Earlier faults, and the faults I missed, are below.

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
| Movement 10: real fists and wrists | FAIL at 90a00827 (doubtful is a fail; mended at 3a5b93d9) | Her censer hand is a small pink lump at this size (standing frames 0, 42, 48). The chain does leave from it, and it does not slide. |
| Animations 1, 3, 5, 8 | not in this film | No attack. The ward's glow is crisp-edged. |
| Made and approved 6: phone size | looked | At 1:1 the boots in the run show as brown flecks in the skirt. |
| Made and approved 9: real shapes | FAIL at 90a00827 (doubtful is a fail; mended at 3a5b93d9) | The censer's head reads as a plain dark ball with a few studs. |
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

## 1c896768 (the maker's mend, `design/heroes6-templar-boots`): 1 fault, which I missed (see the next section)

The skirt is now carried on her shin from the knee down, so it lifts and swings with each leg. I painted every frame
again with her film tool at this commit (standing 90, walking 32, running 18, front and back) and looked at every
frame of the walk and run from both sides at 4× to 6×.

- **Fault 1 (run, from behind): mended.** The boot kicked up behind now shows only below the hem, in every frame.
  Close-up: `templar/1c896768_run_from_behind.png` (frames 0, 2, 15, 16: the same frames as before).
- **Fault 2 (run, from in front): mended.** In frames 7 and 8 the skirt now covers the shin, and the boot shows below it.
  Close-up: `templar/1c896768_run_from_front.png` (frames 6, 7, 8, 14).
- **Fault 3 (walk, from behind): mended.** No boot pixels on the back of the skirt above the hem in frames 4–6 or 20–22.
  Close-up: `templar/1c896768_walk_from_behind.png` (frames 5, 21).
- **Measured:** her maker's tool (`tools/heroes6_templar_clip.ts`), run by me at this commit: "idle: 0 of 90 frames a
  boot out through the skirt … walk: 0 of 32 … run: 0 of 18 … the most -0.05".
- **Nothing new broke** that a rule names. Her own checks (`checks.txt`) still all pass at this commit. One note, not a
  fault: in the run from in front (frames 13–16) the skirt, now wrapped round each shin, splits into two legs and
  reads more like wide trousers than a skirt.

## 784916ef (the maker's next mend: the censer's spikes)

**The fault I missed, at 90a00827 and 1c896768 alike: in her stance, a spike of the censer goes into her skirt over
her right thigh, frames 6 to 18 and 73 to 74** (deepest 1.45, frame 10, by her maker's new measure,
`tools/heroes6_templar_pierce.ts`). The ball itself stays clear, which is all the old checks and my eyes looked at. At
the game's size it is one or two pixels at the ball's right edge, against the skirt. I did not see it. Her maker
found it by measuring every part. So at 90a00827 she had 4 faults, and at 1c896768, 1.

At 784916ef the censer turns on its chain just enough to bring its spikes off her. The swing is left exactly as it
was, turning at most 9° a frame, with the loop joined. I painted every frame again at this commit and ran her maker's
two tools myself:
- pierce, standing: "her forearms and hands … 0 frames in by more than 0.05; her sleeves' rolls … 0 frames; her arms
  into the veil … 0 frames; the censer and its chain into her body, clothes or arms: deepest 0.38 (frame 72); 0 frames
  in by more than 0.05; a boot into the other leg … 0 frames". Walking and running: 0 frames in every line. (Its
  "deepest" is the nearest any point comes, kept out of her.)
- clip, boots through the skirt: "0 of 90 … 0 of 32 … 0 of 18 frames … the most -0.05".
- her film's own checks: all pass.

By eye, the turn of the censer is not seen as a jerk: the ball is near round, and its spikes move a pixel at most from
one frame to the next. Close-up: `templar/1c896768_vs_784916ef_censer_spikes.png`, standing frames 6, 10, 14 and 18,
each before (1c896768, left of each pair) and after (784916ef). The difference is a pixel or two at the ball's right
spike, which is why I rely on the measure here.

**Nothing new broke** that I found.

## ae9f359a and e3c8b445 (the holy smoke; the films remade)

At ae9f359a her holy smoke parts round her fist instead of rising into it: her maker found it going into the fist that
holds the chain, standing frames 36–38, deepest 0.47. That is another fault at every earlier commit, which I missed.
e3c8b445 only remakes her films and adds the after sheets.

I painted every frame again at e3c8b445 and ran her maker's two tools myself:
- pierce (arms, sleeves, veil, censer and chain, boots, and now the smoke): every line "0 frames in by more than 0.05",
  standing, walking and running;
- clip, boots through the skirt: "0 of 90 … 0 of 32 … 0 of 18 frames";
- her film's own checks: all pass.

So, counted again: 90a00827, 5 faults (boots 3, the censer spike, the smoke into her fist); 1c896768, 2; 784916ef, 1
(the smoke); e3c8b445, none found.

## 3a5b93d9 and de580cd1 (a real fist round the chain; a censer, not a ball)

Her maker took my two doubtful notes as fails and mended them.
- **Her censer hand (Movement 10):** now as big as the heroes' hands, with the back of the hand a block, four folded
  fingers round the chain, and the thumb lit. The chain still leaves the fist where it did, so her swing is
  unchanged.
- **Her open hand behind the ward:** made as big, with four fingers and a thumb.
- **The censer (Made and approved 9):** now a bowl of dull brass, a bright rim and a domed steel lid pierced with
  windows, the coals' cyan in them, and the spikes kept. No longer a plain ball.
  Close-up: `templar/de580cd1_fist_and_censer.png` (standing frames 0, 42, 48, 66).

I painted every frame again at de580cd1 and ran her maker's tools myself:
- pierce: every line "0 frames in by more than 0.05", standing, walking and running;
- clip, boots through the skirt: "0 of 90 … 0 of 32 … 0 of 18";
- her checks: all pass;
- alpha (only her ward is see-through, as before), edge #22d0e0, no enemy colours;
- largest pixel step 813 against a mean of 310.

**Nothing new broke** that I found.

## ba137f93 (the skirt stretched across in the run's stride)

My note at 1c896768 (her run's skirt reading as wide trousers) is mended. In the stride the skirt now stretches across
between her legs as one piece of cloth (running frames 13–16 from the front).
Close-up: `templar/ba137f93_run_skirt_across.png` (all 18 running frames, from the front).
Painted again and measured by me: pierce, 0 frames in every line; boots through the skirt, 0 of 140 frames; her checks
all pass. Nothing new broke that I found.

## e035c939 (her hands to the ruling)

Her fist on the chain and her open hand are repainted to the dispatcher's ruling of 18 Dec on Movement 10 at a hero's
size. Her maker measures every frame (`tools/heroes6_templar_hands.ts`) and still fails two points. I looked at both
at 8×, and I agree.

- **1. HER FIST, FROM BEHIND: its marks do not read.** The chain and the outline take up most of a fist about 6×8 px,
  with only a few skin pixels inside. No knuckle row or thumb can be seen from behind.
  Close-up: `templar/e035c939_fist_from_behind.png` (standing from behind, frames 0, 45).
- **2. HER OPEN HAND, FROM IN FRONT: the fingers are hidden behind the ward.** At the game's size it is a pink blob
  behind the ward's bright frame and glass, with no thumb set apart and no fingers counted.
  Close-up: `templar/e035c939_open_hand_behind_ward.png` (standing from in front, frames 0, 30).
  Mending it means moving the ward or making it see-through there: the owner's choice (his pick was the ward from her
  open hand).
- Everything else, measured again by her maker on this commit: boots 0, every pierce line 0, pixels crisp, her checks
  pass. I did not re-run those tools at this commit, since only the hands' paint changed.

## d8d2f020 and a768b3e2 (her fist a third bigger; her ward arm carried out to her side)

**Another fault I missed, at every commit before a768b3e2, which the dispatcher saw:** from behind, her body and veil hid
her ward arm and open hand. The ward rose out of the top of her head like a fin, in standing frames 0–13 and 48–89
and every walking and running frame. I looked at her legs and censer from behind, never at the ward.
Close-up: `templar/ba137f93_ward_on_her_head_from_behind.png` (standing from behind at ba137f93, frames 0, 6, 12, 48,
60, 72).

At a768b3e2 her open hand is held out to her left side, and from behind the ward stands beside her shoulder in her
hand. I painted every frame again and looked at every third standing frame and every other walking frame from
behind: the ward is held in every one.
Close-up: `templar/a768b3e2_ward_held_from_behind.png` (the same frames at a768b3e2).

Measured by me at this commit with her maker's tools:
- pierce: every line 0 frames in;
- boots through the skirt: 0 of 140;
- her checks: all pass.
- hands (`tools/heroes6_templar_hands.ts`): **her fist (fault 1 of e035c939): MENDED.** Never under 4×4 px, from in
  front or behind, in any film; 6×9 at the smallest from behind.
- **Her open hand from in front (fault 2): STILL FAILS.** Under 4×4 px in 18 of 32 walking frames and 10 of 18
  running frames (3×7 at the smallest, walking frame 26). Standing passes (4×7 at the smallest). From behind it now
  passes in every film.

## 7e6a9388 (the ward held at her side; the censer's underside its own)

Her open hand is held out further to her left and lower, its palm turned more toward the eye. The censer's underside,
seen bottom-on, now has a ring of holes lit by the coals and a steel foot, instead of a plain brown ball.

Measured by me at this commit:
- hands: **her open hand from in front: MENDED.** "frames under 4 x 4: 0 of 90 … 0 of 32 … 0 of 18"; the smallest is
  4×7 px in every film. From behind it is 4×4 at the smallest and seen in every frame. Her fist was mended at a768b3e2.
- pierce: every line 0 frames in.
- boots through the skirt: 0 of 140 frames; her checks: all pass (both run again at this commit).
- By eye, at 3×: every other walking frame from in front, and every running frame from behind. The ward is held at
  her side, the open hand seen, and nothing passes through. Her standing film at this commit I did not look at frame
  by frame; it passes by the measures.

## 9d198df2 (her fist from behind shows its skin; the ward clear of her head from behind, measured)

Measured by me at this commit with her maker's tools:
- pierce: every line 0 frames in;
- hands: no hand under 4×4 px in any frame of any film, from either side;
- the new ward tool: "from behind, the ward over or behind her head or veil in 0 of 90 … 0 of 32 … 0 of 18 frames".
Not looked at frame by frame at this commit; only the hold and paint of her hands changed since 7e6a9388, which I
looked at.
