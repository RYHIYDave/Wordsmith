## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance; never merged into the game): CAN A TINKERER KEEP A SMOKE CLOUD UP
## FOR EVER?  --only=audit_smoke --shots=<dir>   (WS_SMOKE_FLOORS "4 12": the floors whose test Tinkerer is used; WS_SMOKE_SECS 45)
## The level select's Tinkerer for the floor, her quick attack with Smoking behind it (of Smoke) and nothing else behind, set down
## 4.5 tiles from the nearest pack, woken. A player who aims every vial at her own feet (the thumb's aim put on her, as touch.gd
## does) and taps as fast as the game lets her, standing still. Then the same with nothing behind. Watched: the share of the time
## she stands in a cloud of her own, the longest unbroken stretch, the blows landed on her by each kind (by name), the monsters
## that stood still in no move all the while. Nothing harms her (her life put back each frame); the blows are counted as they come.
extends "res://scripts/check_boss_profile.gd"

var _o: Array = []


func _say(s: String) -> void:
	_o.append(s)
	print("AUDITSMOKE " + s)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var floors := (OS.get_environment("WS_SMOKE_FLOORS") if OS.has_environment("WS_SMOKE_FLOORS") else "4 12").split(" ", false)
	var secs := float(OS.get_environment("WS_SMOKE_SECS")) if OS.has_environment("WS_SMOKE_SECS") else 45.0
	for fs in floors:
		for with in [true, false]:
			seed(4242)
			await _one(int(fs), with, secs)
	var fa := FileAccess.open("%s/audit_smoke.txt" % d, FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(_o) + "\n")
		fa.close()


func _one(f: int, with: bool, secs: float) -> void:
	kind = ""
	await _trial("tinkerer", f)
	# (her quick attack's behind emptied, then Smoking put there)
	for side in ["behind"]:
		for k in range(4):
			h.loadout.take(0, side, k)
	var why := ""
	if with:
		why = h.loadout.put(0, "behind", "smoking")
	h.loadout.refresh()
	M.loot.derive()
	var r: Dictionary = h.loadout.r(0)
	# (the nearest pack that is awake-able and not a boss)
	var best = null
	var bd := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.summoned:
			var dd: float = m.world.distance_to(h.world)
			if dd < bd:
				bd = dd
				best = m
	if best == null:
		_say("floor %d: no monster" % f)
		return
	h.world = M._free_near(best.world + Vector2(4.5, 0.0))
	h._place()
	var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(best.world) < 7.0)
	for m in near:
		m.wake_up()
	h.unhurt = true
	h.blow_log = []
	var t := 0.0
	var inside := 0.0
	var run_in := 0.0
	var longest := 0.0
	var by := {}
	var stood := {}
	var awake := {}
	var cw = h.get("_cw")
	while t < secs:
		h.touch_aim[0] = h.world + Vector2(0.15, 0.1)
		h.auto_attack = true
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		var inn := false
		if cw != null:
			for c in cw.clouds:
				if h.world.distance_to(Vector2(c["x"], c["y"])) <= float(c["r"]):
					inn = true
		if inn:
			inside += dt
			run_in += dt
			longest = maxf(longest, run_in)
		else:
			run_in = 0.0
		for lb in h.blow_log:
			if lb.get("dodged", false):
				continue
			var src = lb.get("by")
			var k: String = str(src.kind) if src != null and is_instance_valid(src) else "other"
			by[k] = int(by.get(k, 0)) + 1
		h.blow_log.clear()
		for m in near:
			if is_instance_valid(m) and not m.dead and not str(m.state) in ["sleep", "rise"]:
				var id: int = m.get_instance_id()
				awake[id] = float(awake.get(id, 0.0)) + dt
				var a = _act(m)
				if (a == null or (a is Dictionary and a.is_empty())) and str(m.state) == "chase" and m.world.distance_to(h.world) > 2.5:
					stood[id] = float(stood.get(id, 0.0)) + dt
	h.touch_aim.erase(0)
	var kinds := {}
	for m in near:
		if is_instance_valid(m):
			kinds[str(m.kind)] = int(kinds.get(str(m.kind), 0)) + 1
	var st := 0.0
	var aw := 0.0
	for id in awake:
		aw += float(awake[id])
		st += float(stood.get(id, 0.0))
	_say("floor %d, the Tinkerer level %d, %s (put: '%s'; smoke_cloud %.1f s): %.0f s, in a cloud of her own %.0f%% of it, longest unbroken %.1f s; blows landed on her %s (all %d); the %d near her (%s) stood still in no move, him >2.5 tiles off, %.0f%% of their awake time" % [
		f, M.loot.level, "Smoking behind her quick attack" if with else "nothing behind", why, float(r.get("smoke_cloud", 0.0)), t, 100.0 * inside / t, longest,
		str(by), by.values().reduce(func(a, b): return a + b, 0), near.size(), str(kinds), 100.0 * st / maxf(0.01, aw)])
