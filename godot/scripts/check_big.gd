## THE BIG MOVES' FRAME, CHECKED (aimed.gd, aimed_move.gd; `--only=bigframe --swipeholdall=1 --shots=<dir>`), on a move made up here, as the helper of a new
## hero would write one: the one switch; a ring the thumb puts near and far; his pictures by name, and the plain roll's; a stun that breaks it and spends it; the pause
## panel without its TRY row. A line a step (BIG nn OK or WRONG).
extends "res://scripts/check_swipehold.gd"

const Aimed := preload("res://scripts/aimed.gd")


## (a charge put somewhere by the thumb, in a ring)
class Made extends "res://scripts/aimed_move.gd":
	const MOVE := {"name": "TRIAL", "kind": "charge", "mark": "ring", "place": true, "near": 1.0, "reach": 6.0, "r": [0.8, 1.0, 1.5, 2.0], "walk": 0.5, "go": 0.2}
	var log_ := []

	func stepped(k: int) -> void:
		log_.append("step%d" % k)

	func go(k: int, at: Vector2) -> void:
		log_.append(["go", k, at])

	func landed(_k: int) -> void:
		log_.append("landed")

	func ended(broken: bool) -> void:
		log_.append(["ended", broken])


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BIG %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _picture(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func start(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	T.fake_now = 100000
	Input.use_accumulated_input = false
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = false


func ready(cls: String, talents: Array = []) -> void:
	M.set_class(cls, true)
	M._kit_look()
	h.first_levels = true
	_level(10)
	_open_ground()
	h.talents = talents.duplicate()
	h.talents_changed()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	await _run(0.4)
	_clear_waits()
	h.unhurt = true


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	# (the lists named here are put into his other pictures)
	h.Painted.ON = false
	_line(SH.on and Aimed.ON and Aimed.SWIPE_HOLD_ALL, "one switch, --swipeholdall=1: the swipe is the roll, the held swipe the big move")
	M._mini.show_panel("pause")
	await M._wait(0.3)
	var rows: Array = M._mini._hits.map(func(q): return q[1])
	_line(rows.has("resume") and not rows.has("swipehold"), "the pause panel has no TRY row (%s)" % str(rows))
	await _picture("pause")
	M._mini.open = ""
	M.get_tree().paused = false
	await M._wait(0.3)
	Aimed._scripts["warlock"] = Made
	await ready("warlock")
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.3)
	_line(h.big != null and h.big.held() and h.kit.max_charges[2] == 1, "a hero's own file makes his move")
	h.aim_hold.aim(Vector2(1, 0), 0.0)
	await _run(0.6)
	var near_: float = h.big.spot().distance_to(h.world)
	h.aim_hold.aim(Vector2(1, 0), 1.0)
	var far_: float = h.big._far_wanted(h.aim_hold)
	await _run(0.5)
	_line(absf(near_ - 1.0) < 0.16 and absf(far_ - 6.0) < 0.01, "the thumb puts the ring near (%.2f) and far (%.2f)" % [near_, far_])
	await _picture("ring")
	# (his pictures by name: big_1 of his own file)
	h.arts["dungeon"]._names["big_1"] = 14
	h.arts["blaze"]._names["big_1"] = 14
	await _run(0.1)
	var p: Array = h.big.picture(h._side)
	_line(p.size() == 3 and p[0] == 14, "a list with a name is shown (%s)" % str(p.slice(0, 2)))
	h.arts["dungeon"]._names.clear()
	h.arts["blaze"]._names.clear()
	while h.big.held() and h.big.t < 2.5:
		await M.get_tree().process_frame
	h.aim_hold.let_go()
	await _run(0.5)
	var L: Array = h.big.log_
	_line(L.size() == 5 and L[3][0] == "go" and L[3][1] == 3 and str(L[4]) == "landed" and h.kit.cd[2] > 14.0 and h.kit.charges[2] == 0, "three steps, let go, landed, the wait begun (%s, %.1f)" % [str(L), h.kit.cd[2]])
	_clear_waits()
	h.big.log_ = []
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.3)
	h.held = 0.5
	await _run(0.1)
	_line(not h.big.active() and str(h.big.log_) == str([["ended", true]]) and h.kit.cd[2] > 14.0, "a stun breaks it, and spends it")
	h.held = 0.0
	h.aim_hold.clear()
	await _run(0.5)
	# (the plain roll in his own pictures, and his coming up out of it)
	h.arts["dungeon"]._names["roll"] = 14
	_clear_waits()
	h.auto_roll = h.world + Vector2(3, 0)
	var seen: Array = []
	for i in 14:
		await M.get_tree().process_frame
		if h.roll.showing():
			var lk: Array = h.roll.look(h._side)
			seen.append(lk[1] if not lk.is_empty() and lk[0] == 14 else -1)
	h.arts["dungeon"]._names.clear()
	_line(seen.size() >= 11 and seen.size() <= 14 and not seen.has(-1) and seen[-1] > seen[0], "his own roll's list, 0.30 s and 0.12 s to come up (%s)" % str(seen))
	Aimed._scripts.clear()
	print("BIG DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## `--only=biglook --swipeholdall=1 --lesson=1` [--of=<class>]: the button and the roll's mark waiting and ready, the lesson, the pause panel, on a phone.
func look(main, hero, d: String) -> void:
	await start(main, hero, d)
	var of_: String = M._arg("of") if M._arg("of") != "" else "warrior"
	await ready(of_, ["greatsword"] if of_ == "warrior" else [])
	T.on = true
	T.set_mode("auto")
	# (told before on this machine or not)
	M._hud._lesson_told = false
	await M._wait(3.0)
	await _picture("hud_lesson")
	h.auto_roll = h.world + Vector2(3, 0)
	await _run(0.5)
	await _picture("hud_roll")
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.9)
	h.aim_hold.let_go()
	await M._wait(6.0)
	await _picture("hud_wait")
	M._mini.show_panel("pause")
	await M._wait(0.3)
	await _picture("pause_phone")
	M._mini.open = ""
	M.get_tree().paused = false
	_level(3)
	await _run(0.3)
	await _picture("hud_level3")
	print("BIGLOOK DONE told %s" % str(M._hud._lesson_told))
