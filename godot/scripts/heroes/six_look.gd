## WHAT THE SIX NEW HEROES SEND, LAY AND WEAR, AS IT IS DRAWN (six.gd; each one's own in heroes/<id>_look.gd). A STAND-IN LOOK made of flat cyan
## pieces, for us and not for the owner: the painted ones come from the attack kit and from the heroes' own bakes.
##   WHAT HE WEARS             (kit.worn: k 0 to 1, n of `of`) drawn over the stand-in's body by the hero's own look, `worn_on`.
## Everything of a friend is cyan (fire, frost and lightning in their own colours: `el`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/fx.gd")
const L := preload("res://scripts/fx_looks.gd")

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]
const BONE := [Color("#f2ecd8"), Color("#cfc6ac"), Color("#8e8670"), Color("#3a362c")]
const IRON := [Color("#1c1f2c"), Color("#3a4054"), Color("#6a7390"), Color("#b4bcd4")]
const WOOD := [Color("#3a2430"), Color("#6a4438"), Color("#8e6248")]

var kit
var loot
var air: Node2D
var _t := 0.0
var _dt := 0.0
## {a, b, t, dur, z, w} fading strokes
var flicks: Array = []
## what he wears now
var k := 0.0
var n := 0
var of := 1


class _Air extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.draw_air(self)


func _ready() -> void:
	L.ready_up()
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)


func _process(dt: float) -> void:
	_t += dt
	_dt = dt
	if kit != null and is_instance_valid(kit.h):
		var w: Dictionary = kit.worn()
		k = float(w["k"])
		n = int(w["n"])
		of = maxi(1, int(w["of"]))
	for f in flicks:
		f["t"] = float(f["t"]) + dt
	flicks = flicks.filter(func(f): return float(f["t"]) < float(f["dur"]))
	for q in plays:
		q["t"] = float(q["t"]) + dt
	plays = plays.filter(func(q): return float(q["t"]) < q["set"].secs(q["n"]))
	if kit != null and is_instance_valid(kit.h) and kit.own():
		stands_now(dt)
		for q in plays:
			if q["stands"]:
				stand("play%d" % q["id"], q["set"].pic(q["n"], q["t"], q["side"]), q["at"], q["up"], Color.WHITE, q["big"])
	_unstand()
	queue_redraw()
	air.queue_redraw()


static func cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func _exit_tree() -> void:
	for q in _stands.values():
		if is_instance_valid(q):
			q.queue_free()
	_stands.clear()


## A place on the floor, `z` over it: screen pixels.
static func at(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, z)


func flick(a: Vector2, b: Vector2, dur := 0.16, z := 24.0, w := 2.0) -> void:
	flicks.append({"a": a, "b": b, "t": 0.0, "dur": dur, "z": z, "w": w})


func on_event(e: Dictionary, fx) -> void:
	if fx == null:
		return
	if str(e.get("t", "")) == "sixBolt":
		flick(Vector2(e["x"], e["y"]), Vector2(e["tx"], e["ty"]), 0.2, 30.0, 4.0)
	elif str(e.get("t", "")) == "clAnswer":
		# (the Cleric's Answer From Above: down out of the sky on the one who struck her, a jagged fork in her cyan, and a second beside it)
		var to := at(Vector2(e["x"], e["y"]))
		var P = fx.kit.pile("hell")
		P.bolt(to + Vector2(-46.0, -330.0), to + Vector2(0.0, -6.0), 1.5, 0.27)
		P.bolt(to + Vector2(30.0, -210.0), to + Vector2(4.0, -30.0), 0.7, 0.2)
		P.glow_on(Vector2(e["x"], e["y"]), 1.0, 0.25)
		fx.kick(2.0)
	elif str(e.get("t", "")) == "sixBig":
		match str(e["what"]):
			"step":
				if not kit.own():
					fx.ring(e["x"], e["y"], 0.5 + 0.25 * int(e["n"]), 0.25, cols(), false)
				fx.spray(e["x"], e["y"], 4 + 3 * int(e["n"]), cols(), 1.4, 60.0, 20.0)
			"go":
				if not kit.own():
					fx.ring(e["x"], e["y"], 0.8 + 0.3 * int(e["n"]), 0.25, cols(), false, {"heavy": true})
	else:
		told(e, fx)


## (his own)
func told(_e: Dictionary, _fx) -> void:
	pass


func burst(fx, e: Dictionary, sprays := 12) -> void:
	fx.ring(e["x"], e["y"], e["r"], 0.3, cols(), false, {"heavy": true})
	fx.spray(e["x"], e["y"], sprays, cols(), 3.0, 70.0, 8.0)


# --- the painted things beside him (six_set.gd) ---

const Sets := preload("res://scripts/heroes/six_set.gd")
const Ink := preload("res://scripts/ink.gd")
## {key: Sprite2D} of what stands among everybody, sorted with them; each told anew every frame (`stand`), gone when it is not
var _stands := {}
var _kept := {}
## what is seen for its length and is over: {set, n, t, at (floor), side, up, floor, tint}
var plays: Array = []


## `f` (six_set.gd pic) stood at floor place `p` this frame.
func stand(key: String, f: Dictionary, p: Vector2, up := 0.0, tint := Color.WHITE, big := 1.0) -> void:
	var by = kit.h.monsters.stands if kit.h.monsters != null else null
	if f.is_empty() or by == null or not is_instance_valid(by):
		return
	var s = _stands.get(key)
	if s == null or not is_instance_valid(s) or s.get_parent() != by:
		s = Sprite2D.new()
		s.centered = false
		by.add_child(s)
		_stands[key] = s
	s.position = at(p)
	Ink.wear(s, f["tex"])
	s.offset = f["offset"] - Vector2(0, up / float(f["scale"]) / big)
	s.scale = Vector2.ONE * float(f["scale"]) * big
	s.modulate = tint
	_kept[key] = true


func _unstand() -> void:
	for q in _stands.keys():
		if not _kept.has(q):
			if is_instance_valid(_stands[q]):
				_stands[q].queue_free()
			_stands.erase(q)
	_kept.clear()


## Drawn by hand at screen place `o`.
func lay(c: CanvasItem, f: Dictionary, o: Vector2, tint := Color.WHITE, big := 1.0) -> void:
	if f.is_empty():
		return
	c.draw_set_transform(o, 0.0, Vector2.ONE * float(f["scale"]) * big)
	Ink.among(c, f["tex"], &"six")
	c.draw_texture(f["tex"], f["offset"], tint)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func play(set_, n_: String, p: Vector2, side := 0, more := {}) -> void:
	if set_ != null and set_.lists.has(n_):
		plays.append({"set": set_, "n": n_, "t": 0.0, "at": p, "side": side, "up": 0.0, "floor": false, "stands": false, "big": 1.0, "id": randi()}.merged(more, true))


## A piece of the sheet of `things` in his own bake (its place there `r`: x, y, w, h), its point `mid` at `o`.
var _things_pic: Texture2D = null
var _things_of := ""
func thing(c: CanvasItem, r: Array, o: Vector2, mid: Array, tint := Color.WHITE, big := 2.0) -> void:
	# (the Gladiator's other way has things of its own)
	if _things_pic == null or _things_of != str(kit.h.art.more["things"]["sheet"]):
		_things_of = str(kit.h.art.more["things"]["sheet"])
		_things_pic = load(Ink.path("%s/%s" % [kit.h.art._dir, _things_of]))
	c.draw_texture_rect_region(_things_pic, Rect2((o - Vector2(mid[0], mid[1]) * big).round(), Vector2(r[2], r[3]) * big), Rect2(r[0], r[1], r[2], r[3]), tint)


## (his own, with his pictures baked) What stands among everybody, told every frame.
func stands_now(_dt: float) -> void:
	pass


static func side_of(v: Vector2) -> int:
	return Hero_FACES[posmod(roundi(rad_to_deg(atan2(v.y, v.x)) / 45.0), 8)]


## (hero.gd FACING, as places in baked_hero.gd SIDES)
const Hero_FACES := [0, 2, 3, 4, 5, 6, 1, 7]


# --- the light his weapon leaves on the air as it goes ---

var _trail: Array = []


## Each frame: the weapon's point and its other end (screen pixels from his foot), or nothing.
func trail(on: bool) -> void:
	for q in _trail:
		q["t"] = float(q["t"]) + _dt
	_trail = _trail.filter(func(q): return float(q["t"]) < 0.13)
	if not on or not kit.own():
		return
	var a: Vector2 = kit.tip()
	var b: Vector2 = kit.root()
	if a != Vector2.INF and b != Vector2.INF:
		var foot := at(kit.h.world, kit.h._lift)
		_trail.append({"a": foot + a, "b": foot + b.lerp(a, 0.45), "t": 0.0})


func draw_trail(c: CanvasItem, col: Array) -> void:
	for i in range(1, _trail.size()):
		var p: Dictionary = _trail[i - 1]
		var q: Dictionary = _trail[i]
		if (p["a"] as Vector2).distance_to(q["a"]) > 260.0:
			continue
		# (rounded between two pictures: four pieces to one step)
		var before: Vector2 = _trail[i - 2]["a"] if i >= 2 else p["a"]
		var after: Vector2 = _trail[i + 1]["a"] if i + 1 < _trail.size() else q["a"]
		var last_a: Vector2 = p["a"]
		var last_b: Vector2 = p["b"]
		for s in 4:
			var u := (s + 1) / 4.0
			var na := (p["a"] as Vector2).cubic_interpolate(q["a"], before, after, u)
			var nb := (p["b"] as Vector2).lerp(q["b"], u)
			var al := clampf(1.0 - lerpf(float(p["t"]), float(q["t"]), u) / 0.13, 0.0, 1.0)
			if absf((last_a - last_b).cross(na - last_b)) + absf((na - last_b).cross(nb - last_b)) > 8.0:
				c.draw_primitive(PackedVector2Array([last_a, na, last_b.lerp(last_a, 0.4 * (1.0 - al))]), PackedColorArray([Color(col[0], al), Color(col[0], al), Color(col[2], al * 0.5)]), PackedVector2Array())
				c.draw_primitive(PackedVector2Array([na, nb.lerp(na, 0.4 * (1.0 - al)), last_b.lerp(last_a, 0.4 * (1.0 - al))]), PackedColorArray([Color(col[1], al), Color(col[2], al * 0.4), Color(col[2], al * 0.4)]), PackedVector2Array())
			last_a = na
			last_b = nb


# --- on the floor ---

func ring_on(c: CanvasItem, p: Vector2, r: float, col: Color, wide := 2.0) -> void:
	c.draw_set_transform(at(p), 0.0, Vector2(1.0, 0.5))
	c.draw_arc(Vector2.ZERO, r * 32.0 * sqrt(2.0), 0.0, TAU, 56, col, wide * 1.4)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _draw() -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	floor_things()
	for q in plays:
		if q["floor"]:
			lay(self, q["set"].pic(q["n"], q["t"], q["side"]), at(q["at"], q["up"]), Color.WHITE, q["big"])


func floor_things() -> void:
	pass


# --- over the figures ---

func draw_air(c: CanvasItem) -> void:
	for f in flicks:
		var q: float = float(f["t"]) / float(f["dur"])
		c.draw_line(at(f["a"], f["z"]), at(f["b"], f["z"]), Color(CYAN[1], 1.0 - q), float(f["w"]) * (1.0 - 0.5 * q))
	air_things(c)
	for q in plays:
		if not q["floor"] and not q["stands"]:
			lay(c, q["set"].pic(q["n"], q["t"], q["side"]), at(q["at"], q["up"]), Color.WHITE, q["big"])
	for p in kit.shots:
		shot(c, p)
	if kit.h.alive and not kit.own():
		worn_on(c, at(kit.h.world, kit.h._lift))


func air_things(_c: CanvasItem) -> void:
	pass


## A shot of his: a short bright bolt, a pale streak behind it.
func shot(c: CanvasItem, p: Dictionary) -> void:
	var s := at(Vector2(p["x"], p["y"]), 34.0)
	var u: Vector2 = (Iso.to_screen(p["vx"], p["vy"]) - Iso.to_screen(0, 0)).normalized()
	c.draw_line(s - u * 26.0, s - u * 6.0, Color(CYAN[2], 0.6), 3.0)
	c.draw_line(s - u * 10.0, s + u * 4.0, CYAN[1], 5.0)
	c.draw_line(s - u * 2.0, s + u * 4.0, CYAN[0], 3.0)


## (his own) What he wears that counts, over his stand-in: `f` his foot on the screen; his head is some 100 pixels over it.
func worn_on(_c: CanvasItem, _f: Vector2) -> void:
	pass


## A flat piece: `pts` round `o`, screen pixels.
static func piece(c: CanvasItem, o: Vector2, pts: Array, col: Color, turn := 0.0, size := Vector2.ONE) -> void:
	var a := PackedVector2Array()
	for p in pts:
		a.append(o + (Vector2(p[0], p[1]) * size).rotated(turn))
	c.draw_colored_polygon(a, col)
