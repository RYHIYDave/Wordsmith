## THE OPEN DUNES' PICTURES (`--only=dunes --desert=1 --place=dunes --shots=<dir> --phone=1266x585 --touch=1`): the hero and about twenty
## of the game's own monsters at each of its three spots, as the phone shows them: entrance.png, middle.png, boss.png; and a line of
## what was measured. The monsters stand in for the desert's own.
extends RefCounted


func run(main, hero, dir: String) -> void:
	var D = main.desert
	if D == null:
		print("DUNES WRONG: the switch is off (--desert=1 --place=dunes)")
		return
	main.loot.taught = true
	for m in main._monsters.list:
		m.set_meta("spot", m.world)
	# (the place's name come and gone; no lesson over a picture)
	hero.walked = 9999.0
	# (out of the horde's reach till then)
	hero.world = Vector2(8, 8)
	hero.home = hero.world
	await main._wait(6.0)
	for k in ["start", "middle", "boss"]:
		var s: Array = D.land["spots"][k]
		var at := Vector2(s[0], s[1])
		hero.world = at
		hero.home = at
		var here: Array = []
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead:
				var mine: bool = (m.get_meta("spot") as Vector2).distance_to(at) < 16.0
				if mine:
					m.world = m.get_meta("spot")
					here.append(m)
		# (the way each has come, laid as they would have left it, and the hero's own)
		var i := 0
		for m in here:
			if m.kind != "vulture":
				var from: Vector2 = m.world + (m.world - at).normalized().rotated(0.5 * sin(i * 1.7)) * 11.0
				D.trail(from, m.world, m.r, 1.0 + fmod(i * 3.7, 9.0), 0.8, i)
			i += 1
		D.trail(at + Vector2(-9, 3.5), at, 0.36, 0.0, 0.5, 2.0)
		# (THE LOOT'S COLOURS ON THE SAND: a piece of each rarity and three words, on the open sand and in the shade)
		if k == "middle":
			for q in 4:
				var it: Dictionary = main.loot.roll_gear(1)
				it["rarity"] = q
				main.loot._drop("gear", at + [Vector2(3.4, -0.6), Vector2(3.0, 1.6), Vector2(2.4, 3.4), Vector2(4.6, 1.0)][q], it["icon"], {"item": it})
			for q in 3:
				main.loot._word(at + [Vector2(-0.6, 3.4), Vector2(1.6, 5.6), Vector2(4.6, 4.2)][q], ["fire", "frost", "swift"][q], true)
		await main._wait(0.8)
		hero.life = hero.max_life
		var up: float = D.at(hero.world.x, hero.world.y)
		var most := 0.0
		for m in here:
			most = maxf(most, absf(D.at(m.world.x, m.world.y) - up))
		await main._snap_plain(dir + "/" + {"start": "entrance", "middle": "middle", "boss": "boss"}[k] + ".png")
		print("DUNES %s: %d monsters, the hero's feet at %d, the furthest of them from his height %d (picture pixels)" % [k, here.size(), roundi(up), roundi(most)])
	print("DUNES DONE")
