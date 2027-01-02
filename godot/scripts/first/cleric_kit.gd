## THE CLERIC DRAWN NEW (first.gd `kit_of`): what of her rules is another, by the owner's pick of 30 December 2026: every blow takes her a step on, the third goes all the way round her, and each
## reaches as far as it is drawn (src/art/first/cleric_blows.ts). Everything else is heroes/cleric.gd's.
extends "res://scripts/heroes/cleric.gd"

## [share of her attack, how far (tiles), how wide (the cosine of half the arc; below -1: all round)]
const DRAWN := [[1.1, 2.6, -0.2], [0.9, 1.6, 0.0], [1.7, 2.7, -1.1]]
## Her step in a blow, tiles, and the shove's, which goes up to them; begun so long before it lands.
const STEP := 0.33
const LUNGE := 1.1
const BEFORE := 0.11


func _use_basic(at: Vector2) -> void:
	N["swings"] = DRAWN
	super(at)
	# (the step goes with the strike, not with the wind-up)
	swing_step = {}
	var mine := attack
	_after(maxf(0.0, float(attack["wind"]) - BEFORE), func() -> void:
		if not is_same(mine, attack) or _way_of() >= 0 and int(mine["blow"]) != 1:
			return
		var far := STEP
		if int(mine["blow"]) == 1:
			var m = near_to(h.world, 3.2)
			if m != null and (m.world - h.world).normalized().dot(h.face) > 0.5:
				far = clampf(m.world.distance_to(h.world) - m.r - 1.0, STEP, LUNGE)
		swing_step = {"v": h.face * far, "t": 0.12, "left": 0.12})
