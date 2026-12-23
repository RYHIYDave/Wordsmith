## THE PYRAMID'S PICTURES (`--only=pyramid --desert=1 --place=pyramid --shots=<dir> --phone=1266x585 --touch=1`): the hero and twenty of
## the game's own monsters in each of its stills, as the phone shows them: corridor, mirror, throne, risen, unwound. `WS_STILL=<name>`
## makes one of them alone.
extends RefCounted


func run(main, hero, dir: String) -> void:
	var P = main.pyramid
	if P == null:
		print("PYRAMID WRONG: the switch is off (--desert=1 --place=pyramid)")
		return
	main.loot.taught = true
	var spots: Dictionary = P._json("spots")
	var list: Array = main._monsters.list
	var home := []
	for m in list:
		home.append(m.world)
	hero.walked = 9999.0
	hero.world = Vector2(4, 4)
	hero.home = hero.world
	await main._wait(6.0)
	var gold: Dictionary = P.land["rooms"]["gold"]
	var C: Dictionary = P.land["rooms"]["corridor"]
	var gone := []
	for f in C["walls"]:
		if f.get("gone", false):
			gone.append(float(f["along"]))
	# (one of the rank still coming out of his shape; one out, a step from his)
	P.mummy("out", C, gone[0] - 1.1, -0.3)
	P.mummy("step", C, gone[1] + 0.1, -1.95)
	for k in ["corridor", "mirror", "throne", "risen", "unwound"]:
		if OS.has_environment("WS_STILL") and OS.get_environment("WS_STILL") != k:
			continue
		var s: Dictionary = spots[k]
		if s["room"] == "gold":
			P.king({"throne": "seated", "risen": "risen", "unwound": "unwound"}[k], 0.0 if k == "throne" else 1.7, 0.0 if k == "throne" else 1.7)
		hero.world = Vector2(s["hero"][0], s["hero"][1])
		hero.home = hero.world
		var here := 0
		for i in list.size():
			var m = list[i]
			var mine: bool = i >= int(s["from"]) and i < int(s["from"]) + 20
			m.world = home[i] if mine else Vector2(4, 70)
			here += 1 if mine else 0
		await main._wait(0.7)
		# (each set back to its place: the still is of the place, not of the fight)
		for i in range(int(s["from"]), int(s["from"]) + 20):
			list[i].world = home[i]
		hero.life = hero.max_life
		await main.get_tree().process_frame
		await main.get_tree().process_frame
		await main._snap_plain(dir + "/" + k + ".png")
		print("PYRAMID %s: %d monsters" % [k, here])
	print("PYRAMID DONE")
