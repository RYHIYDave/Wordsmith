# THE ROLL IS FREE, AND WHAT A TALENT TURNS IT INTO (26 December 2026)

## His words, this morning
To the page of the talents' new words (a roll that waited 1.5 s, talents that made it "ready again sooner", "at most once every 4 seconds"):
“Roll has no cooldown so most of this doesn’t work”
To my first answer: “Roll is pretty short and I don’t want rolling to be faster than. Running.  Talents can change roll into something else I.e. rocket jump for the tinkerer or shadow step
for the warlock but it’s always roll to start with”
To the page with the list below: “Yes, build it (Recommended)”. So the words of the cards below are his; not one of them changes without his word.
And from 3 December: “…just put a generic roll on swipe, which you could then augment on the tree or something.  Taken point to turn the roll into lunge, that sort of thing.”

## 1. THE PLAIN ROLL, every hero's, from level 1 (roll.gd ROLL)
- NO WAIT, no charge, no ring under his feet. He rolls again as soon as he is on his feet; a swipe made during a roll is kept and done at once after it (WANT_FOR about 0.25 s).
- SHORT, AND NEVER FASTER THAN RUNNING. Measure it: whoever rolls ten times in a row, and whoever rolls and runs on at once ten times, must not be further on than whoever only runs for the same time
  (hero.gd SPEED 4.6 tiles a second; with every hero, also those who run faster or are slowed: the roll goes with his own running speed). About 2.2 to 2.6 tiles, about half a second
  from roll to roll with the getting up; at most 0.18 s after it before he can run or strike. Quick at first and slowing, as now.
- Untouchable at its beginning, at most half of the whole time from roll to roll.
- Everything else as it is: through monsters, stopped by walls, breaks off an attack, his own roll's pictures (the new six; the others their run played low until they have a roll of their own).
- What speeds waits (Frenzied, items) no longer touches it. Nothing in the game may say any more that a roll "is ready again" or waits: look through words, items, uniques, cards, lessons,
  loading lines (`git grep -n -i "roll" -- godot/scripts godot/assets/*.json` in named files), and list to me every text that is not in the table below and needs new words.
- "ROLL THROUGH A HIT" = a hit that finds him rolling (hero.gd: untouched() by the roll). It counts as a dodged hit everywhere the game knows one (kit.dodged(), uniques.dodged(): Counter Shot, Guard Up).
  One hit counts once; what a boss lays over the floor for seconds counts once per roll.

## 2. WHAT A TALENT TURNS IT INTO
The bigger one has a cooldown; WHILE IT IS NOT BACK, A SWIPE IS THE PLAIN ROLL: a hero is never without his roll. A thin cyan ring under his feet fills while the bigger one comes back, and is gone when it is.
Two of them in one tree work together, each on its own clock. Most of these moves ARE IN THE GAME, drawn in the new paint: the old swipes before swipe and hold. Take them back as they were, with their pictures,
sounds and what they leave behind; do not invent new ones.

| Hero | Card (the words are his) | Built from |
|---|---|---|
| Warrior | RUNNING THRUST. Your roll becomes a lunge: 3.5 tiles, blade first, straight through the first enemy for 120% damage. 4 second cooldown. | rollthrust, as it is, with its own wait |
| Ranger | TRAP ROLL (was Light Step). Your roll leaves a Trap where it began. It bursts for 120% damage. 3 second cooldown. | lightstep; the trap roll of before |
| | MINEFIELD. Your Trap Roll leaves 3 Traps, in a fan. | minefield, behind Trap Roll |
| | TUMBLE SHOT. You come up out of your roll shooting: a free arrow at the nearest enemy. 4 second cooldown. | rolltumble |
| | WINDRUNNER. An arrow that kills lets you shoot the next one at once. | new: no draw, about 0.12 s from kill to the next arrow if he keeps tapping; every arrow of a tap counts, once per tap |
| | EVASIVE. While you run, at least 40% dodge chance. | evasive, no roll in it any more |
| Mage | FLAME WARP. Your roll becomes a Warp: you're gone, and out again up to 6 tiles away. The ground burns along the way for 3 seconds. 5 second cooldown. | flamewarp, her Warp of before; names back to Warp |
| | STORM WARP. Your roll becomes a Warp. Lightning strikes up to 4 enemies where you come out, and applies Shock. | stormwarp |
| | FROST WARP. Your roll becomes a Warp. Enemies near where you left Freeze. Does not affect Bosses. | frostwarp |
| | WARDING WARP. Your Warp restores 25% of your Barrier. | wardingwarp (behind Frost Warp and Ice Shell, so the Warp is there) |
| | BLINK. You can Warp twice in a row. | rollblink; hang it behind Storm Warp, so that she has a Warp |
| | (any one of the three gives the Warp; two of them give one Warp that does both) | |
| Tinkerer | ROCKET JUMP. Your roll becomes a Rocket Jump: a clockwork dragon blows up under your feet, blasts everyone around you and throws you up to 6 tiles. 5 second cooldown. | rollbomb; her Blast Jump of before; what goes off is one of her clockwork dragons (big/tinkerer_dragons.gd), never a modern rocket |
| Demon | SHADOW STEP (was Hot Pursuit). Your roll becomes a Shadow Step: you tear up to 6 tiles straight through your enemies. They take 60% damage and Burn, and nothing can hurt you. 4 second cooldown, 1 second less for each one that was Burning already. | dmpursuit; his Smoke Step of before (dmstep) |
| Warlock (old saves) | the same with his Curse in place of the Burn; PHANTOM STEP by itself gives it too and leaves the decoy | rollshadow, phantomstep |
| Brawler | LIGHT FEET. Your roll becomes a Jump: up to 5 tiles, over everything. Nothing can hurt you in the air, and you land for 100% damage. 4 second cooldown. | vlightfeet; his dodging jump of before |
| | FIRE STARTER. Your first hit after a Jump is the third of a combo. | vfirestarter |
| | HANG TIME. Nothing can hurt you in your Jumping Uppercut, Leaping Spinning Kick or Jumping Knee either. | vhangtime |
| | SHOULDER ROLL. You bowl enemies over: everyone you roll through is knocked aside. Elites and Bosses stand firm. | rollshoulder: no damage, 1.2 tiles, on every plain roll |
| Necromancer | CHANGE PLACES. Your roll swaps you with a skeleton near where you roll to. Nothing can hurt you on the way. | ncswap; none near: the plain roll |
| Assassin | STRAIGHT THROUGH. Your roll becomes a dash: 5 tiles straight through your enemies, and a mark on every one of them. 4 second cooldown. | asthrough |
| | GONE. Roll through a hit, and enemies can't see you for 1.5 seconds. | asshadow |
| | FIRST CUT. Stabbing an enemy that can't see you leaves 3 marks. | asfirst (also one that has not noticed him yet) |
| | VANISH. Killing with The Last One makes you vanish: enemies can't see you for 2 seconds. Once every 5 seconds. | asvanish |
| Cannoneer | CANNONBALL (was Kickback). Your roll becomes a Cannonball: you jump 4 tiles and land belly first. Everyone near you takes 80% damage and staggers. 5 second cooldown. | cnkick; NEW PICTURES, see 4 |
| | LEAVE ONE. Your roll leaves one of your powder barrels where it began. | cnleave: it spends one of his three; none left: only the roll |
| Gladiator | SIDESTEP. Your roll becomes a sidestep: you never turn your back, and each hit you sidestep wins 9 favour. | glside, no wait |
| Cleric | PUSH THROUGH. Your roll becomes a rush behind your ward: 4 tiles, and everyone in your way takes 60% damage and is thrown aside. 4 second cooldown. | clpush |
| Gunslinger | LOAD ON THE ROLL. Your roll reloads all your shots. | ssload, no wait |

Everything else on the talents' cards stays as it is on main (big_talents.gd WORDS that do not speak of the roll: he has seen them).

## 3. "CAN'T SEE YOU" (the Assassin)
He is drawn as his own dark shape with the cyan edge alone, a little see-through; the eyes of his mask stay. Whoever was about to strike finishes the blow where he last saw him; then they stand and look about
(turn from side to side, their own standing pictures), nobody walks after him; a boss goes on with his moves at the place where he last saw him. Striking gives him away to the one he strikes, not to the others.
Nothing over heads, no letters, no signs.

## 4. THE CANNONBALL (the only new drawing)
A huge man throws himself on his enemies like a boy into a pond: two running steps, he leaps, knees and arms drawn in, gun held at his side, spreads out in the air, comes down flat on his belly; the floor
jumps, dust and stones ring out, whoever stood there staggers; he bounces once and is up on his feet. 0.55 s in the air, up again within 0.4 s. Funny and heavy at once, never a cartoon. In his own painter
(cannoneer's, the paint of 5c0771eee), all his sides; first and last picture meet his run. His pictures of that jump show him from eight sides at the phone's size before you bake.

## 5. HOW YOU KNOW IT IS RIGHT
- A strip of every move, every second picture, at the phone's size, from two sides: nothing pops, no foot slides, the plain roll's end meets the run and the strike.
- With one hand that rolls without end and never strikes: no boss may be won by it, and it must still be hit now and then (three bosses: Warden, Rat King, Drowned Eye).
- The middling hand's fights of check_boss_deadly on the same three: not harder than before.
- In a real horde (floor 2, forty round him): each bigger roll once, a picture each.
- Numbers a second of tapping against a second of tapping and rolling in turns, for every hero: rolling in between must not be the better way to do harm.
- All the switches stay: with `--swipeholdall=0` the game is as it is for everybody today. On the test page it belongs to the row "swipehold".

## 6. STEPS, each a push and a report (HELPERS.md 1), then straight on without waiting for me
1. "THE ROLL: FREE" (part 1, with a sheet: ten rolls beside ten strides, from above, with the tiles). About an hour.
2. "THE ROLL: THE OLD SIX".
3. "THE ROLL: THE NEW SIX", with the Cannonball's stills.
4. "THE ROLL: THE FILM": at most 60 s, 1266 x 584, bare, the game's own sound, true fights with true life in a horde on a new floor: first the plain roll in play (out of a blow, twice in a row), then the
   bigger ones one after another, 3 to 5 s each, the hero before, during and after it; the Rocket Jump, the Shadow Step, the Cannonball and the Jump first.
Base: the newest head of feat/join-26-dec. The portal run's helper works on the town, the join on names and floors: you will hardly meet. No paid generation. Sounds you lack: name them to me, one line each.
