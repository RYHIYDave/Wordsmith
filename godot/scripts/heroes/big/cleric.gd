## THE CLERIC'S BIG MOVE: JUDGEMENT, a charge (six_big.gd): the flail round over her head, wider with each step, striking all under it; let go, it comes down
## 3, 4.5 or 6 tiles ahead and a wave rolls on (heroes/cleric.gd singes, _go, _comes_down).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "JUDGEMENT", "verb": "BRING IT DOWN", "icon": "judge", "mark": "ring", "go": 0.3, "still": 0.2, "cast": "sixbig", "sound_in": ["equip", -3.0]}


func shaped() -> void:
	D["reach"] = four(h.kit.N["far"])
	D["r"] = float(h.kit.N["r"]) * float(h.loadout.r(2)["size"])


func holding(dt: float) -> void:
	h.kit.singes(dt)
