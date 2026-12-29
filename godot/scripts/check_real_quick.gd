## A REAL HERO, SOONER (`--only=realquick`, else as check_real_hero.gd): what he finds, buys, learns and lays between the levels as there, but nobody is fought: of each level's enemies so many fall at once
## (`--share=0.8`; its boss always), by his own hand, and what they drop is his. For measuring what heroes of one level do against each other; his way there is not proved by it.
extends "res://scripts/check_real_hero.gd"


func _level(n: int, c: String) -> void:
	M.portal = {"level": n, "card": c, "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M.endless = 0
	if PR.floor_of(M) == PR.LAST_HALL:
		M.go_final()
	else:
		M.go_warp("floor%d" % PR.floor_of(M))
	await _go(1.0)
	h.unhurt = true
	var share := float(M._arg("share")) if M._arg("share") != "" else 0.8
	var kills := 0
	for turn in 3:
		for m in M._monsters.list.duplicate():
			if not is_instance_valid(m) or m.dead or (not m.boss and turn == 0 and _rng.randf() > share):
				continue
			if turn > 0 and not m.boss:
				continue
			m.held_in = false
			m.last_skill = 0
			m.life = 1.0
			m.damage(1e9, "phys", false, false, [], false, false, 0)
			kills += 1
		await _go(1.0)
		M.loot.offer = ""
	for p in M.map.props:
		if str(p["kind"]) == "chest" and int(p["state"]) == 0 and _rng.randf() < 0.5:
			p["state"] = 1
			M.loot.from_chest(Vector2(p["x"], p["y"]), false)
	await _go(0.3)
	_gather(1e9)
	h.revive(0.0)
	print("REALLEVEL " + JSON.stringify({"n": n, "card": c, "kills": kills, "left": M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size(), "level": M.loot.level, "gold": M.loot.gold}))
