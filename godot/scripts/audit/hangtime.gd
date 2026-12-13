## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance): HOW MUCH OF A FIGHT CAN THE BRAWLER SPEND UNTOUCHABLE IN THE AIR?
##   --only=audit_hangtime --shots=<dir>   (WS_HANG_FLOOR 15, WS_HANG_SECS 45)
## The level select's Brawler for the floor, set down 3 tiles from the nearest pack, woken. A player who swipes at the nearest enemy
## whenever he can (his jump and its flying blows) and taps between. Three ways: no talents; Hang Time alone (with the two it hangs
## from); Light Feet, Stoke, Hang Time and Momentum (four points, his at level 20). Watched: the share of the time nothing can hurt
## him (hero.gd _invuln), and the harm that reached him (his Barrier and life falling), each frame; his life put back each frame.
extends "res://scripts/check_boss_profile.gd"

var _o: Array = []


func _say(s: String) -> void:
	_o.append(s)
	print("AUDITHANG " + s)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M._touch != null:
		M._touch.on = false
	var f := int(OS.get_environment("WS_HANG_FLOOR")) if OS.has_environment("WS_HANG_FLOOR") else 15
	var secs := float(OS.get_environment("WS_HANG_SECS")) if OS.has_environment("WS_HANG_SECS") else 45.0
	for set in [[], ["vlightfeet", "vstoke", "vhangtime"], ["vlightfeet", "vstoke", "vhangtime", "vmomentum"]]:
		seed(777)
		await _one(f, set, secs)
	var fa := FileAccess.open("%s/audit_hangtime.txt" % d, FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(_o) + "\n")
		fa.close()


func _one(f: int, set: Array, secs: float) -> void:
	kind = ""
	await _trial("brawler", f)
	h.talents = set.duplicate()
	h.talents_changed()
	M.loot.derive()
	var best = null
	var bd := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss:
			var dd: float = m.world.distance_to(h.world)
			if dd < bd:
				bd = dd
				best = m
	h.world = M._free_near(best.world + Vector2(3.0, 0.0))
	h._place()
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(best.world) < 7.0:
			m.wake_up()
	var t := 0.0
	var safe := 0.0
	var harm := 0.0
	var hits := 0
	var jumps := 0
	var pb: float = h.barrier
	var pl: float = h.life
	var cool := 0.0
	var wall := Time.get_ticks_msec()
	var stood := 0
	while t < secs and Time.get_ticks_msec() - wall < 240000:
		# (anything that stands the game still, a page or a banner, put away: the clock must run)
		if M.get_tree().paused:
			M.get_tree().paused = false
			stood += 1
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var near = h.monsters.nearest(h.world, 8.0)
		if near != null:
			h.auto_lunge = near.world
			h.auto_attack = true
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if h._invuln > 0.0:
			safe += dt
		var lost: float = maxf(0.0, pb - h.barrier) + maxf(0.0, pl - h.life)
		if lost > 0.5:
			harm += lost
			if cool <= 0.0:
				hits += 1
			cool = 0.2
		cool -= dt
		h.life = h.max_life
		pb = h.barrier
		pl = h.life
		var all: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
		if all.is_empty():
			break
	if stood > 0:
		_say("  (the game stood still %d times and was let go)" % stood)
	_say("floor %d, the Brawler level %d, talents %s: %.0f s; nothing could hurt him %.0f%% of it; harm reached him %d times (%.0f a minute), %.0f in all = %.0f%% of his life+barrier a minute" % [f, M.loot.level, str(set), t, 100.0 * safe / t, hits, 60.0 * hits / t, harm, 100.0 * harm / t * 60.0 / maxf(1.0, h.max_life + h.max_barrier)])
