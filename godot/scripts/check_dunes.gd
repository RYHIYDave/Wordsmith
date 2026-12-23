## THE OPEN DUNES' PICTURES (`--only=dunes --desert=1 --place=dunes --shots=<dir> --phone=1266x585 --touch=1`): the hero and about twenty
## of the game's own monsters at each of its three spots, as the phone shows them: entrance.png, middle.png, boss.png; and a line of
## what was measured. The monsters stand in for the desert's own.
extends RefCounted


func run(main, hero, dir: String) -> void:
	var D = main.desert
	if D == null:
		print("DUNES WRONG: the switch is off (--desert=1 --place=dunes)")
		return
	await main._wait(1.0)
	for m in main._monsters.list:
		m.set_meta("spot", m.world)
	for k in ["start", "middle", "boss"]:
		var s: Array = D.land["spots"][k]
		var at := Vector2(s[0], s[1])
		hero.world = at
		hero.home = at
		hero.life = hero.max_life
		# (those of the other spots held where they are)
		var here: Array = []
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead:
				var mine: bool = (m.get_meta("spot") as Vector2).distance_to(at) < 16.0
				m.set_process(mine)
				if mine:
					here.append(m)
		# (the way each has come, laid as they would have left it, and the hero's own)
		var i := 0
		for m in here:
			if m.kind != "vulture":
				var from: Vector2 = m.world + (m.world - at).normalized().rotated(0.5 * sin(i * 1.7)) * 11.0
				D.trail(from, m.world, m.r, 1.0 + fmod(i * 3.7, 9.0), 0.8, i)
			i += 1
		D.trail(at + Vector2(-9, 3.5), at, 0.36, 0.0, 0.5, 2.0)
		await main._wait(1.1)
		var up: float = D.at(hero.world.x, hero.world.y)
		var most := 0.0
		for m in here:
			most = maxf(most, absf(D.at(m.world.x, m.world.y) - up))
		await main._snap_plain(dir + "/" + {"start": "entrance", "middle": "middle", "boss": "boss"}[k] + ".png")
		print("DUNES %s: %d monsters, the hero's feet at %d, the furthest of them from his height %d (picture pixels); a frame %.1f ms" % [k, here.size(), roundi(up), roundi(most), 1000.0 / maxf(1.0, Engine.get_frames_per_second())])
	print("DUNES DONE")
