## THE TOWN AS IT IS TODAY, seen from where the new one is shown (tools/town_look.ts): `--only=townanew --shots=<dir> --phone=1266x585 --touch=1`: the prison town
## by night, the ring lit, the hero at (12.9, 11.8), without the screen's own buttons and words: <dir>/town_today.png.
extends RefCounted


func run(M, hero, dir: String) -> void:
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	await M.go_to("town", "gate")
	hero.world = Vector2(12.9, 11.8)
	hero.home = hero.world
	hero.face = Vector2(0.7071, 0.7071)
	hero._place()
	await M._wait(2.5)
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = false
	if M.town._names != null:
		M.town._names.visible = false
	# (the task's sign over a giver's head, the thumb's ring)
	if M.quest610 != null:
		M.quest610._marks.modulate.a = 0.0
	if M._touch != null:
		M._touch.modulate.a = 0.0
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/town_today.png")
	print("TOWNANEW DONE")
