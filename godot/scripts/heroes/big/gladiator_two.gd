## THE GLADIATOR WITH TWO SWORDS, HIS BIG MOVE: OVER THEIR HEADS, a charge (six_big.gd): he sinks lower on the leg he will leap from; let go, he goes up the first one and on from
## shoulder to shoulder, 3, 5 or 8 of them, a cut down before him on each, and home with a turn. Where he is and whom he cuts: heroes/gladiator.gd _heads. Nothing touches him in the air.
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "OVER THEIR HEADS", "verb": "LEAP OVER THEIR HEADS", "icon": "heads", "mark": "line", "walk": 0.0, "go": 60.0, "still": 0.2, "safe": true, "cast": "sixbig", "sound_in": ["equip", -3.0], "leaves": ["him", 1.0]}


func shaped() -> void:
	D["reach"] = float(h.kit.N["up_to"])


## (it lasts as long as he is up there)
func going(_dt: float, _k: float) -> void:
	h._invuln = maxf(h._invuln, 0.05)
	if h.kit.heads.is_empty():
		t = _go_for


func forget() -> void:
	if h != null and h.kit != null and h.kit.get("heads") != null:
		h.kit.come_down()


const LANDS := 6
func picture(side: int) -> Array:
	if not h.kit.own() or st == "hold":
		return super(side)
	var p: Array = []
	var q: Dictionary = h.kit.heads
	if st == "go" and not q.is_empty():
		var u: float = clampf(float(q["t"]) / float(q["dur"]), 0.0, 1.0)
		match str(q["st"]):
			"up":
				p = pic("big_go", 0.0, "stretch", minf(u, 0.999))
			"on":
				# (over from the last one, then the cut that lands as his foot does)
				p = pic("over_leap", 0.0, "stretch", minf(u / 0.55, 0.999)) if u < 0.55 else pic("over_cut", (u - 0.55) / 0.45 * 5.0 / 30.0, "once")
			"cut":
				p = pic("over_cut", (5.0 + u * 3.0) / 30.0, "once")
			"home":
				p = pic("big_end", u * LANDS / 30.0, "once")
	elif st == "end" or end_t >= 0.0:
		var i: int = LANDS + floori((t if st == "end" else end_t) * 30.0)
		if i >= int(h.art.lists["big_end"]["n"]):
			end_t = -1.0
			return []
		p = pic("big_end", i / 30.0, "once")
	if not p.is_empty() and p[2] == h.art:
		h.kit._shown = [h.kit.Art.name_of(int(p[0])), int(p[1])]
	return p
