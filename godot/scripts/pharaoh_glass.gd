## THE PHARAOH'S MIRROR as the game's blows know it (kind "pharaoh_glass"; monster.gd BOSS_AI): it stands where his mirror stands
## (pharaoh.gd), so that whatever any hero strikes, shoots or casts finds it as it finds a monster; a blow on it turns the light and
## does nothing else. It has no life to lose, no bar and no name.
extends "res://scripts/act1/act1.gd"

const Boss := preload("res://scripts/pharaoh_boss.gd")


func tick(m, _dt: float, _dist: float, _hero) -> bool:
	var K = Boss.king(m)
	if K != null:
		m.world = K.at + K.mirror
	m.clear_afflictions()
	return true


func shown(_m) -> Dictionary:
	return {"hide": true}


func shadowless(_m) -> bool:
	return true


func aloft(_m) -> bool:
	return true


func held_still(_m) -> bool:
	return true


## (no word rises from it: monster.gd _take)
func wordless() -> bool:
	return true


func absorbs(m) -> bool:
	var K = Boss.king(m)
	if K != null and K.awake:
		K.glass_struck()
	return true


func reachable(m) -> bool:
	var K = Boss.king(m)
	return K != null and K.awake and K.state == "throne" and m.state != "rise"


func seen_by(_m) -> bool:
	return true
