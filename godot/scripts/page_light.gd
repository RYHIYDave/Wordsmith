## THE LIGHT OF THE PAGES (tools/page_light_bake.py; docs/audit/2026-12-24/heroes-join/page_and_game.jpg): what the Mage and the Ranger send in a plain blow, as their pages show it: her crest of
## torn cyan that runs over the floor, her faceted orb that beats, her Beam; his feathered arrow, the snap at his bow, the burst where it goes in, and the lance of the Power Draw with the floor
## ploughed open under it. The painters' own pictures, one byte a dot, laid by the attack kit in the places of a material's (attack_kit.gd page_of: with their moves painted anew, and only where no
## word makes the blow of something else). PICTURES ONLY: where, how far and when is told by the rules' own shots.
extends "res://scripts/attack_pile.gd"

## How long the ploughed floor stays, and in how long it sinks away (seconds).
const STAYS := 1.7
const SINKS := 0.6
## The lengths his lance and its furrow are painted in (dots), and her Beam.
const LONG := [180.0, 360.0, 543.0]
const BEAM := 362.0
const TILE := 45.25

var _grit := 0.0
## (torn light that is played once, turned along its way: {pic, p, u, t, size, fps})
var _bits: Array = []
## (her orb's beats on the floor: {at, r, t})
var _beats: Array = []
## (his great arrows: {p, from, head, u, up, k, t: since it went into something, -1 it flies})
var _lances: Array = []
## (an arrow of the Volley that stands in the floor: {at, t, lean})
var _stuck: Array = []
var _lit := 0.0


func _init(what: String, on) -> void:
	super(what, on)
	_grit = Materials.row("grit")


func _bit(pic: String, p: Vector2, u: Vector2, size := 1.0) -> void:
	if _bits.size() < 24:
		_bits.append({"pic": pic, "p": p, "u": u, "t": 0.0, "size": size, "fps": float(_pics[pic]["fps"])})


## Picture `f` of a list, its own point at `at`, its right side along `u`; `from` to `to`: only so much of its length (dots), drawn `sx` times as long and `sy` as broad.
func _along(pic: String, f: int, at: Vector2, u: Vector2, sx := 1.0, sy := 1.0, row := -1.0, from := -1e9, to := 1e9) -> void:
	var d: Dictionary = _pics[pic]
	f = clampi(f, 0, d["at"].size() / 2 - 1)
	var x0: float = maxf(0.0, from + float(d["ax"]))
	var x1: float = minf(float(d["w"]), to + float(d["ax"]))
	if x1 - x0 < 1.0:
		return
	var o := u.orthogonal() * -1.0
	# (never upside down: her light is lit from above)
	if u.x < 0.0:
		o = -o
	var uv := Vector2(d["at"][f * 2], d["at"][f * 2 + 1])
	var b := _p.size()
	for c in [Vector2(x0, 0), Vector2(x1, 0), Vector2(x1, d["h"]), Vector2(x0, d["h"])]:
		_p.append(at + u * (c.x - float(d["ax"])) * sx + o * (c.y - float(d["ay"])) * sy)
		_u.append((uv + c) / _size)
	var c := Color(0.0, row if row >= 0.0 else row_pics, 0.2, 0.0)
	_c.append_array([c, c, c, c])
	_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])


# --- the Brawler's ---

## His lists that leave a sheet of light, and the picture the blow lands in (tools/brawler_sweeps.ts); the straight ones drive a torn tongue on ahead of the fist.
const LIMBS := {58: ["jab", 12], 59: ["cross", 14], 60: ["hook", 15], 61: ["roundkick", 16], 63: ["push", 17], 64: ["elbow", 20], 65: ["uppercut", 15], 67: ["spinkick", 16], 68: ["spinkickClose", 16],
	69: ["hammerfist", 23], 143: ["big_end", 11]}
const STRAIGHT := [58, 59, 63]
var _limb := {}
var _told := [-1, -1]


## Which picture he is shown in (swipe_true.gd shown); `made`: what that move is made of: another's stuff has a sheet of its own.
func limb(h, list: int, i: int, side: int, made: String) -> void:
	_limb = {}
	# (THE HEROES FIRST: his new blows have their torn air painted with them)
	if made != name or not LIMBS.has(list) or (h.first != null and h.first.shows()):
		_told = [list, i]
		return
	var q: Array = LIMBS[list]
	var k: int = i - (int(q[1]) - 1)
	if k >= 0 and k < 6 and _pics.has("sw_%s_%d" % [q[0], side]):
		_limb = {"pic": "sw_%s_%d" % [q[0], side], "f": k, "p": h.position - Vector2(0.0, h._lift)}
	var hit: int = q[1]
	if i >= hit and (int(_told[0]) != list or int(_told[1]) < hit) and i < hit + 4:
		var u: Vector2 = Iso.to_screen(h.face.x, h.face.y).normalized()
		if list in STRAIGHT:
			var low := -44.0 if list != 63 else -34.0
			_bit("tongue", h.position + Vector2(0.0, low - h._lift) + u * 58.0, u)
			_bits[-1]["fps"] = 24.0
		elif list in [67, 68, 69]:
			breaks_floor(h.world + h.face * 0.75, false)
	_told = [list, i]


## The floor broken where a great blow of his meets it: painted whole; it lies there, and sinks away.
func breaks_floor(at: Vector2, great: bool) -> void:
	if _cracks.size() < 4:
		_cracks.append({"at": at, "n": 2 if great else 1, "t": 0.0})
		glow_on(at, 1.5 if great else 0.9, 0.5)


var _cracks: Array = []


## THE ASSASSIN'S LAST ONE: every cut he left on `at` opens, one a breath after the other: six, no two as long, each bent as the stroke that made it, broad at the body and torn to nothing outward; none up before the head
## of the struck, none across him who stands behind (`from`, tiles). Gone in a quarter of a second.
func cuts(at: Vector2, from: Vector2) -> void:
	var p := screen(at.x, at.y) - Vector2(0.0, 26.0)
	var him := (screen(from.x, from.y) - Vector2(0.0, 34.0) - p).normalized()
	var a0 := randf() * TAU
	var laid := 0
	for i in 16:
		var u := Vector2.from_angle(a0 + i * 2.39996 + randf_range(-0.35, 0.35))
		if laid >= 6 or u.dot(Vector2.UP) > 0.8 or (him != Vector2.ZERO and u.dot(him) > 0.72):
			continue
		_bit("cut%d" % (laid % 6), p + Vector2([-9.0, 11.0, 3.0, -12.0, 8.0, 0.0][laid], [6.0, -12.0, 15.0, -5.0, 9.0, -15.0][laid]), u, 1.05)
		_bits[-1]["t"] = -0.018 * laid
		_bits[-1]["row"] = Materials.row("page_cut")
		laid += 1
	glow_on(at, 0.9, 0.25)


# --- told by the kit ---

## Each of his shots, each frame, with the shot itself (attack_kit.gd): `new_`: it has just left.
func flies(p: Dictionary, at: Vector2, u: Vector2, up: float, new_: bool) -> void:
	if new_ and str(p.get("look", "")) == "arrow":
		_bit("snap", at - u * 14.0, u)
	if not p.has("snipe") or float(p["snipe"]) < 0.3:
		return
	for q in _lances:
		if is_same(q["p"], p):
			q["head"] = at
			return
	_lances.append({"p": p, "from": at - u * minf(20.0, at.distance_to(fx.hero().position)), "head": at, "u": u, "up": up, "k": float(p["snipe"]), "t": -1.0, "seen": 0.0})


## (where each rocket has been: {id: {pts, at}})
var _ways := {}


func shot(at: Vector2, u: Vector2, big: float, flown: float, up: float, id: int, tail_only := false) -> void:
	if _pics.has("trail"):
		var w: Dictionary = _ways.get(id, {"pts": PackedVector2Array(), "at": 0.0, "big": big})
		if w["pts"].is_empty():
			_bit("muzzle", at, u, 0.9 if big > 0.6 else 0.5)
		w["pts"].append(at)
		w["at"] = clock
		w["u"] = u
		_ways[id] = w
		if glows.size() < 5:
			glow_on(Iso.to_world(at + Vector2(0.0, up)), 0.6, 0.18)
		return
	if shots.size() < 40:
		shots.append({"at": at, "u": u, "big": big, "up": up, "id": id, "tail": tail_only})
	# (what falls out of the sky lights the floor where it goes in, not before: the spot under it was an eye)
	if up < 60.0 and glows.size() < 3 and absf(u.x) > 0.05:
		glow_on(Iso.to_world(at + Vector2(0.0, up)), 0.55, 0.14)


func into(at: Vector2, u: Vector2, _up: float) -> void:
	# (into somebody: `struck` has said it already)
	for q in _bits:
		if q["pic"] == "hit" and float(q["t"]) < 0.1 and (q["p"] as Vector2).distance_to(at) < 60.0:
			return
	_bit("hit", at, u, 0.8)


func landed(at: Vector2) -> void:
	_bit("hit", screen(at.x, at.y), Vector2.UP.rotated(randf_range(-0.2, 0.2)), 1.15)
	if glows.size() < 6:
		glow_on(at, 0.45, 0.2)
	if _stuck.size() < 40:
		_stuck.append({"at": at, "t": 0.0, "lean": randf_range(-0.22, 0.22)})


func struck(x: float, y: float, m) -> void:
	# (THE HEROES FIRST: an arrow painted new answers for itself: first/ranger.gd)
	if fx.wild_ranger.theirs(x, y):
		return
	var h = fx.hero()
	var p := screen(x, y) + Vector2(0.0, -26.0)
	var way: Vector2 = (screen(x, y) - h.position).normalized() if h != null and screen(x, y).distance_to(h.position) > 4.0 else Vector2.RIGHT
	_bit("hit", p, way, 1.0 if h != null and str(h.cls) == "ranger" else 0.9)
	light(m, -way + Vector2(0.0, -0.3), 0.3)


## Her orb beats: a torn ring runs out over the floor as far as the blow reaches.
func blast(x: float, y: float, r: float, big: bool) -> void:
	if _pics.has("trail"):
		once("burst", Vector2(x, y), clampf(r / 1.2, 0.55, 1.4))
		fx.kit.pile("stone").slabs(Vector2(x, y), 7, Vector2.ZERO, 190.0, 7.0)
		glow_on(Vector2(x, y), r * 1.2, 0.5)
		_lamp(x, y, 60.0 + r * 30.0, 0.4)
		return
	if not _pics.has("beat"):
		super(x, y, r, big)
		return
	_beats.append({"at": Vector2(x, y), "r": r, "t": 0.0})
	glow_on(Vector2(x, y), r * 0.8, 0.34)
	_lamp(x, y, 40.0 + r * 20.0, 0.3)


func wave(at: Vector2, way: Vector2, r: float, born: float, left: float) -> void:
	waves.append({"at": at, "way": way, "r": r, "k": minf(born, left)})
	if (glows.is_empty() or glows[-1]["at"].distance_to(at) > 0.6) and glows.size() < 6:
		glow_on(at, r * 0.9, 0.25)


## Her Beam: `half` of the kit's own is not asked: it is broader with each second she holds it.
func ray(a: Vector2, b: Vector2, _half: float, k: float) -> void:
	var h = fx.hero()
	var t: float = h.big.t if h != null and h.get("big") != null and h.big.held() else 0.3
	# (of Prism's three each is thinner than the one they come from)
	var whole: bool = h == null or a.distance_to(h.position) < 90.0
	rays.append({"a": a, "b": b, "half": lerpf(0.62, 1.15, smoothstep(0.0, 2.2, t)) * (1.0 if whole else 0.72), "k": k, "whole": whole})
	_lit -= fx.get_process_delta_time()
	if _lit <= 0.0:
		_lit = 0.12
		var low := Vector2(0.0, 24.0)
		for i in 4:
			glow_on(Iso.to_world(a.lerp(b, 0.12 + 0.27 * i) + low), 1.05, 0.22)


func orb(at: Vector2, k: float, id: int) -> void:
	orbs.append({"p": screen(at.x, at.y) - Vector2(0.0, 32.0 + 1.5 * sin(clock * 9.0 + id)), "k": k, "id": id})
	if clock - _orb_lit > 0.2:
		_orb_lit = clock
		glow_on(at, 0.9, 0.3)


# --- each frame ---

func tick(dt: float) -> void:
	for l in [_bits, _beats, _stuck]:
		for q in l:
			q["t"] = float(q["t"]) + dt
	_bits = _bits.filter(func(q): return float(q["t"]) * float(q["fps"]) < _pics[q["pic"]]["at"].size() / 2)
	_beats = _beats.filter(func(q): return float(q["t"]) < 0.36)
	_stuck = _stuck.filter(func(q): return float(q["t"]) < 0.8)
	for q in _cracks:
		q["t"] = float(q["t"]) + dt
	_cracks = _cracks.filter(func(q): return float(q["t"]) < STAYS + SINKS)
	for id in _ways.keys():
		if clock - float(_ways[id]["at"]) > 0.3:
			_ways.erase(id)
	if not _lances.is_empty():
		var K = fx.hero().get("kit") if fx.hero() != null else null
		for q in _lances:
			q["seen"] = float(q["seen"]) + dt
			if float(q["t"]) >= 0.0:
				q["t"] = float(q["t"]) + dt
			elif K == null or not K.shots.any(func(p): return is_same(p, q["p"])):
				q["t"] = 0.0
				# (the last of the floor thrown up where it ends)
				if float(q["k"]) > 0.6:
					var at := Iso.to_world(q["head"] + Vector2(0.0, q["up"]))
					glow_on(at, 1.2, 0.4)
			elif float(q["k"]) > 0.6 and fx.kit != null:
				var at := Iso.to_world(q["head"] + Vector2(0.0, q["up"]))
				var on := (at - Iso.to_world(q["from"] + Vector2(0.0, q["up"]))).normalized()
				fx.kit.pile("stone").slabs(at - on * 0.4, 2, on.orthogonal() * randf_range(-0.8, 0.8), 120.0, 6.0)
				glow_on(at, 1.1, 0.3)
		_lances = _lances.filter(func(q): return float(q["t"]) < STAYS + SINKS)
	super(dt)


func clear() -> void:
	super()
	_bits = []
	_beats = []
	_lances = []
	_stuck = []
	_cracks = []
	_limb = {}
	_ways = {}


# --- drawn ---

## Which of the painted lengths is nearest above it.
static func _of_length(d: float) -> int:
	return 0 if d < 270.0 else (1 if d < 450.0 else 2)


func _floor_more() -> void:
	for q in _cracks:
		# (it opens in its first four pictures; sinking, it goes back through them)
		var t: float = q["t"]
		var f: int = mini(8, int(t * 26.0)) if t < STAYS else 8
		var k := 1.0 if t < STAYS else 1.0 - (t - STAYS) / SINKS
		for layer in ["u", "o"]:
			_pic("crack%d%s" % [q["n"], layer], f, screen(q["at"].x, q["at"].y), maxf(0.05, k), 0.0, false, lerpf(0.4, 1.0, k))
			for c in range(_c.size() - 4, _c.size()):
				_c[c].g = _grit
	for q in _beats:
		var k: float = float(q["t"]) / 0.36
		var s: float = float(q["r"]) * TILE / 86.0
		_pic("beat", int(k * 7.0), screen(q["at"].x, q["at"].y), s, 0.0, false)
	for q in rays:
		var a: Vector2 = q["a"] + Vector2(0.0, 30.0)
		var b: Vector2 = q["b"] + Vector2(0.0, 24.0)
		var d := a.distance_to(b)
		if d > 60.0:
			_along("trench", int(clock * 5.0) % 3, a, (b - a) / d, 1.0, 1.0, -1.0, 30.0, d)
	for q in _lances:
		if float(q["k"]) < 0.6:
			continue
		var low := Vector2(0.0, q["up"])
		var d: float = (q["from"] as Vector2).distance_to(q["head"])
		if d < 40.0:
			continue
		var j := _of_length(d)
		var t: float = float(q["t"]) - STAYS
		var f: int = 0 if t < 0.0 else 1 + int(t / SINKS * 3.0)
		_along("furrow" + str(j), f, q["from"] + low, q["u"], d / LONG[j], lerpf(0.75, 1.0, float(q["k"])), _grit)
	for q in _stuck:
		_along("flight", 0, screen(q["at"].x, q["at"].y) + Vector2(0.0, 3.0), Vector2.DOWN.rotated(float(q["lean"])))


func _air_more() -> void:
	if not _limb.is_empty():
		_pic(_limb["pic"], _limb["f"], _limb["p"], 1.0, 0.0, false)
	for q in _lances:
		var d: float = (q["from"] as Vector2).distance_to(q["head"])
		var t: float = q["t"]
		var f := int(clock * 15.0) % 2 if t < 0.0 else 1 + int(t * 15.0)
		if d < 30.0 or f > 5:
			continue
		var j := _of_length(d)
		_along("lane" + str(j), f, q["from"], q["u"], (d - 6.0) / LONG[j], lerpf(0.4, 1.0, float(q["k"])))
	for id in _ways:
		_draw_trail(_ways[id])
	for q in _bits:
		if float(q["t"]) < 0.0:
			continue
		_along(q["pic"], int(float(q["t"]) * float(q["fps"])), q["p"], q["u"], q["size"], q["size"], q.get("row", -1.0))


func _draw_wave(w: Dictionary) -> void:
	var at: Vector2 = w["at"]
	var way: Vector2 = w["way"]
	var u := (screen(at.x + way.x, at.y + way.y) - screen(at.x, at.y)).normalized()
	var flip := u.x < 0.0
	var a := rad_to_deg(atan2(u.y, absf(u.x)))
	var k: float = w["k"]
	var z := 0 if k > 0.75 else (1 if k > 0.4 else 2)
	_pic("wave%d_%d" % [clampi(roundi((a + 90.0) / 22.5), 0, 8), z], int(clock * 15.0) % 2, screen(at.x, at.y), clampf(float(w["r"]) * TILE / 44.0, 0.7, 1.7), 0.0, flip)


func _draw_ray(q: Dictionary) -> void:
	var a: Vector2 = q["a"]
	var b: Vector2 = q["b"]
	var d := a.distance_to(b)
	if d < 12.0:
		return
	var u := (b - a) / d
	var f := int(clock * 15.0 + (0 if q["whole"] else 2)) % 6
	var s: float = float(q["half"]) * clampf(float(q["k"]), 0.3, 1.0)
	# (its end is painted once, forty-six dots of it; what lies before it is as long as she reaches)
	var tail := minf(60.0, d * 0.5)
	if d < BEAM:
		_along("beam", f, a, u, 1.0, s, -1.0, -1e9 if q["whole"] else 0.0, d - tail)
		_along("beam", f, b - u * BEAM, u, 1.0, s, -1.0, BEAM - tail)
	else:
		_along("beam", f, a, u, d / BEAM, s)


func _draw_orb(q: Dictionary) -> void:
	_pic("orb", int(clock * 10.0 + int(q["id"]) * 3) % 8, q["p"], clampf(float(q["k"]), 0.2, 1.0) * 1.15, 0.0, false)


func _draw_shot(q: Dictionary) -> void:
	# (his great arrow is the lance's own point)
	for l in _lances:
		if float(l["t"]) < 0.0 and (l["head"] as Vector2).distance_to(q["at"]) < 2.0:
			return
	# (his pictures without one: the Brawler's)
	if not _pics.has("flight"):
		return
	_along("flight", int(clock * 30.0) % 3, q["at"], q["u"], q["big"], q["big"])


## What hangs behind a rocket: its painted fire and smoke laid along the way it came.
func _draw_trail(w: Dictionary) -> void:
	var pts: PackedVector2Array = w["pts"]
	if pts.size() < 2 or clock - float(w["at"]) > 0.05:
		return
	var d: Dictionary = _pics["trail"]
	var f: int = int(clock * 20.0) % int(d["at"].size() / 2)
	var uv := Vector2(d["at"][f * 2], d["at"][f * 2 + 1])
	var big: float = 1.25 if float(w["big"]) > 0.6 else 0.8
	var went := 0.0
	var full: float = d["ax"]
	var at: Vector2 = pts[-1] - (w["u"] as Vector2) * 12.0
	for i in range(pts.size() - 2, -1, -1):
		var next: Vector2 = pts[i]
		var l := at.distance_to(next)
		if l < 1.0:
			continue
		var to := minf(full, went + l / big)
		var end := at.lerp(next, (to - went) * big / l)
		var o: Vector2 = (at - next).normalized().orthogonal() * -big
		var b := _p.size()
		for c in [[at, went, 0.0], [at, went, d["h"]], [end, to, d["h"]], [end, to, 0.0]]:
			_p.append((c[0] as Vector2) + o * (float(c[2]) - float(d["ay"])))
			_u.append((uv + Vector2(full - float(c[1]), c[2])) / _size)
		var col := Color(0.0, row_pics, 0.2, 0.0)
		_c.append_array([col, col, col, col])
		_i.append_array([b, b + 1, b + 2, b, b + 2, b + 3])
		went = to
		at = next
		if went >= full - 0.5:
			break
