## FAIR FLOORS, ITS MEASURE (fair.gd):
##   `--only=fairref`: what a blow meets on each floor: the level select's six heroes of it (floor 1: new heroes), their life and Barrier,
##     what their armour and resistances turn; written to assets/fair.json.
##   `--only=fairbook --floors=1,2,...`: every kind on each floor, each rank of it there, and its bosses, made to strike at a hero whom
##     nothing harms and who dodges nothing, at 1, 3 and 6 tiles, their waits cut short, till each of its moves has been seen; each blow
##     weighed at the top of its roll. A line a blow, FAIRBOOK {json}: before (without its words, with them) and after.
extends "res://scripts/check_boss_profile.gd"

const Fair := preload("res://scripts/fair.gd")
const CL := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]


func refs(main, hero, _d: String) -> void:
	M = main
	h = hero
	kind = ""
	var out := {}
	for f in range(1, 21):
		out[str(f)] = []
		for c in CL:
			M.set_class(c, true)
			if f > 1:
				Save.restore_run(M, M.trial_run(c, f))
			M.loot.derive()
			# (the floor's depth his armour is worth at: hero.gd armour_cut)
			if M.place != "floor%d" % f:
				await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
				await M._wait(0.2)
			M.loot.derive()
			out[str(f)].append({"cls": c, "whole": h.max_life + h.max_barrier, "cut": h.armour_cut(), "fire": h.resist("fire"), "frost": h.resist("frost"), "poison": h.resist("poison"), "light": h.resist("lightning")})
		print("FAIRREF %d %s" % [f, JSON.stringify(out[str(f)])])
	var fa := FileAccess.open("res://assets/fair.json", FileAccess.WRITE)
	fa.store_string(JSON.stringify(out))
	fa.close()


func booked(main, hero, _d: String) -> void:
	M = main
	h = hero
	if M._touch != null:
		M._touch.on = false
	for fs in M._arg("floors").split(",", false):
		var f := int(fs)
		kind = ""
		_aside_now()
		await _trial("warrior", f)
		h.unhurt = true
		h.walked = 1000.0
		M.loot.taught = true
		var groups := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead:
				var g := "%s|%s" % [m.kind, "boss" if m.boss else ("champion" if m.champion else ("elite" if m.elite else ""))]
				if not groups.has(g):
					groups[g] = []
				groups[g].append(m)
		var best := {}
		for g in groups:
			# (the one of them that hits hardest, and the one with the most words)
			groups[g].sort_custom(func(a, b): return a.dmg_max > b.dmg_max)
			var them: Array = [groups[g][0]]
			if M._arg("trace") == "1":
				print("BOOK ", f, " ", g, " ", Time.get_ticks_msec())
			var boss: bool = them[0].boss
			# (it alone on the floor while it is weighed, and what it calls up)
			M._monsters.list.clear()
			M._monsters.list.append(them[0])
			await _strikes(them[0], 60.0 if boss or str(them[0].kind) in SIDE else 16.0, best)
		for k in best:
			print("FAIRBOOK " + JSON.stringify(best[k]))
	print("FAIRBOOK DONE")


func _strikes(m, secs: float, best: Dictionary) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	if str(m.kind) == "eye":
		M.practice = true
	Fair.book = []
	Fair._last = []
	var t := 0.0
	var dist := [1.2, 3.2, 6.0]
	m.waits = false
	m.wake_up()
	while t < secs and is_instance_valid(m) and not m.dead:
		h.stats["dodge"] = 0.0
		h.stats["block_chance"] = 0.0
		h._invuln = 0.0
		h.held = 0.0
		h.shield = 0.0
		m.life = maxf(m.life, m.max_life * (1.0 if t < secs * 0.4 else (0.55 if t < secs * 0.7 else 0.2))) if m.boss else m.max_life
		if m.boss and t >= secs * 0.4:
			m.life = m.max_life * (0.55 if t < secs * 0.7 else 0.2)
		# (set down again before it every two seconds, near, at arm's length, far)
		if fmod(t, 2.0) < 0.034 and str(m.kind) != "eye":
			var away: Vector2 = m.face if m.face != Vector2.ZERO else Vector2(1, 0)
			h.world = M._free_near(m.world + away * (float(dist[int(t / 2.0) % 3]) + float(m.r) * 0.5))
			h._place()
		elif str(m.kind) == "eye" and t < 0.05:
			h.world = CF.stone_to_world(Colossus.stone_of(m), 8.5, 6.5)
		m._cd = minf(m._cd, 0.15)
		# (each of a boss's blows at its full weight, not the breath after one: hero.gd hard_until)
		if m.get("hard_until") != null:
			m.hard_until = 0.0
		if m.h2 != null and "cds" in m.h2 and m.h2.cds is Array:
			for i in m.h2.cds.size():
				m.h2.cds[i] = minf(float(m.h2.cds[i]), 1.0)
		await M.get_tree().process_frame
		_aside_now()
		t += M.get_process_delta_time()
	for b in Fair.book:
		# (only what is its own: what another did meanwhile is weighed in its own turn)
		var key := "%d|%s|%s" % [b["f"], b["rank"], b["move"]]
		if not best.has(key) or best[key]["total"] < b["total"]:
			best[key] = b
		best[key]["n"] = int(best[key].get("n", 0)) + 1
	Fair.book = null
	M._monsters.perils.clear()


## (the game's lessons and the gear screen a found word opens put aside: they hold the game)
func _aside_now() -> void:
	M.loot.taught = true
	M.loot.offer = ""
	h.walked = 1000.0
	if M._inv != null and M._inv.visible:
		M._inv.visible = false
	if M._mini != null and M._mini.open != "":
		M._mini.open = ""
	M.get_tree().paused = false
