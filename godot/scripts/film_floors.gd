## THE GROUND OF EVERY FLOOR, for whoever paints something that lies on it (check_swipe_true.gd --film=floors --from=1 --to=10): <dir>/floor_<nn>.png, cut out round him.
extends RefCounted


func run(C) -> void:
	var M = C.M
	var h = C.h
	h.unhurt = true
	for n in range(int(M._arg("from")), int(M._arg("to")) + 1):
		M.go_to("floor%d" % n, "start")
		await M._wait(2.5)
		C.empty()
		C.pack = []
		var f = load("res://scripts/check_ranger_run.gd").new()
		f.M = M
		f.h = h
		h.world = M._free_near(f._open_spot(6))
		h._place()
		await C.frames(12)
		C.bare()
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.convert(Image.FORMAT_RGB8)
		img.save_png("%s/floor_%02d.png" % [C.dir, n])
		print("FLOOR ", n, " ", M.place)
	print("FILM done")
