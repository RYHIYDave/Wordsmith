## THE HOLLOW WOOD IN AUTUMN, ITS PICTURE (`--only=autumnwood --autumnwood=1 --shots=<absolute dir> --phone=1266x585 --touch=1 --barefilm=1`; the same
## without `--autumnwood=1`: the same spot as it is today). The run through the portal is at level 9; he walks, by his own feet, past the little bridge at the wood's
## edge; four of those who live on this floor are set down near him, and come. Bare: nothing on the glass. `--at=x,y` where he is seen, `--from=x,y` where he sets out.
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
	M._touch.on = true
	NewFloor.on = true
	var tag := "wood" if Places.AUTUMN_WOOD else "today"
	M.portal = {"level": 9, "card": "pinewood", "deck": [], "last": "pinewood"}
	M.visit_keep = {"place": "floor9", "seed": 4242, "layout": "floor9"}
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	if M.sight != null and M._arg("sight") != "1":
		M.sight.see_all()
	print("AUTUMNWOOD %s: %s, level %s; %s" % [tag, M.look.place if M.look != null else "?", M.portal.get("level"), M.prison_anew.get_script().resource_path.get_file() if M.prison_anew != null else "today's look"])
	var at := _xy("at", Vector2(65.0, 47.6))
	var from := _xy("from", at + Vector2(-1.9, 1.9))
	var kinds := {}
	for m in M._monsters.list:
		if is_instance_valid(m):
			kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
	print("AUTUMNWOOD who lives here: %s" % kinds)
	# (nobody about but four, one of each of those who live here where there are so many)
	var four: Array = []
	var had := {}
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not had.has(m.kind) and four.size() < 4 and m.kind != "deer":
			had[m.kind] = true
			four.append(m)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and not four.has(m):
			M._monsters.take_off(m)
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	_h.world = from
	_h._turn((at - from).normalized())
	_h._place()
	_bare()
	await M._wait(1.6)
	var about := [Vector2(3.6, -0.8), Vector2(-0.4, 3.4), Vector2(3.2, 2.6), Vector2(-3.4, 0.2)]
	for i in four.size():
		var m = four[i]
		m.world = M._free_near(at + about[i])
		m.face = (at - m.world).normalized()
		m.state = "sleep"
		m._place()
		print("AUTUMNWOOD   %s at %s" % [m.kind, m.world])
	for i in 6:
		_calm()
		await M.get_tree().process_frame
	_go(_screen(at - from))
	var n := 0
	for i in 60:
		await RenderingServer.frame_post_draw
		_bare()
		if i % 4 == 3:
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%02d.png" % [_dir, tag, n])
			if n == 8:
				print("AUTUMNWOOD he is at %s; %d draws a frame; %s" % [_h.world, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), M.prison_anew.held() if M.prison_anew != null else ""])
			n += 1
	_go(Vector2.ZERO)
	print("AUTUMNWOOD DONE %s, %d pictures" % [tag, n])


func _xy(name: String, else_at: Vector2) -> Vector2:
	var s: String = _m._arg(name)
	return Vector2(float(s.get_slice(",", 0)), float(s.get_slice(",", 1))) if s != "" else else_at
