## THE LAUNCH AUDIT, brawler-hang (14 Dec 2026, measure only, never merged): how much of a fight the Brawler is untouchable.
##   --only=audit_hang2 --shots=<dir>  (WS_HANG_FLOOR 17, WS_HANG_SECS 60, WS_HANG_RUNS 2)
## The level select's Brawler of the floor (level 22 on floor 17), against the floor's boss alone (the rest of the floor gone) and
## against a pack (set down in its middle, woken); each with no talents and with Light Feet, Stoke, Hang Time and Momentum.
## DRIVEN: every frame he walks at his target (the boss, or the pack's nearest) when more than 1.4 tiles off, taps his quick attack,
## and swipes at it (his jump: brawler.gd reads h.auto_lunge) whenever the game lets him: so he jumps each time the jump is ready.
## They cannot die (their life put back each frame), so each fight runs its whole time. A fall stands him up whole (practice). Measured: the share of the time nothing can hurt him (hero.gd _invuln), his longest
## unbroken stretch, the jumps he made, the harm that reached him (his Barrier and life falling) a minute.
extends "res://scripts/check_boss_profile.gd"

var _o: Array = []


func _say(s: String) -> void:
	_o.append(s)
	print("AUDITHANG2 " + s)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M._touch != null:
		M._touch.on = false
	var f := int(OS.get_environment("WS_HANG_FLOOR")) if OS.has_environment("WS_HANG_FLOOR") else 17
	var secs := float(OS.get_environment("WS_HANG_SECS")) if OS.has_environment("WS_HANG_SECS") else 60.0
	var runs := int(OS.get_environment("WS_HANG_RUNS")) if OS.has_environment("WS_HANG_RUNS") else 2
	for what in (OS.get_environment("WS_HANG_WHAT").split(" ") if OS.has_environment("WS_HANG_WHAT") else ["boss", "pack"]):
		for set in [[], ["vlightfeet", "vstoke", "vhangtime", "vmomentum"]]:
			for r in runs:
				seed(9100 + r)
				await _one(f, what, set, secs)
	var fa := FileAccess.open("%s/audit_hang2.txt" % d, FileAccess.WRITE)
	fa.store_string("\n".join(_o) + "\n")
	fa.close()


func _one(f: int, what: String, set: Array, secs: float) -> void:
	kind = ""
	await _trial("brawler", f)
	var boss = _boss_of()
	var foes: Array = []
	if what == "boss":
		for m in M._monsters.list:
			if is_instance_valid(m) and m != boss:
				m.queue_free()
		await M._wait(0.2)
		h.world = M._free_near(boss.world + boss.face * 5.0)
		boss.wake_up()
		foes = [boss]
	else:
		# (a pack: the biggest one not the boss's, he set down at its middle)
		var packs := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and int(m.pack_id) >= 0:
				if not packs.has(m.pack_id):
					packs[m.pack_id] = []
				packs[m.pack_id].append(m)
		var best: Array = []
		for k in packs:
			if (packs[k] as Array).size() > best.size():
				best = packs[k]
		var mid := Vector2.ZERO
		for m in best:
			mid += m.world
		mid /= best.size()
		h.world = M._free_near(mid + Vector2(1.5, 0.0))
		for m in best:
			m.wake_up()
			# (a blow that kills at once would end it before its life is put back: their life made a thousand times)
			m.max_life *= 1000.0
			m.life = m.max_life
		foes = best
	_plain()
	h.practice = true
	h.talents = set.duplicate()
	h.talents_changed()
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h._place()
	var t := 0.0
	var safe := 0.0
	var run_safe := 0.0
	var longest := 0.0
	var harm := 0.0
	var hits := 0
	var cool := 0.0
	var pb: float = h.barrier
	var pl: float = h.life
	var falls := 0
	var stood := 0
	var jumps := 0
	var cd_was := 0.0
	var wall := Time.get_ticks_msec()
	while t < secs and Time.get_ticks_msec() - wall < 300000:
		if M.get_tree().paused:
			M.get_tree().paused = false
			stood += 1
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var live: Array = foes.filter(func(m): return is_instance_valid(m) and not m.dead)
		if live.is_empty():
			break
		live.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
		var tg = live[0]
		var to: Vector2 = tg.world - h.world
		h.auto_dir = to.normalized() if to.length() > 1.4 + float(tg.r) else Vector2.ZERO
		h.auto_attack = true
		h.auto_lunge = tg.world
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		# (they cannot die, so the fight goes on the whole time: their life put back each frame)
		for m in live:
			if is_instance_valid(m) and not m.dead:
				m.life = m.max_life
		if h._invuln > 0.0:
			safe += dt
			run_safe += dt
			longest = maxf(longest, run_safe)
		else:
			run_safe = 0.0
		if h.kit != null and h.kit.get("cd") is Array and (h.kit.cd as Array).size() > 2:
			var c: float = float(h.kit.cd[2])
			if c > cd_was + 0.5:
				jumps += 1
			cd_was = c
		var lost: float = maxf(0.0, pb - h.barrier) + maxf(0.0, pl - h.life)
		if h.life >= h.max_life - 0.5 and pl < h.max_life * 0.5:
			falls += 1
			lost = 0.0
		if lost > 0.5:
			harm += lost
			if cool <= 0.0:
				hits += 1
			cool = 0.2
		cool -= dt
		pb = h.barrier
		pl = h.life
	h.auto_dir = Vector2.ZERO
	_say("floor %d, the Brawler level %d, against %s (%s), talents %s: %.0f s; untouchable %.0f%% of it, longest unbroken %.1f s; %d jumps; harm reached him %d times (%.1f a minute), %.0f a minute = %.0f%% of his life+barrier a minute; falls %d%s" % [f, M.loot.level,
		what, ", ".join(foes.map(func(m): return str(m.kind)).slice(0, 3)) if not foes.is_empty() else "-", str(set), t, 100.0 * safe / maxf(0.01, t), longest, jumps, hits, 60.0 * hits / maxf(0.01, t),
		60.0 * harm / maxf(0.01, t), 100.0 * harm / maxf(0.01, t) * 60.0 / maxf(1.0, h.max_life + h.max_barrier), falls, (" (the game stood still %d times, let go)" % stood) if stood > 0 else ""])
