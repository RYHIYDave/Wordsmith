# The Templar's TAP: the censer swing. The art rulebook's checks, by her maker

**TAP: every rule PASSES; her censer arm seen whole from shoulder to fist in every frame where her body does not hide it,
both views: YES (none hidden: 0 frames from in front, 0 from behind); the fist leads the censer down, every frame of the
downswing, both views: YES; the censer, spikes, chain and smear never drawn over her head, hood, veil or face: YES (least
gap 2 px, frame 12 from in front); nothing through anything: YES; the blow lands on frame 15 of 40, reach 0.9 tiles; the
clipping look: 640 places, 640 pass.**

The check of 9f85c028 failed her on one thing: from in front, frame 14 (the frame before the blow) showed no fist, forearm
or upper arm of her censer arm, only the censer by her right shoulder with a thin cyan line standing straight up from it;
in frame 13 the arm was a short stub. Mended: the downswing, below.

## The move

40 frames at 30 a second (1.33 s): the heaviest tap of the heroes. The blow lands on frame 15 (0.5 s in).

- **Ready (f0 to f2).** Her stance's first frame, exactly: compared byte for byte, 0 differ in both views. She settles.
- **Wind-up (f2 to f11), a big swing at arm's length.**
  - Her fist goes out wide at her right side and up, the arm long (the fist up to 13 out to her right of her shoulder).
  - Her hips and shoulders turn back with it (up to 15 degrees). Her weight sinks back onto her right foot, and her lead
    foot's heel lifts.
  - The censer lags her fist: it hangs on while her fist moves, then swings out to her right and up at the chain's full
    length beyond the fist, and comes over the top with her fist above and outside her head, never beside her ear. Its ways
    are set frame by frame in her own measure (`tapSwing`, WIND), out and away from her head. The chain is drawn up
    above level, 157 degrees from hanging.
  - Measured on the game's own pixels in every frame of both views: the censer's ball and spikes, its chain and the smear
    of the blow never come within 2 px of her head, hood, veil, wimple or face. Least gap 2 px (from in front, f12); from
    behind least 5 px (f11); 0 frames under 2 px (`head_gap.txt`, tools/heroes6_templar_headgap.ts).
- **The downswing (f11 to f15): the fist leads.**
  - From the top of the swing (f11-f12, the censer up over her right shoulder at the chain's full length) her fist drives
    down and forward first, the arm lengthening, and the censer comes after it on the taut chain:
    - f12: the fist starting down, the censer still up behind it (6.9 behind the fist along its way);
    - f13: the fist forward at her chest, the censer swung down and out at her right side, behind the fist (1.7);
    - f14: the fist low and forward before her, the arm long, the censer out at her right side, still behind the fist
      (2.3), the chain taut;
    - f15: the censer whips round past the fist onto the straw man, dead ahead at chest height, at the chain's full reach.
  - Her censer arm is seen whole, shoulder, upper arm, elbow, forearm and fist, in every frame of both views: measured at
    20 points along the arm on the game's own pixels, every frame (`arm_seen.txt`, tools/heroes6_templar_armseen.ts). The
    censer, its spikes and the smear are never drawn over it (0 of 20 points in every frame); her own body hides none of
    it in this move. Her fist is at least 7 x 7 px seen from in front and 7 x 8 from behind, 0 frames under 4 x 4.
  - She steps in and plants her lead foot, 6 forward; her hips and shoulders drive round.
  - The frame before the blow and the blow itself carry after-images of the censer along its TRUE path (where it truly was
    between the frames), and a speed line of the path behind it over the last frame. From in front at f14 it is a short
    streak above the ball as it comes down at her side, never standing off it; at f15 it is an arc down the slant from her
    right round onto the straw man. The smear is never laid on her skin, hands, sleeve, cuff, wimple or veil.
- **The freeze (f15 to f17).** The blow is held three frames, a tenth of a second (Movement 7). Sparks of cyan light burst
  from where the censer meets the straw man and fly out and fall over eight frames.
- **Follow-through (f18 to f24).** The weight carries on down past, her body bowed after it. The straw man rocks back,
  swings and settles. She catches the censer and draws her fist in, letting it swing under it.
- **Recover (f25 to f39).** She steps back into her stance, the censer swinging out its last. The last frame is her stance's
  first frame, exactly (0 bytes differ, both views).
- **The ward.** It stays in her open left hand before her, her guard, all through. It moves with her shoulders and is drawn
  in a little to her left as she strikes.
- **Smoke.** The coals' smoke streams after the censer through the arc: a short trail through the swing itself, cut
  wherever it would pass through her.
- **Reach.** Dead ahead along her facing in her stance, from her middle:
  - the censer's middle at the blow: 30.1, which is 0.77 tiles;
  - the front of its ball: 33.9, which is 0.86 tiles;
  - its spikes' tips: 36.3, which is 0.93 tiles.

  So: **0.9 tiles.** A tile is 39.2 of her measure. The straw man is set where the blow lands, the censer's ball 1.2 into
  his chest.
- **Unchanged.** Standing, walking and running are pixel for pixel as at 88318d00d: every frame compared, 0 differ.

## The art rulebook, for this move

| Rule | Verdict | How it was checked |
| --- | --- | --- |
| Movement 1: weight first | PASS | She plants her feet; her hips turn back in the wind-up and drive through the blow; the step lands and her hips sink (2.3); the heavy censer is slow to start (it lags her fist) and slow to stop (it swings out its last on the chain). |
| Movement 2: her own way (slow, planted and sure) | PASS | 40 frames, the longest tap; her feet planted, one heavy step; nothing quick but the blow. |
| Movement 3: winds up and follows through | PASS | Wind-up f2-f11; follow-through and recovery f18-f39. |
| Movement 4: loose things follow | PASS | Her hem lags her hips and her veil lags her head (measured each frame, as in her stance); the smoke trails the censer. |
| Movement 5: slick | PASS | Eased keys; the elbow and the hand move at most 5.9 and 9.9 a frame, the hand fastest only in the downswing. No jumps in the wind-up: the elbow no longer flips round (it did in a first try; mended). |
| Movement 7: heavy blows land with a freeze | PASS | The blow held f15-f17, three frames (0.1 s). |
| Movement 8: feet grip the floor | PASS | A foot down moves at most 0.08 a frame; the lead foot is off the floor while it steps in (f13-f14). The lead foot is planted f15-f24 and does not move. |
| Movement 9: big wind-up, lightning strike | PASS | The strike is three frames (f12-f15), the fist leading and the censer whipping after it, with the censer's after-images along its true path and speed lines on f14 and f15, then the impact. |
| Movement 10: real fists and wrists | PASS | The chain is fixed in her fist (hands_8x.png, strike frames). Elbows bend their own way only (0 wrong). No bone stretches (0.000). Her ward elbow is bent 64-85 degrees. |
| Movement 11 / his word, "weird angles": held the natural way | PASS | A real overhead swing of a weight on a chain; the ward is held before her as a guard, never turned to the eye. The ward's face is at least 42 degrees off the line to the eye from in front, and 105 from behind. |
| Animations 1: as far as it will go | PASS | The censer swings out wide at arm's length and up and over the top (157 degrees from hanging), the whole body turns and steps into it, the blow freezes, sparks burst and the straw man rocks. |
| Animations 3/5: her own wildness; power you can see | PASS | Her element is holy light and smoke: the coals' cyan light and smoke stream after the censer, the ward flares a little at the blow, sparks of light at the target. |
| Animations 4: the hero stays in sight | PASS | The after-images are two frames and never cover her hands or face. The sparks are mostly about the target. |
| Animations 8 / Pixels 1: effects pixel art, crisp pixels | PASS | Whole pixels only. The only see-through pixels are the cyan edge's and the ward's: measured, every frame. |
| Pixels 4, 5: light from the upper left; no black outline | PASS | Her paint as in her stance. No pixel darker than 12 in any frame; the one-pixel cyan edge in every frame. |
| Pixels 7: soft shadow | PASS | The films draw her soft oval shadow. |
| Colour 3 / Pillar 4: only cyan glows | PASS | 0 pink and 0 gold-glow pixels in every frame. The sparks, smear and smoke are cyan; the censer's brass is metal, not light. |
| Heroes 1-4: her body, bold shapes, one look, built on her bones | PASS | Her own skeleton and sculpt; nothing about her look changes. |
| Heroes 5: cloth moves | PASS | The skirt goes with her step, the hem lags her hips, the veil lags her head. |
| **Heroes 6: clean bodies, nothing through anything** | PASS | Measured every frame (pierce.txt): 0 frames in, in every line. The censer and chain are clear of her and her arms (nearest 0.13 by skin points, 0.17 by solids); of the ward (4.76); of the straw man but at the blow; her boots never through her skirt; her upper arms clear of her robe by 0.73 / 1.41 at least. By eye, the clipping look below. |
| Heroes 7: truly turned | PASS | Both views painted from the figure, the straw man dead ahead in each. |
| Hits 3: every hit shows | PASS | The straw man is held through the freeze, then rocks back 22 degrees and swings and settles. |
| Hits 4: what flies off a hit is the monster's | PASS | The dispatcher's ruling on 4315a231: the sparks of light are her own power showing (Animations 5); a straw man in a film need throw nothing. |

## Her hands (hands ruling A to D)

- **Her fist on the chain:** a fist with its wrist band. The chain comes out of the bottom of the fist, and the chain is
  fixed in it (hands_8x.png, f12-f18, both views). The fist is at least 7 x 7 px seen from in front and 7 x 8 from behind;
  0 frames under 4 x 4.
- **Her open ward hand:** behind the ward's glow through the blow.
  - From in front it shows as one joined patch at its cuff, never a dot.
  - From behind it is hidden behind her in 37 of 40 frames.
  - In this move it is never seen whole and clear of the ward.
- **Loose skin of 1 or 2 px in the finished frames:** 0. Counted on the finished frames after every glow, both views, her
  face left out. 2 from in front and 9 from behind were found and painted over: at her fist's edge, at the ward's edge, and
  through the freeze (skin_dots.txt).

## Her censer arm at the game's own size

Looked at in arm_game_size.png: frames 0, 5, 7, 9, 11-15, 18, 24 and 30, from in front and from behind, at the game's own
size, and then close; and every frame from the top of the swing (f11) to the end of the follow-through (f24), each view
alone, at the game's size and then close.

- The censer arm reads as one arm, shoulder to fist, in every one of them: the lighter slate sleeve, the cuff, the bare
  forearm, the wrist band and the fist.
- Through the downswing the fist is ahead and the censer comes after it: from in front, out at her right side; from behind,
  behind and below her fist, never over it.
- Measured: in every frame from behind the sleeve stands off the robe further than the veil does (least margin 13.0).

## The clipping look, by eye

clipping_8x.png has every frame of the move (40), from in front and from behind, each on its own row. Each row has 8
places:

- the censer and chain against her, the ward and the straw man;
- each shoulder under the veil and hood, with each arm at its sleeve;
- each elbow and hand against her robe and belt, with the ward and its hand;
- the hem against each boot and knee in her step;
- the whole of her at the game's size.

Each was asked: does anything pass through anything? Does the cloth follow the body? Is there any skin or boot inside
cloth, or any stray corner? **640 places, 640 pass.**

Nothing passes before her head: the censer, its chain and the smear stay at least 2 px off her head, hood, veil and face in
every frame of both views (measured, and looked at in these crops). From behind, on the way up (f5-f7), the censer passes
before her chest and arm on her right; the dispatcher let that pass, and it is clear of her head.

## The films

- `templar_tap.gif`: from in front and from behind, the straw man dead ahead in each. From in front the straw man is drawn
  faint so the blow can be seen.
- `templar_tap_game.gif`: at the game's own size and twice as big, beside the Brawler.
- `every_frame/`: every frame of both views at three times the game's size.
- `arm_game_size.png`: her censer arm at key frames, both views, at the game's own size.
- The measures: arm_seen.txt, head_gap.txt, checks.txt, pierce.txt, tap_measures.txt, upperarm.txt, sleeve_behind.txt, skin_dots.txt,
  loose_skin.txt, boots.txt, hands.txt, elbow.txt, pixels.txt.
