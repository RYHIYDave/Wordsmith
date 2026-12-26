## THE GLADIATOR'S BIG MOVE: THE DISCUS, a charge (six_big.gd): walking on at 35%, the shield swung back; let go, it leaps from one to the next, 3, 5 or 8
## hits (heroes/gladiator.gd _go, _goes_on).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE DISCUS", "verb": "THROW THE DISCUS", "icon": "discus", "mark": "line", "walk": 0.35, "go": 0.3, "still": 0.15, "cast": "sixbig", "sound_in": ["equip", -3.0], "leaves": ["spot", 1.0]}


func shaped() -> void:
	D["reach"] = float(h.kit.N["first"])
	D["mark"] = "" if h.has("glring") else "line"


func waits() -> bool:
	return not h.kit.discs.is_empty()
