## THE NECROMANCER DRAWN NEW, THE RAVEN QUEEN (first.gd): what of hers is more than pictures. What she does, whom, how hard and how far stays heroes/necromancer.gd's.
##   WHICH PICTURE: her three sweeps, the scythe levelled, the string she draws the dead up on, and the Harvest, by the clock of the move itself (`_hers`); everything else as first.gd finds it by its name.
##   THE HARVEST: her scythe goes round and round low over the floor (list `flying`), and half of her wing feathers are ravens that fly round it (`flock`): out with it, back with it, and into her.
## Her dead stay the game's own (heroes/necromancer_look.gd, which shows what flies: `flies`).
extends "res://scripts/first/first.gd"

## The picture of each sweep from which the next may be wound up straight out of it, and the last one (src/art/first/raven_moves.ts).
const FLOWS := [[20, 38], [18, 32], [22, 29]]
## Later than that, on her way home, through pictures she has (made by tools/first/raven_late.ts).
const LATE := preload("res://scripts/first/necromancer_late.gd")
## How many ravens, by the step of the charge.
const FLOCK := [7, 9, 12]
## How high they fly and the scythe lies, dots.
const SKY := 44.0
const LOW := 10.0

var _tap := {}
var _was_attack := {}
## (whom she has raised so far, and when she began to draw one up; -1: she does not)
var _risen := -1
var _raise := -1.0
var _drawn := "raise"
## (the blow that has just rocked her: [list, when])
var _hurt: Array = []
## Her ravens: {x, y: where, tiles; up: dots; v: which way they go; a: each one's own place round the scythe; go: they come home}
var flock: Array = []
var _thrown := -1.0
var _caught := -1.0
var _clocked := 0.0


func large() -> bool:
	return true


func pic(a, side: int, list: int, i: int) -> Dictionary:
	as_worn()
	var q := _hers(a, list)
	if q.is_empty():
		return super(a, side, list, i)
	_in_hand()
	_clock = h._clock
	var n: int = lists[q[0]]["n"]
	var j := clampi(q[1], 0, n - 1)
	_t = j / float(lists[q[0]]["fps"])
	return _shown(q[0], j, side)


func _moving() -> bool:
	return h.kit._way_of() >= 0


## Which way sweep `b` is wound up: "tap" out of the one before it, "in" out of where else she is.
func _wound(b: int) -> String:
	var was := (b + 2) % 3
	var name_: String = now.get("name", "")
	var out: bool = name_ == "tap%d" % (was + 1) and int(now["i"]) >= int(FLOWS[was][0]) and int(now["i"]) <= int(FLOWS[was][1])
	if b == 0:
		return "in1" if out else "tap1"
	return "tap%d" % (b + 1) if out else "in%d" % (b + 1)


## Her pictures into sweep `b` where she is still on her way home from the one before it; [] she is not.
func _late(b: int) -> Array:
	var was := (b + 2) % 3
	if now.get("name", "") != "tap%d" % (was + 1) or int(now["i"]) <= int(FLOWS[was][1]):
		return []
	var ways: Array = LATE.WAYS[was]["ways"]
	return ways[clampi(int(now["i"]) - int(LATE.WAYS[was]["from"]), 0, ways.size() - 1)]


## Picture of a move whose blow lands at `wind` seconds, `t` seconds after it began: its pictures before the blow take as long as the wind-up does.
func _by(what: String, t: float, wind: float, pace := 1.0) -> int:
	var hit := float(lists[what]["hit"])
	return int(t / maxf(0.01, wind) * hit + 0.01) if t < wind else int(hit) + int((t - wind) * 30.0 * pace + 0.01)


## [list, picture] of her own moves by their own clock; [] none of them.
func _hers(a, list: int) -> Array:
	var kit = h.kit
	if kit == null or not h.alive or not kit.has_method("raise_at"):
		_tap = {}
		_raise = -1.0
		return []
	var what := name_of(a, list)
	if h.big != null and (h.big.st != "" or what.begins_with("big_")):
		_tap = {}
		_raise = -1.0
		return _harvest(what)
	var at: Dictionary = kit.attack
	if at.is_empty():
		_was_attack = {}
	elif not is_same(at, _was_attack):
		_was_attack = at
		_raise = -1.0
		_hurt = []
		var began: float = kit._clock - float(at["age"])
		if int(at["skill"]) == 0:
			var b := clampi(int(at.get("blow", 0)), 0, 2)
			_tap = {"n": "tap%d" % (b + 1), "in": _wound(b), "late": _late(b), "at": began, "wind": float(at["wind"]), "pace": clampf(float(at.get("pace", 1.0)), 0.8, 2.0)}
		elif int(at["skill"]) == 1:
			# (with none of hers up the hold draws one out of the ground beside her)
			_tap = {"n": "hold" if kit.up() > 0 else "raise", "in": "", "at": began, "wind": float(at["wind"]), "pace": 1.0}
		else:
			_tap = {}
	if (h.roll != null and h.roll.get("mv") is Dictionary and not (h.roll.mv as Dictionary).is_empty()) or what in ["roll", "struck_f", "struck_b"]:
		_tap = {}
		_raise = -1.0
		_risen = kit.risen
		return []
	# SHE IS STRUCK: told to painted_moves.gd, which shows it of others; of her here, where she stands and does nothing else
	if h.painted != null and h.painted._struck != "":
		_hurt = [h.painted._struck, kit._clock]
		h.painted._struck = ""
	if not _tap.is_empty():
		var j := _by(_tap["n"], kit._clock - float(_tap["at"]), float(_tap["wind"]), float(_tap["pace"]))
		var L: Dictionary = lists[_tap["n"]]
		# (she goes as she strikes: her legs run, the upper half fights)
		if str(_tap["n"]).begins_with("tap") and _moving():
			var w := "%s_walk%d" % [_tap["n"], 2 if kit._way_of() == 2 else 0]
			if j < int(lists[w]["n"]) and not at.is_empty():
				return [w, j]
		elif not _tap.get("late", []).is_empty() and j < int(L["hit"]):
			var w: int = _tap["late"][clampi(j, 0, _tap["late"].size() - 1)]
			var b := int(str(_tap["n"]).right(1)) - 1
			return [["tap%d" % ((b + 2) % 3 + 1), _tap["n"], "in%d" % (b + 1)][w / 100], w % 100]
		elif str(_tap["in"]).begins_with("in") and j < int(lists[_tap["in"]]["n"]) and j < int(L["hit"]):
			return [_tap["in"], j]
		# (one of hers got up of it, and she strikes no more: her left hand lets go of the shaft and draws him up)
		if kit.risen != _risen and _risen >= 0 and at.is_empty() and not kit.firing and not _moving() and str(_tap["n"]).begins_with("tap") and j > int(L["hit"]) + 11 and j < 44:
			_drawn = str(_tap["n"]).replace("tap", "raise")
			_tap = {}
		elif j < int(L["n"]) and (not at.is_empty() or not _moving()):
			if str(_tap["n"]) == "raise" or str(_tap["n"]) == "hold":
				_risen = kit.risen
			return [_tap["n"], j]
		_tap = {}
	# THE DEAD GET UP: one or more at once, one string
	if _risen < 0:
		_risen = kit.risen
	if kit.risen != _risen and at.is_empty():
		_risen = kit.risen
		_raise = kit._clock if not _moving() and not h.in_town else -1.0
		if not str(now.get("name", "")) == _drawn.replace("raise", "tap"):
			_drawn = "raise"
	if _raise >= 0.0:
		var j := int((kit._clock - _raise) * 30.0 + 0.01)
		if j < int(lists[_drawn]["n"]) and not _moving() and at.is_empty():
			return [_drawn, j]
		_raise = -1.0
	if not _hurt.is_empty():
		var j := int((kit._clock - float(_hurt[1])) * 30.0 + 0.01)
		if j < int(lists[_hurt[0]]["n"]) and not _moving() and at.is_empty():
			return [_hurt[0], j]
		_hurt = []
	return []


## THE HARVEST: wound up deeper with each step, she creeps with it; let go; her hand stays out after it till it is home.
func _harvest(what: String) -> Array:
	var kit = h.kit
	_risen = kit.risen
	if h.big.st == "hold" or what == "big_in":
		_thrown = -1.0
		_caught = -1.0
		if _moving() and float(h.big.t) > 0.15 and h.big.st == "hold":
			return ["big_walk", posmod(int(h.walked / float(lists["big_walk"]["stride"]) * int(lists["big_walk"]["n"])), int(lists["big_walk"]["n"]))]
		if what == "big_in":
			return ["big_in", int(float(h.big.t) * 30.0)]
		var k := clampi(int(h.big.steps), 1, 3)
		return ["big_%d" % k, int(kit._clock * 30.0) % int(lists["big_1"]["n"])]
	if _thrown < 0.0:
		_thrown = float(h.big._gone_at) if h.big.get("_gone_at") != null else kit._clock
	var j := int((kit._clock - _thrown) * 30.0 * float(lists["big_go"]["hit"]) / 8.0 + 0.01)
	if j < int(lists["big_go"]["n"]) and (not kit.wheels.is_empty() or j < 12):
		_caught = -1.0
		return ["big_go", j]
	if not kit.wheels.is_empty():
		return ["big_wait", j % int(lists["big_wait"]["n"])]
	if _caught < 0.0:
		_caught = kit._clock
	return ["big_end", int((kit._clock - _caught) * 30.0 + 0.01)]


# --- what flies ---

## What of hers flies now (heroes/necromancer_look.gd `stand`): [{key, f: the picture, at: tiles, up: dots, big}].
func flies() -> Array:
	var kit = h.kit
	var out: Array = []
	var dt := clampf(kit._clock - _clocked, 0.0, 0.1)
	_clocked = kit._clock
	var air: Array = []
	for w in kit.wheels:
		air.append({"at": Vector2(w["x"], w["y"]), "t": float(w["t"]), "step": int(w["step"]), "big": clampf(float(w["wide"]) / 1.0, 0.8, 1.25), "way": w["dir"], "back": w["back"]})
	# (out of her hands, and not on its way yet: a picture or two)
	if air.is_empty() and now.get("name", "") == "big_go" and int(now["i"]) >= int(now["L"]["hit"]) + 1 and int(now["i"]) < 12:
		air.append({"at": h.world + h.face * 0.9, "t": 0.0, "step": int(kit.last_big.get("step", 1)), "big": 0.9, "way": h.face, "back": false})
	for k in air.size():
		var q: Dictionary = air[k]
		var L: Dictionary = lists["flying"]
		out.append({"key": "scythe%d" % k, "f": file.frame(int(L["at"][0][int(float(q["t"]) * 30.0) % int(L["n"])])), "at": q["at"], "up": LOW, "big": q["big"]})
	_fly(dt, air)
	var R: Dictionary = lists["raven"]
	for k in flock.size():
		var b: Dictionary = flock[k]
		out.append({"key": "raven%d" % k, "f": file.frame(int(R["at"][_side_of(b["v"])][int(kit._clock * 20.0 + k * 2.3) % int(R["n"])])), "at": Vector2(b["x"], b["y"]), "up": float(b["up"]), "big": 1.0})
	return out


static func _side_of(v: Vector2) -> int:
	return [0, 2, 3, 4, 5, 6, 1, 7][posmod(roundi(rad_to_deg(atan2(v.y, v.x)) / 45.0), 8)]


## THE RAVENS: out of her shoulders as she lets go, round the scythe in a ring that is never still, and back into her with it.
func _fly(dt: float, air: Array) -> void:
	if flock.is_empty() and not air.is_empty() and now.get("name", "") in ["big_go", "big_wait"]:
		var n: int = FLOCK[clampi(int(air[0]["step"]), 1, 3) - 1]
		for k in n:
			var a := TAU * k / n
			flock.append({"x": h.world.x + 0.35 * cos(a), "y": h.world.y + 0.35 * sin(a), "up": 52.0 + 14.0 * sin(a * 2.0), "v": h.face, "a": a, "r": 0.9 + 0.5 * absf(sin(a * 3.7)), "h": 26.0 + 26.0 * absf(cos(a * 2.3)), "late": 0.03 * (k % 4), "on": k % maxi(1, air.size())})
	var home := air.is_empty()
	for b in flock:
		b["late"] = float(b["late"]) - dt
		if float(b["late"]) > 0.0:
			continue
		b["a"] = float(b["a"]) + dt * 6.5
		var p := Vector2(b["x"], b["y"])
		var to: Vector2 = h.world
		var up := 56.0
		if not home:
			var q: Dictionary = air[int(b["on"]) % air.size()]
			to = (q["at"] as Vector2) + Vector2.from_angle(float(b["a"])) * float(b["r"]) * float(q["big"])
			up = float(b["h"]) + 5.0 * sin(float(b["a"]) * 2.0)
		var go := p.lerp(to, 1.0 - exp(-dt * (16.0 if home else 11.0)))
		if go.distance_to(p) > 0.004:
			b["v"] = (b["v"] as Vector2).lerp((go - p).normalized(), 0.45)
		b["x"] = go.x
		b["y"] = go.y
		b["up"] = lerpf(float(b["up"]), up, 1.0 - exp(-dt * 9.0))
	if home:
		flock = flock.filter(func(b): return Vector2(b["x"], b["y"]).distance_to(h.world) > 0.28)


# --- her blows ---

## NOBODY IS MOVED BY A HIT.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	if i == 0 and strikes():
		return {}
	var out: Vector2 = m.world - h.world
	return {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0 if quiet or i == 2 else 1, "shove": 0.0, "throw": 0.0, "high": 0.0, "chips": 0.7}


# --- the scythe she has found, and the word on her trail ---

## The five tones of her steel as painted (src/art/first/raven.ts STEELS), darkest first; the same of each scythe she finds.
const STEEL := {"#0d1225ff": 0, "#1a2441ff": 0, "#324463ff": 1, "#587491ff": 2, "#8fabc3ff": 3, "#cfe2efff": 4, "#5e6c8dff": 2, "#d4e0edff": 4}
const SCYTHES := {"spine": ["#3a2c40", "#6e5a58", "#a88c70", "#d8c098", "#f6ecd0"], "moon": ["#1c1a50", "#3a3c8c", "#6a7ccc", "#a8bcf0", "#eef4ff"], "thorn": ["#10241e", "#1e4636", "#3c7454", "#7cb080", "#d6f0c4"]}
const TRAIL := {"#167fb4ff": 5, "#22b4d6ff": 4, "#3fd9e8ff": 3, "#9df6f2ff": 2, "#ffffffff": 0}
var _lists := {}
var _word := [-1, 0]


func _list_for(look_: String) -> Texture2D:
	if not _lists.has(look_):
		var cols := PackedByteArray()
		for i in file.cols.size() / 4:
			var k := Color8(file.cols[i * 4], file.cols[i * 4 + 1], file.cols[i * 4 + 2], file.cols[i * 4 + 3])
			var c := "#" + k.to_html()
			if look_.begins_with("word "):
				k = Color(swipe().TONES[look_.trim_prefix("word ")][TRAIL[c]]) if TRAIL.has(c) else k
			elif STEEL.has(c) and SCYTHES.has(look_):
				k = Color(SCYTHES[look_][STEEL[c]])
			cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		_lists[look_] = File._list(cols)
	return _lists[look_]


var _dress := ""
## The scythe she carries: laid on all her sheets at once.
func as_worn() -> void:
	var to: String = ["", "spine", "moon", "thorn"][h.kit.weapon_look(h.kit.Bodies)] if h.kit != null and h.kit.has_method("weapon_look") else ""
	if to == _dress:
		return
	_dress = to
	file.dress(_list_for(to))


func _worded_trail() -> void:
	if _stroke == null or not _stroke.visible or swipe() == null or now.is_empty():
		return
	if int(_word[0]) != _blow:
		_word = [_blow, swipe().of(h).row_of(0 if str(now["name"]).begins_with("tap") else 2)]
	if int(_word[1]) > 0:
		_stroke.texture = file.frame(int(now["L"]["over"][now["side"]][now["i"]]))["tex"]
		_stroke.material = Ink.over(null, _list_for("word " + swipe().NAMES[int(_word[1])]))


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	_worded_trail()


func gone() -> void:
	super()
	flock.clear()
