# THE DROWNED EYE (floor 10, one of the four big bosses), PAINTED AS THE OWNER PICKED HIM

HE SAID YES on 24 December to `docs/audit/2026-12-24/eye-look/approved.jpg` (this branch, like this page; `still.png` beside it is the same at one time):
"Yes, that's him". Four looks before it were refused. THAT PICTURE IS THE MEASURE OF EVERY PICTURE YOU MAKE. His own drawing of him: docs/ref/, 7 November: a
head split down the middle, teeth on both rims, a tongue that twists up out of it with one great eye at its end, curling arms, the waterline.

THE FIGHT STAYS: "HE EATS THE FLOOR", behind EYE_FIGHT (godot/scripts/act1/eye_feast*.gd, eye_belly*.gd): every rule, time, reach, place, state and name, and
what `DROWNED EYE: STOPPED` (2330e0bcc, your starting commit) mended. He liked its idea and the stomach. Only what one SEES is new.

## What he said of the looks he refused (so that none comes back)
- "I hate the standing body." "He should not be humanoid in any way." "No I like how I made him, the mouth that opens and the tongue with the eye."
- "The water doesn't read right at all, the yellow tinge doesn't follow him, he clips through the platform constantly.  No eye lasers.  The waves look bad and he
  doesn't look like he's sucking anything up when the water goes down.  And it's really hard to tell what's in the water.  Again, too muddy"
- "he's drawn too different than everything else" "Let's keep the tentacles, they're still split up into sections." "The game needs to look better than that."
- "Just look at the teeth.  One of them is a triangle and a square." "Definitely not flatter." And of a smooth render: "it looks good but you're going away the entire art direction THAT WE JUST CHANGED TO".
- What he asked for from the start: "Spittle and goo all over the place.  And have him like constantly melting and dripping", "And the eye waves around like its own
  tentacle", "Above all I need it to look epic and cool as hell".

## What makes the approved picture what it is
1. HE IS HIS SWAMP: hide of moss, mud and drowned wood; dusty gums; stained ivory; a wine-red lid. All inks are the approved floor's (src/art/fen_anew.ts on
   feat/places-join). What the siege left sticks in him: spears, a ladder, a rag of a flag.
2. TWO LIGHTS, no third: the last of the evening, cold, low, from the upper left, long violet shade; and HIS EYE, the only warm light there is. It is gold near him
   and deep green far off, on his lips, teeth, arms, on the stone before him, on the water. IT FOLLOWS HIS EYE IN THE SAME PICTURE, wherever the tongue carries it;
   when the lids close it goes out and all lies in violet dusk; when he is under water it shines up through it, as on the floor he comes from.
3. EVERY PART IS DRAWN: a tooth has a ridge, a dark flank, a stained root, a bulge of gum, some are broken; lids lie in folds; every sucker has its rim and cup.
4. Clean patches of ink with hard borders, few wet lights, ink lines at the seams, the enemy's one-dot pink edge. No soft gradient, no speckle.
5. The water: violet dusk in long level strokes, weed, leaves; whatever stands in it stands in it upside down, has rings round it and a thin line at its edge.

## How
`tools/eye3d/` on this branch (its README): shapes in code, one look a dot, painted out of the table of inks. Take it over, clean it up as you like. Its picture
must come out of your own copy first, dot for dot.
- Write out what each picture of him in src/art/eye_feast.ts, eye_feast_more.ts, eye_inside.ts is told (how far open, how he leans, lids, where the tongue runs, how
  low he lies) and build the new shapes from the same numbers, so that every moment of the fight finds its picture where it looks for it. Same groups, same counts,
  same rates in feast.json; corners and sizes follow the new outline; as big in the hall as today. The two halves stand apart as a V, as in the approved picture; they do
  not fall open like a book.
- HIS LIGHT CANNOT BE BAKED INTO HIM, since the eye wanders. My advice: bake each dot's ink in the dusk, and beside it which way it looks and how far off it lies;
  let the shader add the eye's gold in the same three or four hard steps from where the eye is in this very frame. Another way is welcome if the gold follows the eye.
- What lies before the tongue (the near lips and teeth) is a layer of its own.
- The arms: whole, never in sections. If the bending shader shows its joints, bake each stroke whole. Heavy: they come up streaming, fall, lie, drag back.
- What belongs to him is painted by the same hand: what he bites off and its broken edge, wrecks, what he spits, spray, wave, the swamp drunk dry with ALL of him
  lying in it, the drowned army, the stomach, the tongue in it, his end. (His word: "if you're going to update the visuals of one part of something you're going to have
  to update all of it".)
- THE DRINKING must be seen: rings and leaves and weed are drawn TOWARD his mouth, the level falls down the stone's side, he swells.
- The water in the game (fen_water.gd) takes the approved picture's: its strokes, its violet, his gold torn on its ripples.
- Size: godot/assets/eye_feast is 5.5 MB today; stay under 12. Speed: at most what today's costs a frame on the check's machine; say both numbers.
- The old pictures were refused: overwrite them, no second switch.

## Steps (each a commit whose first line is exactly the title; then end your turn)
1. "EYE PAINTED: STILLS": one page, 2400 wide, under 8,000 high. First the approved picture out of your copy. Then IN THE GAME, on the approved hall of floor 10 with a hero in
   it, as the phone shows it and three times enlarged: only his light under the water; rising; shut; splitting; open and looking left, then right (the gold goes with the eye);
   biting off the stone; an arm raised and an arm down; spitting; swallowing; the swamp drunk dry; the stomach; his end. Six places of 40 by 40 dots.
2. "EYE PAINTED: HE MOVES": everything baked, `--only=eyeedges` 0, and the whole fight as a film (under 12 MB, plain names, no captions, no buttons, no badges) with
   sounds.json and fight_music.m4a.
Before each: lay your pictures beside approved.jpg at one size. If one is poorer, flatter, muddier or smoother, it goes back to you, not to me.
