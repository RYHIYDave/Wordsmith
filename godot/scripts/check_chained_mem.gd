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
	# (an index sheet, assets/monsters/indexed/, is one byte a dot)
	if t == null:
		return 0.0
	return float(t.get_width() * t.get_height() * (1 if t.resource_path.find("/indexed/") >= 0 else 4))


func run(main, hero, dir: String) -> void:
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = "chained"
	var secs := float(OS.get_environment("WS_CHAINEDMEM_SECS")) if OS.has_environment("WS_CHAINEDMEM_SECS") else 120.0
	Chained.become_ms = 0.0
	# (WS_CHAINEDMEM_ALL=1: all his forms held from his first step, as before the memory way)
	Chained.HOLD_ALL = OS.get_environment("WS_CHAINEDMEM_ALL") == "1"
	var clock := {"last": Time.get_ticks_usec(), "most": 0.0}
	var rec := {"mb": 0.0, "counter": 0.0, "empty": 0, "t": 0.0, "forms": {}, "at0": -1, "peak": ""}
	var tick := func() -> void:
		rec["counter"] = maxf(float(rec["counter"]), Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
		# (the longest frame, by the clock, after his first second)
		var now := Time.get_ticks_usec()
		if int(rec["at0"]) >= 0:
			clock["most"] = maxf(float(clock["most"]), (now - int(clock["last"])) / 1000.0)
		clock["last"] = now
		var b = P._boss
		if b == null or not is_instance_valid(b):
			return
		rec["t"] = float(rec["t"]) + main.get_process_delta_time()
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
		if b.h2 != null and b.h2._next != null and b.h2._next_task < 0 or (b.h2 != null and b.h2._next_task >= 0 and WorkerThreadPool.is_task_completed(b.h2._next_task) and b.h2._next != null):
			var k := 0
			for t in b.h2._next.sheets:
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
	print("CHAINED MEM: forms %s, index sheets %s; the longest frame after the first second %.0f ms" % ["all held" if Chained.HOLD_ALL else "one at a time",
		"on" if BakedFigure.indexed_on() else "off", float(clock["most"])])
	print("CHAINED MEM: right %d / wrong %d" % [right, wrong])
