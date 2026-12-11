# Swipe+hold as its own move, a plain roll on the swipe from level 1

The queue card "Swipe+hold as its own move, a plain roll on swipe from level 1". His words, 3 Dec 2026:

> “I like the idea of items also changing taps or holds.  I also want to visit the idea of swipe+hold, if that even possible.  Then you could have swipe+hold be another move and just put a generic roll on swipe, which you could then augment on the tree or something.  Taken point to turn the roll into lunge, that sort of thing.  That would also give the player swipe from level 1.  Which is a plus.”

(Items changing taps and holds is the rings' work, on its own branch. This is the rest.)

Built on `build/swipe-hold`, in the Godot game, behind a switch that is OFF: `swipe_hold.gd` `on`, and `--swipehold=1` for a
run. Nothing changes with it off. He tries it on his phone before anything goes in.

## 1. Can swipe+hold be told apart? Yes, on a phone, a controller and keys

What the game reads today (`touch.gd`, in game pixels, two screen pixels each):

| Gesture | Today's rule |
| --- | --- |
| TAP | lifted within 300 ms, moved under 10 |
| HOLD | kept down 250 ms having moved under 18, or 300 ms at all |
| SWIPE | moved 18 within 300 ms, lifted within 300 ms |

A swipe is told by how far the thumb goes, quickly; a hold by the thumb staying put. A swipe+hold is a swipe whose thumb then
stays put. The two clocks never overlap: once a thumb has swiped it can no longer become a hold, and only then do we watch it rest.

**The new rule, on a phone (two thumbs: AUTO AIM, WHERE YOU TAP, THE WAY YOU FACE):**

| Gesture | Rule | What it does |
| --- | --- | --- |
| TAP | lifted within 300 ms, moved under 10 (as now; a thumb kept still 250 ms is already a hold, so in practice within 250 ms) | the tap attack |
| HOLD | kept down 250 ms having moved under 18 (as now); never once it has swiped | the hold attack |
| SWIPE | moved 18 within 300 ms of landing, lifted before it rests 150 ms | THE ROLL, as it is lifted |
| SWIPE+HOLD | moved 18 within 300 ms of landing, then kept down and resting for 150 ms | THE SWIPE MOVE, at once, the way swiped; lifting it after does nothing |

- A thumb "rests" while it has gone no more than 1.5 game pixels in the last 50 ms: a tremble of a pixel or two rests; the slow
  tail of a swipe is still moving, so the clock starts only once the thumb has really stopped.
- A long swipe still moving when it is lifted is a roll, however long it took.
- A slow drag (18 reached after 300 ms) is a hold, as today.
- What it costs: a swipe+hold comes about 0.2 s after the thumb stops (150 ms of rest, read from when the last 50 ms have been still). A roll is no slower than today's swipe (both go on the lift).
- Where it could be misread: a player who swipes and then leaves the thumb on the glass without meaning to (a lazy lift longer
  than 150 ms). The check tries lifts up to 120 ms after the thumb stops and every one is a roll. If his thumb is slower than that
  on his phone, REST_MS goes up; that is one number in `swipe_hold.gd`.

**ONE HAND** (one thumb: kept down it is the stick). Here a thumb that swipes and stays down cannot be told from a thumb starting
to walk: they are the same movement. So in ONE HAND: a swipe is the roll; **a tap within 350 ms after a swipe is the swipe move**,
the way that swipe went (a quick "swipe, tap"). A tap later is the slow attack, as now. A thumb kept down after a swipe is the
stick, as now.

**A controller's A, and the Space key.** There is no swipe on a button, so the button is held instead, the same idea:

| Press | Rule | What it does |
| --- | --- | --- |
| A short press | let go within 0.2 s | THE ROLL, as it is let go |
| A held press | still down at 0.2 s | THE SWIPE MOVE, at 0.2 s |

A tap of a button is 0.05 to 0.12 s, so the roll comes that much after the press, as the phone's comes on the lift. If he would
rather the roll go off the moment A goes down, the swipe move goes on a button of its own (LB, Shift) instead; that is a small
change, and I have not made it.

The thresholds are in `godot/scripts/swipe_hold.gd`: `REST_PX` 1.5 over `REST_WINDOW` 50 ms, `REST_MS` 150, `ONE_HAND_TAP` 350, `PRESS_HOLD` 0.2.

## 2. What each class's swipe skill becomes: its swipe+hold move

Every class's swipe move moves to swipe+hold whole: its numbers, its words, its talents, its pictures, its wait. It still opens
at level 5, as the rulebook has it.

| Class | Swipe today | Swipe+hold (switch on) |
| --- | --- | --- |
| Warrior, greatsword | the Lunge (a dive up to 6 tiles, a blow where he lands) | the Lunge |
| Warrior, battle axe | the Leaping Chop | the Leaping Chop |
| Warrior, warhammer | the Shoulder Charge | the Shoulder Charge |
| Ranger | the Trap (a roll that leaves a trap) | the Trap |
| Mage | the Warp | the Warp |
| Warlock | the Smoke Step (the demon's own step in Demon Form) | the Smoke Step |
| Tinkerer | the Blast Jump | the Blast Jump |
| Brawler | the Jump (a globe lit: the flying blow) | the Jump |

The HUD's button for it says SWIPE+HOLD, HOLD A or HOLD SPACE in place of SWIPE, A or SPACE.

## 3. The plain roll, everyone's, from level 1

| | |
| --- | --- |
| Distance | 3 tiles (the Ranger's trap roll is 3.4; the swipe moves 6), quick at first and slowing, stopped by a wall, through monsters |
| Time | 0.3 s |
| Untouchable | its first 0.22 s (the last 0.08 s can be hit: a roll is not a free pass) |
| Wait | 1.5 s from when it began, one charge; quicker with what speeds every wait (the Frenzied word) |
| Cost | no mana; no words (it has no slots) |
| Breaks off | an attack being made, as the swipe moves do; not in the air or mid-dodge |
| Way | the way swiped; on keys or a controller, the way he goes, else (keys) toward the pointer, else where he faces |
| A swipe made just before it is ready | kept 0.15 s and made the moment it can be |

Its look, made in code, OFF until he has seen it: his own run played fast, low to the floor, three fading cyan after-images behind
him, a scuff of dust where it begins and ends. The Ranger rolls in his own roll's painted pictures. While it waits, a thin cyan ring
under his feet fills round, and is gone once it is ready. (Only the Ranger has painted roll pictures; the art side could paint a
roll for each hero later, as files.)

## 4. The trees: one stone in each that turns the roll into another move

Each is a small stone on a short twig off the first talent of one of its paths, leading nowhere, as the attack swaps are (his
word of 22 Nov 2026), so it can be the first point at level 5, or left. Each does something new, never a number.

| Class | Stone | Hangs off | What the roll becomes |
| --- | --- | --- | --- |
| Warrior | RUNNING THRUST | Thick Skin (Iron: any weapon) | **the lunge**: he springs 3.5 tiles blade first, quicker, and runs the first enemy in his way through for 120% of his tap's damage, stopping there |
| Ranger | TUMBLE SHOT | Fleet | coming up out of the roll he looses a tap arrow at the nearest enemy within 8 tiles |
| Mage | BLINK | Charged | no roll: she vanishes and appears 3.5 tiles on at once, a cyan ring where she left and where she comes; untouchable 0.25 s |
| Warlock | SHADOW ROLL | Branded | every enemy he rolls through is Cursed |
| Tinkerer | PARTING GIFT | Bombs Away | a bomb left where the roll began, bursting 0.7 s later within 1.6 tiles for 100% of her tap's damage |
| Brawler | SHOULDER ROLL | Light Feet | every enemy he rolls through takes 40% of his tap's damage, is knocked 1.2 tiles aside and Staggered (a boss is only hit) |

The Warrior's is called Running Thrust and not Lunge because his swipe move is already called the Lunge (Drilled Lunge and
Footwork in his tree speak of it). If he would rather the new one be the Lunge, the dive becomes the Leap (its name in the
first game's code).

## 5. The rulebook: the change to put to him (NOT made)

His gameplay rulebook changes only with his yes. With his yes after trying it, these would change:

In **Fights, The first levels (since Version 19.5)**, in place of “A new hero has the tap attack alone; tap and hold opens at
level 2 and the swipe at level 5”:

> A new hero has the tap attack and a plain roll on the swipe; tap and hold opens at level 2, and swipe and hold, the class's own
> swipe move, at level 5 (his words of 3 Dec 2026: “Then you could have swipe+hold be another move and just put a generic roll on
> swipe, which you could then augment on the tree or something.  Taken point to turn the roll into lunge, that sort of thing.
> That would also give the player swipe from level 1.  Which is a plus.”). The roll: 3 tiles in 0.3 s, untouchable for its first
> 0.22 s, ready again after 1.5 s. On a controller and the keys, the dodge button let go quickly is the roll, held the swipe move.

In **Builds**, a new point after “A small talent tree where every pick counts”:

> - **The roll is the tree's to turn.** One talent in each tree, a small stone off one of its paths, turns the roll into
>   another move: the Warrior's Running Thrust (a lunge), the Ranger's Tumble Shot, the Mage's Blink, the Warlock's Shadow Roll,
>   the Tinkerer's Parting Gift, the Brawler's Shoulder Roll.

In the **numbers table**, the row “The moves open | tap at level 1, tap and hold at 2, the swipe at 5” becomes:

> | The moves open | tap and the roll (swipe) at level 1, tap and hold at 2, swipe and hold at 5 | `MOVE_OPENS`, `swipe_hold.gd` |

and a row is added:

> | The roll | 3 tiles in 0.3 s, untouchable 0.22 s, ready again after 1.5 s; swipe+hold after 150 ms still | `roll.gd ROLL`, `swipe_hold.gd` |

## 6. What is open for him

- Whether it feels right on his phone (above all REST_MS, 150 ms).
- The pictures (pictures first): the roll, each class's swipe+hold move, the turned rolls, the gesture page.
- The roll has no mark on the HUD; its wait is the ring under his feet. The first dungeon's guide says nothing of it yet.
- The Ranger's Evasive and Windrunner still speak of his Trap's roll, not the plain one.

## 7. Where it is in the code

- `godot/scripts/swipe_hold.gd`: the switch and thresholds; `Press`, a button told apart by how long it is held.
- `godot/scripts/roll.gd`: the roll, the turned rolls, their look.
- `godot/scripts/touch.gd`: the swipe, its rest, the swipe+hold; ONE HAND's swipe-tap; `fake_now` for the check.
- `godot/scripts/pad.gd`: A; `godot/scripts/hero.gd`: Space, the roll stepped before his moves, its pictures (`_show_roll`).
- `godot/scripts/heroes/kit.gd` `roll_busy`, `roll_breaks` (the Brawler's own in `brawler.gd`).
- `godot/scripts/talents.gd` `ROLL_TWIGS`; `godot/scripts/hud.gd` the button's words.
- The check: `godot/scripts/check_swipehold.gd`, `--only=swipehold`; its pictures, `--only=swipeholdfilm`.
- HIS TRY SWITCH (his pick, 11 Dec 2026: "Yes, add a try switch (Recommended)"): a row in the pause panel, `TRY: SWIPE+HOLD  OFF`
  or `ON` (`minimap.gd`), over the ATTACKS row, with a finger, a mouse or a controller. Tapped, it turns at once (`main.gd`
  `flip_swipehold`): the gesture, A and Space, the roll, the stones in the trees, the HUD's and the guide's words, the pause panel's
  table (ROLL swipe, EVADE swipe + hold) and the fight guide's thumb (a flick, then kept down, the hold's ring filling round it:
  `touch.gd` `_ghost` "flickhold"). Kept with the device in `user://touch.cfg` beside the ATTACKS switch; OFF as it comes;
  `--swipehold=0/1` over it; a check run (`--shots`) is not held to what is kept.
- A STONE TAKEN, THE SWITCH TURNED OFF: it sleeps (`talents.gd` `asleep`): kept in his list, out of the tree, doing nothing, its
  point not counted and free to spend meanwhile, nothing hanging on it. On again it is back if a point is still free for it (`clean`
  takes it last), else it goes and the point stays where he put it. No point is ever lost.
- Its check: `--only=swipetry --phone=1266x585 --touch=1`; pictures `try_pause_off.png`, `try_pause_on.png`,
  `try_guide_thumb_a/b/c.png`.
