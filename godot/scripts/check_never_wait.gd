## NEVER WAIT (the memory way, 13 Dec 2026; baked_figure.gd NEVER_WAIT, off till his yes to its film): a boss fought as the profile
## run fights him (check_boss_profile.gd _fight: the good player, a Warrior of his floor's test heroes, up to WS_NEVERWAIT_SECS, 90 s),
## every frame: (a) the most of his sheets in hand, and their pixels (width x height x 4), and the pixels of every figure's sheets on
## the floor (each sheet once); (b) the frames that waited for a sheet (baked_figure.gd at_once) after his first second; (c) the holds,
## where a picture's sheet had not come in and he held the one before (baked_figure.gd holds, hold_ms, hold_frames); (d) no frame of
## his missing where he is drawn, after the first second.
##   WS_NEVERWAIT_BOSS=<kind> (queen, the default; moth, unfinished, warchief)
##   --only=neverwait --neverwait=0|1 --shots=<dir>      prints "NEVER WAIT: ..." and "NEVER WAIT: right <n> / wrong <n>". With it on:
##   right when no frame waits, no hold is 6 frames or more, none of his frames is missing, and (the Queen) her pictures in hand are
##   under 600 MB of pixels at the most. With it off: what today's game does, the same measures, right only on no missing frame.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const QUEEN_MOST_MB := 600.0
const HOLD_MOST_FRAMES := 6


static func _cached(fig: String) -> String:
	var n := 0
	var px := 0.0
	var re := RegEx.create_from_string("^%s-\\d+\\.png$" % fig)
	for name in DirAccess.get_files_at("res://assets/monsters"):
		if re.search(name) == null:
			continue
		var path := "res://assets/monsters/" + name
		if ResourceLoader.has_cached(path):
			var t: Texture2D = ResourceLoader.get_cached_ref(path)
			px += float(t.get_width() * t.get_height() * 4)
			n += 1
	return "%d sheets %.0f MB" % [n, px / 1048576.0]


static func _px(t) -> float:
	return float(t.get_width() * t.get_height() * 4) / 1048576.0 if t != null else 0.0


func run(main, hero, dir: String) -> void:
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = OS.get_environment("WS_NEVERWAIT_BOSS") if OS.has_environment("WS_NEVERWAIT_BOSS") else "queen"
	var secs := float(OS.get_environment("WS_NEVERWAIT_SECS")) if OS.has_environment("WS_NEVERWAIT_SECS") else 90.0
	var on: bool = BakedFigure.NEVER_WAIT
	var rec := {"most": 0, "all": 0, "his": 0.0, "floor": 0.0, "empty": 0, "t": 0.0, "at0": -1, "h0": -1}
	var tick := func() -> void:
		var b = P._boss
		if b == null or not is_instance_valid(b) or b.art == null:
			return
		rec["t"] = float(rec["t"]) + main.get_process_delta_time()
		rec["all"] = b.art.sheets.size()
		rec["fig"] = b.art.name
		rec["most"] = maxi(int(rec["most"]), b.art.held())
		var his := 0.0
		for s in b.art.sheets:
			his += _px(s)
		rec["his"] = maxf(float(rec["his"]), his)
		var seen := {}
		var all := 0.0
		for fig in b.mgr._figures.values():
			if fig == null:
				continue
			for s in fig.sheets:
				if s != null and not seen.has(s.get_instance_id()):
					seen[s.get_instance_id()] = true
					all += _px(s)
		rec["floor"] = maxf(float(rec["floor"]), all)
		if int(rec["at0"]) < 0 and float(rec["t"]) >= 1.0:
			rec["at0"] = BakedFigure.at_once
			BakedFigure.at_once_ms = 0.0
			rec["h0"] = BakedFigure.holds
			BakedFigure.hold_ms = 0.0
			BakedFigure.hold_frames = 0
		if OS.has_environment("WS_NEVERWAIT_TRACE") and BakedFigure.waited_on != "":
			print("NEVER WAIT waited at %.1f s on %s" % [float(rec["t"]), BakedFigure.waited_on])
			BakedFigure.waited_on = ""
		if not b.dead and b._sprite.visible and b._sprite.texture == null and b.world.distance_to(hero.world) <= b.NEAR_SHOW and float(rec["t"]) >= 1.0:
			rec["empty"] = int(rec["empty"]) + 1
			print("NEVER WAIT empty frame at %.2f s: %s, state %s" % [float(rec["t"]), str(b._list), str(b.state)])
	main.get_tree().process_frame.connect(tick)
	var r: Dictionary = await P._fight("warrior", int(P.FLOOR_OF[P.kind]), "good", secs)
	main.get_tree().process_frame.disconnect(tick)
	# (what of his sheets Godot's cache still holds once his floor is left: none, whatever was asked for off the game's thread)
	var fig: String = P._boss.art.name if P._boss != null and is_instance_valid(P._boss) and P._boss.art != null else str(rec.get("fig", ""))
	var before := _cached(fig)
	main.go_to("town", "start")
	await main._wait(4.0)
	var after := _cached(fig)
	print("NEVER WAIT (%s): his sheets held by Godot's cache, the fight over %s; the floor left, in town %s" % [fig, before, after])
	var waits: int = BakedFigure.at_once - maxi(0, int(rec["at0"]))
	var holds: int = BakedFigure.holds - maxi(0, int(rec["h0"]))
	print("NEVER WAIT (%s, %s): sheets %d of %d at most; his pictures %.0f MB of pixels at most; the floor's figures %.0f MB; frames that waited %d (longest %.0f ms); holds %d (longest %.0f ms of the game, %d frames); empty frames %d; fought %.1f s; moves %s" % [
		P.kind, "on" if on else "off", int(rec["most"]), int(rec["all"]), float(rec["his"]), float(rec["floor"]), waits, BakedFigure.at_once_ms,
		holds, BakedFigure.hold_ms, BakedFigure.hold_frames, int(rec["empty"]), float(rec["t"]), str(r.get("begun_ids", []))])
	var oks: Array = [int(rec["empty"]) == 0, after.begins_with("0 sheets")]
	if on:
		oks.append(waits == 0)
		oks.append(BakedFigure.hold_frames < HOLD_MOST_FRAMES)
		if P.kind == "queen":
			oks.append(float(rec["his"]) < QUEEN_MOST_MB)
	var right := 0
	var wrong := 0
	for ok in oks:
		if ok:
			right += 1
		else:
			wrong += 1
	print("NEVER WAIT: right %d / wrong %d" % [right, wrong])


## OFF IS TODAY'S GAME (--only=neverwaitoff, WS_NEVERWAIT_OLD=<res:// path of baked_figure.gd as it was before NEVER_WAIT>): one lazy
## figure (WS_NEVERWAIT_FIGURE, the Queen by default) made by both, every picture of every list asked for from eight ways round, each way
## with `eight` off and on and `hold` on (as monster.gd asks once drawn): the same picture, offset, mirroring and sheet answered by
## both, and the same sheets in hand and asked for after each. Prints "NEVER WAIT OFF: <n> pictures, <n> differ" and right / wrong.
func same(main) -> void:
	var old_path := OS.get_environment("WS_NEVERWAIT_OLD")
	var figure := OS.get_environment("WS_NEVERWAIT_FIGURE") if OS.has_environment("WS_NEVERWAIT_FIGURE") else "queen"
	BakedFigure.NEVER_WAIT = false
	var Old = load(old_path)
	var dir := "res://assets/monsters"
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(dir + "/lists.json"))
	var a = Old.new(dir, figure, info)
	var b = BakedFigure.new(dir, figure, info)
	a.keep_ms = 1 << 30
	b.keep_ms = 1 << 30
	var n := 0
	var differ := 0
	for k in 8:
		var ang := TAU * k / 8.0
		for eight in [false, true]:
			for list in b._names.keys():
				for i in b.count(0, list):
					var fa: Dictionary = a.frame(cos(ang), sin(ang), list, i, eight)
					var fb: Dictionary = b.frame(cos(ang), sin(ang), list, i, eight, true)
					n += 1
					var ok: bool = not fb.is_empty() and fa["tex"].region == fb["tex"].region and fa["tex"].atlas == fb["tex"].atlas and fa["offset"] == fb["offset"] and fa["flip"] == fb["flip"] and fa["sheet"] == fb["sheet"] and fa["scale"] == fb["scale"] and str(fa["lights"]) == str(fb["lights"])
					var ka: Array = a._asked.keys()
					var kb: Array = b._asked.keys()
					ka.sort()
					kb.sort()
					ok = ok and a.held() == b.held() and ka == kb
					if not ok:
						differ += 1
						if differ <= 5:
							print("NEVER WAIT OFF differs: %s %d way %d eight %s" % [list, i, k, eight])
	print("NEVER WAIT OFF: %s, %d pictures asked of both, %d differ; at the end %d sheets in hand by both (%d), %d at once by the new" % [figure, n, differ, b.held(), a.held(), BakedFigure.at_once])
	print("NEVER WAIT OFF: right %d / wrong %d" % [1 if differ == 0 and n > 0 else 0, 0 if differ == 0 and n > 0 else 1])


## THE FILM (--only=neverwaitfilm --neverwait=0|1 --shots=<dir>): the Queen fought as above, every frame drawn kept small
## (film/f<n>.png) with how long it truly took, what keeping it took left out (film/times.txt, ms a line), so that a frame the game
## waited on for her sheet is seen as long as it held the game. Run on a machine slowed (fewer cores) so the waits show.
func film(main, hero, dir: String) -> void:
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = "queen"
	var secs := float(OS.get_environment("WS_NEVERWAIT_SECS")) if OS.has_environment("WS_NEVERWAIT_SECS") else 40.0
	var out := dir.path_join("film")
	DirAccess.make_dir_recursive_absolute(out)
	var times: PackedStringArray = []
	var rec := {"last": -1, "kept": 0, "n": 0}
	var tick := func() -> void:
		var b = P._boss
		if b == null or not is_instance_valid(b):
			return
		var now := Time.get_ticks_usec()
		if int(rec["last"]) >= 0:
			times.append("%.1f" % ((now - int(rec["last"]) - int(rec["kept"])) / 1000.0))
		var t0 := Time.get_ticks_usec()
		var img: Image = main.get_viewport().get_texture().get_image()
		img.resize(img.get_width() / 2, img.get_height() / 2, Image.INTERPOLATE_BILINEAR)
		img.save_png(out.path_join("f%05d.png" % int(rec["n"])))
		rec["n"] = int(rec["n"]) + 1
		rec["kept"] = Time.get_ticks_usec() - t0
		rec["last"] = Time.get_ticks_usec()
	main.get_tree().process_frame.connect(tick)
	await P._fight("warrior", int(P.FLOOR_OF[P.kind]), "good", secs)
	main.get_tree().process_frame.disconnect(tick)
	times.append("33.3")
	var f := FileAccess.open(out.path_join("times.txt"), FileAccess.WRITE)
	f.store_string("\n".join(times))
	f.close()
	print("NEVER WAIT FILM (%s): %d frames; frames that waited %d (longest %.0f ms); holds %d (longest %d frames)" % ["on" if BakedFigure.NEVER_WAIT else "off", int(rec["n"]), BakedFigure.at_once, BakedFigure.at_once_ms, BakedFigure.holds, BakedFigure.hold_frames])
