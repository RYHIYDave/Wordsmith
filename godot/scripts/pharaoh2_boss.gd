## THE PHARAOH MADE AGAIN as the game's fights know him (kind "pharaoh2"; monster.gd BOSS_AI): his life, how deep a blow bites, when he
## wakes and falls. What he does and how he looks is all pharaoh2.gd's, which lays him down in his room (begun_in) and is asked here.
extends "res://scripts/act1/act1.gd"


## (his room's king: pharaoh2.gd; null where there is none)
static func king(m):
	var P = m.mgr.main.pyramid if m.mgr != null and m.mgr.main != null else null
	return P.king2 if P != null and P.get("king2") != null else null


func tick(m, dt: float, _dist: float, _hero) -> bool:
	var K = king(m)
	if K != null:
		K.mind(m, dt)
	return true


func shown(_m) -> Dictionary:
	return {"hide": true}


func shadowless(_m) -> bool:
	return true


## (his own feet carry him: he is not pushed, nor pushes)
func aloft(_m) -> bool:
	return true


func held_still(_m) -> bool:
	return true


## (he can be struck at any time but in the tearing, which is a scene, and while he is a statue)
func reachable(m) -> bool:
	var K = king(m)
	return K != null and K.scene == null and K.state in ["wound", "bare"]


func bitten(m) -> float:
	var K = king(m)
	return 1.0 if K == null else K.bitten()


## (half his life is his till he has torn himself open)
func life_floor(m) -> float:
	var K = king(m)
	return 0.0 if K == null else K.life_floor(m)


func hurt_voice(m, dmg: float, crit: bool) -> void:
	var K = king(m)
	if K != null:
		K.pained(dmg, crit)


func hittable(m) -> bool:
	var K = king(m)
	return K != null and K.awake


## (as the hero comes into his room)
func wakes(m, hero) -> bool:
	var K = king(m)
	return K != null and K.come_in(hero)


func seen_by(_m) -> bool:
	return true


func sighted(_m, _from: Vector2) -> bool:
	return true


func died(m) -> void:
	var K = king(m)
	if K != null:
		K._dies()
