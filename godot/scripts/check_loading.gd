## HOW LONG A FLOOR TAKES TO COME (`--only=loading --shots=<dir>`; WS_LOADING="2 9 15" the floors): from the gate in town to the first picture of the floor and
## to the end of its longest still in the two seconds after, by the wall clock, each floor three times (the first with nothing of it held yet). A line a floor: LOADING.
extends RefCounted


func run(M, _h, _d: String) -> void:
	var floors: PackedStringArray = (OS.get_environment("WS_LOADING") if OS.has_environment("WS_LOADING") else "2 9 15 16 18 1 10 20").split(" ", false)
	for f in floors:
		var all: Array = []
		var still := 0
		for i in 3:
			await M.go_to("town", "start")
			await M._wait(1.0)
			var t0 := Time.get_ticks_msec()
			await M.go_to("floor%s" % f, "down" if f != "1" else "stairs")
			await RenderingServer.frame_post_draw
			all.append((Time.get_ticks_msec() - t0) / 1000.0)
			var last := Time.get_ticks_msec()
			for k in 60:
				await RenderingServer.frame_post_draw
				var now := Time.get_ticks_msec()
				if i == 0:
					still = maxi(still, now - last)
				last = now
		print("LOADING floor %s: first %.2f s, again %.2f and %.2f s; the longest still after it %d ms" % [f, all[0], all[1], all[2], still])
	print("LOADING DONE")
