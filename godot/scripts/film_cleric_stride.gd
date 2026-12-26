## THE CLERIC RUNS (`--only=stridefilm --shots=<dir>`, with --write-movie; tools/cleric_stride_film.sh makes it): through a level of the game as it is, bare (no buttons, no names, no
## map): she stands, runs four ways, stops, runs the four others, stops. `--floor=floor13`; `--every=<n>`: a picture every n. STRIDE <second> <what> is told on the log.
extends "res://scripts/film_nun.gd"

const LEG := 0.85
const HER_PACE := 4.6
## Which way after which, in eighths of a turn from the floor's x (so all eight, a round, broken in the middle).
const WAYS := [7, 0, 1, 2, -1, 3, 4, 5, 6, -1]


func _still() -> void:
	super()
	h.lean = Vector2.ZERO
	h.touch_aim = {}


## A place from which the whole round is free floor, two thirds of a tile to every side, and as few things near it as may be.
func _round_at() -> Vector2:
	var pts: Array = []
	var p := Vector2.ZERO
	for w in WAYS:
		if w < 0:
			continue
		for i in 8:
			p += Vector2.RIGHT.rotated(w * PI / 4.0) * LEG * HER_PACE / 8.0
			pts.append(p)
	var best := Vector2.INF
	var most := -1e9
	for y in range(3, M.map.h - 3):
		for x in range(3, M.map.w - 3):
			var at := Vector2(x + 0.5, y + 0.5)
			var s := 0.0
			for q in pts:
				for o in [Vector2.ZERO, Vector2(0.7, 0), Vector2(-0.7, 0), Vector2(0, 0.7), Vector2(0, -0.7)]:
					var r: Vector2 = at + q + o
					if not M.map.open_at(floori(r.x), floori(r.y)):
						s -= 5.0
			if s < most:
				continue
			for pr in M.map.props:
				var a := Vector2(float(pr["x"]), float(pr["y"]))
				for q in pts:
					if a.distance_to(at + q) < 1.0:
						s -= 3.0
			if s > most:
				most = s
				best = at
	print("ROUND from %s, %.0f" % [best, most])
	return best


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	NewFloor.on = false
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor13", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M._hud.lesson_t = -1.0
	Hud_.filmed = true
	_gone_all()
	who = "cleric"
	await ready("cleric", [])
	M._kit_look()
	h.unhurt = true
	M._touch.set_process(false)
	h.world = _round_at()
	h._place()
	h._turn(Vector2.RIGHT.rotated(7 * PI / 4.0))
	M.get_tree().process_frame.connect(_still)
	await M._wait(3.0)
	_gone_all()
	var f0 := Engine.get_process_frames()
	var tell := func(s: String) -> void: print("STRIDE %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, s])
	tell.call("stands")
	await _play(0.7)
	for w in WAYS:
		if w < 0:
			h.auto_dir = Vector2.ZERO
			tell.call("stops at %s" % h.world)
			await _play(0.7)
			continue
		var from: Vector2 = h.world
		h.auto_dir = Vector2.RIGHT.rotated(w * PI / 4.0)
		tell.call("runs %d" % w)
		await _play(LEG)
		print("  went %.2f tiles in %.2f s, %s" % [from.distance_to(h.world), LEG, h.kit._shown])
	h.auto_dir = Vector2.ZERO
	tell.call("end")
	M.get_tree().process_frame.disconnect(_still)
