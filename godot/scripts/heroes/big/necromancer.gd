## THE NECROMANCER'S BIG MOVE: THE HARVEST, a charge (six_big.gd). While she holds the scythe up her skeletons climb the blade, one after another; let go
## it flies 5, 7 or 9 tiles and back to her (heroes/necromancer.gd _go, _wheels_go).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE HARVEST", "verb": "THROW THE SCYTHE", "icon": "harvest", "mark": "line", "go": 0.3, "still": 0.2, "cast": "sixbig", "sound_in": ["equip", -3.0]}


func shaped() -> void:
	D["reach"] = four(h.kit.N["far"])


func holding(dt: float) -> void:
	h.kit.climbs(dt)


func waits() -> bool:
	return not h.kit.wheels.is_empty()
