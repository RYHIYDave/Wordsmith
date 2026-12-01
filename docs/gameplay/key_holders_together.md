# Floor 5: both keybearers at the temple door, the fight's rules

The Design lane's answer to the card `place-a-fight-with-both-key-holders-at-floor-5s-gate`, 1 Dec 2026. It settles every
item of the Story lane's list "For Design to settle" in `docs/story/key_holders_at_the_gate.md` (branch
`story/place-a-fight-with-both-key-holders-at-floor-5s-gate`, commit 96db8d49), which this branch carries with it. Read that
doc for the why, the lines and the pictures. This one is the numbers and the rules. Nothing here is in the game. The game is
the Godot game (`godot/`), read at `main` ecb4f773.

His words, from the queue's drop box, 30 Nov 2026, 12:10 (his clock): “I want to fight both of the key holders outside of the
cultist chained gate in floor 5.”

Each rule below is marked AS TODAY (the game already does it), STORY (the Story lane's plan, kept), or SET HERE (Design's).
How each was checked is said beside it. Nothing is left for him to choose here. His one choice is the Story lane's (the four
lines), asked with the picture.

## The short of it

| | The rule | Why |
|---|---|---|
| Their numbers | As today: the Knife 312 life, blows 15.0 to 22.6; the Flame 260 life, blows 16.9 to 24.4. Nothing eased, nothing raised. | Together they are 572 life, about as much fight as either of today's two fights with its own pack (557 and 430), and they hit less hard than either pack did. |
| The one left | Quickens: his waits between moves and his moves' cooldowns run 1.35 times as fast. Life, blows and pace as they were. | The end of the fight does not go slack, and it never gets harder than the two together. |
| Where they stand | The Knife at (122.5, 116.5), 7 tiles before the door. The Flame at (125.5, 114.5), 4 tiles before it. Both facing west, the way he comes. | Either side of the line to the door's middle, the Knife forward. The ground is room enough for both. |
| The ground | Room 10's cave as it is, barrels, urn and rocks kept. | Nothing new drawn. The Knife's leap carries him 90% of its way here (82% in room 16). |
| Room 10's five shades | Taken off the floor. | The meeting is the two of them alone. |
| Room 9's three packs | Stay as they are. | No tile of room 9 is within the meeting's reach. The nearest of them is 14.9 tiles from the Knife. |
| The meeting | Both wake together when he comes within 9 tiles of either (in sight), or when a blow of his lands on either. They wait unharmed for 3.2 seconds while their lines are said, then fight. | The game's own wake distance and a boss's own wait. |
| If he backs off | They follow, as every awake monster does. | The fight moves with him. The Flame is slow, so backing off splits them for a while: a fair reward for moving well. |
| If he falls | The two still standing go back to their spots and wait again. The meeting happens again when he comes back. | As a boss says his line again after a fall. |
| Room 16 | Keeps its two chests and its five dagger cultists. | Still a side room worth going into. |
| The keys | Fall as today: beside him, or at his feet where beside him is no floor. | Every place a key can land on this ground can be walked to. Checked: 7,008 landings, none out of reach. |

## a. Today (the code at main ecb4f773)

Read in `godot/scripts/keybearers.gd`, `temple.gd`, `doors.gd`, `monster.gd`, `monsters.gd`, `main.gd` and `loot.gd`, and in
`godot/assets/floor5/layout.json` and `monsters.json`. The places were worked from the layout's own grids with a small script
(the walk grid, the tiles, the props, the rooms, the packs).

### The two

| | The Keybearer of the Knife (`keyblade`) | The Keybearer of the Flame (`keyflame`) |
|---|---|---|
| Where | (66.5, 139.5), room 16, a treasure room off room 7, between its two chests. 67.4 tiles from the door's middle as the crow flies. | (120.5, 117.5), room 10, 9.2 tiles from the door's middle. |
| With him | Five blue Flame Dagger Cultists (pack 27): 49 life each, blows 11.3 to 16.9, Flame on them. | Five Shades (pack 20): 34 life each, blows 7.5 to 13.2. |
| Life | 312 | 260 |
| His blow (one roll) | 15.0 to 22.6 | 16.9 to 24.4 |
| Pace | 3.224 tiles a second; comes as near as 1.4 tiles | 1.4 tiles a second; comes no nearer than 5 tiles |
| Moves | The stab: four stabs, each 0.45 of his blow, within 2.4 tiles; 2.7 s long, then a wait of about 0.5 s. The throw: 3 to 9 tiles, his whole blow, every 4.5 s. The leap: 1.8 to 4.5 tiles, 1.4 of his blow, every 6 s, carried on as far as 3.4 tiles. | The great sigil: within 8 tiles, 1.2 of his blow, 2.5 tiles round, 1.04 s from its ring to its eruption, then the floor burns 3 s (0.18 of his blow each half second). The fan: three balls 22 degrees apart, 1.25 of his blow each, within 9 tiles, every 4 s. The ring of fire: within 3.5 tiles, 1.5 of his blow, out to 5 tiles, every 8 s, its reach marked 1.3 s first. |
| Wakes | At 9 tiles with him in sight (`Monster.AGGRO`). He has no pack (`packId` -4), so nothing wakes with him. | The same (`packId` -5). |
| Gives | 120 experience; as an elite, 8 to 16 gold times the floor's level and a piece of gear 3 times in 4; his key. | The same. |
| Once awake | Follows him anywhere (keybearers.gd `Bearer.step`: no going back). | The same. |

No words on either, so no Frenzied. A fallen hero is set back where he came in, and every monster after him goes to sleep
where it stands, with the life it has (`hero.gd _back`).

### Today's two fights, one by one

- THE KNIFE'S: the Knife and five daggers in a room 9 by 7 with two chests. 557 life in all (312 + 5 x 49). The daggers'
  frenzy is four stabs of 0.45 each, about every 4.3 s: about 6 a second each if he stands in reach of all five.
- THE FLAME'S: the Flame and five shades. 430 life in all (260 + 5 x 34). A shade's rake is about every 2.1 s: about 5 a
  second each.

### The Fleshmancer, just after (room 12, behind the door and room 11)

5,577 life (`monsters.json`), blows 44.7 to 63.2. His shards are 0.42 of his blow each (about 19 to 27), his rings of hands
0.9 (40 to 57), his fire 0.5 every 0.22 s while it is on him (22 to 32 a bite), his eruption his whole blow. Below half his
life his waits run 1.35 times as fast (`fleshmancer.gd HURRY`).

### The hero who reaches the door

Worked from every floor's `monsters.json` (experience) and `loot.gd xp_to_next` (3 x (45 + 33L + 9L²)). A hero who kills
everything on floors 1 to 4 comes to floor 5 at level 8.7, and to the door at level 9.8 (floor 5's side rooms and rooms 1 to
10 killed too). Killing four in five, 8.0 and 9.0; three in five, 7.1 and 8.0. So: level 8 to 10.

Life before gear (`loot.gd`: 60, 12 a level, 3 for each point of Strength; each class's starting points in
`assets/heroes/clips.json`; every level's 5 points put in the class's own attribute):

| Level | Warrior | Ranger | Mage |
|---|---|---|---|
| 8 | 291 | 168 | 162 |
| 9 | 318 | 180 | 174 |
| 10 | 345 | 192 | 186 |

What he hits for: the damage check of 22 Nov 2026 (`docs/reports/damage_check_2026-11-22.md`), early on (level 10, a floor 5
weapon and nothing else): 17 to 30 a second with no word, up to 82 with a word in front and one behind.

## b. The new rule

All of it with the switch `KEY_HOLDERS_AT_GATE` on, in story mode, on floor 5 only. With the switch off, all is as today.
On an endless level, as today: no keybearers and the door open (main.gd, temple.gd `open_now`), switch on or off.

### 1. Their numbers, together: as today

AS TODAY: the Knife 312 life, blows 15.0 to 22.6; the Flame 260 life, blows 16.9 to 24.4. Their moves, their paces, their
reaches, their waits and their cooldowns as `keybearers.gd` has them.

Why nothing is eased, worked by hand from the moves' lengths, waits and blows above (each figure the most he could take if he
stood still in every blow; he is not meant to):

| | Life to get through | Most a second, standing in everything |
|---|---|---|
| Today: the Knife and five daggers | 557 | about 40 (the Knife 10, the daggers 30), while the daggers live |
| Today: the Flame and five shades | 430 | about 34 (the Flame 9, the shades 25), while the shades live |
| The two together | 572 | about 20 (the Knife's stabs 10, the Flame's sigils and fans 10) |
| The one left, quickened (below) | 312 or 260 | about 11 |
| The Fleshmancer | 5,577 | his rings alone 40 to 57 a blow |

So the pair is about as much life as either of today's fights, and hits less hard each second than either. What makes it
harder than the Flame's fight today is that it lasts longer with the Knife in it: 572 life at 17 to 82 a second is 7 to 34
seconds of his blows, more with the dodging. Every move of theirs is seen coming (the sigil's ring 1.04 s, the fan held from
0.45 s, the ring's reach marked 1.3 s, the leap's rearing 0.5 s, the knife held back from 0.42 s), so it is a fight won by
moving, as his rule for bosses has it. Their biggest blows (the ring of fire 25 to 37, the leap 21 to 32) are smaller than
the Fleshmancer's rings: a step toward him, not a wall before him.

For every class: a Mage or Ranger at level 9 (174 to 180 life, three flasks of 45%) can take about five of their biggest
blows before a flask; she can outrun the Knife (the hero walks 4.6 tiles a second, the Knife 3.2) and stay off the Flame. A
Warrior (318) can stand on the Knife and kill him in 4 to 18 seconds of blows, stepping out of the sigils. The Warlock, the
Tinkerer and the Brawler come between the two.

Their experience and loot are as today (see c).

### 2. The one left: quickens

SET HERE. When the first falls, the one left says "One chain still holds." (STORY) and from then on his waits between moves
and his moves' cooldowns run 1.35 times as fast. His moves themselves, his pace, his life and his blows are as they were.

- 1.35 is the floor's own number: the Fleshmancer's waits below half his life (`fleshmancer.gd HURRY.by`).
- What it does: the Knife's throw comes every 3.3 s (4.5 today), his leap every 4.4 s (6); the Flame's fan every 3.0 s (4),
  his ring every 5.9 s (8). His stab and his sigil are mostly their own length, so they come only a little sooner.
- His pace is not quickened: each one's walk is painted for its pace (keybearers.gd `GAIT`), and a quicker pace would slide
  his feet.
- Why: the rulebook's bosses get harder phase by phase, with more coming at him. Here the second part of the fight is one
  man, so it would go slack. Quickened, the one left is harder than he is alone today (the Flame about 11 a second against
  9, the Knife up close 11 against 10, and his throws and leaps a third more often) and still less than the two together
  (about 20).
- After a fall, the one left stays quickened.

### 3. Where they stand, and the ground

SET HERE.

- THE KNIFE at (122.5, 116.5). THE FLAME at (125.5, 114.5). Both facing west, (-1, 0), the way he comes. The door's middle is
  (129.5, 115.5): the Knife 7.07 tiles from it, the Flame 4.12, 3.61 tiles apart, one either side of the line to the door's
  middle (y 115.5), the Knife forward, as the Story lane put them. On the screen they stand side by side, the Knife nearer
  him, the Flame nearer the door.
- Both tiles are open floor. Nothing solid is beside the Flame. A loose rock touches the Knife's tile corner to his south-east,
  behind him; his body (0.4 round) is 0.71 tiles from it.
- THE GROUND, as it is (layout.json, checked tile by tile): room 10's cave, open floor from x 116 to 125 and y 111 to 122,
  open west into room 9's cave (x 113 to 115, y 112 to 120), and the door's own way, three tiles wide and three deep (x 126
  to 128, y 114 to 116), walled north and south. Loose rocks stand at (119, 113), (122, 113), (124, 113), (123, 117),
  (119, 121) and (122, 121); barrels and an urn at (124, 119), (125, 119), (125, 120), (123, 123), (124, 123) and (125, 123);
  a rock at (125, 111) and (116, 123). The middle band, y 114 to 116, is open floor all the way from x 108 to the door.
- ROOM ENOUGH: yes. 146 tiles of open floor on the ground (x 113 to 128, y 111 to 122), against room 16's 57. The barrels
  and the urn stay: they stand in the corner, out of the way to the door, and are broken as barrels are.
- THE KNIFE'S LEAP THERE (checked: 100,000 leaps worked by the game's own sum, keybearers.gd `_carry`, from a random place to
  a hero 1.8 to 4.5 tiles off, both on open floor): on this ground he is carried 90.5% of the way he means to go, and 0.7% of
  leaps go nowhere. In room 16 today, 81.8% and 1.3%. Along the middle band, every leap goes its whole way. What is lost is
  a leap across one of the six loose rocks, where he comes down at the rock. No change to the leap is needed for this fight.
- THE FLAME'S DISTANCE: he stands off at 5 tiles and casts from 8 and 9, so he needs about 9 tiles of floor before him: the
  ground is 13 tiles from the door's way to room 9's edge along the middle band, and open behind it.

### 4. Who else is there

- ROOM 10'S FIVE SHADES (pack 20, at x 118.5 to 120.5, y 114.5 to 117.5): SET HERE, taken off the floor. They stand where
  the Knife now stands. With them gone the meeting is the two of them alone (the Story lane's lean), and the fight's numbers
  above hold. Floor 5 loses 50 experience (10 each) and five kills toward a flask.
- ROOM 9'S THREE PACKS (the high priest and four cultists, pack 17; five skeletons, pack 18; five skeletons, pack 19): SET
  HERE, they stay as they are. Room 9 is gated: he comes into it by its lever's gate at x 96, and from there its packs are 3
  to 14 tiles off, so he meets them first, always. Their nearest, a skeleton at (108.5, 111.5), is 14.9 tiles from the
  Knife and 17.3 from the Flame. No tile of room 9 (x 97 to 112) is within 9 tiles of either (checked tile by tile), so the
  meeting cannot begin while he is in room 9. The meeting wakes the two alone: neither has a pack, and nothing else wakes
  with them (monsters.gd `wake`). If he runs from room 9's packs into the ground, they come with him: that is his doing.
- ROOM 11 (behind the door): as today. The door is wall to everything until it opens.

### 5. The meeting: the wake, and the wait

SET HERE, the numbers the game's own.

- BEFORE IT, both stand asleep on their spots and wait (monster.gd `waits`): turned to him when he is in sight, nothing
  harming them.
- IT BEGINS when he comes within 9 tiles of either with that one seeing him (the game's own wake, `Monster.AGGRO` and
  `monsters.gd sees`), or when a blow of his lands on either (it does nothing: "Not yet", as on a boss who waits). From the
  way in along the middle band, that is as he steps out of room 9, at about x 113.5. The Flame is then 12 tiles off and
  walks up; the Knife is on him first.
- AT IT, both are woken in the same step. They still wait, unharmed and not moving, for 3.2 seconds (`doors.gd INTRO`, a
  boss's own wait): the Knife's line over him from 0 s, the Flame's from 1.0 s, each up 1.9 s (`doors.gd SAY_FOR`), and "The
  Keybearers" across the screen for 3.2 s (STORY). Then they fight, each move's first wait from then (keybearers.gd
  `first`). A blow in the 3.2 s does nothing ("Not yet").
- He can use the 3.2 seconds to step back or to come on.
- Once: the meeting is had once a visit, but for a fall (below).

### 6. If he backs off, and if he falls

- HE BACKS OFF: they follow, as every monster does once awake, and do not go back to the door (keybearers.gd `Bearer.step`,
  AS TODAY). The Knife keeps up (3.2 tiles a second); the Flame cannot (1.4), so backing off splits them for a while. Neither
  is healed by it. A hold-the-door rule (going back to the door, healing) was weighed and not taken: it is a rule to cheat
  (shoot, step back, shoot again) and new work, for little.
- HE FALLS: he is set back where he came in, and the monsters after him sleep where they stand (AS TODAY). Then, SET HERE:
  the two still standing are set back on their spots, facing west, asleep and waiting, with the life they had. When he
  comes back within 9 tiles (or strikes one), the meeting is had again: lines, name and wait, as a boss says his line again
  after a fall (doors.gd `reset`). If only one still stands, he is set back on his spot, says nothing and does not wait: he
  wakes at 9 tiles or a blow, quickened as before.

### 7. Room 16, and the keys

- ROOM 16 (CONFIRMED): its five dagger cultists (pack 27) stay where they stand, round where the Knife stood, and its two
  chests stay. Nothing new goes in. A treasure room behind its own door, as the floor's other two are.
- THE KEYS (AS TODAY): each falls 0.75 tiles to its bearer's side and 0.15 before him (keybearers.gd `KEY_DROP`); where that
  is no floor to walk on (a rock, a barrel, the door while it is shut, a wall), at his feet. Checked: a bearer on every open
  tile of the ground (219 tiles from x 108 to 128, y 108 to 123), facing 16 ways, each side: all 7,008 landings are on floor
  that can be walked to from the floor's start. Taken by walking within 0.6 of it, 0.7 s after it fell (AS TODAY).
- THE DOOR'S FIRST LINE with no key (STORY): "Two chains bar the temple's door. Its keepers hold the keys." With one key,
  with both, and the unlocking: as today.

## c. What it is worth

| | Today | With the switch on |
|---|---|---|
| Experience at the door | the Flame 120, the shades 50; the Knife 120 in room 16 | the two 240; no shades |
| Loot | each as an elite: 8 to 16 gold times the floor's level, a piece of gear 3 times in 4 | the same (AS TODAY) |
| The keys | one at the door, one 67 tiles away in a side room, found only by going in | both at the door |
| Room 16 | the Knife, five daggers, two chests | five daggers, two chests |
| The walk | to the door, back 67 tiles (more by the floor's ways) to room 16 if he missed it, and back again | to the door |

Floor 5 as a whole: 50 experience less (4,408 to 4,358), five fewer monsters (178 to 173), no new loot. The pair's own worth
is not raised: the fight is no bigger than either of today's (572 life against 557), and the way to the door is shorter by
the walk back.

## d. What Build does

In the Godot game (`godot/scripts`). `monsters.json` and `layout.json` are left alone: everything is done as the floor is set
up, so the switch controls it. Nothing new is drawn.

1. THE SWITCH, `main.gd`: `const KEY_HOLDERS_AT_GATE := false`, and `func key_holders_on() -> bool`, with `--keyholders=1`
   or `=0` overriding it, as `quest_talk_on()` does. On only with `story_here()`, on floor 5 (`map.temple != null`).
2. A NEW SCRIPT, `godot/scripts/key_gate.gd` (one node, made in `main.gd`'s floor set-up beside the temple, after
   `monsters.load_floor` and after the endless level's removal of the keybearers). Its numbers as constants:
   - `SPOTS := {"keyblade": Vector2(122.5, 116.5), "keyflame": Vector2(125.5, 114.5)}`, `FACE := Vector2(-1, 0)`.
   - `MEET := 9.0` (`Monster.AGGRO`), `WAIT := 3.2` (`doors.gd INTRO`), `SAY_FOR := 1.9` (`doors.gd SAY_FOR`),
     `SECOND_AT := 1.0`, `NAME := "The Keybearers"`, `HURRY := 1.35` (`fleshmancer.gd HURRY.by`).
   - The lines (STORY): the Knife's "Far enough, thief.", the Flame's "The door stays shut.", the one left's "One chain still
     holds.", the last's "He will raise me.".
   - `setup()`: each keybearer set on his spot, facing `FACE`, asleep, `waits = true`. Every monster of the pack or packs whose
     room is 10 (`layout.packs[pack_id] == 10`; today pack 20, the five shades) taken off the floor (as main.gd takes the
     keybearers off an endless level). Nothing in room 16 touched.
   - `_process()`: before the meeting, the meeting begins if the hero is alive and within `MEET` of either with that one
     seeing him (`monsters.sees`), or a blow has landed on either (its "Not yet": `monster.gd _take` while `waits`). At the
     meeting: `monsters.wake()` both in the same step; `call_line` the Knife's line for `SAY_FOR`; at `SECOND_AT` the
     Flame's; `main.boss_card(NAME, WAIT)`; after `WAIT`, `waits = false` on both. A line is not said by one already dead.
   - The first to fall: the other `call_line("One chain still holds.", SAY_FOR)` and his `h2.hurry = HURRY`. The last to
     fall: "He will raise me." over him as he falls (if a dead monster's words are not drawn, held up over where he fell for
     `SAY_FOR`).
   - The hero's fall (`hero.gd _back` puts them to sleep): those still standing set back on their spots, facing `FACE`,
     asleep; with both standing, `waits = true` and the meeting to be had again; with one, `waits = false`, no lines, his
     hurry kept, woken by the game's own rule.
3. `keybearers.gd`, class `Bearer`: `var hurry := 1.0`; in `step`, `cds[k] -= dt * m.frenzy() * hurry` and
   `m._cd -= dt * m.rage() * hurry`. At 1.0 nothing changes. Nothing else in the file changes.
4. `temple.gd`: a flag set by `main.gd` when the switch is on (say `keepers := false`); with it, the first line with no key
   is "Two chains bar the temple's door. Its keepers hold the keys.". Otherwise as today.
5. THE CHECKS THAT HOLD TODAY'S NUMBERS (switch off, they must say what they say today): `check_glows.gd`'s line "Endless 2 on
   floor 5: the temple open, no key-bearers"; `check_autorun.gd`'s walk of floor 5 to the keys and the temple door; the shot
   mode `--only=... --kind=keyblade` and `--kind=keyflame` (main.gd, ONE KIND OF MONSTER'S OWN MOVES); main.gd's snapshot of
   the temple door (its keys walked to, the door opening). Run only these, not the whole suite.
6. A CHECK IN ITS OWN FILE, `godot/scripts/check_key_gate.gd` (`--only=keygate`), its last line beginning `KEYGATE:` with how
   many were as they should be:
   - Off: the Knife at (66.5, 139.5), the Flame at (120.5, 117.5), room 10's five shades on the floor, the door's old line.
   - On: the Knife at (122.5, 116.5), the Flame at (125.5, 114.5), both asleep and waiting, neither in room 16 (x 62 to 70,
     y 136 to 142); room 16's five daggers and two chests where they were; no monster of room 10's packs on the floor; room
     9's fifteen where they were. Life 312 and 260, blows 15.0 to 22.6 and 16.9 to 24.4, their acts as `KNIFE_ACTS` and
     `FLAME_ACTS` have them, hurry 1.0.
   - The hero set at (113.4, 116.5), 9.1 from the Knife: nothing wakes. At (113.6, 116.5): both awake in the same step, no
     monster of room 9 woken by it. The Knife's line at once, the Flame's 1.0 s later, the name card once. A blow on either
     in the 3.2 s does nothing; after it, it lands.
   - A blow on the Flame from 12 tiles before the meeting begins the meeting.
   - The Knife killed first: the Flame says "One chain still holds." and his hurry is 1.35; the Flame killed: "He will raise
     me.". Again with the Flame killed first.
   - Both keys on floor that can be walked to; both taken opens the door as today.
   - The door's first line with no key: the new line.
   - The hero falls after the meeting: both back on their spots, asleep and waiting; the meeting again on coming near.
   - An endless level's floor 5, the switch on: neither there, the door open.
7. PICTURES TO HIM FIRST: a still from the game of the two at the door as they meet, their lines up and the name across the
   screen, sent with the Story lane's one question. The switch goes on at his yes.

## e. Art and Sound

- ART: nothing. Their pictures, the door, its chains and the keys are drawn; no spot is new to the floor's look.
- SOUND: nothing needed. The lines show without voices, as the keybearers have none today. (Should he want them voiced
  later, the cult's own voice is in the game for the cultists; that would be the Sound lane's, with his word.)
