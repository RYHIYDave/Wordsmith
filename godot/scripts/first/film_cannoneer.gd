## THE CANNONEER WHOLE (`--only=firstfilm --of=cannoneer --plan=three`, with --write-movie; tools/first/cannoneer_film.sh makes the film; `--mended=1` his mended moves): a true fight in the running game, nothing on the glass.
## First his moves alone, a breath between them: his two shots, twice, from two sides; the barrel, and a shot that sets it off; Broadside loaded on the walk, its recoil; then the crowd, a large one, Hard Boot,
## the Belly Flop, and Broadside's last step that almost takes him off his feet.
##   --try=1: no film: each move by itself, and what came of it: TRY <what>: <the lists he was shown in> | <hits, and how far who was hit has moved>.   --every=<n>: each n-th picture into <shots>
##   --zoom=<whole number> how near (2)
extends "res://scripts/first/film_first.gd"

var room := Vector2.ZERO
var _round := 1.0
var _seen: Array = []


var _how_near := 1.0
var _small := "skeleton"
var _large := ""
var _pics: Array = []


func _still() -> void:
	super()
	# (a calm floor: no cloud's shade comes over him)
	if M._arg("mended") == "1" and M.prison_anew != null and "cloudy" in M.prison_anew:
		M.prison_anew.cloudy = 1.01
		M.prison_anew.gloom_every = 0.0
		M.prison_anew.gloom = 0.0
	if M._arg("mended") == "1":
		_stands_off = _stands_off.lerp(_looks_to, 0.12)
		h.lean = _stands_off
	# (slowed for the eye: kept so after a blow has held the game still, fx.gd)
	if _pace < 1.0 and Engine.time_scale > _pace:
		Engine.time_scale = _pace
	elif _pace == 1.0 and Engine.time_scale > 0.3 and Engine.time_scale < 1.0:
		Engine.time_scale = 1.0
	h.look_zoom_want = _how_near
	h.look_zoom = _how_near
	if h.first != null and h.first.shows():
		var n: String = h.first.now["name"]
		if _seen.is_empty() or _seen[-1] != n:
			_seen.append(n)
		# (each picture he is shown in, one after another: what is left out between two of them is a jump, the same twice a stop)
		if M._arg("pics") == "1":
			_pics.append("%s:%d" % [n, int(h.first.now["i"])])
	elif _seen.is_empty() or _seen[-1] != "OLD":
		_seen.append("OLD")


func _near(but = null):
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o != but and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	return m


func _crowd(kinds: Array, n: int, near: float, far: float, life: float, pace: float, way: Vector2, arc: float) -> void:
	for i in n:
		var a := way.rotated(arc * TAU * ((i + 0.5) / n - 0.5) + randf_range(-0.08, 0.08))
		_comes(kinds[i % kinds.size()], h.world + a * lerpf(near, far, fposmod(i * 0.618, 1.0)), life, pace * randf_range(0.85, 1.15))


func _mid() -> Vector2:
	var c := Vector2.ZERO
	var n := 0
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			c += m.world
			n += 1
	return c / n if n > 0 else h.world + side * 4.0


## The gun goes off at whoever is nearest, `count` times; between the shots he steps.
func _shoots(count: int, most: float, steps := false) -> void:
	var n := {"c": 0, "was": h.kit.swing_t}
	await _play_till(most, func(_t: float) -> bool:
		if h.kit.swing_t > float(n["was"]) + 0.05:
			n["c"] += 1
		n["was"] = h.kit.swing_t
		var m = _near()
		var at: Vector2 = m.world if m != null else h.world + side * 4.0
		h.touch_aim = {0: at, 1: at}
		var busy: bool = not h.kit.windup.is_empty()
		if int(n["c"]) < count:
			h.auto_attack = m != null
		elif not busy:
			h.auto_dir = Vector2.ZERO
			return true
		h.auto_dir = Vector2.ZERO
		# (after his second he goes back before those who have come near)
		if steps and not busy and m != null and int(n["c"]) % 2 == 0 and h.kit.swing_t > 0.0 and h.kit.swing_t < 0.45:
			h.auto_dir = _on_screen(_away(m, 4.6))
		return false)
	h.auto_attack = false


## Round whoever is nearest, `off` tiles off, and never out of the room.
func _away(m, off: float) -> Vector2:
	var to: Vector2 = (m.world - h.world)
	var go := to.normalized().orthogonal() * _round + to.normalized() * clampf((to.length() - off) * 0.9, -1.0, 1.0)
	if h.world.distance_to(room) > 4.5 and go.dot(room - h.world) < 0.0:
		_round = -_round
		go = (room - h.world).normalized()
	return go.normalized()


func _runs(secs: float, way: Vector2) -> void:
	await _play(secs, func(_t: float) -> void: h.auto_dir = _on_screen(way))
	h.auto_dir = Vector2.ZERO


func _full() -> void:
	for i in 3:
		h.kit.charges[i] = h.kit.max_charges[i]
		h.kit.cd[i] = 0.0
	h.mana = h.max_mana


func _barrel(at: Vector2, secs: float) -> void:
	_full()
	h.auto_dir = Vector2.ZERO
	h._turn((at - h.world).normalized())
	h.touch_aim = {0: at, 1: at}
	_pressed = false
	await _play(secs, _press)

	print("FILM 0 barrels laid so far: %d" % h.kit.laid)


## ONE PRESS FOR ONE BARREL: the finger is off as soon as he has begun on it, and waits for it if he is still busy with a shot.
var _pressed := false

func _press(t: float) -> void:
	_pressed = _pressed or (not h.kit.windup.is_empty() and int(h.kit.windup["skill"]) == 1)
	h.auto_whirl = t < 0.8 and not _pressed


## Broadside at `at`, held for `held` seconds, walking the way `walk` meanwhile.
func _broadside(at: Vector2, held: float, walk: Vector2, after: float) -> void:
	_full()
	var far: float = h.world.distance_to(at)
	h.auto_dir = Vector2.ZERO
	h._turn((at - h.world).normalized())
	h.aim_hold.start((at - h.world).normalized(), "test", far)
	await _play(held, func(t: float) -> void:
		h.mana = h.max_mana
		h.aim_hold.aim((at - h.world).normalized())
		# (there and back again: where it goes stays in the picture)
		h.auto_dir = _on_screen(walk if t < (held + 0.05) / 2.0 else -walk) if walk != Vector2.ZERO and t > 0.35 and t < held - 0.25 else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.aim_hold.let_go()
	await _play(after)


func _knows(ids: Array) -> void:
	for id in ids:
		if not h.talents.has(id):
			h.talents.append(id)
	h.talents_changed()


func _clear() -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []


## The fight has moved on: who lies farther than `far` tiles from him is gone, and none of the fallen lies round him.
func _leave(far: float) -> void:
	for m in foes_.duplicate():
		if is_instance_valid(m) and (m.dead or m.kind != _large and m.world.distance_to(h.world) > far + 3.0):
			foes_.erase(m)
			M._monsters.list.erase(m)
			m.queue_free()


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	# (near enough that he is a quarter of the picture high; whole steps, so that the dots stay square)
	_how_near = float(M._arg("zoom")) if M._arg("zoom") != "" else 2.0
	# (whoever the film wants and the place does not have comes from another floor)
	if M._arg("borrow") != "":
		M._monsters._defs.merge(JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/%s/monsters.json" % M._arg("borrow")))["defs"])
		M._monsters.file_plain = null
	_small = small[0]
	_large = large
	if M._arg("try") == "1":
		black.visible = false
		await _tries()
		return
	if M._arg("barrel") == "1":
		await _barrel_alone(black, f0)
		return
	if M._arg("pages") == "1":
		black.visible = false
		await _pages()
		return
	if M._arg("mended") == "1":
		await _mended(small, black, f0)
		return
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	h.world = M._free_near(room - side * 3.6)
	h._place()
	h._turn(side)
	_crowd(small, 2, 6.0, 6.6, 1.5, 0.5, side, 0.05)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	said.call("cannoneer")
	# --- alone: he runs in; one, two
	await _runs(0.7, side)
	said.call("two shots")
	await _shoots(2, 2.6)
	await _play(1.05)
	# --- from another side
	var B := side.orthogonal()
	_clear()
	var D := Vector2(0.02, 1.0).normalized()
	_crowd(small, 2, 5.4, 5.9, 1.5, 0.5, D, 0.05)
	await _runs(0.3, D)
	said.call("two shots, the other side")
	await _shoots(2, 2.6)
	await _play(0.95)
	# --- the barrel: set down, he goes back from it, and a ball sets it off
	said.call("the barrel")
	_clear()
	_crowd(small, 3, 4.0, 4.6, 1.2, 1.5, side, 0.12)
	await _barrel(h.world + side * 4.0, 1.25)
	await _runs(0.75, -side)
	h._turn(side)
	await _play(0.15)
	# (at the barrel itself)
	var on_it: Vector2 = Vector2(h.kit.kegs[0]["x"], h.kit.kegs[0]["y"]) if not h.kit.kegs.is_empty() else h.world + side * 3.0
	h._turn((on_it - h.world).normalized())
	await _play(1.5, func(t: float) -> void:
		h.touch_aim = {0: on_it, 1: on_it}
		h.auto_attack = t < 0.1)
	# --- Broadside, loaded as he walks
	said.call("broadside")
	_clear()
	_crowd(small, 4, 4.8, 5.8, 1.5, 0.3, -B, 0.1)
	await _broadside(_mid(), 1.35, side, 1.25)
	# --- the crowd: he runs on to fresh ground, they come after him
	said.call("the crowd")
	_knows(["cnboot"])
	_clear()
	await _runs(0.5, (room + side * 1.5 - h.world).normalized())
	_crowd(small, 14, 6.0, 9.0, 0.5, 1.1, side, 0.3)
	h._turn(side)
	await _play(0.35)
	await _shoots(4, 4.4, true)
	said.call("hard boot")
	var at: Vector2 = _near().world if _near() != null else h.world + side * 3.0
	await _barrel(h.world + (at - h.world).limit_length(4.0), 1.2)
	await _shoots(1, 1.0)
	await _play(0.5)
	said.call("roll")
	h.auto_roll = h.world - side * 2.0 + B * 0.6
	await _play(0.6)
	_leave(4.5)
	# (they come from where one sees his face)
	var W := Vector2(0.16, 1.0).normalized()
	var big_ = _comes(large, h.world + W * 6.0, 60.0, 0.2)
	_crowd(small, 11, 5.8, 8.4, 0.5, 1.1, W, 0.26)
	said.call("the large one")
	h._turn(W)
	await _play(0.35)
	await _shoots(4, 4.2, true)
	_knows(["cnkick"])
	said.call("belly flop")
	_leave(3.0)
	_crowd(small, 4, 4.4, 5.0, 0.5, 0.5, side, 0.14)
	h._turn(side)
	await _play(0.3)
	h.auto_roll = h.world + side * 4.0
	await _play(1.35)
	await _shoots(1, 1.2)
	said.call("broadside, the last step")
	_leave(4.0)
	var V := Vector2(0.02, 1.0).normalized()
	if is_instance_valid(big_) and not big_.dead:
		big_.world = M._free_near(h.world + V * 4.8)
		big_.life = h.avg_hit(0, 1.0) * 4.0
		big_.speed = 0.3
	_crowd(small, 9, 3.9, 5.4, 0.9, 0.3, V, 0.14)
	await _broadside(h.world + V * 4.3, 2.1, V.orthogonal(), 2.4)
	h.auto_dir = Vector2.ZERO
	await _play(0.5)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


# --- his mended moves ---

## `--mended=1`: THE OWNER'S LOOK AT THE MENDED MOVES, 25 seconds at most: each shot alone, at the game's own pace and then at a third of it; the belly flop, so that his lift is seen; Broadside, its end
## without the laugh; then the crowd.
const SLOW := 0.34
var _pace := 1.0
## (how far the picture stands off him, toward where his shots strike)
var _looks_to := Vector2.ZERO
var _stands_off := Vector2.ZERO
func _once(nth: int, at: Vector2, secs: float) -> void:
	h.kit.blow = (nth + h.kit.chain() - 1) % h.kit.chain()
	h.kit.swing_t = 0.0
	h._turn((at - h.world).normalized())
	await _play(secs, func(t: float) -> void:
		h.touch_aim = {0: at, 1: at}
		h.auto_attack = t < 0.06)
	h.auto_attack = false


func _mended(small: Array, black: ColorRect, f0: int) -> void:
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	# (his moves alone nearer than the crowd)
	_how_near = 3.0
	_looks_to = Vector2(52, 20)
	_stands_off = _looks_to
	h.world = M._free_near(room)
	h._place()
	h._turn(side)
	_comes(_small, h.world + side * 2.9, 400.0, 0.0)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	said.call("cannoneer")
	# (`--look=1`: the place alone)
	if M._arg("look") == "1":
		_how_near = 2.0
		await _play(0.3)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png(dir + "/place.png")
		M.get_tree().quit()
		return
	await _play(0.35)
	for nth in 2:
		for slow in [false, true]:
			var at: Vector2 = h.world + side * 2.8
			said.call("shot %d%s" % [nth + 1, ", slow" if slow else ""])
			_pace = SLOW if slow else 1.0
			# (he has gone a step back with each: the picture goes on with his foe)
			_looks_to = Vector2(52.0 + 12.0 * nth + 4.0 * float(slow), 22.0)
			await _once(nth, at, 0.95 if slow else 1.3)
	_pace = 1.0
	_clear()
	_knows(["cnkick"])
	# (all of his leap in the picture)
	_looks_to = Vector2.ZERO
	_how_near = 2.0
	for slow in [false, true]:
		said.call("belly flop%s" % (", slow" if slow else ""))
		_pace = 0.5 if slow else 1.0
		h.roll.waits.clear()
		h.auto_roll = h.world + (-side if slow else side) * 4.0
		await _play(1.25 if slow else 1.45)
	_pace = 1.0
	_how_near = 2.0
	said.call("broadside")
	# (the picture stands a little toward where it strikes: all of each blast is in it)
	_looks_to = Vector2(84, 20)
	_crowd(small, 4, 3.0, 3.8, 0.8, 0.2, side, 0.14)
	h._turn(side)
	await _play(0.15)
	await _broadside(h.world + side * 3.5, 1.35, Vector2.ZERO, 2.3)
	said.call("the crowd")
	_clear()
	_looks_to = Vector2(60, 16)
	_crowd(small, 12, 4.4, 6.4, 0.8, 1.0, side, 0.22)
	h._turn(side)
	await _play(0.25)
	await _shoots(5, 5.0, true)
	h.roll.waits.clear()
	h.auto_roll = h.world + side * 3.6
	await _play(1.3)
	h.auto_dir = Vector2.ZERO
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


# --- each by itself ---

func _try(what: String, secs: float, does: Callable, foes_at: Array = [Vector2(3.4, 0.0)], life := 400.0) -> void:
	if M._arg("moves") != "" and not what in M._arg("moves").split(","):
		return
	_clear()
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.kit.kegs.clear()
	h.world = room
	h._place()
	h._turn(side)
	_full()
	await _play(1.2)
	var P := side.orthogonal()
	for q in foes_at:
		_comes(_small, room + side * q.x + P * q.y, life, 0.0)
	await _play(0.1)
	var was: Array = foes_.map(func(m): return [m, m.world, m.life])
	var at: Vector2 = h.world
	_seen = []
	_pics = []
	_pressed = false
	await _play(secs, does)
	h.auto_attack = false
	h.auto_whirl = false
	var tap: float = h.avg_hit(0, 1.0)
	var out: Array = was.map(func(q): return "%.2f taps, moved %.2f" % [(float(q[2]) - q[0].life) / tap, q[0].world.distance_to(q[1])] if is_instance_valid(q[0]) else "gone")
	if M._arg("pics") == "1":
		print("PICS %s: %s" % [what, " ".join(_pics)])
	print("TRY %s: %s | %s | he went %.2f" % [what, " > ".join(_seen), "; ".join(out), h.world.distance_to(at)])


func _tries() -> void:
	print("FILM 0 who can come here: %s" % [M._monsters._defs.keys()])
	var on: Vector2 = room + side * 3.4
	var taps := func(t: float) -> void:
		h.touch_aim = {0: on, 1: on}
		h.auto_attack = t < 3.4
	var hold := func(t: float) -> void:
		h.touch_aim = {0: on, 1: on}
		_press(t)
	var big := func(t: float, until: float, walk: bool) -> void:
		if t < 0.03:
			h.aim_hold.start(side, "test", 4.5)
		elif h.aim_hold.held and t > until:
			h.aim_hold.let_go()
		h.auto_dir = _on_screen(side.orthogonal()) if walk and t > 0.3 and t < until else Vector2.ZERO
	await _try("taps", 5.2, taps)
	await _try("tap once", 1.6, func(t: float) -> void:
		taps.call(0.0)
		h.auto_attack = t < 0.1)
	await _try("barrel", 4.0, hold, [Vector2(2.0, 0.3), Vector2(3.4, 0.0)])
	await _try("barrel shot", 3.4, func(t: float) -> void:
		hold.call(t)
		h.auto_dir = _on_screen(-side) if t > 0.9 and t < 1.6 else Vector2.ZERO
		if t > 1.7 and t < 1.8:
			h.auto_attack = true)
	await _try("broadside 1", 2.6, big.bind(0.7, false), [Vector2(4.5, 0.0)])
	await _try("broadside 2", 3.2, big.bind(1.3, true), [Vector2(4.5, 0.0)])
	await _try("broadside 3", 4.2, big.bind(1.95, true), [Vector2(4.5, 0.0)])
	await _try("broadside 3 standing", 4.2, big.bind(1.95, false), [Vector2(4.5, 0.0)])
	await _try("roll", 1.2, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 2.0, [])
	await _try("run", 1.4, func(t: float) -> void: h.auto_dir = _on_screen(side.rotated(t * 2.0)), [])
	await _try("struck", 1.0, func(t: float) -> void:
		if t < 0.03:
			h.painted.struck(-side), [])
	await _try("struck behind", 1.0, func(t: float) -> void:
		if t < 0.03:
			h.painted.struck(side), [])
	await _try("struck running", 1.0, func(t: float) -> void:
		h.auto_dir = _on_screen(side)
		if t > 0.3 and t < 0.34:
			h.painted.struck(-side), [])
	if M._arg("moves") == "fall":
		await _try("fall", 1.6, func(_t: float) -> void:
			h.alive = false
			h._down_for = _t, [])
	_knows(["cnboot", "cnkick", "cngrape", "cnland"])
	await _try("hard boot", 4.0, hold, [Vector2(2.0, 0.0), Vector2(3.4, 0.0)])
	await _try("belly flop", 1.8, func(t: float) -> void:
		if t < 0.03:
			h.auto_roll = h.world + side * 4.0, [Vector2(3.6, 0.5)])
	await _try("grapeshot", 5.2, taps, [Vector2(3.4, 0.0), Vector2(4.0, 1.2)])
	# (FINISHER: of his two it is the second that is struck again; each shot and which it was, as the rules tell it)
	h.loadout.set_level(20, true)
	h.talents = []
	h.talents_changed()
	print("TRY finisher is his: '%s'" % h.loadout.put(0, "front", "finisher"))
	var fin := []
	for k in 4:
		h.kit.blow = k % 2
		fin.append(h.kit.combo_ends())
	print("TRY finisher ends his combo at: %s" % [fin])
	await _try("finisher", 5.2, taps)
	h.loadout.take(0, "front", 0)
	_knows(["cnboot", "cnkick", "cngrape", "cnland"])
	await _try("heavy landing", 2.6, big.bind(0.7, false), [Vector2(-1.4, 0.4)])
	print("CHECK the whole Cannoneer tried")
	M.get_tree().quit()


## `--barrel=1`: THE BARREL ALONE, three seconds: set down; and how the rules and the picture go together, told: when he begins, when the rules have it down, which picture he is in then.
func _barrel_alone(black: ColorRect, f0: int) -> void:
	h.world = room
	h._place()
	h._turn(side)
	_full()
	if M._arg("boot") == "1":
		_knows(["cnboot"])
	h.kit.kegs.clear()
	await M._wait(0.1)
	black.visible = false
	print("FILM %.2f cannoneer" % ((Engine.get_process_frames() - f0) / 30.0))
	await _play(0.3)
	var from: int = Engine.get_process_frames()
	var told := {}
	h.touch_aim = {0: h.world + side * 4.0, 1: h.world + side * 4.0}
	await _play(2.7, func(t: float) -> void:
		_press(t)
		var n: String = str(h.first.now.get("name", ""))
		if n.begins_with("hold") and not told.has("begins"):
			told["begins"] = Engine.get_process_frames() - from
		if not h.kit.kegs.is_empty() and not told.has("down"):
			told["down"] = Engine.get_process_frames() - from
			print("BARREL down by the rules %.2f s after he began, in picture %s %d; ring and fuse from here, %.2f s left" % [(told["down"] - told.get("begins", 0)) / 30.0, n, int(h.first.now["i"]), float(h.kit.kegs[0]["t"])])
		if not h.kit.kegs.is_empty() and h.kit.kegs[0].has("boot") and float(h.kit.kegs[0]["boot"]["t"]) >= 0.0 and not told.has("gone"):
			told["gone"] = true
			print("BARREL kicked %.2f s after it was down, in picture %d" % [(Engine.get_process_frames() - from - told["down"]) / 30.0, int(h.first.now["i"])]))
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


## `--pages=1`: his four guns standing and shooting, then the same man in the bag, on his card and by the Record Stone.
func _pages() -> void:
	var shot := func(name_: String) -> void:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/page_%s.png" % [dir, name_])
	h.world = room
	h._place()
	h._turn(side)
	var was = M.loot.gear.get("mainhand")
	for k in 4:
		var it: Dictionary = (was as Dictionary).duplicate(true)
		it["base"] = str(h.kit.Bodies[mini(k, 2)])
		it["rarity"] = 3 if k == 3 else 0
		M.loot.gear["mainhand"] = it
		await _play(1.0)
		await shot.call("gun%d" % k)
		await _play(0.3, func(t: float) -> void:
			h.touch_aim = {0: h.world + side * 4.0}
			h.auto_attack = t < 0.1)
		await shot.call("gun%d_shot" % k)
	M.loot.gear["mainhand"] = was
	h.auto_attack = false
	await _play(1.2)
	if M.get_tree().process_frame.is_connected(_still):
		M.get_tree().process_frame.disconnect(_still)
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120:
			n.visible = true
	M._inv.toggle()
	await M._wait(0.6)
	await shot.call("bag")
	M._inv.toggle()
	await M._wait(0.2)
	var cc = M.cards_up(M.place)
	cc.pointer = Vector2(2, 2)
	for i in 20:
		await M.get_tree().process_frame
	await shot.call("cards")
	var at: int = cc.K["order"].find("cannoneer")
	print("FILM 0 cards: %s" % [cc.K["order"]])
	if at >= 0:
		cc.press_at(cc._layout()["cards"][at].get_center())
		for i in 20:
			await M.get_tree().process_frame
		await shot.call("card")
	M._cards.queue_free()
	M._cards = null
	M.get_tree().paused = false
	await M.get_tree().process_frame
	load("res://scripts/record_page.gd").open(M)
	for i in 10:
		await M.get_tree().process_frame
	await shot.call("record")
	print("CHECK the pages shown")
	M.get_tree().quit()
