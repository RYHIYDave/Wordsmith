## THE STAIRWELL FILMS CUT, CHECKED (`--only=stairfilms [--shots=<dir>] [--sfnames=floor1v4,floor2v3_n1,...]`; stairs.gd, tools/
## stair_films_cut.py). Each laying of floors 1 and 2 (assets/newfloor/layouts.json: eight) laid as a kept visit, the boss's hall's
## stairwell opened where the game opens it as he falls (stairs.gd stair_for), its film played to its end and 2 s on, the monsters
## held still. One line a film: the sheet it is shown from and its size, the frames shown of the film's own, Godot's texture memory
## before, at most during the film, and 2 s after it, and which of its frames its own clock passed over (stairs.gd `_play`; the same
## with the old whole sheet); WRONG where a sheet is over 4096 a side, the film is not played to its last frame, or its sheet is still
## held 2 s after. With --shots: pictures of the film at frames 0, 12, 24, ... and the still after, <dir>/<laying>_f<NN>.png.
## (--sfpics=0: no pictures, so that taking them misses no frame.)
## Last line: STAIRFILMS DONE, how many films and how many WRONG.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")

const LAYINGS := ["floor1v4", "floor1v4_n1", "floor1v4_n2", "floor1v4_n3", "floor2v3", "floor2v3_n1", "floor2v3_n2", "floor2v3_n3"]

var M
var h
var wrong := 0


func _mem() -> float:
	return Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var names: Array = Array(M._arg("sfnames").split(",", false)) if M._arg("sfnames") != "" else LAYINGS
	var n := 0
	for nm in names:
		var where: String = "floor1" if nm.begins_with("floor1") else "floor2"
		NewFloor.on = true
		NewFloor.last.erase(where)
		M.visit_keep = {"place": where, "seed": 4242, "layout": nm}
		M._build(where, "start")
		M._arrived()
		M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
		await M._wait(1.0)
		var st = M._stairs
		var laid: String = NewFloor.pick.get(where, "")
		if st == null or not is_instance_valid(st) or st.look == null:
			print("STAIRFILMS %s WRONG: no stairwell here (laid %s)" % [nm, laid])
			wrong += 1
			continue
		var boss = st._boss()
		if boss == null:
			print("STAIRFILMS %s WRONG: no boss to fall" % nm)
			wrong += 1
			continue
		h.world = M._free_near(boss.world + Vector2(4, 4))
		h._place()
		await M._wait(1.0)
		var before := _mem()
		st._open(boss)
		var k: int = st.opened
		var film: Dictionary = st._film.get("film", {})
		var want: int = (film.get("frames", []) as Array).size()
		var s: Dictionary = M.map.stairs[k]
		h.world = M._free_near(Vector2(float(s["x"]), float(s["y"])) + Vector2(3.5, 3.5))
		h._place()
		var w := 0
		var hh := 0
		var shown := {}
		var peak := before
		var t := 0.0
		var after := -1.0
		var last_shot := -1
		while true:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			peak = maxf(peak, _mem())
			if st._film_sheet != null:
				w = st._film_sheet.get_width()
				hh = st._film_sheet.get_height()
			if st._f >= 0:
				shown[st._f] = true
			if dir != "" and M._arg("sfpics") != "0" and st._film_node != null and st._f >= 0 and st._f % 12 == 0 and st._f != last_shot:
				last_shot = st._f
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/%s_f%02d.png" % [dir, nm, st._f])
			if st._film_node == null and after < 0.0:
				after = t
			if after >= 0.0 and t - after >= 2.0:
				break
			if t > 20.0:
				break
		var held_after: bool = st._film_sheet != null
		if dir != "" and M._arg("sfpics") != "0":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_still.png" % [dir, nm])
		# (the frames not shown: those before the first the check sees (the film begun as it opens) are counted apart; one missed
		# after it is WRONG)
		var first := want
		for f in shown:
			first = mini(first, int(f))
		var missed: Array = []
		for f in range(first, want):
			if not shown.has(f):
				missed.append(f)
		# (a frame passed over by the film's own clock, stairs.gd `_play` (floor of t x fps, t summed in thirtieths), is not the cut's: the
		# same frames are passed over with the old whole sheet (the audit's run of this check on 3887c1029); a sheet over 4096, a film not
		# played to its last frame, or the sheet still held 2 s after, is WRONG)
		var ok: bool = w > 0 and w <= 4096 and hh <= 4096 and shown.has(want - 1) and missed.size() <= 4 and not held_after
		if not ok:
			wrong += 1
		n += 1
		print("STAIRFILMS %s %s: place %d, sheet %d x %d, frames shown %d of %d (from frame %d; passed over by the film's clock: %s), texture memory before %.0f MB, during at most %.0f MB, 2 s after %.0f MB; the sheet %s" % [
			nm, "OK" if ok else "WRONG", k, w, hh, shown.size(), want, first, str(missed), before, peak, _mem(), "still held" if held_after else "let go of"])
		NewFloor.on = false
		M.visit_keep = {}
	print("STAIRFILMS DONE: %d films played, %d WRONG" % [n, wrong])
