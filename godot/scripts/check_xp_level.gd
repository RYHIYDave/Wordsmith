## A HERO LEVEL FOR EVERY FLOOR, AND EXPERIENCE BY THE GAP (`--only=xplevel`; loot.gd XP_BY_LEVEL, XP_BY_LEVEL_SHOWN;
## docs/gameplay/levels_and_experience.md part d). His words, 1 Dec 2026: “There needs to be a player level in mind for each floor
## level.  And an xp bonus for underleveled characters, as well as an xp penalty for overleveled characters.  I'm so wildly
## overleveled by floor level 15 I'm killing bosses in 3 seconds.” Real kills (loot.on_kill on the floor's own monsters), his level
## set for each, what he was paid against the monster's experience:
##   1:  the table: every floor's hero level and band, and the endless levels';
##   2:  the rule off: a kill pays its experience exactly, and the card has no hero level;
##   3:  floor 9 (band 13 to 15): 13 and 15 x1; 16 x0.7; 17 x0.4; 18 and 30 x0.1; 12 x1.2; 9 x1.8; 5 x2;
##   4:  two door words burned: x1.2 on top; the practice room pays nothing still;
##   5:  floor 17 (band 22 to 23): 22 x0.7 (the floor's pay); 24 x0.49;
##   6:  Endless 1 made from floor 17 (depth 21, band 27 to 29): 28 x1, 30 x0.7, no 70%; delved to depth 2 (24): band 30 to 32;
##   7:  floor 1 (band 1 to 2): a hero of level 1 killing the Warden levels as he did with the rule off;
##   8:  with XP_BY_LEVEL_SHOWN on, the floor's hero level on its card (floors 1, 9, 17; Endless 1), pictured at the phone's size.
## A line a thing; then the sum, XPLEVEL.
extends RefCounted

const Loot := preload("res://scripts/loot.gd")

var M
var h
var L
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("XPLEVEL %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _go(place: String) -> void:
	M.go_to(place, "start")
	await _wait(0.3)
	var t := 0.0
	while M.place != place and t < 20.0:
		await _wait(0.2)
		t += 0.2
	await _wait(0.4)


## A plain monster of the floor (no boss, none called up, worth something).
func _plain():
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.summoned and float(m.xp) > 0.0:
			return m
	return null


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			return m
	return null


## What a kill of `m` pays him at level `lv` (his experience at 0 before, no level gained: checked).
func _pay(m, lv: int) -> float:
	L.level = lv
	L.xp = 0.0
	L.on_kill(m)
	var got: float = L.xp
	if L.level != lv:
		return -1.0
	return got


func _ratios(m, levels: Array, want: Array) -> void:
	var said: Array = []
	var ok := true
	for i in levels.size():
		var got := _pay(m, int(levels[i]))
		var r := got / float(m.xp)
		said.append("%d: x%.3f" % [int(levels[i]), r])
		if absf(r - float(want[i])) > 0.001:
			ok = false
			said[-1] += " (WANTED x%.3f)" % float(want[i])
	_line(ok, "on %s (depth %d, band %s), a %s worth %.1f: %s" % [M.place, L.power(), Loot.level_band(L.power()), m.kind, float(m.xp), ", ".join(said)])


## Into `place` (by `go`), the card up and come in fully (its fade 0.5 s), then pictured.
func _card_shot(place: String, go: Callable, name: String) -> Dictionary:
	M._hud.floor_card = {}
	go.call()
	var t := 0.0
	while M.place != place and t < 20.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	t = 0.0
	while (M._hud.floor_card.is_empty() or float(M._hud.floor_card.get("t", 0.0)) < 0.9) and t < 6.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var card: Dictionary = M._hud.floor_card.duplicate()
	await M._snap("%s/%s.png" % [dir, name])
	return card


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	dir = d
	h.unhurt = true
	L.taught = true
	M.dungeon_words = []
	await _wait(0.6)
	# 1: THE TABLE
	var want_t := [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
	var want_hi := [2, 5, 6, 8, 10, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27]
	var ok := true
	var row: Array = []
	for p in range(1, 21):
		var b := Loot.level_band(p)
		row.append("%d:%d-%d" % [p, b.x, b.y])
		ok = ok and Loot.level_target(p) == want_t[p - 1] and b.x == want_t[p - 1] and b.y == want_hi[p - 1]
	for p in [21, 24, 27]:
		var b := Loot.level_band(p)
		row.append("depth %d:%d-%d" % [p, b.x, b.y])
		ok = ok and b.x == p + 6 and b.y == p + 8
	_line(ok, "the floors' hero levels and bands: %s" % ", ".join(row))
	# 2: OFF
	Loot.xp_by_level_arg = 0
	Loot.xp_by_level_shown_arg = 0
	await _go("floor9")
	var card: Dictionary = M._hud.floor_card.duplicate()
	var m = _plain()
	if m == null:
		_line(false, "floor 9 has no plain monster")
		_end()
		return
	var off: Array = []
	var off_ok := true
	for lv in [5, 13, 18, 30]:
		var got := _pay(m, lv)
		off.append("%d: %.1f" % [lv, got])
		off_ok = off_ok and absf(got - float(m.xp)) < 0.0001
	_line(off_ok and not card.has("hero") and not card.is_empty(), "the rule off, floor 9, a %s worth %.1f pays it at every level (%s); the card '%s' / '%s', no hero level" % [m.kind, float(m.xp), ", ".join(off), card.get("name", ""), card.get("level", "")])
	# 3: FLOOR 9, ON
	Loot.xp_by_level_arg = 1
	_ratios(m, [13, 14, 15, 16, 17, 18, 30, 12, 9, 5, 1], [1.0, 1.0, 1.0, 0.7, 0.4, 0.1, 0.1, 1.2, 1.8, 2.0, 2.0])
	# 4: DOOR WORDS, THE PRACTICE ROOM
	M.dungeon_words = ["siege", "toll"]
	var w: float = M.burned_weight()
	var g16 := _pay(m, 16)
	var g12 := _pay(m, 12)
	M.dungeon_words = []
	_line(absf(w - 2.0) < 0.001 and absf(g16 - roundf(float(m.xp) * 0.7 * 1.2)) < 0.001 and absf(g12 - roundf(float(m.xp) * 1.2 * 1.2)) < 0.001,
		"two door words burned (weight %.0f): level 16 paid %.0f (x0.7 then x1.2: %.0f), level 12 %.0f (x1.2 then x1.2: %.0f)" % [w, g16, roundf(float(m.xp) * 0.84), g12, roundf(float(m.xp) * 1.44)])
	M.practice = true
	var gp := _pay(m, 5)
	M.practice = false
	_line(gp == 0.0, "the practice room: a kill at level 5 (x2 on the floor) pays %.1f" % gp)
	# 5: FLOOR 17
	await _go("floor17")
	m = _plain()
	if m == null:
		_line(false, "floor 17 has no plain monster")
	else:
		_ratios(m, [21, 22, 23, 24, 25, 27], [0.84, 0.7, 0.7, 0.49, 0.28, 0.07])
	# 6: ENDLESS 1 OF FLOOR 17; DELVED TO DEPTH 2
	M.open_endless(20)
	M.endless_floor = 17
	M.delve = 1
	M.go_endless()
	await _wait(0.3)
	var t := 0.0
	while not (M.in_endless and M.place == "floor17") and t < 20.0:
		await _wait(0.2)
		t += 0.2
	await _wait(0.4)
	m = _plain()
	if m == null or not M.in_endless:
		_line(false, "Endless 1 of floor 17: in endless %s, a plain monster %s" % [M.in_endless, m != null])
	else:
		_ratios(m, [27, 28, 29, 30, 31, 25], [1.0, 1.0, 1.0, 0.7, 0.4, 1.4])
		M.delve = 2
		var p2: int = L.power()
		var b2 := Loot.level_band(p2)
		var r32 := _pay(m, 32) / float(m.xp)
		var r33 := _pay(m, 33) / float(m.xp)
		_line(p2 == 24 and b2 == Vector2i(30, 32) and absf(r32 - 1.0) < 0.001 and absf(r33 - 0.7) < 0.001, "delved to depth 2: depth %d, band %s; level 32 x%.2f, 33 x%.2f" % [p2, b2, r32, r33])
		M.delve = 1
	# 7: FLOOR 1, A NEW HERO OF LEVEL 1 AND THE WARDEN
	M.in_endless = false
	await _go("floor1")
	var boss = _boss()
	if boss == null:
		_line(false, "floor 1: no Warden")
	else:
		var was := []
		for on in [0, 1]:
			Loot.xp_by_level_arg = on
			L.level = 1
			L.xp = 200.0
			L.on_kill(boss)
			was.append([L.level, L.xp])
		_line(was[0] == was[1] and int(was[1][0]) == 2, "floor 1, a hero of level 1 with 200 kills the %s (worth %.0f): off, level %d with %.0f; on, level %d with %.0f" % [boss.kind, float(boss.xp), was[0][0], was[0][1], was[1][0], was[1][1]])
	# 8: THE CARDS, SHOWN (the rule on): floors 1, 9, 17 and Endless 1, at the phone's size
	Loot.xp_by_level_arg = 1
	Loot.xp_by_level_shown_arg = 1
	L.level = 12
	L.xp = 0.0
	var k := 1
	# (he is on floor 1 still: 9 and 17 first)
	for f in [9, 17, 1]:
		# (for the pictures: his level the floor's, no point to spend, the check's own lines gone)
		L.level = Loot.level_target(f)
		L.points = 0
		L.msgs.clear()
		var c := await _card_shot("floor%d" % f, M.go_to.bind("floor%d" % f, "start"), "xl_%d_floor%d_card" % [k, f])
		_line(str(c.get("hero", "")) == "Hero level %d" % Loot.level_target(f), "floor %d's card: '%s' / '%s' / '%s'" % [f, c.get("name", ""), c.get("level", ""), c.get("hero", "")])
		k += 1
		await _wait(2.6)
	M.open_endless(20)
	M.endless_floor = 9
	L.level = 27
	L.points = 0
	L.msgs.clear()
	var ce := await _card_shot("floor9", M.go_endless, "xl_%d_endless1_card" % k)
	_line(M.in_endless and str(ce.get("hero", "")) == "Hero level 27" and str(ce.get("warn", "")) == "Hardcore", "Endless 1's card: '%s' / '%s' / '%s' / '%s'" % [ce.get("name", ""), ce.get("level", ""), ce.get("hero", ""), ce.get("warn", "")])
	await _wait(3.0)
	_end()


func _end() -> void:
	Loot.xp_by_level_arg = -1
	Loot.xp_by_level_shown_arg = -1
	print("XPLEVEL: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
