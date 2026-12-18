# The Cannoneer, bigger, his shirt's clipping mended: the report (18 Dec 2026)

THE REPORT (the job of 18 Dec 2026: his shirt's clipping mended, and him
made bigger; pictures only, nothing of the game touched).

WHERE THE SHIRT CLIPPED, AND WHAT CHANGED (every frame of his standing,
walking and running films, facing you and facing away, looked at up close,
then each solid painted by its part to name it):
1. The vest's back stood up through his bare shoulders. The vest is a
   padded copy of his trunk with the trapezius left bare; its back rose
   behind the trap, cut off from the front. Facing you: a fleck of white
   and blue stripes on top of his near shoulder in every walking and
   running frame. Facing away: the vest's front poking up past the
   shoulder's outline. MENDED: the vest now has straps (it covers the
   trapezius, neck to armhole); his big shoulder muscles stay bare.
2. With straps, the old scoop at the back of the neck became a ring: a
   hole in the vest, bare skin showing, behind his cap in all 90 standing
   frames facing away (1710 px). That was my first commit's fault
   (2baeca505). MENDED in 6a998b21a: the vest's back comes up to his neck.
3. His right upper arm pressed into his side as he ran: up to 1.11 into
   the vest and 0.49 into him (figure lengths), in all 20 running frames.
   MENDED: the run's carry, his right elbow (`re`) 10 -> -3. Hand, gun
   and left fist where they were; his own checks unchanged (run: arms
   clear of the gun 0.9 / 6.9, left fist off its loop at most 0.28, a
   planted foot slides at most 0.17 a frame).
Nothing else of his clips, by the measures below and by eye.

THE CLIPPING, MEASURED (tools/heroes6_cannoneer_clip.ts, every frame of
every film; the rulebook's The figure 6, "Arms never pass through
clothing or the body, in any frame", and How art is made 11, measured):

  after (1.45 times bigger), film view frames: skin through the vest /
  vest adrift / a hole in the vest / arm into the trunk / frames with any
  idle front 90: 0 / 0 / 0 / 0.00 / 0
  idle back  90: 0 / 0 / 0 / 0.00 / 0
  walk front 28: 0 / 0 / 0 / 0.00 / 0
  walk back  28: 0 / 0 / 0 / 0.00 / 0
  run front  20: 0 / 3 px (1 at worst) / 0 / 0.00 / 3
  run back   20: 0 / 0 / 0 / 0.00 / 0
  The 3 px: the vest's back collar seen just under his cap as he runs
  toward you, joined to the vest by its straps (not cloth through skin).

  before (15980b8a), the same measures:
  idle front: skin 3047 px, adrift 1, hole 0, arm 0.00, 90 frames
  idle back:  skin 4392 px, adrift 978 (33 at worst), hole 0, arm 0.00, 90
  walk front: skin 1086 px, adrift 265 (12), hole 0, arm 0.00, 28
  walk back:  skin 1281 px, adrift 0, hole 0, arm 0.00, 28
  run front:  skin 864 px, adrift 477 (42), hole 0, arm 1.11, 20
  run back:   skin 630 px, adrift 0, hole 0, arm 1.11, 20
  ("skin" before is mostly his bare trapezius, bare by the old design;
  with the trap counted bare it read 0 to 1 px. "Adrift" before is the
  fleck of the vest's back on his shoulder.)

HIS SIZE, in game pixels, first standing frame facing you, cyan edge
included: before 74 tall, 50 wide; NOW 106 tall, 71 wide (over all his
films at most 110 tall, 84 wide with the gun). The others, rendered from
their own branches the same way: Brawler 66 x 41, Assassin 67 x 43
(design/heroes6-idle-assassin b8d628864), Templar 65 x 50 (the Matron,
design/heroes6-art-e 90a008271), Spellslinger 76 x 38
(design/heroes6-idle-spellslinger 4bbfe743a), Gladiator 81 x 48
(design/heroes6-idle-gladiator c8e6fa51f), Necromancer 97 x 58
(design/heroes6-idles-a b69576970). Pictures: cannoneer_lineup.png.
HOW MUCH BIGGER AND WHY: 1.45 times, the whole of him evenly (a new
`Sculpt.zoom`, his BRUTE_ZOOM): his crown 9 over the Necromancer's crown
and 25 over the Gladiator's crest, and the broadest by 13. At 1.40 he
would top her crown by 4 only, not a clear margin. His build is not
changed, only how big he is drawn, so his face, cap, clothes, cannon and
the way he moves are as they were.
HIS FOOTPRINT: grown with him. His ankles at most 19.7 -> 28.5 apart side
to side, a planted foot at most 22.8 -> 33.1 from his middle (game
pixels; the stride's reach). The game's circle for a hero, 0.3 tiles
(11.8 game pixels round), is the game's and untouched. I tried to set his
feet in to grow them less: his standing film places his feet itself, so
that took a change to the way he stands, which the job keeps as it was;
not done.

PICTURES (docs/mockups/heroes6_idles/cannoneer/), each looked at:
cannoneer_idle.gif, _walk.gif, _run.gif (four times the game's size, both
views); cannoneer_idle_game.gif, _walk_game.gif, _run_game.gif (at the
game's own size and three times it, on floor 1 beside the Brawler);
cannoneer_idle_frames.png (8 frames, both views); cannoneer_lineup.png;
cannoneer_before_after.png (8 labelled frames facing you and facing away,
before and after). His smoke is cyan; no pink or gold glow.

NOT DONE: nothing of the game (a mock-up only, as before). His footprint
not narrowed (above). The line-up compares first standing frames only.
The other heroes' frames came from their branches as they stand today.

NOT SURE OF:
- The straps and the high back change the vest's look a little: stripes
  now over his trapezius (the top of each shoulder by the neck); his big
  shoulder muscles bare as before. He has not seen it.
- Drawn bigger, the ink between near parts follows pixel depth, so a few
  inner lines may sit a little differently; I saw nothing wrong.
- Whether 1.45 still reads "heavy but quick" to him: by eye, yes.
- The folder now holds 18 MB of films (the game-size ones are kept).

TIME: started 15:09 UTC (10:09 Eastern); the commit before this read 15:47 UTC by the clock (it says 15:48 by mistake; this report replaces it).
