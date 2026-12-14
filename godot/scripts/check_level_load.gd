## SCRATCH (scratch/level-load-timing, never merged): `--only=levelload`. Each change of place timed from go_to's call to the first
## frame drawn after, its stages from lt_probe.gd's marks; then the first 3 s of frames (each frame's real time); then, once, a
## minute on floors 7 and 19 counting the distinct materials and shaders in the place as they first appear.
extends RefCounted

const LT := preload("res://scripts/lt_probe.gd")

var M


func _frames(secs: float) -> Array:
	var out: Array = []
	var t_end := Time.get_ticks_usec() + int(secs * 1e6)
	var prev := Time.get_ticks_usec()
	while Time.get_ticks_usec() < t_end:
		await RenderingServer.frame_post_draw
		var now := Time.get_ticks_usec()
		out.append(now - prev)
		prev = now
	return out


func _one(where: String, round: int) -> void:
	var arrive := "start" if where == "town" else "down"
	var tex0: float = Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var t_call := Time.get_ticks_usec()
	var built_at := [0]
	await M.go_to(where, arrive)
	var t_done := Time.get_ticks_usec()
	# (go_to returns once the curtain is back up: the build happened inside it)
	var frames: Array = await _frames(3.0)
	var tex1: float = Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var build_us := 0
	var parts: Array = []
	for m in LT.marks:
		build_us += int(m[1])
		parts.append("%s %.0f" % [m[0], m[1] / 1000.0])
	frames.sort()
	var worst: int = frames[-1] if not frames.is_empty() else 0
	var slow := frames.filter(func(f): return f > 50000).size()
	var sum := 0
	for f in frames:
		sum += int(f)
	print("LEVELLOAD %s round %d: go_to %.0f ms (build %.0f ms, curtains and the rest %.0f ms); gunzip %d files %.1f MB %.0f ms; Packed.pic %d loads %.0f ms; textures %.1f -> %.1f MB; first 3 s: %d frames, worst %.0f ms, %d over 50 ms, median %.1f ms" % [
		where, round, (t_done - t_call) / 1000.0, build_us / 1000.0, (t_done - t_call - build_us) / 1000.0, LT.gz_n, LT.gz_bytes / 1048576.0, LT.gz_us / 1000.0,
		LT.pic_n, LT.pic_us / 1000.0, tex0 / 1048576.0, tex1 / 1048576.0, frames.size(), worst / 1000.0, slow, (frames[frames.size() / 2] if not frames.is_empty() else 0) / 1000.0])
	print("LEVELLOAD %s round %d stages: %s" % [where, round, " | ".join(parts)])


func _shaders() -> Dictionary:
	var mats := {}
	var shaders := {}
	var st: Array = [M]
	while not st.is_empty():
		var nd = st.pop_back()
		if nd is CanvasItem and nd.material != null:
			mats[nd.material.get_instance_id()] = true
			if nd.material is ShaderMaterial and nd.material.shader != null:
				shaders[nd.material.shader.get_instance_id()] = true
		for c in nd.get_children():
			st.append(c)
	return {"mats": mats, "shaders": shaders}


func run(main, hero, _dir: String) -> void:
	M = main
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M.way_depth = 20
	var places := ["floor1", "floor3", "floor7", "floor12", "floor19", "town"]
	for r in (int(M._arg("rounds")) if M._arg("rounds") != "" else 3):
		for p in places:
			await _one(p, r + 1)
	for p in ([] if M._arg("rounds") != "" else ["floor7", "floor19"]):
		await M.go_to(p, "down")
		var seen_m := {}
		var seen_s := {}
		var at := []
		for s in 60:
			# (the monsters near woken, as they would be with him walking in)
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and o.world.distance_to(hero.world) < 14.0:
					M._monsters.wake(o)
			hero.auto_attack = true
			await M._wait(1.0)
			var d := _shaders()
			for k in d["mats"]:
				seen_m[k] = true
			for k in d["shaders"]:
				seen_s[k] = true
			if s in [0, 4, 14, 29, 59]:
				at.append("%ds: %d materials, %d shaders" % [s + 1, seen_m.size(), seen_s.size()])
		print("LEVELLOAD SHADERS %s: %s" % [p, "; ".join(at)])
	print("LEVELLOAD DONE")
