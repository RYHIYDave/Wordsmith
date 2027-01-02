## THE CLERIC DRAWN NEW (first.gd `kit_of`): what of her rules is another, by the owner's pick of 30 December 2026: every blow takes her a step on, the third goes all the way round her, and each
## reaches as far as it is drawn (src/art/first/cleric_blows.ts). Everything else is heroes/cleric.gd's.
extends "res://scripts/heroes/cleric.gd"

## [share of her attack, how far (tiles), how wide (the cosine of half the arc; below -1: all round)]
const DRAWN := [[1.1, 2.6, -0.2], [0.9, 1.6, 0.0], [1.7, 2.7, -1.1]]
## SHE MARCHES INTO THEM: how far each blow carries her, tiles, as her feet are drawn (src/art/first/cleric_blows.ts STEPS), less where somebody stands nearer; begun so long before it lands, over so long.
const STEPS := [0.51, 0.87, 0.87]
const BEFORE := 0.13
const LASTS := 0.13


func _use_basic(at: Vector2) -> void:
	N["swings"] = DRAWN
	super(at)
	# (the foot comes down before the blow does: the step goes with the strike, not with the wind-up)
	swing_step = {}
	var mine := attack
	_after(maxf(0.0, float(attack["wind"]) - BEFORE), func() -> void:
		if not is_same(mine, attack) or _way_of() >= 0:
			return
		var far: float = STEPS[int(mine["blow"])]
		for m in foes():
			var to: Vector2 = m.world - h.world
			if to.length() < 2.6 and to.normalized().dot(h.face) > 0.7:
				far = minf(far, maxf(0.15, to.length() - m.r - 0.6))
		swing_step = {"v": h.face * far, "t": LASTS, "left": LASTS})
