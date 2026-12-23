## THE PHARAOH MADE AGAIN: HIS SEVEN MOMENTS as the phone shows them (`--only=pharaoh2 --desert=1 --pharaoh2=1 --place=pyramid_floor
## --trial=13 --shots=<dir> --phone=1266x585 --touch=1`; `--moment=<name>,<name>`: only those): <dir>/<name>.png
extends RefCounted


func run(M, h, dir: String) -> void:
	M.loot.taught = true
	h.walked = 9999.0
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.3)
		await M.go_to("pyramid_floor", "start")
		await M._wait(1.0)
	var P = M.pyramid
	var K = P.king2 if P != null else null
	if K == null:
		print("PHARAOH2 WRONG: the switch is off (--desert=1 --pharaoh2=1 --place=pyramid_floor)")
		return
	h.practice = true
	for i in P._props.keys():
		var c: Dictionary = P._props[i][0]
		if Vector2(c["x"], c["y"]).distance_to(K.at) < 13.0:
			P._props[i][1].visible = false
			M.map.props.erase(c)
			P._props.erase(i)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	K.looking = true
	# (the floor's name and his first word are read and gone)
	await M._wait(5.0)
	for k in K.MOMENTS:
		if M._arg("moment") != "" and not k in M._arg("moment").split(","):
			continue
		var Q: Dictionary = K.MOMENTS[k]
		K.show_moment(k)
		var way: Vector2 = Q["looks"].normalized()
		h.world = K.at + Q["hero"] - way * 0.5
		h.home = h.world
		P._stream(true)
		h.auto_dir = preload("res://scripts/iso.gd").to_screen(way.x, way.y).normalized()
		var t := 0.0
		while (h.world - K.at - Q["hero"]).dot(way) < 0.0 and t < 1.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		if k in ["stand", "tear", "end", "low"]:
			h.auto_dir = Vector2.ZERO
			await M._wait(0.8)
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		M.loot.msgs.clear()
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, k])
		h.auto_dir = Vector2.ZERO
		print("PHARAOH2 %s: hero %s" % [k, (h.world - K.at).snapped(Vector2(0.1, 0.1))])
	print("PHARAOH2 DONE")
