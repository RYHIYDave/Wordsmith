## THE RANGER, FIRST LOOK (`--only=rangermagefilm --firstfilm=1 --floor=<f> --spot=x,y --heroesfirst=0|1 --barefilm=1 --shots=<dir>`, with --write-movie; tools/first/ranger_film.sh makes
## both halves and joins them): the same hand, the same crowd, the same camera, first today's, then the new one. He runs in, shoots whoever comes, from one side and then from the
## other, one large foe among them, and at the end he stands two seconds. Nobody harms him, nobody burns: his plain shots and nothing else. FILM <second> <what> on the log.
##   `--stills=<seconds,...>`: pictures at those seconds of the film besides (still_<second>.png).
extends "res://scripts/film_ranger_mage.gd"

const LARGE := "brute"
const HUGE := "qgolem"
var _wanted: Array = []


func _hero() -> String:
	return "ranger"


func _kinds_here() -> Array:
	if M._arg("whole") != "1":
		return super() if FOLK.has(M._arg("floor")) else [["skeleton"], [LARGE]]
	# (the whole of him wants one who is truly large: the quarry's golem, whom no other floor knows)
	var D: Dictionary = M._monsters._defs
	if not D.has(HUGE):
		D[HUGE] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor6/monsters.json"))["defs"][HUGE]
	return [super()[0] if FOLK.has(M._arg("floor")) else ["dagger", "cultist", "dagger"], [HUGE]]


## (as film_ranger_mage.gd has it, of this floor's own dead)
func _pour() -> void:
	if FOLK.has(M._arg("floor")):
		super()
		return
	var dt: float = M.get_process_delta_time()
	_clock += dt
	lot["births"] = [{"t": 1e9, "u": 0, "side": 0, "a": 0.0}]
	var H = M._monsters.horde
	while not _late.is_empty() and float(_late[0]["t"]) <= _clock:
		var q: Dictionary = _late.pop_front()
		var p := _outside(float(q["way"]), q["great"])
		if p == Vector2.INF:
			# (no room for one there as he stands now: a little later, for as long as two seconds)
			q["tries"] = int(q.get("tries", 0)) + 1
			q["t"] = _clock + 0.1
			if int(q["tries"]) < 20:
				_late.append(q)
				_late.sort_custom(func(a, b): return a["t"] < b["t"])
			else:
				print("NOT COME: %.1f from %d" % [_clock, int(q["way"])])
			continue
		var kinds := _kinds_here()
		var kind: String = kinds[1][0] if q["great"] else kinds[0][_folk % kinds[0].size()]
		if not q["great"]:
			_folk += 1
		var m = H.one(kind, p, lot)
		if m == null:
			print("NOT COME: ", kind)
			continue
		m.speed *= float(q["pace"])
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * (3.4 if q["great"] else 0.5))
		m.life = m.max_life
		foes_.append(m)
	# (nobody between him and the eye)
	H.seats = H.seats.filter(func(s): return Vector2.from_angle(float(s["a"])).dot(DOWN) < 0.3 or s["by"] != null)
	foes_ = foes_.filter(func(m): return is_instance_valid(m))
	while not _wanted.is_empty() and float(_wanted[0]) <= _clock:
		_snap_still(float(_wanted.pop_front()))


func _snap_still(t: float) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_%05.2f.png" % [dir, t])


func _the_ranger(tell: Callable) -> void:
	for s in M._arg("stills").split(",", false):
		_wanted.append(float(s))
	h.loadout.take(0, "front", 0)
	h.loadout.take(0, "front", 1)
	h.loadout.take(1, "front", 0)
	h.arm()
	seed(4242)
	if M._arg("scout") != "":
		await _scout(int(M._arg("scout")))
		return
	if M._arg("weigh") == "1":
		await _weigh()
		return
	if M._arg("pages") == "1":
		await _pages()
		return
	if M._arg("whole") == "1":
		await _the_whole(tell)
		return
	if M._arg("miss") == "1":
		# (a test: nobody there; at the wall, and over the open floor)
		zoom = 1.6
		h.look_zoom = 1.6
		h.world = _pt(3.0, -2.0)
		_says_(tell, "begin: at the wall")
		for way in [RIGHT * 0.8 - DOWN * 0.7, RIGHT, -RIGHT]:
			h._turn(way.normalized())
			await _play(2.0, func(t: float) -> void:
				h.touch_aim = {0: h.world + way.normalized() * 5.0}
				h.auto_attack = t < 1.2)
			_says_(tell, "next")
		return
	# (from far off and slowly, one behind the other: one sees the arrow fly; the third a little up the picture, before the wall)
	_comes(0.0, 0.0, 2.0, 1, 0.1, 0, 0.5)
	_comes(0.5, 11.0, 2.0, 1, 0.1, 0, 0.5)
	_comes(0.9, -21.0, 1.0, 1, 0.1, 0, 0.42)
	_comes(1.7, 5.0, 3.0, 1, 0.5, 0, 0.5)
	_comes(2.4, -9.0, 2.0, 0, 0.1, 1, 0.9)
	_comes(5.0, 178.0, 10.0, 3, 0.5, 0, 0.6)
	zoom = 1.6
	h.look_zoom = 1.6
	await _play(1.0)
	_haste = 1.0
	_says_(tell, "begin: he runs in")
	await _runs(0.8, [_pt(-2.6, 0.4)])
	_says_(tell, "his shots, standing")
	await _runs(2.7, [], true)
	_says_(tell, "and as he goes back")
	_haste = 0.8
	await _runs(1.4, [_pt(-6.0, 1.2)], true)
	_haste = 1.0
	_says_(tell, "to the other side")
	await _runs(1.6, [], true)
	await _the_last_of_them()
	_says_(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	await _play(1.8)


## (whoever still stands, till nobody does: two seconds at most)
func _the_last_of_them() -> void:
	var upto := _clock + 1.7
	while not _up().is_empty() and _clock < upto:
		await _runs(0.2, [], true)


## EVERYTHING HE DOES (`--whole=1`; made for --floor=floor8 --spot=24.5,24.5: calm red earth, even light, nothing overhead). FIRST THE MOVES ALONE, at three times the size, three who come at a time, a
## breath between: his three shots, Volley, the roll, Longshot, each to another side. THEN THE CROWD, as near, so that no wall stands in the corners, a large one among them, from one side of the room to the other, and what his talents
## put in place of a move: Barrage, Rally, the Snare.
func _the_whole(tell: Callable) -> void:
	h.unhurt = true
	M.get_tree().process_frame.connect(_no_harm)
	_near_as(3.0, _pt(-1.6, -0.6))
	h._turn((RIGHT + DOWN * 0.6).normalized())
	await _play(0.3)
	_comes(_clock, 16.0, 3.0, 3, 0.42, 0, 0.85)
	_says_(tell, "begin: he comes in")
	_haste = 0.8
	await _runs(1.25, [_pt(-0.6, -0.2)])
	_haste = 1.0
	_says_(tell, "his three shots")
	await _runs(2.1, [], true)
	await _play(0.35)
	_comes(_clock, 176.0, 7.0, 3, 0.1, 0, 0.8)
	await _runs(1.3, [_pt(0.3, -0.2)])
	# (they slow down before him: what goes up comes down where they are)
	for m in _up():
		m.speed *= 0.15
	_says_(tell, "Volley")
	await _holds(1.6)
	_says_(tell, "the roll")
	await _rolls_to(-2.0, 0.6)
	await _play(0.2)
	_comes(_clock + 1.2, -6.0, 2.0, 3, 0.2, 0, 0.75)
	_says_(tell, "Longshot")
	await _great_move(2.6, func(_t: float) -> Vector2: return _way(-4.0), 1.5)
	# --- the crowd
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.take_off(m)
	foes_ = []
	_late.clear()
	_near_as(3.0, _pt(-1.2, -0.6))
	h._turn(RIGHT)
	_comes(_clock, 0.0, 14.0, 13, 0.07, 0, 0.95)
	_comes(_clock + 4.9, 2.0, 10.0, 10, 0.08, 1, 0.95)
	_says_(tell, "the crowd: his shots on the move")
	await _runs(0.5, [_pt(-0.9, -0.4)])
	for q in [[-0.3, -0.7], [0.5, 0.0]]:
		await _runs(0.75, [_pt(q[0], q[1])], true)
	_says_(tell, "Volley at the crowd")
	await _holds(0.5)
	await _runs(1.0, [_pt(0.9, -0.3)], true)
	_says_(tell, "the roll")
	await _rolls_to(-2.0, 0.2)
	await _runs(1.2, [], true)
	_says_(tell, "Longshot at the large one")
	await _great_move(2.6, _to_great, 0.9)
	_says_(tell, "on over the floor")
	await _till(1, 2.9, [[-1.0, 0.1], [0.0, 0.5], [0.8, 0.1]])
	_comes(_clock + 0.2, 180.0, 8.0, 13, 0.06, 0, 1.0)
	await _runs(0.9, [_pt(1.3, 0.1)], true)
	_gifts(["bigbarrage", "rally"])
	_says_(tell, "Barrage")
	await _great_move(2.3, func(t: float) -> Vector2: return _way(180.0 + 12.0 * sin(t * 2.6)), 0.4)
	_comes(_clock, 178.0, 10.0, 7, 0.06, 0, 1.15)
	_says_(tell, "Rally")
	await _holds(0.6)
	_gifts(["snare"])
	_says_(tell, "the Snare")
	await _runs(1.3, [_pt(0.9, 0.0)], true)
	_gifts([])
	_says_(tell, "the last of them")
	await _till(0, 4.5, [[0.2, 0.4], [1.0, 0.0], [0.2, -0.4]])
	await _play(0.3)
	_says_(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	h._turn(DOWN)
	await _play(1.8)
	M.get_tree().process_frame.disconnect(_no_harm)


## (a whole step of nearness at once, so that every dot of the picture stays square)
func _near_as(times: float, at: Vector2) -> void:
	zoom = times
	h.look_zoom = times
	h.look_zoom_want = times
	h.world = at
	h._place()


func _gifts(talents: Array) -> void:
	h.talents = talents
	h.talents_changed()
	h.swap()
	h.arm()


## His shots on the move, from one of these places to the next and round again, till no more than `left` of them stand, or for so many seconds.
func _till(left: int, secs: float, by: Array) -> void:
	var upto := _clock + secs
	var n := 0
	while _up().size() > left and _clock < upto:
		await _runs(0.6, [_pt(by[n % by.size()][0], by[n % by.size()][1])], true)
		n += 1


## (Longshot goes at the large one, if he stands)
func _to_great(t := 0.0) -> Vector2:
	for m in _up(9.0):
		if str(m.kind) == HUGE:
			return (m.world - h.world).normalized()
	return _to_thick(t)


## (nobody strikes him; the little red bar over whoever is hurt stays, as in the game: bare_film.gd)
func _no_harm() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			m._cd = 1e9


## NO FILM BUT PICTURES OF THE REST (`--pages=1`): each of his unique bows drawn in the fight; struck from before and behind; how he falls and lies; the bag with his own longbow and with a unique
## one; in town, standing and running. <shots>/page_<what>.png, each whole.
func _pages() -> void:
	h.unhurt = true
	if M._arg("words") != "":
		await _worded()
		return
	h.look_zoom = 2.2
	zoom = 2.2
	h.world = _mid
	h._place()
	for id in ["", "rainwalker", "fan", "poachersbow", "fledgling", "runnersbow", "longshot"]:
		_bow_on(id)
		h._turn(Vector2(1, 0))
		h.aim_hold.clear()
		_clear_waits()
		await _play(0.4)
		h.aim_hold.start(Vector2(1, 0), "test")
		await _play(1.3)
		await _page("bow_" + (id if id != "" else "own"))
		h.aim_hold.let_go()
		await _play(1.4)
	_bow_on("")
	for way in [Vector2(-1, 0), Vector2(1, 0)]:
		h._turn(Vector2(1, 0))
		await _play(0.5)
		h.painted.struck(way)
		await _play(0.1)
		await _page("struck_" + ("front" if way.x < 0 else "behind"))
		await _play(0.6)
	# (Snipe, which a talent puts in Volley's place: drawn full, and let go)
	h.talents = ["snipe"]
	h.talents_changed()
	h.swap()
	h.arm()
	h._turn(Vector2(1, 0))
	await _play(0.4)
	var at: Vector2 = h.world + Vector2(6, 0)
	h.kit.hold_auto = true
	h.auto_whirl = true
	await _play(0.9, func(_t: float) -> void:
		h.touch_aim = {0: at, 1: at})
	await _page("snipe_half")
	await _play(0.95, func(_t: float) -> void:
		h.touch_aim = {0: at, 1: at})
	await _page("snipe_drawn")
	h.kit.hold_auto = false
	await _play(0.14)
	await _page("snipe_go")
	await _play(1.2)
	h.talents = []
	h.talents_changed()
	h.swap()
	h.arm()
	# (as he goes about in town)
	h.in_town = true
	h._turn(Vector2(1, 1).normalized())
	await _play(1.0)
	await _page("town_stands")
	h.auto_dir = Vector2(1, 0)
	await _play(0.5)
	await _page("town_runs")
	h.auto_dir = Vector2.ZERO
	h.in_town = false
	h.world = _mid
	h._place()
	await _play(0.6)
	M.get_tree().process_frame.disconnect(_still)
	for id in ["", "poachersbow"]:
		_bow_on(id)
		M._inv.toggle()
		M._inv.open_on(0)
		M._inv._page = "gear"
		await M._wait(0.5)
		await _page("bag_" + (id if id != "" else "own"))
		M._inv.toggle()
		await M._wait(0.2)
	M.get_tree().process_frame.connect(_still)
	h.unhurt = false
	h.life = 0.01
	h.hurt(99999.0, true)
	for k in 4:
		await M._wait([0.5, 0.35, 0.3, 0.9][k])
		await _page("fall_%d" % k)


func _bow_on(id: String) -> void:
	var L = M.loot
	L.gear["mainhand"] = L.unique_piece(id) if id != "" else null
	L.derive()
	h._lay_arts(preload("res://scripts/skins.gd").worn("ranger", L.gear["mainhand"]))


func _page(what: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/page_%s.png" % [dir, what])


## (`--pages=1 --words=fire,ice,...`: each word laid before his three moves, his shot, Volley and Longshot pictured as they go: a word made of something shows its own stuff)
func _worded() -> void:
	h.look_zoom = 1.6
	zoom = 1.6
	for w in M._arg("words").split(",", false):
		for i in 3:
			for j in h.loadout.slots(i, "front").size():
				h.loadout.take(i, "front", j)
			h.loadout.put(i, "front", w)
		h.talents_changed()
		h.arm()
		h.world = _mid
		h._place()
		h._turn(Vector2(1, -1).normalized())
		await _play(0.4)
		var at: Vector2 = h.world + Vector2(1, -1).normalized() * 5.0
		await _play(0.52, func(_t: float) -> void:
			h.touch_aim = {0: at, 1: at}
			h.auto_attack = true)
		await _page("word_%s_shot" % w)
		h.auto_attack = false
		await _play(0.8)
		var was: int = h.uses[1]
		await _play(1.3, func(_t: float) -> void:
			h.touch_aim = {0: at, 1: at}
			h.auto_whirl = h.uses[1] == was)
		h.auto_whirl = false
		await _page("word_%s_volley" % w)
		await _play(2.2)
		h.aim_hold.start(Vector2(1, -1).normalized(), "test")
		await _play(2.6)
		h.aim_hold.let_go()
		await _play(0.16)
		await _page("word_%s_longshot" % w)
		await _play(1.2)
		_clear_waits()


## (`--scout=6`: where on this floor there is the most open ground: how much of the round that a picture at twice the size shows, and a little beyond it, is clear; each named for `--spot=` and pictured)
func _scout(many: int) -> void:
	var found: Array = []
	for x in range(6, 138, 2):
		for y in range(6, 138, 2):
			var c := Vector2(x + 0.5, y + 0.5)
			if not M._monsters.clear(c.x, c.y, 0.45):
				continue
			var n := 0
			for ring in [[3.0, 8], [5.0, 12], [7.0, 18], [8.5, 22]]:
				for k in ring[1]:
					var u: Vector2 = Vector2.from_angle(TAU * k / float(ring[1])) * float(ring[0])
					var q: Vector2 = c + RIGHT * u.x + DOWN * u.y * 0.9
					n += int(M._monsters.clear(q.x, q.y, 0.4))
			found.append([n / 60.0, c])
	found.sort_custom(func(a, b): return a[0] > b[0])
	var kept: Array = []
	for f in found:
		if kept.size() < many and kept.all(func(q): return q[1].distance_to(f[1]) > 8.0):
			kept.append(f)
	h.look_zoom = 2.0
	zoom = 2.0
	for i in kept.size():
		print("SCOUT %d: %s clear %.2f" % [i, kept[i][1], kept[i][0]])
		h.world = kept[i][1]
		_mid = h.world
		h._place()
		await _play(1.2)
		await _page("scout_%d" % i)


## (`--weigh=1`, with the switch on and off: what the pictures in hand weigh once he has made each of his moves, and what of it is his)
func _weigh() -> void:
	print("WEIGH at first %.1f" % (RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0))
	var at: Vector2 = h.world + Vector2(4, 0)
	for k in 3:
		await _play(2.4, func(_t: float) -> void:
			h.touch_aim = {0: at, 1: at}
			h.auto_attack = true)
		h.auto_attack = false
		await _play(0.5)
		h.auto_whirl = true
		await _play(1.6)
		h.auto_whirl = false
		await _great_move(2.6, func(_t: float) -> Vector2: return Vector2(1, 0), 1.2)
	var his := {}
	var all := 0.0
	for d in ["res://assets/heroes", "res://assets/first/ranger", "res://assets/first", "res://assets/fx"]:
		for f in DirAccess.get_files_at(d):
			var p: String = d + "/" + f.trim_suffix(".import")
			if not f.ends_with(".png.import") or not f.contains("ranger") and d != "res://assets/first/ranger" or not ResourceLoader.has_cached(p):
				continue
			var t = load(p)
			var dot: float = {Image.FORMAT_L8: 1.0, Image.FORMAT_R8: 1.0, Image.FORMAT_LA8: 2.0, Image.FORMAT_RG8: 2.0}.get(RenderingServer.texture_get_format(t.get_rid()), 4.0)
			var mb: float = t.get_width() * t.get_height() * dot / 1048576.0
			var k: String = d.get_file() + "/" + f.get_slice("-", 0)
			his[k] = float(his.get(k, 0.0)) + mb
			all += mb
	print("WEIGH all textures %.1f MB; his %.1f MB %s" % [RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, all, his])
	var F = preload("res://scripts/first/first.gd")
	for k in F._files:
		if F._files[k] != null:
			var mb := 0.0
			for t in F._files[k].sheets:
				mb += t.get_width() * t.get_height() / 1048576.0
			print("FILE %s: %d sheets, %.1f M dots, format %d" % [k, F._files[k].sheets.size(), mb, RenderingServer.texture_get_format(F._files[k].sheets[0].get_rid())])
	print("WEIGH buffers %.1f, video %.1f, textures %.1f" % [RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED) / 1048576.0, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED) / 1048576.0, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
