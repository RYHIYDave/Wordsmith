## THE WALKING BEASTS, A PROOF: the mouth of the biggest, and the Louse Queen in it in the place of its tongue. Behind LOUSE_PROOF: off,
## nothing here is ever made (`--louseproof=1 --place=louse`; the pictures and the film: check_louse.gd).
##   THE HEAD stands still; its jaws go through nine pictures, each with the light as it falls into the mouth so far open; two layers of it,
##     the lower jaw (the floor he stands on) and the upper head, and she between them.
##   HER ROUND: shut (her young come out of the nostrils) > the jaws open > she sits, rears, and is out along the jaw in three pictures, her
##     hooks in the moss > she topples and lies on her back: now she can be struck > she rights herself, is dragged in by the tongue, and the
##     jaws fall shut.
## Measures: a head's own (f out of its mouth, l to its left, u up; src/art/beasts_body.ts), told in place.json.
extends Node2D

## PICTURES FIRST: off until the yes.
static var LOUSE_PROOF := false
## The other picture of the floor, the herd (`--herd=1`, with the switch): he stands on a back, nothing moves but he.
var herd := false

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/louse_ink.gd")
const Her := preload("res://scripts/jungle/louse_her.gd")
const Young := preload("res://scripts/jungle/louse_young.gd")
## How fast each of her lists is shown, pictures a second.
const FPS := {"sit": 9.0, "wind": 13.0, "wait": 14.0, "strike": 30.0, "bury": 12.0, "turn": 15.0, "lie": 11.0, "hurt": 15.0, "right": 18.0, "drag": 13.0}
const LAST := 8

var hero = null
var monsters = null
var sfx = null
var at := {}
var P := {}
## What she does now, and since when; which picture of which list.
var act := "shut"
var t := 0.0
var list := ""
var pic := 0
var jaw := 0
var lid := 0
var rounds := 0
var queen = null
var young: Array = []
## (the jaws' stop as they meet, and the blow's: the whole place held so many seconds)
var _still := 0.0
var _lt := 0.0
var _clock := 0.0
var _sent := 0
var _struck := false
var _blink := 2.0
var _low: Node2D
var _her_in: Node2D
var _up: Node2D
var _her_low: Node2D
var _her_over: Node2D
var _air: Node2D
var _bits_n: Node2D
var _puffs: Array = []
var _bits: Array = []
var _breath := 0.0
var _mid := Vector2.ZERO
var _saw := {}


func _init() -> void:
	at = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "louse.json"))
	P = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "place.json"))
	_mid = Iso.to_screen(P["mid"], P["mid"])
	process_priority = 5


func _exit_tree() -> void:
	Ink.drop_all()


## A place of the head on the floor (tiles), and on the picture.
func floor_at(f: float, l: float) -> Vector2:
	var a: float = (P["F"][0] * f + P["L"][0] * l) * P["k"]
	var b: float = (P["F"][1] * f + P["L"][1] * l) * P["k"]
	return Vector2(P["mid"] + (a + b) / sqrt(2.0), P["mid"] + (b - a) / sqrt(2.0))


func seen_at(f: float, l: float, u: float) -> Vector2:
	var w := floor_at(f, l)
	return Iso.to_screen(w.x, w.y) - Vector2(0, u * float(P["k"]) * 39.192)


## Where on the head a place of the floor is.
func head_at(w: Vector2) -> Vector2:
	var d := w - Vector2(P["mid"], P["mid"])
	var a := (d.x - d.y) / sqrt(2.0)
	var b := (d.x + d.y) / sqrt(2.0)
	return Vector2(a * P["F"][0] + b * P["F"][1], a * P["L"][0] + b * P["L"][1]) / float(P["k"])


func _layer(parent: Node, sheet: String, what: Callable) -> Node2D:
	var n := Node2D.new()
	n.material = Ink.mat(sheet)
	n.draw.connect(func(): what.call(n))
	parent.add_child(n)
	return n


func put(n: CanvasItem, name: String, from: Vector2, tint := Color.WHITE) -> void:
	var c: Array = at[name]
	n.draw_texture_rect_region(Ink.sheet(c[0]), Rect2((from + Vector2(c[5], c[6])).round(), Vector2(c[3], c[4])), Rect2(c[1], c[2], c[3], c[4]), tint)


## Laid as the place is built, under all that stands.
func lay(ground: Node2D, place: Node2D) -> void:
	if herd:
		_layer(ground, "herd", func(n): put(n, "herd", _mid))
		return
	_layer(ground, "back", func(n): put(n, "back", _mid))
	_low = _layer(ground, "low", func(n): put(n, "low_%d" % jaw, _mid))
	_her_in = _layer(ground, "her", func(n): _draw_her(n, jaw < LAST))
	_up = _layer(ground, "up", func(n):
		put(n, "up_%d" % jaw, _mid)
		if lid > 0 and (jaw == 0 or jaw == LAST):
			put(n, "lid_%d_%d" % [jaw, lid], _mid))
	_her_low = _layer(ground, "her", func(n): _draw_her(n, jaw == LAST and not _he_behind()))
	_her_over = _layer(place, "her", func(n): _draw_her(n, jaw == LAST and _he_behind()))
	_bits_n = Node2D.new()
	_bits_n.draw.connect(_draw_bits)
	place.add_child(_bits_n)
	_air = _layer(place, "steam", func(n): _draw_puffs(n))
	_do("shut")


func _draw_her(n: Node2D, on: bool) -> void:
	if not on or list == "":
		return
	var hit: bool = queen != null and is_instance_valid(queen) and queen._flash > 0.0
	put(n, "%s_%d" % ["turn" if list == "right" else list, pic], _mid, Color(1.7, 1.6, 1.6) if hit else Color.WHITE)


## Whether he stands on the further side of her as she lies out: then she is before him.
func _he_behind() -> bool:
	if hero == null or act in ["shut", "opening", "sit", "wind", "wait", "closing"]:
		return false
	var h := head_at(hero.world)
	return h.y < -0.15 and h.x < 16.3


func _count(l: String) -> int:
	return int(at["counts"]["turn" if l == "right" else l])


func _show(l: String) -> void:
	list = l
	_lt = 0.0


func _do(what: String) -> void:
	act = what
	t = 0.0
	_struck = false
	match what:
		"shut":
			list = ""
			_sent = 0
			_breath = 0.5
		"opening":
			lid = 0
			_show("sit")
			sfx.play("colossus_wake", 1.0)
			sfx.play("amalgam_roar", -9.0)
		"sit":
			sfx.play("bug_aggro", -1.0)
		"wind":
			_show("wind")
			sfx.play("cqueen_roar", -2.0)
		"wait":
			_show("wait")
		"strike":
			_show("strike")
			sfx.play("colossus_lunge", 2.0)
			sfx.play("atkSting", -2.0)
		"bury":
			_show("bury")
		"turn":
			_show("turn")
			sfx.play("bug_hurt", 0.0)
		"lie":
			_show("lie")
		"right":
			_show("right")
			sfx.play("bug_aggro", -3.0)
		"drag":
			_show("drag")
			sfx.play("colossus_tentacle_drag", 1.0)
		"closing":
			_show("sit")
			sfx.play("colossus_growl", 0.0)


func _once(k: String, when: float, fn: Callable) -> void:
	var key := "%s %s %d" % [act, k, rounds]
	if t >= when and not _saw.has(key):
		_saw[key] = true
		fn.call()


func _process(dt: float) -> void:
	# (nobody to fight in the herd's picture)
	if herd and monsters != null:
		for m in monsters.list.duplicate():
			monsters.take_off(m)
	if herd or hero == null or not is_instance_valid(hero) or not hero.is_inside_tree():
		return
	_brains()
	if _still > 0.0:
		_still -= dt
		return
	_clock += dt
	t += dt
	_lt += dt
	_hold_hero()
	_steps()
	if list != "":
		var n := _count(list)
		var i := int(_lt * float(FPS[list]))
		pic = i % n if list in ["sit", "wait", "lie"] else mini(i, n - 1)
		if list == "right":
			pic = maxi(0, n - 1 - i)
		if list == "hurt" and i >= n:
			_show("lie")
	_eye(dt)
	_breathe(dt)
	_move_air(dt)
	for n in [_low, _her_in, _up, _her_low, _her_over]:
		n.queue_redraw()


func _steps() -> void:
	var n := 0 if list == "" else _count(list)
	var over := list != "" and _lt * float(FPS[list]) >= n
	match act:
		"shut":
			jaw = 0
			# (her young out of the nose, one after another, left and right)
			if rounds > 0 and _sent < 5 and t > 0.7 + 0.42 * _sent:
				_send(_sent)
				_sent += 1
			if t > (1.2 if rounds == 0 else 5.6):
				_do("opening")
		"opening":
			# (slowly, the weight of a roof; a catch as the lips part, then on)
			var k := clampf(t / 1.75, 0.0, 1.0)
			jaw = clampi(int(roundf(LAST * smoothstep(0.0, 1.0, k))), 0, LAST)
			_once("steam", 0.25, func(): _steam(26, 0.0))
			_once("steam2", 0.8, func(): _steam(18, 1.0))
			_once("wet", 0.4, func(): sfx.play("colossus_slime", 1.0))
			hero.kick(1.2 if t < 1.5 else 0.0)
			if t > 1.95:
				_do("sit")
		"sit":
			if t > 0.85:
				_do("wind")
		"wind":
			if over:
				_do("wait")
		"wait":
			if t > 0.42:
				_do("strike")
		"strike":
			if pic >= 2 and not _struck:
				_struck = true
				_land()
			if over:
				_do("bury")
		"bury":
			if over:
				_do("turn")
		"turn":
			if over:
				sfx.play("bones_death", -3.0)
				_clods(floor_at(12.0, 0.6), 14, 0.6)
				_do("lie")
		"lie":
			if t > 3.6:
				_do("right")
		"right":
			if over:
				_do("drag")
		"drag":
			_once("claw", 0.12, func(): sfx.play("scraper_claw", -2.0))
			if int(_lt * 13.0) in [1, 3, 5] and randf() < 0.5:
				_clods(floor_at(13.4 - 6.0 * t, randf_range(-1.2, 1.2)), 3, 0.35)
			if over:
				_do("closing")
		"closing":
			# (they hang, then fall: the last of it in three pictures)
			var k := clampf((t - 0.3) / 0.5, 0.0, 1.0)
			jaw = clampi(int(roundf(LAST * (1.0 - k * k * k))), 0, LAST)
			if k >= 1.0:
				jaw = 0
				list = ""
				_crash()
				rounds += 1
				_do("shut")


## THE BLOW LANDS: her hooks in the moss, the place held a moment, the ground thrown up round them.
func _land() -> void:
	_still = 0.1
	sfx.play("colossus_smash", 2.0)
	sfx.play("slab_quake", -4.0)
	hero.kick(7.0)
	hero.shake()
	_clods(floor_at(15.4, 0.0), 34, 1.0)
	_clods(floor_at(13.6, -1.4), 10, 0.7)
	# (dust of the moss, low and wide)
	for i in 14:
		var a := TAU * i / 14.0 + randf() * 0.3
		_puff(seen_at(15.0, 0.0, 0.2) + Vector2(cos(a) * 60.0, sin(a) * 26.0), Vector2(cos(a) * 190.0, sin(a) * 70.0), randf_range(0.45, 0.8), i % 2 == 0, Color(0.62, 0.72, 0.42))
	_clods(floor_at(13.6, 1.4), 10, 0.7)
	var h := head_at(hero.world)
	if h.x > 9.5 and h.x < 17.2 and absf(h.y) < 2.0:
		if hero.alive and hero._invuln <= 0.0 and hero._act != "lunge" and queen != null:
			queen.harm_hero(hero, queen._roll() * 2.0)
			var way: Vector2 = floor_at(h.x + 0.6, h.y + (2.4 if h.y >= 0.0 else -2.4)) - hero.world
			hero.knock(way.normalized(), 2.2)


func _crash() -> void:
	_still = 0.07
	sfx.play("slam", 3.0)
	sfx.play("golem_boulder", 1.0)
	sfx.play("colossus_snap", 0.0)
	hero.kick(6.0)
	hero.shake()
	for i in 9:
		var l := -4.8 + 1.2 * i
		_puff(seen_at(10.9 - 0.06 * l * l, l, 0.6), Vector2(randf_range(-70, 20), randf_range(10, 60)), 0.8, i % 2 == 0)
	_clods(floor_at(11.4, -2.5), 12, 0.5)
	_clods(floor_at(11.4, 2.5), 12, 0.5)


## His feet kept on the chin: not over its edge, not in among the teeth, not in her as she lies.
func _hold_hero() -> void:
	var h := head_at(hero.world)
	var poly := PackedVector2Array()
	for p in P["chin"]:
		poly.append(Vector2(p[0], p[1]))
	if not Geometry2D.is_point_in_polygon(h, poly):
		var best := h
		var far := INF
		for i in poly.size():
			var c := Geometry2D.get_closest_point_to_segment(h, poly[i], poly[(i + 1) % poly.size()])
			if c.distance_to(h) < far:
				far = c.distance_to(h)
				best = c
		h = best
	if act in ["bury", "turn", "lie", "right"]:
		var c := Geometry2D.get_closest_point_to_segment(h, Vector2(9.5, 0.0), Vector2(14.4, 0.0))
		if h.distance_to(c) < 1.75:
			var out := (h - c) if h.distance_to(c) > 0.05 else Vector2(0, 1)
			h = c + out.normalized() * 1.75
	hero.world = floor_at(h.x, h.y)


# --- those the blows of the hero reach ---

func _brains() -> void:
	if monsters == null:
		return
	if queen == null:
		for m in monsters.list.duplicate():
			if m.kind == "louseq":
				queen = m
				m.h2 = Her.new()
				m.h2.S = self
				m.state = "chase"
			elif m.kind == "lousey":
				monsters.take_off(m)


## Where she is struck as she lies: the place of her belly nearest him.
func her_place() -> Vector2:
	var h := head_at(hero.world)
	return floor_at(clampf(h.x, 10.2, 13.6), 0.2)


func open_now() -> bool:
	return act == "lie" or (act == "turn" and pic >= 5)


func was_hurt() -> void:
	if act == "lie":
		_show("hurt")
	sfx.play("flesh_hurt", 0.0)
	var c := her_place()
	for i in 12:
		_bits.append({"p": Iso.to_screen(c.x, c.y) + Vector2(randf_range(-14, 14), randf_range(-8, 8)), "z": 30.0, "v": Vector2(randf_range(-90, 90), randf_range(-40, 40)), "up": randf_range(60, 190), "c": [Color("#e9c5a6"), Color("#c5617a"), Color("#fff8e6")][i % 3], "s": 2 + i % 3, "t": 0.0})


func _send(i: int) -> void:
	var e := 1.0 if i % 2 == 0 else -1.0
	var m = monsters.call_up("lousey", floor_at(12.7, e * 2.75), 40 + i, Vector2(0, 1))
	if m == null:
		return
	m.h2 = Young.new()
	m.h2.S = self
	m.h2.side = e
	m.h2.n = i
	m.state = "chase"
	young.append(m)
	sfx.play("bug_aggro", -8.0)
	sfx.play("colossus_retch", -10.0)
	_puff(seen_at(11.6, e * 2.75, 3.6), Vector2(-60, 40), 0.7, false)


# --- its eye, its breath, what flies ---

func _eye(dt: float) -> void:
	_blink -= dt
	if _blink < 0.0:
		_blink = randf_range(2.2, 4.0)
	lid = 2 if _blink < 0.1 else (1 if _blink < 0.18 or (_blink > 2.1 and _blink < 2.16) else 0)
	# (it suffers: as she is struck and as she tears at it, it shuts its eye)
	if act in ["bury", "drag"] or (list == "hurt" and _lt < 0.25):
		lid = 2 if act != "drag" else 1


func _breathe(dt: float) -> void:
	_breath -= dt
	if _breath < 0.0:
		_breath = 0.09 if fmod(_clock, 3.4) < 0.8 else 0.3
		if jaw == 0 and fmod(_clock, 3.4) < 0.8:
			for e in [-1.0, 1.0]:
				_puff(seen_at(11.5, e * 2.75, 3.7), Vector2(-74, 34) + Vector2(randf_range(-14, 14), randf_range(-8, 8)), 1.0, false)
		elif jaw > 4 and act in ["bury", "turn", "lie", "right"] and randf() < 0.35:
			_puff(seen_at(randf_range(5.0, 9.0), randf_range(-4, 4), randf_range(1.0, 3.5)), Vector2(-44, randf_range(-10, 16)), 1.5, true)


func _steam(n: int, k: float) -> void:
	for i in n:
		_puff(seen_at(randf_range(7.5, 10.2), randf_range(-4.6, 4.6), randf_range(0.2, 1.2 + 3.0 * k)), Vector2(randf_range(-150, -50), randf_range(10, 80)) * (1.0 - 0.3 * k), randf_range(0.7, 1.35), i % 3 != 0)


func _puff(p: Vector2, v: Vector2, life: float, big: bool, tint := Color.WHITE) -> void:
	_puffs.append({"c": tint, "p": p, "v": v, "life": life, "t": 0.0, "i": randi() % 6 if big else 6 + randi() % 4})


func _clods(w: Vector2, n: int, k: float) -> void:
	var c := Iso.to_screen(w.x, w.y)
	for i in n:
		var a := randf() * TAU
		_bits.append({"p": c + Vector2(cos(a) * 26.0, sin(a) * 13.0) * randf(), "z": 2.0, "v": Vector2(cos(a), sin(a) * 0.5) * randf_range(40, 210) * k, "up": randf_range(120, 380) * k, "c": [Color("#18452f"), Color("#3f7038"), Color("#8a9f42"), Color("#283147"), Color("#525860"), Color("#553f38")][i % 6], "s": 2 + randi() % 5, "t": 0.0})


func _move_air(dt: float) -> void:
	for q in _puffs:
		q["t"] += dt
		q["p"] += q["v"] * dt
		q["v"] = (q["v"] as Vector2) * (1.0 - 1.3 * dt) + Vector2(-4, -16) * dt
	_puffs = _puffs.filter(func(q): return q["t"] < q["life"])
	for b in _bits:
		b["t"] += dt
		if b["z"] > 0.0 or b["up"] > 0.0:
			b["p"] += b["v"] * dt
			b["z"] += b["up"] * dt
			b["up"] -= 760.0 * dt
			b["z"] = maxf(0.0, b["z"])
	_bits = _bits.filter(func(b): return b["t"] < 1.5)
	_air.queue_redraw()
	_bits_n.queue_redraw()


func _draw_puffs(n: Node2D) -> void:
	for q in _puffs:
		var k: float = q["t"] / q["life"]
		var a: float = (1.0 if q["c"] == Color.WHITE else 0.6) * (0.62 if q["i"] < 6 else 0.8) * minf(1.0, k * 6.0) * (1.0 - k * k)
		put(n, "steam_%d" % q["i"], q["p"], Color(q["c"], roundf(a * 8.0) / 8.0))


func _draw_bits() -> void:
	for b in _bits:
		var s: float = b["s"]
		var p: Vector2 = (b["p"] - Vector2(0, b["z"])).round()
		var fade := 1.0 if b["t"] < 1.2 else 0.5
		_bits_n.draw_rect(Rect2(p - Vector2(s, s) * 0.5, Vector2(s, s)), Color(b["c"], fade))
		_bits_n.draw_rect(Rect2(p - Vector2(s, s) * 0.5, Vector2(s, 1)), Color((b["c"] as Color).lightened(0.25), fade))
