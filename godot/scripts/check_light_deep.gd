## THE LIGHT OF A PLACE, LOOKED AT FROM MANY SPOTS IN ONE RUN (`--only=lightdeep --floor=4 [--laying=floor4v4_n1] --at=x,y;x,y --shots=<dir>
## --phone=1266x585 --touch=1 [--tag=old]`): nobody about but the boss, asleep; no HUD. At each spot a picture, and at the end the most draw calls
## and what a frame takes (nothing but the place: his feet stand still).
extends "res://scripts/check_all_places.gd"


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	hero.walked = 500.0
	M.loot.taught = true
	M._touch.on = true
	# (`--laying=mooring`, 23, on floor 3; `--laying=trollcity`, 21, on floor 9: laid by their own switches)
	var own: bool = M._arg("laying") in ["mooring", "trollcity"]
	NewFloor.on = not own
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = M._arg("intro") != ""
	# (`--live=1` with WS_LEVEL, WS_CARD, WS_LAYING told: the floor as the portal's run lays it, its own boss in his own hall)
	var live: bool = M._arg("live") == "1"
	var f := int(M._arg("floor"))
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LOOK[f][0]
	if live:
		M.set_class("warrior", true)
		load("res://scripts/save.gd").restore_run(M, M.trial_run("warrior", f))
		M.loot.derive()
		lay = OS.get_environment("WS_LAYING")
	elif not own:
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	hero = M.hero
	_h = hero
	hero.unhurt = true
	if M.sight != null:
		M.sight.see_all()
	var most := 0
	var took: Array = []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	# (`--intro=x,y`: he walks in there and the boss's entrance plays: a picture every second for thirteen)
	if M._arg("intro") != "":
		hero.world = M._free_near(Vector2(float(M._arg("intro").get_slice(",", 0)), float(M._arg("intro").get_slice(",", 1))))
		hero._place()
		for i in 13:
			await M._wait(1.0)
			await _keep("%s_intro_%02d" % [lay, i])
	for q in M._arg("at").split(";", false):
		var at := Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
		hero.world = M._free_near(at)
		hero.face = Vector2(1, 0)
		hero._place()
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.state = "sleep"
		await M._wait(1.6)
		_calm()
		_bare()
		await _keep("%s_%s_%s" % [lay, q.replace(",", "_"), M._arg("tag") if M._arg("tag") != "" else "new"])
		var t0 := Time.get_ticks_usec()
		for i in 20:
			await RenderingServer.frame_post_draw
		took.append((Time.get_ticks_usec() - t0) / 20000.0)
		most = maxi(most, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))
	took.sort()
	print("LIGHT DEEP DONE floor %d %s: %d spots, most draw calls %d, a frame %.1f ms (the middle one), %s" % [f, lay, took.size(), most, took[took.size() / 2], M.prison_anew.held() if M.prison_anew != null else ""])
