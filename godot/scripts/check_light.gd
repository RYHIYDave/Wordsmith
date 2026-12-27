## THE LIGHT OF A LEVEL, LOOKED AT (`--only=lightlook --floor=14 --spots=hall:45,174;ward:44,61 --shots=<dir> --phone=1266x585 --touch=1`): bare pictures from each
## place, nobody near him, with how many draw calls each took. A third number after a place: so many seconds waited there first (a boss's scene gone by).
## `--noboss=1`: his hall without him; `--empty=1`: nobody there but him and the boss; `--asleep=1`: as one comes in, nothing begun; `--broke=4 --after=0.2`: so many of her glasses broken (two each), and so long ago; `--fell=20`: she is struck down, and so many seconds have gone by. `--clock=1`: how long a frame takes there too, over three seconds (`--secs=`: so many).
extends "res://scripts/check_all_places.gd"


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	hero.walked = 500.0
	M.loot.taught = true
	if M.quest610 != null:
		M.quest610.roll_taught = true
	NewFloor.on = true
	var f := int(M._arg("floor"))
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LOOK[f][0]
	if f == Places.LAST:
		await M.go_to("final", "start")
	else:
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
		await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	if M._arg("noboss") == "1":
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and m.boss:
				M._monsters.list.erase(m)
				m.queue_free()
	if M._arg("empty") == "1":
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				M._monsters.list.erase(m)
				m.queue_free()
	if M._arg("asleep") == "1" and M._doors != null:
		M._doors.set_process(false)
	for s in str(M._arg("spots")).split(";", false):
		var name := s.get_slice(":", 0)
		var p := s.get_slice(":", 1)
		_h.world = M._free_near(Vector2(float(p.get_slice(",", 0)), float(p.get_slice(",", 1))))
		_h.face = Vector2(1, 0)
		_h._place()
		_send_off(12.0)
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
		# (nothing is drawn while it only waits; needs --fixed-fps)
		RenderingServer.render_loop_enabled = false
		await M._wait(1.2 + float(p.get_slice(",", 2) if p.get_slice_count(",") > 2 else 0.0))
		RenderingServer.render_loop_enabled = true
		if M._arg("broke") != "":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.kind == "gqueen":
					load("res://scripts/act3/gqueen.gd").hall_of(m)["broke"] = int(M._arg("broke"))
		await M._wait(0.4 if M._arg("broke") == "" else (float(M._arg("after")) if M._arg("after") != "" else 1.0))
		if M._arg("fell") != "":
			for m in M._monsters.list:
				if is_instance_valid(m) and m.boss and not m.dead:
					m.hurt(9999999.0)
			await M._wait(float(M._arg("fell")))
			_h.world = Vector2(float(p.get_slice(",", 0)), float(p.get_slice(",", 1)))
			_h._place()
			for n in M.get_tree().root.find_children("*", "", true, false):
				if n is CanvasItem and n.get_script() != null and str(n.get_script().resource_path).ends_with("exit_names.gd"):
					n.visible = false
			await M._wait(0.5)
		_calm()
		_bare()
		await _keep("%02d_%s" % [f, name])
		var line := "LIGHT %d %s at %s: %d draw calls" % [f, name, _h.world, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))]
		if M._arg("clock") == "1":
			var t0 := Time.get_ticks_usec()
			var n0 := Engine.get_frames_drawn()
			await M._wait(float(M._arg("secs")) if M._arg("secs") != "" else 3.0)
			line += ", %.1f ms a frame" % ((Time.get_ticks_usec() - t0) / 1000.0 / maxf(1.0, Engine.get_frames_drawn() - n0))
		print(line)
	print("LIGHT DONE floor %d; %s" % [f, M.prison_anew.held() if M.prison_anew != null else ""])
