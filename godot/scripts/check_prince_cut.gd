## THE PRINCE'S ENTRANCE CUT SHORT (boss_cines/prince.gd). `--only=princecut --princeintro=1 --shots=<ABS dir> --phone=<w>x<h> --touch=1`:
## floor 17, the hero by the door, the scene begun; as the mask covers the screen (its picture kept, mask.png), the hero falls; then
## again, and the Prince falls; then again, whole. Each time: the mask off the screen at once, nothing of the scene on the floor, his
## fight's own pictures his, and the clock's own chimes (act3/masque.gd) held off through it and going again after. Lines PRINCECUT ...
extends RefCounted

const S := preload("res://scripts/boss_cines/prince.gd")
const Cine := preload("res://scripts/boss_cine.gd")

var M
var h
var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	wrong += 0 if ok else 1
	print("PRINCECUT %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.stays_down = true
	Cine.BOSS_INTROS = true
	for how in ["the hero falls", "he falls", "whole"]:
		Cine.again.clear()
		if not h.alive:
			h.alive = true
			h.life = h.max_life
		await M.go_to("floor1", "down")
		await M.go_to("floor17", "down")
		await M._wait(0.6)
		h.alive = true
		h.life = h.max_life
		h.unhurt = true
		var b = M._d_boss()
		var own = S.scene_of(b).own_art if S.scene_of(b) != null else null
		_ok(own != null and b.cine != null and b.cine.waiting and b.world == S.SPOT, "%s: he waltzes as the floor is laid, before the hero is near (%s)" % [how, b.world])
		h.world = Vector2(115.6, 30.0)
		var chimes: float = M.masque._next
		var sc = S.scene_of(b)
		var over = null
		var had := false
		var t := 0.0
		var on_palm := 0
		var under := 0
		var slow := 0.0
		var slow_at := 0.0
		var last := Time.get_ticks_usec()
		while t < 14.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if b.cine == null:
				break
			# (the longest a frame of the scene took, and when: what is read as it is wanted would halt it)
			var now := Time.get_ticks_usec()
			if not b.cine.waiting and (now - last) / 1000.0 > slow and not had:
				slow = (now - last) / 1000.0
				slow_at = b.cine.t
			if not b.cine.waiting and (now - last) > 140000:
				print("PRINCECUT    %s: %.0f ms at %.2f s" % [how, (now - last) / 1000.0, b.cine.t])
			last = now
			# (his line never over the mask on his palm)
			if not b.cine.waiting and is_instance_valid(sc) and sc.palm(b.cine.t) != Vector2.INF:
				var lb: Rect2 = Cine.line_box(b)
				if lb.size != Vector2.ZERO:
					on_palm += 1
					if lb.intersects(Rect2(sc.at + sc.palm(b.cine.t) - Vector2(8, 9), Vector2(16, 18))):
						under += 1
						print("PRINCECUT    %s: over it at %.2f s (palm %s, his line's end %s)" % [how, b.cine.t, sc.palm(b.cine.t), lb.end - sc.at])
			if not b.cine.waiting and b.cine.t > 0.0:
				M.masque._next = 0.0
			if b.cine.t > S.OVER_US + 1.0 and not had:
				had = true
				over = sc._over
				await M._snap("%s/mask.png" % dir)
				var V: Vector2 = M.get_viewport().get_visible_rect().size
				var w: Rect2 = Rect2(sc._whole.position + sc._whole.offset * sc._whole.scale, sc._whole.texture.get_size() * sc._whole.scale)
				_ok(w.encloses(Rect2(Vector2.ZERO, V)), "%s: from inside, the mask covers the whole screen (%s of %s)" % [how, w, V])
				_ok(not M.masque.is_processing(), "%s: the clock's own chimes held off" % how)
				if how == "the hero falls":
					h.unhurt = false
					h.life = 0.0
					h._fall()
				elif how == "he falls":
					b.dead = true
				if how != "whole":
					break
		_ok(on_palm > 0 and under == 0, "%s: his line up in %d frames with the mask on his palm, over it in %d" % [how, on_palm, under])
		print("PRINCECUT    %s: the longest frame before the mask is over us %.0f ms, at %.2f s" % [how, slow, slow_at])
		for i in 3:
			await M.get_tree().process_frame
		print("PRINCECUT    %s: paused %s, speed %.2f, his cine %s" % [how, M.get_tree().paused, Engine.time_scale, b.cine])
		_ok(had and not is_instance_valid(over), "%s: the mask off the screen three frames on" % how)
		_ok(not is_instance_valid(sc) and not b.has_meta("prince_scene"), "%s: nothing of the scene left" % how)
		_ok(b.art == own, "%s: his fight's own pictures his again" % how)
		_ok(M.masque.is_processing(), "%s: the clock goes by itself again" % how)
		M.masque._next = chimes
	print("PRINCECUT DONE: %d, %d WRONG" % [n, wrong])
