## THE PORTAL WAITS FOR A BOSS'S END (home_way.gd; the owner, 27 Dec 2026: “If you're going to have death animations, the portal needs to wait to spawn until the
## animation is done”): `--only=portalafter --portalrun=1 --fair=2:ledge,10:fen --cls=warrior --shots=<dir>`: each card as a level, laid as check_portal_fair.gd lays
## it, the hero set before its boss, his entrance played, and he struck down. Then, by the game's clock from the blow: how long his end plays (boss_end.gd), whether his
## own pictures still move, when the floor first cracks and when the light stands open. WRONG: a crack before his end is over, or no light at all.
## Not headless, pictures: his end half way, the last moment before the crack, the burst, the light open.
extends "res://scripts/check_portal_fair.gd"

const BossEnd := preload("res://scripts/boss_end.gd")
var _nth := 0
var _bad := 0


func _bosses() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)


func _after_shot(card: String, what: String) -> void:
	if DisplayServer.get_name() == "headless" or dir == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg(dir.path_join("after_%s_%s.jpg" % [card, what]), 0.9)


## THE LAST HALL (`--fair=25:last`): no home_way.gd there but a light of the hall's own (final_arena.gd). His end is a move of his, "death", played whole
## before he is dead to the game: from its first moment, when it is over, and when the light above opens.
func _last(cls: String, n: int) -> void:
	seed(9025)
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, 20)
	r["oneLife"] = true
	r["asked"] = true
	SaveT.restore_run(M, r)
	M.portal = {"level": n, "card": "last", "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M.endless = n - 20
	M.loot.taught = true
	M._build("town", "start")
	M._arrived()
	M.go_final()
	await M._wait(1.0)
	h.unhurt = true
	var began := -1.0
	var dead := -1.0
	var opens := -1.0
	var t := 0.0
	while t < 200.0 and opens < 0.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		if M._inv != null and M._inv.visible:
			M.loot.offer = ""
			M._inv.toggle()
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "wsboss" and not m.dead:
				if m.h2._id() == "wsboss:death":
					began = t if began < 0.0 else began
				elif not m.waits and m.cine == null and m.state != "sleep":
					m.life = 1.0
					m.hurt(1e9)
		if M.arena != null and is_instance_valid(M.arena) and M.arena.won:
			dead = t if dead < 0.0 else dead
			if M.arena.won_t >= float(M.arena.D.get("wayUp", 2.0)):
				opens = t
	var ok := began >= 0.0 and dead > began + 5.0 and opens > dead
	if not ok:
		_bad += 1
	print("PORTALAFTER %02d %s: level %d the last hall, wsboss: his end begins at %.1f s; it is over %.1f s on, the light above opens %.1f s on" % [_nth, "OK" if ok else "WRONG", n, began, dead - began, opens - began])


func _fair(cls: String, n: int, card: String) -> void:
	_nth += 1
	if card == "last":
		await _last(cls, n)
		return
	# (nothing of the last level's left over: a page open, a word that waits for one)
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	var f: int = M.PortalRun.card(card)["floor"]
	seed(9000 + 100 * n + f)
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, n)
	r["oneLife"] = true
	r["asked"] = true
	M.in_endless = false
	SaveT.restore_run(M, r)
	M.portal = {"level": n, "card": card, "deck": M.PortalRun.in_deck().filter(func(q): return q != card), "last": card}
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.points = 0
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(0.3)
	M.go_warp("floor%d" % f)
	await M._wait(0.6)
	M.loot.derive()
	h.life = h.max_life
	h.unhurt = true
	var all := _bosses()
	if all.is_empty():
		_bad += 1
		print("PORTALAFTER %02d WRONG: %s has no boss" % [_nth, card])
		return
	var b = all[0]
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.queue_free()
	h.world = M._free_near(b.world + b.face * 6.0)
	var w := 0.0
	while is_instance_valid(b) and (b.waits or h.scene_on) and w < 40.0:
		if int(w) != int(w - M.get_process_delta_time()) and w > 1.0 and not h.scene_on:
			h.world = M._free_near(h.world.move_toward(b.world, 2.0))
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	await M._wait(1.0)
	# (`--fights=80`: he fights so many seconds first, his life going down evenly, through all his acts; the hero, whom nothing hurts, stays near him)
	var long := float(M._arg("fights"))
	var ft := 0.0
	var acts := {}
	while ft < long and is_instance_valid(b) and not b.dead:
		await M.get_tree().process_frame
		ft += M.get_process_delta_time()
		h.life = h.max_life
		b.life = minf(b.life, maxf(1.0, b.max_life * (1.0 - ft / long)))
		if b.h2 != null and "phase" in b.h2:
			acts[b.h2.phase] = snappedf(ft, 0.1)
		if h.world.distance_to(b.world) > 4.0:
			h.world = M._free_near(b.world + (h.world - b.world).normalized() * 2.5)
	if long > 0.0:
		print("PORTALAFTER    (%s: fought %.1f s; his acts, and till when: %s)" % [card, ft, acts])
	# (struck down whenever he lets himself be, he and whoever fights with him, till none stands)
	var tk := 0.0
	while not M.home_way._boss_down() and tk < 260.0:
		for m in _bosses() + M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and str(o.kind) == str(b.kind) and b.kind == "eye"):
			if not is_instance_valid(m) or m.dead:
				continue
			if m.state == "sleep":
				M._monsters.wake(m)
			if m.h2 != null and not m.h2.has_method("to_the_end") and m.h2.has_method("invulnerable") and m.h2.invulnerable(m) or m.h2 != null and not m.h2.has_method("to_the_end") and m.h2.has_method("reachable") and not m.h2.reachable(m):
				continue
			# (the Princess: not brought to her end before she has been carried and it has been dark once: princess_fight.gd HELD)
			if b.kind == "princess" and m.h2 != null and m.h2.get("made") is Dictionary:
				m.h2.made["carry"] = 1
				m.h2.made["hush"] = 1
			# (the Feast's eye: his fight brought to where he can be killed, as the other checks do)
			if m.h2 != null and m.h2.has_method("to_the_end"):
				m.h2.to_the_end(m)
			m.life = 1.0
			m.hurt(1e9)
		if M.home_way._boss_down():
			break
		await M.get_tree().process_frame
		tk += M.get_process_delta_time()
		h.life = h.max_life
		h.barrier = h.max_barrier
	if not M.home_way._boss_down():
		_bad += 1
		print("PORTALAFTER %02d WRONG: %s: he did not fall in %.0f s (state %s)" % [_nth, card, tk, b.state if is_instance_valid(b) else "gone"])
		return
	var end := 0.0
	for m in _bosses():
		end = maxf(end, BossEnd.secs(m))
	# (a hero with no word at work gets one as the boss falls: the gear screen that opens on it waits till his end is over)
	M.loot.words = {"power": 1}
	M.loot.offer = "power"
	var page := -1.0
	var t := 0.0
	var crack := -1.0
	var stands := -1.0
	var moved := 0.0
	var was := ""
	var shown := {}
	while t < end + 14.0 and (stands < 0.0 or page < 0.0):
		await M.get_tree().process_frame
		# (a word that fell at his feet opens the gear screen, and the game stands still under it: said, and closed)
		if M._inv != null and M._inv.visible:
			page = t if page < 0.0 else page
			M.loot.offer = ""
			M._inv.toggle()
			continue
		t += M.get_process_delta_time()
		h.life = h.max_life
		var now := ""
		for m in _bosses():
			if m.art != null and m.is_inside_tree() and m.visible and m._sprite.visible and m.modulate.a > 0.05:
				now += "%s %s %s;" % [m._list, m._sprite.region_rect if m._sprite.region_enabled else m._sprite.texture, m._sprite.position]
		if now != was:
			moved = t
			was = now
		if M.home_way.state == "coming" and crack < 0.0:
			crack = t
		if M.home_way.state == "open" and stands < 0.0:
			stands = t
		if not shown.has("half") and t > end * 0.5:
			shown["half"] = true
			await _after_shot(card, "1half")
		if not shown.has("last") and t > end - 0.25:
			shown["last"] = true
			await _after_shot(card, "2last")
		if not shown.has("burst") and crack >= 0.0 and t > crack + 0.95:
			shown["burst"] = true
			await _after_shot(card, "3burst")
	await M._wait(0.4)
	await _after_shot(card, "4open")
	var ok: bool = crack >= end - 0.1 and stands > 0.0 and (page < 0.0 or page >= end - 0.1)
	if not ok:
		_bad += 1
		print("PORTALAFTER    (%s: the way home '%s' at %.1f s, alive %s, paused %s, going %s, scene %s)" % [card, M.home_way.state, M.home_way.t, h.alive, M.get_tree().paused, M._going, h.scene_on])
	print("PORTALAFTER %02d %s: level %d %-9s %-12s fell after %.1f s; his end %.1f s, his pictures still till %.1f; the floor cracks at %.1f, the light stands at %.1f, the gear screen opens at %.1f" % [_nth, "OK" if ok else "WRONG", n, card, b.kind if is_instance_valid(b) else "?", tk, end, moved, crack, stands, page])


func run(main, hero, d: String) -> void:
	await super(main, hero, d)
	print("PORTALAFTER done: %d levels, %d wrong" % [_nth, _bad])
