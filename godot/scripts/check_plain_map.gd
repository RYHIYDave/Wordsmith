## THE MAP, PLAIN (plain_map.gd), CHECKED IN THE RUNNING GAME, every press a finger's, as the phone sends it: `--only=plainmap --shots=<ABS dir> --phone=1266x585 --touch=1`,
## before it `WS_CARD=<a card of portal_run.gd> WS_LEVEL=<n>` for the place; `--part=`
##   touch  tapped open; under it a thumb walks him, a tap strikes, a swipe rolls, the pause button pauses and lets go; then the tap that shuts it, M, Esc
##   rules  nothing on it that has not been discovered: the skull before and after the boss is seen, the box, opened, the ring; his fall; the entrance shuts it
##   (a run saved halfway and taken up again: tools/test_page_finger.py, SAVE AND EXIT and CONTINUE)
##   look   pictures along the level's way: small, large; `--at=x,y;x,y`: there; `--crowd=1`: with those who live there round him
##   cost   what a frame of it takes, and the frame in which something new is seen
##   town   the small map in town, its ring
##   film   the film for the owner: --write-movie
## A line a thing, OK or WRONG; then PLAINMAP <part>: n lines, n WRONG.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const PortalRun := preload("res://scripts/portal_run.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var P
var dir := ""
var n := 0
var bad := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	seed(7)
	var part: String = M._arg("part") if M._arg("part") != "" else "touch"
	await _down()
	if part == "town":
		await M.go_to("town", "start")
		await _go(2.0)
		await _snap("town_0")
		h.world = M._free_near(Vector2(P.marks[0][1].x + 4.0, P.marks[0][1].y + 9.0))
		h._place()
		await _go(1.5)
		await _snap("town")
		_line(P.small.visible and not P.marks.is_empty() and P.marks[0][0] == "home" and P.marks.size() == 1, "in town the small map, on it the portal's ring and nothing else: %s" % [P.marks])
		await _tap(_corner())
		_line(not P.large, "in town a tap there opens nothing")
	else:
		await call("_" + part)
	print("PLAINMAP %s: %d lines, %d WRONG" % [part, n, bad])


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad += 1
	print("PLAINMAP %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


## The place: the card's floor, a Warrior as strong as its level.
func _down() -> void:
	var level: int = maxi(1, PortalRun.as_level)
	var c: Dictionary = PortalRun.card(PortalRun.as_card) if PortalRun.as_card != "" else {}
	var fl: int = int(c.get("floor", 9))
	M.way_depth = maxi(M.way_depth, level)
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", clampi(level, 1, 20)))
	M.loot.derive()
	if fl > 20:
		await M.go_final()
	else:
		await M.go_to("floor%d" % fl, "down")
	await _go(1.2)
	h = M.hero
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M._touch.on = true
	P = M._mini.plain
	print("PLAINMAP in %s (%s), %d by %d tiles, %d monsters; he comes in at %s" % [M.place, PortalRun.as_card, M.map.w, M.map.h, M._monsters.list.size(), h.world])


## (nothing is drawn while it waits: many times faster without a graphics card; it needs --fixed-fps, and must go if the game ever gets GPU particles)
func _go(secs: float, until := Callable()) -> bool:
	RenderingServer.render_loop_enabled = M._arg("part") == "film" and M._arg("dry") == ""
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _snap(name: String) -> void:
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	RenderingServer.render_loop_enabled = true
	for i in 5:
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# --- a finger ---

func _finger(at: Vector2, kind: String, id := 0) -> void:
	var p: Vector2 = M.get_viewport().get_final_transform() * at
	var e: InputEvent = InputEventScreenDrag.new() if kind == "drag" else InputEventScreenTouch.new()
	e.index = id
	e.position = p
	if kind != "drag":
		e.pressed = kind == "down"
	Input.parse_input_event(e)


func _tap(at: Vector2, id := 0) -> void:
	_finger(at, "down", id)
	await _go(0.08)
	_finger(at, "up", id)
	await _go(0.12)


## The middle of the small map's place, and of the pause button (the screen's dots).
func _corner() -> Vector2:
	return M._mini._map_r(floorf(M._mini.size.x / 2.0)).get_center() * 2.0 + M._mini.global_position


func _pause() -> Vector2:
	return M._mini._pause_r(floorf(M._mini.size.x / 2.0)).get_center() * 2.0 + M._mini.global_position


## Set down by himself: whoever is near is sent off.
func _stand(p: Vector2, alone := true) -> void:
	h.world = p
	h._place()
	if alone:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(p) < 14.0:
				m.queue_free()
	await _go(0.5)


# --- the parts ---

func _touch() -> void:
	await _stand(h.world)
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	_line(P.small.visible and not P.large, "as he comes in: the small map in its corner")
	await _snap("touch_0")
	# (every tenth dot of the corner's place is the map's; none outside it but the pause button's)
	await _tap(_corner())
	_line(P.large and P.over.visible and not P.small.visible and M._mini.open == "" and not M.get_tree().paused, "a tap on the corner: large, no panel up, the game not held")
	await _snap("touch_1_large")
	# THE STICK
	var from: Vector2 = h.world
	var s := Vector2(view.x * 0.2, view.y * 0.62)
	_finger(s, "down", 1)
	await _go(0.05)
	for i in 6:
		_finger(s + Vector2(12, 0) * (i + 1), "drag", 1)
		await _go(0.03)
	await _go(0.9)
	_line(h.world.distance_to(from) > 2.0 and P.large, "a thumb on the stick under it: he went %.1f tiles, the map still open" % h.world.distance_to(from))
	# a second finger strikes meanwhile
	var blows: int = int(h.uses[0])
	await _tap(Vector2(view.x * 0.72, view.y * 0.55), 2)
	await _go(0.4)
	_line(int(h.uses[0]) > blows and P.large, "a tap with the other thumb: %d blow(s) begun, the map still open" % (int(h.uses[0]) - blows))
	_finger(s + Vector2(72, 0), "up", 1)
	await _go(0.6)
	var still: Vector2 = h.world
	await _go(0.4)
	_line(h.world.distance_to(still) < 0.2, "the thumb lifted: he stands (%.2f)" % h.world.distance_to(still))
	# A HOLD
	var held: int = int(h.uses[1])
	var a := Vector2(view.x * 0.66, view.y * 0.45)
	_finger(a, "down", 2)
	await _go(0.9)
	_finger(a, "up", 2)
	await _go(0.5)
	_line(int(h.uses[1]) > held and P.large, "a hold: his second move begun (%d), the map still open" % (int(h.uses[1]) - held))
	await _go(1.0)
	# A SWIPE (and the same one with the map shut, to hold it against)
	var went: Array = []
	for large in [false, true]:
		P.large = large
		await _go(1.2)
		var was: Vector2 = h.world
		var rolls: int = int(h.uses[2])
		_finger(a, "down", 2)
		await _go(0.034)
		for i in 5:
			_finger(a + Vector2(-26, 6) * (i + 1), "drag", 2)
			await _go(0.034)
		_finger(a + Vector2(-130, 30), "up", 2)
		await _go(0.8)
		went.append([h.world.distance_to(was), int(h.uses[2]) - rolls])
	_line(went[1][0] > 1.0 and P.large, "a swipe: %.1f tiles, the map still open; with it shut %.1f" % [went[1][0], went[0][0]])
	# the middle of the screen, all over, tapped: nothing shuts it
	var shut := 0
	for y in range(40, int(view.y), 130):
		for x in range(60, int(view.x) - 340, 170):
			if M._hud.claims(Vector2(x, y) / 2.0):
				continue
			await _tap(Vector2(x, y), 3)
			if not P.large:
				shut += 1
				P.large = true
	_line(shut == 0, "taps all over the screen but the corner: shut by %d of them" % shut)
	# THE PAUSE BUTTON
	await _tap(_pause())
	await _go(0.2)
	_line(M._mini.open == "pause" and M.get_tree().paused and not P.over.visible, "the pause button, the map open: held, the panel up, no map over it (%s)" % M._mini.open)
	await _snap("touch_2_paused")
	var r = M._mini._hits.filter(func(q): return q[1] == "resume")
	await _tap((r[0][0] as Rect2).get_center() * 2.0 + M._mini.global_position)
	await _go(0.3)
	_line(M._mini.open == "" and not M.get_tree().paused and P.over.visible, "RESUME: the game goes on, the map as it was")
	# shut
	await _tap(_corner())
	_line(not P.large and P.small.visible and not P.over.visible, "a tap on the corner's place: shut, the small one there again")
	# at the very edges of the place
	var W := floorf(M._mini.size.x / 2.0)
	var mr: Rect2 = M._mini._map_r(W)
	var said: Array = []
	for q in [mr.position + Vector2(2, 2), Vector2(mr.end.x - 2, mr.position.y + 2), Vector2(mr.position.x + 2, mr.end.y - 2), mr.end - Vector2(2, 2)]:
		await _tap(q * 2.0 + M._mini.global_position)
		said.append(P.large)
	_line(said == [true, false, true, false], "its four corners, one after another: open, shut, open, shut: %s" % [said])
	blows = int(h.uses[0])
	await _tap(Vector2(mr.position.x - 4, mr.get_center().y) * 2.0 + M._mini.global_position)
	await _go(0.4)
	_line(not P.large and int(h.uses[0]) > blows, "a tap just left of it: a blow, no map")
	await _go(0.6)
	blows = int(h.uses[0])
	await _tap(_pause() + Vector2(0, 62))
	await _go(0.4)
	_line(M._mini.open == "" and int(h.uses[0]) > blows, "a tap under the pause button: a blow, nothing opened ('%s')" % M._mini.open)
	# THE KEYS
	await _key(KEY_M)
	var by_m: bool = P.large
	await _key(KEY_M)
	_line(by_m and not P.large, "M opens it and shuts it")
	await _key(KEY_M)
	await _key(KEY_ESCAPE)
	_line(not P.large and M._mini.open == "", "Esc shuts it, and pauses nothing yet ('%s')" % M._mini.open)


func _key(k: Key) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.pressed = down
		Input.parse_input_event(e)
		await _go(0.1)
	M._touch.on = true


func _what() -> Array:
	return P.marks.map(func(q): return q[0])


func _boss():
	return P._boss()


## Somewhere open from which a place is in sight, `far` tiles off.
func _near(p: Vector2, far: float) -> Vector2:
	var best := p
	var d := 1e9
	for ty in range(maxi(0, int(p.y) - 14), mini(M.map.h, int(p.y) + 15)):
		for tx in range(maxi(0, int(p.x) - 14), mini(M.map.w, int(p.x) + 15)):
			var q := Vector2(tx + 0.5, ty + 0.5)
			if M.map.walkable(tx, ty) and absf(q.distance_to(p) - far) < d and _clear(q, p):
				d = absf(q.distance_to(p) - far)
				best = q
	return best


func _clear(a: Vector2, b: Vector2) -> bool:
	var k := int(a.distance_to(b) / 0.3)
	for i in range(1, k):
		var q := a.lerp(b, float(i) / k)
		if not M.map.sight_at(floori(q.x), floori(q.y)):
			return false
	return true


## The nearest he can stand to `at`.
func _by(at: Vector2) -> Vector2:
	var by := Vector2(1e6, 1e6)
	for j in range(-32, 33):
		for i in range(-32, 33):
			var q := at + Vector2(i, j) * 0.1
			if q.distance_to(at) < by.distance_to(at) and M.map.fits(q.x, q.y, 0.3):
				by = q
	return by


func _rules() -> void:
	await _stand(h.world)
	_line(not _what().has("boss") and P.boss_at == null, "as he comes in: no skull (%s)" % [_what()])
	var chests: Array = M.map.props.filter(func(p): return p["kind"] == "chest" and int(p["state"]) == 0)
	var c = null
	for p in chests:
		if not M.sight.seen_at(Vector2(p["tx"] + 0.5, p["ty"] + 0.5)):
			c = p
			break
	if c != null:
		var at := Vector2(c["x"], c["y"])
		var before: int = _what().count("chest")
		_line(before < chests.size(), "%d chests on the floor, %d on the map before they are seen" % [chests.size(), before])
		await _stand(_near(at, 6.0))
		_line(P.marks.any(func(q): return q[0] == "chest" and q[1].distance_to(at) < 0.1), "a chest come in sight of at %s: its box" % at)
		await _snap("rules_1_chest")
		# (as near as one can stand to each; one that he can open, opened)
		for p in chests:
			var q := _by(Vector2(p["x"], p["y"]))
			var off: float = q.distance_to(Vector2(p["x"], p["y"]))
			print("PLAINMAP the chest at %.1f,%.1f: he can stand %.2f tiles from it, it opens at %.1f" % [p["x"], p["y"], off, preload("res://scripts/props.gd").CHEST_NEAR])
			if off < 1.4:
				c = p
		at = Vector2(c["x"], c["y"])
		await _stand(_by(at))
		await _go(1.6)
		_line(int(c["state"]) != 0 and not P.marks.any(func(q): return q[0] == "chest" and q[1].distance_to(at) < 0.1), "opened (state %d, from %.1f tiles): the box gone" % [int(c["state"]), h.world.distance_to(at)])
	var b = _boss()
	_line(b != null and not _what().has("boss"), "still no skull, the boss not met")
	if b == null:
		return
	# (the map open as he comes near)
	await _tap(_corner())
	await _stand(_near(b.world, 9.5))
	await _go(0.4)
	_line(_what().has("boss") and P.boss_at.distance_to(b.world) < 2.0, "the boss in sight %.1f tiles off: his skull where he stands" % h.world.distance_to(b.world))
	await _snap("rules_2_boss")
	await _stand(_near(b.world, 5.0))
	var Cine := preload("res://scripts/boss_cine.gd")
	var cine: bool = await _go(8.0, func(): return Cine._on != null)
	await _go(0.2)
	_line(cine and not P.large and not P.over.visible, "his entrance (%s): the large map shut by itself" % cine)
	await _go(14.0, func(): return preload("res://scripts/boss_cine.gd")._on == null and h.scene_pace <= 0.0)
	await _go(1.0)
	await _snap("rules_3_fight")
	_line(_what().has("boss"), "in the fight: the skull goes with him")
	b = _boss()
	# (away from him, out of sight: it stays)
	var far: Vector2 = h.world
	h.world = Vector2(M.map.start)
	h._place()
	await _go(0.4)
	_line(_what().has("boss"), "far off again: the skull stays")
	await _snap("rules_4_far")
	h.world = far
	h._place()
	b = _boss()
	b.last_skill = 0
	b.life = 0.0
	b._die()
	await _go(1.0)
	_line(b.dead and not _what().has("boss"), "he falls (%s): the skull gone (%s)" % [b.dead, _what()])
	h.world = M._free_near(b.world + Vector2(3, 3))
	var open: bool = await _go(30.0, func(): return M.home_way != null and M.home_way.open())
	await _go(0.4)
	_line(open and _what().has("home"), "the light home open (%s): its ring (%s)" % [open, _what()])
	await _snap("rules_5_home")


## Along the level's way, room by room, till `share` of its rooms are behind him.
func _walk_way(share: float) -> Array:
	var rooms: Array = M.map.rooms.filter(func(r): return str(r.get("kind", "")) != "boss")
	var at: Vector2 = h.world
	var done: Array = [at]
	var left: Array = rooms.duplicate()
	while not left.is_empty() and done.size() < maxi(2, int(rooms.size() * share)):
		left.sort_custom(func(a, b): return _mid(a).distance_to(at) < _mid(b).distance_to(at))
		var to: Vector2 = M._free_near(_mid(left.pop_front()))
		# (seen as he would see it who goes there: a look every other tile)
		var steps := int(at.distance_to(to) / 2.0) + 1
		for i in range(1, steps + 1):
			var q := at.lerp(to, float(i) / steps)
			if M.map.walkable(floori(q.x), floori(q.y)):
				h.world = q
				M.sight._look()
		at = to
		done.append(at)
	h.world = at
	h._place()
	return done


func _mid(r: Dictionary) -> Vector2:
	return Vector2(r["x"] + r["w"] / 2.0, r["y"] + r["h"] / 2.0)


func _look() -> void:
	var tag: String = PortalRun.as_card
	var spots: Array = []
	if M._arg("at") != "":
		for q in M._arg("at").split(";"):
			spots.append(Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
	await _walk_way(float(M._arg("share")) if M._arg("share") != "" else 0.5)
	for p in spots:
		h.world = p
	h._place()
	if M._arg("crowd") == "1":
		var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
		near.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
		for i in mini(16, near.size()):
			near[i].world = M._free_near(h.world + Vector2.from_angle(i * 2.4) * (2.4 + i * 0.35))
			near[i].state = "chase"
			near[i]._place()
	else:
		await _stand(h.world)
	await _go(2.0)
	await _snap(tag + "_small")
	P.large = true
	await _go(0.3)
	var C = preload("res://scripts/boss_cine.gd")._on
	_line(P.over.visible, "large on %s (home %s, alive %s, scene %.1f, a boss's entrance %s, the Unfinished's %s)" % [M.place, M.is_home(M.place), h.alive, h.scene_pace, C, preload("res://scripts/act1/unfinished_cine.gd")._on])
	await _snap(tag + "_large")
	print("PLAINMAP LOOK %s at %s: %s" % [tag, h.world, P.marks])


func _cost() -> void:
	await _walk_way(0.6)
	await _go(1.0)
	var mr: Vector2 = M._mini._map_r(floorf(M._mini.size.x / 2.0)).position
	for what in ["small", "large"]:
		P.large = what == "large"
		await _go(0.3)
		var t := 0
		for i in 600:
			h.world += Vector2(0.004, 0.0)
			var a := Time.get_ticks_usec()
			P.frame(1.0 / 60.0, mr, true, false)
			t += Time.get_ticks_usec() - a
		print("PLAINMAP COST %s: %.3f ms a frame of the game's own work" % [what, t / 600000.0])
	P.large = false
	# (new ground every look, as he runs into the unknown; and a whole run's worth at once)
	var most := 0
	var sum := 0
	var many := 0
	for i in 60:
		var fresh := 0
		for k in 24:
			var j: int = (int(h.world.y) - 10 + i % 20) * M.map.w + int(h.world.x) - 12 + k
			if j >= 0 and j < M.sight.explored.size():
				M.sight.explored[j] = 0 if M.sight.explored[j] == 1 else 1
				fresh += 1
		var a := Time.get_ticks_usec()
		P._look()
		var t := Time.get_ticks_usec() - a
		most = maxi(most, t)
		sum += t
		many += fresh
	print("PLAINMAP COST new ground, %d tiles at once: %.2f ms, at most %.2f (ten times a second at the most)" % [many / 60, sum / 60000.0, most / 1000.0])
	var d := {}
	var a := Time.get_ticks_usec()
	P._ground(M.map.tiles, M.map.w, M.map.h, d)
	print("PLAINMAP COST the floor made soft, once a floor, on a thread: %.0f ms (%d by %d)" % [(Time.get_ticks_usec() - a) / 1000.0, M.map.w, M.map.h])
	a = Time.get_ticks_usec()
	P._had.fill(0)
	P._soft.fill(0.0)
	P._look()
	print("PLAINMAP COST a run taken up again, all of it at once: %.0f ms" % ((Time.get_ticks_usec() - a) / 1000.0))
	_line(true, "measured")


# --- the film ---

const FILM := [Vector2(43, 134.6), Vector2(47.4, 135.4), Vector2(53.6, 135.2), Vector2(59, 134.6), Vector2(64, 134.6), Vector2(68, 135.4), Vector2(73, 134.4), Vector2(78, 132.8), Vector2(83, 134.6), Vector2(86.4, 132.0), Vector2(86.2, 127.6)]
const FILM_2 := [Vector2(46.6, 70.6), Vector2(46.2, 66.0), Vector2(45.4, 60.5), Vector2(44.6, 54.6), Vector2(44.2, 50.0)]
var _hold := false


## One thumb, as a phone has it: along `way`, till its end, or `until`; the other thumb strikes whoever is near, if `strikes`.
func _thumb(way: Array, secs: float, until := Callable(), strikes := false) -> void:
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	var o := view * Vector2(0.17, 0.62)
	if not _hold:
		_finger(o, "down", 1)
		_hold = true
	var t := 0.0
	var next := 0.0
	while t < secs and not way.is_empty():
		var to: Vector2 = way[0] - h.world
		if to.length() < 0.9:
			way.pop_front()
			continue
		_finger(o + Vector2((to.x - to.y) * 2.0, to.x + to.y).normalized() * 60.0, "drag", 1)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if strikes and t > next:
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.6:
					next = t + 0.55
					_strike(view * Vector2(0.78, 0.56))
					break
		if until.is_valid() and until.call():
			return


func _strike(at: Vector2) -> void:
	_finger(at, "down", 2)
	await _go(0.07)
	_finger(at, "up", 2)


func _off() -> void:
	_finger(M.get_viewport().get_visible_rect().size * Vector2(0.17, 0.62), "up", 1)
	_hold = false


func _mark(what: String) -> void:
	print("PLAINMAP FILM %s with picture %d; he at %s, on the map %s, large %s" % [what, Engine.get_process_frames(), h.world, _what(), P.large])


## Two pieces of one run through the trolls' jungle (`WS_CARD=tusk WS_LEVEL=9`): from the ford into the high grass; the last steps to the hall.
func _film() -> void:
	# (no talent waiting: its button would lie over the picture)
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 60:
		guard += 1
		for q in Talents.tree(h.cls)["talents"]:
			if Talents.ported(h.cls, q["id"]) and not h.talents.has(q["id"]) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, q["id"]) == "":
				h.talents.append(q["id"])
				break
	h.talents_changed()
	await _go(0.6)
	_mark("begins")
	await _go(0.5)
	var way: Array = FILM.duplicate()
	await _thumb(way, 20.0, func(): return h.world.x > 62.0)
	_finger(_corner(), "down", 3)
	await _thumb(way, 0.1)
	_finger(_corner(), "up", 3)
	await _thumb(way, 6.0, func(): return h.world.x > 85.0, true)
	_finger(_corner(), "down", 3)
	await _thumb(way, 0.1)
	_finger(_corner(), "up", 3)
	await _thumb(way, 1.6, Callable(), true)
	_mark("cut")
	_off()
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(Vector2(46, 72)) < 16.0:
			m.queue_free()
	h.world = Vector2(47.0, 74.0)
	h.face = Vector2(0, -1)
	h._place()
	M.sight._look()
	await _go(1.5)
	_mark("goes on")
	await _go(0.3)
	await _thumb(FILM_2.duplicate(), 9.0, func(): return P.boss_at != null)
	await _thumb([h.world + Vector2(-0.4, -3.0)], 1.0)
	_off()
	await _go(1.2)
	_mark("ends")
