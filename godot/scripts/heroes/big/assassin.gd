## THE ASSASSIN'S BIG MOVE: JUGGLING, a charge (six_big.gd): walking on at 40%, 3, 6 or 9 knives in the air; let go, they fly out in a fan, stick, and
## tear loose back to him (heroes/assassin.gd _go, _knives_go).
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "DAGGER STORM", "verb": "THROW THE KNIVES", "icon": "juggle", "mark": "line", "walk": 0.4, "go": 0.25, "still": 0.1, "cast": "sixbig", "sound_in": ["equip", -3.0], "leaves": ["spot", 0.6]}


func shaped() -> void:
	D["reach"] = float(h.kit.N["far"])
	# (NINE SHEATHS, heroes/assassin_own.gd: no wait and no charge; he opens his cloak as wide as he has knives)
	if h.kit.wears("assheaths"):
		var n: int = h.kit.own_u.loaded
		D["cooldown"] = 0.05
		D["steps"] = [0.0, 0.0 if n > 3 else 9e9, 0.0 if n > 6 else 9e9]


## (NINE SHEATHS: with none loaded there is nothing to throw)
func _can(hooked: bool) -> bool:
	if h.kit.wears("assheaths"):
		if h.kit.own_u.loaded <= 0:
			h.kit.tell("No knives loaded")
			return false
		if h.kit.charges[2] < 1 and float(h.kit.cd[2]) > 0.0 and not h.kit.roll_busy():
			h.kit.charges[2] = 1
			h.kit.cd[2] = 0.0
	return super(hooked)


func go_list() -> String:
	var n: String = ["big_go_1", "big_go_1", "big_go_2", "big_go"][clampi(last_step, 0, 3)]
	return n if h.art.named(n) >= 0 else "big_go"


## He stays low till they are to tear loose: his fingers snap (big_end's blow) as they do.
func waits() -> bool:
	var snap: float = 0.233
	return h.kit.knives.any(func(q): return q["st"] == "out" or q["st"] == "in" and float(q["t"]) < float(h.kit.N["stick"]) - snap)
