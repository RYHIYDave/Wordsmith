## THUMBS CLEAR, ITS CHECK (thumbs.gd THUMBS_CLEAR, FLASK_STICK; hud.gd, touch.gd): `--only=thumbs --shots=<dir> --phone=1266x585
## --touch=1`. With finger presses (the phone's touches, as touch.gd is given them), each switch turned by the check itself:
##   OFF (as today): the two faults the audit found: a tap meant as an attack, landing on LEVEL UP in a fight, opens the gear screen
##     and holds the game; a thumb put down on the flask and pushed does nothing (no step); the flask under the left thumb's resting
##     place, LEVEL UP in the attack area.
##   FLASK_STICK ALONE (THUMBS_CLEAR off): the flask where it is; pushed from it he walks, and drinks nothing; a tap on it drinks.
##   ON: the flask clear of both thumbs' resting places and of the attack area, LEVEL UP (and NEW TALENT) out of the attack area,
##     their sizes no smaller; the same tap in a fight is an attack, no gear screen; pushed from the flask he walks, no drink; a tap
##     on it drinks; a press of LEVEL UP where it now stands opens the gear screen on purpose.
##   ONE HAND (the attack mode), ON: the same tap is an attack, no gear screen; pushed from the flask he walks; a tap on it drinks.
## Pictures (the phone's size, each with a copy where the thumbs' resting places and the attack area are drawn over it): before and
## after, at rest and in a fight, and ONE HAND in a fight. Last line: "THUMBS: N checks, M wrong".
extends RefCounted

const Thumbs := preload("res://scripts/thumbs.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""
var _zones: CanvasLayer = null


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("THUMBS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _W() -> float:
	return M.get_viewport().get_visible_rect().size.x / 2.0


func _H() -> float:
	return M.get_viewport().get_visible_rect().size.y / 2.0


# --- the thumbs' places, in the view's game pixels ---

## Where the left thumb rests, holding the phone sideways (the stick's thumb, put down about an inch in from the corner): an ellipse.
func _rest_left() -> Array:
	return [Vector2(0.14 * _W(), 0.80 * _H()), Vector2(0.11 * _W(), 0.17 * _H())]


## Where the right thumb rests (the attacks' thumb; ONE HAND's one thumb).
func _rest_right() -> Array:
	return [Vector2(0.84 * _W(), 0.72 * _H()), Vector2(0.11 * _W(), 0.17 * _H())]


## (SWAP SIDES, touch.gd swapped: the stick on the right, the attacks on the left)
var sw := false


## The attack area: the right 60% (touch.gd: the left 40% is the stick's); the left 60% with the sides swapped.
func _attack_area() -> Rect2:
	return Rect2(0.0, 0.0, 0.6 * _W(), _H()) if sw else Rect2(0.4 * _W(), 0.0, 0.6 * _W(), _H())


## Whether a rect touches an ellipse (its corners and middle, and the ellipse's middle inside it).
static func _meets(r: Rect2, e: Array) -> bool:
	var c: Vector2 = e[0]
	var rr: Vector2 = e[1]
	if r.has_point(c):
		return true
	var k := Vector2(clampf(c.x, r.position.x, r.end.x), clampf(c.y, r.position.y, r.end.y))
	var d := (k - c) / rr
	return d.length() <= 1.0


func _view(r: Rect2) -> Rect2:
	return Rect2(r.position + M._hud.position / 2.0, r.size)


# --- fingers ---

func _touch(p: Vector2, down: bool, idx := 0) -> void:
	var e := InputEventScreenTouch.new()
	e.index = idx
	e.position = p * 2.0
	e.pressed = down
	M.get_viewport().push_input(e, true)


func _drag_ev(p: Vector2, idx := 0) -> void:
	var e := InputEventScreenDrag.new()
	e.index = idx
	e.position = p * 2.0
	M.get_viewport().push_input(e, true)


func _tap(p: Vector2) -> void:
	_touch(p, true)
	await _frames(2)
	_touch(p, false)
	await _frames(3)


## (how hard the stick was pushed, mid-push: 0 none, 1 full)
var stick_was := 0.0


## A thumb put down at `p` and pushed by `by`, kept there `hold` frames: how far he went (tiles); how hard the stick was pushed
## kept in stick_was (a wall in his way can stop his feet, not the stick).
func _push(p: Vector2, by: Vector2, hold: int) -> float:
	var from: Vector2 = h.world
	_touch(p, true)
	await _frames(1)
	for i in 6:
		_drag_ev(p + by * float(i + 1) / 6.0)
		await _frames(1)
	await _frames(hold)
	var st: Dictionary = M._touch.stick
	stick_was = Vector2(float(st["dx"]), float(st["dy"])).length() if st["active"] else 0.0
	var went: float = h.world.distance_to(from)
	_touch(p + by, false)
	await _frames(4)
	return went


# --- the game ---

func _gear_up() -> bool:
	return M._inv != null and M._inv.visible


func _gear_shut() -> void:
	if _gear_up():
		M._inv.toggle()
	M.get_tree().paused = false
	await _frames(4)


## Floor 1: the hero away from everything (at rest), or set down by an awake monster (a fight).
func _scene(fight: bool) -> void:
	await M.go_to("town", "down")
	await M._wait(0.3)
	await M.go_to("floor1", "down")
	await M._wait(0.8)
	h = M.hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	if fight:
		var best = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
				best = m
		if best != null:
			h.world = M._free_near(best.world + Vector2(2.5, 2.5))
			best.wake_up()
		await M._wait(1.0)
	M.loot.points = 1
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	await _frames(4)


func _shot(name: String, one: bool) -> void:
	if dir == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
	_zones_up(one)
	await _frames(2)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s_zones.png" % [dir, name])
	_zones.queue_free()
	_zones = null
	await _frames(1)


func _zones_up(one: bool) -> void:
	_zones = CanvasLayer.new()
	_zones.layer = 120
	var d := Zones.new()
	d.c = self
	d.one = one
	_zones.add_child(d)
	M.add_child(_zones)


class Zones extends Node2D:
	var c
	var one := false

	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var A: Rect2 = c._attack_area()
		if one:
			# (ONE HAND: one thumb does all; a tap anywhere is an attack)
			draw_rect(Rect2(0, 0, c._W(), c._H()), Color(1.0, 0.35, 0.3, 0.16))
			_label("ONE HAND: A TAP ANYWHERE IS AN ATTACK", Vector2(c._W() * 0.42, 14.0), Color("#ffb0a8"))
		else:
			draw_rect(A, Color(1.0, 0.35, 0.3, 0.16))
			var edge: float = A.end.x if c.sw else A.position.x
			draw_line(Vector2(edge, 0), Vector2(edge, c._H()), Color("#ff6a5a"), 1.0)
			_label("ATTACK AREA (TAPS ARE ATTACKS)", Vector2(6.0 if c.sw else A.position.x + 6.0, 14.0 if not c.sw else c._H() * 0.42), Color("#ffb0a8"))
			_label("STICK AREA", Vector2(edge + 6.0 if c.sw else 6.0, c._H() * 0.55), Color("#a8f0ff"))
			_ellipse(c._rest_left(), Color("#ffd060") if c.sw else Color("#4ad8ff"))
			_label("LEFT THUMB RESTS", c._rest_left()[0] + Vector2(-34, -4), Color("#ffe8a0") if c.sw else Color("#a8f0ff"))
		_ellipse(c._rest_right(), Color("#4ad8ff") if c.sw else Color("#ffd060"))
		_label("RIGHT THUMB RESTS" if not one else "THE THUMB RESTS", c._rest_right()[0] + Vector2(-38, -4), Color("#ffe8a0"))
		var hud = c.M._hud
		for r in [hud._flask, hud._level_button, hud._talent_button]:
			if r.size.x > 0.0:
				var v: Rect2 = c._view(r)
				draw_rect(v.grow(1.0), Color.WHITE, false, 1.0)

	func _ellipse(e: Array, col: Color) -> void:
		var pts := PackedVector2Array()
		for i in 49:
			var a := TAU * i / 48.0
			pts.append(e[0] + Vector2(cos(a) * e[1].x, sin(a) * e[1].y))
		draw_colored_polygon(pts, Color(col, 0.18))
		draw_polyline(pts, col, 1.0)

	func _label(s: String, at: Vector2, col: Color) -> void:
		preload("res://scripts/pixel_font.gd").draw(self, s, at.x, at.y, col, {"font": "small", "shadow": Color("#0a0610")})


# --- the run ---

func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var was := [Thumbs.THUMBS_CLEAR, Thumbs.FLASK_STICK]
	M._touch.on = true
	M._touch.set_mode("auto")
	# === OFF: as today ===
	Thumbs.THUMBS_CLEAR = false
	Thumbs.FLASK_STICK = false
	await _scene(false)
	await _shot("a_before_at_rest", false)
	await _scene(true)
	_line(M._in_fight(), "a fight: a monster awake by him (in fight %s)" % M._in_fight())
	await _shot("b_before_in_a_fight", false)
	var hud = M._hud
	var lv_off: Rect2 = _view(hud._level_button)
	var fl_off: Rect2 = _view(hud._flask)
	var sw_off: Rect2 = _view(hud._lunge)
	_line(_meets(fl_off, _rest_left()) and lv_off.size.x > 0.0 and _attack_area().has_point(lv_off.get_center()),
		"off: the flask %s under the left thumb's resting place; LEVEL UP %s in the attack area" % [fl_off, lv_off])
	await _tap(lv_off.get_center())
	_line(_gear_up() and M.get_tree().paused, "off, FAULT: a tap meant as an attack, landing on LEVEL UP in a fight, opens the gear screen (%s) and holds the game (%s)" % [_gear_up(), M.get_tree().paused])
	await _gear_shut()
	var pots: int = M.loot.potions
	var went: float = await _push(fl_off.get_center(), Vector2(40, -16), 20)
	_line(went < 0.1 and stick_was == 0.0, "off, FAULT: a thumb put down on the flask and pushed: no step (no stick %.2f, he went %.2f tiles; flasks %d, were %d: drunk as it was touched)" % [stick_was, went, M.loot.potions, pots])
	# === FLASK_STICK alone ===
	Thumbs.FLASK_STICK = true
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	await _frames(3)
	went = await _push(fl_off.get_center(), Vector2(40, -16), 20)
	_line(stick_was > 0.9 and went > 0.2 and M.loot.potions == 3, "FLASK_STICK alone (the flask where it is): pushed from the flask it is the stick (pushed %.2f) and he walks (%.2f tiles), nothing drunk (flasks %d)" % [stick_was, went, M.loot.potions])
	h.life = h.max_life * 0.5
	await _tap(_view(hud._flask).get_center())
	await _frames(3)
	_line(M.loot.potions == 2, "FLASK_STICK alone: a tap on the flask drinks (flasks %d of 3)" % M.loot.potions)
	Thumbs.FLASK_STICK = false
	# === ON ===
	Thumbs.THUMBS_CLEAR = true
	await _scene(false)
	await _shot("c_after_at_rest", false)
	await _scene(true)
	await _shot("d_after_in_a_fight", false)
	var fl_on: Rect2 = _view(hud._flask)
	var lv_on: Rect2 = _view(hud._level_button)
	_line(_view(hud._lunge) == sw_off, "on: the SWIPE button where it was (%s, was %s): nothing else moved with the flask" % [_view(hud._lunge), sw_off])
	_line(not _meets(fl_on, _rest_left()) and not _meets(fl_on, _rest_right()) and not fl_on.intersects(_attack_area()),
		"on: the flask %s clear of both thumbs' resting places and of the attack area" % fl_on)
	_line(lv_on.size.x > 0.0 and not lv_on.intersects(_attack_area()) and not _meets(lv_on, _rest_left()),
		"on: LEVEL UP %s out of the attack area and of the left thumb's resting place" % lv_on)
	_line(fl_on.size.x >= fl_off.size.x and fl_on.size.y >= fl_off.size.y and lv_on.size.x >= lv_off.size.x and lv_on.size.y >= lv_off.size.y,
		"on: sizes no smaller: the flask %s (was %s), LEVEL UP %s (was %s)" % [fl_on.size, fl_off.size, lv_on.size, lv_off.size])
	await _tap(lv_off.get_center())
	_line(not _gear_up() and not M.get_tree().paused, "on: the same tap in a fight (where LEVEL UP stood): no gear screen (%s), the game going on (held %s)" % [_gear_up(), M.get_tree().paused])
	await _gear_shut()
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	went = await _push(fl_on.get_center(), Vector2(40, 30), 20)
	_line(stick_was > 0.9 and went > 0.2 and M.loot.potions == 3, "on: pushed from the flask it is the stick (pushed %.2f) and he walks (%.2f tiles), nothing drunk (flasks %d)" % [stick_was, went, M.loot.potions])
	h.life = h.max_life * 0.5
	await _tap(fl_on.get_center())
	await _frames(3)
	_line(M.loot.potions == 2, "on: a tap on the flask drinks (flasks %d of 3)" % M.loot.potions)
	await _tap(_view(hud._level_button).get_center())
	_line(_gear_up(), "on: a press of LEVEL UP where it now stands opens the gear screen, on purpose (%s)" % _gear_up())
	await _gear_shut()
	# (NEW TALENT, where LEVEL UP was not: the same place)
	var lvl: int = M.loot.level
	M.loot.points = 0
	M.loot.level = 20
	h.talents = {} if h.talents is Dictionary else []
	await _frames(3)
	var nt: Rect2 = _view(hud._talent_button)
	_line(nt.size.x > 0.0 and not nt.intersects(_attack_area()) and nt.position == lv_on.position and nt.size.y >= lv_off.size.y, "on: NEW TALENT %s, where LEVEL UP stands, out of the attack area as well" % nt)
	if dir != "":
		await _shot("g_after_new_talent", false)
	M.loot.level = lvl
	M.loot.points = 1
	# === ONE HAND, ON ===
	M._touch.set_mode("one")
	await _scene(true)
	await _shot("f_after_one_hand_in_a_fight", true)
	await _tap(lv_off.get_center())
	_line(not _gear_up() and not M.get_tree().paused, "ONE HAND, on: the same tap in a fight: no gear screen (%s), held %s" % [_gear_up(), M.get_tree().paused])
	await _gear_shut()
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	went = await _push(_view(hud._flask).get_center(), Vector2(40, 30), 24)
	_line(stick_was > 0.9 and went > 0.2 and M.loot.potions == 3, "ONE HAND, on: pushed from the flask it is the stick (pushed %.2f) and he walks (%.2f tiles), nothing drunk (flasks %d)" % [stick_was, went, M.loot.potions])
	h.life = h.max_life * 0.5
	await _tap(_view(hud._flask).get_center())
	await _frames(3)
	_line(M.loot.potions == 2, "ONE HAND, on: a tap on the flask drinks (flasks %d of 3)" % M.loot.potions)
	# === ONE HAND, OFF: the picture before ===
	Thumbs.THUMBS_CLEAR = false
	await _scene(true)
	await _shot("e_before_one_hand_in_a_fight", true)
	await _tap(lv_off.get_center())
	_line(_gear_up(), "ONE HAND, off, FAULT: the same tap in a fight opens the gear screen (%s)" % _gear_up())
	await _gear_shut()
	M._touch.set_mode("auto")
	# === THE SIDES SWAPPED (touch.gd SWAP_SIDES, MOVE: RIGHT THUMB), ON ===
	var Touch = load("res://scripts/touch.gd")
	var was_sides: Array = [Touch.SWAP_SIDES, M._touch.right_move]
	Touch.SWAP_SIDES = true
	M._touch.right_move = true
	sw = true
	Thumbs.THUMBS_CLEAR = false
	await _scene(true)
	var fl_s0: Rect2 = _view(hud._flask)
	var sw_s0: Rect2 = _view(hud._lunge)
	await _shot("h_before_sides_swapped_in_a_fight", false)
	Thumbs.THUMBS_CLEAR = true
	await _scene(true)
	await _shot("i_after_sides_swapped_in_a_fight", false)
	var fl_s: Rect2 = _view(hud._flask)
	var lv_s: Rect2 = _view(hud._level_button)
	_line(not _meets(fl_s, _rest_left()) and not _meets(fl_s, _rest_right()) and not fl_s.intersects(_attack_area()) and is_equal_approx(fl_s.position.x, _W() - fl_on.position.x - fl_on.size.x),
		"sides swapped, on: the flask %s mirrored (%s on the left), clear of both resting places and of the attack area (the left 60%% now)" % [fl_s, fl_on])
	_line(lv_s.size.x > 0.0 and not lv_s.intersects(_attack_area()) and lv_s.size == lv_on.size and _view(hud._lunge) == sw_s0,
		"sides swapped, on: LEVEL UP %s at the right, out of the attack area, its size kept; the SWIPE button where the sides put it (%s)" % [lv_s, _view(hud._lunge)])
	await _tap(lv_off.get_center())
	_line(not _gear_up() and not M.get_tree().paused, "sides swapped, on: a tap in a fight where LEVEL UP stood: no gear screen (%s)" % _gear_up())
	await _gear_shut()
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	went = await _push(fl_s.get_center(), Vector2(-40, 30), 20)
	_line(stick_was > 0.9 and went > 0.2 and M.loot.potions == 3, "sides swapped, on: pushed from the flask it is the stick (pushed %.2f) and he walks (%.2f tiles), nothing drunk (flasks %d)" % [stick_was, went, M.loot.potions])
	h.life = h.max_life * 0.5
	await _tap(fl_s.get_center())
	await _frames(3)
	_line(M.loot.potions == 2, "sides swapped, on: a tap on the flask drinks (flasks %d of 3)" % M.loot.potions)
	sw = false
	Touch.SWAP_SIDES = was_sides[0]
	M._touch.right_move = was_sides[1]
	Thumbs.THUMBS_CLEAR = was[0]
	Thumbs.FLASK_STICK = was[1]
	print("THUMBS: %d checks, %d wrong" % [n, bad.size()])
