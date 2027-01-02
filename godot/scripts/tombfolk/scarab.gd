## THE SCARABS: ONE MONSTER IS SIX OF THEM, and six monsters are one swarm (swarm_mind.gd), which moves, heaps itself up and goes over him as one. What
## his blow kills are the six it falls on; they lie on their backs, and the rest run on.
extends "res://scripts/tombfolk/tomb.gd"

const ACTS := [{"id": "tomb_scarab:wave", "clip": "attack", "long": 1.0, "hit": 0.7, "dmg": 1.5, "cooldown": 0.0, "first": 0.0, "after": 1.6, "near": 0.0, "far": 1.8, "forced": true}]
var mind = null


func gait() -> Dictionary:
	return {"pace": 1.0, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 0.0, "slack": 0.0, "trueBack": true}


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"who": 0}


func shown(_m) -> Dictionary:
	return {"hide": true}


func shadowless(_m) -> bool:
	return true


func aloft(m) -> bool:
	return not m.dead


func tick(m, _dt: float, _dist: float, _hero) -> bool:
	m.state = "chase"
	if mind == null:
		# (one come alone, not of the floor's laying: a small swarm of its own)
		var D = floor_of(m)
		if D != null and "_tomb" in D and D._tomb != null:
			D._tomb.swarm([m])
	return true


func died(m) -> void:
	if mind != null:
		mind.fell(m)
