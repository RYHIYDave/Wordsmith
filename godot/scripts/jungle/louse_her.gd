## THE LOUSE QUEEN as the fight's rules know her (louse.gd, a proof): only her belly is struck, only while she lies on her back.
extends RefCounted

var S = null
var _life := -1.0


func step(m, _dt: float, _hero) -> void:
	m.world = S.her_place()
	if _life >= 0.0 and m.life < _life - 0.5:
		S.was_hurt()
	# (a proof: she does not die of it)
	if m.life < m.max_life * 0.2:
		m.life = m.max_life
	_life = m.life


func shown(_m) -> Dictionary:
	return {"hide": true}


func reachable(_m) -> bool:
	return S.open_now()


func hittable(_m) -> bool:
	return S.open_now()


func aloft(_m) -> bool:
	return true


func held_still(_m) -> bool:
	return true
