## THE OASIS TOWN'S PICTURES (`--only=oasis --oasis=1 --place=oasis --shots=<dir> --phone=1266x585 --touch=1`): the hero and the game's
## own monsters, standing in for the horde, in each of its places as the phone shows them: street, pool, bazaar, square, djinn.
extends RefCounted


func run(main, hero, dir: String) -> void:
	var T = main.oasis
	if T == null:
		print("OASIS WRONG: the switch is off (--oasis=1 --place=oasis)")
		return
	main.loot.taught = true
	hero.walked = 9999.0
	for m in main._monsters.list:
		m.set_meta("spot", m.world)
		m.held_in = true
	hero.world = Vector2(6, 50)
	hero.home = hero.world
	await main._wait(6.0)
	for k in T.land["places"]:
		if k == "arena":
			continue # (the djinn's own, laid only with him: check_djinn.gd)
		var P: Dictionary = T.land["places"][k]
		var at := Vector2(P["at"][0], P["at"][1])
		hero.world = at
		hero.home = at
		var here := 0
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead:
				var mine: bool = (m.get_meta("spot") as Vector2).distance_to(at) < 24.0
				m.held_in = not mine
				m.world = m.get_meta("spot")
				here += 1 if mine else 0
		await main._wait(0.45)
		hero.life = hero.max_life
		await RenderingServer.frame_post_draw
		main.get_viewport().get_texture().get_image().save_png(dir + "/" + k + ".png")
		var seen := RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)
		print("OASIS %s: %d monsters, %d draw calls" % [k, here, seen])
	print("OASIS DONE")
