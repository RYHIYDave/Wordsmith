## THE PHARAOH: HIS POSES (`--only=pharaoh --desert=1 --place=pyramid_floor --shots=<dir> --phone=1266x585 --touch=1`), each in his own
## room with the hero, as the phone shows it: rule, crack, haul, sag, tear, unwound. `WS_STILL=<name>` makes one alone.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## Where the hero stands (tiles from the room's middle), which way he looks, where the camera's middle is (dots from the room's
## middle), and his dead: [picture, x, y, material].
const STILLS := {
	"rule": {"at": Vector2(5.9, 6.9), "look": Vector2(-1, -1), "cam": Vector2(0, 52), "dead": [["lain0", -2.6, 7.6], ["lain2", 7.6, -2.6], ["lain2", 8.0, 6.4], ["lain0", 3.4, 8.6]]},
	"crack": {"at": Vector2(6.7, 1.5), "look": Vector2(0.2, -1), "cam": Vector2(70, 40), "dead": [["lain0", -2.6, 7.6], ["lain2", 5.4, 6.0], ["lain0", 1.6, 8.4]]},
	"haul": {"at": Vector2(7.2, 2.5), "look": Vector2(-1, -0.4), "cam": Vector2(50, 40), "dead": [["lain0", -2.6, 7.6], ["lain2", 8.2, -2.8], ["lain2", 4.6, 8.4]]},
	"sag": {"at": Vector2(1.7, 7.5), "look": Vector2(-0.6, -1), "cam": Vector2(20, 45), "dead": [["mummy1", 3.7, 3.4, "burn"], ["mummy0", 5.6, 2.0, "burn"], ["mummy1", 7.0, 0.95, "burn"], ["mummy0", 7.9, 3.6], ["mummy1", 5.4, 6.2], ["lain2", 8.4, 7.0]]},
	"tear": {"at": Vector2(5.2, 7.7), "look": Vector2(-0.6, -1), "cam": Vector2(0, 30), "dead": [["wall:mummy_x1", -6.2, 3.84], ["wall:mummy_x2", -6.2, 5.08], ["wall:mummy_y1", 3.84, -6.2], ["wall:mummy_y2", 5.08, -6.2], ["lain1", 8.1, 2.7], ["lain1", -0.6, 7.3], ["lain1", 6.7, -1.6], ["mummy0", 8.4, 5.2], ["mummy1", 1.4, 8.6], ["lain1", 2.9, 8.9]]},
	"unwound": {"at": Vector2(5.4, 4.6), "look": Vector2(-0.3, -1), "cam": Vector2(20, 14), "dead": [["mummy0", 7.6, 3.4], ["mummy0", 8.3, 6.0], ["mummy1", 1.9, 7.6], ["mummy1", 3.6, 8.4], ["mummy0", 7.9, 0.4], ["mummy1", -0.6, 6.4]]},
}


func run(M, h, dir: String) -> void:
	M.loot.taught = true
	h.walked = 9999.0
	h.unhurt = true
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.5)
		M.go_to("pyramid_floor", "start")
		await M._wait(1.5)
	var P = M.pyramid
	if P == null or P.get("king") == null:
		print("PHARAOH WRONG: the switch is off (--desert=1 --place=pyramid_floor)")
		return
	var K = P.king
	for G in P._mirrors:
		G["i"] = int(G["right"])
		G["way"] = G["outs"][G["i"]]
	P._door_open = true
	P._door = 0.99
	h.world = K.at + Vector2(5, 5)
	h.home = h.world
	# (the floor's chests are not for his fight)
	for i in P._props.keys():
		var c: Dictionary = P._props[i][0]
		if Vector2(c["x"], c["y"]).distance_to(K.at) < 13.0:
			P._props[i][1].visible = false
			M.map.props.erase(c)
			P._props.erase(i)
	P._stream(true)
	await M._wait(2.5)
	for k in STILLS:
		if OS.has_environment("WS_STILL") and OS.get_environment("WS_STILL") != k:
			continue
		var s: Dictionary = STILLS[k]
		h.world = K.at + s["at"]
		h.home = h.world
		h.face = (s["look"] as Vector2).normalized()
		K.pose(k)
		for e in s["dead"]:
			K.one_of_his(e[0], e[1], e[2], e[3] if e.size() > 3 else "own")
		# (the figures that have stepped off his walls)
		for i in P._fig.size():
			var f: Dictionary = P._fig[i]
			if float(f["at"]) in [K.at.x - 6.5, K.at.y - 6.5] and absf(float(f["along"]) - (K.at.y if f["x"] else K.at.x) - 4.46) < 0.8 and float(P.land["figures"][i][6]) < 1.0:
				f["k"] = "spear"
				P._dress(i, "gone" if k in ["tear", "unwound"] else "spear", "on")
		await M._wait(0.6)
		h.world = K.at + s["at"]
		h.face = (s["look"] as Vector2).normalized()
		h.lean = Iso.to_screen(K.at.x, K.at.y) + s["cam"] - Iso.to_screen(h.world.x, h.world.y) + Vector2(0, 24)
		if k == "haul":
			# (drawn off his feet by the breast: his heels go before him)
			h._sprite.rotation = 0.34
			K.pose(k)
			for e in s["dead"]:
				K.one_of_his(e[0], e[1], e[2])
		await M._wait(0.25)
		h.life = h.max_life
		await M._snap_plain(dir + "/" + k + ".png")
		h._sprite.rotation = 0.0
		var held := 0
		for b in K.bands:
			held += 1 if b.shown else 0
		print("PHARAOH %s: %d bands" % [k, held])
	print("PHARAOH DONE")
