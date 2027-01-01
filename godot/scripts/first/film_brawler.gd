## THE BRAWLER WHOLE, FILMED IN A TRUE FIGHT (`--only=firstfilmown --of=brawler --heroesfirst=1` with --write-movie; tools/first/brawler_whole.sh makes the film and a still of each move): every move of his once or
## twice, packs from every side and one big enemy, he never at rest; nothing on the glass. Told: FILM <second> <what>, STILL <second> <move> as each blow lands.
extends "res://scripts/first/film_first.gd"

const BIG := "brute"
const KINDS := ["skeleton", "dagger", "skeleton", "cultist", "skeleton", "dagger"]
var K
var _f0 := 0
var _told := {}
var _seen_ := -1
## (the big one: what he has left as the last kick begins is no more than that kick takes, so that it is the one he falls by)
var _big_one = null
var _last_of_it := ""
## (and he stays beside him an arm's length off, never before him: it is the hero one looks at)
var _keeps_off = null


func _now() -> float:
	return (Engine.get_process_frames() - _f0) / 30.0


## What comes at him from that way, in rows, one row to a blow: `rows` how many stand in each. They come up and wait their turn, each row a step behind the one before it, so that one sees every blow and whom it
## fells (`life`, in hits: 0.4 falls at any of them).
var _way := Vector2.RIGHT
var _landed := 0


func _lined(way: Vector2, rows: Array, far := 4.6, life := 0.35) -> void:
	_way = way
	_landed = 0
	var across := way.orthogonal()
	for k in rows.size():
		for i in int(rows[k]):
			var aside: float = (float(i) - (float(rows[k]) - 1.0) / 2.0) * 0.56 + [0.12, -0.15, 0.05][k % 3]
			var m = _comes(KINDS[_n % KINDS.size()], h.world + way * (far + 0.95 * k + 0.16 * (i % 2)) + across * aside, life, 2.2)
			if m != null:
				m.set_meta("row", k)
				m.set_meta("aside", aside)


func _nearest_():
	var best = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


## (each picture) They stand up to him a pace off and do not run through him; each move of his is told as it lands.
func _each() -> void:
	# (each move alone: whoever is struck by the last of it falls of it, and none is left standing about)
	if _last_of_it != "" and h.first != null and h.first.shows() and str(h.first.now["name"]).begins_with(_last_of_it):
		for o in foes_:
			if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < 3.0:
				o.life = minf(o.life, 1.0)
	if _keeps_off != null and is_instance_valid(_keeps_off) and not _keeps_off.dead:
		var to: Vector2 = h.world + _w(1, -0.06) * 2.0
		if _keeps_off.world.distance_to(h.world) < 2.0:
			_keeps_off.speed = 0.0
			_keeps_off.world = _keeps_off.world.move_toward(to, 0.06)
	if _big_one != null and is_instance_valid(_big_one) and K.mv.get("id", "") == "spinkick":
		_big_one.life = minf(_big_one.life, h.avg_hit(0, 1.0))
	for o in foes_:
		if is_instance_valid(o) and not o.dead:
			o._cd = 1e9
			var wait: float = 1.75 + o.r + 0.95 * maxi(0, int(o.get_meta("row", 0)) - _landed)
			# (waiting his turn he only stands there; he never gets to strike: it is the hero's blows one is to see)
			if o.world.distance_to(h.world) > wait:
				o.speed = 2.4
				if o.state == "recover":
					o.state = "chase"
			else:
				o.speed = 0.0
				if o.state in ["chase", "windup", "wind", "attack"]:
					o.state = "recover"
					o._t = 1e9
	if not K.mv.is_empty() and K.R[K.mv["id"]]["strike"] != null and float(K.mv["f"]) >= float(K.R[K.mv["id"]]["strike"]["at"]) + 4.0 and _seen_ != K._plays:
		_seen_ = K._plays
		_landed += 1
	if h.first != null and h.first.shows():
		var w: String = h.first.now["name"]
		var L: Dictionary = h.first.now["L"]
		var at: int = int(L["hit"]) if L.has("hit") else 6
		if int(h.first.now["i"]) >= at and not _told.has(w) and not w.contains("_from_"):
			_told[w] = true
			print("STILL %.3f %s" % [_now(), w])


func _for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_each()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## He runs at the nearest and throws `row` ("t" a tap, "h" a hold) as soon as he is near enough; done when the last is over, all but `cut` seconds of its way home.
func _fight(row: String, talents: Array, longest := 9.0) -> void:
	h.talents = talents.duplicate()
	h.talents_changed()
	h.mana = h.max_mana
	K.r5_n = 0
	K.r5_last = ""
	var plays: int = K._plays
	var i := 0
	var t := 0.0
	while t < longest:
		_each()
		var m = _nearest_()
		var off: Vector2 = m.world - h.world if m != null else side
		h.touch_aim = {0: m.world, 1: m.world} if m != null else {}
		var near: bool = m != null and off.length() < 2.1 + m.r
		if i == 0 and not near:
			h.auto_dir = _on_screen(off)
		else:
			h.auto_dir = Vector2.ZERO
			if i < row.length() and not (h.auto_attack or h.auto_whirl) and K.queue.size() + K._waiting.size() < 1 and (K.mv.is_empty() or float(K.mv["f"]) > 8.0):
				h.auto_attack = row[i] == "t"
				h.auto_whirl = row[i] == "h"
				i += 1
		# (he takes the press himself and lets it go, brawler.gd; while the picture holds at a blow he takes none: it stays down till then, as a finger does)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.auto_attack or h.auto_whirl:
			continue
		if i >= row.length() and K.queue.is_empty() and K._waiting.is_empty() and K.mv.is_empty():
			# (a press that came as he was still in a roll or a stop is not taken: given again)
			if K._plays - plays >= row.length() or t > longest - 2.0:
				break
			print("AGAIN %.2f %s %d of %d" % [_now(), row, K._plays - plays, row.length()])
			i = row.length() - 1
	h.auto_attack = false
	h.auto_whirl = false
	h.touch_aim = {}
	print("LEFT %.2f %d" % [_now(), foes_.filter(func(o): return is_instance_valid(o) and not o.dead).size()])


## Whoever is still on his feet round him when a scene is over is struck down, a blow for each; nobody is left to stand about.
func _mops(most := 2, far := 3.4) -> void:
	for i in most:
		var m = _nearest_()
		if m == null or m.world.distance_to(h.world) > far:
			return
		_landed = 9
		await _fight("t", [], 2.5)


func _big(secs: float, talents: Array) -> void:
	h.talents = talents.duplicate()
	h.talents_changed()
	h.mana = h.max_mana
	_clear_waits()
	var m = _nearest_()
	h.aim_hold.start((m.world - h.world).normalized() if m != null else side, "test")
	var t := 0.0
	while t < secs:
		_each()
		m = _nearest_()
		if m != null:
			h.aim_hold.aim(m.world - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.aim_hold.let_go()
	await _for(1.45)
	h.aim_hold.clear()


func _roll(way: Vector2) -> void:
	h.auto_roll = h.world + way * 3.0
	h.auto_dir = _on_screen(way)
	await _for(0.5)
	h.auto_dir = Vector2.ZERO


## He runs on, that way.
func _goes(way: Vector2, secs: float) -> void:
	h.auto_dir = _on_screen(way)
	await _for(secs)
	h.auto_dir = Vector2.ZERO


## The last blow of a combo by itself (Momentum's way: brawler.gd r5_primed), as the talent has it.
func _last_(press: String, talent: String) -> void:
	h.talents = [talent]
	h.talents_changed()
	K.r5_primed = true
	await _fight(press, [talent], 4.0)


## The way on the floor that goes so on the screen.
func _w(x: float, y: float) -> Vector2:
	return Vector2(x / 64.0 + y / 32.0, y / 32.0 - x / 64.0).normalized()


## The picture is twice as near as in the game (whole dots), and who has fallen leaves the floor soon, so that he is seen.
var _close := false


func _still() -> void:
	super()
	if not _close:
		return
	h.look_zoom_want = 2.0
	for m in foes_:
		if is_instance_valid(m) and m.dead and m._dead_for > 0.9 and m._dead_for < 20.0:
			m._dead_for = m.BODY_LIES - m.BODY_FADES + 0.5


func run(main, hero, d: String) -> void:
	seed(20270101)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	who = "brawler"
	side = Vector2(0.94, -0.34).normalized()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if M._arg("spots") != "":
		h.unhurt = true
		RenderingServer.render_loop_enabled = true
		await _look_round(int(M._arg("spots")))
		M.get_tree().quit()
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	await ready(who, [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	M.loot.points = 0
	M._touch.set_process(false)
	h.unhurt = true
	h.stats["crit_chance"] = 0.0
	foes_ = []
	h.world = room
	h._place()
	h._turn(side)
	K = h.kit
	await M._wait(4.0)
	M.get_tree().process_frame.connect(_still)
	h.fx.kit.clear()
	h.fx.clear()
	h.fx.film_step = 1.0 / 30.0
	RenderingServer.render_loop_enabled = true
	seed(20270101)
	_f0 = Engine.get_process_frames()
	M._monsters.CRIER_CALLS = true
	# (who they are is read from the Ossuary's list: this floor has others)
	var others: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor4/monsters.json"))["defs"]
	for k in KINDS + [BIG]:
		if not M._monsters._defs.has(k) and others.has(k):
			M._monsters._defs[k] = others[k]
			if M._monsters.file_plain is Dictionary:
				M._monsters.file_plain[k] = true
	h.look_zoom = 2.0
	h._cam.zoom = Vector2(2, 2)
	_close = true
	_lined(_w(1, 0.5), [2], 3.6, 2.9)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, _now)
	print("FILM %.2f brawler" % _now())
	var right := _w(1, 0.0)
	var front := _w(1, 0.5)
	var left := _w(-1, 0.3)
	var away := _w(0.9, -0.5)
	# === EACH MOVE ALONE, two or three before him, a breath between
	_last_of_it = "elbow"
	await _fight("tttt", [])
	await _roll(_w(-1, -0.2))
	_lined(left, [2], 3.4, 2.4)
	_last_of_it = "spinkick"
	await _fight("hhh", [])
	_last_of_it = "big_end"
	await _goes(_w(0.2, 1), 0.35)
	_lined(right, [3], 3.6, 2.2)
	await _goes(right, 0.3)
	await _big(1.25, [])
	await _goes(_w(-0.4, -1), 0.3)
	_lined(away, [2], 3.2, 1.2)
	_last_of_it = "uppercut"
	await _last_("t", "vuppercut")
	_last_of_it = "knee"
	await _last_("h", "vjumpknee")
	_last_of_it = ""
	await _mops(2, 4.5)
	# === THE CROWD: fourteen, he goes right through them
	_lined(left, [3, 4, 4, 3], 4.0, 0.45)
	await _goes(left, 0.35)
	_landed = 9
	await _last_("h", "vleapkick")
	await _fight("tt", [])
	_lined(right, [4, 5, 4], 4.4, 0.45)
	_landed = 2
	await _goes(right, 0.35)
	await _big(1.5, ["bigkicks"])
	# --- the big one, and who comes with it
	var beside := _w(1, -0.06)
	_lined(_w(1, 0.45), [3], 3.8, 0.35)
	var big_ = _comes(BIG, h.world + beside * 4.6, 5.0, 2.0)
	_keeps_off = big_
	await _goes(beside, 0.35)
	_landed = 2
	await _fight("tttt", [], 7.0)
	_big_one = big_
	await _fight("hhh", [], 7.0)
	h.auto_dir = Vector2.ZERO
	await _for(0.7)
	print("FILM %.2f end" % _now())
	if big_ != null and is_instance_valid(big_):
		print("FILM big one: %.0f of %.0f left" % [big_.life, big_.max_life])
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
