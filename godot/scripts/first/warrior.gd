## THE WARRIOR DRAWN NEW, ALL OF HIM (first.gd is every hero's): what he is shown in where the old pictures' choice does not say it by a name: his whirl goes round on pictures of its own from whichever
## side he began it; with the axe and the maul his blows walk; his hands are empty while his axe is out, standing and running, and he catches it. PICTURES ONLY.
extends "res://scripts/first/first.gd"

const Kit := preload("res://scripts/heroes/kit.gd")
## How far all of him has gone round as the whirl's rounds begin, a round's picture, and where its ending takes him up (art/first/warrior_more.ts hold_in, hold_on, hold_end), degrees to his left.
const ROUND_AT := 90.0
const EACH := 30.0
const ENDS_AT := -120.0

## (a whirl: which side it began from, its pictures gone by, and once it is let go how many more rounds' pictures there are to go and how fast)
var _w := {}
## (how long he has been in the picture list he is played on in by itself)
var _on := ""
var _on_t := 0.0


## A move of his played on by itself to its end: [list, picture, side], [] when it is over.
func _played_on(what: String, side: int) -> Array:
	if _on != what:
		_on = what
		_on_t = float(now["i"]) / float(lists[what]["fps"]) if now.get("name", "") == what else 0.0
	_on_t += clampf(h._clock - _clock, 0.0, 0.1)
	var i := int(_on_t * float(lists[what]["fps"]) + 0.001)
	return [what, i, side] if i < int(lists[what]["n"]) else []


## He runs in `what`, his feet gripping the floor.
func _runs(what: String, side: int) -> Array:
	var n: int = lists[what]["n"]
	if now.get("name", "") != what:
		_walked = h.walked
	return [what, posmod(int((h.walked - _walked) / float(lists[what]["stride"]) * n), n), side]


func pic(a, side: int, list: int, i: int) -> Dictionary:
	var own := _own(a, side, list)
	if own.is_empty():
		return super(a, side, list, i)
	_in_hand()
	_clock = h._clock
	_t = float(own[1]) / float(lists[own[0]]["fps"])
	return _shown(own[0], own[1], own[2])


## [list, picture, side] of what the rules have him do, [] where first.gd finds it by the old one's name.
func _own(a, side: int, list: int) -> Array:
	if not h.alive or h.in_town or (h.big != null and (h.big.st != "" or h.big.end_t >= 0.0)) or (h.roll != null and h.roll.showing()):
		_w = {}
		return []
	if h._act == "whirl" or h._act == "whirl1":
		return _whirl()
	if not _w.is_empty():
		var old := name_of(a, list)
		if h._act == "" and (old in AT_REST or (old.begins_with("hold") and _w["act"] == "whirl")):
			# (and the old pictures' own way home from the whirl, longer than his, is not looked at: he stands)
			var ends := _whirl_ends(side) if not _w.has("over") else []
			if ends.is_empty() and old.begins_with("hold"):
				_w = {"over": true, "act": "whirl", "age": 1.0e9}
				return ["stand", posmod(int(h._clock * 30.0), int(lists["stand"]["n"])), side]
			if not ends.is_empty():
				return ends
		_w = {}
	return _armed(side) if h.kit != null and arms in ["axe", "hammer"] else []


## THE WHIRL: one turn (`hold`), or wound up and round and round.
func _whirl() -> Array:
	var age: float = h._act_t * 30.0 * h._spin_k
	if _w.is_empty() or age < float(_w["age"]) or _w["act"] != h._act:
		_w = {"side": h._side, "age": 0.0, "act": h._act, "go": -1.0}
	var dt: float = age - float(_w["age"])
	_w["age"] = age
	if h._act == "whirl1" or not lists.has("hold_on"):
		return ["hold", int(age), _w["side"]]
	if h._landed:
		return _whirl_ends(h._side, dt)
	var n: int = lists["hold_in"]["n"]
	return ["hold_in", int(age), _w["side"]] if age < n else ["hold_on", int(age - n) % 12, _w["side"]]


## Let go: round till the blade stands where the ending takes it up for the side he faces now, a little quicker the further that is; then he catches himself.
func _whirl_ends(side: int, dt := -1.0) -> Array:
	if _w["act"] == "whirl1" or not lists.has("hold_end"):
		_w = {}
		return []
	if dt < 0.0:
		dt = clampf(h._clock - _clock, 0.0, 0.1) * 30.0
	if float(_w["go"]) < 0.0:
		var n: int = lists["hold_in"]["n"]
		_w["on"] = float(maxi(0, int(float(_w["age"]) - n)) % 12)
		var at: float = SPIN[_w["side"]] + ROUND_AT + EACH * float(_w["on"])
		_w["go"] = roundf(fposmod(SPIN[side] + ENDS_AT - at, 360.0) / EACH)
		_w["fast"] = maxf(1.0, float(_w["go"]) / 5.0)
		_w["to"] = side
		_w["gone"] = 0.0
	_w["gone"] = float(_w["gone"]) + dt * (float(_w["fast"]) if float(_w["gone"]) < float(_w["go"]) else 1.0)
	if float(_w["gone"]) < float(_w["go"]):
		return ["hold_on", int(float(_w["on"]) + float(_w["gone"])) % 12, _w["side"]]
	var j := int(float(_w["gone"]) - float(_w["go"]))
	if j >= int(lists["hold_end"]["n"]):
		# (its pictures over before the rules' whirl is: the last of them till then)
		if h._act != "":
			return ["hold_end", int(lists["hold_end"]["n"]) - 1, _w["to"]]
		_w = {}
		return []
	return ["hold_end", j, _w["to"]]


func winds() -> bool:
	return not _w.is_empty() and not _w.has("over") and (now.get("name", "") in ["hold_in", "hold_on"] or (now.get("name", "") == "hold" and int(now["i"]) > 2 and int(now["i"]) < 15))


## THE AXE, THE MAUL (heroes/warrior_arms.gd, first/thrower.gd)
func _armed(side: int) -> Array:
	var K = h.kit
	var was: String = now.get("name", "")
	if not K.attack.is_empty() and K.move.is_empty() and K.channel.is_empty():
		var what := "hold"
		if int(K.attack["skill"]) == 0:
			what = "tap%d" % ((int(K.chain) if K.get("chain") != null else int(h.painted._tap)) % 3 + 1)
		if int(K.attack["skill"]) > 1 or not lists.has(what):
			return []
		var way: int = K._way_of()
		if way >= 0 and lists.has("%s_walk%d" % [what, way]):
			what += "_walk%d" % way
		var L: Dictionary = lists[what]
		return [what, Kit.attack_frame({"hit": float(L["hit"]) / float(L["fps"]), "fps": float(L["fps"])}, float(K.attack["age"]), float(K.attack["wind"]), float(K.attack.get("pace", 1.0))), side]
	if arms != "axe" or not (K.hands_empty or K.caught_t >= 0.0):
		return []
	if K._way_of() >= 0:
		_on = ""
		return _runs("run_empty" if K.hands_empty else "run", side)
	# (what he threw it with is played to its end first)
	if was in ["tap3", "hold", "big_end"]:
		var on := _played_on(was, side)
		if not on.is_empty():
			return on
	_on = ""
	if K.caught_t >= 0.0:
		var j := int(K.caught_t * 30.0)
		return ["hold_end", mini(j, int(lists["hold_end"]["n"]) - 1), side]
	return ["hold_on", int(K._anim_t * 30.0) % int(lists["hold_on"]["n"]), side]


func plants() -> bool:
	return true
