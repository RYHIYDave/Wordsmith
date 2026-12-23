## THE PHARAOH AS THE GAME'S FIGHTS KNOW HIM (kind "pharaoh"; monster.gd BOSS_AI): his life, whether a blow reaches him, when he
## wakes and falls. What he does and how he looks is all pharaoh.gd's, which lays him down in his room (begun_in) and is asked here.
extends "res://scripts/act1/act1.gd"


## (his room's king: pharaoh.gd; null where there is none)
static func king(m):
	var P = m.mgr.main.pyramid if m.mgr != null and m.mgr.main != null else null
	return P.king if P != null and P.get("king") != null else null


func tick(m, dt: float, _dist: float, _hero) -> bool:
	var K = king(m)
	if K != null:
		K.mind(m, dt)
	return true


func shown(_m) -> Dictionary:
	return {"hide": true}


func shadowless(_m) -> bool:
	return true


## (he is nowhere on the floor to be pushed, nor to push)
func aloft(_m) -> bool:
	return true


func held_still(_m) -> bool:
	return true


func reachable(m) -> bool:
	var K = king(m)
	return K != null and K.reached()


## THE ARMOUR OF LIGHT: while the beam is on his disc a blow does next to nothing, and rings.
func absorbs(m) -> bool:
	var K = king(m)
	return K != null and K.turns_away(m)


## (no word rises: the ring, the beam and the glass say it)
func wordless() -> bool:
	return true


## (half his life is his till the great moment is over)
func life_floor(m) -> float:
	var K = king(m)
	return 0.0 if K == null else maxf(ceilf(m.max_life * 0.5) if not K.unwound() else 0.0, K.bears(m))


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
		K.begin("die")
