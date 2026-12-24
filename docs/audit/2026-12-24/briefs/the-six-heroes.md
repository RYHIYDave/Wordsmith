# THE SIX NEW HEROES

The game has six heroes today; the owner wants twelve in his hands on Saturday 26 December. You make ONE of the six new ones (ids in file names: necromancer, assassin, cannoneer, gladiator, cleric, spellslinger): who he is to the eye, how he moves, his pages for the owner, then all his pictures for the game. Another helper (branch feat/heroes6-seats) builds the rules and the seats in the game; you never touch the game's scripts.

READ FIRST: HELPERS.md on my branch, whole, above all 9, 11, 13, 16 to 20 (it speaks of bosses; everything there about paint, one hand, thought-out moves and weight is yours too). docs/art/ATTACK_STANDARD.md. The brief of the Warrior's new moves (docs/audit/2026-12-23/briefs/warrior-moves.md, my branch) and what came of it: docs/audit/2026-12-23/heroes/ on your start. He is THE PATTERN: the owner loves his three different cuts.

## 1 The five gestures, the same for every hero

| gesture | what it is |
|---|---|
| TAP | the hero's everyday attack, thousands of times: three different pictures one after the other, never one picture repeated |
| HOLD | the hero's second attack |
| SWIPE | a plain ROLL, the same rule for all twelve: 3 tiles in 0.3 s, untouchable for the first 0.22 s. Each body does it its own way, but anybody sees at once: that was a dodge roll |
| SWIPE AND HOLD | the hero's one BIG move. The thumb stays down and aims. Either a CHARGE in three steps (0.8, 1.6, 2.4 s, each step seen and felt in the body; let go of by itself at 4 s) or a CHANNEL that pours as long as the thumb is down. Then a long wait of 15 s: it is an event |

The owner, 23 December: "I'd like swipe and hold to be in for all characters as well.  With the swipe being a generic roll".

## 2 What the owner has said about heroes (his words, they hold for yours)

- "The stances, walks, and even bulk and wireframes need to be unique to each character".
- "as big and wild and kinetic and weighty as possible.  I'd rather it be a notch too high than a notch too low." "Like the wind up and wind down are big but the actual punch is lightning quick". Of a weak blow: "Where's the action?  Where's the weight and force?"
- "Everything drawn should not just look like shapes." "It's fine, but it's just a repaint.  I'd like an updated look."
- "Can you make sure his leg ratio is correct cause it seems like all these guys have long upper legs and short legs below the knee". "why is he so bow legged". No leg opens to the side at the knee. "why is he high stepping with his knees up?"
- "too many death animations are fall to knees, then fall forward, elbows out": each hero falls his own way.
- "The shirt is clipping.  One of your most broken rules". "His arms are clipping through his smock.  Easy catch you should've made". Nothing passes through anything, in no picture from no side; hands closed round the haft with a wrist behind them.
- "I think you put things at weird angles so that the player will be able to see them clearly but it's not natural."
- "it's that every attack is a big slam on the ground": not more than ONE of all his blows ends in the floor.
- "It seems like every time we get drawings from behind the arms switch sides": eight true sides, never mirrored; a weapon stays in its hand.
- "if you're going to update the visuals of one part of something you're going to have to update all of it": what he throws, calls, leaves behind is of the same hand as he.
- Of the swamp boss drawn by another painter than the rest: "There's something off, something about the textures maybe.  He's in some weird uncanny valley like he's drawn too different than everything else".

House rules besides: a friend's own light is CYAN; pink and gold glows belong to the enemy (fire, ice, lightning and poison have their own colours, from the attack kit). No weapon dragged behind him, no weapon leaned on, nothing at or near the hips pointing at a weapon, no hands hanging low like an ape's, no arms level like a cross, no fist or staff before the face. No books, pages or letters. Original designs only: nothing out of anybody's film, game or book.

## 3 The paint, and his size

A true solid of flat pieces, one hard light from the upper left with his own shadow on him, five to seven tones a material going to violet and indigo in the dark, hardly any ink, no smooth shading: src/art/warrior_anew.ts (it paints ANY posed skeleton), anew_solid.ts, brawler_anew.ts (art/brawler-anew a09f110f3), tinkerer_anew.ts (art/tinkerer-anew 1982c6bf8). About 58 dots tall in the game (each hero's own height is in his part below), which is all the owner ever sees of him: judge him at ONE TIMES on a phone's picture (1266 x 585), on a dark floor and on a bright one. What cannot be told at one times is not there.

THE LINE-UP decides: he, at one times and at six, on one ground, beside the Warrior, the Mage, the Ranger, the Tinkerer, the Brawler and the Demon as painted anew. One hand must have drawn them all, and he must be told from every other by his OUTLINE ALONE, filled with one flat colour.

The PARKED drawings of 10 to 18 December are named in his part (git fetch that branch; look at docs/mockups/heroes6_idles/ there): the owner knew and liked the figure, but it was painted in the old way and stood in the old poses. He is to come back with AN UPDATED LOOK: bolder, plainer, one idea of light on him, nothing small stuck on. What he found fault with is in his part and must not come back.

## 4 What he counts, he wears

No bars and no numbers over the new heroes. What the player has to know (how many shots are left, how many dead stand) is seen ON THE BODY, at one times. In each part below: "HE WEARS".

## 5 Your steps

STEP 1, TONIGHT, before 09:30 UTC of 24 December: HIS PAGES, two pictures for the owner, who looks at them on a phone in the morning and says yes or no in ten seconds. docs/audit/2026-12-24/heroes6/<hero>/page_1.png and page_2.png, 2400 wide, light ground, plain words: at most twelve words under a picture, no jargon of ours (no "frame", "keys", "switch", "tile"), nothing about how it was made. Look at how the Queen of glass was drawn for him (c60d13f04eea8daabc23416dd1b1a296aaab9e52, docs/audit/2026-12-23/gqueen-fight/fight_drawn.png and _2.png): he said yes at once.
 - PAGE 1, WHO HE IS: he, large, from the front at an angle; from behind; the phone's whole picture at its true size with him in a fight on one of the new floors (not on a blank ground); the five heroes and he in a row; what he wears that counts.
 - PAGE 2, WHAT HE DOES: TAP (its three blows), HOLD, THE ROLL, SWIPE AND HOLD (the three steps of the wind-up or the channel's beginning, middle and end, then the great moment LARGE, with what it does to a crowd). Everything in the game's own view, with its light and its things, not bare bodies.
 Beside them for me: outline.png (the line-up as flat outlines), line_up.png.
 Report "<HERO>: HIS PAGES" (for the women: HER PAGES). Then GO ON at once with step 2 without waiting; if the owner wants something else, a message comes.
STEP 2: ALL HIS MOVES as poses: keys and in-betweens for the list in section 6; the greatest blow and the roll as small films from two sides, on a floor, at the true speed. Report "<HERO>: ALL HIS MOVES".
STEP 3: THE BAKE for the game: section 6 in eight sides, dungeon and town, one byte a dot; his card for the choice of heroes, his figure for the bag, his weapon (the plain one and three others with a look of their own), what he throws. Report "<HERO>: BAKED", with every list's name, its length in pictures and in seconds, the picture in which each blow lands, and where on the picture the point of the weapon (or the muzzle) is: the seats' helper builds from that table alone. At most 9 MB on disk, 14 MB held.
Then end your turn.

Work alone: no helper agents, no workflows. Push only to your branch; films stay on it. No paid generation of any kind. Only your own new files: src/art/heroes6/<hero>*.ts, tools/heroes6_<hero>*, godot/assets/heroes/<hero>_anew*, docs/audit/2026-12-24/heroes6/<hero>/. Do not merge other branches in; `git show` what you need. Commit at the end of every step and whenever an hour has gone by.

## 6 The pictures the game asks for (names of the lists)

stand (with two or three small habits now and then) · run · town_stand · town_walk · tap1, tap2, tap3 · hold (and what it needs: hold_on while it lasts, hold_end) · roll · big_in, big_1, big_2, big_3 (the hold of each step, a little alive), big_go, big_end (for a channel: big_in, big_on, big_end; a hero who walks while he aims: big_walk) · struck_f, struck_b · fall. Times: a tap's blow lands 0.10 to 0.33 s after the thumb (each part says), the whole tap is over in 0.45 to 0.75 s; the roll 0.30 s and 0.12 s to come up out of it.

# THE HEROES

## NECROMANCER (she). Branch art/hero-necromancer. Height 60 dots with her crown of bones.
THE OWNER CHOSE: a cold, regal queen; she glides, barely touching the floor; known at a glance by THE SCYTHE. "So we want her to be the a-typical summoner class. But if she has summons out doing all the damage, we need to have things for her to do with her attacks." "I like bone magic and curses".
PARKED: design/heroes6-necromancer-scythe b8c21fac4485 (the Raven Queen with a halo of bones). HIS FAULTS: "Her scythe doesn't look right as she turns". "Why doesn't she have a face?": she has a real one: pale, still, a woman's, eyes of cyan; never a skull, never a mask.
UPDATED: a gown of black feathers that comes apart into drifting feathers a hand above the floor (no feet are ever seen, nothing solid at the hem); her back very straight. SHE WEARS: the halo behind her head, five long bones like the ribs of a fan: each of her dead who stands lights ONE of them cyan.
TAP: the scythe, three reaps: low across from the right; back with the blade's outer side, turning whole on the spot; from behind her shoulder up and over, the hook coming down behind whoever stands before her and pulling. What dies by her gets up as a skeleton of hers (up to five), made of the very bones that lay there, and every one of them strikes when she strikes. Her dead are hers: pale, clean, a cyan spark in the skull, small crowns of thorn: nobody takes them for the floor's skeletons.
HOLD: the scythe's butt rings once on the floor; all her dead throw themselves at the spot and burst into splinters.
THE ROLL: she folds: the gown shuts round her like a wing, goes low along the floor in a whirl of feathers and stands her up again.
SWIPE AND HOLD, THE HARVEST (a charge): she lifts the scythe level behind her with both hands; her dead crumble one after another and their bones climb the blade, step by step, until it is longer than three men. Let go: she throws it along the aim, a wheel of bone as high as a door that mows a lane through the crowd, turns, and comes back into her open hand, cutting everything a second time. She has not moved a foot.
FALL: she sits down on nothing, as on a throne, and the feathers blow away from under her until only the crown lies there.
THREE FLAVOURS for later (talents; a small picture of each on page 2): BONES, many small dead; FLESH, they grow together into one giant; SOULS, the dead feed the scythe.

## ASSASSIN (he). Branch art/hero-assassin. Height 56 dots, narrow.
THE OWNER CHOSE: a playful killer; still, then sudden; "Fast stabs, build to a finisher"; known by THE TWIN DAGGERS. "Both daggers should be held blade down".
PARKED: design/heroes6-idle-assassin b8d628864 with the daggers' patch on audit/playthrough (docs/audit/2026-12-18/assassin-daggers/assassin-daggers.patch): the Grin, black-green and jade, a hood and a white mask with a painted smile.
UPDATED: a cloak that is black when he is still and shows a jade lining the moment he moves; everything on him narrow and long. HE WEARS: the smile: at rest a thin line; with every mark he leaves on somebody it grows wider, until at eight it goes from ear to ear (seen at one times as a white crescent that grows).
STANDS so still that only the cloak's hem moves; tips his head to one side, like a bird. No bells, no jester's cap.
TAP: stabs, the quickest hands in the game: right from above, left across, both together crossed; after each he is back in stillness for a blink. Each leaves a small jade cut on the enemy: a mark.
HOLD, THE LAST ONE: he is behind the enemy, one hand on its shoulder, and all the marks are paid at once.
THE ROLL: flat and quick, hands first, a cat's; no sound.
SWIPE AND HOLD, JUGGLING (a charge): he throws his daggers up, and more out of the cloak with every step: three, six, nine turning blades in a ring over his hands while he looks at you with his head on one side. Let go: one sweep of the arm and all of them fly in a fan along the aim and stick in whomever they meet. A snap of the fingers: they tear loose and come back to him through everything between.
FALL: he bows, deep, one arm wide, and does not come up again; the mask rolls away, smiling.
FLAVOURS: VENOM; SHADOW (gone for a moment after the roll); KNIVES (more of them, thrown).

## CANNONEER (he). Branch art/hero-cannoneer. Height 62 dots, and by far the WIDEST of the twelve.
THE OWNER CHOSE: a gruff, loud dockhand; heavy but quick; known by HIS SHEER SIZE. "Bigger, shaped like a power lifter." "Like not some weird giant, but a guy that looks like he carries barrels of gunpowder all day". "Like just a massive dude". "tap is a slow cannon shot, that's understood.  I like the idea of putting down powder kegs that explode after a few seconds."
PARKED: design/heroes6-cannoneer-bigger b9fd5be05bcd (red head-cloth, striped shirt, beard, a cannon carried like a tool). HIS FAULTS: the shirt clipping; "His ass is huge"; "why is there a giant lump on the back of his shoulders?"; "still looks like a freak". A real heavy strong man: thick neck, sloping shoulders, a deep chest over a big hard belly, thick forearms, legs like bollards, all in a man's proportions.
UPDATED: the cannon is the outline: a ship's gun sawn short, black iron and worn brass, with rope wound where his hands go; it weighs what it weighs: he leans back against it. HE WEARS: three small powder kegs strapped on his back: each he puts down is gone from there until it comes back.
TAP: the shot: hip and shoulder behind it, his whole body goes back a step with the kick and comes forward again; smoke in torn flat pieces, never popcorn. Three pictures: from the right, from the left, from the chest with both arms.
HOLD: he slaps a keg down as a man sets down a beer barrel, its fuse spitting; it goes up after three seconds, or at once when a shot meets it.
THE ROLL: a massive man over one shoulder with the cannon hugged to his chest; the floor jumps where he comes over.
SWIPE AND HOLD, THE BIG ONE (a charge): the butt of the gun stamped on the floor, a ball rammed down with his whole weight, step by step a second and a third, the fuse spitting longer; the aim is a ring far out. Let go: the shot lifts him off his feet and throws him backwards; where it lands a quarter of the screen goes up, and every keg in it with it.
FALL: he sits down like a wall coming down, looks at the cannon, pats it, and tips over sideways.
FLAVOURS: POWDER (kegs); IRON (the gun as a club, up close); SHOT (chains, grape, fire).

## GLADIATOR (he). Branch art/hero-gladiator. Height 60 dots with his crest.
THE OWNER CHOSE: a proud crowd-pleaser; a showman's footwork; known by THE CRESTED HELM. "Crowds favor sounds awesome, I want him to be built around picking sword and shield, single sword, or dual wield swords."
PARKED: design/heroes6-gladiator-arms 03507f3dc40a (the Champion: red crest, bronze, a red round shield with a griffin, a short broad sword); the owner said yes to his standing, his running and his first stab: look at them and keep what made them good. EARLIER FAULTS: "His arm rotates weirdly in the idle pose, his sword waggles way too much when running.  I don't like how the shield is just plastered on his hand": the shield sits on the forearm, strapped, with weight.
UPDATED: one arm bare and scarred, one in bands of bronze; sand on him to the knee. HE WEARS: the crest: as the crowd warms to him a thin cyan fire runs up the hairs from its root to its tip; full, the whole crest burns.
TAP: stab from behind the shield; the shield's edge across the face; the sword round his whole body and out, after which he LOOKS at the crowd for a blink.
HOLD, THE FINISH: takes whatever favour he has; the more, the greater. At full: everybody near him is thrown up by the shield, he turns once under them with the blade out, and stands still with his arm raised while they come down round him. No slam.
THE ROLL: over the shield's back, up with both arms wide for a blink.
SWIPE AND HOLD, THE DISCUS (a charge): the shield, wound up as an old discus thrower does it: one turn, two, three, each lower and wider, sand flying out of his heels. Let go: it flies along the aim, strikes and leaps from one to the next, three, five, eight of them, and comes back; he catches it on his arm without looking.
FALL: on one knee, helmet off, the crest goes out; he raises one finger for the crowd's mercy and lies down on his shield.
FLAVOURS, his own three: SWORD AND SHIELD, ONE SWORD (longer, harder), TWO SWORDS (twice as quick): show him with each on page 2.

## CLERIC (she; called Templar in old papers). Branch art/hero-cleric. Height 57 dots, broad and planted.
THE OWNER CHOSE: a zealous crusader; slow, planted and sure; known by THE CENSER ON ITS CHAIN. "Definitely elemental melee.  So I think the flail needs to be the focus.  And the ward shield." "It either needs to be on her forearm like a regular shield would be, or projecting from her outstretched hand".
PARKED: design/heroes6-templar-boots eb99ae8dfc8b (the Chain Matron: a heavy woman in a grey-blue habit, white band at the brow, bare forearms, an iron censer on a chain, a tall pane of light); the owner said yes to her standing and running. HIS FAULTS: boots through the skirt; and her first blow was sent back hard as weak and lifeless: "Where's the action?  Where's the weight and force?" This is where you win or lose her: iron the weight of a child on three arm-lengths of chain, and a woman who throws her whole body against it.
UPDATED: the chain wound round her forearm to the elbow; the censer a small iron house with coals in it, smoke behind it that stays in the air as the line it has drawn. SHE WEARS: the coals: the longer she fights, the brighter, and their colour is her element (fire, frost, lightning; without one, cyan).
TAP: three swings that never stop the iron: round and across at the chain's whole length; caught on the elbow and sent back the other way, low, at the knees; round the back of the neck and out straight like a spear. Coals fly off at each stop.
HOLD, THE WARD: the free hand thrown out and a tall pane of pale light stands before it; what strikes it cracks it and stays in it as light. Let go: the pane goes out over them as splinters with everything it took.
THE ROLL: heavy, over one shoulder, chain gathered to her chest; up on one knee behind it.
SWIPE AND HOLD, JUDGEMENT (a charge): feet planted wide, she lets out chain: the censer goes round over her head, with each step a circle wider, faster, brighter, the smoke a roof over everybody. Let go: at the end of the third circle the whole weight goes out along the aim and comes down there (her ONE blow into the floor), and a wall of fire walks on from it down the hall.
FALL: she plants her feet, wraps the chain once round her fist, and dies standing; the head goes down last.
FLAVOURS: EMBER, FROST, STORM.

## THE GUNSLINGER (he; his name in the game is Spellslinger, his id `spellslinger`). Branch art/hero-spellslinger. Height 60 dots with his hat, long and thin.
THE OWNER CHOSE: a drawling outlaw sage; "Ooooo a gunslingers dance" (spins, slides, shots between steps: a way of moving, nothing of any book's or film's man); six spell-shots, then reload; known by THE TWIN BONE WANDS. "The gunslinger is good." "Wands should look like bone".
PARKED: design/heroes6-moves-spellslinger 49fc64c6c248 (a flat black hat, long white hair and moustache, a bone-white mantle, a long dusk-blue coat); the owner said yes to his first shot: look at it. FAULTS: "His arms are clipping through his smock"; "His right hand pistol sticks out to the side instead of forward at the beginning and end".
UPDATED: the coat's tails are half his outline and are never still; the wands are long bones, bleached, with a bowl of light at the end, no triggers, no barrels. HE WEARS: six small lights in the band of his hat: one goes out with every shot, all six come back when he reloads.
TAP: left, right, left: from the hip and the shoulder by turns (never both arms the same), the spare hand already where the next shot comes from; the coat comes round after. After the sixth: both wands spun once round the fingers, crossed, and a ring of sparks goes out from him.
HOLD, FAN: all the shots he has left at once, the free hand beating the wand like a drum.
THE ROLL: over one shoulder, one hand on his hat, and up with the wands already out.
SWIPE AND HOLD, THE DANCE (a channel, up to 3 s): he goes through them turning, both wands speaking on every step, front, back, under the arm, over the shoulder, the coat a wheel; the thumb leads him where he dances. Let go: he stops dead, arms crossed, smoke going up from both, and the hat's six lights come on one by one.
FALL: he sits down against nothing, pushes the hat over his eyes and does not move again.
FLAVOURS: RICOCHET; DEADEYE (one slow, terrible shot); HEXES (fire, frost, lightning in the bullets).
