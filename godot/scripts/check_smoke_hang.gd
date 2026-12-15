## THE HANG FOUND BY THE SMOKE MEASURE (15 Dec 2026), LAID AGAIN: `--only=smokehang --shots=<dir>` (`--run=2` the dice, as the measure's
## third run; `--secs=45`). Floor 8 at the same visit (main.gd visit_keep), the level select's Tinkerer, Smoking behind her quick
## attack, every vial aimed at her own feet, against the nearest pack, her life put back each frame. Each frame's clock written to
## <shots>/hang_frames.txt as it goes. Last line: SMOKEHANG.
extends "res://scripts/check_boss_profile.gd"

var screens := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 45.0
	# (`--seq=1`: the measure's own order before it, as it hung: no word three times, then her feet three times; else the one case)
	var seq: Array = [["behind_self", int(M._arg("run")) if M._arg("run") != "" else 2]]
	if M._arg("seq") == "2":
		seq = [["behind_self", 1], ["behind_self", 2]]
	if M._arg("seq") == "1":
		seq = [["nothing", 0], ["nothing", 1], ["nothing", 2], ["behind_self", 0], ["behind_self", 1], ["behind_self", 2]]
	var fa := FileAccess.open("%s/hang_frames.txt" % dir, FileAccess.WRITE)
	var wall0 := Time.get_ticks_msec()
	for c in seq:
		var r: Array = await _hang_fight(str(c[0]), int(c[1]), secs, fa)
		print("SMOKEHANG fight %s run %d: %.1f s played in %d frames, %d ms by the clock, the game held still %d of its frames" % [c[0], int(c[1]) + 1, r[0], r[1], r[2], r[3]])
	var ms := Time.get_ticks_msec() - wall0
	print("SMOKEHANG: %d fights played in %d s by the clock; the gear screen found up and closed before %d of them; %s" % [seq.size(), ms / 1000, screens, "OK" if ms < 900000 else "TOO SLOW"])


func _hang_fight(how: String, run: int, secs: float, fa) -> Array:
	var f := 8
	kind = ""
	seed(4242 + f + 1000 * run)
	_step(fa, "%s run %d: set_class" % [how, run + 1])
	M.set_class("tinkerer", true)
	_step(fa, "restore_run")
	Save.restore_run(M, M.trial_run("tinkerer", f))
	M.visit_keep = {"place": "floor%d" % f, "seed": 90000 + f, "layout": M._files_today("floor%d" % f)}
	M.loot.derive()
	_step(fa, "go_to (paused %s, inventory open %s)" % [M.get_tree().paused, M._inv.visible])
	# (THE CAUSE: a word come by in the last fight, offered at the first quiet moment by the gear screen (loot.gd offer, main.gd
	# offer_word), which holds the game still till it is closed (inventory.gd toggle: paused). A player closes it; this test never
	# did, and the floor's curtain (a tween, held still with the game) never fell. Closed here, and told.)
	if M._inv.visible:
		screens += 1
		_step(fa, "the gear screen was up, the game held still, offering %s: closed" % str(M.loot.offered))
		M._inv.toggle()
	await M.go_to("floor%d" % f, "down")
	_step(fa, "wait")
	await M._wait(1.5)
	_step(fa, "the fight's set-up")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	for side in ["front", "behind"]:
		for k in range(4):
			h.loadout.take(0, side, k)
	if how == "behind_self":
		h.loadout.put(0, "behind", "smoking")
	h.loadout.refresh()
	M.loot.derive()
	var best = null
	var bd := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.summoned:
			var dd: float = m.world.distance_to(h.world)
			if dd < bd:
				bd = dd
				best = m
	h.world = M._free_near(best.world + Vector2(4.5, 0.0))
	h._place()
	var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(best.world) < 7.0)
	for m in near:
		m.wake_up()
	h.unhurt = false
	h.blow_log = []
	var t := 0.0
	var frames := 0
	var still := 0
	var wall0 := Time.get_ticks_msec()
	while t < secs:
		if M.get_tree().paused:
			still += 1
		var tgt = null
		var td := INF
		for m in near:
			if is_instance_valid(m) and not m.dead:
				var dd: float = m.world.distance_to(h.world)
				if dd < td:
					td = dd
					tgt = m
		if tgt == null:
			break
		h.touch_aim[0] = h.world + Vector2(0.15, 0.1) if how == "behind_self" else tgt.world
		h.auto_attack = true
		if fa != null:
			var mm = M.get("minimap")
			fa.store_line("%s run %d frame %d t %.3f her %s alive %d paused %s inv %s inv_page %s map %s level %d" % [how, run + 1, frames, t, h.world, near.filter(func(m): return is_instance_valid(m) and not m.dead).size(), M.get_tree().paused, M._inv.visible, str(M._inv.get("_page")), str(mm.get("big") if mm != null else "-"), M.loot.level])
			fa.flush()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		frames += 1
		h.life = h.max_life
		h.alive = true
		h.blow_log.clear()
	h.touch_aim.erase(0)
	h.auto_attack = false
	for m in near:
		if is_instance_valid(m) and not m.dead:
			m.life = 0.0
	return [t, frames, Time.get_ticks_msec() - wall0, still]


func _step(fa, what: String) -> void:
	print("SMOKEHANG step " + what)
	if fa != null:
		fa.store_line("step " + what)
		fa.flush()
