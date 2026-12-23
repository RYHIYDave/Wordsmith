## THE SMALL FAULTS OF THE LIVE GAME, 23 Dec 2026, each made to happen: `--only=smallmends --shots=<ABS dir> --phone=1266x585 --touch=1`,
## WS_MEND="brawler leave demon retry clear stick minifire" the cases (`retry` headless: the frames go by quicker than the pictures come in) (all of them if not given). On the game before them the lines say WRONG.
##   brawler   a hero's old look freed while what it drew on him is still there: nothing asks the freed look to draw
##   leave     by the waypoint home and down again: the floor is not freed from inside the waypoint's own code
##   demon     the Warlock a man again: the demon's pictures let go of, not held for the rest of the floor
##   retry     "Fight again" (the Chained One, free of his ball): never on the screen without his picture
##   clear     floor 3: "The way is clear." not before the wall of fire is gone (pictured)
##   stick     the pause, the map and the bag opened under a thumb that pushes, in play and in a boss's scene: he walks on after it;
##             a thumb lifted meanwhile: he stands
##   screens   (asked for by name alone) the first screen of floors 1, 6, 11 and 16, laid from one number, to lay beside another game's
##   minifire  the mini Fleshmancer killed as he pours: the stream stops with him, the lanes it had lit burn out, nothing else burns
## A line a thing; the last, "SMALLMENDS: N checks, M wrong".
extends "res://scripts/check_boss_retry.gd"

const Dropped := preload("res://scripts/stoker.gd")
const Flesh := preload("res://scripts/fleshmancer.gd")


## (says, as the place it lies in is freed, whose code was running)
class Spy extends Node:
	static var said: Array = []

	func _exit_tree() -> void:
		var who: Array = []
		for s in get_stack():
			who.append("%s:%s" % [str(s["source"]).get_file(), s["function"]])
		said.append(who)


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("SMALLMENDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	var want := OS.get_environment("WS_MEND")
	for c in (want if want != "" else "brawler leave demon retry clear stick minifire").split(" ", false):
		print("SMALLMENDS -- %s" % c)
		await call("_" + c)
	print("SMALLMENDS: %d checks, %d wrong" % [n, bad])


func _secs(s: float) -> void:
	await M._wait(s)


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


# --- the brawler

func _brawler() -> void:
	M.set_class("brawler", true)
	await M.go_to("floor2", "down")
	await _secs(0.6)
	var look = h.kit.look
	var behind = look._behind
	# (as when a place is freed and the engine draws before what is let go of is gone: the look at once, its layer on him still there)
	behind.get_parent().remove_child(behind)
	look._behind = null
	look.free()
	h.add_child(behind)
	Spy.said = []
	var was := _errors()
	behind.queue_redraw()
	await _frames(3)
	_line(_errors() == was, "his old look freed, its layer drawn once more: %d script errors" % (_errors() - was))
	behind.queue_free()
	M._kit_look()
	await _secs(0.3)
	# (and every hero's: whatever of theirs asks its look to draw; WS_LOOKS="mage ..." these alone)
	for c in (OS.get_environment("WS_LOOKS") if OS.get_environment("WS_LOOKS") != "" else "brawler mage ranger tinkerer warlock warrior").split(" ", false):
		M.set_class(c, true)
		if c == "warrior":
			h.talents = ["battleaxe"]
			h.arm()
		await M.go_to("floor2", "down")
		await _secs(0.4)
		var lk = h.kit.look if h.kit != null else null
		if lk == null:
			_line(false, "%s: no look of his own" % c)
			continue
		var hung: Array = lk.get_children().filter(func(q): return q is Node2D and q.get_script() != null and q.get("look") == lk)
		for q in hung:
			lk.remove_child(q)
		lk.free()
		was = _errors()
		for q in hung:
			M._place.add_child(q)
			q.queue_redraw()
		await _frames(3)
		_line(not hung.is_empty() and _errors() == was, "%s: the look freed, its %d layers drawn once more: %d script errors" % [c, hung.size(), _errors() - was])
		for q in hung:
			q.queue_free()
		M._kit_look()


## (the script errors so far: a logger of the engine's own)
class Ears extends Logger:
	var n := 0

	func _log_error(_f: String, _file: String, _line_n: int, _code: String, _why: String, _ed: bool, type: int, _bt: Array[ScriptBacktrace]) -> void:
		if type == 2:
			n += 1


static var _ears: Ears = null


func _errors() -> int:
	if _ears == null:
		_ears = Ears.new()
		OS.add_logger(_ears)
	return _ears.n


# --- the ways out of a floor

func _leave() -> void:
	await M.go_to("floor3", "down")
	await _secs(1.0)
	for k in 2:
		var from: String = M.place
		Spy.said = []
		M._place.add_child(Spy.new())
		h.world = M._way.at
		await _secs(0.4)
		M._way.warp()
		await _secs(1.5)
		var inside: bool = Spy.said.size() != 1 or (Spy.said[0] as Array).any(func(s): return str(s).begins_with("waypoint.gd"))
		_line(M.place != from and not inside, "by the waypoint from %s to %s: freed by %s" % [from, M.place, Spy.said])


# --- the demon's pictures

func _demon_mb() -> float:
	var a = h.arts["demon"]
	var b := 0
	for q in a._ptex:
		b += a._ptex[q].get_width() * a._ptex[q].get_height() * 4
	return b / 1048576.0


func _demon() -> void:
	M.set_class("warlock", true)
	h.talents.append("terribleroar")
	await M.go_to("floor3", "down")
	await _secs(0.6)
	h.kit.pact = 30.0
	h.kit._begin_change("demon")
	await _secs(3.2)
	for k in 8:
		h.face = Vector2.from_angle(TAU * k / 8.0)
		await _secs(0.2)
	var held := _demon_mb()
	h.kit.turn_man()
	await _secs(1.0)
	var soon := _demon_mb()
	await _real(9.0)
	var left := _demon_mb()
	_line(held > 1.0 and left < 0.1, "the demon's pictures: %.1f MB as the demon, %.1f a second after he is a man, %.1f nine seconds after" % [held, soon, left])


## (by the clock on the wall: the pictures are kept by it)
func _real(secs: float) -> void:
	var t0 := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t0 < secs * 1000.0:
		await M.get_tree().process_frame


# --- "Fight again"

func _retry() -> void:
	await _onto(3)
	var b = _boss("chained")
	var began: bool = await _into_fight(1.0)
	# (his entrance over, his own figure back)
	var u := 0.0
	while u < 60.0 and (h.scene_on or M._doors.intro_t > 0.0):
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
	await _secs(0.5)
	b = _boss("chained")
	_figs("in the fight")
	b.h2._become(b, "chained1")
	_figs("his left chain gone")
	await _secs(1.0)
	b.h2._become(b, "chained2")
	await _secs(1.0)
	print("SMALLMENDS retry: he is %s near %s, %.0f MB; the floor's own %.0f MB" % [b.art.name, b.art.near, _mb(b), _held(M._monsters._figures.values().filter(func(a): return a != null and str(a.name).begins_with("chained")))])
	var up: bool = await _falls()
	await _secs(0.3)
	_most = 0.0
	RenderingServer.frame_post_draw.connect(_watch)
	var t0 := Time.get_ticks_usec()
	M._mini._press("death")
	var press := (Time.get_ticks_usec() - t0) / 1000.0
	print("SMALLMENDS retry: the floor's own at the press %.0f MB" % _held(M._monsters._figures.values().filter(func(a): return a != null and str(a.name).begins_with("chained"))))
	_figs("at the press")
	var none := 0
	var seen := 0
	var dist := 0.0
	for i in 40:
		await M.get_tree().process_frame
		b = _boss("chained")
		if b == null or b._sprite.texture == null:
			none += 1
			# (his feet within the screen, or as near under its edge as he is tall)
			var v: Vector2 = M._touch.to_view(b.world) if b != null else Vector2.ZERO
			seen += 1 if Rect2(Vector2(-60, -10), M._touch.view_size() + Vector2(120, 170)).has_point(v) else 0
		if b != null:
			dist = b.world.distance_to(h.world)
	_line(began and up and seen == 0, "the Chained One fought again, %.1f tiles from him: %d of his first 40 frames with no picture, %d of them where he would be on the screen (%.0f MB of him in hand); the press took %.0f ms; the most the pictures took since he fell, %.0f MB" % [dist, none, seen, _mb(b), press, _most])


func _mb(m) -> float:
	var k := 0
	for s in m.art.sheets if m != null else []:
		if s != null:
			k += s.get_width() * s.get_height() * 4
	return k / 1048576.0


func _figs(when: String) -> void:
	for k in M._monsters._figures:
		var a = M._monsters._figures[k]
		if a != null and str(k).begins_with("chained"):
			print("SMALLMENDS retry, %s: %s near %s fetched %s %.0f MB, his %s" % [when, k, a.near, a.fetched, _held([a]), M._monsters.list.filter(func(m): return is_instance_valid(m) and m.art == a).map(func(m): return "%s %s" % [m.kind, m.world])])


func _held(arts: Array) -> float:
	var k := 0
	for a in arts:
		for s in a.sheets:
			if s != null:
				k += s.get_width() * s.get_height() * 4
	return k / 1048576.0


var _most := 0.0


func _watch() -> void:
	_most = maxf(_most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)


# --- floor 3's fire

func _clear() -> void:
	await M.go_to("floor3", "down")
	await _secs(1.0)
	var F = null
	for c in M._place.get_children() + M.get_children():
		if c.get_script() != null and str(c.get_script().resource_path).ends_with("/furnace.gd"):
			F = c
	if F == null:
		_line(false, "no furnace on floor 3")
		return
	var g := Vector2(F._door["middle"]["x"], F._door["middle"]["y"])
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			if m.kind == "stoker":
				F.met = true
			M._monsters.take_off(m)
	F.keeper = null
	F.down = true
	F.told = true
	F._taken("gear", g)
	M._hud.floor_card = {}
	h.world = M._spot_near(g, 3.5, g)
	M.sight.see_all()
	await _secs(0.8)
	# (the crank turned with the hero by the gate, to look at the fire)
	F._crank = F._crank.duplicate()
	var at := [F._crank["x"], F._crank["y"]]
	F._crank["x"] = h.world.x
	F._crank["y"] = h.world.y
	var said_at := -1.0
	var open_at := -1.0
	var shot := 0
	var t := 0.0
	while t < 5.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if F.step != "out":
			t = 0.0
			continue
		if said_at < 0.0 and F.floor_step() == "open":
			said_at = F.turned
			open_at = F.turned if F.gone else -1.0
		if t >= 0.3 * shot:
			await M._snap(dir + "/clear_%02d_%.2f.png" % [shot, F.turned])
			shot += 1
	F._crank["x"] = at[0]
	F._crank["y"] = at[1]
	# (home and back, the furnace out)
	print("SMALLMENDS clear: his quest %s" % M.loot.furnace)
	await M.go_to("town", "gate")
	await _secs(0.5)
	await M.go_to("floor3", "down")
	for c in M._place.get_children() + M.get_children():
		if c.get_script() != null and str(c.get_script().resource_path).ends_with("/furnace.gd"):
			F = c
	g = Vector2(F._door["middle"]["x"], F._door["middle"]["y"])
	h.world = M._spot_near(g, 3.5, g)
	M.sight.see_all()
	for k in 5:
		await _secs(0.3)
		await M._snap(dir + "/clearback_%d_%s_%s.png" % [k, F.step, F.floor_step()])
	print("SMALLMENDS clear: said at %.2f s after the crank, the way open at %.2f" % [said_at, open_at])


# --- the thumb

func _touch_at(id: int, p: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = id
	e.position = p
	e.pressed = down
	Input.parse_input_event(e)


func _drag_to(id: int, p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = id
	e.position = p
	Input.parse_input_event(e)


func _stick() -> void:
	await _onto(2)
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	var p := Vector2(size.x * 0.16, size.y * 0.62)
	for lift in [false, true]:
		for what in ["pause", "map", "bag"]:
			await _stick_one(what, lift, p, false)
	# (under a screen that takes every touch for itself: let go of, or he would run on by himself)
	_touch_at(3, p, true)
	await _frames(2)
	_drag_to(3, p + Vector2(90, 0))
	await _frames(6)
	var pushed: bool = h.auto_dir.length() > 0.5
	M.get_tree().paused = true
	await _frames(6)
	M.get_tree().paused = false
	await _frames(6)
	_line(pushed and h.auto_dir.length() < 0.5, "the game held by another screen, which hears the thumb and not the game: pushed before %s, let go of after %s" % [pushed, h.auto_dir.length() < 0.5])
	_touch_at(3, p + Vector2(90, 0), false)
	await _frames(4)
	# (in the Headsman's scene)
	var began := false
	h.unhurt = true
	var d := _gate()
	h.world = _inside(d, -3.0)
	await _secs(0.3)
	await _walk_to(_inside(d, 3.5), func(): return h.scene_on)
	began = h.scene_on
	_line(began, "in the Headsman's scene")
	await _secs(0.5)
	await _stick_one("pause", false, p, true)


func _stick_one(what: String, lift: bool, p: Vector2, scene: bool) -> void:
	_touch_at(3, p, true)
	await _frames(2)
	_drag_to(3, p + Vector2(90, 0))
	await _frames(6)
	var was: Vector2 = h.auto_dir
	if what == "bag":
		M._inv.toggle()
	else:
		M._mini.show_panel(what)
	await _frames(12)
	var held: bool = M.get_tree().paused
	if lift:
		_touch_at(3, p + Vector2(90, 0), false)
		await _frames(2)
	if what == "bag":
		M._inv.toggle()
	else:
		M._mini.show_panel("")
	await _frames(12)
	var on: bool = h.auto_dir.length() > 0.5
	_line(was.length() > 0.5 and held and on == not lift, "%s%s opened and shut under a thumb that pushes%s: pushed before %s, the game held %s, pushed after %s" % ["in a scene, " if scene else "", what, ", lifted meanwhile" if lift else "", was.length() > 0.5, held, on])
	_touch_at(3, p + Vector2(90, 0), false)
	await _frames(4)


# --- the mini Fleshmancer's fire

func _minifire() -> void:
	# (dead at so many seconds into his fire: before it pours, in the middle of it)
	for at in [0.5, 1.05]:
		await M.go_to("floor4", "down")
		await _secs(0.8)
		h.unhurt = true
		var m = null
		for o in M._monsters.list:
			if is_instance_valid(o) and o.kind == "minifm" and not o.dead:
				m = o
				break
		if m == null:
			_line(false, "no mini Fleshmancer left on floor 4")
			return
		h.world = M._spot_near(m.world, 2.0, m.world)
		m.state = "chase"
		var P = M._monsters.perils
		m.h2._start(m, 0, h)
		var fire = null
		for k in 90:
			await M.get_tree().process_frame
			for p in P.list:
				if p["kind"] == "fm_fire" and p["mini"]:
					fire = p
			if fire != null and float(fire["t"]) >= at:
				break
		if fire == null:
			_line(false, "his fire not begun")
			return
		m.hurt(1e9)
		var t0: float = fire["t"]
		var hits := 0
		var pours := 0.0
		var lanes := 0
		var pics := 0
		var laid: Array = Flesh.fire_lanes(true)
		var shot := false
		while P.list.has(fire) and float(fire["t"]) < 6.0:
			await M.get_tree().process_frame
			var t: float = fire["t"]
			var stop: float = fire.get("cut", INF)
			if stop == INF and not is_nan(Flesh.fire_way(t, true)):
				pours = t - t0
			# (the hero set in each lane not lit when he died, as it would burn)
			for l in laid:
				if float(l["at"]) > t0 and t > float(l["at"]) and t < float(l["at"]) + 0.2:
					var f: Vector2 = Flesh.beside(Vector2(fire["x"], fire["y"]), fire["face"], fire["hand"], 2.0 * cos(l["a"]), 2.0 * sin(l["a"]))
					h.world = f
					h.unhurt = false
					var life: float = h.life
					fire["last"] = -1.0
					P._step_fm(fire)
					if h.life < life:
						hits += 1
					h.life = h.max_life
					h.unhurt = true
			if not shot and t > t0 + 0.2:
				shot = true
				await M._snap(dir + "/minifire_%.2f.png" % at)
		for l in laid:
			lanes += 1 if float(l["at"]) <= t0 else 0
		_line(m.dead and pours < 0.05 and hits == 0, "killed %.2f s into his fire (%d of its %d lanes lit): it pours on %.2f s without him, and burns %d times where it had not come; over at %.2f" % [t0, lanes, laid.size(), pours, hits, fire["t"]])


# --- the first screens

func _screens() -> void:
	for f in [1, 6, 11, 16]:
		M.visit_next = 1200 + f
		seed(1200 + f)
		await M.go_to("floor%d" % f, "down" if f > 1 else "start")
		seed(1200 + f)
		await _frames(75)
		M.get_tree().paused = true
		await _real(2.0)
		await M._snap(dir + "/first_%02d.png" % f)
		M.get_tree().paused = false
