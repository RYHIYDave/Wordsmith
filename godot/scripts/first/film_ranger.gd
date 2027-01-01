## THE RANGER, FIRST LOOK (`--only=rangermagefilm --firstfilm=1 --floor=<f> --spot=x,y --heroesfirst=0|1 --barefilm=1 --shots=<dir>`, with --write-movie; tools/first/ranger_film.sh makes
## both halves and joins them): the same hand, the same crowd, the same camera, first today's, then the new one. He runs in, shoots whoever comes, from one side and then from the
## other, one large foe among them, and at the end he stands two seconds. Nobody harms him, nobody burns: his plain shots and nothing else. FILM <second> <what> on the log.
##   `--stills=<seconds,...>`: pictures at those seconds of the film besides (still_<second>.png).
extends "res://scripts/film_ranger_mage.gd"

const CROWD := ["skeleton"]
const LARGE := "brute"
const HUGE := "qgolem"
var _wanted: Array = []


func _hero() -> String:
	return "ranger"


func _kinds_here() -> Array:
	if not FOLK.has(M._arg("floor")):
		return [["skeleton"], [LARGE]]
	if M._arg("whole") != "1":
		return super()
	# (the whole of him wants one who is truly large: the quarry's golem, whom this floor does not know)
	var D: Dictionary = M._monsters._defs
	if not D.has(HUGE):
		D[HUGE] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor6/monsters.json"))["defs"][HUGE]
	return [super()[0], [HUGE]]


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
			print("NOT COME: %.1f from %d" % [_clock, int(q["way"])])
			continue
		var kind: String = LARGE if q["great"] else CROWD[_folk % CROWD.size()]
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
		_told(tell, "begin: at the wall")
		for way in [RIGHT * 0.8 - DOWN * 0.7, RIGHT, -RIGHT]:
			h._turn(way.normalized())
			await _play(2.0, func(t: float) -> void:
				h.touch_aim = {0: h.world + way.normalized() * 5.0}
				h.auto_attack = t < 1.2)
			_told(tell, "next")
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
	_told(tell, "begin: he runs in")
	await _runs(0.8, [_pt(-2.6, 0.4)])
	_told(tell, "his shots, standing")
	await _runs(2.7, [], true)
	_told(tell, "and as he goes back")
	_haste = 0.8
	await _runs(1.4, [_pt(-6.0, 1.2)], true)
	_haste = 1.0
	_told(tell, "to the other side")
	await _runs(1.6, [], true)
	await _the_last_of_them()
	_told(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	await _play(1.8)


## (whoever still stands, till nobody does: two seconds at most)
func _the_last_of_them() -> void:
	var upto := _clock + 1.7
	while not _up().is_empty() and _clock < upto:
		await _runs(0.2, [], true)


## EVERYTHING HE DOES (`--whole=1`), in one fight that comes at him from both sides, a large one among them: his three shots on the move, Volley, the roll, Longshot; to the other side the same,
## and what his talents put in place of a move: Barrage, Rally, the Snare. He is never still for long.
func _the_whole(tell: Callable) -> void:
	h.unhurt = true
	M.get_tree().process_frame.connect(_no_bars)
	# (one behind the other and not too fast, so that one sees the arrows fly)
	_comes(0.0, 2.0, 12.0, 7, 0.34, 0, 0.75)
	_comes(2.9, -8.0, 10.0, 13, 0.06, 0, 1.0)
	_comes(6.9, 4.0, 8.0, 9, 0.1, 1, 0.95)
	_told(tell, "begin: he comes in")
	_haste = 0.8
	await _runs(1.0, [_pt(-1.6, 0.4)])
	zoom = 1.8
	_haste = 1.0
	_told(tell, "his shots, on the move")
	for q in [[-2.6, -0.8], [-3.6, 0.3], [-2.8, 1.2]]:
		await _runs(0.95, [_pt(q[0], q[1])], true)
	zoom = 1.5
	await _runs(0.45, [_pt(-3.4, 0.8)], true)
	_told(tell, "Volley")
	await _holds(0.55)
	await _runs(1.15, [_pt(-2.8, 0.2)], true)
	zoom = 1.8
	_told(tell, "the roll")
	await _rolls_to(-6.0, 0.8)
	_told(tell, "his shots, standing")
	await _runs(1.8, [], true)
	_told(tell, "Longshot")
	zoom = 1.55
	await _great_move(2.7, _to_great, 1.1)
	_told(tell, "his shots at the rest")
	zoom = 1.8
	_comes(_clock + 2.2, 180.0, 10.0, 5, 0.3, 0, 0.85)
	_comes(_clock + 4.6, 180.0, 13.0, 13, 0.08, 0, 0.95)
	await _till(1, 3.4, [[-5.0, 1.4], [-3.6, 0.2], [-2.0, 1.0], [-0.6, 0.0]])
	_told(tell, "to the other side")
	await _runs(1.6, [_pt(-0.9, 0.7), _pt(0.1, 0.0)], true)
	_told(tell, "the roll")
	await _rolls_to(1.9, 0.5)
	h.talents = ["bigbarrage", "rally"]
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "Barrage")
	zoom = 1.55
	await _great_move(2.5, func(t: float) -> Vector2: return _way(180.0 + 12.0 * sin(t * 2.6)), 0.5)
	_comes(_clock, 178.0, 9.0, 9, 0.05, 0, 1.15)
	_told(tell, "Rally")
	zoom = 1.8
	await _holds(0.7)
	h.talents = ["snare"]
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "the Snare")
	await _runs(1.3, [_pt(1.2, 0.9)], true)
	h.talents = []
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "Volley once more")
	zoom = 1.6
	await _holds(0.9)
	_told(tell, "the last of them")
	zoom = 1.8
	await _till(0, 5.0, [[0.2, 1.3], [1.3, 0.5], [0.3, 0.2]])
	await _play(0.35)
	_told(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	h._turn(DOWN)
	await _play(2.0)
	M.get_tree().process_frame.disconnect(_no_bars)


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


## (no bar over whoever a blow has not felled; and nobody strikes him)
func _no_bars() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			m.max_life = maxf(0.01, m.life)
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
