# THE HEROES FIRST: they become the most exciting thing in the game

His words, 26 December 2026, evening: “The heroes are currently not the best drawn and coolest things in the game.  That needs to change.  I don't need their styles changed, but they just need to be the most
exciting thing in the game”. Shown all twelve side by side (docs/audit/2026-12-26/heroes-first/twelve.jpg) and asked whether ten of them may be brought up to the Demon, the Warrior first: “Not the words.  And the necro
needs a reimagining.  She doesn’t look as good as you think she does.  Sure, show me what you would do with the warrior”.

So: SAME characters, same clothes, same weapons, same brush. NEW drawing. NO burning words or signs on the weapons.

## THE LINE (the owner's newest pick; it stands above every “no black line” in these briefs)

On the evening of 26 December he was shown all twelve heroes both ways and picked: “Yeah A for the lining”. ALL HEROES HAVE THE SAME THIN DARK LINE: one dot of near-black indigo (#120f2c) round the whole
figure, INSIDE the one-dot cyan light, and where one part ends before another. It is what `src/art/anew_solid.ts` lays with `deepSeams = false`, its default (docs/art/RULEBOOK.md on main, rule 16; art/ranger_calm.ts).
One dot, never two; no second dark rim beside it; none along a fold or inside one and the same part (there a deeper tone of its own stuff); small things that belong together share one line. Cloth, hair and chains
that hang loose carry it too. Monsters, townsfolk, places, things and what flies from a blow have none. outlines.py counts it as a fault: for a hero leave its `line` out, `edge` counts as ever.

## What is wrong today (looked at in a real fight, at the phone's size)

- A hero is 58 dots high on a screen of 590, a tenth of it. Beside a boss he is lost, and half the time behind him.
- Every old hero is a repaint on the bones, lengths and pictures of the old web game (the first lines of src/art/warrior_anew.ts say so). The Demon was built large, posed like a beast about to spring, hide dark, claws
  nearly white, light in the cracks: that is why he holds up. The others stand upright, arms at the body, one even tone a plate.
- Grey violet steel on grey violet floors: only his red reads.
- A blow is a small cyan fan for two pictures of ten. The body hardly takes part, the foe only turns white for a moment, the floor does not know that anything happened.
- Nothing on them lives by itself: short scarf ends, stiff coat, no weight in the steel.

## What makes the hero the first thing one looks at (for every hero)

1. A QUARTER LARGER: his body 72 dots from sole to crown (58 today). His feet, his hit circle and his pace stay. The dots gained are used for DRAWING: they are never the old picture blown up.
2. HE IS THE CLEAREST THING ON THE SCREEN: three clear steps of light on him (nearly white, his own loud colour, deep indigo), one great light plane near the eye, one deep shadow. He stands off from a pale floor, a dark
   one and a red one. The one-dot cyan light round him stays, and inside it the one-dot dark line of all heroes (THE LINE, above).
3. A POSE WITH INTENT even when he stands still: weight on one leg, a shoulder pushed toward the eye, large near and small far, the weapon a great clean shape of its own. As a flat black shape one knows who it is.
4. CLOTH, HAIR, CHAINS HAVE A LIFE OF THEIR OWN: they lag, whip round after the blow, settle; a little wind when he stands.
5. THE BODY DOES THE HITTING: he coils before it (the time stays as it is: his pick of November), then hips, shoulder, arms, blade, one after the other; the step carries him in; he overshoots and has to catch the weight.
   One great pose at the peak that could be a poster.
6. THE BLOW HAS A BODY: a broad sweep of bright steel as thick as his chest where it is fastest, thin where it began, painted, with chips and sparks as crisp shapes thrown the way the blade went. As large as the weapon,
   not larger (what one sees is what hits: if the drawn blade reaches farther now, the reach grows with it; say by how much).
7. THE WORLD ANSWERS: the picture holds for two frames when steel meets something; the foe is shoved the way the blade went; chips of what HE is made of fly (bone, steel, wood, cloth); a small one that dies of it is
   thrown a tile or two along the blow; where the blade ends in the floor there are sparks and a pale scratch that fades. A light kick of the picture the same way, two or three dots, for the last blow of the chain only.
   Built so that every hero can use it later (one file of its own). But: a freeze, a kick and a flash do not make a dull swing good. First the pose, then the rest.
8. No knockback of the HERO, ever. No screen shaken for a plain blow. Nothing covers what the enemies announce.

## JOB A: THE WARRIOR (branch art/warrior-first, switch `heroesfirst=1`, off)

What he has picked and what stays, to the letter (docs/mockups/warrior_up/README.md, all of “His words”): the pig-faced helm (houndskull) whose slit should POP; the red coat with its pointed skirt; the dark red scarf with two
ends that fly; steel and mail, plum gloves, belt with the cyan buckle; the great sword; THE REAR STANCE (docs/ref/two_handed_stances_from_owner_2026-10-06.jpg: side on, both hands low at the right hip, the blade trailing
down and back, its point toward the floor behind him); his run as he moves today (“Just make him move like he used to.”: no high knees, the sword never up at his neck); his town stance with the sword on his back; legs of true
length, thigh and shin alike; real fists and wrists. A broad, heavy man, proud and a bit dangerous. He never drags the sword over the ground.

New: everything about how it is drawn. A build of his own at the new size, on the tool that made the Demon and the Stoker what they are (src/art/demon_solid.ts and demon_anew.ts, src/art/stoker_anew.ts, src/art/anew_solid.ts,
solid_anew.ts: choose the best of them; write a new file, do not patch warrior_anew.ts). What I see: the great left shoulder plate toward the eye, helm low behind it like a bull's head, the slit burning cyan and leaving
a short streak when he moves fast; worn bright edges, rivets, two dents; mail that shows only at the joints; the coat in long torn flaps that open round his thigh as he strides; a scarf as long as he is tall; the sword a
slab of steel, broad, with a groove and a nicked edge, its light side nearly white, as long as he is. Hands of real fingers round a long grip.

His plain chain of blows keeps its count, its times and its strength. Its pictures are new: each blow comes from where the last one ended, round the body, no blow like the one before; the last one is the greatest, and he
wrenches the blade back into his guard. (No blow of the chain is a hammer blow on the floor: that is the maul's.)

FIRST STEP, AND THEN REPORT: standing, running and the plain chain only, great sword only, all eight sides true, in the game behind the switch. Report **THE WARRIOR: FIRST LOOK** (commit message, capitals, eight lines or more) with
- `1_now_and_new.jpg`, 2556 x 1179, no buttons: left today's, right the new one, the same spot of the same level (level 4 or 2, its light as live), the same scale (three dots of his phone or more to a dot of the game): standing, in
  full run, the last blow at its peak in a crowd. Large letters NOW and NEW and nothing else written.
- `2_first_look.mp4`, 1266 x 584, 30 pictures a second, with sound, 14 to 20 seconds: the same hand, the same crowd (skeletons, one large foe), the same camera: first today's, then the new one. He never stands about but for two
  seconds at the end, where one sees him breathe and the scarf blow.
- the four single pictures behind it (stand, run, peak, from behind), cut out, one dot to a dot, as PNG.
Before you report hold him beside the Demon, the Stoker and a King's knight at one scale, enlarged four times, and at the phone's true size for one second. If he is not the first thing you look at, he is not done. Then go on, without
waiting, with the hold, the lunge, the roll, being struck and falling. Axe, hammer, the weapons' other looks, start screen and hero card only after his yes.

## JOB B: THE NECROMANCER, REIMAGINED (branch art/queen-reimagined, pictures only, nothing in the game yet)

REIMAGINE, in his own explanation of the word: “take the idea and redraw it without using the previous attack as a template”. So nothing of src/art/heroes6/necromancer_queen.ts, not a shape, not a colour list. The idea is his:
“Tall, cloak, bone headdress, scythe, and do it in the same art style as the current game.” Her nature by his picks: a cold, regal queen; she glides, barely touching the ground; the scythe is known at a glance.

What is wrong with today's: the skull sits on her like a hat and reads as a cow's; under it a pleasant woman with lipstick; a white fluffy shoulder; a straight column of upright stripes for a body; a hand like a lump on a
broomstick; a blade like a machete. No pose, no sweep, nothing to fear.

THREE FINISHED DESIGNS, each a figure of its own that shares nothing with the other two but the idea, each as good as the Demon beside her:
- A, THE DRAGON'S QUEEN: the dragon's skull is a helm and a crown in one, its brow and upper teeth above her eyes, the horns swept BACK and up in two long curves; its lower jaw is her collar. Her cloak is its wing: skin
  between long finger bones that spread when she strikes. The scythe's blade is one of its claws. Black, bone, deep wine inside the wing.
- B, THE RAVEN QUEEN: a high collar and a cloak of black feathers with a cold blue green gleam, wide on the floor behind her; behind her head a fan of long thin bones, tall and irregular (never a disc, never a halo of a saint, never
  a wheel of the sun). A slim, very tall scythe whose blade is a raven's wing in steel.
- C, THE ONE THEY CARRY: ash white and ivory silk over black, a corset of ribs, a crown grown of thin branching bone; the hem never touches the ground, because pale hands of the dead reach up from the floor and carry it as she
  goes. Long white hair. The scythe is a spine with a blade of polished bone.
For all three: tall (her body 80 dots from sole to crown, the headdress above that), a long line through the whole figure with the hip out and the chin up, one arm that commands; the cloak a great shape that sweeps and
moves as if in slow water; the scythe held low and wide so that its blade curves round her like a moon, truly gripped; A FACE (he once asked “Why doesn’t she have a face?”): pale, still, beautiful and frightening, a few large planes,
half in the shadow of the headdress, the eyes two thin cold lights; no smile, no lipstick, no doll. Never: a hat, a sheep's shoulder, upright stripes for a skirt, a bell on one leg, a bare skull for a face, crosses or signs of
any faith, a cone or a hood that ends in a point.

Report **THE QUEEN: THREE NEW** with, for each of A, B and C, cut out as PNG, one dot to a dot: from the front (three quarters), from behind (three quarters), from the side, and the great swing at its peak; and one page
`three.jpg`, 2556 x 1179, landscape, the three fronts side by side as large as they go, only the letters A, B, C written. Hold each beside the Demon and the new size of the Warrior (72 dots) before you report; draw each at least
three times over and throw the weaker ones away.

## For both

Base: main cc085e8d8452a289b5a6ef8a5fd2a9531e372d65. Read docs/art/RULEBOOK.md, docs/art/ATTACK_STANDARD.md, docs/audit/2026-12-23/HELPERS.md (branch claude/happy-shannon-jfjx0w) and the counters in docs/audit/2026-12-26/tools
(outlines.py, cut_scan.py). Everything one sees must hold up eight times enlarged AND at the phone's size. If you would not bet on his yes, draw it again. Quality before speed; but the first look comes before anything beside it.
