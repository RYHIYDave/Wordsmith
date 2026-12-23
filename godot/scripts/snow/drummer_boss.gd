## THE DRUMMER AS THE GAME'S FIGHTS KNOW HIM (kind "drummer"; monster.gd BOSS_AI), behind battle.gd SNOW, off: his life, whether a blow
## reaches him, when he wakes and falls. What he does and how he looks is all drummer_fight.gd's, which lays him down and is asked here.
extends "res://scripts/act1/act1.gd"


static func fight(m):
	var S = m.mgr.main.snow if m.mgr != null and m.mgr.main != null else null
	return S.fight if S != null else null


func tick(_m, _dt: float, _dist: float, _hero) -> bool:
	return true


func shown(_m) -> Dictionary:
	return {"hide": true}


## (he neither pushes nor is pushed as one round thing: his legs do that, drummer_fight.gd)
func aloft(_m) -> bool:
	return true


func held_still(_m) -> bool:
	return true


func reachable(m) -> bool:
	var K = fight(m)
	return K != null and K.reached()


## (two thirds and one third of his life are his till the ice, and the drum, are gone)
func life_floor(m) -> float:
	var K = fight(m)
	return 0.0 if K == null else ceilf(m.max_life * K.bears())


func hurt_voice(m, dmg: float, crit: bool) -> void:
	var K = fight(m)
	if K != null:
		K.pained(dmg, crit)


func wakes(m, hero) -> bool:
	var K = fight(m)
	return K != null and K.found_by(hero)


func sighted(_m, _from: Vector2) -> bool:
	return true


func died(m) -> void:
	var K = fight(m)
	if K != null:
		K.die()
