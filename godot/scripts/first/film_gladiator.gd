## THE GLADIATOR, WHOLE (`--only=gladwhole --heroesfirst=1 --shots=<dir>`, with --write-movie; tools/first/gladiator_film.sh): every move of his once or twice in a true fight, sword and shield first, then two
## swords; he is never still but where he plays to the crowd. No buttons, no numbers, nothing written. FILM <second> <what> is told on the log.
##   --floor=  --spot=x,y  --kinds=skeleton,..  --large=golem   --spots=<n>: no film, the n best free places pictured   --stills=1: besides, one picture of each move at its strongest, <shots>/<move>.png
extends "res://scripts/film_gladiator_two.gd"

## [how far, how far round from the way they come (degrees), how near he comes at last, how many plain blows he stands]
const COMING := [[4.0, -10.0, 1.75, 0.9], [4.9, 24.0, 1.8, 0.9], [5.6, -34.0, 1.85, 0.9], [6.3, 8.0, 1.85, 0.9], [7.0, 44.0, 1.9, 0.9], [7.6, -20.0, 1.9, 0.9], [8.3, 26.0, 1.9, 0.9], [9.0, -44.0, 1.95, 0.9]]
const CLOSING := [[3.2, 14.0, 1.75, 1.9], [3.4, 60.0, 1.8, 1.9], [3.4, -52.0, 1.8, 1.9], [3.7, 108.0, 1.8, 1.9], [3.8, 156.0, 1.85, 1.9], [4.0, -140.0, 1.85, 1.9], [4.1, -96.0, 1.85, 1.9]]
const APART := [[4.4, -52.0, 3.2, 0.9], [5.0, -24.0, 3.6, 0.9], [5.0, 4.0, 3.6, 0.9], [5.2, 34.0, 3.7, 0.9], [4.8, 64.0, 3.4, 0.9], [6.8, 50.0, 5.4, 0.9], [7.0, 20.0, 5.6, 0.9], [7.0, -10.0, 5.6, 0.9], [6.8, -38.0, 5.4, 0.9]]
## (two swords: eight all round him, so that he is now here, now there, each of his cuts from another side)
const ROUND := [[3.9, 10.0, 3.1, 0.9], [4.3, 55.0, 3.5, 0.9], [4.0, 100.0, 3.2, 0.9], [4.4, 146.0, 3.6, 0.9], [4.0, -170.0, 3.2, 0.9], [4.3, -124.0, 3.5, 0.9], [3.9, -80.0, 3.1, 0.9], [4.4, -34.0, 3.6, 0.9]]
const STILLS := {"tap1": 5, "tap2": 8, "tap3": 5, "tap4": 8, "hold": 7, "big_3": 0, "big_go": 7, "big_end": 6, "roll": 4, "cut_a": 3, "cut_b": 3, "cut_c": 4}
var _taken := {}
var _way := "shield"


## (`up`: they come up out of the floor within so many seconds, as they do in the game, never out of nothing)
func _comes(how: Array, pace: float, kind := "", up := 0.0, mid := Vector2.INF) -> void:
	_pace = pace
	for q in how:
		var n := foes_.size()
		var was := _kinds
		if kind != "":
			_kinds = [kind]
		_call((h.world if mid == Vector2.INF else mid) + side.rotated(deg_to_rad(float(q[1]))) * float(q[0]), pace)
		_kinds = was
		if foes_.size() > n:
			var m = foes_[-1]
			_ends[m] = float(q[2])
			m.max_life = maxf(1.0, _one() * float(q[3]))
			m.life = m.max_life
			if up > 0.0:
				m.arrive(0.03 * (foes_.size() % 5), up)


func _screen(v: Vector2) -> Vector2:
	return Vector2(v.x - v.y, (v.x + v.y) * 0.5).normalized()


func _dress(way: String) -> void:
	_way = way
	Arms.arm(M.loot, way)
	M.loot.derive()
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
	h.talents = []
	h.talents_changed()
	h.arm()


## (each picture) A still of each move as it is at its strongest, once for each of his ways; what he is shown in told when it changes.
var _said := ""
func _look() -> void:
	if h.first == null or h.first.now.is_empty():
		return
	var n: String = h.first.now["name"]
	if n != _said:
		_said = n
		print("SHOWN %s %s" % [_way, n])
	var k := "%s_%s" % [_way, n]
	if M._arg("stills") == "1" and STILLS.has(n) and int(h.first.now["i"]) >= int(STILLS[n]) and not _taken.has(k):
		_taken[k] = true
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, k])


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["skeleton"]
	_all_off()
	if M._arg("side") != "":
		side = Vector2.from_angle(deg_to_rad(float(M._arg("side"))))
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	# (they come up at him from the front left: he is seen from there himself)
	if M._arg("side") == "":
		side = Vector2(-0.34, 0.94)
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	who = "gladiator"
	await ready("gladiator", [])
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	await M._wait(2.0)
	M.get_tree().process_frame.connect(_still)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	M.get_tree().process_frame.connect(_keep_apart)
	M.get_tree().process_frame.connect(_look)
	M._touch.set_process(false)
	h.unhurt = true
	h.fx.film_step = 1.0 / 30.0
	seed(77)
	var large: String = M._arg("large") if M._arg("large") != "" else "golem"
	var f0 := Engine.get_process_frames()
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	var told := func(s: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	for way in (["shield", "two"] if M._arg("way") == "" else [M._arg("way")]):
		black.visible = true
		_all_off()
		h.big.stop()
		h.kit._clear_own()
		h.fx.kit.clear()
		h.fx.clear()
		_dress(way)
		h.kit.favour = 0.0
		one_by_one = true
		h.world = room - side * 3.0 + (Vector2(1.6, -1.6) if way == "two" else Vector2.ZERO)
		h._place()
		h._turn(side)
		await M._wait(0.6)
		_comes(COMING, 2.2)
		if way == "shield":
			_comes([[6.2, -58.0, 2.3, 7.0]], 1.3, large)
		await M._wait(0.1)
		black.visible = false
		told.call("begins" if not _taken.has("film") else way)
		_taken["film"] = true
		# --- he runs in, and the chain
		await _play(0.8, func(_t: float) -> void: h.auto_dir = _screen(side))
		h.auto_dir = Vector2.ZERO
		told.call(way + " taps")
		# (and before the last of them he has the next come up, round the place he will roll to)
		var on_to := [h.world]
		await _strikes(5.6 if way == "shield" else 3.3, 4.7 if way == "shield" else 2.4, func() -> void:
			on_to[0] = h.world + side.orthogonal() * 2.6
			_comes(CLOSING, 2.8, "", 0.6, on_to[0]))
		_clear_waits()
		one_by_one = false
		# --- a roll through them, and they close in round him: SHOWSTOPPER
		told.call(way + " roll")
		h.auto_roll = on_to[0]
		await _play(0.75)
		for m in foes_:
			if is_instance_valid(m) and not m.dead:
				m.life = minf(m.life, _one() * 1.9)
		h.kit.favour = h.kit.full_at()
		told.call(way + " finish")
		# (while he still has his arms out the next ones come up)
		var next := [false]
		await _play(1.75, func(t: float) -> void:
			if t < 0.05:
				_to_near()
			h.auto_whirl = t < 0.1
			if t > 1.2 and not next[0]:
				next[0] = true
				_comes(APART if way == "shield" else ROUND, 1.2, "", 0.7))
		h.auto_whirl = false
		_clear_waits()
		# --- on again, and the great one
		await _play(0.5, func(_t: float) -> void: h.auto_dir = _screen(side) * 0.8)
		h.auto_dir = Vector2.ZERO
		told.call(way + " big")
		h.aim_hold.start(side, "test")
		await _play(1.75 if way == "shield" else 2.6, func(_t: float) -> void:
			var mid := _middle()
			if h.big.held() and mid.distance_to(h.world) > 0.3:
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		told.call(way + " let go")
		if way == "shield":
			await _play(0.75)
			# (he walks off, as if it were nothing, and it comes home to his hand)
			await _play(0.7, func(_t: float) -> void: h.auto_dir = _screen(side.orthogonal()))
			h.auto_dir = Vector2.ZERO
			await _play(0.25)
			# (and on he goes, into those who are left)
			await _strikes(2.3, 99.0, Callable())
		else:
			await _play(3.5)
		print("HITS ", h.kit.last_big)
		told.call(way + " over")
	told.call("ends")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
