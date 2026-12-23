# THE HORDE: ITS NUMBERS, FLOORS 2 AND 9

`--hordes=1 --run=1`. Everything here was measured on this machine: a debug build and software drawing. **Compare the rows with each other;
none of the milliseconds is a phone's.** No phone was tried.

## What an awake one costs

`--only=hordecost --trial=9 --floor=floor9` (godot/scripts/check_horde_cost.gd): N wolves awake round the hero on one screen, the floor's own put
away. "Scripts": from the frame's start to the picture being handed over. "The monsters' own": monsters.gd's share of that. The middle of 40 frames.

| Awake | Today: scripts | the monsters' own | draw calls | The rabble: scripts | the monsters' own | draw calls |
|---|---|---|---|---|---|---|
| 0 | 32.1 ms | 0.1 | 341 | 34.2 ms | 0.1 | 324 |
| 25 | 45.1 | 11.7 | 392 | 36.3 | 0.7 | 350 |
| 35 | 49.9 | 17.6 | 402 | 34.2 | 0.8 | 355 |
| 50 | 64.1 | 31.1 | 424 | 33.0 | 1.0 | 354 |
| 100 | 118.9 | 84.1 | 464 | 36.4 | 1.8 | 363 |
| 150 | 220.6 | 180.6 | 483 | 40.9 | 2.8 | 364 |

- **The aim is met.** 100 of the rabble add about 2 ms to the frame's scripts and 39 draw calls; 35 of today's monsters add 18 ms and 61. (The whole
  frame's figure wanders by 2 or 3 ms from run to run; the monsters' own is steady.)
- What costs today: every awake monster is held against every other on the floor to keep them apart (it grows with the square), and each thinks,
  looks for the hero and is drawn afresh every frame.
- **The sleepers cost more than any crowd.** 340 asleep on floor 9 take 18 to 20 ms a frame today. With HORDES on, one asleep, out of sight and over 11
  tiles off steps every sixth frame: 5 to 9 ms.
- Draw calls: sharing a sheet was not enough. All that stands is sorted by its height on the screen, so any tree on a row between two wolves broke their
  one draw (100 wolves: 114 draws). They are now sorted by the half tile they stand in and drawn exactly where they are: 39.
- Memory: no new picture. The skeleton (4.3 MB) and the wolf (16.4 MB) are in their floors' own packs already. Bodies: 70 at most, gone after 7 s.

## The crowds

| Floors | Crowds | At once, at most | In all, each |
|---|---|---|---|
| 1 | 1 | 8 | 8 |
| 2 to 5 | 5 or 6 | 15 to 30 | 45 to 90 |
| 6 to 10 | 5 or 6 | 30 to 50 | 90 to 150 |
| 11 to 15 (not laid yet) | 5 or 6 | 50 to 70 | 150 to 210 |
| 16 on (not laid yet) | 5 or 6 | 70 to 100 | 210 to 300 |

"In all" is three times "at once": a crowd comes in five surges, the fourth the height of it. With only as many in all as stand at once, floor 2
took the hand 2:16.

## Times and falls

`--only=runtime` with the hand of TIMES.md, one run each. "Before the boss" is what the horde and the packs did; the bosses are as they were.
The figure in brackets is the lowest his life was before the boss.

| Floor | Hero | Middling: town to town | falls before the boss | at the boss | Never dodges: town to town | falls before the boss | at the boss | Born | Most at once | Most felled in one frame |
|---|---|---|---|---|---|---|---|---|---|---|
| 2 | Warrior | 4:05 | 0 (34%) | 1 | 3:21 | 0 (92%) | 0 | 351 | 30 | 12 |
| 2 | Brawler | 3:38 | 0 (80%) | 1 | 3:50 | 0 (39%) | 0 | 354 | 30 | 10 |
| 2 | Mage | 2:54 | 0 (84%) | 1 | 2:32 | 0 (28%) | 0 | 358 | 30 | 11 |
| 2 | Ranger | 3:49 | 0 (87%) | 1 | 3:38 | 0 (70%) | 0 | 351 | 30 | 10 |
| 2 | Warlock | 3:20 | 0 (27%) | 0 | 3:05 | 0 (100%) | 0 | 348 | 27 | 9 |
| 2 | Tinkerer | 4:20 | 0 (41%) | 1 | 4:09 | 0 (32%) | 0 | 345 | 29 | 9 |
| 9 | Warrior | 3:34 | 0 (27%) | 0 | 4:57 | 0 (30%) | 1 | 471 | 50 | 19 |
| 9 | Brawler | 4:34 | 0 (28%) | 1 | 4:55 | 0 (30%) | 0 | 621 | 50 | 12 |
| 9 | Mage | 3:28 | 1 (0%) | 0 | 3:57 | 0 (31%) | 0 | 738 | 47 | 29 |
| 9 | Ranger | 4:33 | 0 (81%) | 0 | 5:07 | 0 (33%) | 0 | 618 | 47 | 15 |
| 9 | Warlock | 3:58 | 0 (77%) | 0 | 3:37 | 0 (66%) | 0 | 738 | 50 | 33 |
| 9 | Tinkerer | 7:42 | 0 (67%) | 1 | 7:48 | 0 (28%) | 0 | 732 | 50 | 11 |

- **The Warrior, the hand of TIMES.md: floor 2 1:54 before, 3:21 to 4:09 now; floor 9 1:54 before, 3:29 to 4:57 now** (four runs each: the two in the table, and two
  more made before the crowds were moved to more open places). The aim is 3:20 to 5:20.
- Outside it: the Mage on floor 2 (2:32, 2:54) and the Warlock there (3:05) are quicker; the Tinkerer on floor 9 is slower (7:42, 7:48).
- **Falls before the boss: the middling hand 1 in 12 (the Mage, floor 9), the one who never dodges 0 in 12.** One run each is a small sample.
- A person may take half as long again as this hand. That is a guess.
- Floor 1, its one crowd of 8: 1:21 (1:16 before). That is far under 3:20; the brief keeps floor 1 gentle.

## Standing still in the thick of it

Floor's biggest crowd, all of it round him at once, he does nothing (`--only=hordes`, WS_HORDES=still; the run stops at 32 s):

| | Warrior | Brawler | Mage | Ranger | Warlock | Tinkerer |
|---|---|---|---|---|---|---|
| Floor 2, 90 of them | 16.9 s | 16.2 | 15.6 | 14.9 | 16.5 | 19.4 |
| Floor 9, 150 of them | 21.8 s | 20.0 | 19.8 | 19.8 | over 32 | over 32 |

Six strike at once at the most, and never two within 0.22 s: a bigger crowd is not a deadlier one.

## Every move reaches them (`--only=hordes`)

- Tap, hold and swipe of all six heroes on both floors: each fells some of 14 in three seconds. One ordinary blow is enough, but for the Warlock's curse
  and smoke step on floor 2 (2 to 4 a blow, their life 4): those need two.
- 440 words and melds, in front and behind, on tap and hold, with the Warrior and the Mage on floor 9: under every one of them they still fall. This
  shows that no word stops his blows from reaching them; it does not look at each word's own extra effect.
- Ground left burning harms them, spikes kill them, the Tinkerer's Golem alone fells 6 to 8 of 8 in 8 s.
- **Who mows and who does not.** All six do with the tap. The Tinkerer is the slowest: her hold is the Golem, who shoots one after another; hence the
  7:42 on floor 9.
