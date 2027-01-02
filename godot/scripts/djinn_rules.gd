## WHAT THE GAME'S OWN RULES ASK OF THE FIRE DJINN (monster.gd BOSS_AI): can he be struck, for how much, what it does to him. The fight
## itself is djinn_fight.gd (behind djinn.gd DJINN, off).
extends RefCounted
## (asleep in his lamp: no fight yet, djinn_place.gd)
var fight = null
var place = null

func step(_m, _dt, _hero) -> void:
	pass

func held_still(_m) -> bool:
	return true

func reachable(_m) -> bool:
	return fight != null and is_instance_valid(fight) and _open()

func _open() -> bool:
	return fight.D.body.visible and not fight.D.move == "sink" or fight.gone

func invulnerable(_m) -> bool:
	return fight.st in ["lamp", "call"] and not fight.gone or fight.over and not fight.gone

func hittable(_m) -> bool:
	return fight != null and is_instance_valid(fight) and not fight.over

## burnt low, he is struck for double
func takes(_m, dmg: float, _skill := -1, _dot := false) -> float:
	return dmg * float(2.0 if fight != null and fight.st == "low" else 1.0)

func life_floor(_m) -> float:
	return 0.0 if fight == null or fight.gone else 1.0

func hurt_voice(_m, dmg: float, _crit: bool) -> void:
	fight.hurt(dmg)

func shown(_m) -> Dictionary:
	return {"hide": true}

func flash_k(_m) -> float:
	return 0.0


## His double of smoke: a blow, and it is gone.
class Smoke:
	extends RefCounted
	var fight

	func step(_m, _dt, _hero) -> void:
		pass

	func reachable(_m) -> bool:
		return fight.ghost != null and fight.ghost.body.visible

	func shown(_m) -> Dictionary:
		return {"hide": true}

	func died(_m) -> void:
		fight.count("smoke struck")
		fight._part_ghost()
