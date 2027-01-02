## THE TINKERER DRAWN NEW (first.gd; her pictures: tools/first/tinkerer_lists.ts). Her rules stay heroes/tinkerer.gd's and big/tinkerer_dragons.gd's. Of her own here:
##   WHICH PICTURE: her fling by the clock of the throw itself, out of her stand, out of the fling before (`more.enters` says at which picture), or out of her run with her legs going on (`_his`); into her run and out of it;
##     her dragons picture for picture, as the old ones are counted.
##   HER STEAM is not in her pictures: puffs let go at the pipe's mouth hang in the world where she left them, so that they lie straight behind her; standing, one small one every two seconds (`_steam`).
##   HER WRENCH has the colours of the one she carries (`_dressed`).  THE TURRET leaves her very hand (`flung`).  EACH DRAGON throws her back half a step (`knocked`).
extends "res://scripts/first/first.gd"

const STEEL := ["#1c1a40ff", "#454a72ff", "#848cacff", "#c2ccdcff", "#f0f5f8ff"]
const WRENCHES := {
	"goldplatedwrench": ["#3a1626", "#8a4a1c", "#d4921e", "#ffd248", "#fff6b0"], "rustywrench": ["#241420", "#5a2c28", "#96502e", "#c8824a", "#ecc48a"], "stickywrench": ["#0e0a1e", "#26203a", "#4a4058", "#8a7c8c", "#d8ccc8"],
	"foremanswrench": ["#100e2c", "#262a56", "#4a5688", "#8296c4", "#ccdcf4"], "borrowedspanner": ["#16202e", "#2c4a58", "#4c8088", "#8cc0b8", "#d8f4e0"], "secondwhistle": ["#3c1626", "#7a322e", "#ac5638", "#e2865a", "#ffdcb4"]}
## HER STEAM: soft puffs, each by itself, lilac grey in two tones. How long one of her run lasts, and how far apart they are let go (dots): five or six hang behind her, no longer a trail than she is tall.
const TONES := ["#7c77a2", "#aeaacb"]
const LIFE := 0.37
const APART := 13.0
## How big a puff is at each of its eight ages (dots to its edge), and how thick.
const PUFF := [2.2, 3.3, 4.3, 5.2, 5.9, 6.4, 6.8, 7.0]
const THICK := [0.97, 0.95, 0.9, 0.84, 0.74, 0.62, 0.46, 0.3]

var _tap := {}
var _was_attack := {}
## (how far she had gone as this run began, and where in its round)
var _run0 := -1.0
var _phase := 0.0
var _out := []
var _in := -1.0
var _dress := ""
var _dresses := {}
## {at: in the world's own dots, v, t, life, r, up, run}
var puffs: Array = []
var _last_pipe := Vector2.INF
var _gone := 0.0
var _breath := 1.0
var _let := 0
var _air: Node2D = null
static var _round := {}
## (throws of her steam's own: the fight's are not touched)
var _dice := RandomNumberGenerator.new()


# --- which picture ---

func pic(a, side: int, list: int, i: int) -> Dictionary:
	_dressed()
	var dt := clampf(h._clock - _clock, 0.0, 0.1)
	var q := _his(a, list, dt)
	if q.is_empty():
		return super(a, side, list, i)
	_in_hand()
	_clock = h._clock
	var n: int = lists[q[0]]["n"]
	var j := clampi(int(q[1]), 0, n - 1)
	_t = j / float(lists[q[0]]["fps"])
	return _shown(q[0], j, side)


## (her dragons' pictures are counted as the old ones are: the same many of them)
func moment(a, side: int, list: int, i: int, what: String, L: Dictionary) -> int:
	return i if what.begins_with("sv_") else super(a, side, list, i, what, L)


func _start(way: int) -> void:
	var was: String = now.get("name", "")
	var i := int(now.get("i", 0))
	var enters: Dictionary = file.d["more"]["enters"]
	if way >= 0:
		# (her legs go on: the nearest of the runs that begin where hers is)
		var at := i / 16.0 if was == "run" else 0.0
		var k := posmod(roundi(at * 4.0), 4)
		_tap["n"] = "tap%d_walk0" % (k + 1) if way == 0 else "tap%d_walk%d" % [1 if k in [0, 3] else 3, way]
		_tap["from"] = 0
		_tap["phase"] = (k if way == 0 else (0 if k in [0, 3] else 2)) / 4.0
	elif enters.has(was) and i >= int(enters[was][0]):
		var e: Array = enters[was][1][mini(i - int(enters[was][0]), enters[was][1].size() - 1)]
		_tap["n"] = e[0]
		_tap["from"] = int(e[1])
	elif was.contains("_walk") and i > 15:
		_tap["n"] = "tap2"
		_tap["from"] = 2
	else:
		_tap["n"] = "tap1"
		_tap["from"] = 0


func _his(a, list: int, dt: float) -> Array:
	var kit = h.kit
	if kit == null or not h.alive or h.in_town or (h.big != null and (h.big.st != "" or float(h.big.end_t) >= 0.0)) or (h.roll != null and h.roll.get("mv") is Dictionary and not (h.roll.mv as Dictionary).is_empty()):
		_tap = {}
		_run0 = -1.0
		return []
	var what := nearest(name_of(a, list))
	var way: int = kit._way_of()
	var at: Dictionary = kit.attack
	if at.is_empty():
		_was_attack = {}
	elif not is_same(at, _was_attack):
		_was_attack = at
		if int(at["skill"]) <= 1:
			_tap = {"wind": maxf(0.01, float(at["wind"])), "pace": float(at.get("pace", 1.0)), "age": 0.0}
			if int(at["skill"]) == 0:
				_start(way)
			else:
				_tap["n"] = "hold"
				_tap["from"] = 0
	if not _tap.is_empty():
		_tap["age"] = float(at["age"]) if not at.is_empty() else float(_tap["age"]) + dt
		var L: Dictionary = lists[_tap["n"]]
		var hit := float(L["hit"])
		var t: float = float(_tap["age"]) - float(_tap["wind"])
		var j := int(lerpf(float(_tap["from"]), hit, clampf(1.0 + t / float(_tap["wind"]), 0.0, 1.0)) + 0.01) if t < 0.0 else int(hit + t * 30.0 * float(_tap["pace"]) + 0.01)
		var walks: bool = str(_tap["n"]).contains("_walk")
		# (she goes off out of a fling made standing as soon as the arm is through; she stops out of one made running)
		var on: bool = j < int(L["n"]) and not what.begins_with("struck") and (t < 0.0 or (way < 0 or j < int(hit) + 6) if not walks else (t < 0.0 or way >= 0 or j < int(hit) + 5))
		if on:
			_run0 = -1.0
			return [_tap["n"], j]
		if walks and way >= 0:
			_run0 = h.walked
			_phase = fposmod(float(_tap["phase"]) + float(L["n"]) / 14.0, 1.0)
		_tap = {}
	if what == "run":
		if _run0 < 0.0:
			_run0 = h.walked
			_phase = 0.0
			_in = 0.0
		if _in >= 0.0:
			_in += dt * 30.0
			if _in < 5.0:
				return ["run_in", int(_in)]
			_in = -1.0
			_run0 = h.walked
			_phase = 5.0 / 16.0
		_out = []
		return ["run", posmod(int((fposmod((h.walked - _run0) / float(lists["run"]["stride"]) + _phase, 1.0)) * 16.0), 16)]
	if what == "stand":
		if _run0 >= 0.0 and now.get("name", "") == "run":
			_out = ["run_out%d" % posmod(roundi(int(now["i"]) / 4.0), 4), 0.0]
		_run0 = -1.0
		_in = -1.0
		if not _out.is_empty():
			var j := int(_out[1])
			_out[1] += dt * 30.0
			if j < int(lists[_out[0]]["n"]):
				return [_out[0], j]
			_out = []
		return []
	_run0 = -1.0
	_out = []
	return []


# --- what she lets go ---

## (heroes/tinkerer.gd) A turret is thrown: it leaves her very hand.
func flung(c: Dictionary) -> void:
	var L: Dictionary = now["L"] if now.has("L") else {}
	if not L.has("hit") or not str(now["name"]).begins_with("tap"):
		return
	# (where her hand is as it opens, not where it was a picture ago)
	var v: Array = L["room"]["hand"][int(L["hit"])]
	var p := Vector3(v[0], v[1], v[2])
	var at: Vector2 = h.world + on_floor(p, int(now["side"]))
	c["x0"] = at.x
	c["y0"] = at.y
	c["h0"] = float(p.z)
	c["arc"] = 0.45


## (big/tinkerer_dragons.gd) A dragon goes up out of the rack: half a step back, on her heels.
func knocked() -> void:
	h._slide(-h.face * 0.2)
	_jet(3)
	if h.fx != null:
		var f: Vector2 = h.world + h.face * 0.25
		h.fx.spray(f.x, f.y, 2, PackedColorArray([Color("#cfc4ae"), Color("#9c927f")]), 1.6, 34.0, 2.0)


## Where her laser begins, and the middle of the rack: on the screen from her foot; the rack's own place in her room.
func place(what: String) -> Vector2:
	var p = room(what)
	return Vector2(0, -44) if p == null else on_screen(p, int(now["side"]))


func walk_stride() -> float:
	return float(file.d["more"]["walk"])


# --- her steam ---

func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	_steam(side, dt, f.has("first") and h._sprite.visible)


func _pipe(side: int) -> Vector2:
	return h.position + h._sprite.position + on_screen(room("pipe"), side)


func _let_go(at: Vector2, run: bool, old := 0.0, v := Vector2(0, -15)) -> void:
	_let += 1
	puffs.append({"at": at, "v": v, "t": old, "life": LIFE if run else (1.5 if v.y > -24.0 else 0.6), "kind": _let % 4, "run": run})


func _jet(n: int) -> void:
	if room("pipe") == null:
		return
	for i in n:
		_let_go(_pipe(int(now["side"])), false, 0.02 * i, Vector2(_dice.randf_range(-26, 26), _dice.randf_range(-70, -34)))


func _steam(side: int, dt: float, seen: bool) -> void:
	for q in puffs:
		q["t"] = float(q["t"]) + dt
		if not q["run"]:
			q["at"] += q["v"] * dt
	puffs = puffs.filter(func(q): return float(q["t"]) < float(q["life"]))
	var what: String = now.get("name", "")
	if not seen or room("pipe") == null or what == "roll" or what == "fall" or dt <= 0.0:
		_last_pipe = Vector2.INF
	else:
		var p := _pipe(side)
		if what == "run" or what == "run_in" or what.contains("_walk"):
			# (one every so many dots of her way, wherever between two pictures that is)
			var from := _last_pipe if _last_pipe != Vector2.INF and _last_pipe.distance_to(p) < 24.0 else p
			var far := from.distance_to(p)
			var k := APART - _gone
			while k <= far and far > 0.0:
				_let_go(from.lerp(p, k / far), true, (1.0 - k / far) * dt)
				k += APART
			_gone = fposmod(_gone + far, APART)
			_last_pipe = p
		else:
			_last_pipe = Vector2.INF
			_breath -= dt
			if what == "hold" and int(now["i"]) in [8, 11]:
				_jet(2)
			elif _breath <= 0.0:
				# (two lazy ones, and a while nothing)
				_breath = 0.55 if _let % 3 != 0 else 1.5
				_let_go(p, false)
	if _air == null or not is_instance_valid(_air):
		if puffs.is_empty() or h.get_parent() == null:
			return
		_air = Node2D.new()
		_air.name = "FirstSteam"
		_air.draw.connect(_draw_steam)
		h.get_parent().add_child(_air)
	# (before her where she runs away from us, behind her where she comes)
	_air.position = h.position + Vector2(0, 1.0 if side in [1, 5, 6] else -1.0)
	_air.z_index = h.z_index
	_air.queue_redraw()


## A PUFF at age `a` (0 to 7), of four kinds: a few rounds grown together, lit from the upper left; from the fifth age on it is torn, bit by bit.
static func _puff(kind: int, a: int) -> ImageTexture:
	var key := kind * 8 + a
	if not _round.has(key):
		var r: float = PUFF[a]
		var w := ceili(r * 1.4) * 2 + 3
		var mid := Vector2(w / 2, w / 2)
		var rounds := []
		for i in 4:
			var way := Vector2.from_angle(TAU * (i + 0.27 * kind) / 4.0 + 0.9 * sin(kind * 3.1 + i * 1.7))
			rounds.append([mid + way * r * (0.36 + 0.1 * sin(kind * 2.3 + i)), r * (0.63 + 0.08 * sin(kind * 1.3 + i * 2.1))])
		var torn := clampf((a - 3.5) / 4.0, 0.0, 1.0)
		var img := Image.create(w, w, false, Image.FORMAT_RGBA8)
		for y in w:
			for x in w:
				var at := Vector2(x, y)
				if not rounds.any(func(q): return at.distance_to(q[0]) <= float(q[1])):
					continue
				if torn > 0.0 and 0.5 + 0.5 * sin(x * 0.95 + kind * 2.0 + sin(y * 0.7 + kind) * 1.2) * cos(y * 0.85 - kind) < torn * 0.66:
					continue
				var lit: bool = rounds.any(func(q): return at.distance_to(q[0] - Vector2(0.3, 0.42) * r * 0.55) <= float(q[1]) * 0.72)
				img.set_pixel(x, y, Color(TONES[1 if lit else 0], THICK[a]))
		_round[key] = ImageTexture.create_from_image(img)
	return _round[key]


func _draw_steam() -> void:
	# (the oldest first: the small dense one at the pipe lies over the others)
	for q in puffs:
		var k: float = clampf(float(q["t"]) / float(q["life"]), 0.0, 0.999)
		var t := _puff(int(q["kind"]), int(k * 8.0))
		var up: float = 9.0 * k + [0.0, 1.6, -1.2, 0.8][int(q["kind"])] * k if q["run"] else 0.0
		_air.draw_texture(t, ((q["at"] as Vector2) - _air.position - Vector2(0, up) - t.get_size() / 2.0).round())


func gone() -> void:
	super()
	if _air != null and is_instance_valid(_air):
		_air.queue_free()
	_air = null


# --- her wrench ---

func _dressed() -> void:
	var to := ""
	if h.uniques != null:
		for w in WRENCHES:
			if h.uniques.wears(w):
				to = w
	if to == _dress:
		return
	_dress = to
	if not _dresses.has(to):
		var cols := PackedByteArray()
		for i in file.cols.size() / 4:
			var k := Color8(file.cols[i * 4], file.cols[i * 4 + 1], file.cols[i * 4 + 2], file.cols[i * 4 + 3])
			var at := STEEL.find("#" + k.to_html())
			if at >= 0 and to != "":
				k = Color(WRENCHES[to][at])
			cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
		_dresses[to] = File._list(cols)
	file.dress(_dresses[to])


# --- what the rest of the game asks ---

## What she throws moves nobody.
func how_met(_m, _i: int, quiet: bool) -> Dictionary:
	return {"shove": 0.0, "throw": 0.0, "hold": 0, "chips": 0.5, "cut": false, "quiet": quiet}
