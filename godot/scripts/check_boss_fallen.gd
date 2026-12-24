## A BOSS THAT HAS FALLEN HURTS NOBODY, ITS CHECK (boss_fallen.gd): `--only=bossfallen --bossfallen=1 [--boss=warden,queen,...]`: each
## boss and side boss on his floor, woken, the hero in his reach, unhurt till then; killed in the middle of each of his moves in turn
## (as the move's own blow is about to land, or a mark of his lies under the hero), then the hero, his life let go of, watched for five
## seconds, standing where he is. A line a boss: what was kept from him, and why; the least his life came to. What of the boss's marks
## was gone in the first tenth of a second is named, to be looked at. `--bossfallen=0`: how it was.
extends "res://scripts/check_boss_profile.gd"

const BF := preload("res://scripts/boss_fallen.gd")
const Hero_ := preload("res://scripts/hero.gd")
var n := 0
var bad: Array = []


func run(main, hero, _d: String) -> void:
	M = main
	h = hero
	if M._touch != null:
		M._touch.on = false
	var kinds: Array = M._arg("boss").split(",", false) if M._arg("boss") != "" else FLOOR_OF.keys()
	for k in kinds:
		kind = k
		var times := 0
		var lost := 0.0
		var hits := 0
		var theirs := 0
		var why := {}
		var gone := {}
		var moves := {}
		for round_ in (int(M._arg("rounds")) if M._arg("rounds") != "" else 3):
			seed(100 + round_)
			var r: Dictionary = await _one(round_, moves)
			if r.is_empty():
				continue
			times += 1
			lost = maxf(lost, r["lost"])
			hits += r["hits"]
			theirs += r["others"]
			for w in r["why"]:
				why[w] = int(why.get(w, 0)) + r["why"][w]
			for g in r["gone"]:
				gone[g] = true
		n += 1
		var ok := times > 0 and hits == 0
		if not ok:
			bad.append(k)
		print("BOSSFALLEN %-11s %s: killed %d times in %s; life lost in the five seconds after %.0f%% (%d times); by the floor's other living foes, after the second, %d times; kept from him %s; marks that went with him, faded: %s" % [k, "OK" if ok else "WRONG", times, str(moves.keys()), lost * 100.0, hits, theirs, str(why), str(gone.keys())])
	print("BOSSFALLEN DONE (%s): %d bosses, %d WRONG %s" % ["on" if BF.BOSS_FALLEN else "off", n, bad.size(), str(bad)])


func _one(round_: int, moves: Dictionary) -> Dictionary:
	_aside_now()
	await _trial("warrior", FLOOR_OF[kind])
	print("BF trial ", kind, " ", Time.get_ticks_msec())
	var boss = _boss_of()
	if boss == null:
		return {}
	h.unhurt = true
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	if kind == "eye":
		M.practice = true
		h.world = CF.stone_to_world(Colossus.stone_of(boss), 8.5, 6.5)
	else:
		h.world = M._free_near(boss.world + boss.face * 3.0)
	h._place()
	# (only what stands near him kept, that the rest of the floor does not take the run's time)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and m != boss and m.world.distance_to(boss.world) > 14.0:
			M._monsters.list.erase(m)
			m.queue_free()
	M.boss_fight_begun(h.world)
	boss.wake_up()
	# (the other of a pair dead already)
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and m != boss and PAIR.has(kind):
			m._die()
	BF.forget()
	# (at half his life: his young, his shapes, his worst)
	boss.life = boss.max_life * [0.95, 0.6, 0.3, 0.12][round_ % 4]
	var t := 0.0
	var laid := 0.0
	var act = null
	h.blow_log = []
	while t < 18.0:
		await M.get_tree().process_frame
		_aside_now()
		if not is_instance_valid(boss) or boss.dead:
			break
		if OS.has_environment("WS_BF_TRACE") and Engine.get_process_frames() % 150 == 0:
			print("BF ", kind, " ", round_, " t ", t, " paused ", M.get_tree().paused, " state ", boss.state, " perils ", M._monsters.perils.list.size(), " foes ", M._monsters.list.size(), " ms ", Time.get_ticks_msec())
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		var d: float = h.world.distance_to(boss.world)
		if kind != "eye":
			var to: Vector2 = (boss.world - h.world).normalized()
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if d > 2.2 + boss.r else Vector2.ZERO
		if h.blow_log.size() > 0:
			laid = t
			h.blow_log.clear()
		act = _act(boss)
		# (not before he has shown something; then as a move of his not yet killed in is under way, or lies there)
		if t > 3.0 and act != null and not moves.has(_id_of(boss, act)) and _about(boss, act):
			break
		if t > 9.0 and M._monsters.perils.list.size() > 0 and ((act != null and _about(boss, act)) or kind == "eye"):
			break
	if not is_instance_valid(boss) or boss.dead:
		return {}
	moves[_id_of(boss, act) if act != null else "his own time"] = true
	h.auto_dir = Vector2.ZERO
	# (what of his lies there)
	var his: Array = M._monsters.perils.list.duplicate()
	h.life = h.max_life
	h.barrier = 0.0
	h.max_barrier = 0.0
	h._invuln = 0.0
	h.shield = 0.0
	h.unhurt = false
	# (burning and poisoned by him as he falls)
	h.burn_t = 3.0
	h.burn_dps = 10.0
	h.poison_t = 3.0
	h.poison_dps = 10.0
	h.stays_down = false
	boss._die()
	var others := false
	h.blow_log.clear()
	var out := {"others": 0, "lost": 0.0, "hits": 0, "why": {}, "gone": []}
	var was: float = h.life
	t = 0.0
	var looked := false
	var shot := 0
	while t < 5.0:
		await M.get_tree().process_frame
		_aside_now()
		if M._arg("pics") == "1" and shot < 13 and DisplayServer.get_name() != "headless":
			if shot % 3 == 0:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_jpg("%s/bf_%s_%d_%02d.jpg" % [M._arg("shots"), kind, round_, shot], 0.85)
			shot += 1
		t += M.get_process_delta_time()
		if h.life < was - 0.01 or not h.alive:
			# (the floor's own, laid there before the fight, alive, its blow after the second is over: theirs to strike, and what it leaves)
			for lb in h.blow_log:
				var by = lb.get("by")
				others = others or (t > 1.0 and by != null and is_instance_valid(by) and not by.dead and not by.boss and M.retry.get("before", {}).has(int(by.id)))
			if others:
				out["others"] += 1
			else:
				out["hits"] += 1
				out["lost"] = maxf(out["lost"], 1.0 - h.life / h.max_life)
			if OS.has_environment("WS_BF_TRACE"):
				print("BOSSFALLEN trace %s %.2f s: %.0f by %s" % [kind, t, was - h.life, str(h.last_blow.get("by", h.struck_by))])
			if not h.alive:
				h.revive(0.0)
			h.life = h.max_life
		was = h.life
		if not looked and t > 0.1:
			looked = true
			for p in his:
				if not M._monsters.perils.list.any(func(q): return is_same(p, q)):
					var nm := str(p.get("a1", p["kind"])) if str(p["kind"]) == "a1" else str(p["kind"])
					if float(p.get("dur", 0.0)) - float(p["t"]) > 0.2 and not nm in out["gone"]:
						out["gone"].append(nm)
	for q in BF.kept:
		out["why"][q["why"]] = int(out["why"].get(q["why"], 0)) + 1
	h.blow_log = null
	return out


## Whether its blow is about to land: an eighth of a second before.
func _about(boss, act: Dictionary) -> bool:
	if boss.get("h2") == null or not act.has("t"):
		return true
	var hit := float(_acts(boss)[int(act["i"])].get("hit", 0.0))
	return hit <= 0.0 or float(act["t"]) >= hit - 0.12 * float(act.get("rate", 1.0))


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
