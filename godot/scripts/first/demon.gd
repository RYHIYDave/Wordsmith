## THE DEMON DRAWN NEW, A BEAST OFF ITS LEASH (first.gd): which of his pictures is when (src/art/demon_beast.ts, tools/first/demon_lists.ts). What he does, whom, how hard and how far stays his kit's (demon_kit.gd).
##   HIS RAKES flow into each other: as long as he goes on, the next is wound up out of the one before it as soon as that one's way home reaches the picture the next begins in, and its blow lands when the rules' does.
##   HE RUNS on all fours, off out of his stand and back into it; on the run only his legs are others under the same rake.
##   HELLGATE step by step, each slip down once. What the floor does is demon_look.gd's and demon_big.gd's.
##   HIS COLOURS are those of his ring as wide as it is and of the talons he holds (`more.hot`, `more.kinds`).
extends "res://scripts/first/first.gd"

const Inks := preload("res://scripts/heroes/demon_inks.gd")
const TAPS := ["tap1", "tap2", "tap3"]
const STEPS := 12

## (the picture he is in, with what is between two)
var _f := 0.0
var _what := ""
var _attack := {}
## (the rake that is being wound up before its time; -1 none)
var _lead := -1
var _off := -1.0
var _step_at := [0.0, 0.0, 0.0, 0.0]
var _big_was := ""
var _coloured := Vector2i(-1, -1)
static var _lists_of := {}


func pic(a, side: int, list: int, i: int) -> Dictionary:
	as_worn()
	var dt := clampf(h._clock - _clock, 0.0, 0.1)
	var q := _his(a, list, dt)
	if q.is_empty():
		_what = ""
		_off = -1.0
		_lead = -1
		return super(a, side, list, i)
	_in_hand()
	_clock = h._clock
	_what = q[0]
	_f = q[1]
	var j := clampi(int(_f + 0.001), 0, int(lists[_what]["n"]) - 1)
	_t = j / float(lists[_what]["fps"])
	return _shown(_what, j, side)


## [list, picture with what is between] by his own clock; [] as first.gd finds it by its name (his roll, a blow that rocks him, his fall).
func _his(a, list: int, dt: float) -> Array:
	var K = h.kit
	if K == null or not h.alive:
		return []
	var B = h.big
	if B != null and (B.st != "" or B.end_t >= 0.0):
		return _gate(B)
	_big_was = ""
	if K.roar_t >= 0.0:
		return ["roar", K.roar_t * 30.0]
	var name_ := name_of(a, list)
	if not K.attack.is_empty() and K.channel.is_empty() and K.move.is_empty():
		var s: int = K.attack["skill"]
		if s == 0 and h.loadout.id(0) == "dmrake":
			return _rake(K, dt)
		_lead = -1
		if s == 1 and h.loadout.id(1) == "dmdamning":
			var hit := float(lists["hold"]["hit"])
			var age := float(K.attack["age"])
			var wind := maxf(0.01, float(K.attack["wind"]))
			return ["hold", age / wind * hit if age < wind else hit + (age - wind) * 30.0]
		return []
	if name_.begins_with("struck") or name_ in ["roll", "fall"] or not K.move.is_empty() or h._act != "":
		return []
	return _free(K, name_, dt)


func _walk(what: String, K) -> String:
	var way: int = K._way_of()
	return what if way < 0 else what + ("_walk2" if way == 2 else "_walk0")


func _plain(what: String) -> String:
	return what.get_slice("_", 0)


func _intends() -> bool:
	return h.auto_attack or Input.is_action_pressed("attack")


func _rake(K, dt: float) -> Array:
	var b: int = K.attack.get("blow", 0)
	var hit := float(lists[TAPS[b]]["hit"])
	var age := float(K.attack["age"])
	var wind := maxf(0.01, float(K.attack["wind"]))
	if not is_same(_attack, K.attack):
		_attack = K.attack
		# (wound up already as the one before it came home: it goes on from there)
		if _lead != b or not _what.begins_with(TAPS[b]):
			_f = 0.0
			_after_third = b == 0 and _plain(_what) == "tap3" and _f >= 0.0
		_lead = -1
	if age < wind:
		_f = _wound(_f, hit, wind - age, dt)
	else:
		# (the blow in the very picture the rules land it)
		var next := float(file.d["more"]["next"][b])
		var left := float(K.swing_t)
		_f = hit if _f < hit else minf(next, _f + dt * maxf(30.0, (next - _f) / maxf(0.03, left)))
		if _f >= next:
			return _home(K, b, next, dt)
	return [_rake_list(b, K, _f), _f]


var _after_third := false


func _rake_list(b: int, K, f: float) -> String:
	if b == 0 and _after_third and K._way_of() < 0 and f < float(lists["tap1_on"]["n"]):
		return "tap1_on"
	return _walk(TAPS[b], K)


## A wind-up at picture `f` whose blow lands in `left` seconds: up to three pictures before it in all the time there is, those three as fast as they were drawn.
func _wound(f: float, hit: float, left: float, dt: float) -> float:
	var quick := minf(0.1, left + dt)
	var upto := hit - 3.0
	if left > quick and f < upto:
		return minf(upto, f + (upto - f) * minf(1.0, dt / maxf(0.001, left - quick + dt)))
	return minf(hit - 0.01, maxf(f, hit - 3.0 * left / 0.1))


## Out of rake `b`, in the picture the next begins in: the next one wound up at once if he goes on, else his way home.
func _home(K, b: int, next: float, dt: float) -> Array:
	if _intends() and float(K.swing_t) > 0.0:
		var n := (b + 1) % 3
		_lead = n
		_after_third = b == 2
		return [_rake_list(n, K, 0.0), 0.0]
	return [_walk(TAPS[b], K), next + dt * 30.0]


## Free: a rake's way home or the next one's wind-up, off, the run, the stop, the stand.
func _free(K, name_: String, dt: float) -> Array:
	var goes: bool = K._way_of() >= 0 if not h.in_town else (name_.ends_with("run") or name_ == "town_walk" or list_runs(name_))
	var was := _plain(_what)
	if _lead >= 0:
		if _intends() and float(K.swing_t) > 0.0 and was == TAPS[_lead]:
			var hit := float(lists[TAPS[_lead]]["hit"])
			var wind := (float(K.THIRD_WIND) if _lead == 2 else float(K._def(0)["windup"])) / maxf(0.01, h.tap_pace())
			_f = minf(_wound(_f, hit, float(K.swing_t) + wind, dt), hit - 4.0)
			return [_rake_list(_lead, K, _f), _f]
		# (he does not go on: down again the way he came up)
		if was == TAPS[_lead] and _f > 1.0 and not goes:
			_f -= dt * 30.0
			return [_rake_list(_lead, K, _f), _f]
		var b := (_lead + 2) % 3
		_lead = -1
		if not goes:
			return [TAPS[b], float(file.d["more"]["next"][b])]
	if goes:
		if _what == "run":
			return ["run", fposmod(_f + _gone(), 20.0)]
		# (off out of his stand; out of a rake or a roll he is in the run at once)
		if _what == "go":
			_f += dt * 30.0
			if _f < float(lists["go"]["n"]):
				return ["go", _f]
		elif _what in ["stand", "roar"] or (_what.begins_with("halt") and _f > 7.0):
			return ["go", 0.0]
		_walked = h.walked
		return ["run", float(file.d["more"]["into"])]
	_walked = h.walked
	if _what == "run":
		var r := int(roundf(_f / 5.0)) % 4
		return ["halt" if r == 0 else "halt_%d" % (r * 5), 0.0]
	if _what != "" and was != "stand" and lists.has(_what):
		if _what == "go":
			if _f < 4.0:
				return ["stand", 0.0]
			return ["halt_15", 0.0]
		var on: String = TAPS[TAPS.find(was)] if was in TAPS and _what != "tap1_on" else _what
		_f += dt * float(lists[on]["fps"])
		if _f < float(lists[on]["n"]):
			return [on, _f]
		return ["stand", 0.0]
	return ["stand", fposmod((_f if _what == "stand" else 0.0) + dt * float(lists["stand"]["fps"]), float(lists["stand"]["n"]))]


func list_runs(name_: String) -> bool:
	return name_ in ["run", "run1", "run2", "run3"] or h._list == 2


## How many pictures of his run he has gone since he was last asked: by the ground he covered.
func _gone() -> float:
	var d := maxf(0.0, h.walked - _walked)
	_walked = h.walked
	return d / float(lists["run"]["stride"]) * 20.0


## HELLGATE: [list, picture] by its own clock.
func _gate(B) -> Array:
	if B.st == "hold":
		if _big_was != "hold":
			_big_was = "hold"
			_step_at = [0.0, 0.0, 0.0, 0.0]
		var in_ := float(lists["big_in"]["n"]) / 30.0
		var s := clampi(B.steps, 0, 3)
		for k in range(1, s + 1):
			if float(_step_at[k]) == 0.0:
				_step_at[k] = maxf(in_, B.t) if k == 1 else maxf(float(_step_at[k - 1]) + 0.8, B.t)
		while s > 0 and B.t < float(_step_at[s]):
			s -= 1
		if s == 0:
			return ["big_in", minf(B.t * 30.0, 23.0)]
		var f: float = (B.t - float(_step_at[s])) * 30.0
		return ["big_3", fmod(f, 16.0)] if s == 3 else ["big_%d" % s, minf(f, 23.0)]
	if B.st == "go":
		if _big_was != "go":
			_big_was = "go"
			_drops = ""
			if _what == "big_in" or (_what == "big_1" and _f < 12.0):
				_drops = "big_drop_1"
			elif _what == "big_1" or (_what == "big_2" and _f < 12.0):
				_drops = "big_drop_2"
		var f: float = clampf(B.t / maxf(0.001, B._go_for), 0.0, 0.9999) * 16.0
		if f < 2.6 and _drops != "":
			return [_drops, f * 3.0 / 2.6]
		return ["big_go", f]
	_big_was = ""
	var e: float = B.end_t * 30.0
	if e >= float(lists["big_end"]["n"]):
		B.end_t = -1.0
		return ["stand", 0.0]
	return ["big_end", e]


var _drops := ""


## His colours: his ring's width in twelve steps, the talons he holds.
func as_worn() -> void:
	var K = h.kit
	if K == null or not "blaze" in K:
		return
	var look = K.look if is_instance_valid(K.look) else null
	var k := 0.0
	if look != null and look.has_method("heat"):
		k = look.heat()
	var kind: int = K.talon_kind(h.monsters.loot if h.monsters != null and is_instance_valid(h.monsters) else null)
	var at := Vector2i(roundi(clampf(k, 0.0, 1.0) * STEPS), kind)
	if at == _coloured:
		return
	_coloured = at
	if not _lists_of.has(at):
		var more: Dictionary = file.d["more"]
		var turn := {}
		for c in more["hot"]:
			turn[c] = "#" + Color.html(c).lerp(Color.html(more["hot"][c]), float(at.x) / STEPS).to_html()
		if kind > 0:
			for c in more["kinds"][kind]:
				var q: Array = more["kinds"][kind][c]
				turn[c] = "#" + Color.html(q[0]).lerp(Color.html(q[1]), float(at.x) / STEPS).to_html()
		_lists_of[at] = file.inks_as(turn)
	file.dress(_lists_of[at])


func begun() -> void:
	_coloured = Vector2i(-1, -1)


## (the floor's things: the crack, the blast, the fire ripped up: a file of their own)
static func things():
	return load("res://scripts/first/first.gd")._file("demon-things")


## His shade: none of him is over the floor while he is down in it.
func shades() -> Array:
	var what: String = now.get("name", "")
	if (what.begins_with("big_") and what != "big_end" and not (what == "big_in" and int(now["i"]) < 9) and not (what == "big_go" and int(now["i"]) > 9)) or (what == "fall" and int(now["i"]) > 26):
		return []
	return super()


## What his old lists without a name are: dropping onto all fours, rearing up out of the run; and the smoke step, where a save still has it: he goes low through it, as he rolls.
func name_of(a, list: int) -> String:
	var n := super(a, list)
	if n == "":
		return "run" if list == 1 else "stand"
	return {"leap": "roll", "leap_land": "halt"}.get(n, n)
