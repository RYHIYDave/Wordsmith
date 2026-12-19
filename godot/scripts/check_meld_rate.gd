## THE MELDS' BITS THE SAME AT EVERY RATE: THE PROOF (fx_m52kit.gd _per60; Hemlock's bubbles, fx_m52p_guard.gd; Carapace's motes,
## fx_m52p_last110.gd). `--only=meldrate --shots=<dir>`. Hemlock's chance a frame (0.3) and Carapace's (0.2), as they are drawn, counted
## over 600 seconds at 60, 30 and 20 frames a second: the count a second the same at each, the 60-a-second one (18 and 12) kept,
## within 4%. Before the mend a 30-a-second frame threw at the 60's chance: half the count.
## Sanctuary's dots (0.15) and Hourglass's sand (0.6, fx_m52p_last110.gd) and the coals of fx_m52p_last.gd (0.15 at full) too; and for each,
## at 60 frames a second the same bits as before, draw for draw.
## The last line MELDRATE DONE: n, m WRONG.
extends RefCounted

const Guard := preload("res://scripts/fx_m52p_guard.gd")
const Last := preload("res://scripts/fx_m52p_last110.gd")
const Coals := preload("res://scripts/fx_m52p_last.gd")


func run(_main, _hero, _out: String) -> void:
	var n := 0
	var wrong := 0
	seed(52)
	for c in [["hemlock", Guard.new(), 0.3], ["carapace", Last.new(), 0.2], ["sanctuary", Last.new(), 0.15], ["hourglass", Last.new(), 0.6],
			["coals (fx_m52p_last.gd)", Coals.new(), 0.15]]:
		var kit = c[1]
		var want: float = float(c[2]) * 60.0
		var line := ""
		var ok := true
		for fps in [60, 30, 20]:
			kit._frame_dt = 1.0 / float(fps)
			var k := 0
			for i in 600 * fps:
				k += kit._n60(float(c[2])) if c[0] == "hourglass" else (1 if kit._per60(float(c[2])) else 0)
			var a_sec: float = k / 600.0
			ok = ok and absf(a_sec - want) <= want * 0.04
			line += " at %d: %.2f a second;" % [fps, a_sec]
		# (AT 60 NOTHING CHANGES: the same draws of the same luck give the same bits as the old `randf() < p`, frame for frame)
		kit._frame_dt = 1.0 / 60.0
		seed(7)
		var now: Array = []
		for i in 2000:
			now.append(kit._n60(float(c[2])) == 1 if c[0] == "hourglass" else kit._per60(float(c[2])))
		seed(7)
		var same := true
		for i in 2000:
			if (randf() < float(c[2])) != now[i]:
				same = false
		ok = ok and same
		line += " at 60 the same as before, draw for draw: %s;" % same
		n += 1
		if not ok:
			wrong += 1
		print("MELDRATE %s (wanted %.1f a second, the 60's):%s %s" % [c[0], want, line, "OK" if ok else "WRONG"])
	print("MELDRATE DONE: %d, %d WRONG" % [n, wrong])
