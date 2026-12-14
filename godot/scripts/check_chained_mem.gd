## THE CHAINED ONE HELD A FORM AT A TIME (the memory way, 13 Dec 2026): floor 3's boss is three figures as his chains break (chained,
## chained1, chained2); his next form was read whole from his first step and every form kept, all three held at his fight (1,318 MB
## of pixels). Fought here as the profile run fights him (check_boss_profile.gd _fight: the good player, floor 3's Warrior, up to
## WS_CHAINEDMEM_SECS, 120 s), every frame: (a) the pixels of his forms in hand at most (width x height x 4 of every sheet of his
## held, by the figures and his next form once made; each sheet once), and the counter (Performance RENDER_TEXTURE_MEM_USED, which counts
## every picture a third high: x 3/4 for its pixels); (b) no frame of his missing where he is drawn, after the first second; (c) how
## long his change of form held the game (chained.gd become_ms) and how many frames waited for a sheet (baked_figure.gd at_once).
##   --only=chainedmem --shots=<dir>      prints "CHAINED MEM: ..." and "CHAINED MEM: right <n> / wrong <n>": right when his forms'
##   pixels in hand never pass the most one form and the next hold (MOST_MB), no frame of his is missing, and no change of form
##   holds the game more than a frame (33 ms).
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Chained := preload("res://scripts/chained.gd")
const FORMS := ["chained", "chained1", "chained2"]
## (one form and the next, held together as he changes: his first and second, 566 + 544 MB of pixels, the most it can be without
## holding him a move at a time)
const MOST_MB := 1150.0


func _px(t) -> float:
	return float(t.get_width() * t.get_height() * 4) if t != null else 0.0


## (WHAT IS REALLY LET GO, the dispatcher's ask of 14 Dec 2026: what of his forms Godot still holds, by its cache, not by the
## figures; and the process's own memory: what the texture counter does not see)
static func _cached_px() -> Dictionary:
	var out := {}
	for f in FORMS:
		var px := 0.0
		var n := 0
		for name in DirAccess.get_files_at("res://assets/monsters"):
			var re := RegEx.create_from_string("^%s-\\d+\\.png$" % f)
			if re.search(name) == null:
				continue
			var path := "res://assets/monsters/" + name
			if ResourceLoader.has_cached(path):
				var t: Texture2D = ResourceLoader.get_cached_ref(path)
				px += float(t.get_width() * t.get_height() * 4)
				n += 1
		out[f] = "%d sheets %.0f MB" % [n, px / 1048576.0]
	return out


static func _rss_mb() -> float:
	var f := FileAccess.open("/proc/self/status", FileAccess.READ)
	if f == null:
		return -1.0
	while not f.eof_reached():
		var l := f.get_line()
		if l.begins_with("VmRSS:"):
			return float(l.split(":")[1].strip_edges().split(" ")[0]) / 1024.0
	return -1.0


static func _mem(label: String) -> void:
	print("CHAINED MEM memory %s: held by Godot's cache %s; static %.0f MB; resident %.0f MB; the counter %.0f MB" % [label, str(_cached_px()),
		OS.get_static_memory_usage() / 1048576.0, _rss_mb(), Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])


func run(main, hero, dir: String) -> void:
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = "chained"
	var secs := float(OS.get_environment("WS_CHAINEDMEM_SECS")) if OS.has_environment("WS_CHAINEDMEM_SECS") else 120.0
	Chained.become_ms = 0.0
	var rec := {"mb": 0.0, "counter": 0.0, "empty": 0, "t": 0.0, "forms": {}, "at0": -1, "peak": ""}
	# (WS_CHAINEDMEM_CASE: "break", his chain broken at once: his life set just under where his next form is begun, and the next
	# frame under the break, so the worker has only the break's own move; "leave", his next form begun and he let go of with his
	# floor before it is taken; "die", begun and he killed before it is taken)
	var case := OS.get_environment("WS_CHAINEDMEM_CASE")
	rec["stage"] = 0
	rec["last_us"] = -1
	rec["frame_ms"] = 0.0
	rec["frame_at"] = ""
	var tick := func() -> void:
		var now_us := Time.get_ticks_usec()
		if int(rec["last_us"]) >= 0 and float(rec["t"]) >= 1.0 and P._boss != null and is_instance_valid(P._boss):
			var ms := (now_us - int(rec["last_us"])) / 1000.0
			if ms > float(rec["frame_ms"]):
				rec["frame_ms"] = ms
				rec["frame_at"] = "at %.1f s, life %.0f%%, form %d" % [float(rec["t"]), 100.0 * P._boss.life / P._boss.max_life, int(P._boss.h2.form)]
		if int(rec["last_us"]) >= 0:
			rec["this_ms"] = (now_us - int(rec["last_us"])) / 1000.0
		rec["last_us"] = now_us
		var bb = P._boss
		if case != "" and bb != null and is_instance_valid(bb) and not bb.dead and float(rec["t"]) >= 1.0:
			if int(rec["stage"]) == 0 and int(bb.h2.form) == 0:
				bb.life = bb.max_life * (float(Chained.BREAK_AT[0]) + Chained.READ_MARGIN) - 1.0
				rec["stage"] = 1
			elif int(rec["stage"]) == 1 and bb.h2._next_task >= 0:
				rec["stage"] = 2
				if case == "break":
					bb.life = bb.max_life * float(Chained.BREAK_AT[0]) - 1.0
				elif case == "die":
					bb.life = 1.0
					bb.hurt(1e9)
				elif case == "leave":
					main._monsters.list.erase(bb)
					rec["h2"] = weakref(bb.h2)
					bb.queue_free()
					print("CHAINED MEM: let go of with his next form begun")
					return
		rec["counter"] = maxf(float(rec["counter"]), Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
		var b = P._boss
		if b == null or not is_instance_valid(b):
			return
		rec["t"] = float(rec["t"]) + main.get_process_delta_time()
		# (the memory at four moments: the floor laid, 3 s into his second form, 3 s and 10 s into his last)
		if not rec.has("m0") and float(rec["t"]) >= 0.5:
			rec["m0"] = true
			_mem("floor laid")
		var fm := int(b.h2.form) if b.h2 != null else 0
		# (the frame his form changed in: how long it took)
		if fm != int(rec.get("pf", 0)) and int(rec["last_us"]) >= 0:
			rec["changes"] = rec.get("changes", []) + [snappedf(float(rec.get("this_ms", 0.0)), 0.1)]
		rec["pf"] = fm
		if fm > 0:
			if not rec.has("since%d" % fm):
				rec["since%d" % fm] = float(rec["t"])
			var into := float(rec["t"]) - float(rec["since%d" % fm])
			if into >= 3.0 and not rec.has("m%d" % fm):
				rec["m%d" % fm] = true
				_mem("3 s into form %d" % fm)
			if fm == 2 and into >= 10.0 and not rec.has("m2b"):
				rec["m2b"] = true
				_mem("10 s into form 2")
		var seen := {}
		var px := 0.0
		var held := {}
		for f in FORMS:
			var art = main._monsters._figures.get(f)
			if art == null:
				continue
			var n := 0
			for t in art.sheets:
				if t != null and not seen.has(t.get_instance_id()):
					seen[t.get_instance_id()] = true
					px += _px(t)
					n += 1
			held[f] = n
		if b.h2 != null and b.h2._next_task >= 0 and WorkerThreadPool.is_task_completed(b.h2._next_task) and not b.h2._next.is_empty():
			var k := 0
			for t in b.h2._next[0].sheets:
				if t != null and not seen.has(t.get_instance_id()):
					seen[t.get_instance_id()] = true
					px += _px(t)
					k += 1
			held["read ahead"] = k
		if px / 1048576.0 > float(rec["mb"]):
			rec["mb"] = px / 1048576.0
			rec["peak"] = "at %.1f s, life %.0f%%: %s" % [float(rec["t"]), 100.0 * b.life / b.max_life, str(held)]
		if int(rec["at0"]) < 0 and float(rec["t"]) >= 1.0:
			rec["at0"] = BakedFigure.at_once
			BakedFigure.at_once_ms = 0.0
		if not b.dead:
			rec["forms"][b.art.name] = true
			if b._sprite.visible and b._sprite.texture == null and b.world.distance_to(hero.world) <= b.NEAR_SHOW and float(rec["t"]) >= 1.0:
				rec["empty"] = int(rec["empty"]) + 1
				print("CHAINED MEM empty frame at %.2f s: %s %s, state %s, life %.0f%%, form %d" % [float(rec["t"]), b.art.name, str(b._list), str(b.state), 100.0 * b.life / b.max_life, int(b.h2.form)])
	main.get_tree().process_frame.connect(tick)
	var r: Dictionary = await P._fight("warrior", 3, "good", secs)
	if case != "":
		await main._wait(1.0)
	_mem("the fight over (he %s)" % ("dead" if P._boss == null or not is_instance_valid(P._boss) or P._boss.dead else "alive"))
	if OS.get_environment("WS_CHAINEDMEM_LEAVE") == "1":
		main.go_to("town", "start")
		await main._wait(4.0)
		_mem("the floor left, in town")
	main.get_tree().process_frame.disconnect(tick)
	var loads: int = BakedFigure.at_once - maxi(0, int(rec["at0"]))
	print("CHAINED MEM: his forms' pixels %.0f MB at most (%s); the counter %.0f MB at most (x 3/4: %.0f of pixels); his change of form held the game %.0f ms at most; frames that waited for a sheet %d (longest %.0f ms) after the first second; empty frames %d; fought %.1f s; forms %s; moves %s" % [
		float(rec["mb"]), str(rec["peak"]), float(rec["counter"]), float(rec["counter"]) * 0.75, Chained.become_ms, loads, BakedFigure.at_once_ms,
		int(rec["empty"]), float(rec["t"]), str(rec["forms"].keys()), str(r.get("begun_ids", []))])
	var right := 0
	var wrong := 0
	for ok in [float(rec["mb"]) <= MOST_MB, int(rec["empty"]) == 0, Chained.become_ms <= 33.0 and BakedFigure.at_once_ms <= 33.0]:
		if ok:
			right += 1
		else:
			wrong += 1
	print("CHAINED MEM: the longest frame of the fight %.0f ms (%s); the frames his form changed in %s ms; his next form's file read by the worker in %.0f ms, its sheets come in %.0f ms after the first was asked (the last), %d not in at his change at most; next forms begun and let go of untaken %d" % [float(rec["frame_ms"]), str(rec["frame_at"]), str(rec.get("changes", [])), Chained.made_ms, Chained.read_ms, Chained.missing_at_change, Chained.let_n])
	if case == "leave" or case == "die":
		# (killed: died() let it go; let go of with his floor: he is gone, his task waited for as he went)
		var ok_let: bool = Chained.let_n >= 1 if case == "die" else (rec.has("h2") and rec["h2"].get_ref() == null)
		if ok_let:
			right += 1
		else:
			wrong += 1
		print("CHAINED MEM %s: his next form begun and %s: let go of cleanly (%d)" % ["right" if ok_let else "WRONG", "his floor left" if case == "leave" else "he killed", Chained.let_n])
	print("CHAINED MEM: right %d / wrong %d" % [right, wrong])
