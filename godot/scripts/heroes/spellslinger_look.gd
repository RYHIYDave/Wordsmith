## THE GUNSLINGER'S LOOK. With his own bake (six_fx.gd): his shot from the light of the wand that fired, its flash and its smoke, what it does where it
## strikes; the ring of sparks as he is loaded; the Dance's long streaks and the light his two wands tear round him;
## and over his head, in the dungeon always, THE CYLINDER of a revolver, a loaded chamber alight for every shot he has left.
## Without it a stand-in: bolts.
extends "res://scripts/heroes/six_look.gd"

const Pieces := preload("res://scripts/heroes/six_fx.gd")
const HIGH := 34.0
var art = null
## what is seen for a moment: {n: name, of: how many pictures, t, fps, o: screen, el, floor}
var brief: Array = []
var _seen := {}
var _hand := 0
## (the light of the whirl: how much of it there is, 0 to 1, and where his right wand pointed last, on the floor)
var _wheel := 0.0
var _wheel_at := 0.0
## (his stop: how long till both wands smoke, once his arms are crossed)
var _smoke_in := -1.0

# --- the cylinder ---
## (how far it leans back, degrees; how far its chambers lie from its middle: spellslinger_fx.ts CYL)
const LEANS := 12.0
const RING := 8.6
## over his foot, as he stands; and beside him where there is no room over him
const OVER := Vector2(0, -92)
const BESIDE := Vector2(46, -58)
var cyl: Node2D
## the wheel's place (screen pixels of the world), how far it has turned (in chambers), how fast it goes on its own (chambers a second)
var _c_at := Vector2.INF
var _c_turn := 0.0
var _c_want := 0.0
## (where its turn stood as it began to spin)
var _c_from := 0.0
var _c_jolt := 0.0
var _c_side := 0.0
## how many chambers are alight, how many of a Fan's are still to go and when the next does
var lit := 6
var _fan := 0
var _fan_t := 0.0
var _was_loading := false
var _was_whirling := false


class _Cylinder extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.draw_cylinder(self)


func _ready() -> void:
	super()
	art = Pieces.of("spellslinger")
	if art != null:
		art.sheet()
	cyl = _Cylinder.new()
	cyl.look = self
	cyl.z_index = 41
	add_child(cyl)


func mine() -> bool:
	return art != null and kit.own()


func _put(n: String, of_: int, o: Vector2, el := "", fps := 15.0, more := {}) -> void:
	brief.append({"n": n, "of": of_, "t": 0.0, "fps": fps, "o": o, "el": el, "floor": false, "k": 1.0}.merged(more, true))


static func scr(v: Vector2) -> Vector2:
	return (Iso.to_screen(v.x, v.y) - Iso.to_screen(0, 0)).normalized()


func told(e: Dictionary, fx) -> void:
	if mine():
		var o := at(Vector2(e.get("x", 0.0), e.get("y", 0.0)))
		match str(e["t"]):
			"ssNova":
				_put("sparks", 9, o, _el(0), 30.0, {"k": 0.5 * float(e["r"]) / 2.5, "floor": true})
			"ssHit":
				_put("strike_%d" % Pieces.angle(scr(Vector2(e["dx"], e["dy"])), 30), 5, o - Vector2(0, HIGH + float(e["pop"]) * 2.0), str(e["el"]), 30.0, {"k": 0.5})
			"ssFan":
				_fan = lit
				_fan_t = 0.0
			"ssStop":
				_smoke_in = 0.16
		return
	match str(e["t"]):
		"ssNova":
			burst(fx, e, 14)
		"ssReload", "ssFan":
			fx.spray(e["x"], e["y"], 6, cols(), 1.6, 50.0, 14.0)
		"ssStop":
			fx.ring(e["x"], e["y"], 0.8, 0.3, cols(), false)


## The element his word gives him, as the pieces' colours; "" the friend's cyan.
func _el(i: int) -> String:
	return str(kit.h.loadout.r(i)["element"])


## Where the light of the wand that shoots is now, screen pixels from his foot: each hand in turn where both do.
func _tip() -> Vector2:
	var p: Vector2 = kit.tip()
	if kit.holding():
		_hand = 1 - _hand
		var other: Vector2 = kit.tip2()
		if _hand == 1 and other != Vector2.INF:
			p = other
	return p if p != Vector2.INF else Vector2(0, -HIGH)


func _process(dt: float) -> void:
	super(dt)
	for b in brief:
		b["t"] = float(b["t"]) + dt
	brief = brief.filter(func(b): return float(b["t"]) * float(b["fps"]) < int(b["of"]))
	_turns(dt)
	cyl.queue_redraw()
	if not mine():
		return
	# (a shot seen for the first time: it leaves the wand's light)
	for p in kit.shots:
		if p.has("seen"):
			continue
		p["seen"] = true
		var o := at(Vector2(p["x"], p["y"]))
		var u := scr(Vector2(p["vx"], p["vy"]))
		var tip := at(kit.h.world) + _tip()
		if float(p["flown"]) > 1.5 or int(p.get("n", 0)) == 1 and int(p["skill"]) == 0 and Vector2(p["x"], p["y"]).distance_to(kit.h.world) > 1.0:
			tip = o - Vector2(0, HIGH)
		p["off"] = tip - o
		if int(p["skill"]) == 2:
			# (straight out from the bowl that points there now, to whom it hits; the streak's own painting holds the wand's light, the line and what is left of it)
			var way := Vector2(p["vx"], p["vy"]).normalized()
			tip = at(kit.h.world + way * BOWL, BOWL_UP)
			var out := scr(way)
			var foe = _struck_by(way)
			var long: float = (at(foe.world, BOWL_UP) - tip).dot(out) if foe != null else 300.0
			_put("streak_%d" % Pieces.angle(out, 15), 3, tip, str(p["element"]), 15.0, {"way": out, "far": maxf(24.0, long)})
		else:
			# (a tap's own flash and its smoke are painted in his pictures)
			if int(p["skill"]) != 0:
				_put("flash_%d" % Pieces.angle(u, 15), 3, tip, str(p["element"]), 20.0)


## (how far from him on the floor the bowls go round in the whirl, tiles, and how high: spellslinger_fx.ts WHEEL)
const BOWL := 1.08
const BOWL_UP := 49.5


## Whom a shot of the whirl that goes `way` meets first, or null.
func _struck_by(way: Vector2):
	var best = null
	var bd := INF
	for m in kit.foes():
		var to: Vector2 = m.world - kit.h.world
		var d := to.dot(way)
		if d > 0.0 and d < bd and d < 7.5 and absf(to.cross(way)) < m.r + 0.35:
			bd = d
			best = m
	return best


func floor_things() -> void:
	if not mine():
		return
	for b in brief:
		if b["floor"]:
			_one(self, b)
	_wheel_light(self, "wheelb")


## The light his wands tear round him: what lies behind him under everybody, what lies before him over them.
func _wheel_light(c: CanvasItem, half: String) -> void:
	if _wheel > 0.0:
		# (from the very picture he is shown in)
		if kit.holding() and str(kit._shown[0]) == "big_on":
			_wheel_at = kit.SIDE_WAY[kit.h._side] * TAU / 8.0 - int(kit._shown[1]) * TAU / 24.0 + PI / 2.0
		var deg := posmod(roundi(-rad_to_deg(_wheel_at) / 15.0) * 15 - 45, 360)
		art.put(c, "%s_%d" % [half, deg], at(kit.h.world, kit.h._lift + BOWL_UP), _el(2), _wheel, 0.5)


func _one(c: CanvasItem, b: Dictionary) -> void:
	var n := "%s_%d" % [b["n"], int(float(b["t"]) * float(b["fps"]))]
	if not b.has("way"):
		art.put(c, n, b["o"], b["el"], 1.0, float(b["k"]))
		return
	# (a streak: painted every 15 degrees, and turned the little that is left, so that it lies on its line; shortened to where it struck, its bright end kept)
	var way: Vector2 = b["way"]
	var painted := Vector2.from_angle(-deg_to_rad(float(str(b["n"]).get_slice("_", 1))))
	var q: float = minf(1.0, float(b["far"]) / 300.0)
	c.draw_set_transform_matrix(Transform2D(way.angle(), b["o"]) * Transform2D(0.0, Vector2(q, 0.65), 0.0, Vector2.ZERO) * Transform2D(-painted.angle(), Vector2.ZERO))
	art.put(c, n, Vector2.ZERO, b["el"])
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func air_things(c: CanvasItem) -> void:
	if not mine():
		return
	_wheel_light(c, "wheelf")
	for b in brief:
		if not b["floor"] and float(b["t"]) >= 0.0:
			_one(c, b)


func shot(c: CanvasItem, p: Dictionary) -> void:
	if not mine():
		super(c, p)
		return
	if int(p["skill"]) == 2 or not p.has("off"):
		return
	var u := scr(Vector2(p["vx"], p["vy"]))
	var o := at(Vector2(p["x"], p["y"])) + (p["off"] as Vector2).lerp(Vector2(0, -HIGH), clampf(float(p["age"]) / 0.12, 0.0, 1.0))
	art.put(c, "shot_%d_%d" % [Pieces.angle(u, 15), int(float(p["age"]) * 30.0) % 3], o, str(p["element"]), 1.0, 0.5)


# --- THE CYLINDER OVER HIS HEAD ---

## Each moment: his light round him; the wheel after him with a little lag; a shot, the chamber at the top goes out and it turns on by one with a jerk; the reload, it spins and
## one chamber after the other is alight again; the whirl, it spins with him.
func _turns(dt: float) -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	var on: bool = mine() and kit.holding() and kit.h.big.t > kit._secs("big_in") and not kit.h.has("ssring")
	if _smoke_in > 0.0:
		_smoke_in -= dt
		if _smoke_in <= 0.0 and kit.tip() != Vector2.INF:
			# (thin, the one a little after the other, or they would be two horns over his hat)
			_put("smoke_0", 8, foot_now() + kit.tip() - Vector2(0, 3), "", 9.0, {"k": 0.5})
			if kit.tip2() != Vector2.INF:
				_put("smoke_1", 8, foot_now() + kit.tip2() - Vector2(0, 3), "", 9.0, {"k": 0.5, "t": -0.3})
	_wheel = minf(1.0, _wheel + dt * 9.0) if on else maxf(0.0, _wheel - dt * 9.0)
	_wheel_at = kit.whirling + PI / 2.0 if on else _wheel_at - TAU * 2.5 * dt
	var most: int = kit.most()
	var loading: bool = kit.reload_t > 0.0
	var whirls: bool = kit.holding()
	_c_jolt = maxf(0.0, _c_jolt - dt * 9.0)
	if whirls:
		_fan = 0
		_c_want += dt * 2.5 * most
		_c_turn = _c_want
		lit = most
	elif _fan > 0:
		_fan_t -= dt
		if _fan_t <= 0.0:
			_fan_t += float(kit.N["beat"])
			_fan -= 1
			_out()
	elif loading:
		# (it spins, slower as it fills, and one chamber after the other is alight again)
		if not _was_loading:
			lit = 0
			_c_from = roundf(_c_want)
			_c_turn = _c_from
		var left: float = kit.reload_t
		var whole: float = maxf(0.1, kit.reload_secs())
		_c_turn += dt * most * lerpf(1.6, 3.2, left / whole)
		_c_want = _c_turn
		var n := clampi(ceili((1.0 - left / whole) * (most + 0.6)) - 1, 0, most)
		if n > lit:
			lit = n
			_c_jolt = 0.6
	else:
		if _was_loading or _was_whirling or (kit.loaded >= most and lit < most):
			# (full: on to where a chamber stands at the top, and still, with a jerk)
			lit = most
			_c_jolt = 1.0
			_c_want = ceilf(_c_turn)
		while lit > kit.loaded:
			_out()
		lit = int(kit.loaded)
	_was_loading = loading and _fan == 0 and not whirls
	_was_whirling = whirls
	if not whirls:
		_c_turn = move_toward(_c_turn, _c_want, dt * maxf(14.0, absf(_c_want - _c_turn) * 13.0))
	# (where it hangs)
	var foot := at(kit.h.world, kit.h._lift)
	_c_side = move_toward(_c_side, 1.0 if _no_room(foot) else 0.0, dt * 5.0)
	var over := OVER.lerp(Vector2(BESIDE.x * _c_hand(foot), BESIDE.y), smoothstep(0.0, 1.0, _c_side))
	var to := foot + over
	_c_at = to if _c_at == Vector2.INF or _c_at.distance_to(to) > 160.0 else _c_at.lerp(to, 1.0 - exp(-dt * 16.0))


func foot_now() -> Vector2:
	return at(kit.h.world, kit.h._lift)


func _out() -> void:
	lit = maxi(0, lit - 1)
	_c_want += 1.0
	_c_jolt = 1.0


## Whether the wheel over him would stand under the screen's upper edge, or under what stands there (a boss's bar, a name).
func _no_room(foot: Vector2) -> bool:
	var y: float = (get_viewport().get_canvas_transform() * (foot + OVER - Vector2(0, 20))).y
	return y < get_viewport_rect().size.y * (0.17 if _c_side < 0.5 else 0.2)


func _c_hand(foot: Vector2) -> float:
	return -1.0 if (get_viewport().get_canvas_transform() * foot).x > get_viewport_rect().size.x * 0.7 else 1.0


func draw_cylinder(c: CanvasItem) -> void:
	if not mine() or not kit.h.alive or kit.h.in_town or not kit.h.visible or _c_at == Vector2.INF:
		return
	var most: int = kit.most()
	# (ten pictures from one chamber to the next, and the lights go by the same tenths)
	var tenths := roundi(_c_turn * 10.0)
	var o := (_c_at + Vector2(0, 2.0 * _c_jolt)).round()
	art.put(c, "cyl_%d_0_%d" % [most, posmod(tenths, 10)], o, "", 1.0, 0.5)
	# (the chamber at the top is the next to go; the others follow against the clock. As it spins they go round with it from where it began)
	var off := tenths / 10.0 - (_c_from if _was_loading else ceilf(_c_want))
	for i in lit:
		art.put(c, "lit7_0" if most > 6 else "lit_0", o + hole(TAU * (off - i) / most), _el(0), 1.0, 0.5)


static func hole(a: float) -> Vector2:
	return Vector2(roundf(sin(a) * RING), roundf(-cos(a) * RING * cos(deg_to_rad(LEANS))))
