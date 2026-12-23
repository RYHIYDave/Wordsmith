# THE DUNES: A FALLEN GIANT, AND A KING WITH AN ARMY (floor 21)

Branch `art/desert-king-army`, base the joined desert, d8e5ad54a19df93b8b1881d5708bb91bb7bb3c2e (art/desert-finish). Read HELPERS.md beside this
page whole, scale/THE_SCALE.md for the giant's surroundings, docs/audit/2026-12-23/desert/JOIN.md, and the head of
`godot/scripts/act4/sandking.gd` (it says all of what he does today). Two jobs, one after the other, each with its own report.

The owner's words about what is there now:
- the stone letters lying in the sand: “Take them out”; of the walk through the dunes: “Just change the letters.  The same pictures turning the
  heads could be better.  Very repetitive”
- the scorpion king: “Good but we’ve seen like giant scorpion fight in a million games.  How do we spice it up?”

## Job 1: the fallen giant

`letters.json` and `letters.png` go out of all three layings of the dunes (`godot/assets/dunes`, `_n1`, `_n2`; laid by `desert.gd _lay_letters`).
In their places and at their sizes lie the pieces of ONE FALLEN GIANT OF STONE, a king nobody remembers:

- his head on its cheek, half sunk, the nose broken off, sand run into the open mouth;
- a hand, palm up, one can walk into; a knee standing out of a dune's side; a sandalled foot as tall as a house; a broken piece of his crown.

No writing on him. No real ruler's face, no copy of a famous statue, nothing of a real people's gods. True solids, lit by the evening the dunes
have, with their long shadows on the sand and blown sand heaped on the weather side. Hewn stone, broken where it broke: flat facets and sharp
edges, cracks, a piece missing; no smooth clay. He is the ONE great thing of the floor, so he may be as large as he likes; the blocks, joints and
chisel marks on him keep the size of THE_SCALE.md, so that one sees how large he is.

The three layings do not show the same pieces in the same turn: each piece from at least two sides, and no screen has the same picture twice.
The packs that wait in the letters' shade and turn their heads (the owner's second sentence): three or four ways of waiting and noticing where
there is one (one sits, one sharpens a blade, one has his back to us and turns last, one gets up from lying), dealt so that no two neighbours do
the same at the same time.

The same form of files as the letters (one sheet, one json a laying), the same tiles shut, so that the map, the walk and the fights stay.
Pictures: docs/audit/2026-12-23/desert/giant.png (today | new, three places). Report: the first line exactly "DUNES: THE FALLEN GIANT". Go on without
waiting.

## Job 2: a king with an army

He is good as he is; what is missing is what nobody has seen. It is this: UNDER EVERY OLD HELMET IN THAT SAND SITS A SMALL SCORPION, and he is
their king.

1. THE CALL. He claps his claws. All over the bowl the rusty helmets lift on eight legs: a rabble, running in from every side. On the second clap
   they form RANKS: spears and shields held up in their claws, and they march, to the beat of his claw on the sand. Each is small and falls to a
   blow or two; their ORDER is the danger. A rank of spears lowers and comes on, a shield wall shuts one side off, and at his roar they throw.
2. HE IS THEIR DRUM. Hit him hard while he strikes the beat and the ranks fall apart for some seconds: a heap of small scorpions running into each
   other under helmets too large for them. That is the player's work in the first half.
3. HE DIVES AND THE FIELD GOES STILL. Spears, banners, a broken wheel, ribs stand all over the bowl; one group of them is HIM. All banners blow
   one way, his move against the wind; a thread of sand runs off his. Strike the right one, and he is thrown up on his back, belly open, for the
   best blows of the fight. Strike the wrong one, or take too long, and he comes up under you: a clear sign on the ground first, always. Each
   dive there are more false ones.
4. AT HALF HIS LIFE the ranks climb onto his back: a walking fort that throws his own people in volleys. Each heavy blow knocks some off; only a
   bare back takes full harm.
5. IN THE LAST FIFTH he is alone, fast and furious.

All his good moves of today stay (the spear, the crusher, the tail that sticks, the sweep, the burrow with its ripple, the bowl that runs in), and none gets
smaller. They are dealt among the new ones, so that the fight has five parts and not one list.

The soldiers are scorpions under scrap, not people: no uniform of a real army, no real people's helmet, shield mark or banner. Old iron, all of it
found: each helmet of another shape.

How long and how hard: 100 to 150 seconds for a good hand (it was 54 to 65: he falls too fast), out of what has to be DONE, not out of more life. No blow
over 45% of a whole hero. A good hand falls at most in one of six fights, a careless one in at least three of six. At most some 40 small ones
awake at once. The time of a frame matters: draw a rank's soldiers in one call if you can.

His own switch `--kingarmy=1` (`KING_ARMY`, off), hanging on SANDKING_ON. One byte a dot for what is new; if it is little work, his own pictures too (they
are 47.6 MB on disk). At most 45 MB more in memory while he fights and 8 MB on disk for what is new.

1. Stills first: docs/audit/2026-12-23/desert/king_army.png: the rabble getting up, the ranks, the shield wall, the still field with him in it, the fort on his
   back, him on his back. Report "SCORPION KING'S ARMY: STILLS". Go on without waiting; the answer comes as a message while you work.
2. Then the fight, and the film docs/audit/2026-12-23/desert/king_army.mp4, 60 to 80 seconds with sound, one fight, a hero who moves and
   strikes from the first second, every one of the five parts in it. Report "SCORPION KING'S ARMY: HE FIGHTS", with the seconds and the falls of six
   heroes, a good and a careless hand each, the greatest blow, the memory, and what is weak.

Checks: his own (`--only=sandking`), his entrance with the army on, one walk through each laying after job 1. No paid generation: the sounds are the
game's own, pitched and laid over each other.
