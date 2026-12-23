## THE WARPED WORDSMITH'S ENTRANCE, STEP ONE: ITS FIVE STILLS IN HIS OWN ARENA, THE HERO THERE (ws_entrance_stage.gd). Pictures only.
##   --only=wsposes --shots=<dir> --phone=1266x585 --touch=1 [--wsword=power]
extends RefCounted

const Stage := preload("res://scripts/ws_entrance_stage.gd")


func run(main, hero, dir: String) -> void:
	hero.unhurt = true
	await main._wait(0.6)
	hero.loadout.set_level(20, true)
	var word: String = main._arg("wsword") if main._arg("wsword") != "" else "power"
	print("WSPOSES: %s set on his Tap: '%s'" % [word, hero.loadout.put(0, "front", word)])
	main.open_endless(20)
	main.final_open = true
	main.go_final()
	await main._wait(1.6)
	var b = null
	for x in main._monsters.list:
		if is_instance_valid(x) and x.kind == "wsboss":
			b = x
	if b == null:
		print("WSPOSES: he is not there")
		return
	main.arena.set_process(false)
	main._hud.floor_card = {}
	var s := Stage.new()
	s.m = b
	s.hero = hero
	s.main = main
	s.rows = Stage.rows_of(Stage.word_of(hero))
	main._monsters.add_child(s)
	var bars := CanvasLayer.new()
	bars.layer = 20
	var V: Vector2 = main.get_viewport().get_visible_rect().size
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.size = Vector2(V.x, roundf(V.y * 0.09))
		r.position = Vector2(0, 0 if i == 0 else V.y - r.size.y)
		bars.add_child(r)
	main.add_child(bars)
	if main._mini != null:
		main._mini.visible = false
	main._hud.card_only = true
	hero.held = 99.0
	hero.face = (b.world - hero.world).normalized()
	var only: String = main._arg("wsstill")
	var k := 0
	for name in ["work", "reach", "third", "brand", "stamp"]:
		k += 1
		if only != "" and only != name:
			continue
		hero.visible = true
		for n in _rings(main):
			n.visible = false
		s.show_still(name)
		if name == "stamp":
			main.boss_card("The Warped Wordsmith", 3.0)
			main._hud.card["at"] = 0.8
			main._hud.card["t"] = 1.0
		for i in 10:
			hero.held = 1.0
			hero.lean = s.cam_at - hero.position - Vector2(0, -24)
			hero._cam.zoom = Vector2.ONE * s.cam_zoom
			main._hud.card_only = true
			main._hud.queue_redraw()
			await main.get_tree().process_frame
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png("%s/ws_%d_%s.png" % [dir, k, name])
	print("WSPOSES: %d stills" % k)


## (the dotted ring under a boss: the scene itself will say `no_ring`)
func _rings(main) -> Array:
	return main.find_children("*", "", true, false).filter(func(n): return n.get_script() != null and str(n.get_script().resource_path).ends_with("/shadows.gd"))
