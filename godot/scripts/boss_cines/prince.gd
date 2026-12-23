## THE PRINCE'S ENTRANCE (floor 17, the Black Room), for boss_cine.gd: HE OFFERS YOU HIS MASK (its art: src/art/prince_entrance.ts and
## prince_mask.ts). Behind PRINCE_INTRO, off: `--princeintro=1`. NOT MADE YET: its poses are stills (check_prince_poses.gd); with no
## ENTRANCE here he opens as today, whatever the switch says.
## WHERE: floor 17 has one laying. The room is 114 to 134 by 24 to 41; the ebony clock stands against its west wall (114.5, 33.5); the hero
## comes in by the west door (y 28 to 31); the far wall (y 24) has five tall windows. He dances in the light of the second (its foot at
## 120.3, 24): no wall stands between him and the eye, and the clock, the hero come in by the door and he stand in one frame, left to right.
extends RefCounted

static var PRINCE_INTRO := false

## The window whose light he dances in; where he waltzes; where the hero stands for it.
const WINDOW := Vector2(120.3, 24.0)
const SPOT := Vector2(120.5, 28.2)
const MARK := Vector2(117.2, 31.0)
const ZOOM := 2.0
