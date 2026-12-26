## THE FREE ROLL, FILMED (`--only=freerollfilm --who=<hero> --talents=<ids> --turn=<kind or plain> --floors=<n> --hordes=1 ...`, with --write-movie; tools/free_roll_film.sh runs one hero
## after another and cuts them together): a real crowd of the floor (horde.gd), true life, nobody helped; the picture bare. He fights; his roll turned into the bigger move, once, seen
## before, during and after; he fights on. `--turn=plain`: a roll out of a blow, twice in a row, and out of the way again. FILM <second> <what> on the log.
extends "res://scripts/film_six_crowd.gd"

const E := Vector2(0.7071, -0.7071)
var _rolled_at := -1.0
var _tries := 5
var _was_gone := false
var _t0 := 0.0


## (his talents on, whatever they hang from)
func _packs(c: String, f: int, sd: int, name: String) -> void:
	if M._arg("talents") != "":
		h.talents = Array(M._arg("talents").split(","))
		h.talents_changed()
		M._kit_look()
	h.set_meta("no_bar", "but his own" if c == "spellslinger" else "")
	preload("res://scripts/heroes/tinkerer_look.gd").bare = true
	# (nothing need be drawn before the picture opens: --fixed-fps)
	RenderingServer.render_loop_enabled = false
	await super(c, f, sd, name)


## `--stills=1`: no film: the whole screen, just before the roll and at some moments in it and after it: <dir>/<name>_<n>.png, `--name=`
const STILLS := [0, 3, 6, 10, 16, 24]
var _since := -1
func _still() -> void:
	if M._arg("stills") == "" or _since < 0:
		return
	if _since in STILLS:
		RenderingServer.render_loop_enabled = true
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%d.png" % [dir, M._arg("name") if M._arg("name") != "" else M._arg("who"), STILLS.find(_since)])
		RenderingServer.render_loop_enabled = false
	_since += 1


func _plainly(H, _f: int) -> void:
	# (nothing is drawn but the pictures kept: --fixed-fps)
	if M._arg("stills") != "":
		RenderingServer.render_loop_enabled = false
	zoom = float(M._arg("zoom")) if M._arg("zoom") != "" else 1.25
	h.look_zoom = zoom
	crowd["state"] = "wait"
	H._begin(crowd, h)
	var secs: float = float(M._arg("secs")) if M._arg("secs") != "" else 4.5
	var before: float = float(M._arg("before")) if M._arg("before") != "" else 1.5
	# (the crowd has come to him before the picture opens)
	_black.visible = true
	var w := 0.0
	var early: float = float(M._arg("early")) if M._arg("early") != "" else 4.0
	while w < early:
		_fights(false)
		await M.get_tree().process_frame
		w += 1.0 / 30.0
	h.life = h.max_life
	h.barrier = h.max_barrier
	if h.roll != null:
		h.roll.waits = {}
	_black.visible = false
	if M._arg("stills") == "":
		RenderingServer.render_loop_enabled = true
	f0 = Engine.get_process_frames()
	print("FILM FROM %d" % f0)
	_told("fights")
	var plans: Array = [before] if M._arg("turn") != "plain" else [before, before + 0.2, before + 2.0]
	# (`--from=2.3`: the picture opens so late: his moment came late in this crowd)
	var from_: float = float(M._arg("from")) if M._arg("from") != "" else 0.0
	if from_ > 0.0 and M._arg("stills") == "":
		RenderingServer.render_loop_enabled = false
	while _sec() < secs:
		if from_ > 0.0 and _sec() >= from_:
			from_ = 0.0
			RenderingServer.render_loop_enabled = true
			print("FILM FROM %d" % Engine.get_process_frames())
		_fights(true)
		# (GONE: he rolls as somebody's blow is just about to find him)
		if not plans.is_empty() and _sec() >= float(plans[0]) and _sec() < float(plans[0]) + 3.0 and _not_yet():
			await _still()
			await M.get_tree().process_frame
			continue
		if not plans.is_empty() and _sec() >= float(plans[0]) and not h.roll.busy() or (plans.size() == 2 and M._arg("turn") == "plain" and h.roll.busy() and float(h.roll.mv["t"]) > 0.2):
			plans.pop_front()
			var way := _which_way()
			h.auto_dir = Vector2.ZERO
			h.auto_attack = false
			_since = 0
			await _still()
			h.auto_roll = h.world + way * 3.0
			await M.get_tree().process_frame
			await M.get_tree().process_frame
			_since += 1
			_told("roll: %s, the way %s" % [h.roll.last_kind, str(way.snapped(Vector2(0.01, 0.01)))])
		# (that blow missed him: he fights on, and rolls again as the next one comes)
		if M._arg("turn") == "gone" and plans.is_empty() and not h.roll.busy() and not _was_gone and _tries > 0:
			_tries -= 1
			plans = [_sec() + 0.1]
			_since = -1
		if h.unseen != null and h.unseen.on() and not _was_gone:
			_was_gone = true
			_told("gone for %.1f s" % h.unseen.t)
		await _still()
		await M.get_tree().process_frame
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


## His moment is not come: gone and the sidestep wait for a blow, the roll that loads for her last shot, the swap for one of her dead to stand off a little.
func _not_yet() -> bool:
	match M._arg("turn"):
		"gone", "sidestep":
			return not _struck_soon()
		"load":
			return h.kit.loaded > 1 or h.kit.reload_t > 0.0
		"swap":
			return not h.kit.dead.any(func(d): return d["st"] == "follow" and Vector2(d["x"], d["y"]).distance_to(h.world) > 2.4 and Vector2(d["x"], d["y"]).distance_to(h.world) < 4.2)
		"thrust":
			return _round_him(1.7).size() > 0 or _round_him(4.2).is_empty()
	return false


## Whether a blow is about to find him: one within its reach of him, a tenth of a second from striking.
func _struck_soon() -> bool:
	return _round_him(2.2).any(func(m): return m.state == "windup" and float(m._t) < 0.16 and float(m._t) > 0.02)


## His own hand: the nearest, walked up to and struck; a shooter keeps off.
func _fights(_seen: bool) -> void:
	var near: Array = _round_him(9.0)
	if near.is_empty() or h.roll != null and h.roll.busy():
		h.auto_attack = false
		h.auto_dir = Vector2.ZERO
		return
	var m = near[0]
	var to: Vector2 = m.world - h.world
	var reach: float = minf(float(h.kit._def(0)["range"]) if h.kit != null else 1.7, 6.0)
	h.touch_aim = {0: m.world, 1: m.world}
	var close: bool = to.length() <= reach * 0.85 + m.r
	h.auto_attack = close
	h.auto_dir = Vector2.ZERO if close else (Iso.to_screen(to.x, to.y) - Iso.to_screen(0, 0)).normalized()
	if close and h.kit != null and h.kit.attack.is_empty() and h.kit.windup.is_empty():
		h._turn(to.normalized())


func _round_him(far: float) -> Array:
	var out: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and m.world.distance_to(h.world) < far)
	out.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	return out


## Where to: `--go=thick` through the most of them, `--go=thin` where there are fewest, or a way in degrees round the screen (0 to the right, 90 down).
func _which_way() -> Vector2:
	var go: String = M._arg("go")
	if go.is_valid_float():
		return Iso.screen_dir_to_world(Vector2.from_angle(deg_to_rad(float(go)))).normalized()
	var best := E
	var bk := -INF
	var B: Dictionary = h.roll.BIG.get(h.roll.turned(), {})
	var far: float = float(B.get("far", 2.4))
	# (CHANGE PLACES: to one of her dead who stands off a way)
	if go == "dead":
		for d in h.kit.dead:
			var to: Vector2 = Vector2(d["x"], d["y"]) - h.world
			var k: float = -absf(to.length() - 3.4)
			if d["st"] == "follow" and k > bk:
				bk = k
				best = to.normalized()
		return best
	for i in 24:
		var w := Vector2.from_angle(TAU * i / 24.0)
		var end: Vector2 = h.roll._lands(h.world, w, far) if B.get("free", false) else h.roll._end_of(h.world, w, far)
		var run: float = end.distance_to(h.world)
		if run < far * 0.8:
			continue
		var n := 0.0
		var first := 99.0
		for m in _round_him(9.0):
			if go == "land":
				n += 2.0 if m.world.distance_to(end) < 1.6 + m.r else 0.0
			elif Geometry2D.get_closest_point_to_segment(m.world, h.world, end).distance_to(m.world) < 1.0 + m.r:
				n += 1.0
				first = minf(first, m.world.distance_to(h.world))
		var across: float = absf((Iso.to_screen(w.x, w.y) - Iso.to_screen(0, 0)).normalized().x)
		# (`lunge`: the first of them in his way is three tiles off, so that one sees him come)
		var k: float = (-n if go == "thin" else n) + across * (1.5 if go != "thick" else 4.0)
		if go == "lunge":
			k = -absf(first - 3.2) * 3.0 + across
		if k > bk:
			bk = k
			best = w
	return best
