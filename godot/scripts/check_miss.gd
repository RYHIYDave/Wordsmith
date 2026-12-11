## A BLOW HE DODGES: MISS over the enemy's head, not DODGE over his (hero.gd _miss_over; the queue's card
## show-miss-over-the-enemy-s-head-instead-of-dodge; his words, 10 Dec 2026, 21:30: “Change the “dodge” over the hero’s head to a
## “miss” over the enemy’s head”).
##   xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=miss --shots=<dir> [--phone=1266x585 --touch=1]
## On floor 1, a skeleton beside him, his dodge made sure: its blows on him dodged, MISS rises over its head (none over his, no
## DODGE anywhere); a mark of a monster's dodged (perils.gd, the blow's maker in blow_by), MISS over that monster; a blow of no
## one's, MISS where it came from. A picture. A line a step; the last begins MISS:.
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MISS %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


func _texts() -> Array:
	return h.fx.floaters.filter(func(f): return f["t"] < 0.05)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	print("A BLOW HE DODGES: MISS OVER THE ENEMY'S HEAD (hero.gd _miss_over)")
	await M.go_to("floor1", "start")
	# (the floor's name over the screen gone first, for the picture)
	await M._wait(4.5)
	var m = null
	for x in M._monsters.list:
		if is_instance_valid(x) and not x.dead and x.h2 == null and not x.elite and not x.boss:
			m = x
			break
	if m == null:
		_line(false, "a plain monster on floor 1 to strike him")
		print("MISS: %d of %d as they should be; not: %s" % [n - bad.size(), n, str(bad)])
		return
	for x in M._monsters.list.duplicate():
		if is_instance_valid(x) and x != m:
			x.visible = false
			x.queue_free()
			M._monsters.list.erase(x)
	m.world = M._spot_near(h.world + Vector2(1.2, 0.0), 1.0, h.world)
	m.state = "sleep"
	await M._wait(0.5)
	h.stats["dodge"] = 1.0e6
	var chance: float = h.dodge_chance()
	# --- its own blows
	var misses := 0
	var over_it := 0
	var over_him := 0
	var dodge_words := 0
	var head_z := 0.0
	var tries := 0
	var snapped := false
	while misses < 3 and tries < 60:
		tries += 1
		h.blow_by = null
		h._invuln = 0.0
		m.harm_hero(h, 5.0)
		for f in _texts():
			if f["text"] == "DODGE":
				dodge_words += 1
			if f["text"] != "MISS":
				continue
			misses += 1
			if Vector2(f["x"], f["y"]).distance_to(m.world) < 0.01:
				over_it += 1
				head_z = f["z"]
			if Vector2(f["x"], f["y"]).distance_to(h.world) < 0.3:
				over_him += 1
		# (the picture: the first MISS, risen a little)
		if misses == 1 and dir != "" and not snapped:
			snapped = true
			await M._wait(0.25)
			await M._snap(dir + "/miss_over_the_enemy.png")
			print("  picture miss_over_the_enemy.png")
			await M._wait(0.6)
		await M._wait(0.05)
	var sp = m._sprite
	var top: float = -float(sp.offset.y) * float(sp.scale.y) / 2.0
	_line(misses >= 3 and over_it == misses and over_him == 0 and dodge_words == 0, "%s's blows on him, his dodge %.0f%%: %d dodged in %d, MISS over its head every time (%d), none over his (%d), no DODGE (%d)" % [m.kind, chance * 100.0, misses, tries, over_it, over_him, dodge_words])
	_line(head_z >= top and head_z <= top + 30.0, "the MISS rises from over its head: %.0f up (its picture %.0f high)" % [head_z, top])
	# --- a mark of the monster's (perils.gd: the blow's maker in blow_by, no src)
	var ok_mark := false
	for k in 40:
		h.blow_by = m
		h._invuln = 0.0
		h.hurt_by(5.0, "phys", [], {}, null, h.world + Vector2(0.5, 0.5))
		h.blow_by = null
		var hit := _texts().filter(func(f): return f["text"] == "MISS")
		if not hit.is_empty():
			ok_mark = Vector2(hit[0]["x"], hit[0]["y"]).distance_to(m.world) < 0.01
			break
		await M._wait(0.05)
	_line(ok_mark, "a mark of its making dodged (its maker known only as the blow's): MISS over the monster's head")
	# --- a blow of no one's
	await M._wait(0.2)
	var at: Vector2 = h.world + Vector2(-1.5, 0.0)
	var ok_none := false
	for k in 40:
		h._invuln = 0.0
		h.hurt_by(5.0, "phys", [], {}, null, at)
		var hit := _texts().filter(func(f): return f["text"] == "MISS")
		if not hit.is_empty():
			ok_none = Vector2(hit[hit.size() - 1]["x"], hit[hit.size() - 1]["y"]).distance_to(at) < 0.01
			break
		await M._wait(0.05)
	_line(ok_none, "a blow of no one's dodged: MISS where it came from")
	print("MISS: %d of %d as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])
