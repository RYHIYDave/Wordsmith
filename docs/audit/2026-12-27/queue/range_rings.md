# HOW FAR A BARREL AND A TURRET REACH, AND WHEN A BARREL GOES OFF

Lane: code (with one small painted thing in it). Card: `show-the-range-of-barrels-and-turrets`. Start from `main` 80c0c903166931b49445d56e1a4abfd5682b5e01, on a branch of your own, `feat/range-rings`.

His words, 27 December: “I'd like a radius indicator on the ground for the explosion range of a cannoneer's barrel and the range of the tinkerer's turrets.  And some sort of a time indicator before the barrel is going to explode”

## The barrel (`heroes/cannoneer.gd` `kegs`, `_goes_on`, `_boom`, `keg_r()` x the words' size; 3 seconds, 1.5 with `cnshort`)
THE RING ON THE GROUND IS THE FUSE. From the moment the barrel stands, a ring lies on the floor exactly where its blast ends (words and talents counted in). A spark runs round it once, in exactly the time the barrel has left; before the spark
the ring is lit, behind it burnt out and dim. As the spark closes the round, the barrel goes off. So one thing says how far and how long.
- In the last second the barrel itself blinks, faster and faster, so that one sees it in a crowd that stands on the ring.
- Shot, tripped or set off by another barrel: ring and barrel flare once and it goes off, as now.
- Each barrel has its own ring and its own time.

## The turrets (`heroes/tinkerer.gd`, `tinkerer_turrets.gd`, `tinkerer_look.gd`)
A thin ring on the ground at the distance up to which that turret really shoots (each kind of hers has its own: bombs, bolts, flame, fence; words and talents counted in).
- Bright as the turret unfolds (half a second), then calm, about a third of that, as long as it stands.
- TWO OR THREE TURRETS WHOSE RINGS MEET HAVE ONE JOINED OUTLINE round all of them, never lines across each other.
- The oldest of three keeps the dashed ring of its blast as it is (`tinkerer_look.gd` from line 976). The two must be told apart at a glance.
- Her Golem gets none.

## For both
- Her and his side: CYAN, as everything of a friend. Nothing pink, gold or red. Crisp dots, the ground's own slant (2 to 1), no soft glow, no filled disc of light, no runes or ornaments: a tool for the player, plain and quiet.
- Under everybody who stands, over the floor; never on a wall, a rim, a drop or water; only where that barrel or turret can really reach (not behind a wall).
- The enemy's warnings stay the loudest thing on the floor.
- Another hero's and an enemy's things get none. Not on the hero's page, not in the town.

## Look at it yourself, at the phone's size, with twenty and with forty enemies round it
Can one say at a glance how far it reaches and whether it goes off now or in two seconds? If the spark is lost in the crowd, let the lit part of the ring be broader before you add anything else. Tell me what you see, not what you hoped for.

## Checks, short ones
an enemy just inside and just outside the ring, eight sides: hurt, not hurt (barrel plain, with `cnbigger`, with Vast) | the spark closes the round within a frame of the blast, 3 seconds and 1.5 | a turret's farthest shot against its ring, each kind |
one, two, three turrets, joined, apart, one of them gone | by a wall, by a drop, on level 10's islands, on a stair | both on levels 1, 7, 10 and 11: seen on every ground? | the cost of a frame with three turrets, three barrels and forty enemies, before and after |
leaving the level, dying, SAVE AND EXIT with them standing.

## Report
FIRST, as soon as it plays: commit "RANGE RINGS: FILM" with ONE film (some 25 seconds, true fight, 1266 x 585): the Cannoneer's barrel in a pack, then three barrels at once, then the Tinkerer with one, two and three turrets; and two still pictures, cut close
(one barrel at half time, three turrets with the joined outline). One message to me with the sha. THEN the checks and "RANGE RINGS: TO JOIN" with numbers, changed files and what is weak.
