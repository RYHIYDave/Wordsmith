## THE ASSASSIN'S BIG MOVE: JUGGLING, a charge (six_big.gd): walking on at 40%, 3, 6 or 9 knives in the air; let go, they fly out in a fan, stick, and
## tear loose back to him (heroes/assassin.gd _go, _knives_go).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "JUGGLING", "verb": "THROW THE KNIVES", "icon": "volley", "mark": "line", "walk": 0.4, "go": 0.25, "still": 0.1, "cast": "sixbig", "sound_in": ["equip", -3.0]}


func shaped() -> void:
	D["reach"] = float(h.kit.N["far"])
