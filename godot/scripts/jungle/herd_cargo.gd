## WHAT LIES ON A BACK GOES WITH IT: the one place that knows on which back a thing lies, and carries it (herd.gd owns it; nowhere else is a
## thing told of the backs, kind by kind).
##   HOW IT KNOWS. A place on the floor is a pair of numbers between LEAST and the map's end. Nothing else in the game's own memory looks like
##     that: a direction is near nought, a place on the screen is far past it. So it goes through what the hero, his class's kit and look, his
##     effects, the perils, the finds and the monsters keep (every list and record of theirs, some of them each frame), and whatever holds a
##     place is a thing that lies somewhere: a crack, a lane drawn for a charge, a beam, a turret, a fire, a chest, a mark.
##   HOW IT CARRIES. As a thing is first met, the back under it is written down, and how far that back was then from its own place; as the back
##     moves, every place the thing holds is moved by the same whole dots, and its node with it. What flies of its own (FLIES) is let fly.
##   A FRIEND (it has a `world` of its own) goes with its back, steps over as they touch, and comes over to him if it is left behind.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const LEAST := 12.0
## A record with one of these moves by itself: a shot in the air.
const FLIES := ["speed", "vel", "vx", "left"]
## Pairs of numbers that are a place.
const PAIRS := [["x", "y"], ["x0", "y0"], ["x1", "y1"], ["x2", "y2"], ["tx", "ty"], ["ox", "oy"], ["ax", "ay"], ["bx", "by"], ["cx", "cy"], ["hx", "hy"], ["ex", "ey"]]
## A record with one of these is a picture's rectangle, or its like: no place.
const PICTURE := ["w", "h", "ow", "oh", "src", "sheet"]
## (never looked into: they hold no thing that lies on a back, or are carried by the floor itself)
const NOT := ["map", "art", "arts", "main", "sfx", "mgr", "hero", "monsters", "stands", "look_data", "loadout", "clips", "C", "T", "V", "R", "G", "TT", "GT", "RK", "TUNE", "MOVES", "data", "bag", "gear", "home", "cine", "town", "hud", "def", "_lit_f", "words", "half", "pics", "_pics", "view", "_plain", "_any", "_defs", "_info", "_figures", "_measure", "boss_recs", "_tones", "_kept", "sheets", "_sheets", "atlas", "_files", "info", "defs", "tune"]
const LEFT_BEHIND := 1.6
const LOOKS := 48

var S
var most := 0.0
var _objs: Array = []
var _hot: Array = []
## Every list and record of theirs: [whose, its name, both said, looked at each frame].
var _cells: Array = []
var _cold := 0
var _mon_keys: Array = []
var _friends := {}
## (for the check: what was found and carried, by its name)
var told := {}
var _frame := 0


func _place(v) -> bool:
	return v is Vector2 and v.x > LEAST and v.y > LEAST and v.x < most and v.y < most


static func _mob(o: Object) -> bool:
	return o.has_method("harm_hero")


static func _vars(o: Object) -> Array:
	var out: Array = []
	for p in o.get_property_list():
		if (int(p["usage"]) & PROPERTY_USAGE_SCRIPT_VARIABLE) and not NOT.has(p["name"]):
			out.append([p["name"], int(p["type"])])
	return out


## Everything that keeps things: from the hero and the monsters' keeper, three steps down.
func find() -> void:
	_objs = []
	_cells = []
	_mon_keys = []
	var were := {}
	for h in _hot:
		if h[0] != null and is_instance_valid(h[0]):
			were[str(h[0].get_instance_id()) + h[1]] = h
	var seen := {}
	var next: Array = [[S.hero, "hero", 0], [S.monsters, "monsters", 0]]
	while not next.is_empty():
		var q: Array = next.pop_front()
		var o = q[0]
		if o == null or not is_instance_valid(o) or seen.has(o) or o == S or o == self or o == S.map or o.get_script() == null or _mob(o):
			continue
		seen[o] = true
		_objs.append({"o": o, "n": q[1], "vars": _vars(o)})
		for v in _vars(o):
			if v[1] in [TYPE_ARRAY, TYPE_DICTIONARY, TYPE_NIL] or (v[1] == TYPE_VECTOR2 and q[1] != "hero"):
				var id: String = str(o.get_instance_id()) + v[0]
				_cells.append(were[id] if were.has(id) else [o, v[0], q[1] + "." + v[0], false])
		if q[2] >= 3:
			continue
		for v in _vars(o):
			var x = o.get(v[0])
			if x is Object and is_instance_valid(x) and not (x is Resource):
				next.append([x, q[1] + "." + v[0], q[2] + 1])
	if not S.monsters.list.is_empty():
		for v in _vars(S.monsters.list[0]):
			if v[1] == TYPE_DICTIONARY or (v[1] == TYPE_VECTOR2 and v[0] != "world") or v[1] == TYPE_ARRAY or (v[1] == TYPE_NIL and v[0] == "h2") or v[1] == TYPE_OBJECT and v[0] == "h2":
				_mon_keys.append(v[0])


## Once a frame, after the backs have moved: `was` how far each was from its own place, `now` how far it is.
func carry(was: Array, now: Array, dt: float) -> void:
	_frame += 1
	if _objs.is_empty() or _frame % 600 == 0:
		find()
	# (what has held a thing that lies is looked at each frame; of all the rest a handful each frame, by turns: LOOKS)
	for i in mini(LOOKS, _cells.size()):
		_cold = (_cold + 1) % _cells.size()
		var h: Array = _cells[_cold]
		if h[3] or not is_instance_valid(h[0]):
			continue
		var x = h[0].get(h[1])
		if (((x is Array or x is Dictionary) and not x.is_empty()) or x is Vector2) and _holds(x, 0):
			h[3] = true
			_hot.append(h)
	for h in _hot:
		if not is_instance_valid(h[0]):
			h[0] = null
			continue
		var x = h[0].get(h[1])
		if x is Array:
			for a in x:
				if a is Dictionary:
					_lies(a, now, h[2])
				elif a is Object and is_instance_valid(a) and not _mob(a) and _place(a.get("world")):
					_friend(a, was, now, dt, h[2])
		elif x is Dictionary:
			# (its keys may be gone through by whoever keeps it: what I know of it is written down here, not in it)
			_kept(x, now, h[2], str(h[0].get_instance_id()) + h[1])
		elif x is Vector2:
			_lone(h, x, now)
	if _frame % 1800 == 0:
		_side.clear()
		_lones.clear()
	if _frame % 120 == 0:
		_hot = _hot.filter(func(h): return h[0] != null)
	# (a monster's own aims, lanes and landings: with the back it is on)
	for m in S.monsters.list:
		if not is_instance_valid(m) or m.dead or m.state == "sleep":
			continue
		var i: int = m.get_meta("b", -1)
		if i < 0 or now[i] == was[i]:
			continue
		var d: Vector2 = now[i] - was[i]
		for k in _mon_keys:
			var x = m.get(k)
			if x is Dictionary:
				if not x.is_empty():
					_shift(x, d, 0)
					told["monster." + k] = true
			elif x is Vector2:
				if _place(x):
					m.set(k, x + d)
			elif x is Object and is_instance_valid(x):
				_shift_obj(x, d)


func _shift_obj(x: Object, d: Vector2) -> void:
	for p in _vars(x):
		var y = x.get(p[0])
		if y is Dictionary and not y.is_empty():
			_shift(y, d, 0)
		elif _place(y):
			x.set(p[0], y + d)


func _holds(x, deep: int) -> bool:
	if deep > 2:
		return false
	if x is Vector2:
		return _place(x)
	if x is Array:
		for a in x.slice(0, 6):
			if (typeof(a) == TYPE_OBJECT and is_instance_valid(a) and not _mob(a) and _place(a.get("world"))) or (typeof(a) in [TYPE_DICTIONARY, TYPE_ARRAY, TYPE_VECTOR2] and _holds(a, deep + 1)):
				return true
		return false
	if x is Dictionary:
		if _picture(x) or x.size() > 400:
			return false
		for q in PAIRS:
			if x.has(q[0]) and x.has(q[1]) and _pair(x, q):
				return true
		for k in x:
			# (asked by its type: a thing let go of since cannot be asked what it is)
			if typeof(x[k]) in [TYPE_VECTOR2, TYPE_DICTIONARY, TYPE_ARRAY] and _holds(x[k], deep + 1):
				return true
	return false


func _picture(x: Dictionary) -> bool:
	for k in PICTURE:
		if x.has(k) and not x.has("t"):
			return true
	return false


func _pair(x: Dictionary, q: Array) -> bool:
	var a = x[q[0]]
	var b = x[q[1]]
	return (a is float or a is int) and (b is float or b is int) and _place(Vector2(a, b))


## The first place it holds.
func _where(x: Dictionary):
	for q in PAIRS:
		if x.has(q[0]) and x.has(q[1]) and _pair(x, q):
			return Vector2(x[q[0]], x[q[1]])
	for k in x:
		if _place(x[k]):
			return x[k]
	for k in x:
		if x[k] is Array and not x[k].is_empty() and _place(x[k][0]):
			return x[k][0]
	return null


func _lies(x: Dictionary, now: Array, name: String) -> void:
	if not x.has("_bk"):
		if x.is_read_only() or _picture(x):
			return
		for f in FLIES:
			if x.has(f):
				return
		var w = _where(x)
		if w == null:
			return
		x["_bk"] = S.under(w)
		x["_wo"] = now[x["_bk"]]
	var o: Vector2 = now[x["_bk"]]
	var d: Vector2 = o - (x["_wo"] as Vector2)
	if d == Vector2.ZERO:
		return
	x["_wo"] = o
	told[name] = true
	_shift(x, d, 0)


func _shift(x: Dictionary, d: Vector2, deep: int) -> void:
	for q in PAIRS:
		if x.has(q[0]) and x.has(q[1]) and _pair(x, q):
			x[q[0]] = float(x[q[0]]) + d.x
			x[q[1]] = float(x[q[1]]) + d.y
	for k in x.keys():
		var v = x[k]
		if v is Vector2:
			if k is String and k != "_wo" and _place(v):
				x[k] = v + d
		elif v is Array:
			for i in v.size():
				if _place(v[i]):
					v[i] += d
				elif v[i] is Dictionary and deep < 2 and not v[i].has("_bk") and not v[i].is_read_only():
					_shift(v[i], d, deep + 1)
		elif v is PackedVector2Array:
			for i in v.size():
				if _place(v[i]):
					v[i] += d
			x[k] = v
		elif v is Dictionary and deep < 2 and not v.has("_bk") and not v.is_read_only():
			_shift(v, d, deep + 1)
		elif v is Node2D and is_instance_valid(v) and v.get("world") == null and v.position != Vector2.ZERO:
			v.position += Iso.to_screen(d.x, d.y)


## A record kept under a name, or many under theirs: [the record, its back, how far that was].
var _side := {}
func _kept(x: Dictionary, now: Array, name: String, id: String) -> void:
	if x.is_empty() or x.is_read_only() or x.size() > 400 or _picture(x):
		return
	var single := false
	for k in x:
		var v = x[k]
		if v is Dictionary:
			_kept_one(v, now, name, id + str(k))
		elif not (k is String) and _place(v):
			# (places by whose they are)
			var q = _lones.get(id + str(k))
			if q == null or q[2] != v:
				var i: int = S.under(v)
				_lones[id + str(k)] = [i, now[i], v]
			elif now[q[0]] != q[1]:
				x[k] = v + now[q[0]] - q[1]
				_lones[id + str(k)] = [q[0], now[q[0]], x[k]]
				told[name] = true
		elif k is String:
			single = true
	if single:
		_kept_one(x, now, name, id)


func _kept_one(v: Dictionary, now: Array, name: String, id: String) -> void:
	var q = _side.get(id)
	if q == null or not is_same(q[0], v):
		if v.is_read_only() or _picture(v):
			return
		for f in FLIES:
			if v.has(f):
				return
		var w = _where(v)
		if w == null:
			return
		var i: int = S.under(w)
		_side[id] = [v, i, now[i]]
		return
	var d: Vector2 = now[q[1]] - q[2]
	if d != Vector2.ZERO:
		q[2] = now[q[1]]
		told[name] = true
		_shift(v, d, 0)


var _lones := {}
func _lone(h: Array, x: Vector2, now: Array) -> void:
	if h[0] == S.hero or not _place(x):
		return
	var k: String = str(h[0].get_instance_id()) + h[1]
	if not _lones.has(k) or _lones[k][2] != x:
		var i: int = S.under(x)
		_lones[k] = [i, now[i], x]
		return
	var d: Vector2 = now[_lones[k][0]] - _lones[k][1]
	if d != Vector2.ZERO:
		h[0].set(h[1], x + d)
		_lones[k] = [_lones[k][0], now[_lones[k][0]], x + d]
		told[h[2]] = true


func _friend(a: Object, was: Array, now: Array, dt: float, name: String) -> void:
	var f = _friends.get(a)
	if f == null:
		f = {"b": S.under(a.get("world")), "t": 0.0}
		_friends[a] = f
	var i: int = f["b"]
	var d: Vector2 = now[i] - was[i]
	if d != Vector2.ZERO:
		a.set("world", a.get("world") + d)
		if a is Node2D:
			a.position += Iso.to_screen(d.x, d.y)
		told[name] = true
	f["b"] = S.over(i, a.get("world"))
	# (left on another back while he went on: it leaps after him)
	f["t"] = f["t"] + dt if f["b"] != S.on else 0.0
	if f["t"] > LEFT_BEHIND and not a is StaticBody2D:
		var at: Vector2 = S.beside_him()
		if at != Vector2.INF:
			a.set("world", at)
			if a is Node2D:
				a.position = Iso.to_screen(at.x, at.y)
			f["b"] = S.on
			f["t"] = 0.0
			S.landed(at)
