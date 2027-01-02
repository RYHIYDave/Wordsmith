## THE CLERIC DRAWN NEW (first.gd `kit_of`): what of her rules is another, by the owner's pick of 30 December 2026: every blow takes her a step on, the third goes all the way round her, and each
## reaches as far as it is drawn (src/art/first/cleric_blows.ts). Everything else is heroes/cleric.gd's.
extends "res://scripts/heroes/cleric.gd"

## [share of her attack, how far (tiles), how wide (the cosine of half the arc; below -1: all round)]
const DRAWN := [[1.1, 2.6, -0.2], [0.9, 1.6, 0.0], [1.7, 2.7, -1.1]]
## SHE MARCHES INTO THEM: how far each blow carries her, tiles, as her feet are drawn (src/art/first/cleric_blows.ts STEPS), less where somebody stands nearer; begun so long before it lands, over so long.
const STEPS := [0.51, 0.97, 0.77]
## With nobody that near ahead of her, tiles, she hardly leaves her place.
const AHEAD := 4.0
const SHORT := 0.33
const BEFORE := 0.13
const LASTS := 0.13


func _use_basic(at: Vector2) -> void:
	N["swings"] = DRAWN
	# (her own uniques: the Comet Chain's ball is not back yet; the Forced March goes to the nearest)
	if own_u != null and own_u.comet > 0.0:
		return
	var who = own_u.marches_at() if own_u != null else null
	if who != null:
		at = who.world
	super(at)
	if who != null:
		var goes: Dictionary = own_u.marches(who, maxf(0.1, float(attack["wind"])))
		if not goes.is_empty():
			attack["near"] = false
			swing_step = goes
			return
	# (the foot comes down before the blow does: the step goes with the strike, not with the wind-up)
	swing_step = {}
	var far := _march(int(attack["blow"]))
	attack["near"] = far <= SHORT
	var mine := attack
	_after(maxf(0.0, float(attack["wind"]) - BEFORE), func() -> void:
		if is_same(mine, attack) and _way_of() < 0:
			swing_step = {"v": h.face * far, "t": LASTS, "left": LASTS})


## How far this blow carries her: a whole step at one who stands within AHEAD of her, never into him; where nobody is, or he is close already, a short one (her feet are drawn so: `tap1_near` and the others).
func _march(b: int) -> float:
	var far := 0.0
	for m in foes():
		var to: Vector2 = m.world - h.world
		if to.length() - m.r < AHEAD and to.normalized().dot(h.face) > 0.5:
			far = STEPS[b]
			break
	for m in foes():
		var to: Vector2 = m.world - h.world
		if to.length() < 2.6 and to.normalized().dot(h.face) > 0.7:
			far = minf(far, maxf(0.15, to.length() - m.r - 0.6))
	return far if far > STEPS[b] * 0.7 else (SHORT if far <= 0.0 else minf(far, SHORT))


## (where the last blows on her ward came from, for its cracks: first/cleric.gd)
var struck_from: Array = []


func catches(by: Vector2, raw: float) -> bool:
	var had := super(by, raw)
	if had:
		struck_from.append(by)
	return had


## Till when (her clock) the kick of the picture is her Judgement's: the quarry does not throw up its dust for it (quarry_anew.gd); it keeps that for its own great blows.
var quiet_till := -1.0


func _comes_down(f: Dictionary) -> void:
	quiet_till = h._clock + 0.5
	super(f)
