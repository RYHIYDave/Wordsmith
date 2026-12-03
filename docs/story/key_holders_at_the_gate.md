# Floor 5: both keybearers at the temple door, as one fight

The Story lane's plan (card `place-a-fight-with-both-key-holders-at-floor-5s-gate`, branch
`story/place-a-fight-with-both-key-holders-at-floor-5s-gate`, from `main` at ecb4f773). Nothing here is in the game. It is a
plan for Design and Build, and its words go to him with the pictures.

## His words

- From the queue's drop box, 30 Nov 2026, 12:10 (his clock): “I want to fight both of the key holders outside of the cultist
  chained gate in floor 5.”
- Read as: on floor 5, the two cultists who carry the keys to the temple's chained door wait for him together, just outside
  that door, and he fights them both at once.
- The door itself was his idea, 13 Nov 2026 (game/temple_door.ts): “There’s two many bosses with keys you kill both of them you
  collect the two keys and then you unlock two chains across the door that then open the way into the temple”.
- How floor 5 tells its story, his pick, 7 Nov 2026 (docs/mockups/floor5_story/README.md): “Rooms only, no text
  (Recommended)”. This plan keeps to that. The new lines are short fight words, like every boss's. They tell no backstory.

## What the game does today (Godot, from the code at ecb4f773)

Checked in godot/scripts/temple.gd, keybearers.gd, main.gd, doors.gd, and in godot/assets/floor5/layout.json and monsters.json.
The Godot game's floor 5 is one fixed layout, so every place below is exact.

- THE FLOOR. "The Fleshmancer's Lair", Prison Level 5. It is 159 by 159 tiles. He comes in at the waypoint, top left
  (43.5, 17.2). The main path runs down and east through rooms 1 to 11 to the Fleshmancer's hall, room 12, in the east. The
  floor is the mine that becomes his temple: the mine first, then the temple from the threshold on.
- THE DOOR. Black stone doors in the threshold where the mine meets the temple. Its three tiles are at x 129, y 114 to 116, and
  its middle is (129.5, 115.5). Room 10 and its open floor are before it, on the mine side. Room 11 is behind it (a pack of nine
  skeletons and two packs of archers), and then the Fleshmancer's hall. The door is a wall to everything until it opens.
- WHAT OPENS IT. Both keys. The first time he comes within 2.6 tiles of it, a line: "Two chains bar the temple's door. Its keys
  are carried in the mine." With one key: "Two chains bar the temple's door. You hold 1 of its 2 keys." With both: "The keys
  turn in their locks.", then each chain falls, the doors swing open and the floor shakes. Last line: "The temple opens." The
  screen shows how many keys he holds.
- THE TWO KEYBEARERS. Both are cultists of the Fleshmancer's cult, made bigger. Both are elites with their names over them.
  - THE KEYBEARER OF THE KNIFE (`keyblade`): the dagger cultist, 1.24 times as big and fast (3.2 tiles a second). He has a
    frenzy of four stabs, a thrown knife (3 to 9 tiles) and a leap with a flip that plunges his blade down. Life 312 on this
    floor (120 before the floor's power). Blows 8 to 12.
  - THE KEYBEARER OF THE FLAME (`keyflame`): the fire cultist made bigger. He is slow (1.4 tiles a second) and keeps 5 to 6
    tiles off. He casts a great sigil under the hero (within 8 tiles), a fan of three fireballs (9 tiles) and a ring of fire
    that bursts out from him (3.5 tiles). Life 260 (100 before the floor's power). Blows 9 to 13.
  - Neither says anything, and neither has a voice. When one is killed, his key tumbles from his hip and rings on the floor.
    He walks onto it to take it. Then: "A key to the temple door. 1 of 2." and, with the second key, "Both keys. The temple
    door awaits."
- WHERE THEY STAND TODAY.
  - The Knife is in room 16 at (66.5, 139.5), between its two chests. Room 16 is a treasure room off room 7, south of the
    main path, behind a door of its own. Five dagger cultists are with him. He stands 67 tiles from the door.
  - The Flame is in room 10 at (120.5, 117.5), 9 tiles before the door. Five shades are with him.
- HOW HE FINDS THEM, AND IN WHAT ORDER. The Knife's room is off the path, so he finds the Knife first only if he goes into the
  side room. Otherwise he meets the Flame at the door, takes one key, is told he holds 1 of 2, and has to walk about 67 tiles
  back to find the Knife. Nothing tells him where the Knife is.
- ALSO NOTED (godot/TO_LOOK_AT.md, 14): the Knife's leap and the last step of his stab often go nowhere in room 16. The chests
  and blocked tiles stop him. On open floor before the door, that mostly goes away.
- WHAT IS BEHIND THE DOOR. Room 11, then the Fleshmancer in his hall (room 12; boss lines "Your bones will serve.", "Fall, and
  rise for me.", "The cult thanks you for the flesh."). The cult's Meldstone comes up out of his pit when he falls.
- ENDLESS MODE. Floor 5 has no keybearers there. The door stands open (main.gd, temple.gd open_now). This plan does not change
  that.

## 1. The fight

### Why they stand there together (the floor's own story, told by where they stand)

The cult dug down through the prison, took the mine and cut its temple under it. The black doors are where the mine ends and
the temple begins. The rails stop a tile short of them. Two chains bar the doors, each with its own lock. There is one key to
each lock and one keeper to each key, and the doors open only when both keys are brought.

He has come down through four floors of the cult's prison. They know he is coming, so the two keepers have left their posts
and drawn back to the door. Each alone would fall. Together they hold it. Nothing says this in text, as he picked for floor 5.
It is told by the two of them standing side by side at the rails' end, before the door their keys open.

### Where they wait

Both stand on the mine side, a few tiles before the door, facing the way he comes, one on each side of the rails' end. The
Knife stands forward and the Flame stands back near the door, which suits how each fights. The exact spots are Design's (below).

### The meeting (said once)

When he comes near either of them, both wake together. Over each one's head, as a boss's line is shown:

- THE KNIFE: "Far enough, thief."
- THE FLAME, a moment after: "The door stays shut."

Their name comes up across the screen as a boss's does: "The Keybearers". This follows floor 13's pair, whose two names come
up together. One short name fits a phone. Each keeps his own name over him as today.

"Thief" is the cult's word for him: he has come for its Meldstone.

### As each falls

- THE FIRST TO FALL says nothing. His key ringing on the floor is all he leaves.
- THE ONE LEFT says, as the first falls: "One chain still holds." It is the same line whichever one is left.
- THE LAST, as he falls: "He will raise me." This means the Fleshmancer behind the door, who raises the dead ("Fall, and rise
  for me."). It is a dying man's faith, not an explanation.

After that, the lines are as today: the key lines, then the door's "The keys turn in their locks." and "The temple opens."

### The door's first line, now that they stand at it

He can only reach the door with no key if he runs past them. If he does, the line "Its keys are carried in the mine" points
the wrong way. With the change on, the door says instead:

- "Two chains bar the temple's door. Its keepers hold the keys."

The line with one key held stays as it is.

### What the floor is like now

- THE KNIFE'S OLD ROOM (16) becomes a plain treasure room again: its two chests and its five dagger cultists, with nothing new
  in it. The daggers he left behind still guard the chests. It stays a side room worth going into, but it no longer has to be
  found.
- THE FLAME'S ROOM (10) becomes the meeting ground before the door.
- NO HUNT. The floor's own path leads him to the door, and the door is where both of them are. In the mine's look, the rails
  run from where he comes in to the door. He needs no hint and gets no new text. The keys shown on screen (0 of 2) work as
  they do now.
- Nothing new is drawn and nothing new is placed in the floor.

## 2. What Design must settle

Story settles none of these. Each one is listed with what the story needs, if anything.

1. THEIR NUMBERS, TOGETHER. Today each is made to be fought alone (life 312 and 260 on floor 5; the Knife up close, the Flame
   at range with a sigil to 8 tiles, a fan to 9 and a ring of fire at 3.5). Together, Design decides whether they stay as they
   are or are eased. The story needs nothing here.
2. WHETHER THE ONE LEFT CHANGES when the other falls (harder, faster, or no change). "One chain still holds." works either way.
3. ROOM TO FIGHT. The floor before the door is room 10's part of the cave. It is about 12 tiles across and 10 deep (x 116 to
   128, y 111 to 121), with the door's three tiles at x 129, y 114 to 116. Barrels and an urn stand in its south-east corner
   (x 123 to 125, y 119 to 123), and there are a few rock tiles. Design decides each one's spot, whether this is room enough
   for the Knife's leap and the Flame's distance, and whether the barrels stay. A key falls 0.75 tiles to its bearer's side, so
   it must land on floor he can walk to.
4. WHO ELSE IS THERE. Today, room 10's five shades stand where they will meet him. The cave also runs open west into room 9
   (x 97 to 112, behind the lever's gate), with three packs: a high priest with four cultists, and two packs of five skeletons.
   The nearest of these is about 16 tiles from the door's foot, and the keybearers wake at 9. Design decides whether the shades
   stay, go or join, and how the meeting is kept apart from room 9's fight. The story's lean is the two of them alone at the
   door, but the numbers are Design's.
5. THE WAKE. Both wake at once, at what distance from him. Design decides whether they wait, unharmed, while their two lines
   are said (as a boss waits through his line, 3.2 s) or fight at once.
6. IF HE BACKS AWAY. Design decides whether they follow him back into the mine or return to the door.
7. THE KNIFE'S DAGGERS in room 16. The story's reading is that they stay with the chests. Design confirms.

## 3. What Build must make

In the Godot game (godot/scripts). The old web game in src/ need not change.

- A SWITCH, `KEY_HOLDERS_AT_GATE`, OFF. With it off, everything is as today.
- WITH IT ON, in story mode on floor 5 only (endless mode is as today: no keybearers, door open):
  1. When the floor is set up, the two keybearers are moved to Design's spots before the door. monsters.json is left alone;
     they are moved when the floor is set up, so the switch controls it. Where they return to, if Design has them return, is
     the new spot.
  2. Room 16 keeps its two chests and its five dagger cultists. Room 10's shades are as Design settles.
  3. THE MEETING, once: both woken together when he comes within Design's distance of either. The Knife says "Far enough,
     thief." over his head. The Flame says "The door stays shut." about 1 s later. "The Keybearers" comes up across the screen
     (main.boss_card, as floor 13's pair). Each line is up as long as a boss's (doors.gd SAY_FOR, 1.9 s). It is not said again
     if he leaves and comes back.
  4. THE FIRST TO FALL: the other says "One chain still holds." THE LAST TO FALL: "He will raise me." over him as he falls.
     Keys drop and are taken as today.
  5. THE DOOR'S FIRST LINE, with no key held: "Two chains bar the temple's door. Its keepers hold the keys." With the switch
     off, the old line stays.
- A CHECK (a new godot/scripts/check_*.gd, run when the machine is free).
  - Switch off: both stand where they do today, the Knife at (66.5, 139.5) and the Flame at (120.5, 117.5).
  - Switch on: both are on the mine side within Design's distance of the door's middle (129.5, 115.5), on open floor, and
    neither is in room 16. Room 16 still holds its two chests and five daggers.
  - Coming near one wakes both in the same step. The two lines are said in order, and the name card comes up once.
  - Killing one gives the survivor's line, and killing the other gives the last line.
  - Both keys land on floor he can walk to, and taking both opens the door as today.
  - In endless mode, neither is there and the door is open.
- PICTURES TO HIM FIRST. A still from the game of the two at the door as they meet, their lines up and the name across the
  screen, sent with the question below. The switch goes on at his yes.
- ART: nothing. Their pictures, the door, its chains and the keys all exist, and no new spot is drawn.
- SOUND: nothing needed. The lines show without voices, as the keybearers have none today. Voicing them later would be a Sound
  lane matter.

## 4. His choices

One, asked with the pictures:

- The four lines ("Far enough, thief." / "The door stays shut." / "One chain still holds." / "He will raise me."): **Yes, these
  words (Recommended)**; no words, just the fight; or his own words.
