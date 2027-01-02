## THE WARPS, FILMED (`--only=warps --what=film --warp=chains --fair=12:canyon --cls=ranger --till=boss`, with Godot's own --write-movie, WS_AUTORUN_CAP the seconds): a warped
## floor played by the hand of check_run_time.gd, from where there is something of the warp to see: in the thick of it; by a pack of Chained Foes.
extends "res://scripts/check_portal_fair.gd"


func _play(f: int, life_k: float) -> Dictionary:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and (M.Warps.here != "chains" or m.chained == 1))
	var best = null
	var most := -1
	for a in L:
		var n: int = L.filter(func(b): return a.world.distance_squared_to(b.world) < 36.0).size()
		if n > most:
			most = n
			best = a
	h.world = M._free_near(best.world + Vector2(6.5, 2.0))
	h._place()
	if M._hud != null:
		M._hud.floor_card = {}
	await M._wait(0.4)
	print("WARPSFILM begins at frame %d: %d of them" % [Engine.get_process_frames(), most])
	# (the labels of a phone; the glass itself is not read: check_autorun.gd _play)
	if M._touch != null:
		M._touch.on = true
	# (`--still=<name>`: one picture of it as he comes, and no more)
	if M._arg("still") != "":
		await M._wait(0.8)
		await M._snap("%s/%s.png" % [M._arg("shots"), M._arg("still")])
		print("WARPS still: label over %s, %d marks, messages %s" % [M.ChainedRare._near.title, M.ChainedRare.marks.size(), M.loot.msgs.map(func(q): return [q["text"], q["life"]])])
		M.get_tree().quit()
		await M._wait(5.0)
	# (CHAINS: the pack's chains broken, one after another)
	if M.Warps.here == "chains":
		_free_them(best.pack_id)
	return await super(f, life_k)


func _free_them(pack: int) -> void:
	await M._wait(1.2)
	var n := 0
	for cr in M.chained_rares.duplicate():
		if n < 3 and is_instance_valid(cr) and cr.held() and cr.m.pack_id == pack:
			cr.unchain()
			n += 1
			await M._wait(0.5)
