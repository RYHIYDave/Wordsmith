## THE BRAWLER WHOLE, FILMED IN A TRUE FIGHT (`--only=firstfilmown --of=brawler --heroesfirst=1` with --write-movie; tools/first/brawler_whole.sh makes the film and a still of each move): every move of his once or
## twice, packs from every side and one big enemy, he never at rest; nothing on the glass. Told: FILM <second> <what>, STILL <second> <move> as each blow lands.
extends "res://scripts/first/film_first.gd"

const KINDS := ["skeleton", "cultist", "skeleton", "dagger", "skeleton", "cultist"]
var K
var _f0 := 0
var _told := {}


func _now() -> float:
	return (Engine.get_process_frames() - _f0) / 30.0


## A pack before him, that way, so far off: it comes at him.
func _pack(way: Vector2, far: float, many: int, life: float, pace := 1.5) -> void:
	var across := way.orthogonal()
	for i in many:
		var m = _comes(KINDS[_n % KINDS.size()], h.world + way * (far + 0.55 * (i / 3)) + across * ([0.0, 0.8, -0.8][i % 3] + 0.25 * (i % 2)), life, pace + 0.1 * (i % 3))
		if m != null:
			m.state = "chase"


func _nearest_():
	var best = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


## (each picture) They stand up to him a pace off and do not run through him; each move of his is told as it lands.
func _each() -> void:
	for o in foes_:
		if is_instance_valid(o) and not o.dead:
			o._cd = 1e9
			var off: float = o.world.distance_to(h.world)
			if off < 0.9 + o.r:
				o.speed = 0.0
			elif o.speed == 0.0:
				o.speed = 1.2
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
	K.r5_n = 0
	K.r5_last = ""
	var i := 0
	var t := 0.0
	while t < longest:
		_each()
		var m = _nearest_()
		var off: Vector2 = m.world - h.world if m != null else side
		h.touch_aim = {0: m.world, 1: m.world} if m != null else {}
		var near: bool = m != null and off.length() < 1.75
		if i == 0 and not near:
			h.auto_dir = _on_screen(off)
		else:
			h.auto_dir = Vector2.ZERO
			if i < row.length() and K.queue.size() + K._waiting.size() < 1 and (K.mv.is_empty() or float(K.mv["f"]) > 8.0):
				h.auto_attack = row[i] == "t"
				h.auto_whirl = row[i] == "h"
				i += 1
		await M.get_tree().process_frame
		h.auto_attack = false
		h.auto_whirl = false
		t += M.get_process_delta_time()
		if i >= row.length() and K.queue.is_empty() and K._waiting.is_empty() and K.mv.is_empty():
			break
	h.touch_aim = {}


func _big(secs: float, talents: Array) -> void:
	h.talents = talents.duplicate()
	h.talents_changed()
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
	await _for(1.35)
	h.aim_hold.clear()


func _roll(way: Vector2) -> void:
	h.auto_roll = h.world + way * 3.0
	h.auto_dir = _on_screen(way)
	await _for(0.42)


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
	var E := Vector2(1, 0)
	var Sw := Vector2(0, 1)
	_pack(E, 5.2, 5, 2.0)
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, _now)
	print("FILM %.2f brawler" % _now())
	# --- the tap, all four
	await _fight("tttt", [])
	_pack(Sw, 5.0, 6, 2.2)
	await _roll(Sw)
	# --- the hold, all three
	await _fight("hhh", [])
	_pack(-E, 5.4, 6, 2.6)
	_pack(-E + Sw * 0.6, 6.4, 3, 2.0)
	h.auto_dir = _on_screen(-E)
	await _for(0.7)
	h.auto_dir = Vector2.ZERO
	# --- the wall of fists
	await _big(2.1, [])
	_pack(-Sw, 5.0, 6, 2.4)
	h.auto_dir = _on_screen(-Sw)
	await _for(0.5)
	# --- into them with the side kick; the knee
	await _fight("hhh", ["vleapkick"])
	_pack(E, 4.6, 5, 2.4)
	await _fight("tth", ["vjumpknee"])
	_pack(E, 4.8, 7, 2.2)
	h.auto_dir = _on_screen(E)
	await _for(0.5)
	h.auto_dir = Vector2.ZERO
	# --- one leg that never comes down
	await _big(1.9, ["bigkicks"])
	# --- the big one
	for o in foes_:
		if is_instance_valid(o) and not o.dead:
			o.life = minf(o.life, h.avg_hit(0, 0.5))
	var big_ = _comes("golem", h.world + Sw * 5.0, 5.2, 1.3)
	_pack(Sw, 6.2, 3, 1.0)
	h.auto_dir = _on_screen(Sw)
	await _for(0.5)
	await _fight("tttt", ["vuppercut"])
	await _fight("htt", [], 6.0)
	h.auto_dir = Vector2.ZERO
	await _for(1.6)
	print("FILM %.2f end" % _now())
	if big_ != null and is_instance_valid(big_):
		print("FILM big one: %.0f of %.0f left" % [big_.life, big_.max_life])
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
