## THE PRINCE'S ENTRANCE (floor 17, the Black Room), for boss_cine.gd: HE OFFERS YOU HIS MASK (its art: src/art/prince_entrance.ts and
## prince_mask.ts). Behind PRINCE_INTRO, off: `--princeintro=1`. NOT MADE YET: its poses are stills (check_prince_poses.gd); with no
## ENTRANCE here he opens as today, whatever the switch says.
## WHERE: floor 17 has one laying. The room is 114 to 134 by 24 to 41; the ebony clock stands against its west wall (114.5, 33.5); the hero
## comes in by the west door (y 28 to 31); the far wall (y 24) has five tall windows. He dances in the light of its middle one, clear of
## every wall between him and the eye, the hero to his left on the screen and the clock beyond.
extends RefCounted

static var PRINCE_INTRO := false

## Where he waltzes, before the middle window (124.5, 24); where the hero stands for it.
const SPOT := Vector2(124.5, 27.6)
const MARK := Vector2(121.2, 30.6)
const ZOOM := 2.0
