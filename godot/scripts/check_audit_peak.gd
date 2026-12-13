## LAUNCH AUDIT, THE PLACES, SECOND PASS (report branch audit/art-places only): THE PEAK OF PICTURES THROUGH EACH BOSS'S WHOLE FIGHT.
## `--only=auditpeak --peak=<kind,kind,...> --shots=<dir>` (default: all 23). Each boss fought by the game's own profile player
## (check_boss_profile.gd _fight: the good player, a Warrior of his floor's test heroes, BOSS_FEAR as today; the rest of his floor
## cleared, as that tool does), up to --peakcap seconds (150). Every frame: Godot's texture memory (RENDER_TEXTURE_MEM_USED), and for
## each figure how many of its sheets are in hand and what they weigh (width x height x 4, as check_glows.gd _tex_groups counts).
## One line a boss, PEAK: the highest texture memory and when; each figure's most sheets in hand and their MB; which figures were in
## hand together at the peak; and, for --peakpairs=a+b+c, the frames where all of them were in hand together.
extends RefCounted

const BP := preload("res://scripts/check_boss_profile.gd")

const ALL := ["warden", "headsman", "chained", "amalgam", "fleshmancer", "unfinished", "queen", "cantor", "stag", "warchief", "mistwolf",
	"eye", "crier", "ratking", "scraper", "physician", "censor", "princess", "prince", "gqueen", "gking", "moth", "wsboss"]


func _held(M) -> Dictionary:
	var out := {}
	var figs: Dictionary = M._monsters._figures if M._monsters != null else {}
	for n in figs:
		var c := 0
		var mb := 0.0
		for t in figs[n].sheets:
			if t != null:
				c += 1
				mb += float(t.get_width() * t.get_height() * 4) / 1048576.0
		out[n] = [c, mb]
	return out


func run(M, h, dir: String) -> void:
	var kinds: Array = Array(M._arg("peak").split(",", false)) if M._arg("peak") != "" else ALL
	var cap := float(M._arg("peakcap")) if M._arg("peakcap") != "" else 150.0
	var together: Array = Array(M._arg("peakpairs").split("+", false))
	for kind in kinds:
		var bp = BP.new()
		bp.M = M
		bp.h = h
		bp.dir = dir
		bp.kind = kind
		var st := {"peak": 0.0, "at": 0.0, "t": 0.0, "fig": {}, "at_peak": {}, "frames": 0, "together": 0, "together_mb": 0.0, "figsum_peak": 0.0}
		var sample := func() -> void:
			st["t"] = float(st["t"]) + M.get_process_delta_time()
			st["frames"] = int(st["frames"]) + 1
			var tex := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0
			var held := _held(M)
			var sum := 0.0
			for n in held:
				sum += float(held[n][1])
				var was: Array = st["fig"].get(n, [0, 0.0])
				if int(held[n][0]) > int(was[0]):
					st["fig"][n] = [held[n][0], held[n][1]]
			if sum > float(st["figsum_peak"]):
				st["figsum_peak"] = sum
			if tex > float(st["peak"]):
				st["peak"] = tex
				st["at"] = st["t"]
				var snap := {}
				for n in held:
					if int(held[n][0]) > 0:
						snap[n] = "%d sheets %.0f MB" % [held[n][0], held[n][1]]
				st["at_peak"] = snap
			if together.size() > 1:
				var all_in := true
				var mb := 0.0
				for n in together:
					if not held.has(n) or int(held[n][0]) == 0:
						all_in = false
					else:
						mb += float(held[n][1])
				if all_in:
					st["together"] = int(st["together"]) + 1
					st["together_mb"] = maxf(float(st["together_mb"]), mb)
		M.get_tree().process_frame.connect(sample)
		var t0 := Time.get_ticks_msec()
		var rec: Dictionary = await bp._fight("warrior", BP.FLOOR_OF[kind], "good", cap)
		M.get_tree().process_frame.disconnect(sample)
		var figs: Array = []
		for n in st["fig"]:
			figs.append("%s %d sheets %.0f MB" % [n, st["fig"][n][0], st["fig"][n][1]])
		print("PEAK %s | floor %d | fought %.1f s (%s) | texture memory at most %.0f MB at %.1f s | figures' sheets in hand at most %.0f MB together | most in hand of each: %s | in hand at the peak: %s%s | %d ms" % [
			kind, BP.FLOOR_OF[kind], float(rec.get("t", 0.0)), "won" if rec.get("won", false) else "not won", float(st["peak"]), float(st["at"]),
			float(st["figsum_peak"]), "; ".join(figs), str(st["at_peak"]),
			(" | %s all in hand together in %d of %d frames, %.0f MB at most" % ["+".join(together), st["together"], st["frames"], st["together_mb"]]) if together.size() > 1 else "",
			Time.get_ticks_msec() - t0])
	print("AUDIT PEAK DONE")
