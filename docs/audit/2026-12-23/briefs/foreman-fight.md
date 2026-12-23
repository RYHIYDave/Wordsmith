# THE FOREMAN FIGHTS (boss of the jungle's first floor, the logging camp)

Read docs/audit/2026-12-23/HELPERS.md first, whole, from the commit your prompt names; then docs/art/RULEBOOK.md, docs/art/ATTACK_STANDARD.md and the part on bosses of
docs/gameplay/RULEBOOK.md. START THE IMPORT AT ONCE in the background; read meanwhile.

Your starting commit is the logging camp as it stands (branch art/jungle-camp-2): its people fight the forest and the hero (godot/scripts/jungle/logcamp.gd, camp_*.gd; `--camp=1
--place=logcamp`), and THE FOREMAN IS PAINTED, IN THIRTEEN POSES, AND PLAYS NOWHERE YET. The look has a clear yes. What the owner asked for: "I think we want the big bad guy to be
a dude with a big saw." His idea: a huge old logger with a saw made for TWO men. The other man is gone. His gloves are still laced round the far grip.

SEE FIRST: docs/audit/2026-12-23/jungle/foreman_look.png, foreman_poses.png, foreman_outline.png, they_fight.mp4; src/art/jungle_foreman_anew.ts (every pose is numbers: FORE), jungle_moves.ts,
tools/foreman_anew_look.ts, foreman_anew_force.ts. For how a boss is built as a file of his own beside the camp: godot/scripts/act2/ on this commit, and as the best patterns by far
the giant Rat King (`git fetch origin feat/ratking-fight`, a6ecce1ce960d3d1a5f98362323b0f361840cdb6, godot/scripts/act2/ratking_giant*.gd or as its report names them) and the salt worm
(origin/art/desert-salt-fight, c8690076324a48ac28a3dad2145983b95cf01262, godot/scripts/salt_*.gd).

YOUR FILES ARE NEW ONES (jungle/foreman*.gd, src/art/foreman_*2.ts or the like). Do not change jungle_moves.ts, tools/camp_folk*.ts, camp_ground.ts and logcamp.gd's war; a small hook in
logcamp.gd, monster.gd, monsters.gd, main.gd is right where it must be. SWITCH: JUNGLE_FOREMAN, `--foreman=1`, off (it needs `--camp=1`); his entrance FOREMAN_INTRO, `--foremanintro=1`, off.

## Four small things on the figure first
1. THE FAR GRIP: from the front the two empty sleeves read as two steel claws. They are cloth: broad, torn, limp, dull red and cream stripes instead of blue and white, hanging down and
   swinging after the blade; the two gloves side by side with their fingers round the grip. Nobody is to take them for a weapon.
2. HIS HAIR: from behind it reads as a judge's wig. Short, wet, tied back with a bit of cord, an ear seen.
3. HE WEARS THE SAME WORK GLOVES as the pair on the far grip (honey leather, laced): his end needs it (below).
4. HIS HEAD turns to the one he hits as the swing lands; at the landing at least one eye and the beard are clear of his fists.

## The fight
A clearing about as large as the other bosses' halls, at the forest's edge by the mill's stream, with SIX STANDING GIANTS in it, trees like the one that comes down in the war (logcamp.gd `fell`: its
shade two seconds, then down in 0.7), crowns above the picture's edge, their shade on the ground. None of his moves is a slam on the ground. Each has its own outline, its own pace, its own way out.
- THE CUT. He goes to one of the giants, sets the blade, and saws: three strokes, long and slow, the whole man in each, the empty gloves pulling back of themselves at the far end, dust
  pouring. The third: he tears the saw out, turns his back on it, "Timber!" (text), and it comes down where its shade has lain for two seconds. The trunk STAYS, a wall as high as the hero's
  chest; at most three lie at once (then the oldest is dragged off by creepers). STRUCK HARD WHILE HE SAWS, the blade binds in the wood: he tears at it, curses, 4 s open. That is how he is beaten.
- THE SWING. Wound so far round that the blade bends the wrong way; then once right round him, singing, the whole man after it. Safe: close at his knees, and out beyond the gloves; the
  strip between is the blow. A log in its way stops it dead with a clang, the blade shivers, 2 s open: so his own trees are the hero's cover.
- THE WHIP. He draws both grips together over his head till the blade is a hoop and hums higher and higher; lets the far one go; it lashes out in a LINE of about seven tiles, and comes round once
  more on its own swing, half as far. The line is shown as he aims, not where the hero stood long ago.
- PUSH AND DRAW. The blade flat on the ground, teeth forward: out along the floor, and home. Three times, each a little turned. THE WAY HOME is the one that hurts more (it takes the feet away).
- HIS PEOPLE: at three quarters and at a third of his life two loggers and a hound come running for the fight, never more than four beside him. The forest does not come for them here: not yet.
- HALF HIS LIFE: the forest has had enough. Creepers run in over the ground and slip into the two empty gloves. The fingers close. NOW TWO PULL. The blade stands taut across the clearing, and sweeps:
  he hauls one way, the forest the other, he is dragged as often as he drags, and what stands between is cut (the logs too, they fly in halves). Strike the creepers' end (where they
  come out of the ground, a clear place, moving) and it lets go: the blade snaps back into him, over he goes, 4 s open. After a while the forest takes hold again elsewhere.
- THE LAST FIFTH: he tears the grip out of the creepers' hold for good, breaks nothing, says nothing, and fights alone, faster, every move with a second one hard upon it.
- HIS END: he hauls at a last cut, the blade sticks, and the far gloves PULL. He looks up. The forest takes him as it took the other man: dragged into the green on his heels, ploughing two furrows,
  one hand still on the grip till the glove comes off. The saw stays stuck in the stump, ringing, slower and slower; on BOTH its grips now two empty gloves. No blood, no gore. It is the best picture of the
  fight: give it time, light, and nobody in the way.
MEASURE: 100 to 150 s for a good hand, from what has to be done, not from more life. A good hand falls at most in 1 of 6, a careless one in at least 3 of 6; no blow over 45% of a hero; six heroes, twelve
fights each hand; every warning tells the truth to half a tile, at least 0.9 s for the great ones. His life bar and his words as every boss has them.
WEIGHT: at most 45 MB held in his fight, 8 MB on disk, one byte a dot (herd_ink.gd). Force cards for every move (15 of 15 / 14 of 14), nothing through him, the blade one length always.

## The entrance (8 to 10 s, after the fight stands)
The stage: godot/scripts/boss_cine.gd; docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md and HOW_TO_DRAW.md; the newer lessons in HELPERS.md sections 7 and 8.
At the clearing's edge a tree as thick as a house, and a saw going slowly to and fro through it. We see only our side of the trunk: the far grip, two gloves on it, and nobody in them. To, and fro. The wood
groans; the tree goes over, away from the hero, across the stream; light falls into the clearing; and behind the stump, at the other end of the blade, he stands. He looks along the saw at the empty
gloves. Then at the hero. The line, as text only, with no voice: "I'm a man short." He takes the saw on his shoulder; the fight begins from that very picture. He does not strike the hero in the scene.

## The way of the work
STILLS first (one sheet jungle/foreman_fight_look.png, at the phone's size in the clearing with buttons and bars: the clearing whole; each move's great moment with its mark; the taut blade with the creepers; his end;
the four small things at two times). First line of that commit: "THE FOREMAN: STILLS". THEN GO ON WITHOUT WAITING; an answer may come while you work.
Then the fight and its film, jungle/foreman_fights.mp4 (80 to 100 s, sound, one whole fight cut only where nothing happens, a hero who moves well and strikes from the start, his end whole): "THE FOREMAN: HE FIGHTS".
Then the entrance and its film going over into the fight, jungle/foreman_arrives.mp4: "THE FOREMAN: HE ARRIVES".
Sounds: only the game's own. No paid generation. Quote nothing of the owner beyond what stands here.
