## CHECKS: THE CULT'S OBELISKS IN THE SWAMP COLOSSUS'S FIGHT, AND THE WAY ON AFTER HIM (`--only=obelisks`; act1/colossus.gd tick,
## act1/pillars.gd, act1/quest610.gd, ways.gd). His words, 1 Dec 2026: “I can't progress after I kill the drowned eye.  The obelisks
## are supposed to take ward stones but they don't.”
## A Normal hero of level 17 with the feather given and the ward-stone's three pieces in hand (the way open to the Fen, nine
## floors cleared), as his was, goes down to floor 10 and plays the Swamp Colossus's fight as the game plays it: across to his
## stone from the landing, each phase's tentacles killed (by the game's own blows' way in, monster.gd hurt), his third phase
## begun. Then, as the game has it (game/act1_rules/colossus.ts tick, game.ts pillarsLightAt, damageMonster, pillarNear):
##   the three obelisks blaze as his third phase begins, and while one burns a blow at him does nothing ("Shielded");
##   beside each, what E would do is "Set a ward-stone piece", and pressing it (E with keys; with fingers its button pressed as a
##   finger presses it, touch.gd: claimed by the HUD, then a click) sets a piece: the obelisk goes dark;
##   the last set, "THE SIEGE IS BROKEN.", and he can be hurt: struck dead, the way home opens in the middle of his stone ("The siege
##   magic falters."), he walks onto its way in, and home: "The Sunken Fen, Level 10 cleared. The siege is broken.",
##   the way open to the eleventh, and the quest log no longer sending him to the obelisks;
##   and the quest's line on the screen as it goes ("Set them in the obelisks." while they burn; "Defeat the Drowned Eye." once out).
## With `--touch=1` the presses are a finger's; without, keys. `--part=unlit`: his phone as it was before the mend (the obelisks
## never lit by the fight, the Eye killed without them): the way home opens all the same and takes him home, and the quest log no
## longer sends him back to them once he is home. A line a step and the sum, OBELISKS.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String, shot := "") -> void:
	n += 1
	if not ok:
		bad.append(n)
	if shot != "" and dir != "":
		await M._snap(dir + "/ob%02d_%s.png" % [n, shot])
	print("OBELISKS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _secs(s: float) -> void:
	await M._wait(s)


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and m.kind == "eye":
			return m
	return null


func _fight():
	var b = _boss()
	return b.h2.a1.get("fight") if b != null and b.h2 != null else null


## His tentacles standing now, the monsters the fight keeps for them.
func _arms() -> Array:
	var b = _boss()
	var out: Array = []
	if b == null or b.h2 == null:
		return out
	for t in (b.h2.a1.get("arms", {}) as Dictionary).values():
		if is_instance_valid(t) and not t.dead:
			out.append(t)
	return out


## What E would do here, pressed as he presses it: E with keys; with fingers, its button on the HUD as a finger presses it.
func _use() -> void:
	if M._touch != null and M._touch.on:
		var hud = M._hud
		var r: Rect2 = hud._use_button
		if r.size == Vector2.ZERO:
			return
		var c: Vector2 = r.get_center() + hud.position / 2.0
		for down in [true, false]:
			var ev := InputEventMouseButton.new()
			ev.button_index = MOUSE_BUTTON_LEFT
			ev.pressed = down
			ev.button_mask = MOUSE_BUTTON_MASK_LEFT if down else 0
			ev.position = c * 2.0
			ev.global_position = c * 2.0
			ev.device = InputEvent.DEVICE_ID_EMULATION
			Input.parse_input_event(ev)
			await M.get_tree().process_frame
		await _secs(0.2)
	else:
		await M._key(KEY_E)


## The quest log's lines now (guide.gd quest_log): their words.
func _banner() -> String:
	var out: Array = []
	for l in M.guide.quest_log():
		out.append("%s: %s" % [str(l[0]), str(l[1])])
	return "; ".join(out)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var touch: bool = M._touch != null and M._touch.on
	var unlit: bool = M._arg("part") == "unlit"
	var loot = M.loot
	loot.ring_lit = true
	loot.furnace = "done"
	loot.meld = "open"
	loot.meld_taught = true
	loot.level = 17
	loot.taught = true
	loot.cleared = 9
	loot.derive()
	h.walked = 100.0
	h.unhurt = true
	M.way_depth = 10
	var q6 = M.quest610
	q6.feather = "given"
	q6.pieces = 7
	M.go_to("floor10", "down")
	await M._w_until(func(): return M.place == "floor10" and not M._going, 4.0)
	await _secs(1.4)
	h.life = h.max_life
	var P = q6.pillars
	await _line(P != null and P.pillars.is_empty() and q6.taken() == 3, "floor 10 (%s), the ward-stone's three pieces in hand (%d), the obelisks standing dark till his third phase (%s)" % ["fingers" if touch else "keys", q6.taken(), "none burning" if P != null and P.pillars.is_empty() else str(P)])
	# (the floor's other monsters put to sleep where they are, so that what the fight is is his)
	var boss = _boss()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss and not m.boss:
			m.dead = true
			m.queue_free()
	await _secs(0.3)
	# (unlit: the obelisks out of his fight's reach, as the fight was on his phone, which never lit them)
	if unlit:
		q6.pillars = null
	# (to the landing: carried across to his stone, as the game carries him; with floor 10's way in to its boss on (act1/f10_gate.gd),
	# the causeway's far end, where it carries him)
	h.world = M._free_near(Vector2(float(M.map.landing["x"]), float(M.map.landing["y"])) + Vector2(0.3, 0.3))
	if M.map.f10gate != null:
		h.world = M.map.f10gate.at(M.map.f10gate.len - 0.3)
	var S := Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	await M._w_until(func(): return F.on_stone_or_jetty(F.world_to_stone(S, h.world.x, h.world.y)), 5.0)
	await _secs(1.0)
	await _line(F.on_stone_or_jetty(F.world_to_stone(S, h.world.x, h.world.y)), "by the %s: carried across onto his stone's jetty (%.1f, %.1f)" % ["causeway's end" if M.map.f10gate != null else "landing", h.world.x, h.world.y], "on_stone")
	# (onto the stone: the fight begins)
	h.world = F.stone_to_world(S, F.STONE["w"] / 2.0, F.STONE["d"] - 1.5)
	await M._w_until(func(): return _fight() != null and _fight().mode != "idle", 4.0)
	var f = _fight()
	await _line(f != null and f.mode != "idle", "onto the stone: his fight begun (%s)" % (f.mode if f != null else "none"))
	# (each phase's tentacles killed as they can be struck, by the game's own way in for a blow, till his third phase)
	var t := 0.0
	while t < 120.0 and f != null and not (f.ph == 3 and f.mode == "fight"):
		h.life = h.max_life
		for a in _arms():
			# (as a player's blows land: in the fight, not while he changes)
			if f.mode == "fight" and a.h2 != null and a.h2.reachable(a):
				a.hurt(1e9)
		await _secs(0.25)
		t += 0.25
		if fmod(t, 5.0) < 0.01:
			var st: Array = []
			for a in f.arms:
				st.append("%d:%s" % [a.id, a.state])
			print("OBELISKS .. %.0f s: phase %d %s, the fight's tentacles %s, standing as monsters %d" % [t, f.ph, f.mode, str(st), _arms().size()])
	await _secs(0.6)
	await _line(f != null and f.ph == 3 and f.mode == "fight", "his tentacles killed, phase by phase: his third phase begun after %.1f s (phase %d, %s)" % [t, f.ph if f != null else 0, f.mode if f != null else "-"], "phase3")
	var lit: int = P.burning() if P != null else 0
	if unlit:
		await _line(lit == 0 and str(M.prompt()[0]) == "", "unlit, as on his phone: none burning (%d), nothing for E to do (\"%s\")" % [lit, str(M.prompt()[0])], "unlit")
		await _line(_banner().contains("Set them in the obelisks."), "the quest log, as he saw it: %s" % _banner())
		await _kill_and_home(boss, f, S, loot, touch, true)
		return
	await _line(lit == 3 and M._said_or_heard("Three obelisks blaze.") != "", "as it begins the three obelisks blaze: %d burning; \"%s\"" % [lit, M._said_or_heard("Three obelisks blaze.")], "blaze")
	await _line(_banner().contains("Set them in the obelisks."), "the quest log: %s" % _banner())
	# (a blow at him while one burns: nothing; his life as it was)
	var life0: float = boss.life
	var t2 := 0.0
	while t2 < 8.0 and f.body_struck().is_empty():
		await _secs(0.1)
		t2 += 0.1
	boss.hurt(boss.max_life * 0.05)
	await _secs(0.1)
	await _line(lit == 0 or absf(boss.life - life0) < 0.01, "while one burns a blow at him does nothing (his life %.0f, was %.0f; his body %s to be struck)" % [boss.life, life0, "there" if not f.body_struck().is_empty() else "not"])
	# (to each, and what E would do there, pressed; none burning, as on his phone: none to go to)
	var order := [2, 0, 1] if lit > 0 else []
	var by := {0: Vector2(0.2, 6.05), 1: Vector2(16.8, 6.05), 2: Vector2(8.5, 11.0)}
	for i in order:
		h.life = h.max_life
		h.world = F.stone_to_world(S, by[i].x, by[i].y)
		await _secs(0.4)
		var pr: Array = M.prompt()
		var was: int = P.burning() if P != null else 0
		await _line(str(pr[0]).contains("Set a ward-stone piece") and (not touch or M._hud._use_button.size != Vector2.ZERO), "beside obelisk %d (%s): what E would do: \"%s\"%s" % [i, str(F.EYE3["pillars"][i]), str(pr[0]), (", its button %s" % str(M._hud._use_button.size)) if touch else ""], "beside%d" % i)
		await _use()
		await _secs(0.5)
		var now: int = P.burning() if P != null else 0
		await _line(now == was - 1 and P != null and P.pillars.size() > i and not P.pillars[i]["lit"] and P.pillars[i]["by"] == "piece", "pressed: a piece set, obelisk %d dark (%d burning, %d in hand)" % [i, now, P.in_hand() if P != null else -1], "set%d" % i)
	await _line(P != null and P.siege_broken() and M._said_or_heard("THE SIEGE IS BROKEN.") != "", "the last set: \"%s\"" % M._said_or_heard("THE SIEGE IS BROKEN."))
	await _line(_banner().contains("Defeat the Drowned Eye."), "the quest log: %s" % _banner())
	await _kill_and_home(boss, f, S, loot, touch, false)


## Struck dead, the way home opened on his stone, and home.
func _kill_and_home(boss, f, S: Vector2, loot, touch: bool, unlit: bool) -> void:
	var t3 := 0.0
	while t3 < 8.0 and f.body_struck().is_empty():
		await _secs(0.1)
		t3 += 0.1
	var life0: float = boss.life
	boss.hurt(boss.max_life * 0.05)
	await _secs(0.1)
	await _line(boss.life < life0, "a blow at him now: his life %.0f, was %.0f" % [boss.life, life0])
	var t4 := 0.0
	while t4 < 20.0 and not boss.dead:
		h.life = h.max_life
		if not f.body_struck().is_empty():
			boss.hurt(1e9)
		await _secs(0.2)
		t4 += 0.2
	await _line(boss.dead, "struck dead (%.1f s)" % t4, "dead")
	# (stood aside on his stone while the way home rises in its middle, as he would watch it)
	h.world = F.stone_to_world(S, 3.0, 3.0)
	await M._w_until(func(): return M.ways != null and M.ways.state == "open", 20.0)
	var ways = M.ways
	if ways == null:
		await _line(false, "no way on kept for the floor (on %s)" % M.place, "no_way")
		print("OBELISKS: %d of %d as the game has them (%s) (wrong: %s)" % [n - bad.size(), n, "fingers" if touch else "keys", str(bad)])
		return
	await _line(ways.state == "open" and M._said_or_heard(ways.HOME_OPEN) != "", "the way home open on his stone: \"%s\"" % M._said_or_heard(ways.HOME_OPEN), "way_open")
	# (walked onto the way home's way in)
	var takes: Array = ways.onward_tiles("takes")
	var i0: int = takes[takes.size() / 2]
	var wmap = M.map
	h.world = Vector2(i0 % wmap.w + 0.5, i0 / wmap.w + 0.5)
	await M._w_until(func(): return M.place != "floor10" and not M._going, 4.0)
	await _secs(1.2)
	var home: String = M._said_or_heard("The Sunken Fen, Level 10 cleared. The siege is broken.")
	await _line(M.place == "camp" and home != "" and int(M.way_depth) >= 11, "onto its way in: home to %s, \"%s\"; the way open to floor %d" % [M.place, home, int(M.way_depth)], "home")
	await _line(not _banner().contains("THE WARD-STONE"), "home, the quest log no longer sends him to the obelisks: %s" % (_banner() if _banner() != "" else "(nothing)"))
	print("OBELISKS: %d of %d as the game has them (%s%s)%s" % [n - bad.size(), n, "fingers" if touch else "keys", ", unlit" if unlit else "", "" if bad.is_empty() else " (wrong: %s)" % str(bad)])
