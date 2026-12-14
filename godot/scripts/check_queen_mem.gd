## THE CARRION QUEEN HELD A MOVE AT A TIME (the launch audit, 13 Dec 2026; fix G): her eight-sided pictures are 182 sheets of about
## 2000 x 2000 (2.5 GB); taken in whole as he came near her, floor 7 held 3.8 GB of pictures at her fight, more than a phone has.
## Fought here as the profile run fights her (check_boss_profile.gd _fight: the good player, a Warrior of floor 7's test heroes, up to
## WS_QUEENMEM_SECS, 90 s), every frame: (a) the most of her sheets in hand, and the pictures' memory at its highest
## (Performance RENDER_TEXTURE_MEM_USED); (b) no frame of hers shown without its picture (her sprite empty while she is seen); (c) how
## many times a frame of hers had to wait for its sheet (baked_figure.gd at_once), and the longest wait, after his first second at her.
## Her moves and the sides she was seen from, logged.
##   (WS_QUEENMEM_BOSS=<kind>: another boss's fight, measured the same: the Moth, the Unfinished, the Troll Chieftain share the code)
##   --only=queenmem --shots=<dir>      prints "QUEEN MEM: sheets <most> of <all>, pictures <MB> MB at most, at-once loads <n> (longest
##   <ms> ms) after the first second, empty frames <n>; moves ...; sides ...", then "QUEEN MEM: right <n> / wrong <n>": right when at
##   most half her sheets are in hand at once, none of her frames is missing where she is drawn, and no frame waits for a sheet.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")


func run(main, hero, dir: String) -> void:
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = OS.get_environment("WS_QUEENMEM_BOSS") if OS.has_environment("WS_QUEENMEM_BOSS") else "queen"
	# (WS_QUEENMEM_TRIMWAIT=1: a trim takes a sheet still coming in at once, waiting, as before 13 Dec 2026: to count it both ways)
	BakedFigure.TRIM_WAITS = OS.get_environment("WS_QUEENMEM_TRIMWAIT") == "1"
	# (WS_QUEENMEM_WHOLE=1: her sheets all held, not a move at a time; WS_QUEENMEM_NOSOON=1: all her moves asked for, not soon()'s)
	BakedFigure.HOLD_WHOLE = OS.get_environment("WS_QUEENMEM_WHOLE") == "1"
	preload("res://scripts/monsters.gd").SOON_OFF = OS.get_environment("WS_QUEENMEM_NOSOON") == "1"
	var clock := {"last": Time.get_ticks_usec(), "most": 0.0}
	var secs := float(OS.get_environment("WS_QUEENMEM_SECS")) if OS.has_environment("WS_QUEENMEM_SECS") else 90.0
	var rec := {"most": 0, "all": 0, "mb": 0.0, "empty": 0, "t": 0.0, "lists": {}, "sides": {}, "at0": -1}
	var tick := func() -> void:
		var b = P._boss
		var mb: float = Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
		rec["mb"] = maxf(float(rec["mb"]), mb)
		# (the longest frame, by the clock, after his first second at her)
		var now := Time.get_ticks_usec()
		if int(rec["at0"]) >= 0:
			clock["most"] = maxf(float(clock["most"]), (now - int(clock["last"])) / 1000.0)
		clock["last"] = now
		if b == null or not is_instance_valid(b) or b.art == null:
			return
		rec["t"] = float(rec["t"]) + main.get_process_delta_time()
		rec["all"] = b.art.sheets.size()
		if b.art.held() > int(rec["most"]):
			rec["most"] = b.art.held()
			# (at its most: which of her lists, from which sides, the sheets in hand lie on, and when)
			var on := {}
			for k in b.art._groups:
				for si in b.art._groups[k]:
					if b.art.sheets[int(si)] != null:
						var parts: PackedStringArray = str(k).split(":")
						var ln: String = b.art._names.find_key(int(parts[1])) if b.art._names.values().has(int(parts[1])) else parts[1]
						on["%s/%s" % [ln, parts[0]]] = true
			rec["peak"] = "at %.1f s: %s" % [float(rec["t"]), ", ".join(PackedStringArray(on.keys()))]
		# (his first second at her past: the at-once loads from here on counted)
		if OS.has_environment("WS_QUEENMEM_TRACE") and BakedFigure.waited_on != "":
			print("QUEEN MEM waited at %.1f s on %s (%.0f ms at most so far)" % [float(rec["t"]), BakedFigure.waited_on, BakedFigure.at_once_ms])
			BakedFigure.waited_on = ""
		if int(rec["at0"]) < 0 and float(rec["t"]) >= 1.0:
			rec["at0"] = BakedFigure.at_once
			BakedFigure.at_once_ms = 0.0
		if OS.has_environment("WS_QUEENMEM_TRACE") and int(float(rec["t"]) * 2.0) != int((float(rec["t"]) - main.get_process_delta_time()) * 2.0):
			print("QUEEN MEM trace %.1f s: %d sheets in hand, %d asked for, side %d, %s" % [float(rec["t"]), b.art.held(), b.art._asked.size(), int(b.art.side_of(b.face.x, b.face.y)[0]), str(b._list)])
		if not b.dead:
			rec["lists"][str(b._list)] = true
			rec["sides"][int(b.art.side_of(b.face.x, b.face.y)[0])] = true
			# (seen: alive, within NEAR_SHOW of him, where she is always drawn; her sprite empty there is a frame of hers missing)
			if b._sprite.visible and b._sprite.texture == null and b.world.distance_to(hero.world) <= b.NEAR_SHOW and float(rec["t"]) >= 1.0:
				rec["empty"] = int(rec["empty"]) + 1
				print("QUEEN MEM empty frame at %.2f s: %s frame %d, side %d, state %s, %.1f tiles from him, sheet in hand %s" % [float(rec["t"]),
					str(b._list), int(b._anim_t * b.art.fps(b._list)) if b.art.has(b._list) else -1, int(b.art.side_of(b.face.x, b.face.y)[0]),
					str(b.state), b.world.distance_to(hero.world), str(b.art.held())])
	main.get_tree().process_frame.connect(tick)
	var r: Dictionary = await P._fight("warrior", int(P.FLOOR_OF[P.kind]), "good", secs)
	main.get_tree().process_frame.disconnect(tick)
	var loads: int = BakedFigure.at_once - maxi(0, int(rec["at0"]))
	print("QUEEN MEM: sheets %d of %d, pictures %.0f MB at most, at-once loads %d (longest %.0f ms) after the first second, trims that met a sheet still coming in %d, empty frames %d; fought %.1f s; moves %s; lists %s; sides %s" % [
		int(rec["most"]), int(rec["all"]), float(rec["mb"]), loads, BakedFigure.at_once_ms, BakedFigure.trim_in_progress, int(rec["empty"]), float(rec["t"]),
		str(r.get("begun_ids", [])), ", ".join(PackedStringArray(rec["lists"].keys())), str(rec["sides"].keys())])
	var right := 0
	var wrong := 0
	# (right: at most half of her sheets in hand at once; no frame of hers missing where she is drawn; no frame waiting for a sheet
	# after his first second at her (the memory way; before it, none longer than a frame))
	for ok in [int(rec["most"]) * 2 <= int(rec["all"]), int(rec["empty"]) == 0, loads == 0]:
		if ok:
			right += 1
		else:
			wrong += 1
	print("QUEEN MEM: at its most %s" % str(rec.get("peak", "")))
	print("QUEEN MEM: held %s, moves asked %s, index sheets %s; the longest frame after the first second %.0f ms" % ["whole" if BakedFigure.HOLD_WHOLE else "a move at a time",
		"all" if preload("res://scripts/monsters.gd").SOON_OFF else "soon()'s", "on" if BakedFigure.indexed_on() else "off", float(clock["most"])])
	print("QUEEN MEM: right %d / wrong %d" % [right, wrong])
